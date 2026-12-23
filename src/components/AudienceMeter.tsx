// Tactile lucide icons reinforce crowd mood and escalating security alerts on the left badge.
import { AlertTriangle, Eye, ShieldAlert, Smile } from "lucide-react";
// Motion animates subtle overload tremors, bar fill transitions, and gently fading audience whispers.
import { AnimatePresence, motion } from "motion/react";
// React hooks track the currently picked random remark and hold mistake whispers long enough to read cleanly.
import { useEffect, useRef, useState } from "react";
// Randomized crowd whisper pools and non-repeating picker keep audience feedback varied and subtle.
import { pickRandomRemark, type RemarkCategory } from "../data/audienceRemarks";
// Snapshot type links the bottom HUD directly to the suspicion engine.
import type { SuspicionSnapshot } from "../hooks/useSuspicionEngine";

// Props contract for the full-width audience suspicion meter docked to the bottom of the game stage.
export interface AudienceMeterProps {
  // Live suspicion, pause-zone, and trigger values from useSuspicionEngine; the 100% overload buffer stays hidden inside the engine.
  snapshot: SuspicionSnapshot;
}

// How long a subtle typo whisper stays visible before settling back to the ambient mood murmur; skipping this causes mistake lines to vanish in half a second.
const MISTAKE_REMARK_HOLD_MILLISECONDS = 2200;

// Maps the live suspicion snapshot into the matching remark pool so random picks always fit what just happened.
function getRemarkCategory(snapshot: SuspicionSnapshot): RemarkCategory {
  // Before the player starts typing, pull from pre-keynote anticipation lines.
  if (!snapshot.hasStarted) {
    return "waiting";
  }
  // At 100% suspicion, prioritize hushed security-closing-in whispers.
  if (snapshot.lastTrigger === "overload") {
    return "overload";
  }
  // Route mistyped characters to mild or sharper side-comments based on current suspicion.
  if (snapshot.lastTrigger === "mistake") {
    return snapshot.suspicion >= 60 ? "mistake-high" : "mistake-low";
  }
  // Differentiate awkward mid-word freezes, mid-sentence stalls, and overlong breathers.
  if (snapshot.lastTrigger === "pause") {
    if (snapshot.pauseZone === "mid-word") {
      return "pause-mid-word";
    }
    if (
      snapshot.pauseZone === "sentence-break" ||
      snapshot.pauseZone === "clause-break"
    ) {
      return "pause-sentence-break";
    }
    return "pause-word-break";
  }
  // Fall back to ambient crowd whispers matching the current suspicion tier.
  if (snapshot.suspicion >= 65) {
    return "suspicious";
  }
  if (snapshot.suspicion >= 30) {
    return "bored";
  }
  return "engaged";
}

// Identifies categories tied to active errors (typos, pauses, or overload) so error whispers take immediate priority and use subtle accent styling.
function isErrorRemarkCategory(category: RemarkCategory): boolean {
  return (
    category === "mistake-high" ||
    category === "mistake-low" ||
    category === "overload" ||
    category === "pause-mid-word" ||
    category === "pause-sentence-break" ||
    category === "pause-word-break"
  );
}

