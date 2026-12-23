// Crisp directional and server icons pair mouse card clicks with keyboard arrow hops.
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Server,
} from "lucide-react";
// Motion jolts the relay row when the player clicks the wrong proxy or presses the wrong direction.
import { motion } from "motion/react";
// React hooks manage active proxy hop, armed card state, and keyboard listener.
import { useEffect, useState } from "react";
// Shared minigame contract keeps focus and host callbacks uniform across every breach stage.
import type { MinigameProps } from "../types";

// Four cardinal directions matched with Arrow keys or WASD.
type Direction = "down" | "left" | "right" | "up";

// Three offshore proxy nodes rendered as clickable cards.
const PROXY_NODES = ["EU-01", "US-04", "SG-09"] as const;
// All four directions sampled uniformly for each proxy hop.
const DIRECTIONS: readonly Direction[] = ["down", "left", "right", "up"];
// Total click-plus-arrow hops needed to complete the relay chain.
const TOTAL_HOPS = 4;

// Normalizes Arrow keys and WASD onto cardinal direction names.
const KEY_TO_DIRECTION: Record<string, Direction | undefined> = {
  a: "left",
  A: "left",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  ArrowUp: "up",
  d: "right",
  D: "right",
  s: "down",
  S: "down",
  w: "up",
  W: "up",
};

// Maps each cardinal direction onto its lucide arrow icon component.
const DIRECTION_ICON = {
  down: ArrowDown,
  left: ArrowLeft,
  right: ArrowRight,
  up: ArrowUp,
} as const;

// Active hop target combining which server card to click and which arrow key to press next.
interface RelayHop {
  direction: Direction;
  nodeIndex: number;
}

// Rolls a fresh proxy node and arrow direction, avoiding repeating the same server back-to-back.
function createRelayHop(previousNodeIndex?: number): RelayHop {
  const candidates = [0, 1, 2].filter((index) => index !== previousNodeIndex);
  const nodeIndex = candidates[Math.floor(Math.random() * candidates.length)];
  const direction = DIRECTIONS[Math.floor(Math.random() * DIRECTIONS.length)];
  return { direction, nodeIndex };
}

// Hybrid minigame: click the highlighted proxy node to open its tunnel, then punch its shown arrow key four times.
export function DeadDropRelay({
  isFocused,
  onFail,
  onProgress,
  onSuccess,
}: MinigameProps) {
  // Completed proxy hops count (0 to TOTAL_HOPS).
  const [hopCount, setHopCount] = useState(0);
  // Active proxy card and arrow key prompt.
  const [activeHop, setActiveHop] = useState<RelayHop>(() => createRelayHop());
  // True once the player clicks the correct proxy card and must now press its arrow key.
  const [isTunnelOpen, setIsTunnelOpen] = useState(false);
  // Brief red error flag on wrong card click or wrong directional key.
  const [hasErrorFlash, setHasErrorFlash] = useState(false);

  // Clear the brief error shake automatically.
  useEffect(() => {
    if (!hasErrorFlash) {
      return;
    }
    const timeoutId = window.setTimeout(() => setHasErrorFlash(false), 300);
    return () => window.clearTimeout(timeoutId);
  }, [hasErrorFlash]);

  // Listens for Arrow/WASD keys once the active proxy card has been clicked and keyboard focus is armed.
  useEffect(() => {
    if (!isFocused || !isTunnelOpen) {
      return;
    }

    function handleKeyDown(keyboardEvent: KeyboardEvent) {
      const direction = KEY_TO_DIRECTION[keyboardEvent.key];
      if (!direction) {
        return;
      }

      keyboardEvent.preventDefault();
      if (direction === activeHop.direction) {
        const nextHopCount = hopCount + 1;
        setHopCount(nextHopCount);
        setIsTunnelOpen(false);
        onProgress(nextHopCount / TOTAL_HOPS);

        if (nextHopCount >= TOTAL_HOPS) {
          onSuccess();
        } else {
          setActiveHop(createRelayHop(activeHop.nodeIndex));
        }
        return;
      }

      setHasErrorFlash(true);
      setIsTunnelOpen(false);
      onFail();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    activeHop,
    hopCount,
    isFocused,
    isTunnelOpen,
    onFail,
    onProgress,
    onSuccess,
  ]);

  // Opens the clicked proxy card; click bubbles naturally to TaktWindow so keyboard focus arms onto the hack bay.
  function handleNodeClick(nodeIndex: number) {
    if (hopCount >= TOTAL_HOPS) {
      return;
    }

    if (nodeIndex === activeHop.nodeIndex) {
      setIsTunnelOpen(true);
      return;
    }

    setHasErrorFlash(true);
    setIsTunnelOpen(false);
    onFail();
  }

  const ActiveArrowIcon = DIRECTION_ICON[activeHop.direction];

  return (
    <div className="flex flex-col gap-2.5 font-mono">
      {/* Header guiding the current half of the click-then-arrow rhythm. */}
      <div className="flex items-center justify-between text-[10px] tracking-wider uppercase">
        <span className="flex items-center gap-1 text-cyan-300">
          <Server className="h-3 w-3" />
          <span>
            {isTunnelOpen ? "Gösterilen Ok Tuşuna Bas!" : "Aktif Proxy'ye Tıkla"}
          </span>
        </span>
        <span
          className={
            hasErrorFlash ? "font-bold text-rose-400" : "text-zinc-400"
          }
        >
          {hasErrorFlash ? "Rota Koptu!" : `Adım ${hopCount} / ${TOTAL_HOPS}`}
        </span>
      </div>

      {/* Three clickable offshore proxy server cards. */}
      <motion.div
        animate={hasErrorFlash ? { x: [0, -6, 6, -3, 0] } : { x: 0 }}
        className="grid grid-cols-3 gap-2"
        transition={{ duration: 0.2 }}
      >
        {PROXY_NODES.map((nodeLabel, nodeIndex) => {
          const isTarget = nodeIndex === activeHop.nodeIndex;
          const isArmed = isTarget && isTunnelOpen;

          return (
            <button
              className={`flex h-16 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 transition-all ${
                isArmed
                  ? "border-emerald-400 bg-emerald-400/20 text-emerald-200 shadow-[0_0_12px_rgba(52,211,153,0.4)]"
                  : isTarget
                    ? "border-cyan-400 bg-cyan-400/15 text-cyan-200 hover:bg-cyan-400/25"
                    : "border-zinc-800 bg-zinc-900 text-zinc-500 hover:border-zinc-700"
              }`}
              key={nodeLabel}
              onClick={() => handleNodeClick(nodeIndex)}
              type="button"
            >
              <span className="text-[10px] font-bold tracking-wider">
                {nodeLabel}
              </span>
              {isTarget ? (
                <ActiveArrowIcon className="h-5 w-5 stroke-[2.5]" />
              ) : (
                <span className="text-[10px] text-zinc-600">BOŞTA</span>
              )}
            </button>
          );
        })}
      </motion.div>

      {/* Bottom control summary for the hybrid click + arrow flow. */}
      <div className="flex items-center justify-between text-[10px] text-zinc-400">
        <span>1. Mavi düğüme tıkla · 2. Oka bas</span>
        <span className="rounded border border-zinc-700 bg-zinc-900 px-2 py-0.5 font-bold text-amber-300">
          TIKLA + OKLAR
        </span>
      </div>
    </div>
  );
}
