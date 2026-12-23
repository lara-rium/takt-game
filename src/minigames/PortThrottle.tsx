// Crisp gauge icon reinforces physical bandwidth valve pumping.
import { Gauge } from "lucide-react";
// Motion jolts the valve housing if the player taps Space while the pipe is shut.
import { motion } from "motion/react";
// React hooks track held mouse button state, pumped packet count, and error flashes.
import { useEffect, useState } from "react";
// Shared minigame contract keeps focus and host callbacks uniform across every breach stage.
import type { MinigameProps } from "../types";

// Number of Spacebar pumps needed while holding the mouse valve open.
const TOTAL_PUMPS = 6;

// Hybrid split-hand minigame: hold down the mouse button on OPEN VALVE while tapping Space six times to pump payloads through.
export function PortThrottle({
  isFocused,
  onFail,
  onProgress,
  onSuccess,
}: MinigameProps) {
  // True while the player actively holds down the primary mouse button on the valve trigger.
  const [isValveOpen, setIsValveOpen] = useState(false);
  // Count of payloads successfully pumped through the open valve.
  const [pumpedCount, setPumpedCount] = useState(0);
  // Brief red error flag if the player hits Space while the valve is closed.
  const [hasErrorFlash, setHasErrorFlash] = useState(false);

  // Release the valve safely if the user lets go of the mouse button anywhere outside the button element.
  useEffect(() => {
    if (!isValveOpen) {
      return;
    }

    function handleGlobalMouseUp() {
      setIsValveOpen(false);
    }

    window.addEventListener("mouseup", handleGlobalMouseUp);
    return () => window.removeEventListener("mouseup", handleGlobalMouseUp);
  }, [isValveOpen]);

  // Clear the brief error shake automatically.
  useEffect(() => {
    if (!hasErrorFlash) {
      return;
    }
    const timeoutId = window.setTimeout(() => setHasErrorFlash(false), 280);
    return () => window.clearTimeout(timeoutId);
  }, [hasErrorFlash]);

  // Listens for Spacebar pumps while keyboard focus belongs to the hack bay.
  useEffect(() => {
    if (!isFocused) {
      return;
    }

    function handleKeyDown(keyboardEvent: KeyboardEvent) {
      if (keyboardEvent.key !== " " || keyboardEvent.repeat) {
        return;
      }

      keyboardEvent.preventDefault();
      if (pumpedCount >= TOTAL_PUMPS) {
        return;
      }

      if (isValveOpen) {
        const nextPumpedCount = pumpedCount + 1;
        setPumpedCount(nextPumpedCount);
        onProgress(nextPumpedCount / TOTAL_PUMPS);

        if (nextPumpedCount >= TOTAL_PUMPS) {
          setIsValveOpen(false);
          onSuccess();
        }
        return;
      }

      setHasErrorFlash(true);
      onFail();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isFocused, isValveOpen, onFail, onProgress, onSuccess, pumpedCount]);

  return (
    <div className="flex flex-col gap-2.5 font-mono">
      {/* Header announcing open/closed pipe state and pumped packet quota. */}
      <div className="flex items-center justify-between text-[10px] tracking-wider uppercase">
        <span className="flex items-center gap-1 text-cyan-300">
          <Gauge className="h-3.5 w-3.5" />
          <span>{isValveOpen ? "Vana Açık · Space'e Bas!" : "Vanayı Fareyle Basılı Tut"}</span>
        </span>
        <span
          className={
            hasErrorFlash ? "font-bold text-rose-400" : "text-zinc-400"
          }
        >
          {hasErrorFlash ? "Vana Kapalı!" : `${pumpedCount} / ${TOTAL_PUMPS} Paket`}
        </span>
      </div>

      {/* Holdable valve trigger paired with six segmented packet pipeline cells. */}
      <motion.div
        animate={hasErrorFlash ? { x: [0, -6, 6, -3, 0] } : { x: 0 }}
        className="grid grid-cols-[136px_1fr] items-center gap-2"
        transition={{ duration: 0.2 }}
      >
        <button
          className={`flex h-16 cursor-pointer flex-col items-center justify-center rounded-xl border-2 text-[10px] font-black tracking-wider uppercase transition-all ${
            isValveOpen
              ? "border-emerald-300 bg-emerald-400 text-zinc-950 shadow-[0_0_14px_rgba(52,211,153,0.5)]"
              : "border-amber-400/70 bg-amber-400/15 text-amber-200 hover:bg-amber-400/25"
          }`}
          onMouseDown={() => setIsValveOpen(true)}
          type="button"
        >
          <span>{isValveOpen ? "VANA AÇIK" : "VANAYI TUT"}</span>
          <span className="mt-0.5 text-[9px] font-semibold opacity-80">
            Basılı Tut
          </span>
        </button>

        <div className="grid grid-cols-6 gap-1">
          {Array.from({ length: TOTAL_PUMPS }, (_, index) => {
            const isFilled = index < pumpedCount;
            return (
              <div
                className={`flex h-16 items-center justify-center rounded-lg border text-[10px] font-bold transition-colors ${
                  isFilled
                    ? "border-emerald-400 bg-emerald-400/25 text-emerald-200"
                    : isValveOpen
                      ? "border-cyan-400/60 bg-cyan-400/10 text-cyan-300"
                      : "border-zinc-800 bg-zinc-900 text-zinc-600"
                }`}
                key={index}
              >
                {index + 1}
              </div>
            );
          })}
        </div>
      </motion.div>

      {/* Bottom control summary for split-hand mouse-hold plus Space-tap. */}
      <div className="flex items-center justify-between text-[10px] text-zinc-400">
        <span>Pompalarken fareyi basılı tut.</span>
        <span className="rounded border border-zinc-700 bg-zinc-900 px-2 py-0.5 font-bold text-amber-300">
          BASILI TUT + SPACE
        </span>
      </div>
    </div>
  );
}
