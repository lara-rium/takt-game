// Crisp tactical icons from lucide-react give the takt bezel its Operation: Tango spy-hardware identity.
import {
  ArrowRight,
  Crosshair,
  Mic,
  MoveUpRight,
  Radio,
  Terminal,
} from "lucide-react";
// Motion drives the spring-loaded focus rocker switch, hardware mount, and pop-out side clicker prompt.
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
// Embed the 2-line Monkeytype teleprompter in the top recessed OLED screen of takt.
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
  // Current speech boundary used to flash a calm SAFE PAUSE indicator right inside the teleprompter bezel.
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

// Tiny machined metal screw head bolted into each corner of the takt handheld casing.
function CornerScrew({ className }: { className: string }) {
  return (
    <span
      aria-hidden="true"
      className={`hw-screw pointer-events-none absolute z-30 flex h-2.5 w-2.5 items-center justify-center rounded-full border border-black/75 ${className}`}
    >
      {/* Slotted screwdriver groove etched diagonally across the metal screw head. */}
      <span className="h-[1.5px] w-1.5 -rotate-45 rounded-full bg-black/75" />
    </span>
  );
}

// Non-draggable skeuomorphic takt handheld remote pinned on top of the game camera view with recessed OLED notes and tactical breach screen.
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
  // Mirrors speech progress locally so the compact takt header readout always reflects live completion.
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

  // Updates the local percentage readout and forwards the raw 0-to-1 progress up to the host game.
  function handleSpeechProgress(progress: number) {
    setSpeechPercent(Math.round(progress * 100));
    onSpeechProgress?.(progress);
  }

  // Convenience booleans keep active-focus lighting and hardware indicators readable below.
  const isSpeechFocused = activeFocus === "speech";
  const isHackFocused = activeFocus === "hack";
  // Highlights the teleprompter indicator whenever the player lands on a natural sentence break.
  const isSafeBreather = pauseZone === "sentence-break";
  // Enables the physical side clicker paddle only after the active slide's notes finish and while the run is live.
  const isNextSlideEnabled = canAdvanceSlide && !isInputDisabled;

  return (
    // Fixed non-draggable handheld unit docked to the bottom-right corner; outer shell stays transparent so hardware protrusions extend cleanly.
    <motion.aside
      animate={{ opacity: 1, y: 0 }}
      aria-label="takt gizli kumanda ekranı"
      className={`fixed right-5 bottom-5 z-50 w-[446px] max-w-[calc(100vw-2.5rem)] select-none ${className}`}
      initial={{ opacity: 0, y: 18 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
    >
      {/* Top hardware crown protruding above the chassis: optical ruby laser emitter turret on the left, stubby covert RF antenna on the right. */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative z-0 flex items-end justify-between px-7"
      >
        {/* Machined optical laser aperture housing a glowing ruby glass emitter lens that brightens while locked on a slide target. */}
        <div className="flex items-center gap-2 rounded-t-lg border-2 border-b-0 border-[#0b0e14] bg-gradient-to-b from-[#4c5568] to-[#232833] px-3 py-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]">
          <span
            className={`h-2.5 w-2.5 rounded-full border border-black/80 transition-all duration-150 ${
              isLaserHoveringTarget
                ? "bg-rose-400 shadow-[0_0_10px_2px_rgba(251,113,133,0.95)]"
                : "bg-rose-600/80 shadow-[0_0_5px_rgba(225,29,72,0.7)]"
            }`}
          />
          <span className="font-hardware text-[9px] font-bold tracking-[0.2em] text-zinc-300 uppercase">
            Laser TX
          </span>
        </div>

        {/* Stubby molded rubber covert RF antenna nub with a live cyan telemetry tip diode. */}
        <div className="flex items-end gap-1.5">
          <div className="flex flex-col items-center">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-300 shadow-[0_0_8px_rgba(34,211,238,0.95)]" />
            <div className="h-3.5 w-3 rounded-t-sm border-2 border-b-0 border-[#0b0e14] bg-gradient-to-r from-[#1d222c] via-[#3c4352] to-[#1a1e27]" />
          </div>
          <div className="h-2 w-8 rounded-t-md border-2 border-b-0 border-[#0b0e14] bg-gradient-to-b from-[#454d5e] to-[#252a35]" />
        </div>
      </div>

      {/* Left-edge physical thumb clicker assembly layered behind the z-10 chassis so clicking depresses the paddle into the housing. */}
      <div className="absolute top-12 right-full z-0 flex items-center">
        {/* Comic arcade callout tag appears only once the active slide's notes finish typing, pointing straight at the sculpted clicker paddle. */}
        <AnimatePresence>
          {isNextSlideEnabled && (
            <motion.div
              animate={{ opacity: 1, x: [0, 5, 0] }}
              className="pointer-events-none mr-2.5 flex items-center gap-1.5 whitespace-nowrap rounded-xl border-[2.5px] border-[#0b0e14] bg-gradient-to-b from-emerald-300 to-emerald-500 px-3 py-1.5 font-display text-xs font-bold tracking-wide text-[#0b1318] uppercase shadow-[0_4px_0_#0b0e14,0_8px_14px_rgba(0,0,0,0.5)]"
              exit={{ opacity: 0, x: 8 }}
              initial={{ opacity: 0, x: 10 }}
              transition={{
                opacity: { duration: 0.16, ease: "easeOut" },
                x: { duration: 0.85, ease: "easeInOut", repeat: Infinity },
              }}
            >
              <span>Sonraki Slayt İçin Tıkla</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0 stroke-[3]" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Sculpted physical thumb-paddle switch tucked behind the casing rim with knurled grip ribs and glowing armed status rim. */}
        <button
          aria-label="Sonraki slayt"
          className={`relative -mr-2.5 flex h-16 w-7 flex-col items-center justify-center gap-1.5 rounded-l-xl border-[2.5px] border-r-0 border-[#0b0e14] pr-2.5 transition-all ${
            isNextSlideEnabled
              ? "cursor-pointer bg-gradient-to-b from-emerald-300 via-emerald-400 to-emerald-600 shadow-[-4px_5px_0_#0b0e14,inset_0_2px_0_rgba(255,255,255,0.55),0_0_18px_rgba(52,211,153,0.65)] hover:brightness-110 active:translate-x-2"
              : "cursor-not-allowed bg-gradient-to-b from-[#454d5e] via-[#2c3240] to-[#1e232e] shadow-[-3px_4px_0_#0b0e14,inset_0_1px_0_rgba(255,255,255,0.18)]"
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
          {/* Four machined rubberized grip grooves give the thumb clicker a real hardware silhouette. */}
          {[0, 1, 2, 3].map((ridgeIndex) => (
            <span
              className={`h-[2px] w-2.5 rounded-full ${
                isNextSlideEnabled
                  ? "bg-emerald-950/65 shadow-[0_1px_0_rgba(255,255,255,0.4)]"
                  : "bg-black/65 shadow-[0_1px_0_rgba(255,255,255,0.12)]"
              }`}
              key={ridgeIndex}
            />
          ))}
        </button>
      </div>

      {/* Main molded gunmetal handheld chassis layered at z-10 in front of the top crown and side clicker paddle. */}
      <div className="hw-chassis relative z-10 rounded-[26px] border-[3px] border-[#0b0e14] p-3 text-zinc-100">
        {/* Four machined corner screws visually bolt the front faceplate onto the covert clicker body. */}
        <CornerScrew className="top-2 left-2" />
        <CornerScrew className="top-2 right-2" />
        <CornerScrew className="bottom-2 left-2" />
        <CornerScrew className="right-2 bottom-2" />

        {/* Left and right knurled rubber side-grip bumpers molded along the flanks of the casing. */}
        <div
          aria-hidden="true"
          className="hw-grip-ribs pointer-events-none absolute top-14 bottom-14 left-0.5 w-1.5 rounded-r-full opacity-80"
        />
        <div
          aria-hidden="true"
          className="hw-grip-ribs pointer-events-none absolute top-14 right-0.5 bottom-14 w-1.5 rounded-l-full opacity-80"
        />

        {/* Top molded faceplate strip pairing the engraved takt nameplate with a physical sliding focus rocker switch. */}
        <header className="mb-2.5 flex items-center justify-between gap-2 px-2 pt-0.5">
          {/* Engraved anodized brand plaque with live glass power LED dome. */}
          <div className="flex items-center gap-2">
            {/* Recessed glossy emerald power diode with specular pinpoint highlight. */}
            <span className="relative flex h-3 w-3 items-center justify-center rounded-full border border-black/80 bg-emerald-950 shadow-[inset_0_1px_2px_rgba(0,0,0,0.9)]">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.95)]" />
              <span className="absolute top-[2px] left-[3px] h-[2px] w-[2px] rounded-full bg-white/90" />
            </span>

            <div className="flex items-center gap-1.5 rounded-md border border-black/70 bg-black/35 px-2 py-0.5 shadow-[inset_0_1px_3px_rgba(0,0,0,0.8),0_1px_0_rgba(255,255,255,0.12)]">
              <Radio className="h-3.5 w-3.5 text-amber-400" />
              <span className="font-hardware text-sm font-bold tracking-[0.22em] text-zinc-100">
                takt
              </span>
              <span className="rounded-xs border border-amber-400/35 bg-amber-400/15 px-1 py-0 text-[9px] font-bold tracking-wider text-amber-300">
                MK-IV
              </span>
            </div>
          </div>

          {/* Physical tactile sliding focus switch with embossed TAB keycap that flips keyboard routing between SPEECH and HACK. */}
          <div className="flex items-center gap-2">
            <span className="hw-keycap rounded border border-black/80 px-1.5 py-0.5 font-hardware text-[9px] font-bold tracking-wider text-amber-300 uppercase">
              Tab
            </span>

            {/* Widened slightly from 124px to 144px so Turkish labels "Konuşma" and "Sızma" fit comfortably inside each shuttle half. */}
            <button
              aria-label={`Klavye odağını değiştir, şu an ${isSpeechFocused ? "Konuşma" : "Sızma"}`}
              className={`relative flex h-7 w-[144px] items-center rounded-lg border-2 border-[#0b0e14] bg-[#10141c] p-0.5 font-hardware text-[10px] font-bold tracking-wider uppercase shadow-[inset_0_2px_5px_rgba(0,0,0,0.95),0_1px_0_rgba(255,255,255,0.15)] transition-opacity ${
                isHackLocked ? "cursor-not-allowed opacity-50" : "cursor-pointer"
              }`}
              disabled={isHackLocked}
              onClick={() => onFocusChange(isSpeechFocused ? "hack" : "speech")}
              type="button"
            >
              {/* Spring-loaded sliding metal thumb shuttle that glides smoothly to the active side. */}
              <motion.span
                animate={{ x: isSpeechFocused ? 0 : 68 }}
                className={`absolute top-0.5 left-0.5 h-5 w-[68px] rounded-[5px] border border-black/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_2px_4px_rgba(0,0,0,0.8)] ${
                  isSpeechFocused
                    ? "bg-gradient-to-b from-amber-300 to-amber-500"
                    : "bg-gradient-to-b from-cyan-300 to-cyan-500"
                }`}
                transition={{ damping: 28, stiffness: 460, type: "spring" }}
              />
              <span
                className={`relative z-10 flex-1 text-center transition-colors ${
                  isSpeechFocused ? "text-[#0b0e14]" : "text-zinc-500"
                }`}
              >
                Konuşma
              </span>
              <span
                className={`relative z-10 flex-1 text-center transition-colors ${
                  isHackFocused ? "text-[#0b0e14]" : "text-zinc-500"
                }`}
              >
                Sızma
              </span>
            </button>
          </div>
        </header>

        {/* Upper bezel module: recessed OLED teleprompter glass screen; clicking anywhere here routes keyboard input to speech. */}
        <section
          className={`relative cursor-text rounded-2xl border-2 p-2.5 transition-all ${
            isSpeechFocused
              ? "border-amber-400/75 bg-[#191e28] shadow-[inset_0_1px_0_rgba(251,191,36,0.25),0_0_16px_rgba(251,191,36,0.16)]"
              : "border-[#0b0e14] bg-[#161a23]/90 opacity-80 hover:opacity-95"
          }`}
          onClick={() => onFocusChange("speech")}
        >
          {/* Molded bezel telemetry bar mounted right above the teleprompter glass cavity. */}
          <div className="mb-1.5 flex items-center justify-between font-hardware text-[10px] font-bold tracking-widest uppercase">
            <div className="flex items-center gap-1.5">
              {/* Physical amber channel LED confirming speech capture is live. */}
              <span
                className={`h-2 w-2 rounded-full border border-black/80 ${
                  isSpeechFocused
                    ? "bg-amber-400 shadow-[0_0_7px_rgba(251,191,36,0.95)]"
                    : "bg-zinc-700"
                }`}
              />
              <Mic
                className={`h-3 w-3 ${isSpeechFocused ? "text-amber-300" : "text-zinc-500"}`}
              />
              <span
                className={
                  isSpeechFocused ? "text-amber-200" : "text-zinc-400"
                }
              >
                Prompter
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              {/* Live laser cue diode tag tracking hold, locked, and stop-hovering states. */}
              {activePointerCue && (
                <span
                  className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[9px] font-bold ${
                    pointerCueMode === "release"
                      ? "animate-pulse border-amber-300 bg-amber-400/25 text-amber-200"
                      : isLaserHoveringTarget
                        ? "border-emerald-400 bg-emerald-500/25 text-emerald-200"
                        : "animate-pulse border-rose-400 bg-rose-500/25 text-rose-200"
                  }`}
                >
                  {pointerCueMode === "release" ? (
                    <>
                      <MoveUpRight className="h-2.5 w-2.5" />
                      <span>Lazeri Çek</span>
                    </>
                  ) : isLaserHoveringTarget ? (
                    <>
                      <Crosshair className="h-2.5 w-2.5" />
                      <span>Lazer Kilitli</span>
                    </>
                  ) : (
                    <>
                      <Crosshair className="h-2.5 w-2.5" />
                      <span>Lazeri Tut</span>
                    </>
                  )}
                </span>
              )}
              {/* Glowing cyan breather lamp whenever the player lands on a natural sentence period. */}
              {isSafeBreather && (
                <span className="rounded-md border border-cyan-300/80 bg-cyan-400/20 px-1.5 py-0.5 text-[9px] font-bold text-cyan-200 shadow-[0_0_8px_rgba(34,211,238,0.35)]">
                  Güvenli Mola
                </span>
              )}
              <span className="rounded border border-black/70 bg-black/50 px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-amber-200/90">
                {speechPercent}%
              </span>
            </div>
          </div>

          {/* Recessed dark glass OLED display housing SpeakerNotes with inner bezel depth and specular glare. */}
          <div className="hw-screen relative overflow-hidden rounded-xl px-3 py-2">
            {/* Curved acrylic specular reflection overlay; pointer-events-none keeps clicks passing cleanly to the section. */}
            <div
              aria-hidden="true"
              className="hw-glass-glare pointer-events-none absolute inset-0 z-10"
            />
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
          </div>
        </section>

        {/* Molded gunmetal hardware bridge visually separating the dual screens with engraved covert-bus markings. */}
        <div
          aria-hidden="true"
          className="my-2 flex items-center justify-between px-2"
        >
          <span className="h-[2px] flex-1 rounded-full bg-gradient-to-r from-transparent via-black/70 to-black/70 shadow-[0_1px_0_rgba(255,255,255,0.12)]" />
          <span className="px-2.5 font-hardware text-[8px] font-bold tracking-[0.26em] text-zinc-400/80 uppercase">
            Covert Uplink // Bus-443
          </span>
          <span className="h-[2px] flex-1 rounded-full bg-gradient-to-l from-transparent via-black/70 to-black/70 shadow-[0_1px_0_rgba(255,255,255,0.12)]" />
        </div>

        {/* Lower bezel module: deeply recessed tactical breach bay glass screen; clicking arms keyboard focus once unlocked. */}
        <section
          className={`relative rounded-2xl border-2 p-2.5 transition-all ${
            isHackFocused
              ? "border-cyan-400/80 bg-[#17202b] shadow-[inset_0_1px_0_rgba(34,211,238,0.28),0_0_18px_rgba(34,211,238,0.18)]"
              : "border-[#0b0e14] bg-[#161a23]/95"
          }`}
          onClick={() => {
            if (!isHackLocked) {
              onFocusChange("hack");
            }
          }}
        >
          {/* Molded bezel telemetry bar mounted right above the breach display glass. */}
          <div className="mb-1.5 flex items-center justify-between font-hardware text-[10px] font-bold tracking-widest uppercase">
            <div className="flex items-center gap-1.5">
              {/* Physical breach status diode: amber when locked, glowing cyan when armed, dim when standby. */}
              <span
                className={`h-2 w-2 rounded-full border border-black/80 ${
                  isHackLocked
                    ? "bg-amber-400/80 shadow-[0_0_6px_rgba(251,191,36,0.75)]"
                    : isHackFocused
                      ? "bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.95)]"
                      : "bg-emerald-500/60"
                }`}
              />
              <Terminal
                className={`h-3 w-3 ${isHackFocused ? "text-cyan-300" : "text-zinc-400"}`}
              />
              <span
                className={isHackFocused ? "text-cyan-200" : "text-zinc-400"}
              >
                Sızma Paneli
              </span>
            </div>

            <span
              className={`rounded border px-1.5 py-0.5 text-[9px] font-bold ${
                isHackLocked
                  ? "border-amber-400/40 bg-amber-400/15 text-amber-300"
                  : isHackFocused
                    ? "border-cyan-400/60 bg-cyan-400/20 text-cyan-200 shadow-[0_0_8px_rgba(34,211,238,0.3)]"
                    : "border-black/70 bg-black/45 text-zinc-400"
              }`}
            >
              {isHackLocked ? "Kilitli" : isHackFocused ? "Aktif" : "Beklemede"}
            </span>
          </div>

          {/* Recessed glossy tactical OLED/CRT bay framing whichever hacking minigame is active. */}
          <div className="hw-screen relative min-h-[196px] overflow-hidden rounded-xl bg-[radial-gradient(rgba(34,211,238,0.11)_1px,transparent_1px)] bg-[length:14px_14px] p-2.5">
            {/* Subtle top-left acrylic reflection sheen so the breach bay reads as glass-covered spy hardware. */}
            <div
              aria-hidden="true"
              className="hw-glass-glare pointer-events-none absolute inset-0 z-10"
            />

            {/* Keep interactive minigame content in the layer beneath pointer-events-none glare so every button/slider works normally. */}
            <div className="relative z-0">
              {hackPanel ?? (
                <div className="flex h-[174px] flex-col items-center justify-center rounded-lg border border-dashed border-cyan-500/30 bg-black/35 font-mono text-xs text-zinc-500">
                  <span className="tracking-widest text-cyan-400/75 uppercase">
                    Sızma Paneli Hazır
                  </span>
                  <span className="mt-1 text-[11px] text-zinc-500">
                    Mini oyun yüklenmesi bekleniyor.
                  </span>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Bottom tactile hardware chin with machined speaker-grille vents and engraved serial plate. */}
        <footer
          aria-hidden="true"
          className="mt-2.5 flex items-center justify-between px-3 pb-0.5"
        >
          {/* Six recessed acoustic speaker vents machined into the lower left bezel. */}
          <div className="flex items-center gap-1">
            {[0, 1, 2, 3, 4, 5].map((ventIndex) => (
              <span
                className="h-2 w-1 rounded-full bg-black/80 shadow-[inset_0_1px_1px_rgba(0,0,0,0.9),0_1px_0_rgba(255,255,255,0.14)]"
                key={ventIndex}
              />
            ))}
          </div>

          <span className="font-hardware text-[9px] font-bold tracking-[0.22em] text-zinc-500 uppercase">
            SN-0443 // Field Unit
          </span>

          {/* Three tiny embossed signal-strength LEDs balancing the bottom right corner. */}
          <div className="flex items-end gap-0.5">
            <span className="h-1.5 w-1 rounded-xs bg-emerald-400/80" />
            <span className="h-2 w-1 rounded-xs bg-emerald-400/80" />
            <span className="h-2.5 w-1 rounded-xs bg-cyan-300/85" />
          </div>
        </footer>
      </div>
    </motion.aside>
  );
}
