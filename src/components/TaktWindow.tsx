// Crisp tactical icons from lucide-react give the takt bezel its Operation: Tango spy-hardware identity.
import {
  ArrowRight,
  Crosshair,
  Mic,
  MoveUpRight,
  Radio,
  Terminal,
  Wifi,
} from "lucide-react";
// Motion drives the subtle focus ring transitions, hardware mount, and pop-out side clicker prompt.
import { AnimatePresence, motion } from "motion/react";
// React hooks and types support the hack panel slot, progress display, and Tab focus switching.
import { type ReactNode, useEffect, useState } from "react";
// Shared types keep keyboard focus routing, safe pause indicators, and slide-pointer cues aligned with the rest of the game engine.
import type {
  ActiveFocus,
  PauseZone,
  PointerCueMode,
  PointerCueStatus,
  SlidePointerCue,
} from "../types";
// Embed the 2-line Monkeytype teleprompter in the top section of the takt screen.
import { SpeakerNotes } from "./SpeakerNotes";

// Props contract for hooking the floating non-draggable takt overlay onto any game viewport.
export interface TaktWindowProps {
  // Controls whether keyboard input currently routes to speaker notes ("speech") or the bottom hack slot ("hack").
  activeFocus: ActiveFocus;
  // Active speech-synced slide pointer cue shown as a live reminder badge in the Speaker Notes header.
  activePointerCue?: SlidePointerCue | null;
  // Unlocks the physical Next Slide clicker button once the current slide's speaker notes are fully typed.
  canAdvanceSlide?: boolean;
  // Optional extra classes so the host scene can override corner placement or z-index if needed.
  className?: string;
  // Bottom section content rendered by the hacking minigame agent; shows a standby panel when omitted.
  hackPanel?: ReactNode;
  // Prevents switching focus to the breach bay before the player starts typing their keynote.
  isHackLocked?: boolean;
  // Disables typing and Tab focus toggling when the run has ended (game over or victory).
  isInputDisabled?: boolean;
  // True while the player's laser dot is currently hovering on the active slide target.
  isLaserHoveringTarget?: boolean;
  // Called whenever the player switches focus via Tab or by clicking either section of the takt screen.
  onFocusChange: (nextFocus: ActiveFocus) => void;
  // Triggered exclusively when the player clicks the tactile Next Slide button on the takt clicker.
  onNextSlide?: () => void;
  // Forwarded from SpeakerNotes when the current speech script reaches 100% completion.
  onSpeechComplete?: () => void;
  // Forwarded from SpeakerNotes on every accurate keystroke with the updated typed length.
  onSpeechCorrectKey?: (nextTypedLength: number) => void;
  // Forwarded from SpeakerNotes on every mistyped character so the host can raise suspicion.
  onSpeechMistake?: (nextTypedLength: number) => void;
  // Forwarded from SpeakerNotes with 0-to-1 progress on every keystroke.
  onSpeechProgress?: (progress: number) => void;
  // Current speech boundary used to flash a calm BREATHER pill right inside the teleprompter header.
  pauseZone?: PauseZone;
  // Whether activePointerCue currently requires holding the laser on target ("hold") or moving it off ("release").
  pointerCueMode?: PointerCueMode;
  // Speech-synced hover areas highlighted directly inside SpeakerNotes so players see where each laser cue begins and ends.
  pointerCues?: SlidePointerCue[];
  // Resolution statuses for pointerCues so completed and missed speech areas update visually.
  pointerCueStatuses?: Record<string, PointerCueStatus>;
  // Incrementing key forces SpeakerNotes to reset cleanly on replay even when speechText is unchanged.
  speechResetKey?: number;
  // Current presentation notes script shown in the 2-line Monkeytype viewport.
  speechText: string;
}

