// Tactile lucide icons reinforce crowd mood and escalating security alerts on the inline left title badge.
import { AlertTriangle, Eye, ShieldAlert, Smile } from "lucide-react";
// Motion animates subtle overload tremors, bar fill transitions, and the critical red wash.
import { AnimatePresence, motion } from "motion/react";
// Snapshot type links the compact bottom gauge directly to the suspicion engine.
import type { SuspicionSnapshot } from "../hooks/useSuspicionEngine";

// Props contract for the compact audience suspicion meter docked to the bottom-left corner of the game stage.
export interface AudienceMeterProps {
  // Displays a paused badge when suspicion growth is temporarily frozen for minigame testing.
  isPaused?: boolean;
  // Live suspicion and mood values from useSuspicionEngine; the 100% overload buffer stays hidden inside the engine.
  snapshot: SuspicionSnapshot;
}

// Compact single-row bottom-left audience suspicion gauge with the title badge repositioned inline beside the track.
export function AudienceMeter({
  isPaused = false,
  snapshot,
}: AudienceMeterProps) {
  const { audienceMood, suspicion } = snapshot;

  // True once suspicion hits 100% while the engine's hidden mercy buffer counts down toward game over.
  const isOverloaded = suspicion >= 100;

  // Color the main fill bar smoothly according to suspicion tier and overload state.
  const barFillClassName = isOverloaded
    ? "bg-gradient-to-r from-rose-600 via-red-500 to-amber-400"
    : suspicion >= 65
      ? "bg-gradient-to-r from-amber-500 via-rose-500 to-red-500"
      : suspicion >= 30
        ? "bg-gradient-to-r from-emerald-400 via-amber-400 to-orange-500"
        : "bg-gradient-to-r from-emerald-400 to-cyan-400";

  return (
    // Spans the full bottom-left width right up to TaktWindow (440px + 20px right margin + 16px gap = 476px) while staying slim vertically.
    <footer
      aria-label="Audience suspicion meter"
      className="pointer-events-none fixed right-5 bottom-5 left-5 z-40 select-none md:right-[476px]"
    >
      {/* Slim single-row HUD card stays composed during regular mistakes and only adds a gentle tremor at 100% overload. */}
      <motion.div
        animate={isOverloaded ? { x: [0, -2, 2, -1, 0] } : { x: 0 }}
        className={`relative w-full overflow-hidden rounded-xl border-2 bg-zinc-950/95 px-3 py-2 shadow-[5px_5px_0px_rgba(0,0,0,0.9)] transition-colors duration-200 ${
          isOverloaded
            ? "border-red-400/80 ring-1 ring-red-500/40"
            : audienceMood === "suspicious"
              ? "border-amber-400/50"
              : "border-zinc-700"
        }`}
        transition={
          isOverloaded
            ? { duration: 0.24, ease: "easeInOut", repeat: Infinity }
            : { duration: 0.18 }
        }
      >
        {/* Soft crimson wash appears only at critical 100% overload so regular errors stay understated. */}
        <AnimatePresence>
          {isOverloaded && (
            <motion.div
              animate={{ opacity: [0.08, 0.18, 0.08] }}
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-rose-600/35 via-transparent to-red-600/35"
              exit={{ opacity: 0 }}
              initial={{ opacity: 0 }}
              transition={{ duration: 0.5, repeat: Infinity }}
            />
          )}
        </AnimatePresence>

        {/* Single-row flex strip pairs the repositioned left title badge directly inline with the slimmer gauge track. */}
        <div className="relative flex items-center gap-2.5">
          {/* Repositioned title pill sits flush to the left of the bar instead of occupying a separate header row above it. */}
          <span
            className={`flex shrink-0 items-center gap-1.5 rounded-lg border px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider uppercase ${
              isOverloaded
                ? "border-red-400/80 bg-red-500/20 text-red-200"
                : audienceMood === "suspicious"
                  ? "border-rose-400/70 bg-rose-500/15 text-rose-200"
                  : audienceMood === "bored"
                    ? "border-amber-400/60 bg-amber-400/15 text-amber-200"
                    : "border-emerald-400/60 bg-emerald-400/15 text-emerald-200"
            }`}
          >
            {isOverloaded ? (
              <ShieldAlert className="h-3 w-3 animate-pulse" />
            ) : audienceMood === "suspicious" ? (
              <AlertTriangle className="h-3 w-3" />
            ) : audienceMood === "bored" ? (
              <Eye className="h-3 w-3" />
            ) : (
              <Smile className="h-3 w-3" />
            )}
            <span>
              {isOverloaded
                ? "Cover Blown"
                : isPaused
                  ? "Suspicion Paused"
                  : "Audience Suspicion"}
            </span>
          </span>

          {/* Slim suspicion gauge track fills the remaining horizontal space of the shrunk bottom-left pill. */}
          <div className="relative h-3.5 flex-1 overflow-hidden rounded-full border-2 border-zinc-800 bg-zinc-900 shadow-inner">
            {/* Dynamic suspicion fill bar smoothly tracks suspicion rises and accurate-typing recovery. */}
            <motion.div
              animate={{ width: `${suspicion}%` }}
              className={`relative h-full rounded-full ${barFillClassName}`}
              transition={{ duration: 0.08, ease: "linear" }}
            >
              {/* Subtle leading edge highlight keeps the fill boundary crisp without flashing aggressively. */}
              {suspicion > 1 && (
                <span className="absolute top-0 right-0 bottom-0 w-1 bg-white/30" />
              )}
            </motion.div>

            {/* Subtle quarter-mark notches give visual scale without cluttering the slim track. */}
            <div className="pointer-events-none absolute inset-0 flex justify-evenly">
              <span className="h-full w-px bg-zinc-950/60" />
              <span className="h-full w-px bg-zinc-950/60" />
              <span className="h-full w-px bg-zinc-950/60" />
            </div>
          </div>
        </div>
      </motion.div>
    </footer>
  );
}
