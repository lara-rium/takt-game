// Crisp crosshair icon emphasizes timing precision inside the auth-token intercept header.
import { Crosshair } from "lucide-react";
// Motion drives the horizontal failure jolt and smooth capture-window slide transitions.
import { motion } from "motion/react";
// React hooks manage the 60fps sweep loop, mutable position refs, and keyboard capture listener.
import { useEffect, useRef, useState } from "react";
// Shared minigame contract ensures consistent focus and callback wiring with the host bay.
import type { MinigameProps } from "../types";

// Number of synchronized token locks needed to clear the stage.
const TOTAL_LOCKS = 3;
// Base cursor speed in percentage-width units per second on lock 1.
const BASE_SWEEP_SPEED = 66;
// Extra speed added after each successful lock to raise tension incrementally.
const SPEED_STEP_PER_LOCK = 14;
// Starting width of the cyan capture zone in percentage points.
const BASE_ZONE_WIDTH = 24;
// Width reduction applied per lock so later shards demand sharper timing.
const ZONE_SHRINK_PER_LOCK = 3;

// Bounds for the active cyan capture window along the 0-to-100 track.
interface SyncZone {
  end: number;
  start: number;
}

// Generates a random capture zone with margin from the edges so bounces never feel unfair.
function createSyncZone(lockIndex: number): SyncZone {
  const width = BASE_ZONE_WIDTH - lockIndex * ZONE_SHRINK_PER_LOCK;
  const start = 12 + Math.random() * (76 - width);
  return {
    end: start + width,
    start,
  };
}

