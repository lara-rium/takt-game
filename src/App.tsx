// Crisp spy-thriller icons highlight the win/loss overlays, loot summary, standby breach trigger, and instant replay button.
import { Banknote, RotateCcw, ShieldAlert, Trophy, Zap } from "lucide-react";
// Motion animates the chaotic danger edge vignette and pop-in game-over / victory cards.
import { AnimatePresence, motion } from "motion/react";
// React hooks manage focus routing, run phase, slide sync, and replay counters.
import { useCallback, useEffect, useState } from "react";
// Bottom-of-game audience suspicion gauge showing crowd mood, safe breathers, and 100% slack buffer.
import { AudienceMeter } from "./components/AudienceMeter";
// Top-left stolen-money score tracker that escalates as the player completes hacking minigames.
import { LootTracker } from "./components/LootTracker";
// Corporate 50-slide keynote deck renderer projected onto the stage curtain.
import { PresentationScreen } from "./components/PresentationScreen";
// Paper Mario–style 2.5D corporate auditorium hosting the presenter, crowd cutouts, and projection curtain.
import { Stage } from "./components/Stage";
// Floating non-draggable takt display overlay hooked onto the game viewport.
import { TaktWindow } from "./components/TaktWindow";
// Sample keynote script with sentence punctuation for safe breather pauses.
import { sampleSpeechText } from "./data/sampleSpeech";
// Full 50-slide bank presentation deck rendered inside PresentationScreen.
import { presentationSlides } from "./data/slides";
// Heist money tracker state and USD formatter awarded on every completed hacking minigame.
import { formatLootAmount, useHeistLoot } from "./hooks/useHeistLoot";
// Typing-speed-agnostic suspicion engine handling mistakes, pause zones, chaos intensity, and overload slack.
import { useSuspicionEngine } from "./hooks/useSuspicionEngine";
// Shared unions keep focus and phase state aligned across components.
import type { ActiveFocus, GamePhase } from "./types";

// Delay in milliseconds before showing the Game Over card so the guard finishes sprinting across the stage and grabbing the presenter first.
const CAPTURE_OVERLAY_DELAY_MILLISECONDS = 1650;

// Number of sentence beats in the sample keynote used to advance slides naturally as the player types.
const speechSlideBeats = Math.max(1, sampleSpeechText.split(".").length - 1);

