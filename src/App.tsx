// Crisp spy-thriller icons highlight the game-over overlay, loot summary, and instant replay button.
import { Banknote, RotateCcw, ShieldAlert } from "lucide-react";
// Motion animates the chaotic danger edge vignette and pop-in game-over / victory cards.
import { AnimatePresence, motion } from "motion/react";
// React hooks manage focus routing, run phase, slide sync, pointer cues, and replay counters.
import { useCallback, useEffect, useRef, useState } from "react";
// Bottom-of-game audience suspicion gauge showing crowd mood, safe breathers, and 100% slack buffer.
import { AudienceMeter } from "./components/AudienceMeter";
// Top-left stolen-money score tracker that escalates as the player completes hacking minigames.
import { LootTracker } from "./components/LootTracker";
// Corporate 50-slide keynote deck renderer projected onto the stage curtain.
import { PresentationScreen } from "./components/PresentationScreen";
// Resolution notice type passed to PresentationScreen so hit/miss pop badges appear over resolved slide targets.
import type { CueResolutionNotice } from "./components/presentation/SlideLaserOverlay";
// Paper Mario–style 2.5D corporate auditorium hosting the presenter, crowd cutouts, and projection curtain.
import { Stage } from "./components/Stage";
// Floating non-draggable takt display overlay hooked onto the game viewport.
import { TaktWindow } from "./components/TaktWindow";
// Per-slide speech-synced laser pointer cues mapped directly to real regions on each of the 50 slides.
import { getSlidePointerCues } from "./data/pointerCues";
// Full 50-slide bank presentation deck with synced per-slide speaker notes rendered inside PresentationScreen and TaktWindow.
import { presentationSlides } from "./data/slides";
// Heist money tracker state and USD formatter awarded on every completed hacking minigame.
import { formatLootAmount, useHeistLoot } from "./hooks/useHeistLoot";
// Typing-speed-agnostic suspicion engine plus breach-driven difficulty multiplier curve.
import {
  getDifficultyMultiplier,
  useSuspicionEngine,
} from "./hooks/useSuspicionEngine";
// Endless covert hacking bay mounted inside TaktWindow cycling through randomized full-pool bags.
import { HackBay } from "./minigames/HackBay";
// Full pool of all 25 registered hacking minigames plus its entry type for endless randomized waves.
import { type MinigameDefinition, minigameRegistry } from "./minigames/registry";
// Shared unions and cue interfaces keep focus, phase, and laser-target state aligned across components.
import type {
  ActiveFocus,
  GamePhase,
  PointerCueMode,
  PointerCueStatus,
  SlidePointerCue,
} from "./types";

// Delay in milliseconds before showing the Game Over card so the guard finishes sprinting across the stage and grabbing the presenter first.
const CAPTURE_OVERLAY_DELAY_MILLISECONDS = 1650;

// Testing toggle that freezes audience suspicion when set to true; false runs the live escalating difficulty loop.
const IS_SUSPICION_PAUSED = false;

// Fisher-Yates shuffles a fresh copy of every registered minigame for one endless wave and avoids repeating the previous wave's final game back-to-back.
// Parameter pool: full readonly registry of all available minigames; copied first so the shared registry is never mutated.
// Parameter excludedFirstId: optional id of the minigame just finished at the end of the prior bag; prevents an immediate duplicate across wave boundaries.
function shuffleMinigameBag(
  pool: readonly MinigameDefinition[],
  excludedFirstId?: string,
): MinigameDefinition[] {
  // Spread creates a mutable shallow copy; skipping it would mutate minigameRegistry in place.
  const shuffledPool = [...pool];
  // Walks backward from the last index to 1 so every permutation is equally likely (unbiased Fisher-Yates).
  for (
    let currentIndex = shuffledPool.length - 1;
    currentIndex > 0;
    currentIndex -= 1
  ) {
    // Picks an index in [0, currentIndex] inclusive; Math.floor truncates the float so every remaining slot has equal weight.
    const randomIndex = Math.floor(Math.random() * (currentIndex + 1));
    // Destructuring swap moves the chosen minigame into currentIndex without a temporary variable.
    [shuffledPool[currentIndex], shuffledPool[randomIndex]] = [
      shuffledPool[randomIndex],
      shuffledPool[currentIndex],
    ];
  }

  // If the new wave opens with the exact minigame that just ended the previous wave, swap it with any later slot so players never get the same module twice in a row.
  if (
    excludedFirstId &&
    shuffledPool.length > 1 &&
    shuffledPool[0].id === excludedFirstId
  ) {
    const swapIndex = 1 + Math.floor(Math.random() * (shuffledPool.length - 1));
    [shuffledPool[0], shuffledPool[swapIndex]] = [
      shuffledPool[swapIndex],
      shuffledPool[0],
    ];
  }

  return shuffledPool;
}

