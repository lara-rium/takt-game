// Crisp icons highlight wave telemetry and injection readiness.
import { Radio, Zap } from "lucide-react";
// Motion animates oscilloscope shake when the player injects a misaligned carrier signal.
import { motion } from "motion/react";
// React hooks and event types manage randomized target carrier parameters, slider values, and mismatch feedback.
import { type MouseEvent, useEffect, useState } from "react";
// Shared minigame contract ensures consistent progress and fail/success callbacks.
import type { MinigameProps } from "../types";

// Full circle in radians used for circular phase distance wrapping.
const FULL_TURN_RADIANS = Math.PI * 2;
// Normalized similarity threshold (0 to 1) required for an injection to pass.
const ALIGNMENT_THRESHOLD = 0.87;
// Width and height of the SVG oscilloscope coordinate space.
const SCOPE_WIDTH = 360;
const SCOPE_HEIGHT = 60;
// Horizontal sampling resolution for rendering smooth sine curves.
const WAVE_SAMPLE_COUNT = 72;

// Generates an SVG path string for a sine wave with the requested frequency and phase offset.
function buildWavePath(frequency: number, phase: number): string {
  const centerY = SCOPE_HEIGHT / 2;
  const amplitude = 20;
  const points: string[] = [];

  for (let sampleIndex = 0; sampleIndex <= WAVE_SAMPLE_COUNT; sampleIndex += 1) {
    const ratio = sampleIndex / WAVE_SAMPLE_COUNT;
    const x = ratio * SCOPE_WIDTH;
    const y =
      centerY + Math.sin(ratio * frequency * FULL_TURN_RADIANS + phase) * amplitude;
    points.push(`${sampleIndex === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`);
  }

  return points.join(" ");
}

// Computes a 0-to-1 alignment score combining linear frequency accuracy and circular phase proximity.
function computeAlignmentScore(
  playerFrequency: number,
  playerPhase: number,
  targetFrequency: number,
  targetPhase: number,
): number {
  const frequencyError = Math.abs(playerFrequency - targetFrequency) / 3;
  const rawPhaseDelta = Math.abs(playerPhase - targetPhase) % FULL_TURN_RADIANS;
  const circularPhaseDelta = Math.min(
    rawPhaseDelta,
    FULL_TURN_RADIANS - rawPhaseDelta,
  );
  const phaseError = circularPhaseDelta / Math.PI;
  return Math.max(0, 1 - (frequencyError * 0.6 + phaseError * 0.4));
}

