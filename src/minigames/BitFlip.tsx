// Crisp check icon emphasizes the parity commit button.
import { Binary, Check } from "lucide-react";
// Motion jolts the switch bank when the player verifies a mismatched byte sum.
import { motion } from "motion/react";
// React hooks and mouse event types manage bit toggles, round count, and error feedback.
import { type MouseEvent, useEffect, useState } from "react";
// Shared minigame contract keeps host callbacks uniform across every breach stage.
import type { MinigameProps } from "../types";

// Five binary place values totaling up to 31.
const BIT_WEIGHTS = [16, 8, 4, 2, 1] as const;
// Number of checksum bytes required to clear the stage.
const TOTAL_ROUNDS = 2;

// Generates a non-trivial target checksum between 5 and 29 so multiple switches must be toggled.
function createTargetByte(excludeValue?: number): number {
  let candidate = 5 + Math.floor(Math.random() * 25);
  while (candidate === excludeValue) {
    candidate = 5 + Math.floor(Math.random() * 25);
  }
  return candidate;
}

// Mouse binary-adder minigame: flip five bit switches to match the target decimal checksum twice.
export function BitFlip({ onFail, onProgress, onSuccess }: MinigameProps) {
  // Active checksum round (0 or 1).
  const [roundIndex, setRoundIndex] = useState(0);
  // Target decimal value the five bit switches must add up to.
  const [targetValue, setTargetValue] = useState<number>(() =>
    createTargetByte(),
  );
  // Toggle state for each of the five binary switches (all off at start of each round).
  const [bits, setBits] = useState<boolean[]>([
    false,
    false,
    false,
    false,
    false,
  ]);
  // Brief red error flag when clicking Verify with the wrong sum.
  const [hasErrorFlash, setHasErrorFlash] = useState(false);

  // Current decimal sum of all switched-on bits.
  const currentSum = bits.reduce(
    (sum, isEnabled, index) => sum + (isEnabled ? BIT_WEIGHTS[index] : 0),
    0,
  );
  const isMatched = currentSum === targetValue;

  // Clear the brief mismatch error flash automatically.
  useEffect(() => {
    if (!hasErrorFlash) {
      return;
    }
    const timeoutId = window.setTimeout(() => setHasErrorFlash(false), 320);
    return () => window.clearTimeout(timeoutId);
  }, [hasErrorFlash]);

  // Toggles a single binary switch without stealing keyboard focus from speaker notes.
  function handleBitToggle(
    bitIndex: number,
    mouseEvent: MouseEvent<HTMLButtonElement>,
  ) {
    mouseEvent.stopPropagation();
    setBits((previousBits) =>
      previousBits.map((value, index) => (index === bitIndex ? !value : value)),
    );
  }

  // Validates the current switch sum against targetValue and advances round or fires onFail.
  function handleVerifyClick(mouseEvent: MouseEvent<HTMLButtonElement>) {
    mouseEvent.stopPropagation();

    if (isMatched) {
      const nextRoundIndex = roundIndex + 1;
      onProgress(nextRoundIndex / TOTAL_ROUNDS);

      if (nextRoundIndex >= TOTAL_ROUNDS) {
        onSuccess();
      } else {
        setRoundIndex(nextRoundIndex);
        setTargetValue(createTargetByte(targetValue));
        setBits([false, false, false, false, false]);
      }
      return;
    }

    setHasErrorFlash(true);
    onFail();
  }

  return (
    <div
      className="flex flex-col gap-2.5 font-mono"
      onClick={(mouseEvent) => mouseEvent.stopPropagation()}
    >
      {/* Header comparing target decimal checksum against current switch total. */}
      <div className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900/90 px-2.5 py-1.5 text-[11px]">
        <span className="flex items-center gap-1.5 text-zinc-400">
          <Binary className="h-3.5 w-3.5 text-cyan-300" />
          <span>
            Bayt {roundIndex + 1}/{TOTAL_ROUNDS} · Hedef:{" "}
            <strong className="text-amber-300">{targetValue}</strong>
          </span>
        </span>
        <span
          className={
            hasErrorFlash
              ? "font-bold text-rose-400"
              : isMatched
                ? "font-bold text-emerald-300"
                : "text-cyan-300"
          }
        >
          Toplam: {currentSum}
        </span>
      </div>

      {/* Five tactile binary switches paired with a compact Verify trigger. */}
      <motion.div
        animate={hasErrorFlash ? { x: [0, -5, 5, -2, 0] } : { x: 0 }}
        className="grid grid-cols-6 gap-1.5"
        transition={{ duration: 0.2 }}
      >
        {BIT_WEIGHTS.map((weight, bitIndex) => {
          const isOn = bits[bitIndex];

          return (
            <button
              className={`flex h-14 cursor-pointer flex-col items-center justify-center rounded-lg border-2 transition-colors ${
                isOn
                  ? "border-cyan-400 bg-cyan-400/20 text-cyan-200 shadow-[0_0_8px_rgba(34,211,238,0.25)]"
                  : "border-zinc-700 bg-zinc-900 text-zinc-500 hover:border-zinc-500"
              }`}
              key={weight}
              onClick={(mouseEvent) => handleBitToggle(bitIndex, mouseEvent)}
              type="button"
            >
              <span className="text-sm font-black">{isOn ? "1" : "0"}</span>
              <span className="text-[9px] text-zinc-400">+{weight}</span>
            </button>
          );
        })}

        <button
          className={`flex h-14 cursor-pointer flex-col items-center justify-center rounded-lg border-2 text-[9px] font-bold tracking-wider uppercase transition-all active:translate-y-0.5 ${
            isMatched
              ? "border-emerald-300 bg-emerald-400 text-zinc-950 hover:bg-emerald-300"
              : "border-zinc-700 bg-zinc-900 text-zinc-300 hover:border-cyan-400"
          }`}
          onClick={handleVerifyClick}
          type="button"
        >
          <Check className="mb-0.5 h-3.5 w-3.5" />
          <span>Onayla</span>
        </button>
      </motion.div>
    </div>
  );
}
