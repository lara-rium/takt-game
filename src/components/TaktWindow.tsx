// Crisp tactical icons from lucide-react give the takt bezel its Operation: Tango spy-hardware identity.
import { Mic, Radio, Terminal, Wifi } from "lucide-react";
// Motion drives the subtle focus ring transitions and hardware mount animation.
import { motion } from "motion/react";
// React hooks and types support the hack panel slot, progress display, and Tab focus switching.
import { type ReactNode, useEffect, useState } from "react";
// Shared types keep keyboard focus routing and safe pause indicators aligned with the rest of the game engine.
import type { ActiveFocus, PauseZone } from "../types";
// Embed the 2-line Monkeytype teleprompter in the top section of the takt screen.
import { SpeakerNotes } from "./SpeakerNotes";

// Props contract for hooking the floating non-draggable takt overlay onto any game viewport.
export interface TaktWindowProps {
  // Controls whether keyboard input currently routes to speaker notes ("speech") or the bottom hack slot ("hack").
  activeFocus: ActiveFocus;
  // Optional extra classes so the host scene can override corner placement or z-index if needed.
  className?: string;
  // Bottom section content rendered by the hacking minigame agent; shows a standby panel when omitted.
  hackPanel?: ReactNode;
  // Prevents switching focus to the breach bay before the player starts typing their keynote.
  isHackLocked?: boolean;
  // Disables typing and Tab focus toggling when the run has ended (game over or victory).
  isInputDisabled?: boolean;
  // Called whenever the player switches focus via Tab or by clicking either section of the takt screen.
  onFocusChange: (nextFocus: ActiveFocus) => void;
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
  // Incrementing key forces SpeakerNotes to reset cleanly on replay even when speechText is unchanged.
  speechResetKey?: number;
  // Current presentation notes script shown in the 2-line Monkeytype viewport.
  speechText: string;
}

// Non-draggable takt handheld overlay pinned on top of the game camera view with top speaker notes and bottom hack bay.
export function TaktWindow({
  activeFocus,
  className = "",
  hackPanel,
  isHackLocked = false,
  isInputDisabled = false,
  onFocusChange,
  onSpeechComplete,
  onSpeechCorrectKey,
  onSpeechMistake,
  onSpeechProgress,
  pauseZone = "idle",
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

  return (
    // Fixed non-draggable overlay pinned to the bottom-right corner alongside the bottom-left audience meter.
    <motion.aside
      animate={{ opacity: 1, y: 0 }}
      aria-label="takt covert clicker display"
      className={`fixed right-5 bottom-5 z-50 w-[440px] max-w-[calc(100vw-2.5rem)] select-none rounded-2xl border-2 border-zinc-700 bg-zinc-950 text-zinc-100 shadow-[6px_6px_0px_rgba(0,0,0,0.85)] ${className}`}
      initial={{ opacity: 0, y: 16 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
    >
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
          key={`${speechResetKey}-${speechText}`}
          onComplete={onSpeechComplete}
          onCorrectKey={onSpeechCorrectKey}
          onMistake={onSpeechMistake}
          onProgress={handleSpeechProgress}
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
    </motion.aside>
  );
}
