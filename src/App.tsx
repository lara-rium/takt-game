// Crisp spy-thriller icons highlight the win/loss overlays, loot summary, and instant replay button.
import { Banknote, RotateCcw, ShieldAlert, Trophy } from "lucide-react";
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
// Dummy speech-synced laser pointer cues; another agent will swap these for real speech triggers and slide elements.
import { samplePointerCues } from "./data/pointerCues";
// Full 50-slide bank presentation deck with synced per-slide speaker notes rendered inside PresentationScreen and TaktWindow.
import { presentationSlides } from "./data/slides";
// Heist money tracker state and USD formatter awarded on every completed hacking minigame.
import { formatLootAmount, useHeistLoot } from "./hooks/useHeistLoot";
// Typing-speed-agnostic suspicion engine handling mistakes, hack blunders, pause zones, chaos intensity, and overload slack.
import { useSuspicionEngine } from "./hooks/useSuspicionEngine";
// Sequential five-stage covert hacking bay mounted inside TaktWindow.
import { HackBay } from "./minigames/HackBay";
// Full pool of registered hacking minigames plus its entry type so each round can draw a random five-stage lineup.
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

// Distinguishes getting busted by security from finishing the keynote before draining the bank vault.
type LoseReason = "suspicion" | "unfinished-hack";

// Temporary testing toggle that pauses the audience suspicion progress bar and unlocks the hack bay immediately.
const IS_SUSPICION_PAUSED = true;
// Caps each round at five randomly drawn minigames even as more modules get added to minigameRegistry.
const MINIGAMES_PER_ROUND = 5;

// Fisher-Yates shuffles a copy of the registered pool and slices five unique minigames for one round.
// parameter pool: full readonly registry of available minigames; copied first so the shared registry is never mutated.
function pickRoundMinigames(
  pool: readonly MinigameDefinition[],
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
  // Keeps only the first five shuffled entries; slice also works safely if the pool ever has fewer than five items.
  return shuffledPool.slice(0, MINIGAMES_PER_ROUND);
}

