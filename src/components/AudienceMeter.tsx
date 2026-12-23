// Tactile lucide icons reinforce crowd mood and escalating security alerts on the left engraved console plaque.
import { AlertTriangle, Eye, Flame, ShieldAlert, Smile } from "lucide-react";
// Motion animates subtle overload tremors and the critical red beacon wash.
import { AnimatePresence, motion } from "motion/react";
// Snapshot type links the physical bottom VU-meter console directly to the suspicion engine.
import type { SuspicionSnapshot } from "../hooks/useSuspicionEngine";

// Props contract for the physical audience suspicion VU-meter console docked to the bottom-left corner of the game stage.
export interface AudienceMeterProps {
  // Displays a paused status on the console plaque when suspicion growth is temporarily frozen for minigame testing.
  isPaused?: boolean;
  // Live suspicion and mood values from useSuspicionEngine; the 100% overload buffer stays hidden inside the engine.
  snapshot: SuspicionSnapshot;
}

// Total number of discrete physical LED bars mounted inside the recessed glass VU-meter channel.
const LED_SEGMENT_COUNT = 28;
// Pre-allocated index list avoids re-creating the 28-element array on every 60fps suspicion update.
const LED_SEGMENT_INDICES = Array.from(
  { length: LED_SEGMENT_COUNT },
  (_, segmentIndex) => segmentIndex,
);

// Returns the lit LED color and phosphor bloom class for each fixed physical segment along the VU bar (emerald -> amber -> crimson).
function getLitSegmentClassName(segmentIndex: number, isOverloaded: boolean) {
  if (isOverloaded) {
    return "bg-rose-400 shadow-[0_0_8px_rgba(251,113,133,0.95)]";
  }
  const normalizedPosition = segmentIndex / (LED_SEGMENT_COUNT - 1);
  if (normalizedPosition >= 0.72) {
    return "bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.85)]";
  }
  if (normalizedPosition >= 0.42) {
    return "bg-amber-400 shadow-[0_0_7px_rgba(251,191,36,0.8)]";
  }
  return "bg-emerald-400 shadow-[0_0_7px_rgba(52,211,153,0.8)]";
}

