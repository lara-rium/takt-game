// Crisp directional chevrons visualize each rotatable digit tumbler.
import { ChevronDown, ChevronUp } from "lucide-react";
// Motion jolts the register bank when the player submits a mismatched offset code.
import { motion } from "motion/react";
// React hooks track randomized target address, dial positions, active slot, and mismatch flash.
import { useEffect, useState } from "react";
// Shared minigame contract keeps focus and host callbacks uniform across every breach stage.
import type { MinigameProps } from "../types";

// Number of decimal dial columns inside the memory offset register.
const DIAL_COUNT = 3;

// Generates three target digits between 1 and 9 so every dial requires adjustment from zero.
function createTargetAddress(): number[] {
  return Array.from({ length: DIAL_COUNT }, () => 1 + Math.floor(Math.random() * 9));
}

// Keyboard tumbler minigame: move between three dials with Left/Right, spin digits with Up/Down, and press Enter to lock.
export function HexScroll({
  isFocused,
  onFail,
  onProgress,
  onSuccess,
}: MinigameProps) {
  // Randomized three-digit target memory offset generated once per mount.
  const [targetDigits] = useState<number[]>(createTargetAddress);
  // Player-controlled dial digits starting at [0, 0, 0].
  const [dialDigits, setDialDigits] = useState<number[]>([0, 0, 0]);
  // Currently highlighted dial column index (0, 1, or 2).
  const [selectedColumn, setSelectedColumn] = useState(0);
  // Brief red error flag triggered when pressing Enter before all three dials match.
  const [hasErrorFlash, setHasErrorFlash] = useState(false);

  // Report live fractional match progress (capped at 0.9 until Enter commits).
  useEffect(() => {
    const matchedCount = dialDigits.filter(
      (digit, index) => digit === targetDigits[index],
    ).length;
    onProgress(Math.min(0.9, matchedCount / DIAL_COUNT));
  }, [dialDigits, onProgress, targetDigits]);

  // Clear the brief error shake automatically.
  useEffect(() => {
    if (!hasErrorFlash) {
      return;
    }
    const timeoutId = window.setTimeout(() => setHasErrorFlash(false), 300);
    return () => window.clearTimeout(timeoutId);
  }, [hasErrorFlash]);

  // Listens for Arrow/WASD navigation and Enter submission while keyboard focus is armed on the hack bay.
  useEffect(() => {
    if (!isFocused) {
      return;
    }

    function handleKeyDown(keyboardEvent: KeyboardEvent) {
      const key = keyboardEvent.key;

      if (key === "ArrowLeft" || key === "a" || key === "A") {
        keyboardEvent.preventDefault();
        setSelectedColumn(
          (previousColumn) => (previousColumn + DIAL_COUNT - 1) % DIAL_COUNT,
        );
        return;
      }

      if (key === "ArrowRight" || key === "d" || key === "D") {
        keyboardEvent.preventDefault();
        setSelectedColumn(
          (previousColumn) => (previousColumn + 1) % DIAL_COUNT,
        );
        return;
      }

      if (key === "ArrowUp" || key === "w" || key === "W") {
        keyboardEvent.preventDefault();
        setDialDigits((previousDigits) =>
          previousDigits.map((digit, index) =>
            index === selectedColumn ? (digit + 1) % 10 : digit,
          ),
        );
        return;
      }

      if (key === "ArrowDown" || key === "s" || key === "S") {
        keyboardEvent.preventDefault();
        setDialDigits((previousDigits) =>
          previousDigits.map((digit, index) =>
            index === selectedColumn ? (digit + 9) % 10 : digit,
          ),
        );
        return;
      }

      if (key === "Enter" || key === " ") {
        keyboardEvent.preventDefault();
        const isAllMatched = dialDigits.every(
          (digit, index) => digit === targetDigits[index],
        );

        if (isAllMatched) {
          onProgress(1);
          onSuccess();
          return;
        }

        setHasErrorFlash(true);
        onFail();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    dialDigits,
    isFocused,
    onFail,
    onProgress,
    onSuccess,
    selectedColumn,
    targetDigits,
  ]);

  const isAllMatched = dialDigits.every(
    (digit, index) => digit === targetDigits[index],
  );

  return (
    <div className="flex flex-col gap-2.5 font-mono">
      {/* Target offset header comparing required vault digits against live status. */}
      <div className="flex items-center justify-between text-[10px] tracking-wider uppercase">
        <span className="text-zinc-400">
          Hedef Adres:{" "}
          <strong className="text-amber-300">{targetDigits.join(" - ")}</strong>
        </span>
        <span
          className={
            hasErrorFlash
              ? "font-bold text-rose-400"
              : isAllMatched
                ? "font-bold text-emerald-300"
                : "text-cyan-300"
          }
        >
          {hasErrorFlash
            ? "Adres Uyuşmadı!"
            : isAllMatched
              ? "Enter'a Bas!"
              : "Kaydı Ayarla"}
        </span>
      </div>

      {/* Three rotatable vertical digit tumblers. */}
      <motion.div
        animate={hasErrorFlash ? { x: [0, -6, 6, -3, 0] } : { x: 0 }}
        className="grid grid-cols-3 gap-2"
        transition={{ duration: 0.2 }}
      >
        {dialDigits.map((digit, columnIndex) => {
          const isSelected = columnIndex === selectedColumn;
          const isMatched = digit === targetDigits[columnIndex];

          return (
            <div
              className={`flex flex-col items-center justify-center rounded-xl border-2 py-1 transition-all ${
                isSelected
                  ? "border-cyan-400 bg-cyan-400/15 shadow-[0_0_10px_rgba(34,211,238,0.3)]"
                  : isMatched
                    ? "border-emerald-500/60 bg-emerald-500/10"
                    : "border-zinc-800 bg-zinc-900"
              }`}
              key={columnIndex}
            >
              <ChevronUp
                className={`h-3 w-3 ${isSelected ? "text-cyan-300" : "text-zinc-600"}`}
              />
              <span
                className={`text-xl font-black leading-none ${
                  isMatched ? "text-emerald-300" : "text-white"
                }`}
              >
                {digit}
              </span>
              <ChevronDown
                className={`h-3 w-3 ${isSelected ? "text-cyan-300" : "text-zinc-600"}`}
              />
            </div>
          );
        })}
      </motion.div>

      {/* Compact key-binding legend below the tumblers. */}
      <div className="flex items-center justify-between text-[10px] text-zinc-400">
        <span>Ayarlamak için Oklar/WASD.</span>
        <span className="rounded border border-zinc-700 bg-zinc-900 px-2 py-0.5 font-bold text-amber-300">
          KİLİT İÇİN ENTER
        </span>
      </div>
    </div>
  );
}