// Root application component layering the 2.5D stage, corporate slides, takt device overlay, bottom audience meter, and end-of-run screens.
export function App() {
  // Default keyboard focus to speech so the player can start typing speaker notes right away.
  const [activeFocus, setActiveFocus] = useState<ActiveFocus>("speech");
  // Zero-based index into roundMinigames tracking how many of the five bank hack stages are complete.
  const [hackStageIndex, setHackStageIndex] = useState(0);
  // True while the player's laser dot is positioned over the currently displayed slide target.
  const [isHoveringPointerTarget, setIsHoveringPointerTarget] = useState(false);
  // Unlocks the takt Next Slide clicker button once the current slide's speaker notes are fully typed.
  const [isSlideSpeechComplete, setIsSlideSpeechComplete] = useState(false);
  // Most recent completed or missed cue notice forwarded to PresentationScreen for its floating confirmation pop.
  const [lastPointerResolution, setLastPointerResolution] =
    useState<CueResolutionNotice | null>(null);
  // Explains whether a lost run ended from 100% suspicion or wrapping the speech before breaching all five stages.
  const [loseReason, setLoseReason] = useState<LoseReason>("suspicion");
  // Controls whether the current run is live, busted by security, or completed cleanly.
  const [phase, setPhase] = useState<GamePhase>("playing");
  // Maps resolved pointer cue ids to "completed" or "missed" so both slide targets and SpeakerNotes hover areas stay synced.
  const [pointerCueStatuses, setPointerCueStatuses] = useState<
    Record<string, PointerCueStatus>
  >({});
  // Cue whose speech area just finished while the player was still hovering; stays active in "release" mode until they move the laser off.
  const [releasingPointerCue, setReleasingPointerCue] =
    useState<SlidePointerCue | null>(null);
  // Stores the five randomly picked, shuffled minigames for the active round; the lazy initializer callback runs only on mount instead of reshuffling on every render.
  const [roundMinigames, setRoundMinigames] = useState<MinigameDefinition[]>(
    () => pickRoundMinigames(minigameRegistry),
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

  // Pull the active slide directly so visuals and speaker notes can never drift out of sync.
  const currentSlide = presentationSlides[slideIndex];

  // Transitions the game into the busted state once the 100% suspicion slack buffer fully drains.
  const handleGameOver = useCallback(() => {
    setLoseReason("suspicion");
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

  // Live WPM-agnostic suspicion loop driven by speech keystrokes, hack blunders, pause zones, and slide laser cues for the active slide.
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
    isPaused: IS_SUSPICION_PAUSED,
    onGameOver: handleGameOver,
    phase,
    speechText: currentSlide.speakerNotes,
  });

  // Awards escalating heist loot, advances to the next hack stage, and returns keyboard focus to speech automatically when the next stage needs no keys.
  // Depends on awardMinigameCompletion, phase, and roundMinigames so focus and payout checks always inspect live state.
  const handleHackStageComplete = useCallback(
    (completedStageIndex: number) => {
      if (phase === "playing") {
        awardMinigameCompletion();
      }
      const nextStageIndex = completedStageIndex + 1;
      setHackStageIndex(nextStageIndex);

      const nextStage = roundMinigames[nextStageIndex];
      if (!nextStage || nextStage.inputMode === "mouse") {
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
        const enteredNextCue = samplePointerCues.some(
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

      const expiredHoldCues = samplePointerCues.filter(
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
    [resolvePointerCue],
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

  // Unlocks the takt clicker button when the active slide's notes finish, or resolves win/loss after the final slide based on hack completion.
  const handleSpeechComplete = useCallback(() => {
    if (slideIndex < presentationSlides.length - 1) {
      setIsSlideSpeechComplete(true);
      return;
    }

    if (hackStageIndex >= roundMinigames.length) {
      setPhase("won");
      return;
    }

    setLoseReason("unfinished-hack");
    setPhase("lost");
  }, [hackStageIndex, roundMinigames.length, slideIndex]);

  // Advances to the next slide only when the player clicks the unlocked Next Slide button on takt.
  const handleNextSlide = useCallback(() => {
    if (!isSlideSpeechComplete || slideIndex >= presentationSlides.length - 1) {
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
    setSlideIndex((currentSlideIndex) => currentSlideIndex + 1);
    setTypedLength(0);
  }, [isSlideSpeechComplete, resetSlideCursor, setPointerViolation, slideIndex]);

  // Resets suspicion, stolen loot, hack stages, randomized round lineup, pointer cues, teleprompter progress, slide position, focus, overlay state, and phase for an instant replay.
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
    setLoseReason("suspicion");
    setPhase("playing");
    setPointerCueStatuses({});
    setReleasingPointerCue(null);
    // Draws a fresh random five-minigame sequence so replays never repeat the exact same static lineup.
    setRoundMinigames(pickRoundMinigames(minigameRegistry));
    setRunCount((previousRunCount) => previousRunCount + 1);
    setShowEndOverlay(false);
    setSlideIndex(0);
    setTypedLength(0);
  }, [resetEngine, resetLoot]);

  // Shows the victory modal immediately on win, while giving the security guard a brief spotlight beat to catch the player on loss.
  useEffect(() => {
    if (phase === "playing") {
      setShowEndOverlay(false);
      return;
    }

    if (phase === "won") {
      setShowEndOverlay(true);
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

  // Picks the first unresolved dummy pointer cue whose speech character window contains the current typing caret.
  const holdingPointerCue =
    samplePointerCues.find(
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

  // Count of remaining unbreached hack stages in this round displayed if the speech wraps too early.
  const remainingHackStages = Math.max(
    0,
    roundMinigames.length - hackStageIndex,
  );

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
        pointerCues={samplePointerCues}
        pointerCueStatuses={pointerCueStatuses}
        speechResetKey={runCount}
        speechText={currentSlide.speakerNotes}
      />

      {/* Full-width audience suspicion meter docked to the bottom edge of the whole game. */}
      <AudienceMeter isPaused={IS_SUSPICION_PAUSED} snapshot={snapshot} />

      {/* Game-over and victory modal overlay layered above TaktWindow once any capture animation finishes playing. */}
      <AnimatePresence>
        {showEndOverlay && (
          <motion.div
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-zinc-950/80 p-6 backdrop-blur-xs"
            exit={{ opacity: 0 }}
            initial={{ opacity: 0 }}
          >
            <motion.div
              animate={{ rotate: 0, scale: 1, y: 0 }}
              className={`w-full max-w-md rounded-2xl border-2 bg-zinc-950 p-6 text-zinc-100 shadow-[8px_8px_0px_rgba(0,0,0,0.95)] ${
                phase === "lost" ? "border-red-400" : "border-emerald-400"
              }`}
              initial={{ rotate: phase === "lost" ? -2 : 2, scale: 0.92, y: 12 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              <div className="mb-3 flex items-center gap-2.5 font-mono text-xs font-bold tracking-widest uppercase">
                {phase === "lost" ? (
                  <>
                    <ShieldAlert className="h-5 w-5 text-red-400" />
                    {/* Proper title casing keeps overlay status badges readable even if CSS uppercase is removed. */}
                    <span className="text-red-400">
                      {loseReason === "unfinished-hack"
                        ? "Heist Incomplete · Game Over"
                        : "Cover Blown · Game Over"}
                    </span>
                  </>
                ) : (
                  <>
                    <Trophy className="h-5 w-5 text-emerald-400" />
                    <span className="text-emerald-400">
                      Vault Drained · Heist Complete
                    </span>
                  </>
                )}
              </div>

              {/* Sentence-cased headlines with terminal punctuation for end-of-run feedback. */}
              <h1 className="font-mono text-2xl font-black tracking-tight text-white">
                {phase === "lost"
                  ? loseReason === "unfinished-hack"
                    ? "The keynote ended before the vault drained."
                    : "Security escorted you off the podium."
                  : `All ${roundMinigames.length} servers breached and the boardroom bought every word.`}
              </h1>

              {/* Sentence-cased subcopy with proper punctuation explaining why the run ended. */}
              <p className="mt-2 font-mono text-xs leading-relaxed text-zinc-400">
                {phase === "lost"
                  ? loseReason === "unfinished-hack"
                    ? `You wrapped up with ${remainingHackStages} of ${roundMinigames.length} hack stages still locked. Breach every module before typing the final word.`
                    : "Too many stumbles, failed hacks, or awkward mid-sentence freezes blew your cover. Tip: catch your breath right after periods."
                  : totalLoot > 0
                    ? "Zero handcuffs, maximum synergy, and one noticeably lighter vault."
                    : "You delivered a flawless keynote and forgot to steal a single dollar."}
              </p>

              {/* Final heist loot readout summarizing stolen dollars (or funds seized on arrest) alongside breach count. */}
              <div
                className={`mt-4 flex items-center justify-between rounded-xl border-2 px-3.5 py-2.5 font-mono ${
                  phase === "lost"
                    ? "border-red-400/50 bg-red-500/10"
                    : "border-emerald-400/60 bg-emerald-400/10"
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-bold tracking-wider uppercase">
                  <Banknote
                    className={`h-4 w-4 ${phase === "lost" ? "text-red-300" : "text-emerald-300"}`}
                  />
                  <span
                    className={
                      phase === "lost" ? "text-red-200" : "text-emerald-200"
                    }
                  >
                    {phase === "lost" ? "Funds Seized" : "Total Stolen"}
                  </span>
                </div>
                <div className="text-right">
                  <div
                    className={`text-lg font-black tabular-nums ${
                      phase === "lost" ? "text-red-300" : "text-emerald-300"
                    }`}
                  >
                    {formatLootAmount(totalLoot)}
                  </div>
                  <div className="text-[10px] tracking-wider text-zinc-400 uppercase">
                    {breachesCompleted === 1
                      ? "1 Breach Completed"
                      : `${breachesCompleted} Breaches Completed`}
                  </div>
                </div>
              </div>

              <button
                className={`mt-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-2 px-4 py-2.5 font-mono text-xs font-bold tracking-wider uppercase shadow-[4px_4px_0px_rgba(0,0,0,0.9)] transition-transform active:translate-y-0.5 ${
                  phase === "lost"
                    ? "border-red-300 bg-red-500 text-zinc-950 hover:bg-red-400"
                    : "border-emerald-300 bg-emerald-400 text-zinc-950 hover:bg-emerald-300"
                }`}
                onClick={handleRestart}
                type="button"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Try Again (Enter)</span>
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
