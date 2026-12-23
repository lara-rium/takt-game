// Crisp directional icons render each stratagem-style override glyph clearly at small scale.
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from "lucide-react";
// Motion animates wrong-key shakes and crisp keycap pop-in per handshake burst.
import { motion } from "motion/react";
// React hooks track current burst round, directional sequence, and keyboard listener state.
import { useEffect, useState } from "react";
// Shared minigame contract ensures consistent focus and callback wiring with the host bay.
import type { MinigameProps } from "../types";

// Four cardinal inputs accepted from both Arrow keys and WASD.
type Direction = "down" | "left" | "right" | "up";

// Full list of directions sampled uniformly when generating each override burst.
const DIRECTIONS: readonly Direction[] = ["down", "left", "right", "up"];
// Number of directional keystrokes per handshake burst.
const SEQUENCE_LENGTH = 4;
// Number of bursts required to complete the TLS override stage.
const TOTAL_ROUNDS = 2;

// Maps keyboard event keys to normalized directions so players can use either Arrows or WASD comfortably.
const KEY_TO_DIRECTION: Record<string, Direction | undefined> = {
  a: "left",
  A: "left",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  ArrowUp: "up",
  d: "right",
  D: "right",
  s: "down",
  S: "down",
  w: "up",
  W: "up",
};

// Maps each direction onto its corresponding lucide icon component.
const DIRECTION_ICON = {
  down: ArrowDown,
  left: ArrowLeft,
  right: ArrowRight,
  up: ArrowUp,
} as const;

// Generates a fresh random directional burst of SEQUENCE_LENGTH steps.
function createSequence(): Direction[] {
  return Array.from(
    { length: SEQUENCE_LENGTH },
    () => DIRECTIONS[Math.floor(Math.random() * DIRECTIONS.length)],
  );
}

// Keyboard directional override minigame: match two fast four-arrow handshake bursts using Arrows or WASD.
export function CipherSequence({
  isFocused,
  onFail,
  onProgress,
  onSuccess,
}: MinigameProps) {
  // Active burst index (0 or 1).
  const [roundIndex, setRoundIndex] = useState(0);
  // Generated directional glyphs for the active burst.
  const [sequence, setSequence] = useState<Direction[]>(() => createSequence());
  // Cursor pointing to the next unmatched arrow inside sequence.
  const [stepIndex, setStepIndex] = useState(0);
  // Brief red error flag triggered when the player presses the wrong direction.
  const [hasErrorFlash, setHasErrorFlash] = useState(false);

  // Automatically clear the red error shake state so the keycaps settle cleanly.
  useEffect(() => {
    if (!hasErrorFlash) {
      return;
    }
    const timeoutId = window.setTimeout(() => setHasErrorFlash(false), 320);
    return () => window.clearTimeout(timeoutId);
  }, [hasErrorFlash]);

  // Listen for Arrow/WASD keys only while keyboard focus belongs to the hack bay.
  useEffect(() => {
    if (!isFocused) {
      return;
    }

    function handleKeyDown(keyboardEvent: KeyboardEvent) {
      // Ignore shortcut combos so browser commands stay intact.
      if (
        keyboardEvent.altKey ||
        keyboardEvent.ctrlKey ||
        keyboardEvent.metaKey
      ) {
        return;
      }

      const direction = KEY_TO_DIRECTION[keyboardEvent.key];
      if (!direction) {
        return;
      }

      keyboardEvent.preventDefault();

      const totalSteps = TOTAL_ROUNDS * SEQUENCE_LENGTH;
      const expectedDirection = sequence[stepIndex];

      if (direction === expectedDirection) {
        const nextStepIndex = stepIndex + 1;
        const completedSteps = roundIndex * SEQUENCE_LENGTH + nextStepIndex;
        onProgress(completedSteps / totalSteps);

        if (nextStepIndex >= SEQUENCE_LENGTH) {
          const nextRoundIndex = roundIndex + 1;
          if (nextRoundIndex >= TOTAL_ROUNDS) {
            setStepIndex(nextStepIndex);
            onSuccess();
          } else {
            // Advance immediately into the second handshake burst with a fresh sequence.
            setRoundIndex(nextRoundIndex);
            setSequence(createSequence());
            setStepIndex(0);
          }
        } else {
          setStepIndex(nextStepIndex);
        }
        return;
      }

      // Wrong key drops the current burst progress back to step 0 and alerts the host suspicion engine.
      setHasErrorFlash(true);
      setStepIndex(0);
      onProgress((roundIndex * SEQUENCE_LENGTH) / totalSteps);
      onFail();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isFocused, onFail, onProgress, onSuccess, roundIndex, sequence, stepIndex]);

  return (
    <div className="flex flex-col gap-3 font-mono">
      {/* Handshake burst counter and live drop status indicator. */}
      <div className="flex items-center justify-between text-[10px] tracking-wider uppercase">
        <span className="rounded border border-zinc-700 bg-zinc-900 px-2 py-0.5 font-bold text-cyan-300">
          Handshake {Math.min(roundIndex + 1, TOTAL_ROUNDS)} / {TOTAL_ROUNDS}
        </span>
        <span
          className={
            hasErrorFlash ? "font-bold text-rose-400" : "text-zinc-400"
          }
        >
          {hasErrorFlash ? "Handshake Dropped!" : "Vector Sync Ready"}
        </span>
      </div>

      {/* Four directional keycaps styled like tactile spy hardware switches. */}
      <motion.div
        animate={hasErrorFlash ? { x: [0, -6, 6, -3, 0] } : { x: 0 }}
        className="grid grid-cols-4 gap-2"
        key={roundIndex}
        transition={{ duration: 0.22 }}
      >
        {sequence.map((direction, index) => {
          const IconComponent = DIRECTION_ICON[direction];
          const isMatched = index < stepIndex;
          const isCurrent = index === stepIndex;

          return (
            <div
              className={`flex h-14 items-center justify-center rounded-xl border-2 transition-all ${
                hasErrorFlash
                  ? "border-rose-400 bg-rose-500/20 text-rose-200"
                  : isMatched
                    ? "border-emerald-400 bg-emerald-400/20 text-emerald-300 shadow-[0_0_10px_rgba(52,211,153,0.3)]"
                    : isCurrent
                      ? "border-cyan-400 bg-cyan-400/15 text-cyan-200 shadow-[0_0_12px_rgba(34,211,238,0.35)]"
                      : "border-zinc-800 bg-zinc-900 text-zinc-500"
              }`}
              key={`${roundIndex}-${index}`}
            >
              <IconComponent className="h-6 w-6 stroke-[2.5]" />
            </div>
          );
        })}
      </motion.div>

      {/* Compact key-binding legend below the arrow row. */}
      <div className="flex items-center justify-between text-[11px] text-zinc-400">
        <span>Punch in the override vector.</span>
        <span className="rounded border border-zinc-700 bg-zinc-900 px-2 py-0.5 text-[10px] font-bold text-amber-300">
          ARROWS / WASD
        </span>
      </div>
    </div>
  );
}
