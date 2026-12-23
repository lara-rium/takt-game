// Crisp zap icon marks the power-test trigger button.
import { Zap } from "lucide-react";
// Motion shakes the grid when the player tests an incomplete circuit.
import { motion } from "motion/react";
// React hooks and mouse event types manage tile rotations and live power flow checks.
import { type MouseEvent, useEffect, useMemo, useState } from "react";
// Shared minigame contract keeps host callbacks uniform across every breach stage.
import type { MinigameProps } from "../types";

// Cardinal edge bitmask values representing open pipe ends: top, right, bottom, left.
type PipeShape = "elbow" | "straight";

// Single tile in the 2x3 conduit grid with a fixed shape and player-controlled 90-degree rotation count.
interface CircuitTile {
  rotation: number;
  shape: PipeShape;
}

// Preset solvable 2x3 conduit blueprints connecting left entry at (0,0) to right exit at (1,2).
const CIRCUIT_PRESETS: readonly (readonly PipeShape[])[] = [
  // Path: (0,0) right -> (0,1) down -> (1,1) right -> (1,2) right out.
  ["straight", "elbow", "elbow", "elbow", "elbow", "straight"],
  // Path: (0,0) right -> (0,1) right -> (0,2) down -> (1,2) right out.
  ["straight", "straight", "elbow", "straight", "elbow", "elbow"],
  // Path: (0,0) down -> (1,0) right -> (1,1) right -> (1,2) right out.
  ["elbow", "straight", "elbow", "elbow", "straight", "straight"],
];

// Base open edge directions (0=top, 1=right, 2=bottom, 3=left) at rotation 0 for each pipe shape.
const BASE_EDGES: Record<PipeShape, readonly number[]> = {
  elbow: [0, 1],
  straight: [1, 3],
};

// Returns the rotated cardinal edge list for a tile rotated clockwise in 90-degree increments.
function getOpenEdges(tile: CircuitTile): number[] {
  return BASE_EDGES[tile.shape].map((edge) => (edge + tile.rotation) % 4);
}

// Traces live power via breadth-first search starting from the left port of tile 0 (top-left).
function tracePoweredTiles(tiles: CircuitTile[]): {
  isCircuitComplete: boolean;
  poweredIndices: Set<number>;
} {
  const poweredIndices = new Set<number>();

  // Top-left tile must open onto the left power source (edge 3) to energize the grid.
  if (!getOpenEdges(tiles[0]).includes(3)) {
    return { isCircuitComplete: false, poweredIndices };
  }

  const queue = [0];
  poweredIndices.add(0);

  while (queue.length > 0) {
    const currentIndex = queue.shift()!;
    const row = Math.floor(currentIndex / 3);
    const column = currentIndex % 3;
    const edges = getOpenEdges(tiles[currentIndex]);

    const neighbors: Array<{
      column: number;
      edge: number;
      oppositeEdge: number;
      row: number;
    }> = [
      { column, edge: 0, oppositeEdge: 2, row: row - 1 },
      { column: column + 1, edge: 1, oppositeEdge: 3, row },
      { column, edge: 2, oppositeEdge: 0, row: row + 1 },
      { column: column - 1, edge: 3, oppositeEdge: 1, row },
    ];

    for (const neighbor of neighbors) {
      if (
        !edges.includes(neighbor.edge) ||
        neighbor.row < 0 ||
        neighbor.row > 1 ||
        neighbor.column < 0 ||
        neighbor.column > 2
      ) {
        continue;
      }

      const neighborIndex = neighbor.row * 3 + neighbor.column;
      if (poweredIndices.has(neighborIndex)) {
        continue;
      }

      if (getOpenEdges(tiles[neighborIndex]).includes(neighbor.oppositeEdge)) {
        poweredIndices.add(neighborIndex);
        queue.push(neighborIndex);
      }
    }
  }

  // Circuit succeeds when tile 5 (bottom-right) is energized and opens toward the right exit port (edge 1).
  const isCircuitComplete =
    poweredIndices.has(5) && getOpenEdges(tiles[5]).includes(1);
  return { isCircuitComplete, poweredIndices };
}

// Builds a scrambled copy of a random solvable preset guaranteed not to start already solved.
function createScrambledBoard(): CircuitTile[] {
  const shapes =
    CIRCUIT_PRESETS[Math.floor(Math.random() * CIRCUIT_PRESETS.length)];

  let board: CircuitTile[] = [];
  do {
    board = shapes.map((shape) => ({
      rotation: Math.floor(Math.random() * 4),
      shape,
    }));
  } while (tracePoweredTiles(board).isCircuitComplete);

  return board;
}

