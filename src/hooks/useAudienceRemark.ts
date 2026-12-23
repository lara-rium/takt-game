// React hooks track the active remark text, hold typo bubbles onscreen briefly, and keep speaker transitions non-repeating.
import { useEffect, useRef, useState } from "react";
// Randomized crowd whisper pools and non-repeating picker keep audience speech bubbles fresh.
import { pickRandomRemark, type RemarkCategory } from "../data/audienceRemarks";
// Snapshot type feeds live suspicion triggers, pause zones, and typo counts into remark selection.
import type { SuspicionSnapshot } from "./useSuspicionEngine";

// Speech-bubble state returned to AudienceCutouts so it can position, style, and animate the active crowd remark.
export interface AudienceRemarkState {
  // True when the active bubble came from a typo, awkward pause, or overload so it uses subtle alert styling.
  isErrorRemark: boolean;
  // True once suspicion hits 100% so the bubble escalates to urgent security-alert styling.
  isOverloaded: boolean;
  // Spoken crowd remark displayed inside the speech bubble.
  remark: string;
  // Monotonic counter keyed on AnimatePresence so every new remark triggers a fresh pop-in transition.
  remarkId: number;
  // Index into the caller's eligible-speakers list identifying which audience member owns this bubble.
  speakerIndex: number;
}

// How long a typo bubble stays readable before settling back to ambient chatter; skipping this makes mistake remarks vanish too fast to read.
const MISTAKE_REMARK_HOLD_MILLISECONDS = 2200;

// Maps the live suspicion snapshot into the matching remark pool so random picks always match what just happened.
function getRemarkCategory(snapshot: SuspicionSnapshot): RemarkCategory {
  // At 100% suspicion, prioritize hushed security-closing-in whispers.
  if (snapshot.lastTrigger === "overload") {
    return "overload";
  }
  // Surface boardroom whispers immediately on a failed covert hack step even before the first spoken word.
  if (snapshot.lastTrigger === "hack-fail") {
    return "hack-fail";
  }
  // Before the player types a single character, pull from pre-keynote anticipation lines.
  if (!snapshot.hasStarted) {
    return "waiting";
  }
  // Route laser-pointer slip-ups to dedicated hold vs. release crowd whispers.
  if (
    snapshot.lastTrigger === "pointer-hold" ||
    snapshot.lastTrigger === "pointer-release"
  ) {
    return snapshot.lastTrigger;
  }
  // Split typo remarks into casual slips vs sharper disbelief based on current suspicion.
  if (snapshot.lastTrigger === "mistake") {
    return snapshot.suspicion >= 60 ? "mistake-high" : "mistake-low";
  }
  // Differentiate mid-word freezes, mid-sentence stalls, and overlong breathers.
  if (snapshot.lastTrigger === "pause") {
    if (snapshot.pauseZone === "mid-word") {
      return "pause-mid-word";
    }
    if (
      snapshot.pauseZone === "sentence-break" ||
      snapshot.pauseZone === "clause-break"
    ) {
      return "pause-sentence-break";
    }
    return "pause-word-break";
  }
  // Fall back to ambient crowd chatter matching the current suspicion tier.
  if (snapshot.suspicion >= 65) {
    return "suspicious";
  }
  if (snapshot.suspicion >= 30) {
    return "bored";
  }
  return "engaged";
}

// Identifies categories caused by active errors so error bubbles preempt ambient lines and receive accent styling.
function isErrorRemarkCategory(category: RemarkCategory): boolean {
  return (
    category === "hack-fail" ||
    category === "mistake-high" ||
    category === "mistake-low" ||
    category === "overload" ||
    category === "pause-mid-word" ||
    category === "pause-sentence-break" ||
    category === "pause-word-break" ||
    category === "pointer-hold" ||
    category === "pointer-release"
  );
}

// Picks a random seat index from 0..speakerCount-1 while skipping previousSpeakerIndex so bubbles visibly hop between audience members.
function pickRandomSpeakerIndex(
  speakerCount: number,
  previousSpeakerIndex?: number,
): number {
  // Single-speaker edge case cannot exclude the previous index without leaving zero choices.
  if (speakerCount <= 1) {
    return 0;
  }
  // Draw from one fewer slot when excluding previousSpeakerIndex, then shift past it to stay uniform without looping.
  if (previousSpeakerIndex === undefined) {
    return Math.floor(Math.random() * speakerCount);
  }
  const offsetIndex = Math.floor(Math.random() * (speakerCount - 1));
  return offsetIndex >= previousSpeakerIndex ? offsetIndex + 1 : offsetIndex;
}

