// Crisp icons label mouse, keyboard, hybrid controls, lock state, stage bypass flashes, and vault completion.
import {
  CheckCircle2,
  Keyboard,
  Layers,
  Lock,
  MousePointerClick,
  ShieldCheck,
} from "lucide-react";
// Motion drives smooth stage-swap and bypass confirmation animations inside the takt breach bay.
import { AnimatePresence, motion } from "motion/react";
// React hooks track per-stage progress bar fill, timer cleanup refs, and the brief "Bypassed" interstitial flash.
import { useCallback, useEffect, useRef, useState } from "react";
// Shared input-mode union maps badges onto mouse, keyboard, and hybrid icons cleanly.
import type { MinigameInputMode } from "../types";
// Type definition for each randomized hacking stage passed in from App for the current round.
import type { MinigameDefinition } from "./registry";

// Props contract connecting HackBay to App's focus state, run resets, and suspicion callbacks.
export interface HackBayProps {
  // True when keyboard focus currently routes to the breach panel rather than speaker notes.
  isFocused: boolean;
  // Disables minigame inputs once the run ends in victory or game over.
  isInputDisabled: boolean;
  // Keeps every minigame unmounted and inaccessible until the player types their first speaker-note character.
  isLocked: boolean;
  // Requests keyboard focus switch onto the hack panel when clicking the keyboard-arm overlay.
  onArmKeyboard: () => void;
  // Fires when any minigame registers a hack blunder so the host spikes suspicion and glitches slides.
  onHackFail: () => void;
  // Fires when a stage completes so the host advances hackStageIndex and manages focus transitions.
  onStageComplete: (completedStageIndex: number) => void;
  // Incrementing key forces active minigame state to reset cleanly on replay.
  resetKey: number;
  // Zero-based index into stages; equals stages length once every round stage is breached.
  stageIndex: number;
  // Shuffled subset of minigames selected for the current round; passed as a prop so HackBay renders whatever random lineup App drew instead of a fixed registry order.
  stages: readonly MinigameDefinition[];
}

// Duration of the emerald stage-cleared interstitial banner before mounting the next minigame.
const BYPASS_FLASH_MILLISECONDS = 550;

// Human-readable badge copy and icon paired with each MinigameInputMode.
const INPUT_MODE_META: Record<
  MinigameInputMode,
  { icon: typeof Keyboard; label: string }
> = {
  hybrid: { icon: Layers, label: "Mouse + Keys" },
  keyboard: { icon: Keyboard, label: "Keyboard" },
  mouse: { icon: MousePointerClick, label: "Mouse" },
};

