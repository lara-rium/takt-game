// Crisp spy-thriller icons highlight the win/loss overlays and instant replay button.
import { RotateCcw, ShieldAlert, Trophy } from "lucide-react";
// Motion animates the chaotic danger edge vignette and pop-in game-over / victory cards.
import { AnimatePresence, motion } from "motion/react";
// React hooks manage focus routing, run phase, and replay counters.
import { useCallback, useEffect, useState } from "react";
// Bottom-of-game audience suspicion gauge showing crowd mood, safe breathers, and 100% slack buffer.
import { AudienceMeter } from "./components/AudienceMeter";
// Floating non-draggable takt display overlay hooked onto the game viewport.
import { TaktWindow } from "./components/TaktWindow";
// Sample keynote script with sentence punctuation for safe breather pauses.
import { sampleSpeechText } from "./data/sampleSpeech";
// Typing-speed-agnostic suspicion engine handling mistakes, pause zones, chaos intensity, and overload slack.
import { useSuspicionEngine } from "./hooks/useSuspicionEngine";
// Shared unions keep focus and phase state aligned across components.
import type { ActiveFocus, GamePhase } from "./types";

// Root application component layering the game camera scene, takt device overlay, bottom audience meter, and end-of-run screens.
export function App() {
  // Default keyboard focus to speech so the player can start typing speaker notes right away.
  const [activeFocus, setActiveFocus] = useState<ActiveFocus>("speech");
  // Controls whether the current run is live, busted by security, or completed cleanly.
  const [phase, setPhase] = useState<GamePhase>("playing");
  // Monotonic counter passed into TaktWindow so restarting resets SpeakerNotes cleanly.
  const [runCount, setRunCount] = useState(0);

  // Transitions the game into the busted state once the 100% suspicion slack buffer fully drains.
  const handleGameOver = useCallback(() => {
    setPhase("lost");
  }, []);

  // Live WPM-agnostic suspicion loop driven by speech keystrokes and pause zones.
  const {
    handleBackspace,
    handleCorrectKey,
    handleMistake,
    resetEngine,
    snapshot,
  } = useSuspicionEngine({
    onGameOver: handleGameOver,
    phase,
    speechText: sampleSpeechText,
  });

  // Resets suspicion, teleprompter progress, focus, and phase for an instant replay.
  const handleRestart = useCallback(() => {
    resetEngine();
    setActiveFocus("speech");
    setPhase("playing");
    setRunCount((previousRunCount) => previousRunCount + 1);
  }, [resetEngine]);

  // Allows pressing Enter on the game-over or victory overlay to jump right back into a new run.
  useEffect(() => {
    if (phase === "playing") {
      return;
    }

    function handleRestartHotkey(keyboardEvent: KeyboardEvent) {
      if (keyboardEvent.key === "Enter") {
        handleRestart();
      }
    }

    window.addEventListener("keydown", handleRestartHotkey);
    return () => window.removeEventListener("keydown", handleRestartHotkey);
  }, [handleRestart, phase]);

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
    // Full-screen placeholder stage representing the main game camera scene underneath the takt and audience HUDs.
    <main className="relative h-screen w-screen overflow-hidden bg-zinc-900">
      {/* Subtle scene label marking the background layer where the presentation & boardroom views live (proper casing in source text). */}
      <div className="flex h-full w-full items-center justify-center font-mono text-xs tracking-[0.25em] text-zinc-600 uppercase">
        Game Camera View
      </div>

      {/* Reactive red danger vignette pulsing around the entire game frame during chaotic suspicion spikes. */}
      <motion.div
        animate={{ opacity: vignetteOpacity }}
        className="pointer-events-none fixed inset-0 z-30 shadow-[inset_0_0_120px_rgba(239,68,68,0.85)]"
        transition={{ duration: 0.14 }}
      />

      {/* Fixed non-draggable takt screen layered over the game scene above the bottom audience meter. */}
      <TaktWindow
        activeFocus={activeFocus}
        isInputDisabled={phase !== "playing"}
        onFocusChange={setActiveFocus}
        onSpeechBackspace={handleBackspace}
        onSpeechComplete={() => setPhase("won")}
        onSpeechCorrectKey={handleCorrectKey}
        onSpeechMistake={handleMistake}
        pauseZone={snapshot.pauseZone}
        speechResetKey={runCount}
        speechText={sampleSpeechText}
      />

      {/* Full-width audience suspicion meter docked to the bottom edge of the whole game. */}
      <AudienceMeter snapshot={snapshot} />

      {/* Game-over and victory modal overlay with bold Paper Mario borders and instant retry action. */}
      <AnimatePresence>
        {phase !== "playing" && (
          <motion.div
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/80 p-6 backdrop-blur-xs"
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
                  : "Zero handcuffs, maximum synergy. Ready for another keynote?"}
              </p>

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