// Mouse pipe-rotation minigame: click tiles to rotate conduits from IN (top-left) to OUT (bottom-right), then pulse power.
export function CircuitRotate({
  onFail,
  onProgress,
  onSuccess,
}: MinigameProps) {
  // Six rotatable conduit tiles arranged in a 2x3 relay grid.
  const [tiles, setTiles] = useState<CircuitTile[]>(createScrambledBoard);
  // Brief red error flag if the player pulses power before closing the circuit.
  const [isShortFlashing, setIsShortFlashing] = useState(false);

  // Live power trace recomputed after every tile rotation.
  const { isCircuitComplete, poweredIndices } = useMemo(
    () => tracePoweredTiles(tiles),
    [tiles],
  );

  // Report live fractional energization up to 0.92 until Pulse confirms the circuit.
  useEffect(() => {
    const progress = isCircuitComplete
      ? 0.95
      : Math.min(0.8, poweredIndices.size / 6);
    onProgress(progress);
  }, [isCircuitComplete, onProgress, poweredIndices.size]);

  // Clear the brief short-circuit flash automatically.
  useEffect(() => {
    if (!isShortFlashing) {
      return;
    }
    const timeoutId = window.setTimeout(() => setIsShortFlashing(false), 320);
    return () => window.clearTimeout(timeoutId);
  }, [isShortFlashing]);

  // Rotates the clicked conduit tile 90 degrees clockwise without stealing speech focus.
  function handleRotateTile(
    tileIndex: number,
    mouseEvent: MouseEvent<HTMLButtonElement>,
  ) {
    mouseEvent.stopPropagation();
    setTiles((previousTiles) =>
      previousTiles.map((tile, index) =>
        index === tileIndex
          ? { ...tile, rotation: (tile.rotation + 1) % 4 }
          : tile,
      ),
    );
  }

  // Fires a test current through the grid: completes if IN reaches OUT, otherwise trips onFail.
  function handlePulseClick(mouseEvent: MouseEvent<HTMLButtonElement>) {
    mouseEvent.stopPropagation();
    if (isCircuitComplete) {
      onProgress(1);
      onSuccess();
      return;
    }
    setIsShortFlashing(true);
    onFail();
  }

  return (
    <div
      className="flex flex-col gap-2 font-mono"
      onClick={(mouseEvent) => mouseEvent.stopPropagation()}
    >
      {/* Top status row explaining the IN-to-OUT connection target. */}
      <div className="flex items-center justify-between text-[10px] tracking-wider uppercase">
        <span className="text-cyan-300">Hattı Bağla: IN (Sol Üst) → OUT</span>
        <span
          className={
            isShortFlashing
              ? "font-bold text-rose-400"
              : isCircuitComplete
                ? "font-bold text-emerald-300"
                : "text-zinc-400"
          }
        >
          {isShortFlashing
            ? "Açık Devre!"
            : isCircuitComplete
              ? "Akım Vermeye Hazır"
              : "Döndürmek İçin Tıkla"}
        </span>
      </div>

      {/* 2x3 conduit grid paired with the tactile Pulse confirmation switch. */}
      <motion.div
        animate={isShortFlashing ? { x: [0, -5, 5, -2, 0] } : { x: 0 }}
        className="grid grid-cols-[1fr_auto] items-center gap-2"
        transition={{ duration: 0.2 }}
      >
        <div className="grid grid-cols-3 gap-1.5">
          {tiles.map((tile, tileIndex) => {
            const isPowered = poweredIndices.has(tileIndex);
            const strokeColor = isCircuitComplete
              ? "#34d399"
              : isPowered
                ? "#22d3ee"
                : "#52525b";

            return (
              <button
                className={`relative flex h-12 cursor-pointer items-center justify-center rounded-lg border bg-zinc-900 transition-colors ${
                  isCircuitComplete && isPowered
                    ? "border-emerald-400/80 bg-emerald-500/10"
                    : isPowered
                      ? "border-cyan-400/70 bg-cyan-500/10"
                      : "border-zinc-700 hover:border-zinc-500"
                }`}
                key={tileIndex}
                onClick={(mouseEvent) =>
                  handleRotateTile(tileIndex, mouseEvent)
                }
                type="button"
              >
                {tileIndex === 0 && (
                  <span className="absolute top-0.5 left-1 text-[8px] font-bold text-amber-300">
                    IN
                  </span>
                )}
                {tileIndex === 5 && (
                  <span className="absolute right-1 bottom-0.5 text-[8px] font-bold text-emerald-300">
                    OUT
                  </span>
                )}
                <svg
                  className="h-9 w-9 transition-transform duration-150"
                  style={{ transform: `rotate(${tile.rotation * 90}deg)` }}
                  viewBox="0 0 40 40"
                >
                  {tile.shape === "straight" ? (
                    <path
                      d="M 0 20 L 40 20"
                      fill="none"
                      stroke={strokeColor}
                      strokeWidth="6"
                    />
                  ) : (
                    <path
                      d="M 20 0 L 20 20 L 40 20"
                      fill="none"
                      stroke={strokeColor}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="6"
                    />
                  )}
                </svg>
              </button>
            );
          })}
        </div>

        <button
          className={`flex h-full min-h-[102px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 px-3 text-[10px] font-bold tracking-wider uppercase transition-all active:translate-y-0.5 ${
            isCircuitComplete
              ? "border-emerald-300 bg-emerald-400 text-zinc-950 shadow-[0_0_12px_rgba(52,211,153,0.45)] hover:bg-emerald-300"
              : "border-zinc-700 bg-zinc-900 text-zinc-300 hover:border-cyan-400"
          }`}
          onClick={handlePulseClick}
          type="button"
        >
          <Zap className="mb-1 h-4 w-4" />
          <span>Akım Ver</span>
        </button>
      </motion.div>
    </div>
  );
}
