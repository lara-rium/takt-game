// Crisp banknote and vault icons anchor the heist cash-haul identity alongside the rest of the HUD.
import { Banknote, Vault } from "lucide-react";
// Motion drives the rolling dollar odometer, Paper Mario payout pop, cash sheen, and floating banknote slips.
import { animate, AnimatePresence, motion } from "motion/react";
// React hooks track the animated rolling display figure across payouts and instant resets.
import { useEffect, useRef, useState } from "react";
// Shared currency formatter and payout event type from the heist loot hook.
import { formatLootAmount, type LootPayout } from "../hooks/useHeistLoot";

// Props contract for the floating stolen-money HUD widget; keys ordered alphabetically.
export interface LootTrackerProps {
  // Total number of hacking minigames completed in the current run.
  breachesCompleted: number;
  // Active transient payout events displayed as floating banknote slips.
  payouts: LootPayout[];
  // Cumulative dollar total stolen so far in the current run.
  totalLoot: number;
}

// Skeuomorphic mechanical vault cash-counter pager pinned to the unobstructed top-left auditorium corner.
export function LootTracker({
  breachesCompleted,
  payouts,
  totalLoot,
}: LootTrackerProps) {
  // Smoothly interpolated dollar amount rendered in the recessed odometer window so payouts roll upward instead of snapping.
  const [displayedLoot, setDisplayedLoot] = useState(totalLoot);
  // Tracks the latest rendered figure in a ref so back-to-back payouts start rolling from the live mid-tween number.
  const displayedLootReference = useRef(totalLoot);

  // Tween displayedLoot toward totalLoot whenever a new payout lands, or snap cleanly back to $0 on restart.
  useEffect(() => {
    if (totalLoot === 0) {
      displayedLootReference.current = 0;
      setDisplayedLoot(0);
      return;
    }

    // Use motion's imperative animate helper for a snappy decelerating cash-counter roll with zero extra deps.
    const controls = animate(displayedLootReference.current, totalLoot, {
      duration: 0.55,
      ease: "easeOut",
      onUpdate: (latestValue) => {
        const roundedAmount = Math.round(latestValue);
        displayedLootReference.current = roundedAmount;
        setDisplayedLoot(roundedAmount);
      },
    });

    // Stop the active tween if another payout arrives mid-roll or the component unmounts.
    return () => controls.stop();
  }, [totalLoot]);

  // Highlight active emerald-and-brass styling once the player has siphoned at least one payout.
  const hasLoot = totalLoot > 0;
  // Turkish keeps nouns singular after numbers, so one label format works for every breach count.
  const breachBadgeLabel = `${breachesCompleted} Sızma`;

  return (
    // Top-left fixed hardware counter occupies the open ceiling-and-wall zone above the presenter without touching slides or takt.
    <aside
      aria-label="Çalınan para sayacı"
      className="pointer-events-none fixed top-5 left-5 z-40 select-none"
    >
      {/* Wrapper holds relative positioning for floating banknote slips popping out below the unit. */}
      <div className="relative">
        {/* Chunky bolted metal counter casing pops with a playful Paper Mario tilt and scale punch on every completed breach. */}
        <motion.div
          animate={
            breachesCompleted > 0
              ? {
                  rotate: [0, -2.5, 1.5, 0],
                  scale: [1, 1.07, 1],
                }
              : { rotate: 0, scale: 1 }
          }
          className={`hw-console relative min-w-[258px] overflow-hidden rounded-2xl border-[3px] px-3.5 py-3 transition-colors duration-200 ${
            hasLoot ? "border-emerald-400/80" : "border-[#0b0e14]"
          }`}
          key={breachesCompleted}
          transition={{ duration: 0.34, ease: "easeOut" }}
        >
          {/* Four machined corner rivets visually bolt the front bezel onto the vault counter body. */}
          <span
            aria-hidden="true"
            className="hw-screw pointer-events-none absolute top-1.5 left-1.5 h-2 w-2 rounded-full border border-black/80"
          />
          <span
            aria-hidden="true"
            className="hw-screw pointer-events-none absolute top-1.5 right-1.5 h-2 w-2 rounded-full border border-black/80"
          />
          <span
            aria-hidden="true"
            className="hw-screw pointer-events-none absolute bottom-1.5 left-1.5 h-2 w-2 rounded-full border border-black/80"
          />
          <span
            aria-hidden="true"
            className="hw-screw pointer-events-none absolute right-1.5 bottom-1.5 h-2 w-2 rounded-full border border-black/80"
          />

          {/* Diagonal emerald cash sheen sweeps once across the casing whenever a new breach pays out. */}
          {breachesCompleted > 0 && (
            <motion.div
              animate={{ opacity: [0, 0.55, 0], x: ["-120%", "140%"] }}
              className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-emerald-300/40 to-transparent"
              initial={{ opacity: 0, x: "-120%" }}
              transition={{ duration: 0.55, ease: "easeOut" }}
            />
          )}

          {/* Top engraved bezel row pairing the Stolen Funds nameplate with the stamped breach counter badge. */}
          <div className="relative mb-2 flex items-center justify-between gap-2.5 px-1 font-hardware text-[10px] font-bold tracking-widest uppercase">
            <span
              className={`flex items-center gap-1.5 rounded-md border px-2 py-0.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] ${
                hasLoot
                  ? "border-amber-300/60 bg-gradient-to-b from-amber-300/25 to-amber-500/15 text-amber-200"
                  : "border-black/70 bg-black/40 text-zinc-400"
              }`}
            >
              <Banknote className="h-3.5 w-3.5 text-emerald-300" />
              <span>Çalınan Para</span>
            </span>

            <span className="flex items-center gap-1 rounded-md border border-black/80 bg-[#0d1119] px-2 py-0.5 text-zinc-300 shadow-[inset_0_1px_3px_rgba(0,0,0,0.9)]">
              <Vault className="h-3 w-3 text-cyan-400" />
              <span>{breachBadgeLabel}</span>
            </span>
          </div>

          {/* Recessed dark-glass mechanical split-flap / LED cash odometer window with specular glass reflection. */}
          <div className="hw-screen relative overflow-hidden rounded-xl px-3 py-2">
            <div
              aria-hidden="true"
              className="hw-glass-glare pointer-events-none absolute inset-0 z-10"
            />
            {/* Faint horizontal split-flap mechanical seam bisecting the odometer digits. */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-1/2 z-10 h-px bg-black/55"
            />

            <div className="relative flex items-baseline justify-between gap-3">
              <span
                className={`font-mono text-2xl font-extrabold tracking-tight tabular-nums ${
                  hasLoot
                    ? "text-emerald-300 drop-shadow-[0_0_12px_rgba(52,211,153,0.55)]"
                    : "text-zinc-400"
                }`}
              >
                {formatLootAmount(displayedLoot)}
              </span>

              {/* Tiny wire-transfer status indicator diode beside the offshore tag. */}
              <span className="flex items-center gap-1 font-hardware text-[9px] font-bold tracking-widest text-zinc-400 uppercase">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    hasLoot
                      ? "animate-pulse bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.95)]"
                      : "bg-zinc-600"
                  }`}
                />
                <span>Wire TX</span>
              </span>
            </div>
          </div>
        </motion.div>

        {/* Floating Paper Mario cartoon banknote payout slips pop out beneath the vault counter on each completed minigame. */}
        <div className="pointer-events-none absolute top-full left-1.5 mt-2.5 flex flex-col gap-2">
          <AnimatePresence>
            {payouts.map((payout) => (
              <motion.div
                animate={{ opacity: 1, rotate: -1.5, scale: 1, y: 0 }}
                className="flex items-center gap-2 rounded-lg border-[2.5px] border-[#14291d] bg-gradient-to-b from-[#d9f99d] via-[#86efac] to-[#4ade80] px-2.5 py-1 font-display text-xs font-bold text-[#0f2418] shadow-[0_4px_0_#0b0e14,0_8px_14px_rgba(0,0,0,0.45)]"
                exit={{ opacity: 0, rotate: 2, scale: 0.9, y: -14 }}
                initial={{ opacity: 0, rotate: -6, scale: 0.78, y: 12 }}
                key={payout.id}
                transition={{ damping: 20, stiffness: 360, type: "spring" }}
              >
                {/* Inner engraved banknote border accent makes each floating payout read as physical cash. */}
                <span className="flex items-center gap-1.5 rounded border border-dashed border-[#14532d]/55 px-1.5 py-0.5">
                  <span className="font-mono font-extrabold tabular-nums">
                    +{formatLootAmount(payout.amount)}
                  </span>
                  <span className="rounded bg-[#14532d]/15 px-1.5 py-0.5 font-hardware text-[9px] font-bold tracking-wider uppercase">
                    {payout.label}
                  </span>
                </span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </aside>
  );
}