// Full-width bottom-of-game audience suspicion meter with understated crowd whispers (overload buffer stays invisible to the player).
export function AudienceMeter({ snapshot }: AudienceMeterProps) {
  const { audienceMood, mistakeCount, suspicion } = snapshot;

  // True once suspicion hits 100% while the engine's hidden mercy buffer counts down toward game over.
  const isOverloaded = suspicion >= 100;
  // Current remark pool derived from the latest engine snapshot.
  const remarkCategory = getRemarkCategory(snapshot);

  // Currently displayed random audience whisper; initialized lazily with a random waiting line so mount never renders blank text.
  const [audienceRemark, setAudienceRemark] = useState(() =>
    pickRandomRemark("waiting"),
  );
  // Tracks whether the currently visible whisper came from an error so its subtle tint stays matched during the mistake hold window.
  const [isShowingErrorRemark, setIsShowingErrorRemark] = useState(false);

  // Remembers the last processed category and mistake count so random selection only fires on genuine state changes, not every 60fps tick.
  const previousStateReference = useRef<{
    category: RemarkCategory;
    mistakeCount: number;
  }>({
    category: "waiting",
    mistakeCount: 0,
  });
  // Always points to the newest derived category so an expiring mistake hold timer settles onto the live crowd mood rather than a stale closure.
  const latestCategoryReference = useRef<RemarkCategory>("waiting");
  latestCategoryReference.current = remarkCategory;
  // Stores the active browser timer ID while holding a typo remark onscreen so newer errors or resets can cancel it cleanly.
  const mistakeHoldTimerReference = useRef<number | null>(null);

  // Clears any pending mistake hold timer on unmount so unmounted components never invoke state setters.
  useEffect(() => {
    return () => {
      if (mistakeHoldTimerReference.current !== null) {
        window.clearTimeout(mistakeHoldTimerReference.current);
      }
    };
  }, []);

  // Picks a fresh random remark whenever the crowd situation changes or a new typo lands, while keeping typo whispers readable for a brief hold window.
  useEffect(() => {
    const previousState = previousStateReference.current;
    if (
      remarkCategory === previousState.category &&
      mistakeCount === previousState.mistakeCount
    ) {
      return;
    }

    previousStateReference.current = {
      category: remarkCategory,
      mistakeCount,
    };

    // On run restart (back to waiting), cancel any active mistake hold and roll a fresh opener remark.
    if (remarkCategory === "waiting") {
      if (mistakeHoldTimerReference.current !== null) {
        window.clearTimeout(mistakeHoldTimerReference.current);
        mistakeHoldTimerReference.current = null;
      }
      setIsShowingErrorRemark(false);
      setAudienceRemark((previousRemark) =>
        pickRandomRemark("waiting", previousRemark),
      );
      return;
    }

    // Any error category preempts whatever whisper is currently showing so the crowd reacts right away.
    if (isErrorRemarkCategory(remarkCategory)) {
      if (mistakeHoldTimerReference.current !== null) {
        window.clearTimeout(mistakeHoldTimerReference.current);
        mistakeHoldTimerReference.current = null;
      }
      setIsShowingErrorRemark(true);
      setAudienceRemark((previousRemark) =>
        pickRandomRemark(remarkCategory, previousRemark),
      );

      // Hold typo whispers for MISTAKE_REMARK_HOLD_MILLISECONDS before gently returning to the ambient crowd mood.
      if (
        remarkCategory === "mistake-low" ||
        remarkCategory === "mistake-high"
      ) {
        mistakeHoldTimerReference.current = window.setTimeout(() => {
          mistakeHoldTimerReference.current = null;
          const settledCategory = latestCategoryReference.current;
          setIsShowingErrorRemark(isErrorRemarkCategory(settledCategory));
          setAudienceRemark((previousRemark) =>
            pickRandomRemark(settledCategory, previousRemark),
          );
        }, MISTAKE_REMARK_HOLD_MILLISECONDS);
      }
      return;
    }

    // While a recent typo whisper is still in its readable hold window, let it linger instead of snapping back to an ambient line immediately.
    if (mistakeHoldTimerReference.current !== null) {
      return;
    }

    setIsShowingErrorRemark(false);
    setAudienceRemark((previousRemark) =>
      pickRandomRemark(remarkCategory, previousRemark),
    );
  }, [mistakeCount, remarkCategory]);

  // Color the main fill bar smoothly according to suspicion tier and overload state.
  const barFillClassName = isOverloaded
    ? "bg-gradient-to-r from-rose-600 via-red-500 to-amber-400"
    : suspicion >= 65
      ? "bg-gradient-to-r from-amber-500 via-rose-500 to-red-500"
      : suspicion >= 30
        ? "bg-gradient-to-r from-emerald-400 via-amber-400 to-orange-500"
        : "bg-gradient-to-r from-emerald-400 to-cyan-400";

  return (
    // Docked to the bottom-left of the game stage with right-[476px] reserving space for the 440px takt window plus right-5 margin and a 16px gap.
    <footer
      aria-label="Audience suspicion meter"
      className="pointer-events-none fixed right-5 bottom-5 left-5 z-40 select-none md:right-[476px]"
    >
      {/* Outer HUD card stays composed during regular mistakes and only adds a gentle tremor at 100% overload. */}
      <motion.div
        animate={isOverloaded ? { x: [0, -2, 2, -1, 0] } : { x: 0 }}
        className={`relative w-full overflow-hidden rounded-2xl border-2 bg-zinc-950/95 px-4 py-3 shadow-[6px_6px_0px_rgba(0,0,0,0.9)] transition-colors duration-200 ${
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

        {/* Top telemetry strip: audience suspicion badge paired with subtle randomly picked boardroom whispers. */}
        <div className="relative mb-2.5 flex flex-wrap items-center gap-2.5 font-mono text-xs">
          <span
            className={`flex items-center gap-1.5 rounded-lg border px-2 py-0.5 text-[11px] font-bold tracking-wider uppercase ${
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
              <ShieldAlert className="h-3.5 w-3.5 animate-pulse" />
            ) : audienceMood === "suspicious" ? (
              <AlertTriangle className="h-3.5 w-3.5" />
            ) : audienceMood === "bored" ? (
              <Eye className="h-3.5 w-3.5" />
            ) : (
              <Smile className="h-3.5 w-3.5" />
            )}
            <span>
              {/* Labels the bar Audience Suspicion in the top-left badge while preserving Cover Blown on 100% overload. */}
              {isOverloaded ? "Cover Blown" : "Audience Suspicion"}
            </span>
          </span>

          {/* Subtle whispering audience remark that fades in gently on state changes and mistakes without loud alert chrome. */}
          <motion.span
            animate={{ opacity: 1, y: 0 }}
            className={`text-[11px] italic transition-colors ${
              isOverloaded
                ? "font-semibold text-rose-300"
                : isShowingErrorRemark
                  ? "text-amber-200/90"
                  : "text-zinc-400"
            }`}
            initial={{ opacity: 0, y: 3 }}
            key={audienceRemark}
            transition={{ duration: 0.2 }}
          >
            &ldquo;{audienceRemark}&rdquo;
          </motion.span>
        </div>

        {/* Main suspicion gauge track with thick outline, subtle tick notches, and smooth fill bar. */}
        <div className="relative h-5 w-full overflow-hidden rounded-full border-2 border-zinc-800 bg-zinc-900 shadow-inner">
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

          {/* Subtle quarter-mark notches give visual scale without cluttering the bar. */}
          <div className="pointer-events-none absolute inset-0 flex justify-evenly">
            <span className="h-full w-px bg-zinc-950/60" />
            <span className="h-full w-px bg-zinc-950/60" />
            <span className="h-full w-px bg-zinc-950/60" />
          </div>
        </div>
      </motion.div>
    </footer>
  );
}
