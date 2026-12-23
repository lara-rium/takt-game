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
