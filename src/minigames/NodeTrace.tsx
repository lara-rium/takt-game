// Crisp icon highlights the live packet-hop trace replay indicator.
import { Activity, Check } from "lucide-react";
// Motion jolts a mistapped server node on wrong clicks.
import { motion } from "motion/react";
// React hooks and mouse event types orchestrate the automated beacon flash sequence and player echo.
import { type MouseEvent, useEffect, useState } from "react";
// Shared minigame contract keeps host callbacks uniform across every breach stage.
import type { MinigameProps } from "../types";

// Number of server nodes in the 3x3 relay rack.
const NODE_COUNT = 9;
// Number of hops in the trace pattern to memorize and click back.
const TRACE_LENGTH = 4;
// How long each node stays illuminated during sequence playback in milliseconds.
const FLASH_STEP_MILLISECONDS = 420;

// Generates four distinct node indices so every hop visibly jumps to a new tile.
function createTraceSequence(): number[] {
  const pool = Array.from({ length: NODE_COUNT }, (_, index) => index);
  const sequence: number[] = [];

  while (sequence.length < TRACE_LENGTH) {
    const pick = Math.floor(Math.random() * pool.length);
    sequence.push(pool.splice(pick, 1)[0]);
  }

  return sequence;
}

// Mouse Simon-says minigame: watch four server nodes light up in sequence, then click the exact same path back.
export function NodeTrace({ onFail, onProgress, onSuccess }: MinigameProps) {
  // Ordered list of four target server nodes generated once per mount.
  const [sequence] = useState<number[]>(() => createTraceSequence());
  // Playback cycle counter incremented after a miss to replay the visual trace automatically.
  const [playbackCounter, setPlaybackCounter] = useState(0);
  // Currently illuminated node index during automated playback, or null once player input unlocks.
  const [litNodeIndex, setLitNodeIndex] = useState<number | null>(null);
  // True while the automated trace animation is showing and clicks are temporarily paused.
  const [isShowingTrace, setIsShowingTrace] = useState(true);
  // Player's current step index into sequence.
  const [stepIndex, setStepIndex] = useState(0);
  // Node index flashing red briefly after clicking out of order.
  const [failedNodeIndex, setFailedNodeIndex] = useState<number | null>(null);

  // Plays back the 4-node sequence on mount and whenever playbackCounter increments after a mistake.
  useEffect(() => {
    setIsShowingTrace(true);
    setLitNodeIndex(null);

    const timers: number[] = [];

    sequence.forEach((nodeIndex, position) => {
      const startDelay = 240 + position * (FLASH_STEP_MILLISECONDS + 110);
      timers.push(
        window.setTimeout(() => setLitNodeIndex(nodeIndex), startDelay),
      );
      timers.push(
        window.setTimeout(
          () => setLitNodeIndex(null),
          startDelay + FLASH_STEP_MILLISECONDS,
        ),
      );
    });

    const totalDuration =
      240 + sequence.length * (FLASH_STEP_MILLISECONDS + 110) + 60;
    timers.push(
      window.setTimeout(() => {
        setLitNodeIndex(null);
        setIsShowingTrace(false);
      }, totalDuration),
    );

    return () => {
      timers.forEach((timerId) => window.clearTimeout(timerId));
    };
  }, [playbackCounter, sequence]);

  // Clear the brief red error flash automatically.
  useEffect(() => {
    if (failedNodeIndex === null) {
      return;
    }
    const timeoutId = window.setTimeout(() => setFailedNodeIndex(null), 320);
    return () => window.clearTimeout(timeoutId);
  }, [failedNodeIndex]);

  // Verifies the clicked server node against the active step in the trace sequence.
  function handleNodeClick(
    nodeIndex: number,
    mouseEvent: MouseEvent<HTMLButtonElement>,
  ) {
    mouseEvent.stopPropagation();
    if (isShowingTrace || stepIndex >= TRACE_LENGTH) {
      return;
    }

    if (nodeIndex === sequence[stepIndex]) {
      const nextStepIndex = stepIndex + 1;
      setStepIndex(nextStepIndex);
      onProgress(nextStepIndex / TRACE_LENGTH);

      if (nextStepIndex >= TRACE_LENGTH) {
        onSuccess();
      }
      return;
    }

    setFailedNodeIndex(nodeIndex);
    setStepIndex(0);
    onProgress(0);
    onFail();
    setPlaybackCounter((previousCount) => previousCount + 1);
  }

  return (
    <div className="flex flex-col gap-2 font-mono">
      {/* Telemetry header announcing whether the beacon is replaying or awaiting clicks. */}
      <div className="flex items-center justify-between text-[10px] tracking-wider uppercase">
        <span className="flex items-center gap-1 text-cyan-300">
          <Activity className="h-3 w-3" />
          <span>
            {isShowingTrace ? "Rota Adımları İzleniyor..." : "Rota Sırasını Tekrarla"}
          </span>
        </span>
        <span className="text-zinc-400">
          {stepIndex} / {TRACE_LENGTH} Adım
        </span>
      </div>

      {/* 3x3 server node matrix lighting up during playback and tracking confirmed clicks. */}
      <div className="grid grid-cols-3 gap-1.5">
        {Array.from({ length: NODE_COUNT }, (_, nodeIndex) => {
          const isLit = litNodeIndex === nodeIndex;
          const confirmedStep = sequence.indexOf(nodeIndex);
          const isConfirmed = confirmedStep !== -1 && confirmedStep < stepIndex;
          const isFailed = failedNodeIndex === nodeIndex;

          return (
            <motion.button
              animate={isFailed ? { x: [0, -4, 4, -2, 0] } : { x: 0 }}
              className={`flex h-9 cursor-pointer items-center justify-center gap-1 rounded-lg border text-xs font-bold transition-colors ${
                isFailed
                  ? "border-rose-400 bg-rose-500/30 text-rose-100"
                  : isLit
                    ? "border-cyan-300 bg-cyan-400/35 text-white shadow-[0_0_12px_rgba(34,211,238,0.6)]"
                    : isConfirmed
                      ? "border-emerald-400/70 bg-emerald-400/15 text-emerald-300"
                      : "border-zinc-700 bg-zinc-900 text-zinc-400 hover:border-cyan-400/70"
              }`}
              disabled={isShowingTrace}
              key={nodeIndex}
              onClick={(mouseEvent) => handleNodeClick(nodeIndex, mouseEvent)}
              transition={{ duration: 0.2 }}
              type="button"
            >
              {isConfirmed ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <span>N0{nodeIndex + 1}</span>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
