// Crisp zap icon emphasizes capacitor charge timing.
import { Zap } from "lucide-react";
// Motion jolts the voltage bar when the player undercharges or blows past the safe band.
import { motion } from "motion/react";
// React hooks manage continuous Spacebar hold charging and release evaluation.
import { useEffect, useRef, useState } from "react";
// Shared minigame contract keeps focus and host callbacks uniform across every breach stage.
import type { MinigameProps } from "../types";

// Number of capacitor pulses required to sync the bank clock.
const TOTAL_CHARGES = 3;
// Charge climb speed in percentage points per second while Space is held down.
const CHARGE_RATE_PER_SECOND = 78;
// Width of the target emerald voltage band in percentage points.
const BAND_WIDTH_PERCENT = 20;

// Target charge band boundaries along the 0-to-100 capacitor bar.
interface VoltageBand {
  end: number;
  start: number;
}

// Rolls a randomized emerald release window comfortably inside the upper half of the bar.
function createVoltageBand(): VoltageBand {
  const start = 44 + Math.floor(Math.random() * 30);
  return { end: start + BAND_WIDTH_PERCENT, start };
}

// Keyboard hold-and-release minigame: hold Space to charge voltage into the emerald band, then release inside it three times.
export function PulseRhythm({
  isFocused,
  onFail,
  onProgress,
  onSuccess,
}: MinigameProps) {
  // Number of cleanly landed capacitor releases so far.
  const [chargeCount, setChargeCount] = useState(0);
  // Active target voltage band for the current pulse.
  const [band, setBand] = useState<VoltageBand>(createVoltageBand);
  // Live charge level (0 to 100) rendered along the horizontal bar.
  const [level, setLevel] = useState(0);
  // Short-lived hit or miss feedback status.
  const [feedback, setFeedback] = useState<"hit" | "idle" | "miss">("idle");

  // Mutable simulation refs let keydown, keyup, and the 60fps loop share fresh state without restarting listeners.
  const isHoldingReference = useRef(false);
  const levelReference = useRef(0);
  const latestReference = useRef({
    band,
    chargeCount,
    onFail,
    onProgress,
    onSuccess,
  });
  latestReference.current = {
    band,
    chargeCount,
    onFail,
    onProgress,
    onSuccess,
  };

  // Clear hit/miss flash labels automatically after a brief beat.
  useEffect(() => {
    if (feedback === "idle") {
      return;
    }
    const timeoutId = window.setTimeout(() => setFeedback("idle"), 320);
    return () => window.clearTimeout(timeoutId);
  }, [feedback]);

  // Runs a 60fps charge loop while Space is held and triggers overload failure if held to 100%.
  useEffect(() => {
    let frameId = 0;
    let previousTimestamp = performance.now();

    function stepFrame(currentTimestamp: number) {
      const deltaSeconds = Math.min(
        0.08,
        (currentTimestamp - previousTimestamp) / 1000,
      );
      previousTimestamp = currentTimestamp;

      if (isHoldingReference.current) {
        const nextLevel = levelReference.current + CHARGE_RATE_PER_SECOND * deltaSeconds;
        if (nextLevel >= 100) {
          isHoldingReference.current = false;
          levelReference.current = 0;
          setLevel(0);
          setFeedback("miss");
          latestReference.current.onFail();
        } else {
          levelReference.current = nextLevel;
          setLevel(nextLevel);
        }
      }

      frameId = window.requestAnimationFrame(stepFrame);
    }

    frameId = window.requestAnimationFrame(stepFrame);
    return () => window.cancelAnimationFrame(frameId);
  }, []);

  // Listens for Space press-and-release cycles while keyboard focus belongs to the hack bay.
  useEffect(() => {
    if (!isFocused) {
      isHoldingReference.current = false;
      levelReference.current = 0;
      setLevel(0);
      return;
    }

    function handleKeyDown(keyboardEvent: KeyboardEvent) {
      if (keyboardEvent.key !== " " || keyboardEvent.repeat) {
        return;
      }
      keyboardEvent.preventDefault();
      if (latestReference.current.chargeCount >= TOTAL_CHARGES) {
        return;
      }
      levelReference.current = 0;
      setLevel(0);
      isHoldingReference.current = true;
    }

    function handleKeyUp(keyboardEvent: KeyboardEvent) {
      if (keyboardEvent.key !== " " || !isHoldingReference.current) {
        return;
      }
      keyboardEvent.preventDefault();
      isHoldingReference.current = false;

      const {
        band: activeBand,
        chargeCount: currentCharges,
        onFail: reportFail,
        onProgress: reportProgress,
        onSuccess: reportSuccess,
      } = latestReference.current;
      const releasedLevel = levelReference.current;
      levelReference.current = 0;
      setLevel(0);

      if (releasedLevel >= activeBand.start && releasedLevel <= activeBand.end) {
        const nextCharges = currentCharges + 1;
        setChargeCount(nextCharges);
        setFeedback("hit");
        reportProgress(nextCharges / TOTAL_CHARGES);

        if (nextCharges >= TOTAL_CHARGES) {
          reportSuccess();
        } else {
          setBand(createVoltageBand());
        }
        return;
      }

      setFeedback("miss");
      reportFail();
    }

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [isFocused]);

  return (
    <div className="flex flex-col gap-3 font-mono">
      {/* Pulse pip badges and live release status readout. */}
      <div className="flex items-center justify-between text-[10px] tracking-wider uppercase">
        <div className="flex items-center gap-1.5">
          {Array.from({ length: TOTAL_CHARGES }, (_, index) => (
            <span
              className={`rounded border px-2 py-0.5 font-bold ${
                index < chargeCount
                  ? "border-emerald-400/70 bg-emerald-400/20 text-emerald-300"
                  : "border-zinc-700 bg-zinc-900 text-zinc-500"
              }`}
              key={index}
            >
              Kap {index + 1}
            </span>
          ))}
        </div>
        <span
          className={`flex items-center gap-1 font-bold ${
            feedback === "miss"
              ? "text-rose-400"
              : feedback === "hit"
                ? "text-emerald-300"
                : "text-cyan-300"
          }`}
        >
          <Zap className="h-3 w-3" />
          <span>
            {feedback === "miss"
              ? "Voltaj Hatası"
              : feedback === "hit"
                ? "Eşlendi!"
                : "Basılı Tut ve Bırak"}
          </span>
        </span>
      </div>

      {/* Capacitor charge track with glowing emerald release band and rising cyan voltage fill. */}
      <motion.div
        animate={feedback === "miss" ? { x: [0, -6, 6, -3, 0] } : { x: 0 }}
        className={`relative h-12 overflow-hidden rounded-xl border-2 bg-zinc-900 ${
          feedback === "miss"
            ? "border-rose-400"
            : feedback === "hit"
              ? "border-emerald-400"
              : "border-zinc-700"
        }`}
        transition={{ duration: 0.2 }}
      >
        {/* Target emerald voltage release window. */}
        <div
          className="absolute top-0 bottom-0 border-x-2 border-emerald-300 bg-emerald-400/20"
          style={{
            left: `${band.start}%`,
            width: `${band.end - band.start}%`,
          }}
        />
        {/* Live rising capacitor voltage bar driven by holding Space. */}
        <div
          className="absolute top-1.5 bottom-1.5 left-0 rounded-r bg-cyan-400/80 shadow-[0_0_12px_rgba(34,211,238,0.85)]"
          style={{ width: `${level}%` }}
        />
      </motion.div>

      {/* Instruction footer clarifying the hold-and-release Space control. */}
      <div className="flex items-center justify-between text-[11px] text-zinc-400">
        <span>Yeşil aralıktayken bırak.</span>
        <span className="rounded border border-zinc-700 bg-zinc-900 px-2 py-0.5 text-[10px] font-bold text-amber-300">
          SPACE BASILI TUT
        </span>
      </div>
    </div>
  );
}
