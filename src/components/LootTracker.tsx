// Crisp banknote and shield icons anchor the heist cash-haul identity alongside the rest of the HUD.
import { Banknote, Vault } from "lucide-react";
// Motion drives the rolling dollar odometer, Paper Mario payout pop, cash sheen, and floating "+$..." badges.
import { animate, AnimatePresence, motion } from "motion/react";
// React hooks track the animated rolling display figure across payouts and instant resets.
import { useEffect, useRef, useState } from "react";
// Shared currency formatter and payout event type from the heist loot hook.
import { formatLootAmount, type LootPayout } from "../hooks/useHeistLoot";

// Props contract for the floating stolen-money HUD widget; keys ordered alphabetically.
export interface LootTrackerProps {
  // Total number of hacking minigames completed in the current run.
  breachesCompleted: number;
  // Active transient payout events displayed as floating "+$..." badges.
  payouts: LootPayout[];
  // Cumulative dollar total stolen so far in the current run.
  totalLoot: number;
}

// Paper Mario x Operation: Tango stolen-funds counter pinned to the unobstructed top-left auditorium corner.
export function LootTracker({
  breachesCompleted,
  payouts,
  totalLoot,
}: LootTrackerProps) {
  // Smoothly interpolated dollar amount rendered in the odometer so payouts roll upward instead of snapping.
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

  // Highlight emerald glow and active styling once the player has stolen at least one payout.
  const hasLoot = totalLoot > 0;
  // Grammatically proper singular/plural breach pill label.
  const breachBadgeLabel =
    breachesCompleted === 1
      ? "1 Breach"
      : `${breachesCompleted} Breaches`;

  return (
    // Top-left fixed HUD occupies the open ceiling-and-wall zone above the presenter without touching slides or takt.
    <aside
      aria-label="Stolen funds tracker"
      className="pointer-events-none fixed top-5 left-5 z-40 select-none"
    >
      {/* Wrapper holds relative positioning for floating payout badges popping out below the card. */}
      <div className="relative">
        {/* Chunky Paper Mario card pops with a brief celebratory tilt and scale punch on every new completed breach. */}
        <motion.div
          animate={
            breachesCompleted > 0
              ? {
                  rotate: [0, -2.5, 1.5, 0],
                  scale: [1, 1.07, 1],
                }
              : { rotate: 0, scale: 1 }
          }
          className={`relative min-w-[236px] overflow-hidden rounded-2xl border-2 bg-zinc-950/95 px-4 py-3 shadow-[6px_6px_0px_rgba(0,0,0,0.9)] transition-colors duration-200 ${
            hasLoot ? "border-emerald-400/80" : "border-zinc-700"
          }`}
          key={breachesCompleted}
          transition={{ duration: 0.34, ease: "easeOut" }}
        >
          {/* Diagonal emerald cash sheen sweeps once across the card whenever a breach completes. */}
          {breachesCompleted > 0 && (
            <motion.div
              animate={{ opacity: [0, 0.5, 0], x: ["-120%", "140%"] }}
              className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-emerald-300/45 to-transparent"
              initial={{ opacity: 0, x: "-120%" }}
              transition={{ duration: 0.55, ease: "easeOut" }}
            />
          )}

          {/* Header strip pairing the Stolen Funds badge with the live completed-minigame counter. */}
          <div className="relative mb-1.5 flex items-center justify-between gap-3 font-mono text-[10px] tracking-widest uppercase">
            <span
              className={`flex items-center gap-1.5 rounded-md border px-1.5 py-0.5 font-bold ${
                hasLoot
                  ? "border-emerald-400/70 bg-emerald-400/15 text-emerald-300"
                  : "border-zinc-700 bg-zinc-900 text-zinc-400"
              }`}
            >
              <Banknote className="h-3.5 w-3.5" />
              <span>Stolen Funds</span>
            </span>

            <span className="flex items-center gap-1 rounded-md bg-zinc-900 px-1.5 py-0.5 font-bold text-zinc-400">
              <Vault className="h-3 w-3 text-cyan-400" />
              <span>{breachBadgeLabel}</span>
            </span>
          </div>

          {/* Rolling tabular-numeral dollar display prevents horizontal jitter while digits count up rapidly. */}
          <div className="relative flex items-baseline justify-between gap-3">
            <span
              className={`font-mono text-2xl font-black tracking-tight tabular-nums ${
                hasLoot
                  ? "text-emerald-300 drop-shadow-[0_0_12px_rgba(52,211,153,0.4)]"
                  : "text-zinc-300"
              }`}
            >
              {formatLootAmount(displayedLoot)}
            </span>

            <span className="font-mono text-[10px] font-bold tracking-wider text-zinc-500 uppercase">
              Offshore
            </span>
          </div>
        </motion.div>

        {/* Floating "+$..." payout badges rise and fade cleanly beneath the tracker whenever a minigame pays out. */}
        <div className="pointer-events-none absolute top-full left-1 mt-2 flex flex-col gap-1.5">
          <AnimatePresence>
            {payouts.map((payout) => (
              <motion.div
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="flex items-center gap-2 rounded-xl border-2 border-emerald-300 bg-emerald-500 px-2.5 py-1 font-mono text-xs font-black text-zinc-950 shadow-[4px_4px_0px_rgba(0,0,0,0.9)]"
                exit={{ opacity: 0, scale: 0.92, y: -14 }}
                initial={{ opacity: 0, scale: 0.82, y: 10 }}
                key={payout.id}
                transition={{ duration: 0.24, ease: "easeOut" }}
              >
                <span className="tabular-nums">
                  +{formatLootAmount(payout.amount)}
                </span>
                <span className="rounded bg-zinc-950/20 px-1.5 py-0.5 text-[10px] tracking-wider uppercase">
                  {payout.label}
                </span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </aside>
  );
}