// Root application component layering the 2.5D stage, corporate slides, takt device overlay, bottom audience meter, and end-of-run screens.
export function App() {
  // Default keyboard focus to speech so the player can start typing speaker notes right away.
  const [activeFocus, setActiveFocus] = useState<ActiveFocus>("speech");
  // Automatic slide step derived from speech progress so slides advance in rhythm with the keynote.
  const [autoSlideIndex, setAutoSlideIndex] = useState(0);
  // Controls whether the current run is live, busted by security, or completed cleanly.
  const [phase, setPhase] = useState<GamePhase>("playing");
  // Monotonic counter passed into TaktWindow so restarting resets SpeakerNotes cleanly.
  const [runCount, setRunCount] = useState(0);
  // Controls when the end-of-run modal fades in so loss runs hold briefly for the security guard capture animation.
  const [showEndOverlay, setShowEndOverlay] = useState(false);
  // Manual slide offset adjusted with ArrowLeft/ArrowRight so the player can also flip through all 50 slides freely.
  const [slideOffset, setSlideOffset] = useState(0);

  // Transitions the game into the busted state once the 100% suspicion slack buffer fully drains.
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

  // Live WPM-agnostic suspicion loop driven by speech keystrokes and pause zones.
  const { handleCorrectKey, handleMistake, resetEngine, snapshot } =
    useSuspicionEngine({
    onGameOver: handleGameOver,
    phase,
    speechText: sampleSpeechText,
  });

  // Callback ready to wire directly to any hacking minigame's onSuccess prop to siphon stolen money.
  const handleMinigameComplete = useCallback(() => {
    if (phase !== "playing") {
      return;
    }
    awardMinigameCompletion();
  }, [awardMinigameCompletion, phase]);

  // Maps fractional speech progress (0 to 1) onto sequential slide beats without clobbering manual arrow-key browsing.
  const handleSpeechProgress = useCallback((progress: number) => {
    const nextAutoSlideIndex = Math.min(
      speechSlideBeats - 1,
      Math.floor(progress * speechSlideBeats),
    );
    setAutoSlideIndex(nextAutoSlideIndex);
  }, []);

  // Resets suspicion, stolen loot, teleprompter progress, slide position, focus, overlay state, and phase for an instant replay.
  const handleRestart = useCallback(() => {
    resetEngine();
    resetLoot();
    setActiveFocus("speech");
    setAutoSlideIndex(0);
    setPhase("playing");
    setRunCount((previousRunCount) => previousRunCount + 1);
    setShowEndOverlay(false);
    setSlideOffset(0);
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

  // Allows pressing ArrowLeft/ArrowRight to click through slides during play without colliding with single-character typing.
  useEffect(() => {
    if (phase !== "playing") {
      return;
    }

    function handleSlideHotkey(keyboardEvent: KeyboardEvent) {
      if (keyboardEvent.key === "ArrowRight") {
        setSlideOffset((currentOffset) => currentOffset + 1);
      }
      if (keyboardEvent.key === "ArrowLeft") {
        setSlideOffset((currentOffset) => currentOffset - 1);
      }
    }

    window.addEventListener("keydown", handleSlideHotkey);
    return () => window.removeEventListener("keydown", handleSlideHotkey);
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

  // Wraps combined automatic and manual slide offsets cleanly into the 50-slide deck bounds even for negative offsets.
  const slideIndex =
    (((autoSlideIndex + slideOffset) % presentationSlides.length) +
      presentationSlides.length) %
    presentationSlides.length;

  // Flashes the accidental speaker-feed terminal leak on the stage screen during overload or high-suspicion mistakes.
  const isSlideGlitching =
    snapshot.lastTrigger === "overload" ||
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
            isGlitching={isSlideGlitching}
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
        hackPanel={
          /* Temporary standby trigger lets you test stolen-money payouts until live hacking minigames mount with onSuccess={handleMinigameComplete}. */
          <div className="flex h-[165px] flex-col items-center justify-center gap-2.5 rounded-lg border border-dashed border-zinc-800 bg-zinc-900/40 px-4 text-center font-mono text-xs text-zinc-500">
            <span className="tracking-widest text-cyan-400/70 uppercase">
              Hack Bay Ready
            </span>
            <button
              className="flex cursor-pointer items-center gap-1.5 rounded-lg border-2 border-emerald-300 bg-emerald-400 px-3 py-1.5 text-[11px] font-black tracking-wider text-zinc-950 uppercase shadow-[3px_3px_0px_rgba(0,0,0,0.9)] transition-transform hover:bg-emerald-300 active:translate-y-0.5"
              onClick={handleMinigameComplete}
              type="button"
            >
              <Zap className="h-3.5 w-3.5" />
              <span>Simulate Breach</span>
            </button>
          </div>
        }
        isInputDisabled={phase !== "playing"}
        onFocusChange={setActiveFocus}
        onSpeechComplete={() => setPhase("won")}
        onSpeechCorrectKey={handleCorrectKey}
        onSpeechMistake={handleMistake}
        onSpeechProgress={handleSpeechProgress}
        pauseZone={snapshot.pauseZone}
        speechResetKey={runCount}
        speechText={sampleSpeechText}
      />

      {/* Full-width audience suspicion meter docked to the bottom edge of the whole game. */}
      <AudienceMeter snapshot={snapshot} />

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
                    <span className="text-red-400">Cover Blown · Game Over</span>
                  </>
                ) : (
                  <>
                    <Trophy className="h-5 w-5 text-emerald-400" />
                    <span className="text-emerald-400">Keynote Survived</span>
                  </>
                )}
              </div>

              {/* Sentence-cased headlines with terminal punctuation for end-of-run feedback. */}
              <h1 className="font-mono text-2xl font-black tracking-tight text-white">
                {phase === "lost"
                  ? "Security escorted you off the podium."
                  : "The boardroom bought every single word."}
              </h1>

              {/* Sentence-cased subcopy with proper punctuation explaining why the run ended. */}
              <p className="mt-2 font-mono text-xs leading-relaxed text-zinc-400">
                {phase === "lost"
                  ? "Too many stumbles or awkward mid-sentence freezes blew your cover. Tip: catch your breath right after periods."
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
