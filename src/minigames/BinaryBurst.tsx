// Crisp binary icon reinforces the raw bitstream register aesthetic.
import { Binary } from "lucide-react";
// Motion jolts the bitstream row when the player presses the wrong bit key.
import { motion } from "motion/react";
// React hooks track the randomized 8-bit register, cursor index, and mistake flash.
import { useEffect, useState } from "react";
// Shared minigame contract keeps focus and host callbacks uniform across every breach stage.
import type { MinigameProps } from "../types";

// Number of bits in the flush buffer.
const BIT_LENGTH = 8;

// Generates an eight-bit random stream of "0" and "1" characters.
function createBitstream(): string[] {
  return Array.from({ length: BIT_LENGTH }, () =>
    Math.random() < 0.5 ? "0" : "1",
  );
}

// Keyboard reflex minigame: type a glowing 8-bit binary register cleanly using the 0 and 1 keys.
export function BinaryBurst({
  isFocused,
  onFail,
  onProgress,
  onSuccess,
}: MinigameProps) {
  // Eight randomized binary digits generated once per mount.
  const [bits] = useState<string[]>(createBitstream);
  // Index of the next bit the player must type.
  const [stepIndex, setStepIndex] = useState(0);
  // Brief red error flag triggered when the wrong bit key is pressed.
  const [hasErrorFlash, setHasErrorFlash] = useState(false);

  // Clear the brief error shake automatically.
  useEffect(() => {
    if (!hasErrorFlash) {
      return;
    }
    const timeoutId = window.setTimeout(() => setHasErrorFlash(false), 280);
    return () => window.clearTimeout(timeoutId);
  }, [hasErrorFlash]);

  // Listens for "0" and "1" keys only while keyboard focus is armed on the hack bay.
  useEffect(() => {
    if (!isFocused) {
      return;
    }

    function handleKeyDown(keyboardEvent: KeyboardEvent) {
      if (keyboardEvent.key !== "0" && keyboardEvent.key !== "1") {
        return;
      }

      keyboardEvent.preventDefault();
      if (stepIndex >= BIT_LENGTH) {
        return;
      }

      if (keyboardEvent.key === bits[stepIndex]) {
        const nextStepIndex = stepIndex + 1;
        setStepIndex(nextStepIndex);
        onProgress(nextStepIndex / BIT_LENGTH);

        if (nextStepIndex >= BIT_LENGTH) {
          onSuccess();
        }
        return;
      }

      setHasErrorFlash(true);
      onFail();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [bits, isFocused, onFail, onProgress, onSuccess, stepIndex]);

  return (
    <div className="flex flex-col gap-3 font-mono">
      {/* Header showing remaining bits and parity status. */}
      <div className="flex items-center justify-between text-[10px] tracking-wider uppercase">
        <span className="flex items-center gap-1 text-cyan-300">
          <Binary className="h-3 w-3" />
          <span>Flush 8-Bit Register</span>
        </span>
        <span
          className={
            hasErrorFlash ? "font-bold text-rose-400" : "text-zinc-400"
          }
        >
          {hasErrorFlash ? "Bit Parity Error!" : `${stepIndex} / ${BIT_LENGTH}`}
        </span>
      </div>

      {/* Eight glowing LED bit blocks advancing from left to right. */}
      <motion.div
        animate={hasErrorFlash ? { x: [0, -6, 6, -3, 0] } : { x: 0 }}
        className="grid grid-cols-8 gap-1.5"
        transition={{ duration: 0.2 }}
      >
        {bits.map((bit, index) => {
          const isMatched = index < stepIndex;
          const isCurrent = index === stepIndex;

          return (
            <div
              className={`flex h-14 items-center justify-center rounded-lg border-2 text-lg font-black transition-all ${
                hasErrorFlash && isCurrent
                  ? "border-rose-400 bg-rose-500/25 text-rose-100"
                  : isMatched
                    ? "border-emerald-400 bg-emerald-400/20 text-emerald-300"
                    : isCurrent
                      ? "border-cyan-300 bg-cyan-400/20 text-white shadow-[0_0_12px_rgba(34,211,238,0.4)]"
                      : "border-zinc-800 bg-zinc-900 text-zinc-500"
              }`}
              key={index}
            >
              {bit}
            </div>
          );
        })}
      </motion.div>

      {/* Key legend beneath the register row. */}
      <div className="flex items-center justify-between text-[11px] text-zinc-400">
        <span>Hammer the binary stream in order.</span>
        <span className="rounded border border-zinc-700 bg-zinc-900 px-2 py-0.5 text-[10px] font-bold text-amber-300">
          0 / 1 KEYS
        </span>
      </div>
    </div>
  );
}