// Skeuomorphic stage-manager VU-meter console docked bottom-left with a glowing dome beacon lamp, glass LED bar graph, and riveted heat gauge.
export function AudienceMeter({
  isPaused = false,
  snapshot,
}: AudienceMeterProps) {
  const { audienceMood, difficultyMultiplier, suspicion } = snapshot;

  // True once suspicion hits 100% while the engine's hidden mercy buffer counts down toward game over.
  const isOverloaded = suspicion >= 100;
  // Number of discrete LED bars currently illuminated inside the recessed glass VU track.
  const litSegmentCount = Math.round((suspicion / 100) * LED_SEGMENT_COUNT);

  // Color-codes the right-side riveted heat multiplier diode as breaches escalate heat from calm (<1x) to critical (2.5x+).
  const heatLedClassName =
    difficultyMultiplier >= 2.5
      ? "bg-rose-400 shadow-[0_0_8px_rgba(251,113,133,0.95)]"
      : difficultyMultiplier >= 1
        ? "bg-amber-400 shadow-[0_0_7px_rgba(251,191,36,0.9)]"
        : "bg-emerald-400 shadow-[0_0_7px_rgba(52,211,153,0.9)]";

  const heatTextClassName =
    difficultyMultiplier >= 2.5
      ? "text-rose-300"
      : difficultyMultiplier >= 1
        ? "text-amber-200"
        : "text-emerald-300";

  // Dome warning beacon lens color matching live crowd mood and overload state.
  const beaconClassName = isOverloaded
    ? "animate-pulse bg-radial from-rose-200 via-red-500 to-rose-900 shadow-[0_0_16px_3px_rgba(239,68,68,0.95)]"
    : audienceMood === "suspicious"
      ? "animate-pulse bg-radial from-rose-200 via-rose-500 to-rose-950 shadow-[0_0_12px_2px_rgba(244,63,94,0.8)]"
      : audienceMood === "bored"
        ? "bg-radial from-amber-100 via-amber-400 to-amber-900 shadow-[0_0_10px_rgba(251,191,36,0.75)]"
        : "bg-radial from-emerald-100 via-emerald-400 to-emerald-900 shadow-[0_0_10px_rgba(52,211,153,0.75)]";

  return (
    // Spans the bottom-left width cleanly up to the 446px TaktWindow (446px + 20px right margin + 16px gap = 482px).
    <footer
      aria-label="İzleyici şüphe göstergesi"
      className="pointer-events-none fixed right-5 bottom-5 left-5 z-40 select-none md:right-[482px]"
    >
      {/* Bolted brushed-gunmetal instrument housing with corner rivets and subtle shake only at 100% overload. */}
      <motion.div
        animate={isOverloaded ? { x: [0, -2, 2, -1, 0] } : { x: 0 }}
        className={`hw-console relative w-full overflow-hidden rounded-2xl border-[3px] px-3.5 py-2.5 transition-colors duration-200 ${
          isOverloaded
            ? "border-rose-400 ring-2 ring-red-500/45"
            : audienceMood === "suspicious"
              ? "border-amber-400/70"
              : "border-[#0b0e14]"
        }`}
        transition={
          isOverloaded
            ? { duration: 0.24, ease: "easeInOut", repeat: Infinity }
            : { duration: 0.18 }
        }
      >
        {/* Four tiny corner rivets visually bolting the faceplate onto the stage desk. */}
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

        {/* Soft crimson siren wash pulses across the console only during critical 100% overload. */}
        <AnimatePresence>
          {isOverloaded && (
            <motion.div
              animate={{ opacity: [0.12, 0.28, 0.12] }}
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-rose-600/45 via-transparent to-red-600/45"
              exit={{ opacity: 0 }}
              initial={{ opacity: 0 }}
              transition={{ duration: 0.45, repeat: Infinity }}
            />
          )}
        </AnimatePresence>

        {/* Single-row physical gauge layout: dome beacon + nameplate | recessed 28-LED glass VU bar | riveted heat dial. */}
        <div className="relative flex items-center gap-3 px-1">
          {/* Left physical warning dome lamp mounted in a machined collar beside the engraved console label. */}
          <div className="flex shrink-0 items-center gap-2 rounded-xl border border-black/80 bg-[#0d1119] px-2.5 py-1.5 shadow-[inset_0_2px_4px_rgba(0,0,0,0.9),0_1px_0_rgba(255,255,255,0.12)]">
            <span className="relative flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 border-black/90 bg-black/70">
              <span className={`h-3 w-3 rounded-full ${beaconClassName}`} />
              {/* Crisp curved glass specular gleam on the dome lamp. */}
              <span className="absolute top-[2px] left-[3px] h-1 w-1 rounded-full bg-white/85" />
            </span>

            <span
              className={`flex items-center gap-1 font-hardware text-[11px] font-bold tracking-wider uppercase ${
                isOverloaded
                  ? "text-rose-300"
                  : audienceMood === "suspicious"
                    ? "text-rose-200"
                    : audienceMood === "bored"
                      ? "text-amber-200"
                      : "text-emerald-200"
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
                {isOverloaded
                  ? "Kimlik Deşifre"
                  : isPaused
                    ? "Şüphe Duraklatıldı"
                    : "İzleyici Şüphesi"}
              </span>
            </span>
          </div>

          {/* Center recessed glass VU-meter housing 28 discrete phosphor LED bars plus etched calibration markings. */}
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <div className="hw-screen relative flex h-5 items-center gap-[3px] overflow-hidden rounded-lg px-1.5 py-1">
              {/* Curved acrylic glass glare sweeping across the LED bar window. */}
              <div
                aria-hidden="true"
                className="hw-glass-glare pointer-events-none absolute inset-0 z-10"
              />
              {LED_SEGMENT_INDICES.map((segmentIndex) => {
                const isLit = segmentIndex < litSegmentCount;
                return (
                  <span
                    className={`h-full flex-1 rounded-[2px] transition-colors duration-75 ${
                      isLit
                        ? getLitSegmentClassName(segmentIndex, isOverloaded)
                        : "bg-[#1a202d] shadow-[inset_0_1px_1px_rgba(0,0,0,0.85)]"
                    }`}
                    key={segmentIndex}
                  />
                );
              })}
            </div>

            {/* Subtle etched studio VU calibration markings along the gunmetal rim beneath the glass. */}
            <div
              aria-hidden="true"
              className="flex items-center justify-between px-1 font-hardware text-[8px] font-bold tracking-widest text-zinc-400/80"
            >
              <span>00</span>
              <span>25</span>
              <span>50</span>
              <span>75</span>
              <span className={isOverloaded ? "text-rose-400" : "text-rose-400/80"}>
                MAX
              </span>
            </div>
          </div>

          {/* Right riveted metallic multiplier readout displaying live breach-driven heat speed. */}
          <div className="flex shrink-0 items-center gap-1.5 rounded-xl border border-black/80 bg-[#0d1119] px-2.5 py-1.5 font-hardware text-[11px] font-bold tracking-wider tabular-nums uppercase shadow-[inset_0_2px_4px_rgba(0,0,0,0.9),0_1px_0_rgba(255,255,255,0.12)]">
            <span className={`h-2 w-2 rounded-full ${heatLedClassName}`} />
            <Flame className={`h-3.5 w-3.5 ${heatTextClassName}`} />
            <span className={heatTextClassName}>
              {difficultyMultiplier.toFixed(1)}x Gerilim
            </span>
          </div>
        </div>
      </motion.div>
    </footer>
  );
}