// Non-draggable takt handheld overlay pinned on top of the game camera view with top speaker notes and bottom hack bay.
export function TaktWindow({
  activeFocus,
  activePointerCue = null,
  canAdvanceSlide = false,
  className = "",
  hackPanel,
  isHackLocked = false,
  isInputDisabled = false,
  isLaserHoveringTarget = false,
  onFocusChange,
  onNextSlide,
  onSpeechComplete,
  onSpeechCorrectKey,
  onSpeechMistake,
  onSpeechProgress,
  pauseZone = "idle",
  pointerCueMode = "hold",
  pointerCues = [],
  pointerCueStatuses = {},
  speechResetKey = 0,
  speechText,
}: TaktWindowProps) {
  // Mirrors speech progress locally so the compact takt header badge always reflects live completion.
  const [speechPercent, setSpeechPercent] = useState(0);

  // Reset the displayed percentage whenever a new speech script or replay run is loaded.
  useEffect(() => {
    setSpeechPercent(0);
  }, [speechResetKey, speechText]);

  // Bind Tab and Escape globally so the player can snap keyboard focus between speaker notes and hacking without lifting their hands.
  useEffect(() => {
    if (isInputDisabled) {
      return;
    }

    // Toggles focus between speech and hack on Tab press (once hacking unlocks), and snaps back to speech on Escape.
    function handleFocusSwitchKey(keyboardEvent: KeyboardEvent) {
      if (keyboardEvent.key === "Tab") {
        // Keep Tab inside the game instead of jumping focus to browser chrome.
        keyboardEvent.preventDefault();
        if (isHackLocked) {
          return;
        }
        onFocusChange(activeFocus === "speech" ? "hack" : "speech");
        return;
      }

      if (keyboardEvent.key === "Escape" && activeFocus === "hack") {
        keyboardEvent.preventDefault();
        onFocusChange("speech");
      }
    }

    window.addEventListener("keydown", handleFocusSwitchKey);
    // Clean up listener on unmount or focus change so stale closures never fire.
    return () => window.removeEventListener("keydown", handleFocusSwitchKey);
  }, [activeFocus, isHackLocked, isInputDisabled, onFocusChange]);

  // Updates the local percentage pill and forwards the raw 0-to-1 progress up to the host game.
  function handleSpeechProgress(progress: number) {
    setSpeechPercent(Math.round(progress * 100));
    onSpeechProgress?.(progress);
  }

  // Convenience booleans keep active-focus styling and indicators readable below.
  const isSpeechFocused = activeFocus === "speech";
  const isHackFocused = activeFocus === "hack";
  // Highlights the teleprompter badge whenever the player lands on a natural sentence break.
  const isSafeBreather = pauseZone === "sentence-break";
  // Enables the hardware clicker button only after the active slide's notes finish and while the run is live.
  const isNextSlideEnabled = canAdvanceSlide && !isInputDisabled;

  return (
    // Fixed non-draggable wrapper pinned to the bottom-right corner; keeping the outer shell transparent lets the side button layer behind the opaque takt bezel.
    <motion.aside
      animate={{ opacity: 1, y: 0 }}
      aria-label="takt covert clicker display"
      className={`fixed right-5 bottom-5 z-50 w-[440px] max-w-[calc(100vw-2.5rem)] select-none ${className}`}
      initial={{ opacity: 0, y: 16 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
    >
      {/* Side hardware cluster layered at z-0 behind the z-10 takt casing so pressing the button depresses smoothly into the frame. */}
      <div className="absolute top-4 right-full z-0 flex items-center">
        {/* Callout prompt appears only once the active slide's notes finish typing, pointing straight at the side button. */}
        <AnimatePresence>
          {isNextSlideEnabled && (
            <motion.div
              animate={{ opacity: 1, x: [0, 4, 0] }}
              className="pointer-events-none mr-2.5 flex items-center gap-1.5 whitespace-nowrap rounded-lg border-2 border-emerald-300 bg-zinc-950 px-2.5 py-1.5 font-mono text-[11px] font-bold tracking-wider text-emerald-200 uppercase shadow-[4px_4px_0px_rgba(0,0,0,0.9)]"
              exit={{ opacity: 0, x: 8 }}
              initial={{ opacity: 0, x: 10 }}
              transition={{
                opacity: { duration: 0.16, ease: "easeOut" },
                x: { duration: 0.9, ease: "easeInOut", repeat: Infinity },
              }}
            >
              <span>Click for Next Slide</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Always-visible physical side button tucked 8px (-mr-2) behind the bezel; pr-2 keeps grip ridges centered on the exposed nub while active:translate-x-1.5 slides it cleanly into the casing. */}
        <button
          aria-label="Next slide"
          className={`relative -mr-2 flex h-12 w-6 flex-col items-center justify-center gap-1 rounded-l-lg border-2 border-r-0 pr-2 shadow-[-3px_4px_0px_rgba(0,0,0,0.9)] transition-all ${
            isNextSlideEnabled
              ? "cursor-pointer border-emerald-200 bg-emerald-400 hover:bg-emerald-300 active:translate-x-1.5"
              : "cursor-not-allowed border-zinc-700 bg-zinc-800"
          }`}
          disabled={!isNextSlideEnabled}
          onClick={(clickEvent) => {
            // Keep click handling isolated and drop DOM focus right away so Enter or Space can never fire the physical side button.
            clickEvent.stopPropagation();
            clickEvent.currentTarget.blur();
            // Snap keyboard focus back to speaker notes so the player can immediately start typing the incoming slide.
            onFocusChange("speech");
            onNextSlide?.();
          }}
          tabIndex={-1}
          type="button"
        >
          {/* Three machined grip ridges give the protruding side button a tactile hardware silhouette in both locked and armed states. */}
          <span
            className={`h-[2px] w-2 rounded-full ${
              isNextSlideEnabled ? "bg-zinc-950/60" : "bg-zinc-600"
            }`}
          />
          <span
            className={`h-[2px] w-2 rounded-full ${
              isNextSlideEnabled ? "bg-zinc-950/60" : "bg-zinc-600"
            }`}
          />
          <span
            className={`h-[2px] w-2 rounded-full ${
              isNextSlideEnabled ? "bg-zinc-950/60" : "bg-zinc-600"
            }`}
          />
        </button>
      </div>

      {/* Opaque hardware casing layered at z-10 in front of the side button so the button seats behind the outer bezel edge. */}
      <div className="relative z-10 rounded-2xl border-2 border-zinc-700 bg-zinc-950 text-zinc-100 shadow-[6px_6px_0px_rgba(0,0,0,0.85)]">
      {/* Top hardware bezel strip styled like a tactical spy presentation clicker. */}
      <header className="flex items-center justify-between border-b border-zinc-800 bg-zinc-900/90 px-3.5 py-2 rounded-t-[14px]">
        {/* Device brand badge and live transmitter indicator dot. */}
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]" />
          <Radio className="h-3.5 w-3.5 text-amber-400" />
          <span className="font-mono text-xs font-bold tracking-[0.2em] text-zinc-200 uppercase">
            takt
          </span>
          <span className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-[10px] tracking-wider text-zinc-400">
            MK-IV
          </span>
        </div>

        {/* Clickable hotkey pill showing which panel currently owns keyboard focus. */}
        <div className="flex items-center gap-2">
          <Wifi className="h-3.5 w-3.5 text-cyan-400" />
          <button
            className={`flex items-center gap-1.5 rounded border border-zinc-700 bg-zinc-950 px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-zinc-300 transition-colors ${
              isHackLocked
                ? "cursor-not-allowed opacity-50"
                : "cursor-pointer hover:border-zinc-500"
            }`}
            disabled={isHackLocked}
            onClick={() => onFocusChange(isSpeechFocused ? "hack" : "speech")}
            type="button"
          >
            <span className="rounded bg-zinc-800 px-1 text-[9px] text-amber-300">
              TAB
            </span>
            <span>{isSpeechFocused ? "SPEECH" : "HACK"}</span>
          </button>
        </div>
      </header>

      {/* Top screen section: 2-line Monkeytype presentation notes; clicking here routes keyboard input to speech. */}
      <section
        className={`relative cursor-text border-b-2 border-zinc-800 px-3.5 py-3 transition-colors ${
          isSpeechFocused
            ? "bg-zinc-950 ring-1 ring-inset ring-amber-400/50"
            : "bg-zinc-950/80 opacity-65 hover:opacity-85"
        }`}
        onClick={() => onFocusChange("speech")}
      >
        {/* Compact section telemetry row showing speaker-notes focus state and typing completion percentage. */}
        <div className="mb-2 flex items-center justify-between font-mono text-[10px] tracking-widest uppercase">
          <div className="flex items-center gap-1.5">
            <Mic
              className={`h-3 w-3 ${isSpeechFocused ? "text-amber-400" : "text-zinc-500"}`}
            />
            <span
              className={
                isSpeechFocused
                  ? "font-bold text-amber-300"
                  : "text-zinc-500"
              }
            >
              Speaker Notes
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Live cue badge right beside the teleprompter tracking hold, locked, and stop-hovering states. */}
            {activePointerCue && (
              <span
                className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[9px] font-bold ${
                  pointerCueMode === "release"
                    ? "animate-pulse border-amber-400/80 bg-amber-500/20 text-amber-200"
                    : isLaserHoveringTarget
                      ? "border-emerald-400/75 bg-emerald-500/20 text-emerald-200"
                      : "animate-pulse border-rose-400/75 bg-rose-500/20 text-rose-200"
                }`}
              >
                {pointerCueMode === "release" ? (
                  <>
                    <MoveUpRight className="h-2.5 w-2.5" />
                    <span>Stop Hover</span>
                  </>
                ) : isLaserHoveringTarget ? (
                  <>
                    <Crosshair className="h-2.5 w-2.5" />
                    <span>Laser Locked</span>
                  </>
                ) : (
                  <>
                    <Crosshair className="h-2.5 w-2.5" />
                    <span>Hold Laser</span>
                  </>
                )}
              </span>
            )}
            {/* Instant visual cue right beside the notes when the player can safely pause between sentences. */}
            {isSafeBreather && (
              <span className="rounded border border-cyan-400/60 bg-cyan-400/15 px-1.5 py-0.5 text-[9px] font-bold text-cyan-200">
                SAFE PAUSE
              </span>
            )}
            <span className="text-zinc-400">{speechPercent}%</span>
            <span
              className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${
                isSpeechFocused
                  ? "bg-amber-400/15 text-amber-300"
                  : "bg-zinc-800 text-zinc-500"
              }`}
            >
              {isSpeechFocused ? "LIVE" : "PAUSED"}
            </span>
          </div>
        </div>

        {/* Keying SpeakerNotes by run and script resets typed state cleanly on replay or when loading a new slide script. */}
        <SpeakerNotes
          isFocused={isSpeechFocused && !isInputDisabled}
          isLaserLocked={
            activePointerCue !== null &&
            pointerCueMode === "hold" &&
            isLaserHoveringTarget
          }
          key={`${speechResetKey}-${speechText}`}
          onComplete={onSpeechComplete}
          onCorrectKey={onSpeechCorrectKey}
          onMistake={onSpeechMistake}
          onProgress={handleSpeechProgress}
          pointerCues={pointerCues}
          pointerCueStatuses={pointerCueStatuses}
          speechText={speechText}
        />
      </section>

      {/* Bottom screen section: covert hacking minigame bay; clicking routes focus to hack only once unlocked. */}
      <section
        className={`relative min-h-[210px] rounded-b-[14px] bg-[radial-gradient(rgba(34,211,238,0.1)_1px,transparent_1px)] bg-[length:14px_14px] px-3.5 py-3 transition-colors ${
          isHackFocused
            ? "bg-zinc-950 ring-1 ring-inset ring-cyan-400/60"
            : "bg-zinc-950/90"
        }`}
        onClick={() => {
          if (!isHackLocked) {
            onFocusChange("hack");
          }
        }}
      >
        {/* Compact section telemetry row announcing covert breach focus state. */}
        <div className="mb-2.5 flex items-center justify-between font-mono text-[10px] tracking-widest uppercase">
          <div className="flex items-center gap-1.5">
            <Terminal
              className={`h-3 w-3 ${isHackFocused ? "text-cyan-400" : "text-zinc-500"}`}
            />
            <span
              className={
                isHackFocused ? "font-bold text-cyan-300" : "text-zinc-500"
              }
            >
              Breach Module
            </span>
          </div>

          <span
            className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${
              isHackLocked
                ? "bg-zinc-800 text-amber-400/80"
                : isHackFocused
                  ? "bg-cyan-400/15 text-cyan-300"
                  : "bg-zinc-800 text-zinc-500"
            }`}
          >
            {isHackLocked ? "LOCKED" : isHackFocused ? "ARMED" : "STANDBY"}
          </span>
        </div>

        {/* Render the injected hacking minigame when provided, or a clean properly punctuated placeholder bay during standalone preview. */}
        {hackPanel ?? (
          <div className="flex h-[165px] flex-col items-center justify-center rounded-lg border border-dashed border-zinc-800 bg-zinc-900/40 font-mono text-xs text-zinc-500">
            <span className="tracking-widest text-cyan-400/70 uppercase">
              Hack Bay Ready
            </span>
            <span className="mt-1 text-[11px] text-zinc-500">
              Awaiting minigame mount.
            </span>
          </div>
        )}
      </section>
      </div>
    </motion.aside>
  );
}