// Orchestrates sequential hacking minigames inside the bottom bay of TaktWindow with stage telemetry and focus guardrails.
export function HackBay({
  isFocused,
  isInputDisabled,
  isLocked,
  onArmKeyboard,
  onHackFail,
  onStageComplete,
  resetKey,
  stageIndex,
  stages,
}: HackBayProps) {
  // Fractional progress (0 to 1) emitted by the currently mounted minigame.
  const [stageProgress, setStageProgress] = useState(0);
  // Holds the title of a stage that just finished while the brief "Stage Bypassed" flash plays.
  const [bypassedTitle, setBypassedTitle] = useState<string | null>(null);
  // Tracks the active stage-advance timer so restarts or unmounts cancel any pending transition cleanly.
  const advanceTimerReference = useRef<number | null>(null);

  // Reset local progress bar, cancel pending stage transitions, and clear interstitial state whenever a new stage mounts or the run restarts.
  useEffect(() => {
    if (advanceTimerReference.current !== null) {
      window.clearTimeout(advanceTimerReference.current);
      advanceTimerReference.current = null;
    }
    setStageProgress(0);
    setBypassedTitle(null);
  }, [resetKey, stageIndex]);

  // Cancel any pending stage-advance timer on unmount so unmounted components never invoke parent callbacks.
  useEffect(() => {
    return () => {
      if (advanceTimerReference.current !== null) {
        window.clearTimeout(advanceTimerReference.current);
      }
    };
  }, []);

  // Looks up the active stage from the current round's randomized lineup; undefined once every stage in the round is cleared.
  const activeStage = stages[stageIndex];

  // Plays a short emerald confirmation beat before telling App to advance to the next hack stage.
  const handleStageSuccess = useCallback(() => {
    if (!activeStage || bypassedTitle !== null) {
      return;
    }

    setStageProgress(1);
    setBypassedTitle(activeStage.title);

    advanceTimerReference.current = window.setTimeout(() => {
      advanceTimerReference.current = null;
      setBypassedTitle(null);
      onStageComplete(stageIndex);
    }, BYPASS_FLASH_MILLISECONDS);
  }, [activeStage, bypassedTitle, onStageComplete, stageIndex]);

  // Block access to every minigame before the first spoken keystroke so players cannot cheese the hack while suspicion is frozen.
  if (isLocked) {
    return (
      <div className="flex h-[178px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-700 bg-zinc-900/50 px-5 text-center font-mono">
        <Lock className="mb-2 h-6 w-6 text-amber-400/80" />
        <span className="text-[11px] font-bold tracking-widest text-zinc-200 uppercase">
          Breach Module Locked
        </span>
        <p className="mt-1.5 text-[11px] leading-relaxed text-zinc-400">
          Start typing your speaker notes to connect to the bank network.
        </p>
      </div>
    );
  }

  // Render the victory telemetry card once every registered minigame has been breached.
  if (!activeStage) {
    return (
      <motion.div
        animate={{ opacity: 1, scale: 1 }}
        className="flex h-[178px] flex-col items-center justify-center rounded-xl border-2 border-emerald-400/70 bg-emerald-500/10 px-4 text-center font-mono shadow-[inset_0_0_24px_rgba(16,185,129,0.2)]"
        initial={{ opacity: 0, scale: 0.96 }}
      >
        <ShieldCheck className="mb-2 h-8 w-8 text-emerald-300" />
        {/* Uses the active round's stage count so completion telemetry stays accurate even if the pool or round size changes. */}
        <span className="text-xs font-black tracking-widest text-emerald-300 uppercase">
          Vault Drained · {stages.length} / {stages.length} Breached
        </span>
        <p className="mt-1.5 text-[11px] leading-relaxed text-zinc-300">
          All bank servers are yours. Finish your speaker notes to walk off
          stage clean!
        </p>
      </motion.div>
    );
  }

  const ActiveMinigameComponent = activeStage.component;
  const inputMeta = INPUT_MODE_META[activeStage.inputMode];
  const InputModeIcon = inputMeta.icon;
  // Keyboard-only stages show a focus guard overlay while speech owns keyboard input so keys never collide.
  const needsKeyboardFocusOverlay =
    activeStage.inputMode === "keyboard" &&
    !isFocused &&
    !isInputDisabled &&
    bypassedTitle === null;

  return (
    <div className="flex flex-col gap-2 font-mono">
      {/* Stage metadata strip: error code, stage name, input badge, and five progress pips. */}
      <div className="flex items-center justify-between gap-2 border-b border-zinc-800/90 pb-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-[11px] font-black tracking-wider text-zinc-100 uppercase">
              {activeStage.title}
            </span>
            <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[9px] font-semibold text-cyan-300">
              {activeStage.errorCode}
            </span>
          </div>

          <div className="mt-1 flex items-center gap-1">
            {/* Renders one flexible progress pip per stage so any round size fits cleanly inside the takt bezel. */}
            {stages.map((stage, index) => (
              <span
                className={`h-1.5 max-w-6 flex-1 rounded-full transition-colors ${
                  index < stageIndex
                    ? "bg-emerald-400"
                    : index === stageIndex
                      ? "bg-cyan-400 shadow-[0_0_6px_rgba(34,211,238,0.8)]"
                      : "bg-zinc-800"
                }`}
                key={stage.id}
              />
            ))}
            <span className="ml-1 shrink-0 text-[9px] text-zinc-400">
              {stageIndex + 1}/{stages.length}
            </span>
          </div>
        </div>

        {/* Input mode badge telling the player whether this stage uses mouse, keyboard, or both. */}
        <span
          className={`flex shrink-0 items-center gap-1 rounded-md border px-2 py-1 text-[9px] font-bold tracking-wider uppercase ${
            activeStage.inputMode === "mouse"
              ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-300"
              : activeStage.inputMode === "hybrid"
                ? "border-amber-400/50 bg-amber-400/10 text-amber-300"
                : "border-cyan-400/50 bg-cyan-400/10 text-cyan-300"
          }`}
        >
          <InputModeIcon className="h-3 w-3" />
          <span>{inputMeta.label}</span>
        </span>
      </div>

      {/* Live minigame viewport with thin progress bar, keyboard focus guard, and bypass transition overlay. */}
      <div
        className="relative min-h-[138px]"
        onMouseDown={() => {
          // Arm keyboard focus immediately on mouse press for hybrid stages so mouse-hold-plus-key controls work on the first try.
          if (
            activeStage.inputMode === "hybrid" &&
            !isFocused &&
            !isInputDisabled
          ) {
            onArmKeyboard();
          }
        }}
      >
        <ActiveMinigameComponent
          isFocused={isFocused && !isInputDisabled && bypassedTitle === null}
          key={`${resetKey}-${activeStage.id}`}
          onFail={onHackFail}
          onProgress={setStageProgress}
          onSuccess={handleStageSuccess}
        />

        {/* Slim progress strip tracking intra-stage completion along the bottom edge. */}
        <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-zinc-900">
          <motion.div
            animate={{ width: `${Math.round(stageProgress * 100)}%` }}
            className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400"
            transition={{ duration: 0.14 }}
          />
        </div>

        {/* Unmistakable focus guard overlay over keyboard-only minigames while speech currently owns keyboard input. */}
        <AnimatePresence>
          {needsKeyboardFocusOverlay && (
            <motion.button
              animate={{ opacity: 1 }}
              className="absolute inset-0 flex cursor-pointer flex-col items-center justify-center rounded-xl border border-cyan-400/60 bg-zinc-950/85 px-4 text-center backdrop-blur-[2px]"
              exit={{ opacity: 0 }}
              initial={{ opacity: 0 }}
              onClick={onArmKeyboard}
              transition={{ duration: 0.14 }}
              type="button"
            >
              <Keyboard className="mb-1.5 h-5 w-5 text-cyan-300" />
              <span className="text-[11px] font-bold tracking-wider text-cyan-200 uppercase">
                Keyboard Focus Required
              </span>
              <span className="mt-1 text-[10px] text-zinc-400">
                Press Tab or click here to arm. Press Esc or Tab to resume
                speech.
              </span>
            </motion.button>
          )}
        </AnimatePresence>

        {/* Crisp emerald confirmation banner flashed briefly when clearing a stage. */}
        <AnimatePresence>
          {bypassedTitle !== null && (
            <motion.div
              animate={{ opacity: 1, scale: 1 }}
              className="absolute inset-0 flex flex-col items-center justify-center rounded-xl border-2 border-emerald-400 bg-zinc-950/90 text-center"
              exit={{ opacity: 0 }}
              initial={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.15 }}
            >
              <CheckCircle2 className="mb-1 h-7 w-7 text-emerald-400" />
              <span className="text-xs font-black tracking-widest text-emerald-300 uppercase">
                {bypassedTitle} Bypassed!
              </span>
              <span className="mt-0.5 text-[10px] text-zinc-400">
                Loading next exploit...
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