// Keyboard timing minigame: arm the hack bay and slam Space or Enter while the sweep needle crosses the cyan sync zone.
export function SignalLock({
  isFocused,
  onFail,
  onProgress,
  onSuccess,
}: MinigameProps) {
  // Count of auth-token shards locked so far (0 to TOTAL_LOCKS).
  const [lockedCount, setLockedCount] = useState(0);
  // Active cyan capture window coordinates along the 0-to-100 frequency bar.
  const [syncZone, setSyncZone] = useState<SyncZone>(() => createSyncZone(0));
  // Rendered horizontal needle coordinate (0 to 100) driven by the animation loop.
  const [needlePosition, setNeedlePosition] = useState(10);
  // Short-lived visual feedback state for hit and miss flashes.
  const [feedback, setFeedback] = useState<"hit" | "idle" | "miss">("idle");

  // Mutable animation refs prevent recreating the RAF loop or key listener on every frame.
  const sweepStateReference = useRef({
    direction: 1,
    position: 10,
  });
  const latestStateReference = useRef({
    lockedCount,
    onFail,
    onProgress,
    onSuccess,
    syncZone,
  });
  latestStateReference.current = {
    lockedCount,
    onFail,
    onProgress,
    onSuccess,
    syncZone,
  };

  // Smoothly bounces the sweep needle across the track at 60fps while the stage is incomplete.
  useEffect(() => {
    if (lockedCount >= TOTAL_LOCKS) {
      return;
    }

    let frameId = 0;
    let previousTimestamp = performance.now();

    function tick(currentTimestamp: number) {
      // Cap delta so tab switches cannot teleport the needle off-bounds.
      const deltaSeconds = Math.min(
        0.08,
        (currentTimestamp - previousTimestamp) / 1000,
      );
      previousTimestamp = currentTimestamp;

      const speed =
        BASE_SWEEP_SPEED +
        latestStateReference.current.lockedCount * SPEED_STEP_PER_LOCK;
      const sweep = sweepStateReference.current;
      let nextPosition = sweep.position + sweep.direction * speed * deltaSeconds;

      // Reflect cleanly off the 2% and 98% end bumpers.
      if (nextPosition >= 98) {
        nextPosition = 98;
        sweep.direction = -1;
      } else if (nextPosition <= 2) {
        nextPosition = 2;
        sweep.direction = 1;
      }

      sweep.position = nextPosition;
      setNeedlePosition(nextPosition);
      frameId = window.requestAnimationFrame(tick);
    }

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [lockedCount]);

  // Clear hit/miss flash banners automatically after a brief visual beat.
  useEffect(() => {
    if (feedback === "idle") {
      return;
    }
    const timeoutId = window.setTimeout(() => setFeedback("idle"), 340);
    return () => window.clearTimeout(timeoutId);
  }, [feedback]);

  // Captures Space or Enter only while the hack panel holds keyboard focus so speech typing never collides.
  useEffect(() => {
    if (!isFocused) {
      return;
    }

    function handleKeyDown(keyboardEvent: KeyboardEvent) {
      if (keyboardEvent.key !== " " && keyboardEvent.key !== "Enter") {
        return;
      }

      keyboardEvent.preventDefault();
      const {
        lockedCount: currentLocks,
        onFail: reportFail,
        onProgress: reportProgress,
        onSuccess: reportSuccess,
        syncZone: activeZone,
      } = latestStateReference.current;

      if (currentLocks >= TOTAL_LOCKS) {
        return;
      }

      const currentPosition = sweepStateReference.current.position;
      const isInsideZone =
        currentPosition >= activeZone.start &&
        currentPosition <= activeZone.end;

      if (isInsideZone) {
        const nextLockedCount = currentLocks + 1;
        setLockedCount(nextLockedCount);
        setFeedback("hit");
        reportProgress(nextLockedCount / TOTAL_LOCKS);

        if (nextLockedCount >= TOTAL_LOCKS) {
          reportSuccess();
        } else {
          setSyncZone(createSyncZone(nextLockedCount));
        }
        return;
      }

      setFeedback("miss");
      reportFail();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isFocused]);

  return (
    <div className="flex flex-col gap-3 font-mono">
      {/* Top lock shard indicators and live intercept status readout. */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          {Array.from({ length: TOTAL_LOCKS }, (_, shardIndex) => {
            const isLocked = shardIndex < lockedCount;
            return (
              <span
                className={`rounded border px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase transition-colors ${
                  isLocked
                    ? "border-emerald-400/70 bg-emerald-400/20 text-emerald-300"
                    : "border-zinc-700 bg-zinc-900 text-zinc-500"
                }`}
                key={shardIndex}
              >
                Shard {shardIndex + 1}
              </span>
            );
          })}
        </div>

        <span
          className={`flex items-center gap-1 text-[10px] font-bold tracking-wider uppercase ${
            feedback === "miss"
              ? "text-rose-400"
              : feedback === "hit"
                ? "text-emerald-300"
                : "text-cyan-300"
          }`}
        >
          <Crosshair className="h-3 w-3" />
          <span>
            {feedback === "miss"
              ? "Drift Error"
              : feedback === "hit"
                ? "Token Locked"
                : "Sweep Active"}
          </span>
        </span>
      </div>

      {/* Horizontal timing track hosting the target cyan sync window and bouncing amber sweep needle. */}
      <motion.div
        animate={feedback === "miss" ? { x: [0, -6, 6, -3, 0] } : { x: 0 }}
        className={`relative h-12 overflow-hidden rounded-xl border-2 bg-zinc-900 shadow-inner transition-colors ${
          feedback === "miss"
            ? "border-rose-400"
            : feedback === "hit"
              ? "border-emerald-400"
              : "border-zinc-700"
        }`}
        transition={{ duration: 0.22 }}
      >
        {/* Subtle vertical oscilloscope grid lines for visual rhythm. */}
        <div className="pointer-events-none absolute inset-0 flex justify-evenly">
          {Array.from({ length: 9 }, (_, tickIndex) => (
            <span className="h-full w-px bg-zinc-800" key={tickIndex} />
          ))}
        </div>

        {/* Glowing cyan capture window shifting smoothly to a fresh location after every lock. */}
        <motion.div
          animate={{
            left: `${syncZone.start}%`,
            width: `${syncZone.end - syncZone.start}%`,
          }}
          className="absolute top-0 bottom-0 border-x-2 border-cyan-300 bg-cyan-400/25 shadow-[inset_0_0_16px_rgba(34,211,238,0.4)]"
          transition={{ duration: 0.18, ease: "easeOut" }}
        />

        {/* High-contrast amber sweep needle translated directly via percentage left offset. */}
        <div
          className="pointer-events-none absolute top-1 bottom-1 w-1.5 -translate-x-1/2 rounded-full bg-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.95)]"
          style={{ left: `${needlePosition}%` }}
        />
      </motion.div>

      {/* Clear keyboard prompt reminding the player which keys trigger the capture lock. */}
      <div className="flex items-center justify-between text-[11px] text-zinc-400">
        <span>Hit capture inside the cyan band.</span>
        <span className="rounded border border-zinc-700 bg-zinc-900 px-2 py-0.5 text-[10px] font-bold text-amber-300">
          SPACE / ENTER
        </span>
      </div>
    </div>
  );
}
