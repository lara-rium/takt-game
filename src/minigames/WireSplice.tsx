// Crisp icons mark spliced cables and active terminal plugs.
import { Cable, Check } from "lucide-react";
// Motion jolts the mismatched socket when the player connects the wrong wire color.
import { motion } from "motion/react";
// React hooks and mouse event types manage randomized terminal order, selection, and error feedback.
import { type MouseEvent, useEffect, useState } from "react";
// Shared minigame contract keeps host callbacks uniform across every breach stage.
import type { MinigameProps } from "../types";

// Metadata defining each spliceable signal channel's display label and high-contrast colors.
interface WireChannel {
  accentClassName: string;
  id: string;
  label: string;
  strokeColor: string;
}

// Four distinct signal wires matching the takt device's Operation: Tango color palette.
const WIRE_CHANNELS: readonly WireChannel[] = [
  {
    accentClassName: "border-cyan-400 bg-cyan-400/20 text-cyan-200",
    id: "alpha",
    label: "SIG-A",
    strokeColor: "#22d3ee",
  },
  {
    accentClassName: "border-amber-400 bg-amber-400/20 text-amber-200",
    id: "beta",
    label: "SIG-B",
    strokeColor: "#fbbf24",
  },
  {
    accentClassName: "border-emerald-400 bg-emerald-400/20 text-emerald-200",
    id: "gamma",
    label: "SIG-C",
    strokeColor: "#34d399",
  },
  {
    accentClassName: "border-fuchsia-400 bg-fuchsia-400/20 text-fuchsia-200",
    id: "delta",
    label: "SIG-D",
    strokeColor: "#e879f9",
  },
];

// Returns a Fisher-Yates shuffled copy so left and right connector columns vary every run.
function shuffleChannels(channels: readonly WireChannel[]): WireChannel[] {
  const copy = [...channels];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }
  return copy;
}

// Computes the vertical SVG center coordinate for one of the four evenly stacked wire rows.
function getRowCenterY(rowIndex: number): number {
  return 16 + rowIndex * 31;
}

