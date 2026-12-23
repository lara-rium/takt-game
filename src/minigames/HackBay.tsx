// Crisp icons label mouse, keyboard, hybrid controls, lock state, and stage bypass flashes.
import {
  CheckCircle2,
  Keyboard,
  Layers,
  Lock,
  MousePointerClick,
} from "lucide-react";
// Motion drives smooth stage-swap and bypass stamp animations inside the takt breach screen.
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
  // Monotonic zero-based breach count climbing endlessly across shuffled full-pool waves.
  stageIndex: number;
  // Current shuffled wave containing all registered minigames so every breach runs in randomized bag order.
  stages: readonly MinigameDefinition[];
}

// Duration of the emerald stage-cleared stamp before mounting the next minigame.
const BYPASS_FLASH_MILLISECONDS = 550;

// Human-readable Turkish badge copy and icon paired with each MinigameInputMode.
const INPUT_MODE_META: Record<
  MinigameInputMode,
  { icon: typeof Keyboard; label: string }
> = {
  hybrid: { icon: Layers, label: "Fare + Klavye" },
  keyboard: { icon: Keyboard, label: "Klavye" },
  mouse: { icon: MousePointerClick, label: "Fare" },
};

// Orchestrates sequential hacking minigames inside the recessed takt breach display with LED wave telemetry and physical focus shutters.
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
  // Holds the title of a stage that just finished while the brief "Bypassed" stamp plays.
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

  // Wraps the monotonic endless breach count into the active 25-minigame wave so every wave loops seamlessly.
  const stageIndexInCycle = stageIndex % stages.length;
  // Active minigame definition for the current breach inside the shuffled wave.
  const activeStage = stages[stageIndexInCycle];

  // Plays a short emerald clearance stamp before telling App to advance to the next hack stage.
  const handleStageSuccess = useCallback(() => {
    if (bypassedTitle !== null) {
      return;
    }

    setStageProgress(1);
    setBypassedTitle(activeStage.title);

    advanceTimerReference.current = window.setTimeout(() => {
      advanceTimerReference.current = null;
      setBypassedTitle(null);
      onStageComplete(stageIndex);
    }, BYPASS_FLASH_MILLISECONDS);
  }, [activeStage.title, bypassedTitle, onStageComplete, stageIndex]);

  // Block access to every minigame before the first spoken keystroke with a hardware standby screen.
  if (isLocked) {
    return (
      <div className="hw-hazard-trim flex h-[176px] flex-col items-center justify-center rounded-lg border-2 border-amber-400/35 p-3 text-center">
        <div className="flex flex-col items-center rounded-xl border-2 border-[#0b0e14] bg-[#0d121b]/95 px-5 py-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_4px_12px_rgba(0,0,0,0.8)]">
          <div className="mb-1.5 flex h-9 w-9 items-center justify-center rounded-full border-2 border-amber-400/60 bg-amber-400/15 shadow-[0_0_14px_rgba(251,191,36,0.3)]">
            <Lock className="h-4 w-4 text-amber-300" />
          </div>
          <span className="font-hardware text-xs font-bold tracking-[0.18em] text-amber-200 uppercase">
            Sızma Modülü Kilitli
          </span>
          <p className="mt-1 max-w-[260px] font-mono text-[11px] leading-relaxed text-zinc-400">
            Banka ağına bağlanmak için konuşma notlarını yazmaya başla.
          </p>
        </div>
      </div>
    );
  }

  const ActiveMinigameComponent = activeStage.component;
  const inputMeta = INPUT_MODE_META[activeStage.inputMode];
  const InputModeIcon = inputMeta.icon;
  // Keyboard-only stages show a physical security shutter overlay while speech owns keyboard input so keys never collide.
  const needsKeyboardFocusOverlay =
    activeStage.inputMode === "keyboard" &&
    !isFocused &&
    !isInputDisabled &&
    bypassedTitle === null;

  return (
    <div className="flex flex-col gap-2 font-mono">
      {/* Embedded firmware telemetry header: module title, fault code, LED wave array, and embossed input-mode keycap. */}
      <div className="flex items-center justify-between gap-2 border-b border-cyan-500/20 pb-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="truncate font-hardware text-xs font-bold tracking-wider text-zinc-100 uppercase">
              {activeStage.title}
            </span>
            <span className="rounded border border-cyan-500/35 bg-cyan-950/60 px-1.5 py-0.5 text-[9px] font-bold text-cyan-300 shadow-[inset_0_1px_3px_rgba(0,0,0,0.8)]">
              {activeStage.errorCode}
            </span>
          </div>

          {/* Sunken physical LED array tracking every module cleared across the active 25-minigame wave. */}
          <div className="mt-1.5 flex items-center gap-1.5">
            <div className="flex flex-1 items-center gap-[2px] rounded-md border border-black/80 bg-black/70 p-1 shadow-[inset_0_2px_4px_rgba(0,0,0,0.95)]">
              {stages.map((stage, index) => (
                <span
                  className={`h-1.5 flex-1 rounded-[1px] transition-colors ${
                    index < stageIndexInCycle
                      ? "bg-emerald-400 shadow-[0_0_5px_rgba(52,211,153,0.8)]"
                      : index === stageIndexInCycle
                        ? "animate-pulse bg-cyan-300 shadow-[0_0_7px_rgba(34,211,238,0.95)]"
                        : "bg-zinc-800/90"
                  }`}
                  key={stage.id}
                />
              ))}
            </div>
            <span className="shrink-0 rounded border border-black/80 bg-[#171d27] px-1.5 py-0.5 font-hardware text-[10px] font-bold tabular-nums text-cyan-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
              #{stageIndex + 1}
            </span>
          </div>
        </div>

        {/* Embossed tactile hardware badge showing whether this exploit uses mouse, keyboard, or both. */}
        <span
          className={`hw-keycap flex shrink-0 items-center gap-1 rounded-md border px-2 py-1 font-hardware text-[9px] font-bold tracking-wider uppercase ${
            activeStage.inputMode === "mouse"
              ? "border-emerald-400/55 text-emerald-300"
              : activeStage.inputMode === "hybrid"
                ? "border-amber-400/55 text-amber-200"
                : "border-cyan-400/55 text-cyan-200"
          }`}
        >
          <InputModeIcon className="h-3 w-3" />
          <span>{inputMeta.label}</span>
        </span>
      </div>

      {/* Live minigame viewport with recessed phosphor progress bar, physical keyboard shutter, and bypass clearance stamp. */}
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
        {/* Key includes stageIndex so returning minigames in wave 2+ always mount fresh internal state. */}
        <ActiveMinigameComponent
          isFocused={isFocused && !isInputDisabled && bypassedTitle === null}
          key={`${resetKey}-${stageIndex}-${activeStage.id}`}
          onFail={onHackFail}
          onProgress={setStageProgress}
          onSuccess={handleStageSuccess}
        />

        {/* Recessed segmented phosphor progress gauge running cleanly beneath the active minigame. */}
        <div className="relative mt-2.5 h-2 w-full overflow-hidden rounded-sm border border-black/85 bg-black/75 shadow-[inset_0_1px_3px_rgba(0,0,0,0.95)]">
          <motion.div
            animate={{ width: `${Math.round(stageProgress * 100)}%` }}
            className="h-full bg-gradient-to-r from-cyan-400 via-teal-300 to-emerald-400 shadow-[0_0_10px_rgba(34,211,238,0.75)]"
            transition={{ duration: 0.14 }}
          />
          {/* Subtle segmented LED divider lines across the phosphor progress bar. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(90deg,transparent_0_10px,rgba(0,0,0,0.65)_10px_12px)]"
          />
        </div>

        {/* Physical hazard-trimmed shutter cover over keyboard-only minigames while speech owns keyboard input. */}
        <AnimatePresence>
          {needsKeyboardFocusOverlay && (
            <motion.button
              animate={{ opacity: 1 }}
              className="hw-hazard-trim absolute inset-0 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-cyan-400/75 bg-[#090e17]/88 px-4 text-center backdrop-blur-[1.5px]"
              exit={{ opacity: 0 }}
              initial={{ opacity: 0 }}
              onClick={onArmKeyboard}
              transition={{ duration: 0.14 }}
              type="button"
            >
              <div className="hw-arcade-button flex items-center gap-2 rounded-xl border-2 border-[#0b0e14] bg-gradient-to-b from-cyan-300 to-cyan-500 px-3.5 py-1.5 font-hardware text-xs font-bold tracking-wider text-[#081018] uppercase">
                <Keyboard className="h-4 w-4 stroke-[2.5]" />
                <span>Klavyeyi Aktifleştir (Tab)</span>
              </div>
              <span className="mt-2.5 rounded border border-black/80 bg-[#0b1019]/95 px-2.5 py-0.5 text-[10px] text-zinc-300">
                Sızmak için tıkla veya Tab&apos;a bas. Konuşmaya dönmek için Esc veya Tab.
              </span>
            </motion.button>
          )}
        </AnimatePresence>

        {/* Bold tilted arcade clearance stamp slamming onto the breach screen when a stage clears. */}
        <AnimatePresence>
          {bypassedTitle !== null && (
            <motion.div
              animate={{ opacity: 1, rotate: -2, scale: 1 }}
              className="absolute inset-0 flex flex-col items-center justify-center rounded-xl border-[3px] border-emerald-400 bg-[#071411]/92 text-center shadow-[inset_0_0_24px_rgba(52,211,153,0.35)]"
              exit={{ opacity: 0, scale: 0.92 }}
              initial={{ opacity: 0, rotate: -8, scale: 1.18 }}
              transition={{ damping: 20, stiffness: 420, type: "spring" }}
            >
              <div className="flex items-center gap-1.5 rounded-lg border-2 border-emerald-300 bg-emerald-400/15 px-3 py-1 shadow-[0_0_16px_rgba(52,211,153,0.45)]">
                <CheckCircle2 className="h-5 w-5 text-emerald-300" />
                <span className="font-display text-sm font-bold tracking-wider text-emerald-200 uppercase">
                  {bypassedTitle} Aşıldı!
                </span>
              </div>
              <span className="mt-1.5 font-hardware text-[10px] font-bold tracking-[0.2em] text-emerald-300/80 uppercase">
                Sonraki Açık Yükleniyor...
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
