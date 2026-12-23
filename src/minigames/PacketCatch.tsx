// Crisp icons distinguish live vault data packets from red malware decoys.
import { Database, Skull } from "lucide-react";
// Motion pops newly spawned packets into cells and jolts wrong clicks.
import { motion } from "motion/react";
// React hooks and mouse event types manage active grid spawns, capture tally, and error flashes.
import { type MouseEvent, useEffect, useState } from "react";
// Shared minigame contract keeps host callbacks uniform across every breach stage.
import type { MinigameProps } from "../types";

// Number of valid data packets needed to clear this stage.
const TARGET_CAPTURES = 5;
// Total grid slots across the 3x3 network buffer.
const CELL_COUNT = 9;
// How frequently the network buffer rotates active packet and malware spawns in milliseconds.
const SPAWN_INTERVAL_MILLISECONDS = 1150;

// Active packet occupancy across the 3x3 grid: one valid target and two corrupted decoys.
interface SpawnWave {
  corruptIndices: number[];
  validIndex: number;
}

// Rolls a fresh non-overlapping valid packet slot and two red malware decoy slots.
function createSpawnWave(previousValidIndex?: number): SpawnWave {
  const candidates = Array.from({ length: CELL_COUNT }, (_, index) => index);
  const validPool =
    previousValidIndex === undefined
      ? candidates
      : candidates.filter((index) => index !== previousValidIndex);
  const validIndex = validPool[Math.floor(Math.random() * validPool.length)];
  const remaining = candidates.filter((index) => index !== validIndex);

  const corruptIndices: number[] = [];
  while (corruptIndices.length < 2) {
    const pick = Math.floor(Math.random() * remaining.length);
    corruptIndices.push(remaining.splice(pick, 1)[0]);
  }

  return { corruptIndices, validIndex };
}

// Mouse reflex minigame: click five valid cyan vault packets before they hop while avoiding red malware cells.
export function PacketCatch({ onFail, onProgress, onSuccess }: MinigameProps) {
  // Number of valid packets intercepted so far.
  const [capturedCount, setCapturedCount] = useState(0);
  // Current active packet positions in the 3x3 grid.
  const [wave, setWave] = useState<SpawnWave>(() => createSpawnWave());
  // Cell index flashing red briefly after clicking malware or an empty slot.
  const [failedCellIndex, setFailedCellIndex] = useState<number | null>(null);

  // Rotate packet positions automatically while captures remain.
  useEffect(() => {
    if (capturedCount >= TARGET_CAPTURES) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setWave((previousWave) => createSpawnWave(previousWave.validIndex));
    }, SPAWN_INTERVAL_MILLISECONDS);

    return () => window.clearInterval(intervalId);
  }, [capturedCount]);

  // Clear the short red error highlight after a brief beat.
  useEffect(() => {
    if (failedCellIndex === null) {
      return;
    }
    const timeoutId = window.setTimeout(() => setFailedCellIndex(null), 300);
    return () => window.clearTimeout(timeoutId);
  }, [failedCellIndex]);

  // Evaluates a grid cell click without disturbing keyboard focus on speaker notes.
  function handleCellClick(
    cellIndex: number,
    mouseEvent: MouseEvent<HTMLButtonElement>,
  ) {
    mouseEvent.stopPropagation();
    if (capturedCount >= TARGET_CAPTURES) {
      return;
    }

    if (cellIndex === wave.validIndex) {
      const nextCapturedCount = capturedCount + 1;
      setCapturedCount(nextCapturedCount);
      onProgress(nextCapturedCount / TARGET_CAPTURES);

      if (nextCapturedCount >= TARGET_CAPTURES) {
        onSuccess();
      } else {
        setWave(createSpawnWave(cellIndex));
      }
      return;
    }

    setFailedCellIndex(cellIndex);
    onFail();
  }

  return (
    <div className="flex flex-col gap-2 font-mono">
      {/* Header strip showing capture quota and color legend. */}
      <div className="flex items-center justify-between text-[10px] tracking-wider uppercase">
        <span className="text-cyan-300">Mavi Paketleri Yakala</span>
        <span className="font-bold text-zinc-300">
          {capturedCount} / {TARGET_CAPTURES} Yakalandı
        </span>
      </div>

      {/* 3x3 live UDP buffer grid with animated packet pops and decoy skull badges. */}
      <div className="grid grid-cols-3 gap-1.5">
        {Array.from({ length: CELL_COUNT }, (_, cellIndex) => {
          const isValid = cellIndex === wave.validIndex;
          const isCorrupt = wave.corruptIndices.includes(cellIndex);
          const isFailed = failedCellIndex === cellIndex;

          return (
            <motion.button
              animate={
                isFailed
                  ? { x: [0, -4, 4, -2, 0] }
                  : isValid
                    ? { scale: [0.92, 1] }
                    : { scale: 1 }
              }
              className={`flex h-9 cursor-pointer items-center justify-center gap-1 rounded-lg border text-[10px] font-bold uppercase transition-colors ${
                isFailed
                  ? "border-rose-400 bg-rose-500/35 text-rose-100"
                  : isValid
                    ? "border-cyan-300 bg-cyan-400/20 text-cyan-200 shadow-[0_0_10px_rgba(34,211,238,0.35)] hover:bg-cyan-400/30"
                    : isCorrupt
                      ? "border-rose-500/60 bg-rose-950/60 text-rose-300 hover:border-rose-400"
                      : "border-zinc-800 bg-zinc-900/70 text-zinc-600 hover:border-zinc-700"
              }`}
              key={cellIndex}
              onClick={(mouseEvent) => handleCellClick(cellIndex, mouseEvent)}
              transition={{ duration: 0.16 }}
              type="button"
            >
              {isValid ? (
                <>
                  <Database className="h-3.5 w-3.5" />
                  <span>VERİ</span>
                </>
              ) : isCorrupt ? (
                <>
                  <Skull className="h-3.5 w-3.5" />
                  <span>TUZAK</span>
                </>
              ) : (
                <span>···</span>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
