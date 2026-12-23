// Crisp zap and check icons distinguish glowing overloaded fuses from bypassed slots.
import { Check, Zap } from "lucide-react";
// Motion jolts the breaker box when pulling the wrong fuse or tapping the wrong jumper key.
import { motion } from "motion/react";
// React hooks track cleared fuse count, active overloaded slot, pulled state, and error flash.
import { useEffect, useState } from "react";
// Shared minigame contract keeps focus and host callbacks uniform across every breach stage.
import type { MinigameProps } from "../types";

// Number of numbered fuse slots inside the bank breaker bus.
const FUSE_COUNT = 4;
// Total blown fuses to pull and jumper-bypass in this stage.
const TOTAL_BYPASSES = 3;

// Picks a fresh overloaded fuse index (0 to 3), avoiding repeating the previous slot.
function pickNextFuseIndex(excludeIndex?: number): number {
  const candidates = [0, 1, 2, 3].filter((index) => index !== excludeIndex);
  return candidates[Math.floor(Math.random() * candidates.length)];
}

// Hybrid breaker minigame: click the glowing overloaded fuse to yank it out, then press its number key (1-4) to bridge it.
export function FuseBypass({
  isFocused,
  onFail,
  onProgress,
  onSuccess,
}: MinigameProps) {
  // Count of fuses successfully pulled and jumpered so far.
  const [bypassedCount, setBypassedCount] = useState(0);
  // Zero-based index of the currently sparking fuse slot.
  const [activeFuseIndex, setActiveFuseIndex] = useState<number>(() =>
    pickNextFuseIndex(),
  );
  // True once the active fuse has been yanked with the mouse and awaits its matching 1-4 number key.
  const [isFusePulled, setIsFusePulled] = useState(false);
  // Brief red error flag on wrong fuse click or wrong number key press.
  const [hasErrorFlash, setHasErrorFlash] = useState(false);

  // Clear the brief error shake automatically.
  useEffect(() => {
    if (!hasErrorFlash) {
      return;
    }
    const timeoutId = window.setTimeout(() => setHasErrorFlash(false), 300);
    return () => window.clearTimeout(timeoutId);
  }, [hasErrorFlash]);

  // Captures keys "1" through "4" once the overloaded fuse has been yanked out with the mouse.
  useEffect(() => {
    if (!isFocused || !isFusePulled) {
      return;
    }

    function handleKeyDown(keyboardEvent: KeyboardEvent) {
      if (!/^[1-4]$/.test(keyboardEvent.key)) {
        return;
      }

      keyboardEvent.preventDefault();
      const expectedKey = String(activeFuseIndex + 1);

      if (keyboardEvent.key === expectedKey) {
        const nextBypassedCount = bypassedCount + 1;
        setBypassedCount(nextBypassedCount);
        setIsFusePulled(false);
        onProgress(nextBypassedCount / TOTAL_BYPASSES);

        if (nextBypassedCount >= TOTAL_BYPASSES) {
          onSuccess();
        } else {
          setActiveFuseIndex(pickNextFuseIndex(activeFuseIndex));
        }
        return;
      }

      setHasErrorFlash(true);
      setIsFusePulled(false);
      onFail();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    activeFuseIndex,
    bypassedCount,
    isFocused,
    isFusePulled,
    onFail,
    onProgress,
    onSuccess,
  ]);

  // Yanks the clicked fuse; click bubbles naturally to TaktWindow so keyboard focus arms onto the hack bay.
  function handleFuseClick(fuseIndex: number) {
    if (bypassedCount >= TOTAL_BYPASSES) {
      return;
    }

    if (fuseIndex === activeFuseIndex) {
      setIsFusePulled(true);
      return;
    }

    setHasErrorFlash(true);
    setIsFusePulled(false);
    onFail();
  }

  return (
    <div className="flex flex-col gap-2.5 font-mono">
      {/* Header guiding the yank-then-jumper cadence. */}
      <div className="flex items-center justify-between text-[10px] tracking-wider uppercase">
        <span className="flex items-center gap-1 text-amber-300">
          <Zap className="h-3.5 w-3.5" />
          <span>
            {isFusePulled
              ? `Köprü İçin [${activeFuseIndex + 1}] Tuşuna Bas!`
              : "Kıvılcımlanan Sigortaya Tıkla"}
          </span>
        </span>
        <span
          className={
            hasErrorFlash ? "font-bold text-rose-400" : "text-zinc-400"
          }
        >
          {hasErrorFlash
            ? "Ark Hatası!"
            : `${bypassedCount} / ${TOTAL_BYPASSES} Aşıldı`}
        </span>
      </div>

      {/* Four numbered power-bus fuses lighting up when overloaded or pulled open. */}
      <motion.div
        animate={hasErrorFlash ? { x: [0, -6, 6, -3, 0] } : { x: 0 }}
        className="grid grid-cols-4 gap-2"
        transition={{ duration: 0.2 }}
      >
        {Array.from({ length: FUSE_COUNT }, (_, fuseIndex) => {
          const isOverloaded = fuseIndex === activeFuseIndex;
          const isPulled = isOverloaded && isFusePulled;

          return (
            <button
              className={`flex h-16 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 transition-all ${
                isPulled
                  ? "border-cyan-300 bg-cyan-400/20 text-white shadow-[0_0_12px_rgba(34,211,238,0.4)]"
                  : isOverloaded
                    ? "border-amber-400 bg-amber-400/20 text-amber-200 hover:bg-amber-400/30"
                    : "border-zinc-800 bg-zinc-900 text-zinc-500 hover:border-zinc-700"
              }`}
              key={fuseIndex}
              onClick={() => handleFuseClick(fuseIndex)}
              type="button"
            >
              <span className="text-base font-black">F{fuseIndex + 1}</span>
              <span className="flex items-center gap-0.5 text-[9px] font-bold uppercase">
                {isPulled ? (
                  <span>TUŞ {fuseIndex + 1}</span>
                ) : isOverloaded ? (
                  <>
                    <Zap className="h-2.5 w-2.5" />
                    <span>ÇEK</span>
                  </>
                ) : (
                  <>
                    <Check className="h-2.5 w-2.5" />
                    <span>OK</span>
                  </>
                )}
              </span>
            </button>
          );
        })}
      </motion.div>

      {/* Bottom key legend pairing mouse pull with 1-4 jumper keys. */}
      <div className="flex items-center justify-between text-[10px] text-zinc-400">
        <span>1. Sarı sigortaya tıkla · 2. 1-4 tuşla</span>
        <span className="rounded border border-zinc-700 bg-zinc-900 px-2 py-0.5 font-bold text-amber-300">
          TIKLA + 1-4
        </span>
      </div>
    </div>
  );
}
