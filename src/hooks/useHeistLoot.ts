// React hooks manage stolen loot state, transient floating payout badges, and timer cleanup.
import { useCallback, useEffect, useRef, useState } from "react";
// Procedural Web Audio chime fired whenever a completed minigame siphons money.
import { playCashChime } from "../audio/sfx";

// Single transient payout event rendered as a floating "+$..." popup above the loot counter.
export interface LootPayout {
  // Dollar amount earned from this completed minigame.
  amount: number;
  // Unique monotonic identifier used as the React/Motion animation key so back-to-back payouts never collide.
  id: number;
  // Short heist-flavored transfer tag displayed alongside the floating dollar delta.
  label: string;
}

// Optional overrides a minigame can supply when awarding custom payout amounts or labels.
export interface MinigamePayoutOptions {
  // Custom dollar amount to award instead of the default escalating payout curve.
  amount?: number;
  // Custom transfer label shown on the floating popup instead of the rotating default pool.
  label?: string;
}

// Starting payout for the first completed minigame before escalation kicks in.
const BASE_BREACH_PAYOUT = 125_000;
// Extra dollars added per previously completed minigame so deeper breaches feel increasingly lucrative.
const BREACH_ESCALATION_STEP = 75_000;
// How long each floating "+$..." badge remains mounted before unmounting cleanly.
const PAYOUT_POPUP_LIFETIME_MILLISECONDS = 1500;

// Rotating heist-themed transfer tags shown on floating cash popups when a minigame does not pass a custom label.
const TRANSFER_LABELS = [
  "Kasa Tırtığı",
  "Havale Yönlendirme",
  "Tahvil Hortumu",
  "Emanet Boşaltma",
  "Offshore Süpürme",
  "Rezerv Aşırma",
];

// Native Intl currency formatter renders whole-dollar USD strings like "$1,250,000" without hand-rolled formatting.
const usdCurrencyFormatter = new Intl.NumberFormat("en-US", {
  currency: "USD",
  maximumFractionDigits: 0,
  style: "currency",
});

// Formats a raw integer dollar amount into whole-dollar USD text for HUD counters and end-of-run summaries.
export function formatLootAmount(amount: number): string {
  return usdCurrencyFormatter.format(amount);
}

// Manages the heist money tracker: escalating minigame payouts, breach count, floating payout popups, and run resets.
export function useHeistLoot() {
  // Number of hacking minigames completed in the current run.
  const [breachesCompleted, setBreachesCompleted] = useState(0);
  // Active floating payout badges currently animating above the loot tracker.
  const [payouts, setPayouts] = useState<LootPayout[]>([]);
  // Cumulative dollars stolen during the current run.
  const [totalLoot, setTotalLoot] = useState(0);

  // Mirror breach count in a ref so awardMinigameCompletion stays referentially stable without stale closures.
  const breachCountReference = useRef(0);
  // Monotonic ID counter ensuring every floating payout has a unique animation key even on rapid completions.
  const nextPayoutIdReference = useRef(1);
  // Active timeout IDs tracked so resetLoot and unmount cancel pending popup removals cleanly.
  const popupTimersReference = useRef<Set<number>>(new Set());

  // Clears every pending popup timeout on unmount so unmounted components never call state setters.
  useEffect(() => {
    const popupTimers = popupTimersReference.current;
    return () => {
      popupTimers.forEach((timerId) => window.clearTimeout(timerId));
      popupTimers.clear();
    };
  }, []);

  // Credits stolen money for a completed minigame, fires the cash chime, and spawns a transient floating payout badge.
  const awardMinigameCompletion = useCallback(
    (options?: MinigamePayoutOptions) => {
      const currentBreachIndex = breachCountReference.current;
      // Escalate default payouts with each completed breach so streaks feel tangibly richer.
      const earnedAmount =
        options?.amount ??
        BASE_BREACH_PAYOUT + currentBreachIndex * BREACH_ESCALATION_STEP;
      const transferLabel =
        options?.label ??
        TRANSFER_LABELS[currentBreachIndex % TRANSFER_LABELS.length];
      const payoutId = nextPayoutIdReference.current;

      breachCountReference.current = currentBreachIndex + 1;
      nextPayoutIdReference.current = payoutId + 1;

      setBreachesCompleted(breachCountReference.current);
      setTotalLoot((previousTotal) => previousTotal + earnedAmount);
      setPayouts((previousPayouts) => [
        ...previousPayouts,
        { amount: earnedAmount, id: payoutId, label: transferLabel },
      ]);

      // Play an escalating vault-transfer synth chime synced to the payout hit.
      playCashChime(currentBreachIndex);

      // Remove the floating popup once its upward float-and-fade animation finishes.
      const timerId = window.setTimeout(() => {
        popupTimersReference.current.delete(timerId);
        setPayouts((previousPayouts) =>
          previousPayouts.filter((payout) => payout.id !== payoutId),
        );
      }, PAYOUT_POPUP_LIFETIME_MILLISECONDS);
      popupTimersReference.current.add(timerId);

      return earnedAmount;
    },
    [],
  );

  // Resets stolen funds, breach count, and any active floating popups back to zero for a fresh run.
  const resetLoot = useCallback(() => {
    popupTimersReference.current.forEach((timerId) =>
      window.clearTimeout(timerId),
    );
    popupTimersReference.current.clear();
    breachCountReference.current = 0;
    setBreachesCompleted(0);
    setPayouts([]);
    setTotalLoot(0);
  }, []);

  return {
    awardMinigameCompletion,
    breachesCompleted,
    payouts,
    resetLoot,
    totalLoot,
  };
}
