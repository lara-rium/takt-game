// Crisp crosshair icon highlights optical beam alignment status.
import { Crosshair } from "lucide-react";
// Motion jolts the optical chamber when the player fires off-target.
import { motion } from "motion/react";
// React hooks manage mirror angle slider, target receiver altitude, and keyboard fire trigger.
import { useEffect, useState } from "react";
// Shared minigame contract keeps focus and host callbacks uniform across every breach stage.
import type { MinigameProps } from "../types";

// Number of aligned laser shots needed to burn through the optic relay.
const TOTAL_SHOTS = 2;
// Maximum vertical miss distance (in SVG units) still counting as a sensor hit.
const HIT_TOLERANCE_PIXELS = 7;
// Chamber SVG dimensions for clean beam projection math.
const CHAMBER_WIDTH = 340;
const CHAMBER_HEIGHT = 64;

// Picks a randomized vertical target sensor position comfortably inside the chamber walls.
function createTargetY(excludeY?: number): number {
  let candidate = 12 + Math.floor(Math.random() * 40);
  while (excludeY !== undefined && Math.abs(candidate - excludeY) < 12) {
    candidate = 12 + Math.floor(Math.random() * 40);
  }
  return candidate;
}

// Hybrid optical minigame: aim the cyan laser with the mouse slider onto the amber sensor, then slam Space/Enter to fire.
export function LaserTrim({
  isFocused,
  onFail,
  onProgress,
  onSuccess,
}: MinigameProps) {
  // Count of sensors burned through so far (0 to TOTAL_SHOTS).
  const [shotCount, setShotCount] = useState(0);
  // Target amber receiver Y position along the right wall.
  const [targetY, setTargetY] = useState<number>(() => createTargetY());
  // Player-aimed vertical endpoint Y on the right wall controlled by the range slider.
  const [aimY, setAimY] = useState(32);
  // Brief red error flag if the player fires while off-target.
  const [hasErrorFlash, setHasErrorFlash] = useState(false);

  // True whenever the cyan laser beam intersects the amber receiver aperture.
  const isLockedOn = Math.abs(aimY - targetY) <= HIT_TOLERANCE_PIXELS;

  // Clear the brief miss shake automatically.
  useEffect(() => {
    if (!hasErrorFlash) {
      return;
    }
    const timeoutId = window.setTimeout(() => setHasErrorFlash(false), 300);
    return () => window.clearTimeout(timeoutId);
  }, [hasErrorFlash]);

  // Captures Space or Enter to fire the laser pulse while keyboard focus belongs to the hack bay.
  useEffect(() => {
    if (!isFocused) {
      return;
    }

    function handleKeyDown(keyboardEvent: KeyboardEvent) {
      if (keyboardEvent.key !== " " && keyboardEvent.key !== "Enter") {
        return;
      }

      keyboardEvent.preventDefault();
      if (shotCount >= TOTAL_SHOTS) {
        return;
      }

      if (isLockedOn) {
        const nextShotCount = shotCount + 1;
        setShotCount(nextShotCount);
        onProgress(nextShotCount / TOTAL_SHOTS);

        if (nextShotCount >= TOTAL_SHOTS) {
          onSuccess();
        } else {
          setTargetY(createTargetY(targetY));
        }
        return;
      }

      setHasErrorFlash(true);
      onFail();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    isFocused,
    isLockedOn,
    onFail,
    onProgress,
    onSuccess,
    shotCount,
    targetY,
  ]);

  return (
    <div className="flex flex-col gap-2 font-mono">
      {/* Status strip displaying target lock readiness and remaining shots. */}
      <div className="flex items-center justify-between text-[10px] tracking-wider uppercase">
        <span className="flex items-center gap-1 text-cyan-300">
          <Crosshair className="h-3 w-3" />
          <span>
            Atış {Math.min(shotCount + 1, TOTAL_SHOTS)} / {TOTAL_SHOTS}
          </span>
        </span>
        <span
          className={
            hasErrorFlash
              ? "font-bold text-rose-400"
              : isLockedOn
                ? "font-bold text-emerald-300"
                : "text-zinc-400"
          }
        >
          {hasErrorFlash
            ? "Işın Iskaladı!"
            : isLockedOn
              ? "Kilitlendi · Space'e Bas!"
              : "Işını Sensöre Hizala"}
        </span>
      </div>

      {/* Live SVG laser chamber projecting a beam from the left emitter to the right receiver wall. */}
      <motion.div
        animate={hasErrorFlash ? { x: [0, -5, 5, -2, 0] } : { x: 0 }}
        className={`overflow-hidden rounded-lg border-2 bg-zinc-900 ${
          hasErrorFlash
            ? "border-rose-400"
            : isLockedOn
              ? "border-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.3)]"
              : "border-zinc-700"
        }`}
        transition={{ duration: 0.2 }}
      >
        <svg
          className="h-[62px] w-full"
          viewBox={`0 0 ${CHAMBER_WIDTH} ${CHAMBER_HEIGHT}`}
        >
          {/* Left emitter housing. */}
          <rect
            fill="#3f3f46"
            height="16"
            rx="3"
            width="12"
            x="4"
            y={CHAMBER_HEIGHT / 2 - 8}
          />
          {/* Target receiver aperture mounted along the right wall. */}
          <rect
            fill={isLockedOn ? "#34d399" : "#fbbf24"}
            height={HIT_TOLERANCE_PIXELS * 2}
            rx="3"
            width="10"
            x={CHAMBER_WIDTH - 16}
            y={targetY - HIT_TOLERANCE_PIXELS}
          />
          {/* Aimed optical laser line turning emerald once locked onto the receiver. */}
          <line
            stroke={isLockedOn ? "#34d399" : "#22d3ee"}
            strokeWidth="3"
            x1="16"
            x2={CHAMBER_WIDTH - 16}
            y1={CHAMBER_HEIGHT / 2}
            y2={aimY}
          />
        </svg>
      </motion.div>

      {/* Mouse angle slider paired with keyboard Fire reminder. */}
      <div className="flex items-center gap-2 text-[10px]">
        <span className="font-bold tracking-wider text-zinc-400 uppercase">
          Ayna
        </span>
        <input
          className="h-1.5 flex-1 cursor-pointer accent-cyan-400"
          max={CHAMBER_HEIGHT - 8}
          min={8}
          onChange={(changeEvent) => setAimY(Number(changeEvent.target.value))}
          step={1}
          type="range"
          value={aimY}
        />
        <span className="rounded border border-zinc-700 bg-zinc-900 px-2 py-0.5 font-bold text-amber-300">
          ATEŞ İÇİN SPACE
        </span>
      </div>
    </div>
  );
}
