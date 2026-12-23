// Flame icon underscores the CPU thermal crank mechanic.
import { Flame } from "lucide-react";
// Motion jolts the gauge when the player double-taps the same side and stalls the pump.
import { motion } from "motion/react";
// React hooks manage continuous heat decay and alternating left/right crank inputs.
import { useEffect, useRef, useState } from "react";
// Shared minigame contract keeps focus and host callbacks uniform across every breach stage.
import type { MinigameProps } from "../types";

// Which alternating key side the thermal pump expects next.
type CrankSide = "left" | "right";

// Heat added per alternating crank press (roughly 12 quick presses to melt the lock).
const CRANK_GAIN = 9.5;
// Passive cooling rate per second when the player pauses cranking.
const COOLING_PER_SECOND = 14;

// Keyboard speed-alternation minigame: rapidly alternate A/D (or Left/Right) to push CPU heat to 100%.
export function KeyMashHeat({
  isFocused,
  onFail,
  onProgress,
  onSuccess,
}: MinigameProps) {
  // Rendered thermal charge percentage (0 to 100).
  const [heat, setHeat] = useState(0);
  // Next expected crank side so the UI highlights which keycap to hammer next.
  const [expectedSide, setExpectedSide] = useState<CrankSide>("left");
  // Brief red stall flag triggered if the player mashes the same side twice in a row.
  const [isStalled, setIsStalled] = useState(false);

  // Mutable simulation refs keep the 60fps cooling loop and key listener synced cleanly.
  const heatReference = useRef(0);
  const expectedSideReference = useRef<CrankSide>("left");
  const isCompletedReference = useRef(false);

  // Continuously cools the thermal lock so the player must keep alternating briskly.
  useEffect(() => {
    let frameId = 0;
    let previousTimestamp = performance.now();

    function stepFrame(currentTimestamp: number) {
      if (isCompletedReference.current) {
        return;
      }

      const deltaSeconds = Math.min(
        0.08,
        (currentTimestamp - previousTimestamp) / 1000,
      );
      previousTimestamp = currentTimestamp;

      if (heatReference.current > 0) {
        const nextHeat = Math.max(
          0,
          heatReference.current - COOLING_PER_SECOND * deltaSeconds,
        );
        heatReference.current = nextHeat;
        setHeat(nextHeat);
        onProgress(nextHeat / 100);
      }

      frameId = window.requestAnimationFrame(stepFrame);
    }

    frameId = window.requestAnimationFrame(stepFrame);
    return () => window.cancelAnimationFrame(frameId);
  }, [onProgress]);

  // Clear the brief stall highlight automatically.
  useEffect(() => {
    if (!isStalled) {
      return;
    }
    const timeoutId = window.setTimeout(() => setIsStalled(false), 260);
    return () => window.clearTimeout(timeoutId);
  }, [isStalled]);

  // Captures alternating A/D or ArrowLeft/ArrowRight strokes while keyboard focus belongs to the hack bay.
  useEffect(() => {
    if (!isFocused) {
      return;
    }

    function handleKeyDown(keyboardEvent: KeyboardEvent) {
      if (keyboardEvent.repeat || isCompletedReference.current) {
        return;
      }

      let pressedSide: CrankSide | null = null;
      if (
        keyboardEvent.key === "a" ||
        keyboardEvent.key === "A" ||
        keyboardEvent.key === "ArrowLeft"
      ) {
        pressedSide = "left";
      } else if (
        keyboardEvent.key === "d" ||
        keyboardEvent.key === "D" ||
        keyboardEvent.key === "ArrowRight"
      ) {
        pressedSide = "right";
      }

      if (pressedSide === null) {
        return;
      }

      keyboardEvent.preventDefault();

      if (pressedSide === expectedSideReference.current) {
        const nextHeat = Math.min(100, heatReference.current + CRANK_GAIN);
        const nextSide: CrankSide = pressedSide === "left" ? "right" : "left";
        heatReference.current = nextHeat;
        expectedSideReference.current = nextSide;
        setHeat(nextHeat);
        setExpectedSide(nextSide);
        onProgress(nextHeat / 100);

        if (nextHeat >= 100) {
          isCompletedReference.current = true;
          onSuccess();
        }
        return;
      }

      setIsStalled(true);
      onFail();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isFocused, onFail, onProgress, onSuccess]);

  return (
    <div className="flex flex-col gap-2.5 font-mono">
      {/* Header showing live CPU meltdown percentage and stall warning. */}
      <div className="flex items-center justify-between text-[10px] tracking-wider uppercase">
        <span className="flex items-center gap-1 text-amber-300">
          <Flame className="h-3 w-3" />
          <span>Overheat Lock Core</span>
        </span>
        <span
          className={
            isStalled ? "font-bold text-rose-400" : "font-bold text-cyan-300"
          }
        >
          {isStalled ? "Crank Stalled!" : `${Math.round(heat)}% Thermal`}
        </span>
      </div>

      {/* Horizontal thermal pressure meter filling from cyan through amber to molten red. */}
      <motion.div
        animate={isStalled ? { x: [0, -6, 6, -3, 0] } : { x: 0 }}
        className={`relative h-7 overflow-hidden rounded-xl border-2 bg-zinc-900 ${
          isStalled ? "border-rose-400" : "border-zinc-700"
        }`}
        transition={{ duration: 0.2 }}
      >
        <div
          className="h-full bg-gradient-to-r from-cyan-400 via-amber-400 to-rose-500 transition-[width] duration-75"
          style={{ width: `${heat}%` }}
        />
      </motion.div>

      {/* Dual alternating keycap prompts lighting up whichever side must be struck next. */}
      <div className="grid grid-cols-2 gap-2">
        <div
          className={`flex h-10 items-center justify-center rounded-lg border-2 text-xs font-black tracking-wider uppercase transition-all ${
            expectedSide === "left"
              ? "border-cyan-300 bg-cyan-400/20 text-white shadow-[0_0_10px_rgba(34,211,238,0.35)]"
              : "border-zinc-800 bg-zinc-900 text-zinc-500"
          }`}
        >
          A / ← Left
        </div>
        <div
          className={`flex h-10 items-center justify-center rounded-lg border-2 text-xs font-black tracking-wider uppercase transition-all ${
            expectedSide === "right"
              ? "border-amber-300 bg-amber-400/20 text-white shadow-[0_0_10px_rgba(251,191,36,0.35)]"
              : "border-zinc-800 bg-zinc-900 text-zinc-500"
          }`}
        >
          D / → Right
        </div>
      </div>
    </div>
  );
}
