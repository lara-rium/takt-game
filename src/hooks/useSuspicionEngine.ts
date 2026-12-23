// React hooks manage the real-time animation loop, mutable timing refs, and reactive HUD snapshot for the audience meter.
import { useCallback, useEffect, useRef, useState } from "react";
// Shared types align audience mood, game phase, pointer cue phases, and speech pause zones with the rest of the game.
import type {
  AudienceMood,
  GamePhase,
  PauseZone,
  PointerCueMode,
} from "../types";

// Why suspicion last shifted so the meter can pick matching chaotic reactions and labels.
export type SuspicionTrigger =
  | "hack-fail"
  | "mistake"
  | "overload"
  | "pause"
  | "pointer-hold"
  | "pointer-release"
  | "steady";

// Read-only state exposed to the bottom audience meter and game shell.
export interface SuspicionSnapshot {
  // Derived crowd vibe mapped from current suspicion level.
  audienceMood: AudienceMood;
  // Normalized 0-to-1 chaos factor scaling shake amplitude and visual glitches when suspicion rises.
  chaosIntensity: number;
  // Active suspicion fill multiplier derived from completed breaches; scales all penalties and climb rates.
  difficultyMultiplier: number;
  // Fractional 0-to-1 remaining free pause time before suspicion begins climbing.
  graceRemaining: number;
  // True once the player presses their first key so suspicion stays frozen before a run starts.
  hasStarted: boolean;
  // True while a typo flash, pause climb, or overload countdown is actively pushing danger up.
  isRising: boolean;
  // Most recent cause of suspicion movement for HUD flavor text.
  lastTrigger: SuspicionTrigger;
  // Monotonic count of mistyped characters so the UI can roll a fresh random remark on consecutive typos; skipping this would leave back-to-back mistakes stuck on one line.
  mistakeCount: number;
  // Current speech boundary where the player's caret sits.
  pauseZone: PauseZone;
  // Current suspicion percentage clamped between 0 and 100.
  suspicion: number;
}

// Configuration passed into the suspicion engine hook from App.
export interface UseSuspicionEngineOptions {
  // Multiplier scaling every suspicion gain rate and spike; defaults to 1 when caller omits progressive difficulty.
  difficultyMultiplier?: number;
  // Freezes suspicion accumulation and game-over checks when true so minigames can be tested freely.
  isPaused?: boolean;
  // Fires once when suspicion stays pinned at 100% long enough to exhaust the slack buffer.
  onGameOver: () => void;
  // Current run phase; the loop only advances while phase is "playing".
  phase: GamePhase;
  // Full keynote script used to detect whether the cursor is mid-word or at a safe sentence break.
  speechText: string;
}

// Per-zone pause rules pairing a cadence-scaled grace window with a suspicion climb rate.
interface PauseZonePolicy {
  // Multiplier applied to the player's personal typing interval so pause forgiveness scales with their own WPM.
  cadenceMultiplier: number;
  // Hard minimum grace delay in milliseconds so fast typists are never punished for brief natural hesitations.
  minimumGraceMilliseconds: number;
  // Suspicion points added per second once the player pauses past the grace window.
  risePerSecond: number;
}

