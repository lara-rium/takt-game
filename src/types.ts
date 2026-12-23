// Which side of the takt device currently captures keyboard input.
export type ActiveFocus = "hack" | "speech";

// Live crowd vibe driving audience visuals and suspicion pressure.
export type AudienceMood = "bored" | "engaged" | "suspicious";

// Top-level state machine phases for a game run.
export type GamePhase = "lost" | "playing" | "title" | "won";

// Input methods a hacking minigame requires so focus routing knows when to intercept keys.
export type MinigameInputMode = "hybrid" | "keyboard" | "mouse";

// Where the typing cursor sits inside the script so pause strictness and breather UI react to natural speech boundaries.
export type PauseZone =
  | "clause-break"
  | "idle"
  | "mid-word"
  | "sentence-break"
  | "word-break";

// Active interaction phase for a slide laser target: hold while typing the speech area, then stop hovering once the area ends.
export type PointerCueMode = "hold" | "release";

// Resolution state of a speech-synced laser pointer cue once the player either hits or types past its window.
export type PointerCueStatus = "completed" | "missed";

// Shared props contract implemented by every hacking minigame in src/minigames/.
export interface MinigameProps {
  // True when keyboard focus is routed to the hack panel instead of speaker notes.
  isFocused: boolean;
  // Triggered on a hack mistake so the host can add suspicion and fire glitch feedback.
  onFail: () => void;
  // Reports fractional completion (0 to 1) so the host can update progress UI.
  onProgress: (progress: number) => void;
  // Triggered when the minigame finishes so the host advances to the next hack stage.
  onSuccess: () => void;
}

// Speech-synced laser pointer prompt targeting a spot on the presentation slide; another agent can swap in real speech offsets and slide targets later.
export interface SlidePointerCue {
  // Character index in speechText where the cue window closes; typing past this index without completing the cue spikes suspicion.
  endCharIndex: number;
  // Stable unique identifier used to track resolved cues and key animated target elements.
  id: string;
  // Placeholder text rendered on the slide target; another agent will replace or bind this to real slide content.
  label: string;
  // Character index in speechText where this laser pointer cue appears on the slide.
  startCharIndex: number;
  // Horizontal target center as a 0-to-100 percentage of slide width so alignment scales across viewport sizes.
  xPercent: number;
  // Vertical target center as a 0-to-100 percentage of slide height so alignment scales across viewport sizes.
  yPercent: number;
}