// Mouse-driven acoustic relay tuner: match the cyan spoof wave to the amber vault carrier and click Inject.
export function FrequencyDial({
  onFail,
  onProgress,
  onSuccess,
}: MinigameProps) {
  // Randomized vault carrier parameters chosen once on mount, offset from player defaults so tuning is always required.
  const [targetWave] = useState(() => ({
    frequency: Number((1.7 + Math.random() * 2.4).toFixed(1)),
    phase: Number((1.2 + Math.random() * 4.2).toFixed(2)),
  }));
  // Player-controlled spoof frequency (1.2 to 4.4 cycles across the scope).
  const [frequency, setFrequency] = useState(1.4);
  // Player-controlled spoof phase offset (0 to 2*pi radians).
  const [phase, setPhase] = useState(0);
  // Short-lived error flag when clicking Inject before alignment passes the threshold.
  const [isMismatchFlashing, setIsMismatchFlashing] = useState(false);

  // Live 0-to-1 alignment score driving progress reporting and button readiness.
  const alignmentScore = computeAlignmentScore(
    frequency,
    phase,
    targetWave.frequency,
    targetWave.phase,
  );
  const alignmentPercent = Math.round(alignmentScore * 100);
  const isAligned = alignmentScore >= ALIGNMENT_THRESHOLD;

  // Report live tuning progress up to the host while capping at 0.95 until Inject confirms the lock.
  useEffect(() => {
    onProgress(Math.min(0.95, alignmentScore));
  }, [alignmentScore, onProgress]);

  // Reset the mismatch flash after a short beat.
  useEffect(() => {
    if (!isMismatchFlashing) {
      return;
    }
    const timeoutId = window.setTimeout(() => setIsMismatchFlashing(false), 340);
    return () => window.clearTimeout(timeoutId);
  }, [isMismatchFlashing]);

  // Evaluates the Inject click; stops propagation so mouse clicks do not disrupt speaker-notes keyboard focus.
  function handleInjectClick(mouseEvent: MouseEvent<HTMLButtonElement>) {
    mouseEvent.stopPropagation();

    if (isAligned) {
      onProgress(1);
      onSuccess();
      return;
    }

    setIsMismatchFlashing(true);
    onFail();
  }

  return (
    <div
      className="flex flex-col gap-2 font-mono"
      onClick={(mouseEvent) => mouseEvent.stopPropagation()}
    >
      {/* Live dual-wave SVG oscilloscope comparing the amber vault carrier against the player's spoofed wave. */}
      <motion.div
        animate={isMismatchFlashing ? { x: [0, -5, 5, -2, 0] } : { x: 0 }}
        className={`relative overflow-hidden rounded-lg border-2 bg-zinc-900/95 px-2 py-1 transition-colors ${
          isMismatchFlashing
            ? "border-rose-400"
            : isAligned
              ? "border-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.25)]"
              : "border-zinc-700"
        }`}
        transition={{ duration: 0.2 }}
      >
        <div className="mb-0.5 flex items-center justify-between text-[9px] tracking-wider uppercase">
          <span className="flex items-center gap-1 text-amber-300">
            <Radio className="h-2.5 w-2.5" />
            <span>Kasa Taşıyıcısı</span>
          </span>
          <span
            className={
              isMismatchFlashing
                ? "font-bold text-rose-400"
                : isAligned
                  ? "font-bold text-emerald-300"
                  : "text-cyan-300"
            }
          >
            {isMismatchFlashing
              ? "Faz Uyuşmadı!"
              : `Eşleşme %${alignmentPercent}`}
          </span>
        </div>

        <svg
          className="h-[54px] w-full"
          preserveAspectRatio="none"
          viewBox={`0 0 ${SCOPE_WIDTH} ${SCOPE_HEIGHT}`}
        >
          {/* Center baseline reference axis. */}
          <line
            stroke="#27272a"
            strokeWidth="1"
            x1="0"
            x2={SCOPE_WIDTH}
            y1={SCOPE_HEIGHT / 2}
            y2={SCOPE_HEIGHT / 2}
          />
          {/* Target bank vault carrier rendered as a dashed amber waveform. */}
          <path
            d={buildWavePath(targetWave.frequency, targetWave.phase)}
            fill="none"
            stroke="#fbbf24"
            strokeDasharray="6 4"
            strokeOpacity="0.85"
            strokeWidth="2"
          />
          {/* Player spoofed waveform shifting from cyan to emerald once aligned. */}
          <path
            d={buildWavePath(frequency, phase)}
            fill="none"
            stroke={isAligned ? "#34d399" : "#22d3ee"}
            strokeWidth="2.5"
          />
        </svg>
      </motion.div>

      {/* Dual analog-style sliders paired with the tactical Inject confirmation trigger. */}
      <div className="grid grid-cols-[1fr_auto] items-center gap-2.5">
        <div className="flex flex-col gap-1.5">
          <label className="flex items-center gap-2 text-[10px] text-zinc-400">
            <span className="w-10 font-bold tracking-wider uppercase">
              Frek
            </span>
            <input
              className="h-1.5 flex-1 cursor-pointer accent-cyan-400"
              max={4.4}
              min={1.2}
              onChange={(changeEvent) =>
                setFrequency(Number(changeEvent.target.value))
              }
              step={0.1}
              type="range"
              value={frequency}
            />
            <span className="w-10 text-right text-zinc-300">
              {frequency.toFixed(1)}Hz
            </span>
          </label>

          <label className="flex items-center gap-2 text-[10px] text-zinc-400">
            <span className="w-10 font-bold tracking-wider uppercase">
              Faz
            </span>
            <input
              className="h-1.5 flex-1 cursor-pointer accent-amber-400"
              max={FULL_TURN_RADIANS}
              min={0}
              onChange={(changeEvent) =>
                setPhase(Number(changeEvent.target.value))
              }
              step={0.08}
              type="range"
              value={phase}
            />
            <span className="w-10 text-right text-zinc-300">
              {Math.round((phase / FULL_TURN_RADIANS) * 360)}°
            </span>
          </label>
        </div>

        <button
          className={`flex h-12 cursor-pointer flex-col items-center justify-center rounded-xl border-2 px-3 text-[10px] font-bold tracking-wider uppercase transition-all active:translate-y-0.5 ${
            isAligned
              ? "border-emerald-300 bg-emerald-400 text-zinc-950 shadow-[0_0_14px_rgba(52,211,153,0.5)] hover:bg-emerald-300"
              : "border-zinc-700 bg-zinc-900 text-zinc-300 hover:border-cyan-400"
          }`}
          onClick={handleInjectClick}
          type="button"
        >
          <Zap className="h-3.5 w-3.5" />
          <span>Enjekte</span>
        </button>
      </div>
    </div>
  );
}
