// Crisp icons mark secured target nodes and live firewall decoy traps inside the port matrix.
import { Check, ShieldAlert } from "lucide-react";
// Motion animates wrong-click jolt feedback and subtle trap alert pulses.
import { motion } from "motion/react";
// React hooks and event types track randomized grid layout, route progress, and decoy trap cycling.
import { type MouseEvent, useEffect, useState } from "react";
// Shared minigame contract ensures consistent host callbacks across every hacking stage.
import type { MinigameProps } from "../types";

// Realistic network port pool mapped onto the 3x3 routing grid.
const PORT_POOL = [21, 22, 53, 443, 3306, 5432, 6379, 8080, 8443] as const;
// Number of sequential ports the player must hijack to finish this stage.
const ROUTE_LENGTH = 4;
// How often decoy firewall traps hop to different non-target ports in milliseconds.
const TRAP_CYCLE_MILLISECONDS = 1350;

// Returns a Fisher-Yates shuffled copy so each run gets a fresh board layout and target sequence.
function shufflePorts(ports: readonly number[]): number[] {
  const copy = [...ports];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }
  return copy;
}

// Picks up to two decoy trap ports while excluding the active target port so the next click is never blocked.
function pickDecoyTraps(gridPorts: number[], protectedPort: number): number[] {
  const candidates = gridPorts.filter((port) => port !== protectedPort);
  return shufflePorts(candidates).slice(0, 2);
}

// Mouse-driven firewall port routing minigame: click four target ports in order while dodging live trap nodes.
export function PortPurge({ onFail, onProgress, onSuccess }: MinigameProps) {
  // Randomized 3x3 port layout paired with a distinct four-port hijack route generated once per mount.
  const [board] = useState(() => {
    const gridPorts = shufflePorts(PORT_POOL);
    const targetRoute = shufflePorts(PORT_POOL).slice(0, ROUTE_LENGTH);
    return { gridPorts, targetRoute };
  });
  // Index of the next required port inside board.targetRoute.
  const [stepIndex, setStepIndex] = useState(0);
  // Port number currently flashing red after a misclick, or null when idle.
  const [failedPort, setFailedPort] = useState<number | null>(null);
  // Active decoy trap ports that pulse red to distract clicks.
  const [trapPorts, setTrapPorts] = useState<number[]>(() =>
    pickDecoyTraps(board.gridPorts, board.targetRoute[0]),
  );

  // Current port the player needs to click next; undefined once all four ports are hijacked.
  const activeTargetPort = board.targetRoute[stepIndex];

  // Periodically relocate decoy trap alerts while keeping the current target port clear.
  useEffect(() => {
    if (activeTargetPort === undefined) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setTrapPorts(pickDecoyTraps(board.gridPorts, activeTargetPort));
    }, TRAP_CYCLE_MILLISECONDS);

    return () => window.clearInterval(intervalId);
  }, [activeTargetPort, board.gridPorts]);

  // Clear the brief red misclick highlight after a short beat so the tile returns to normal.
  useEffect(() => {
    if (failedPort === null) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setFailedPort(null);
    }, 320);

    return () => window.clearTimeout(timeoutId);
  }, [failedPort]);

  // Evaluates a port tile click; stops propagation so mouse clicks do not steal keyboard focus from speaker notes.
  function handlePortClick(
    port: number,
    mouseEvent: MouseEvent<HTMLButtonElement>,
  ) {
    mouseEvent.stopPropagation();

    if (activeTargetPort === undefined) {
      return;
    }

    if (port === activeTargetPort) {
      const nextStepIndex = stepIndex + 1;
      setStepIndex(nextStepIndex);
      onProgress(nextStepIndex / ROUTE_LENGTH);

      if (nextStepIndex >= ROUTE_LENGTH) {
        onSuccess();
      } else {
        // Immediately shift traps away from the newly active target port so there is zero overlap frame.
        setTrapPorts(
          pickDecoyTraps(board.gridPorts, board.targetRoute[nextStepIndex]),
        );
      }
      return;
    }

    setFailedPort(port);
    onFail();
  }

  return (
    <div className="flex flex-col gap-2 font-mono">
      {/* Target hijack sequence strip displaying completed, active, and upcoming port numbers in order. */}
      <div className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900/80 px-2.5 py-1.5">
        <span className="text-[10px] tracking-wider text-zinc-400 uppercase">
          Route
        </span>
        <div className="flex items-center gap-1.5">
          {board.targetRoute.map((port, index) => {
            const isCompleted = index < stepIndex;
            const isCurrent = index === stepIndex;

            return (
              <span
                className={`flex items-center gap-1 rounded border px-1.5 py-0.5 text-[11px] font-bold transition-colors ${
                  isCompleted
                    ? "border-emerald-400/60 bg-emerald-400/15 text-emerald-300"
                    : isCurrent
                      ? "border-cyan-400 bg-cyan-400/20 text-cyan-200 shadow-[0_0_8px_rgba(34,211,238,0.35)]"
                      : "border-zinc-700 bg-zinc-950 text-zinc-500"
                }`}
                key={port}
              >
                {isCompleted && <Check className="h-2.5 w-2.5" />}
                <span>:{port}</span>
              </span>
            );
          })}
        </div>
      </div>

      {/* 3x3 clickable network port matrix with live decoy trap badges and misclick shake feedback. */}
      <div className="grid grid-cols-3 gap-1.5">
        {board.gridPorts.map((port) => {
          const completedIndex = board.targetRoute.indexOf(port);
          const isCompleted =
            completedIndex !== -1 && completedIndex < stepIndex;
          const isTrap = !isCompleted && trapPorts.includes(port);
          const isFailed = failedPort === port;

          return (
            <motion.button
              animate={isFailed ? { x: [0, -4, 4, -2, 0] } : { x: 0 }}
              className={`relative flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-lg border text-xs font-bold transition-colors ${
                isFailed
                  ? "border-rose-400 bg-rose-500/30 text-rose-100"
                  : isCompleted
                    ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-300"
                    : isTrap
                      ? "border-rose-500/60 bg-rose-950/50 text-rose-300 hover:border-rose-400"
                      : "border-zinc-700 bg-zinc-900 text-zinc-200 hover:border-cyan-400 hover:bg-zinc-800"
              }`}
              disabled={isCompleted}
              key={port}
              onClick={(mouseEvent) => handlePortClick(port, mouseEvent)}
              transition={{ duration: 0.2 }}
              type="button"
            >
              {isTrap && (
                <ShieldAlert className="h-3 w-3 animate-pulse text-rose-400" />
              )}
              {isCompleted && <Check className="h-3 w-3 text-emerald-400" />}
              <span>:{port}</span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