// Root application component layering the 2.5D stage, corporate slides, takt device overlay, bottom audience meter, and end-of-run screens.
export function App() {
  // Default keyboard focus to speech so the player can start typing speaker notes right away.
  const [activeFocus, setActiveFocus] = useState<ActiveFocus>("speech");
  // Monotonic zero-based breach count climbing endlessly across reshuffled 25-minigame waves and driving suspicion difficulty.
  const [hackStageIndex, setHackStageIndex] = useState(0);
  // True while the player's laser dot is positioned over the currently displayed slide target.
  const [isHoveringPointerTarget, setIsHoveringPointerTarget] = useState(false);
  // Unlocks the takt Next Slide clicker button once the current slide's speaker notes are fully typed.
  const [isSlideSpeechComplete, setIsSlideSpeechComplete] = useState(false);
  // Most recent completed or missed cue notice forwarded to PresentationScreen for its floating confirmation pop.
  const [lastPointerResolution, setLastPointerResolution] =
    useState<CueResolutionNotice | null>(null);
  // Controls whether the endless run is live or busted by security.
  const [phase, setPhase] = useState<GamePhase>("playing");
  // Maps resolved pointer cue ids to "completed" or "missed" so both slide targets and SpeakerNotes hover areas stay synced.
  const [pointerCueStatuses, setPointerCueStatuses] = useState<
    Record<string, PointerCueStatus>
  >({});
  // Cue whose speech area just finished while the player was still hovering; stays active in "release" mode until they move the laser off.
  const [releasingPointerCue, setReleasingPointerCue] =
    useState<SlidePointerCue | null>(null);
  // Active shuffled wave containing all 25 registered minigames; lazy initializer shuffles once on mount instead of every render.
  const [roundMinigames, setRoundMinigames] = useState<MinigameDefinition[]>(
    () => shuffleMinigameBag(minigameRegistry),
  );
  // Monotonic counter passed into TaktWindow and HackBay so restarting resets both cleanly.
  const [runCount, setRunCount] = useState(0);
  // Controls when the end-of-run modal fades in so loss runs hold briefly for the security guard capture animation.
  const [showEndOverlay, setShowEndOverlay] = useState(false);
  // Single source of truth indexing both the projected slide and its matching teleprompter speech.
  const [slideIndex, setSlideIndex] = useState(0);
  // Exact character index reached in the active slide's speakerNotes so slide pointer cues activate and expire on speech boundaries.
  const [typedLength, setTypedLength] = useState(0);

  // Synchronous mirrors kept in refs so rapid typing and pointer-leave events never evaluate stale state.
  const isHoveringPointerTargetReference = useRef(false);
  const pointerCueStatusesReference = useRef<Record<string, PointerCueStatus>>(
    {},
  );
  const releasingPointerCueReference = useRef<SlidePointerCue | null>(null);

  // Pull the active slide and its matching pointer cues directly so visuals, speaker notes, and laser targets never drift out of sync.
  const currentSlide = presentationSlides[slideIndex];
  const currentSlidePointerCues = getSlidePointerCues(slideIndex);
  // Computes the escalating suspicion fill multiplier from completed breaches (0 -> 0.3x, 10 -> 1.0x, 30 -> ~4.36x).
  const difficultyMultiplier = getDifficultyMultiplier(hackStageIndex);

  // Transitions the endless run into the busted state once the 100% suspicion slack buffer fully drains.
  const handleGameOver = useCallback(() => {
    setPhase("lost");
  }, []);

  // Heist money tracker that awards escalating stolen cash whenever a hacking minigame completes.
  const {
    awardMinigameCompletion,
    breachesCompleted,
    payouts,
    resetLoot,
    totalLoot,
  } = useHeistLoot();

  // Live WPM-agnostic suspicion loop driven by speech keystrokes, hack blunders, pause zones, slide laser cues, and breach-scaled difficulty.
  const {
    handleCorrectKey,
    handleHackFail,
    handleMistake,
    handlePointerHit,
    handlePointerMiss,
    resetEngine,
    resetSlideCursor,
    setPointerViolation,
    snapshot,
  } = useSuspicionEngine({
    difficultyMultiplier,
    isPaused: IS_SUSPICION_PAUSED,
    onGameOver: handleGameOver,
    phase,
    speechText: currentSlide.speakerNotes,
  });

  // Awards escalating heist loot, advances endless breach count, reshuffles a fresh 25-minigame wave after every full cycle, and returns focus to speech for mouse modules.
  // Depends on awardMinigameCompletion, phase, and roundMinigames so focus, payout, and wave boundary checks always inspect live state.
  const handleHackStageComplete = useCallback(
    (completedStageIndex: number) => {
      if (phase === "playing") {
        awardMinigameCompletion();
      }
      const nextStageIndex = completedStageIndex + 1;
      const completedStage =
        roundMinigames[completedStageIndex % roundMinigames.length];
      let nextStage: MinigameDefinition;

      // Once the final module in the current 25-minigame wave finishes, deal a freshly shuffled full bag without repeating the stage just cleared.
      if (nextStageIndex % roundMinigames.length === 0) {
        const nextWave = shuffleMinigameBag(
          minigameRegistry,
          completedStage.id,
        );
        setRoundMinigames(nextWave);
        nextStage = nextWave[0];
      } else {
        nextStage = roundMinigames[nextStageIndex % roundMinigames.length];
      }

      setHackStageIndex(nextStageIndex);

      if (nextStage.inputMode === "mouse") {
        setActiveFocus("speech");
      }
    },
    [awardMinigameCompletion, phase, roundMinigames],
  );

  // Resolves a cue once with its final outcome, triggering suspicion reward/penalty, floating slide feedback, and matching crowd remarks.
  const resolvePointerCue = useCallback(
    (
      cue: SlidePointerCue,
      status: PointerCueStatus,
      missedMode: PointerCueMode = "hold",
    ) => {
      if (cue.id in pointerCueStatusesReference.current) {
        return;
      }

      const nextStatuses: Record<string, PointerCueStatus> = {
        ...pointerCueStatusesReference.current,
        [cue.id]: status,
      };
      pointerCueStatusesReference.current = nextStatuses;
      setPointerCueStatuses(nextStatuses);
      setLastPointerResolution({ cue, status });

      if (status === "completed") {
        handlePointerHit();
      } else {
        handlePointerMiss(missedMode);
      }
    },
    [handlePointerHit, handlePointerMiss],
  );

  // Advances cue boundaries as typing progresses: hovering through endCharIndex enters "release" mode; failing to hold through endCharIndex misses the cue.
  const evaluatePointerCueBoundaries = useCallback(
    (nextTypedLength: number) => {
      // If the player ignored a "release" prompt all the way into the next speech cue, miss the old one so the new cue takes over.
      const pendingReleaseCue = releasingPointerCueReference.current;
      if (pendingReleaseCue) {
        const enteredNextCue = currentSlidePointerCues.some(
          (pointerCue) =>
            pointerCue.id !== pendingReleaseCue.id &&
            !(pointerCue.id in pointerCueStatusesReference.current) &&
            nextTypedLength >= pointerCue.startCharIndex,
        );
        if (enteredNextCue) {
          releasingPointerCueReference.current = null;
          setReleasingPointerCue(null);
          resolvePointerCue(pendingReleaseCue, "missed", "release");
        }
      }

      const expiredHoldCues = currentSlidePointerCues.filter(
        (pointerCue) =>
          nextTypedLength >= pointerCue.endCharIndex &&
          !(pointerCue.id in pointerCueStatusesReference.current) &&
          releasingPointerCueReference.current?.id !== pointerCue.id,
      );

      for (const expiredCue of expiredHoldCues) {
        if (isHoveringPointerTargetReference.current) {
          // Player kept hovering until they finished typing the speech area; now they must stop hovering to complete it cleanly.
          releasingPointerCueReference.current = expiredCue;
          setReleasingPointerCue(expiredCue);
        } else {
          // Player was not hovering when the speech area ended, so the cue counts as missed.
          resolvePointerCue(expiredCue, "missed");
        }
      }
    },
    [currentSlidePointerCues, resolvePointerCue],
  );

  // Tracks live laser hover and completes a releasing cue the moment the player moves the laser off the target.
  const handleLaserHoverChange = useCallback(
    (nextIsHovering: boolean) => {
      isHoveringPointerTargetReference.current = nextIsHovering;
      setIsHoveringPointerTarget(nextIsHovering);

      const pendingReleaseCue = releasingPointerCueReference.current;
      if (!nextIsHovering && pendingReleaseCue) {
        releasingPointerCueReference.current = null;
        setReleasingPointerCue(null);
        setPointerViolation(null);
        resolvePointerCue(pendingReleaseCue, "completed");
      }
    },
    [resolvePointerCue, setPointerViolation],
  );

  // Forwards accurate keystrokes to the suspicion engine while advancing speech-synced pointer cue tracking.
  const handleSpeechCorrectKey = useCallback(
    (nextTypedLength: number) => {
      setTypedLength(nextTypedLength);
      handleCorrectKey(nextTypedLength);
      evaluatePointerCueBoundaries(nextTypedLength);
    },
    [evaluatePointerCueBoundaries, handleCorrectKey],
  );

  // Forwards mistyped keystrokes to the suspicion engine while still evaluating cue windows since typos advance the caret.
  const handleSpeechMistake = useCallback(
    (nextTypedLength: number) => {
      setTypedLength(nextTypedLength);
      handleMistake(nextTypedLength);
      evaluatePointerCueBoundaries(nextTypedLength);
    },
    [evaluatePointerCueBoundaries, handleMistake],
  );

  // Always unlocks the takt clicker button when the active slide's notes finish so the endless keynote loops seamlessly past slide 50.
  const handleSpeechComplete = useCallback(() => {
    setIsSlideSpeechComplete(true);
  }, []);

  // Advances to the next slide (wrapping back to slide 1 after slide 50) only when the player clicks the unlocked Next Slide button on takt.
  const handleNextSlide = useCallback(() => {
    if (!isSlideSpeechComplete) {
      return;
    }

    // Zero the engine's slide caret and reset per-slide pointer cue state before flipping slides so the incoming slide starts cleanly.
    resetSlideCursor();
    setPointerViolation(null);
    isHoveringPointerTargetReference.current = false;
    pointerCueStatusesReference.current = {};
    releasingPointerCueReference.current = null;
    setIsHoveringPointerTarget(false);
    setIsSlideSpeechComplete(false);
    setLastPointerResolution(null);
    setPointerCueStatuses({});
    setReleasingPointerCue(null);
    // Modulo wraps back to index 0 after the 50th slide so endless survival runs never hit a dead end.
    setSlideIndex(
      (currentSlideIndex) => (currentSlideIndex + 1) % presentationSlides.length,
    );
    setTypedLength(0);
  }, [isSlideSpeechComplete, resetSlideCursor, setPointerViolation]);

  // Resets suspicion, stolen loot, endless breach counter, shuffled full-pool wave, pointer cues, teleprompter progress, slide position, focus, overlay state, and phase for an instant replay.
  const handleRestart = useCallback(() => {
    resetEngine();
    resetLoot();
    isHoveringPointerTargetReference.current = false;
    pointerCueStatusesReference.current = {};
    releasingPointerCueReference.current = null;
    setActiveFocus("speech");
    setHackStageIndex(0);
    setIsHoveringPointerTarget(false);
    setIsSlideSpeechComplete(false);
    setLastPointerResolution(null);
    setPhase("playing");
    setPointerCueStatuses({});
    setReleasingPointerCue(null);
    // Draws a fresh random 25-minigame opening wave so every endless run starts in a brand-new order.
    setRoundMinigames(shuffleMinigameBag(minigameRegistry));
    setRunCount((previousRunCount) => previousRunCount + 1);
    setShowEndOverlay(false);
    setSlideIndex(0);
    setTypedLength(0);
  }, [resetEngine, resetLoot]);

  // Gives the security guard a brief spotlight beat to sprint across the stage and grab the presenter before revealing the Game Over card.
  useEffect(() => {
    if (phase === "playing") {
      setShowEndOverlay(false);
      return;
    }

    const overlayTimerId = window.setTimeout(() => {
      setShowEndOverlay(true);
    }, CAPTURE_OVERLAY_DELAY_MILLISECONDS);

    return () => window.clearTimeout(overlayTimerId);
  }, [phase]);

  // Allows pressing Enter only once the end-of-run overlay is visible so frantic typing at bust never skips the guard catch moment.
  useEffect(() => {
    if (!showEndOverlay) {
      return;
    }

    function handleRestartHotkey(keyboardEvent: KeyboardEvent) {
      if (keyboardEvent.key === "Enter") {
        handleRestart();
      }
    }

    window.addEventListener("keydown", handleRestartHotkey);
    return () => window.removeEventListener("keydown", handleRestartHotkey);
  }, [handleRestart, showEndOverlay]);

  // Picks the first unresolved pointer cue for the current slide whose speech character window contains the active typing caret.
  const holdingPointerCue =
    currentSlidePointerCues.find(
      (pointerCue) =>
        typedLength >= pointerCue.startCharIndex &&
        typedLength < pointerCue.endCharIndex &&
        !(pointerCue.id in pointerCueStatuses),
    ) ?? null;

  // Keep a finished cue mounted in "release" mode until the player stops hovering over it; otherwise display any active hold cue.
  const activePointerCue = releasingPointerCue ?? holdingPointerCue;
  const activePointerCueMode: PointerCueMode = releasingPointerCue
    ? "release"
    : "hold";

  // Normalized 0-to-1 speech progress inside the active hold cue window driving the target's remaining-phrase bar.
  const pointerCueWindowProgress =
    holdingPointerCue && !releasingPointerCue
      ? (typedLength - holdingPointerCue.startCharIndex) /
        (holdingPointerCue.endCharIndex - holdingPointerCue.startCharIndex)
      : 0;

  // Flashes the accidental speaker-feed terminal leak on the stage screen during overload, failed hacks, or high-suspicion typos.
  const isSlideGlitching =
    snapshot.lastTrigger === "overload" ||
    snapshot.lastTrigger === "hack-fail" ||
    (snapshot.lastTrigger === "mistake" && snapshot.suspicion >= 65);

  // Keep regular mistakes understated; only fade in a soft red edge tint once suspicion climbs past 70% into high danger.
  const vignetteOpacity =
    snapshot.suspicion >= 70
      ? Math.min(
          0.38,
          ((snapshot.suspicion - 70) / 30) * 0.32 +
            (snapshot.isRising ? 0.06 : 0),
        )
      : 0;

  // Unlocks the covert hack bay immediately while suspicion is paused so every minigame can be tested right away.
  const isHackLocked = !IS_SUSPICION_PAUSED && !snapshot.hasStarted;

  return (
    // Full-screen game viewport layering the 2.5D corporate stage underneath the takt clicker and audience suspicion HUDs.
    <main className="relative h-screen w-screen overflow-hidden bg-zinc-900">
      {/* Live 2.5D boardroom stage reacting to crowd mood, mistakes, slide beats, glitches, suspicion, and bank security capture while projecting the corporate slide deck. */}
      <Stage
        audienceMood={snapshot.audienceMood}
        hasStarted={snapshot.hasStarted}
        isCaught={phase === "lost"}
        isSlideGlitching={isSlideGlitching}
        lastTrigger={snapshot.lastTrigger}
        mistakeCount={snapshot.mistakeCount}
        phase={phase}
        presentation={
          <PresentationScreen
            activePointerCue={activePointerCue}
            isGlitching={isSlideGlitching}
            isLaserDisabled={phase !== "playing"}
            lastPointerResolution={lastPointerResolution}
            onLaserHoverChange={handleLaserHoverChange}
            onPointerViolationChange={setPointerViolation}
            pointerCueMode={activePointerCueMode}
            pointerCueWindowProgress={pointerCueWindowProgress}
            slideIndex={slideIndex}
          />
        }
        slideIndex={slideIndex}
        suspicion={snapshot.suspicion}
        suspicionSnapshot={snapshot}
      />

      {/* Reactive red danger vignette pulsing around the entire game frame during chaotic suspicion spikes. */}
      <motion.div
        animate={{ opacity: vignetteOpacity }}
        className="pointer-events-none fixed inset-0 z-30 shadow-[inset_0_0_120px_rgba(239,68,68,0.85)]"
        transition={{ duration: 0.14 }}
      />

      {/* Top-left stolen-money score tracker displaying live offshore haul and floating minigame payouts. */}
      <LootTracker
        breachesCompleted={breachesCompleted}
        payouts={payouts}
        totalLoot={totalLoot}
      />

      {/* Fixed non-draggable takt screen layered over the game scene alongside the bottom audience meter. */}
      <TaktWindow
        activeFocus={activeFocus}
        activePointerCue={activePointerCue}
        canAdvanceSlide={isSlideSpeechComplete}
        hackPanel={
          <HackBay
            isFocused={activeFocus === "hack"}
            isInputDisabled={phase !== "playing"}
            isLocked={isHackLocked}
            onArmKeyboard={() => setActiveFocus("hack")}
            onHackFail={handleHackFail}
            onStageComplete={handleHackStageComplete}
            resetKey={runCount}
            stageIndex={hackStageIndex}
            stages={roundMinigames}
          />
        }
        isHackLocked={isHackLocked}
        isInputDisabled={phase !== "playing"}
        isLaserHoveringTarget={isHoveringPointerTarget}
        onFocusChange={(nextFocus) => {
          if (nextFocus === "hack" && isHackLocked) {
            return;
          }
          setActiveFocus(nextFocus);
        }}
        onNextSlide={handleNextSlide}
        onSpeechComplete={handleSpeechComplete}
        onSpeechCorrectKey={handleSpeechCorrectKey}
        onSpeechMistake={handleSpeechMistake}
        pauseZone={snapshot.pauseZone}
        pointerCueMode={activePointerCueMode}
        pointerCues={currentSlidePointerCues}
        pointerCueStatuses={pointerCueStatuses}
        speechResetKey={runCount}
        speechText={currentSlide.speakerNotes}
      />

      {/* Full-width audience suspicion meter docked to the bottom edge of the whole game. */}
      <AudienceMeter isPaused={IS_SUSPICION_PAUSED} snapshot={snapshot} />

      {/* Game-over physical security evidence clipboard layered above TaktWindow once the guard capture finishes playing. */}
      <AnimatePresence>
        {showEndOverlay && (
          <motion.div
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-[#090c14]/82 p-6 backdrop-blur-xs"
            exit={{ opacity: 0 }}
            initial={{ opacity: 0 }}
          >
            {/* Outer gunmetal security clipboard housing tilted slightly for tactile Paper Mario charm. */}
            <motion.div
              animate={{ rotate: -1, scale: 1, y: 0 }}
              className="hw-console relative w-full max-w-md rounded-[26px] border-[3px] border-[#0b0e14] p-3.5 pt-6"
              initial={{ rotate: -5, scale: 0.88, y: 20 }}
              transition={{ damping: 20, stiffness: 320, type: "spring" }}
            >
              {/* Machined metal binder clip bolted to the top center of the security clipboard. */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-4 left-1/2 z-20 flex h-9 w-28 -translate-x-1/2 items-center justify-center rounded-t-xl rounded-b-md border-[3px] border-[#0b0e14] bg-gradient-to-b from-[#cbd5e1] via-[#94a3b8] to-[#475569] shadow-[0_4px_0_rgba(0,0,0,0.65),inset_0_2px_0_rgba(255,255,255,0.65)]"
              >
                <span className="h-2 w-12 rounded-full border border-black/70 bg-[#1e293b] shadow-inner" />
              </div>

              {/* Manila bank-security incident dossier clipped onto the board with crisp paper ink typography. */}
              <div className="dossier-paper relative overflow-hidden rounded-2xl border-[2.5px] border-[#1b1726] p-5 text-[#1b1726]">
                {/* Bold angled crimson rubber-ink stamp slammed onto the top-right corner of the incident sheet. */}
                <div className="pointer-events-none absolute top-3.5 right-3.5 rotate-12 rounded-md border-[3px] border-rose-700/80 px-2.5 py-0.5 font-hardware text-xs font-bold tracking-[0.2em] text-rose-700/85 uppercase">
                  Yakalandın
                </div>

                {/* Official bank-security file header tag. */}
                <div className="mb-2.5 flex items-center gap-2 font-hardware text-[11px] font-bold tracking-[0.18em] text-rose-700 uppercase">
                  <ShieldAlert className="h-4 w-4 shrink-0" />
                  <span>Olay Raporu · Kimlik Deşifre Oldu</span>
                </div>

                <h1 className="pr-16 font-display text-2xl font-bold leading-tight tracking-tight text-[#14101c]">
                  Güvenlik seni kürsüden indirdi.
                </h1>

                <p className="mt-2 font-mono text-xs leading-relaxed text-[#4b425c]">
                  Çok fazla takılma, başarısız sızma veya cümle ortasında tuhaf
                  donmalar {difficultyMultiplier.toFixed(1)}x gerilim
                  seviyesinde kimliğini ele verdi. İpucu: Noktalardan hemen
                  sonra nefes al.
                </p>

                {/* Perforated thermal evidence-receipt slip summarizing seized offshore cash and breaches survived. */}
                <div className="mt-4 flex items-center justify-between rounded-xl border-2 border-dashed border-[#1b1726]/45 bg-[#fffcf2] px-3.5 py-2.5 font-mono shadow-[inset_0_2px_4px_rgba(27,23,38,0.08)]">
                  <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-rose-700 uppercase">
                    <Banknote className="h-4 w-4 shrink-0" />
                    <span>El Konulan Para</span>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-extrabold tabular-nums text-[#14101c]">
                      {formatLootAmount(totalLoot)}
                    </div>
                    <div className="text-[10px] font-bold tracking-wider text-[#645a78] uppercase">
                      {/* Turkish keeps nouns singular after numerals, so one template covers all counts. */}
                      {`${breachesCompleted} Sızma Tamamlandı`}
                    </div>
                  </div>
                </div>

                {/* Chunky 3D red arcade push-button with tactile press travel to jump right back into a fresh heist. */}
                <button
                  className="hw-arcade-button mt-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-[2.5px] border-[#14101c] bg-gradient-to-b from-rose-400 via-rose-500 to-rose-600 px-4 py-2.5 font-display text-sm font-bold tracking-wide text-white uppercase transition-all hover:brightness-110"
                  onClick={handleRestart}
                  type="button"
                >
                  <RotateCcw className="h-4 w-4 stroke-[2.5]" />
                  <span>Tekrar Dene (Enter)</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