// Gentle 0.3x starting fill multiplier so 100% of players survive the opening breaches while warming up.
const STARTING_DIFFICULTY_MULTIPLIER = 0.3;
// Breach count where suspicion reaches the 1.0x baseline so nearly every player can clear 10 breaches.
const BASELINE_DIFFICULTY_BREACH = 10;
// Superlinear exponent (1.6) keeps breaches 0-10 gentle while ramping breaches 20-30+ into expert territory (~4.36x at breach 30).
const DIFFICULTY_CURVE_EXPONENT = 1.6;
// Default inter-keystroke pace (~37 WPM) used before the player establishes their personal rhythm.
const DEFAULT_CADENCE_MILLISECONDS = 320;
// Lower clamp prevents ultra-fast typists from getting an impossibly tiny pause window.
const MINIMUM_CADENCE_MILLISECONDS = 140;
// Upper clamp keeps extreme stalls from inflating the baseline cadence forever.
const MAXIMUM_CADENCE_MILLISECONDS = 650;
// Intervals longer than this are treated as deliberate pauses and excluded from personal speed calibration.
const CADENCE_SAMPLE_CEILING_MILLISECONDS = 1800;
// Suspicion reduced per accurate character; constant per character so slow and fast typists recover in the same number of letters.
const CORRECT_KEY_RELIEF = 2.4;
// Immediate suspicion spike added on every mistyped character.
const MISTAKE_PENALTY = 6.5;
// Suspicion reduced when the player cleanly holds the laser through a speech area and stops hovering afterward.
const POINTER_HIT_RELIEF = 8;
// Suspicion spike applied when the player types past a pointer cue without ever hovering on it.
const POINTER_MISS_PENALTY = 14;
// Continuous suspicion added per second when the player fails to hover during an active speech area or keeps hovering after it ends.
const POINTER_VIOLATION_RISE_PER_SECOND = 15;
// How long the chaotic typo spike stays visually active after a mistake.
const MISTAKE_CHAOS_WINDOW_MILLISECONDS = 550;
// Suspicion spike added whenever the player botches a covert hacking minigame step.
const HACK_FAIL_PENALTY = 8.5;
// How long a failed hack triggers the projector terminal glitch and audience whisper.
const HACK_FAIL_CHAOS_WINDOW_MILLISECONDS = 720;
// Hidden mercy window (1200ms, halved from 2400ms) at 100% suspicion before security ends the run; skipping this would trigger instant death on the first frame hitting 100%.
const OVERLOAD_BUFFER_MILLISECONDS = 1200;
// Extra buffer burn applied when the player makes a typo while already pinned at 100%.
const OVERLOAD_MISTAKE_BUMP = 0.22;
// Rate per second at which the overload slack buffer recovers once the player pulls suspicion back below 100%.
const OVERLOAD_RECOVERY_PER_SECOND = 0.85;

// Distinct pause policies reward stopping at sentence endings while punishing awkward mid-word freezes.
const PAUSE_ZONE_POLICIES: Record<
  Exclude<PauseZone, "idle">,
  PauseZonePolicy
> = {
  "clause-break": {
    cadenceMultiplier: 5.5,
    minimumGraceMilliseconds: 1700,
    risePerSecond: 10,
  },
  "mid-word": {
    cadenceMultiplier: 3,
    minimumGraceMilliseconds: 750,
    risePerSecond: 25,
  },
  "sentence-break": {
    cadenceMultiplier: 9.5,
    minimumGraceMilliseconds: 3600,
    risePerSecond: 5,
  },
  "word-break": {
    cadenceMultiplier: 4,
    minimumGraceMilliseconds: 1150,
    risePerSecond: 16,
  },
};

// Matches terminal punctuation that marks a natural keynote breather between sentences.
function isSentencePunctuation(character: string | undefined): boolean {
  return character === "." || character === "!" || character === "?";
}

// Matches mid-sentence punctuation that grants a brief natural beat.
function isClausePunctuation(character: string | undefined): boolean {
  return character === "," || character === ";";
}

// Classifies the current cursor position so both suspicion math and UI badges know whether pausing here is safe or awkward.
export function getPauseZone(
  speechText: string,
  typedLength: number,
  // True once the keynote has begun; lets start-of-slide index 0 act as a natural breather after slide flips instead of disabling pause tracking.
  hasStarted = true,
): PauseZone {
  // Before the first keystroke of a run, pause pressure stays inactive.
  if (!hasStarted) {
    return "idle";
  }

  // Sitting at the start of a fresh slide or lingering after finishing a slide's notes gives a sentence-break breather, then slowly builds suspicion if the player stalls instead of clicking Next Slide.
  if (typedLength <= 0 || typedLength >= speechText.length) {
    return "sentence-break";
  }

  // Inspect characters directly around the caret inside the target script rather than raw typos.
  const previousCharacter = speechText[typedLength - 1];
  const characterBeforePrevious = speechText[typedLength - 2];
  const nextCharacter = speechText[typedLength];

  // Stopping immediately after ., !, ? (or the space following it) is a safe between-sentence breather.
  if (
    isSentencePunctuation(previousCharacter) ||
    (previousCharacter === " " &&
      isSentencePunctuation(characterBeforePrevious))
  ) {
    return "sentence-break";
  }

  // Stopping right after a comma or semicolon gives a shorter clause breather.
  if (
    isClausePunctuation(previousCharacter) ||
    (previousCharacter === " " && isClausePunctuation(characterBeforePrevious))
  ) {
    return "clause-break";
  }

  // Stopping on either side of a space or right before punctuation means the player paused between words mid-sentence.
  if (
    previousCharacter === " " ||
    nextCharacter === " " ||
    isSentencePunctuation(nextCharacter) ||
    isClausePunctuation(nextCharacter)
  ) {
    return "word-break";
  }

  // Letters on both sides of the caret mean the speaker froze abruptly mid-word.
  return "mid-word";
}