// Mouse-only wire-splicing minigame: click a source terminal on the left, then its matching socket on the right.
export function WireSplice({ onFail, onProgress, onSuccess }: MinigameProps) {
  // Independently shuffled left and right connector orders generated once per mount.
  const [layout] = useState(() => ({
    leftColumn: shuffleChannels(WIRE_CHANNELS),
    rightColumn: shuffleChannels(WIRE_CHANNELS),
  }));
  // Channel ID currently selected on the left column waiting for a right-column socket click.
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  // Channel IDs already spliced cleanly across the bus.
  const [splicedIds, setSplicedIds] = useState<string[]>([]);
  // Right socket ID flashing red briefly after a wrong connection.
  const [failedRightId, setFailedRightId] = useState<string | null>(null);

  // Clear the red wrong-socket flash after a short visual beat.
  useEffect(() => {
    if (failedRightId === null) {
      return;
    }
    const timeoutId = window.setTimeout(() => setFailedRightId(null), 320);
    return () => window.clearTimeout(timeoutId);
  }, [failedRightId]);

  // Arms a left terminal for splicing without stealing keyboard focus from speaker notes.
  function handleLeftClick(
    channelId: string,
    mouseEvent: MouseEvent<HTMLButtonElement>,
  ) {
    mouseEvent.stopPropagation();
    if (splicedIds.includes(channelId)) {
      return;
    }
    setSelectedLeftId(channelId);
  }

  // Validates the right socket against the selected left terminal and advances progress on a match.
  function handleRightClick(
    channelId: string,
    mouseEvent: MouseEvent<HTMLButtonElement>,
  ) {
    mouseEvent.stopPropagation();
    if (selectedLeftId === null || splicedIds.includes(channelId)) {
      return;
    }

    if (selectedLeftId === channelId) {
      const nextSplicedIds = [...splicedIds, channelId];
      setSplicedIds(nextSplicedIds);
      setSelectedLeftId(null);
      onProgress(nextSplicedIds.length / WIRE_CHANNELS.length);

      if (nextSplicedIds.length >= WIRE_CHANNELS.length) {
        onSuccess();
      }
      return;
    }

    setFailedRightId(channelId);
    setSelectedLeftId(null);
    onFail();
  }

  return (
    <div
      className="flex flex-col gap-2 font-mono"
      onClick={(mouseEvent) => mouseEvent.stopPropagation()}
    >
      {/* Compact status strip prompting the player to pair matching channels. */}
      <div className="flex items-center justify-between text-[10px] tracking-wider text-zinc-400 uppercase">
        <span className="flex items-center gap-1 text-cyan-300">
          <Cable className="h-3 w-3" />
          <span>Sinyal Uçlarını Eşleştir</span>
        </span>
        <span>
          {splicedIds.length} / {WIRE_CHANNELS.length} Bağlı
        </span>
      </div>

      {/* Three-column splice bay with left jacks, SVG cable bridge, and right sockets. */}
      <div className="grid grid-cols-[88px_1fr_88px] items-center gap-1">
        {/* Left source terminals. */}
        <div className="flex flex-col gap-1.5">
          {layout.leftColumn.map((channel) => {
            const isSpliced = splicedIds.includes(channel.id);
            const isSelected = selectedLeftId === channel.id;

            return (
              <button
                className={`flex h-6.5 cursor-pointer items-center justify-between rounded-md border px-2 text-[10px] font-bold transition-all ${
                  isSpliced
                    ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-300"
                    : isSelected
                      ? `${channel.accentClassName} ring-2 ring-white/70`
                      : `${channel.accentClassName} opacity-85 hover:opacity-100`
                }`}
                disabled={isSpliced}
                key={channel.id}
                onClick={(mouseEvent) =>
                  handleLeftClick(channel.id, mouseEvent)
                }
                type="button"
              >
                <span>{channel.label}</span>
                {isSpliced ? (
                  <Check className="h-3 w-3" />
                ) : (
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: channel.strokeColor }}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* SVG bridge drawing smooth curved cables for every completed splice. */}
        <svg className="h-[124px] w-full" viewBox="0 0 180 124">
          {splicedIds.map((channelId) => {
            const leftIndex = layout.leftColumn.findIndex(
              (channel) => channel.id === channelId,
            );
            const rightIndex = layout.rightColumn.findIndex(
              (channel) => channel.id === channelId,
            );
            const channel = WIRE_CHANNELS.find(
              (entry) => entry.id === channelId,
            )!;
            const startY = getRowCenterY(leftIndex);
            const endY = getRowCenterY(rightIndex);

            return (
              <path
                d={`M 4 ${startY} C 70 ${startY}, 110 ${endY}, 176 ${endY}`}
                fill="none"
                key={channelId}
                stroke={channel.strokeColor}
                strokeLinecap="round"
                strokeWidth="3.5"
              />
            );
          })}
        </svg>

        {/* Right destination sockets. */}
        <div className="flex flex-col gap-1.5">
          {layout.rightColumn.map((channel) => {
            const isSpliced = splicedIds.includes(channel.id);
            const isFailed = failedRightId === channel.id;

            return (
              <motion.button
                animate={isFailed ? { x: [0, -4, 4, -2, 0] } : { x: 0 }}
                className={`flex h-6.5 cursor-pointer items-center justify-between rounded-md border px-2 text-[10px] font-bold transition-all ${
                  isFailed
                    ? "border-rose-400 bg-rose-500/30 text-rose-100"
                    : isSpliced
                      ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-300"
                      : `${channel.accentClassName} opacity-85 hover:opacity-100`
                }`}
                disabled={isSpliced}
                key={channel.id}
                onClick={(mouseEvent) =>
                  handleRightClick(channel.id, mouseEvent)
                }
                transition={{ duration: 0.2 }}
                type="button"
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: channel.strokeColor }}
                />
                <span>{channel.label}</span>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
