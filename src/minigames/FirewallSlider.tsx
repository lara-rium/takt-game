// Crisp icons label unlocked firewall lanes and active laser targeting.
import { Check, Crosshair } from "lucide-react";
// Motion jolts a barrier lane when clicked off-center.
import { motion } from "motion/react";
// React hooks and mouse event types drive the 60fps oscillating barrier tracks.
import { type MouseEvent, useEffect, useRef, useState } from "react";
// Shared minigame contract keeps host callbacks uniform across every breach stage.
import type { MinigameProps } from "../types";

// Number of firewall barrier layers that must be locked onto the center beam.
const LANE_COUNT = 3;
// Width of each glowing cyan bypass gap in percentage points.
const GAP_WIDTH_PERCENT = 22;
// Vertical center alignment coordinate along the 0-to-100 track.
const CENTER_TARGET_PERCENT = 50;

// Dynamic animation properties for each individual firewall lane.
interface FirewallLane {
  direction: number;
  isLocked: boolean;
  position: number;
  speed: number;
}

// Creates three staggered lanes with increasing speeds so each lock feels distinct.
function createInitialLanes(): FirewallLane[] {
  return [
    { direction: 1, isLocked: false, position: 15, speed: 52 },
    { direction: -1, isLocked: false, position: 72, speed: 68 },
    { direction: 1, isLocked: false, position: 32, speed: 84 },
  ];
}

// Mouse timing minigame: click each oscillating firewall lane when its cyan gap crosses the center laser line.
export function FirewallSlider({
  onFail,
  onProgress,
  onSuccess,
}: MinigameProps) {
  // Rendered lane states mirrored from the 60fps simulation ref.
  const [lanes, setLanes] = useState<FirewallLane[]>(createInitialLanes);
  // Lane index flashing red briefly after clicking outside the center line.
  const [failedLaneIndex, setFailedLaneIndex] = useState<number | null>(null);
  // Mutable simulation ref keeps the animation loop smooth without re-registering every frame.
  const lanesReference = useRef<FirewallLane[]>(lanes);

  // Oscillate every unlocked lane back and forth across the 0-to-100 track.
  useEffect(() => {
    let frameId = 0;
    let previousTimestamp = performance.now();

    function stepFrame(currentTimestamp: number) {
      const deltaSeconds = Math.min(
        0.08,
        (currentTimestamp - previousTimestamp) / 1000,
      );
      previousTimestamp = currentTimestamp;

      let hasUnlockedLane = false;
      const nextLanes = lanesReference.current.map((lane) => {
        if (lane.isLocked) {
          return lane;
        }
        hasUnlockedLane = true;

        const maxStart = 100 - GAP_WIDTH_PERCENT;
        let nextPosition = lane.position + lane.direction * lane.speed * deltaSeconds;
        let nextDirection = lane.direction;

        if (nextPosition >= maxStart) {
          nextPosition = maxStart;
          nextDirection = -1;
        } else if (nextPosition <= 0) {
          nextPosition = 0;
          nextDirection = 1;
        }

        return {
          ...lane,
          direction: nextDirection,
          position: nextPosition,
        };
      });

      lanesReference.current = nextLanes;
      setLanes(nextLanes);

      if (hasUnlockedLane) {
        frameId = window.requestAnimationFrame(stepFrame);
      }
    }

    frameId = window.requestAnimationFrame(stepFrame);
    return () => window.cancelAnimationFrame(frameId);
  }, []);

  // Clear the red miss flash after a brief beat.
  useEffect(() => {
    if (failedLaneIndex === null) {
      return;
    }
    const timeoutId = window.setTimeout(() => setFailedLaneIndex(null), 320);
    return () => window.clearTimeout(timeoutId);
  }, [failedLaneIndex]);

  // Checks if the clicked lane's cyan gap currently overlaps the vertical center laser line.
  function handleLaneClick(
    laneIndex: number,
    mouseEvent: MouseEvent<HTMLButtonElement>,
  ) {
    mouseEvent.stopPropagation();
    const lane = lanesReference.current[laneIndex];
    if (lane.isLocked) {
      return;
    }

    const gapStart = lane.position;
    const gapEnd = lane.position + GAP_WIDTH_PERCENT;
    const isAligned =
      CENTER_TARGET_PERCENT >= gapStart && CENTER_TARGET_PERCENT <= gapEnd;

    if (isAligned) {
      const nextLanes = lanesReference.current.map((entry, index) =>
        index === laneIndex
          ? {
              ...entry,
              isLocked: true,
              position: CENTER_TARGET_PERCENT - GAP_WIDTH_PERCENT / 2,
            }
          : entry,
      );
      lanesReference.current = nextLanes;
      setLanes(nextLanes);

      const lockedCount = nextLanes.filter((entry) => entry.isLocked).length;
      onProgress(lockedCount / LANE_COUNT);

      if (lockedCount >= LANE_COUNT) {
        onSuccess();
      }
      return;
    }

    setFailedLaneIndex(laneIndex);
    onFail();
  }

  return (
    <div className="flex flex-col gap-2 font-mono">
      {/* Header prompt instructing the player to align each gap with the center beam. */}
      <div className="flex items-center justify-between text-[10px] tracking-wider uppercase">
        <span className="flex items-center gap-1 text-cyan-300">
          <Crosshair className="h-3 w-3" />
          <span>Boşluklar Ortadayken Tıkla</span>
        </span>
        <span className="text-zinc-400">
          {lanes.filter((lane) => lane.isLocked).length} / {LANE_COUNT} Açık
        </span>
      </div>

      {/* Three clickable barrier rows bisected by a shared vertical amber alignment laser. */}
      <div className="relative flex flex-col gap-2">
        <div className="pointer-events-none absolute top-0 bottom-0 left-1/2 z-10 w-0.5 -translate-x-1/2 bg-amber-300 shadow-[0_0_8px_rgba(251,191,36,0.9)]" />

        {lanes.map((lane, laneIndex) => {
          const isFailed = failedLaneIndex === laneIndex;

          return (
            <motion.button
              animate={isFailed ? { x: [0, -5, 5, -2, 0] } : { x: 0 }}
              className={`relative h-8 w-full cursor-pointer overflow-hidden rounded-lg border-2 bg-zinc-900 transition-colors ${
                isFailed
                  ? "border-rose-400"
                  : lane.isLocked
                    ? "border-emerald-400/70"
                    : "border-zinc-700 hover:border-cyan-400/70"
              }`}
              disabled={lane.isLocked}
              key={laneIndex}
              onClick={(mouseEvent) => handleLaneClick(laneIndex, mouseEvent)}
              transition={{ duration: 0.2 }}
              type="button"
            >
              {/* Oscillating bypass gap block sliding across the barrier track. */}
              <div
                className={`absolute top-0 bottom-0 flex items-center justify-center border-x-2 ${
                  lane.isLocked
                    ? "border-emerald-300 bg-emerald-400/25 text-emerald-200"
                    : "border-cyan-300 bg-cyan-400/25 text-cyan-100"
                }`}
                style={{
                  left: `${lane.position}%`,
                  width: `${GAP_WIDTH_PERCENT}%`,
                }}
              >
                {lane.isLocked ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <span className="text-[9px] font-bold">L{laneIndex + 1}</span>
                )}
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