// Computes the suspicion fill multiplier for the current breach count; omitting this would keep every breach stuck at flat 1x speed.
// Parameter breachesCompleted: zero-based number of completed minigames driving the escalating curve (0 -> 0.3x, 10 -> 1.0x, 30 -> ~4.36x).
export function getDifficultyMultiplier(breachesCompleted: number): number {
  return (
    STARTING_DIFFICULTY_MULTIPLIER +
    (1 - STARTING_DIFFICULTY_MULTIPLIER) *
      (breachesCompleted / BASELINE_DIFFICULTY_BREACH) **
        DIFFICULTY_CURVE_EXPONENT
  );
}

// Maps raw 0-to-100 suspicion into the three core crowd mood states.
function deriveAudienceMood(suspicion: number): AudienceMood {
  if (suspicion >= 60) {
    return "suspicious";
  }
  if (suspicion >= 28) {
    return "bored";
  }
  return "engaged";
}

// Drives typing-speed-agnostic suspicion, pause forgiveness, chaotic rising intensity, and 100% game-over slack.
export function useSuspicionEngine({
  difficultyMultiplier = 1,
  isPaused = false,
  onGameOver,
  phase,
  speechText,
}: UseSuspicionEngineOptions) {
  // Reactive snapshot consumed by AudienceMeter and screen effects; updated each frame while playing.
  const [snapshot, setSnapshot] = useState<SuspicionSnapshot>({
    audienceMood: "engaged",
    chaosIntensity: 0,
    difficultyMultiplier,
    graceRemaining: 1,
    hasStarted: false,
    isRising: false,
    lastTrigger: "steady",
    mistakeCount: 0,
    pauseZone: "idle",
    suspicion: 0,
  });

  // Mutable simulation state stored in a ref so the 60fps loop reads fresh values without restarting effects every keystroke.
  const simulationReference = useRef({
    cadenceMilliseconds: DEFAULT_CADENCE_MILLISECONDS,
    hasStarted: false,
    lastActivityTimestamp: 0,
    lastErrorTrigger: "mistake" as
      | "mistake"
      | "pointer-hold"
      | "pointer-release",
    lastHackFailTimestamp: 0,
    lastMistakeTimestamp: 0,
    lastTrigger: "steady" as SuspicionTrigger,
    mistakeCount: 0,
    overloadProgress: 0,
    pointerViolationMode: null as PointerCueMode | null,
    suspicion: 0,
    typedLength: 0,
  });

  // Mirror the live difficulty multiplier in a ref so callbacks and the 60fps loop apply new breach difficulty immediately without restarting effects.
  const difficultyMultiplierReference = useRef(difficultyMultiplier);
  difficultyMultiplierReference.current = difficultyMultiplier;

  // Keep the latest onGameOver callback in a ref so the animation loop never captures a stale closure.
  const onGameOverReference = useRef(onGameOver);
  onGameOverReference.current = onGameOver;

  // Resets every simulation counter and HUD snapshot for a clean replay.
  const resetEngine = useCallback(() => {
    simulationReference.current = {
      cadenceMilliseconds: DEFAULT_CADENCE_MILLISECONDS,
      hasStarted: false,
      lastActivityTimestamp: 0,
      lastErrorTrigger: "mistake",
      lastHackFailTimestamp: 0,
      lastMistakeTimestamp: 0,
      lastTrigger: "steady",
      mistakeCount: 0,
      overloadProgress: 0,
      pointerViolationMode: null,
      suspicion: 0,
      typedLength: 0,
    };

    setSnapshot({
      audienceMood: "engaged",
      chaosIntensity: 0,
      difficultyMultiplier: STARTING_DIFFICULTY_MULTIPLIER,
      graceRemaining: 1,
      hasStarted: false,
      isRising: false,
      lastTrigger: "steady",
      mistakeCount: 0,
      pauseZone: "idle",
      suspicion: 0,
    });
  }, []);

  // Records a correct character: adapts personal cadence, lowers suspicion, and keeps pause timers fresh.
  const handleCorrectKey = useCallback((nextTypedLength: number) => {
    const state = simulationReference.current;
    const now = performance.now();

    // Update the rolling personal cadence only on normal in-flow keystrokes so long pauses never skew speed calibration.
    if (state.hasStarted) {
      const intervalMilliseconds = now - state.lastActivityTimestamp;
      if (
        intervalMilliseconds > 0 &&
        intervalMilliseconds < CADENCE_SAMPLE_CEILING_MILLISECONDS
      ) {
        const blendedCadence =
          state.cadenceMilliseconds * 0.8 + intervalMilliseconds * 0.2;
        state.cadenceMilliseconds = Math.min(
          MAXIMUM_CADENCE_MILLISECONDS,
          Math.max(MINIMUM_CADENCE_MILLISECONDS, blendedCadence),
        );
      }
    }

    // Start the suspicion clock on the player's very first keystroke.
    state.hasStarted = true;
    state.lastActivityTimestamp = now;
    state.typedLength = nextTypedLength;
    // Reward accurate typing with a flat per-character suspicion drop independent of WPM.
    state.suspicion = Math.max(0, state.suspicion - CORRECT_KEY_RELIEF);
    state.lastTrigger = "steady";
  }, []);

  // Records a mistyped character: spikes suspicion, triggers chaos animation, and burns extra buffer if already overloaded.
  const handleMistake = useCallback(
    (nextTypedLength: number) => {
      const state = simulationReference.current;
      const now = performance.now();

      state.hasStarted = true;
      state.lastActivityTimestamp = now;
      state.lastErrorTrigger = "mistake";
      state.lastMistakeTimestamp = now;
      state.mistakeCount += 1;
      state.typedLength = nextTypedLength;

      // Skip suspicion penalties while paused for testing so the gauge stays flat.
      if (isPaused) {
        return;
      }

      // Scale the typo suspicion spike by the live breach difficulty multiplier; skipping this would leave mistakes stuck at early-game severity.
      state.suspicion = Math.min(
        100,
        state.suspicion +
          MISTAKE_PENALTY * difficultyMultiplierReference.current,
      );
      state.lastTrigger = "mistake";

      // Additional mistakes while already at 100% chip away at the remaining slack buffer faster.
      if (state.suspicion >= 100) {
        state.overloadProgress = Math.min(
          1,
          state.overloadProgress + OVERLOAD_MISTAKE_BUMP,
        );
      }
    },
    [isPaused],
  );

  // Records a failed covert hack step: spikes suspicion, triggers a projector glitch flash, and leaves speech pause timers untouched.
  const handleHackFail = useCallback(() => {
    const state = simulationReference.current;
    const now = performance.now();

    state.lastHackFailTimestamp = now;
    state.mistakeCount += 1;

    // Keep suspicion frozen while paused for testing while still allowing visual fail flashes.
    if (isPaused) {
      state.lastTrigger = "hack-fail";
      return;
    }

    // Scale failed hack suspicion spikes by the live difficulty multiplier so botched minigames get deadlier on later breaches.
    state.suspicion = Math.min(
      100,
      state.suspicion +
        HACK_FAIL_PENALTY * difficultyMultiplierReference.current,
    );
    state.lastTrigger = "hack-fail";

    // Botching a hack while already pinned at 100% eats into the hidden overload buffer faster.
    if (state.suspicion >= 100) {
      state.overloadProgress = Math.min(
        1,
        state.overloadProgress + OVERLOAD_MISTAKE_BUMP,
      );
    }
  }, [isPaused]);

  // Resets only the per-slide cursor position when advancing to the next slide so suspicion, cadence, and active-run state carry across smoothly.
  const resetSlideCursor = useCallback(() => {
    const state = simulationReference.current;
    // Reset typedLength to 0 so pause-zone checks read the start of the incoming slide instead of stale offsets from the previous slide.
    state.typedLength = 0;
    // Refresh the pause clock on slide flip so the new slide's breather window begins cleanly right as it appears.
    state.lastActivityTimestamp = performance.now();
  }, []);

  // Rewards completing a slide laser-pointer cue by cooling suspicion without skewing the player's typing cadence.
  const handlePointerHit = useCallback(() => {
    const state = simulationReference.current;
    state.suspicion = Math.max(0, state.suspicion - POINTER_HIT_RELIEF);
    state.lastTrigger = "steady";
  }, []);

  // Penalizes missing a slide laser-pointer cue and routes AudienceMeter to a matching random pointer remark pool.
  const handlePointerMiss = useCallback(
    (missedMode: PointerCueMode) => {
      const state = simulationReference.current;
      const now = performance.now();
      const pointerTrigger =
        missedMode === "release" ? "pointer-release" : "pointer-hold";

      state.hasStarted = true;
      state.lastErrorTrigger = pointerTrigger;
      state.lastMistakeTimestamp = now;
      // Increment mistakeCount so crowd remarks roll a fresh random pointer whisper instead of staying on the prior remark.
      state.mistakeCount += 1;

      if (isPaused) {
        state.lastTrigger = pointerTrigger;
        return;
      }

      // Scale missed slide pointer penalties by the live difficulty multiplier so late-run laser slips punish harder.
      state.suspicion = Math.min(
        100,
        state.suspicion +
          POINTER_MISS_PENALTY * difficultyMultiplierReference.current,
      );
      state.lastTrigger = pointerTrigger;

      // Missing a slide cue while already pinned at 100% burns extra overload slack buffer.
      if (state.suspicion >= 100) {
        state.overloadProgress = Math.min(
          1,
          state.overloadProgress + OVERLOAD_MISTAKE_BUMP,
        );
      }
    },
    [isPaused],
  );

  // Toggles continuous laser-pointer suspicion pressure and triggers a fresh pointer remark whenever a new violation starts.
  const setPointerViolation = useCallback(
    (violationMode: PointerCueMode | null) => {
      const state = simulationReference.current;
      // Bump mistakeCount only on transitions into a new violation mode so the crowd murmurs once per slip instead of spamming every frame.
      if (violationMode !== null && state.pointerViolationMode !== violationMode) {
        state.mistakeCount += 1;
      }
      state.pointerViolationMode = violationMode;
    },
    [],
  );
  // Runs a smooth requestAnimationFrame tick while playing to detect pauses, scale chaos, and evaluate the 100% slack buffer.
  useEffect(() => {
    if (phase !== "playing") {
      return;
    }

    let animationFrameId = 0;
    let previousFrameTimestamp = performance.now();

    function stepFrame(currentFrameTimestamp: number) {
      // Cap frame delta so switching browser tabs cannot cause an instant unfair death jump.
      const deltaSeconds = Math.min(
        0.1,
        (currentFrameTimestamp - previousFrameTimestamp) / 1000,
      );
      previousFrameTimestamp = currentFrameTimestamp;

      const state = simulationReference.current;
      // Pass hasStarted so start-of-slide index 0 behaves as a gentle breather after advancing slides rather than halting pause detection.
      const pauseZone = getPauseZone(
        speechText,
        state.typedLength,
        state.hasStarted,
      );

      // Default frame metrics before evaluating pause pressure.
      let graceRemaining = 1;
      let isPauseClimbing = false;
      let zoneUrgency = 0;

      // Skip pause-driven suspicion climb while the progress bar is paused for testing.
      if (!isPaused && state.hasStarted && pauseZone !== "idle") {
        const policy = PAUSE_ZONE_POLICIES[pauseZone];
        // Compute a WPM-agnostic grace period from the player's own rolling typing interval.
        const graceMilliseconds = Math.max(
          policy.minimumGraceMilliseconds,
          state.cadenceMilliseconds * policy.cadenceMultiplier,
        );
        const pausedMilliseconds =
          currentFrameTimestamp - state.lastActivityTimestamp;

        // Track how much free breathing room remains before suspicion starts climbing.
        graceRemaining = Math.max(
          0,
          Math.min(1, 1 - pausedMilliseconds / graceMilliseconds),
        );

        // Once the player stalls past their grace window, climb suspicion at the current zone's difficulty-scaled rate.
        if (pausedMilliseconds > graceMilliseconds) {
          isPauseClimbing = true;
          state.suspicion = Math.min(
            100,
            state.suspicion +
              policy.risePerSecond *
                difficultyMultiplierReference.current *
                deltaSeconds,
          );
          state.lastTrigger = "pause";
          // Normalize zone harshness (0.2 to 1) so mid-word pauses shake far harder than gentle sentence-break drift.
          zoneUrgency = policy.risePerSecond / 25;
        }
      }

      // Apply continuous suspicion climb whenever the laser is off-target during a hold area or still lingering after the area ended.
      const pointerTrigger =
        state.pointerViolationMode === "release"
          ? "pointer-release"
          : state.pointerViolationMode === "hold"
            ? "pointer-hold"
            : null;
      const isPointerClimbing =
        !isPaused && state.hasStarted && pointerTrigger !== null;
      if (isPointerClimbing && pointerTrigger !== null) {
        // Scale continuous laser violation climb by the active difficulty multiplier so hovering late/off-target fills faster on deeper breaches.
        state.suspicion = Math.min(
          100,
          state.suspicion +
            POINTER_VIOLATION_RISE_PER_SECOND *
              difficultyMultiplierReference.current *
              deltaSeconds,
        );
        state.lastTrigger = pointerTrigger;
      }

      // Manage the 100% slack buffer: fill while pinned at 100%, drain quickly if the player rallies back below 100%.
      if (!isPaused && state.suspicion >= 100) {
        state.overloadProgress = Math.min(
          1,
          state.overloadProgress +
            (deltaSeconds * 1000) / OVERLOAD_BUFFER_MILLISECONDS,
        );
        state.lastTrigger = "overload";

        // Trigger game over only once the entire slack buffer has been exhausted.
        if (state.overloadProgress >= 1) {
          setSnapshot({
            audienceMood: "suspicious",
            chaosIntensity: 1,
            difficultyMultiplier: difficultyMultiplierReference.current,
            graceRemaining: 0,
            hasStarted: state.hasStarted,
            isRising: true,
            lastTrigger: "overload",
            mistakeCount: state.mistakeCount,
            pauseZone,
            suspicion: 100,
          });
          onGameOverReference.current();
          return;
        }
      } else if (state.overloadProgress > 0) {
        state.overloadProgress = Math.max(
          0,
          state.overloadProgress - OVERLOAD_RECOVERY_PER_SECOND * deltaSeconds,
        );
      }

      // Keep mistake and hack-fail chaos alive briefly so every stumble visibly rattles the bar and projector.
      const isMistakeFlashing =
        state.lastMistakeTimestamp > 0 &&
        currentFrameTimestamp - state.lastMistakeTimestamp <
          MISTAKE_CHAOS_WINDOW_MILLISECONDS;
      const isHackFailFlashing =
        state.lastHackFailTimestamp > 0 &&
        currentFrameTimestamp - state.lastHackFailTimestamp <
          HACK_FAIL_CHAOS_WINDOW_MILLISECONDS;

      const isOverloaded = state.suspicion >= 100;
      const isRising =
        isPauseClimbing ||
        isPointerClimbing ||
        isMistakeFlashing ||
        isHackFailFlashing ||
        isOverloaded;

      // Blend active trigger severity with overall suspicion level to drive meter jitter and glitch effects.
      const baseChaos = isOverloaded
        ? 1
        : isHackFailFlashing
          ? 0.65 + (state.suspicion / 100) * 0.35
          : isMistakeFlashing || isPointerClimbing
            ? 0.55 + (state.suspicion / 100) * 0.45
            : isPauseClimbing
              ? Math.min(1, 0.3 + zoneUrgency * 0.45 + (state.suspicion / 100) * 0.35)
              : 0;

      setSnapshot({
        audienceMood: deriveAudienceMood(state.suspicion),
        chaosIntensity: baseChaos,
        difficultyMultiplier: difficultyMultiplierReference.current,
        graceRemaining,
        hasStarted: state.hasStarted,
        isRising,
        lastTrigger: isOverloaded
          ? "overload"
          : isHackFailFlashing
            ? "hack-fail"
            : isPointerClimbing && pointerTrigger !== null
              ? pointerTrigger
              : isMistakeFlashing
                ? state.lastErrorTrigger
                : isPauseClimbing
                  ? "pause"
                  : "steady",
        mistakeCount: state.mistakeCount,
        pauseZone,
        suspicion: state.suspicion,
      });

      animationFrameId = window.requestAnimationFrame(stepFrame);
    }

    animationFrameId = window.requestAnimationFrame(stepFrame);
    // Cancel the RAF loop cleanly whenever phase leaves "playing", pause mode flips, or the script changes.
    return () => window.cancelAnimationFrame(animationFrameId);
  }, [isPaused, phase, speechText]);

  return {
    handleCorrectKey,
    handleHackFail,
    handleMistake,
    handlePointerHit,
    handlePointerMiss,
    resetEngine,
    resetSlideCursor,
    setPointerViolation,
    snapshot,
  };
}