// Selects live non-repeating audience remarks and assigns each bubble to a different unobstructed crowd member.
export function useAudienceRemark(
  // Live engine snapshot; omitting disables speech bubbles cleanly when Stage is previewed standalone.
  snapshot: SuspicionSnapshot | undefined,
  // Number of unobstructed audience seats that may host a speech bubble.
  speakerCount: number,
): AudienceRemarkState | null {
  // Boolean flag avoids re-running the effect at 60fps when snapshot reference refreshes without changing category or mistakes.
  const hasSnapshot = Boolean(snapshot);
  // Derive the live pool when a snapshot is available; defaults to waiting so hooks stay unconditional.
  const remarkCategory: RemarkCategory = snapshot
    ? getRemarkCategory(snapshot)
    : "waiting";
  const mistakeCount = snapshot?.mistakeCount ?? 0;
  const isOverloaded = (snapshot?.suspicion ?? 0) >= 100;

  // Holds the active bubble copy, accent state, speaker seat, and transition key; lazy init avoids blank first paint.
  const [remarkState, setRemarkState] = useState(() => ({
    isErrorRemark: false,
    remark: pickRandomRemark("waiting"),
    remarkId: 0,
    speakerIndex: pickRandomSpeakerIndex(speakerCount),
  }));

  // Tracks the last processed category and mistake count so remarks only re-roll on real state changes, not every 60fps frame.
  const previousStateReference = useRef<{
    category: RemarkCategory;
    mistakeCount: number;
  }>({
    category: "waiting",
    mistakeCount: 0,
  });
  // Always reflects the latest category so an expiring mistake hold timer settles onto live crowd mood instead of a stale closure.
  const latestCategoryReference = useRef<RemarkCategory>("waiting");
  latestCategoryReference.current = remarkCategory;
  // Stores the active typo-hold timeout ID so new errors, restarts, or unmounts can cancel it cleanly.
  const mistakeHoldTimerReference = useRef<number | null>(null);

  // Clears any pending typo-hold timer on unmount so unmounted components never trigger state updates.
  useEffect(() => {
    return () => {
      if (mistakeHoldTimerReference.current !== null) {
        window.clearTimeout(mistakeHoldTimerReference.current);
      }
    };
  }, []);

  // Updates the displayed speech bubble whenever the crowd mood shifts or a new typing mistake lands.
  useEffect(() => {
    if (!hasSnapshot) {
      return;
    }

    const previousState = previousStateReference.current;
    if (
      remarkCategory === previousState.category &&
      mistakeCount === previousState.mistakeCount
    ) {
      return;
    }

    previousStateReference.current = {
      category: remarkCategory,
      mistakeCount,
    };

    // Helper commits a fresh remark and new speaker seat atomically so the bubble jumps heads on every line change.
    function pushNextRemark(nextCategory: RemarkCategory, nextIsError: boolean) {
      setRemarkState((currentState) => ({
        isErrorRemark: nextIsError,
        remark: pickRandomRemark(nextCategory, currentState.remark),
        remarkId: currentState.remarkId + 1,
        speakerIndex: pickRandomSpeakerIndex(
          speakerCount,
          currentState.speakerIndex,
        ),
      }));
    }

    // On run restart (back to waiting), cancel any lingering typo timer and roll a fresh opening remark.
    if (remarkCategory === "waiting") {
      if (mistakeHoldTimerReference.current !== null) {
        window.clearTimeout(mistakeHoldTimerReference.current);
        mistakeHoldTimerReference.current = null;
      }
      pushNextRemark("waiting", false);
      return;
    }

    // Error categories immediately preempt ambient chatter so the crowd reacts right when the player stumbles.
    if (isErrorRemarkCategory(remarkCategory)) {
      if (mistakeHoldTimerReference.current !== null) {
        window.clearTimeout(mistakeHoldTimerReference.current);
        mistakeHoldTimerReference.current = null;
      }
      pushNextRemark(remarkCategory, true);

      // Keep typo, hack-fail, and pointer-slip bubbles readable for MISTAKE_REMARK_HOLD_MILLISECONDS before returning to ambient crowd mood.
      if (
        remarkCategory === "hack-fail" ||
        remarkCategory === "mistake-low" ||
        remarkCategory === "mistake-high" ||
        remarkCategory === "pointer-hold" ||
        remarkCategory === "pointer-release"
      ) {
        mistakeHoldTimerReference.current = window.setTimeout(() => {
          mistakeHoldTimerReference.current = null;
          const settledCategory = latestCategoryReference.current;
          pushNextRemark(
            settledCategory,
            isErrorRemarkCategory(settledCategory),
          );
        }, MISTAKE_REMARK_HOLD_MILLISECONDS);
      }
      return;
    }

    // Let an active typo bubble finish its hold window before switching back to an ambient line.
    if (mistakeHoldTimerReference.current !== null) {
      return;
    }

    pushNextRemark(remarkCategory, false);
  }, [hasSnapshot, mistakeCount, remarkCategory, speakerCount]);

  if (!snapshot) {
    return null;
  }

  return {
    isErrorRemark: remarkState.isErrorRemark,
    isOverloaded,
    remark: remarkState.remark,
    remarkId: remarkState.remarkId,
    speakerIndex: remarkState.speakerIndex,
  };
}
