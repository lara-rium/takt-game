// Crisp spy-thriller icons distinguish hold prompts, release warnings, and hit/miss feedback pops.
import { Check, Crosshair, MoveUpRight, X } from "lucide-react";
// Motion primitives and spring values drive the responsive laser dot and Paper Mario target pop animations.
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from "motion/react";
// React hooks track laser coordinates, measured slide target bounds, grace timers, and transient completion badges.
import {
  type PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
// Shared cue types align target phases and targetIds with App and SpeakerNotes.
import type {
  PointerCueMode,
  PointerCueStatus,
  SlidePointerCue,
} from "../../types";

// Transient outcome notice passed from the host whenever a cue finishes cleanly or gets missed.
export interface CueResolutionNotice {
  // Resolved cue providing targetId so the pop badge anchors right over that slide element.
  cue: SlidePointerCue;
  // Outcome determining green completion vs. crimson miss styling.
  status: PointerCueStatus;
}

// Slide-local pixel bounding box measured from a real [data-pointer-target] element inside the active slide.
interface TargetRect {
  height: number;
  left: number;
  top: number;
  width: number;
}

// Transient resolution badge anchored at the resolved slide element's pixel center.
interface PositionedResolutionNotice extends CueResolutionNotice {
  centerX: number;
  centerY: number;
}

// Props for the slide-scoped laser pointer and DOM-anchored target highlight overlay; keys are ordered alphabetically.
export interface SlideLaserOverlayProps {
  // Currently mounted slide target cue; null when no hold or release interaction is active.
  activeCue: SlidePointerCue | null;
  // Whether the player must keep hovering on activeCue ("hold") or move the laser off it ("release").
  cueMode: PointerCueMode;
  // Normalized 0-to-1 progress through the active cue's speech character window while in "hold" mode.
  cueWindowProgress: number;
  // Disables the custom laser cursor and target interaction when the game is not in the active playing phase.
  isDisabled?: boolean;
  // Most recent completed or missed cue notice used to flash a brief pop badge over the resolved slide area.
  lastResolution: CueResolutionNotice | null;
  // Reports live laser-over-target hover changes so the host can manage hold/release transitions and takt HUD badges.
  onHoverChange: (isHovering: boolean) => void;
  // Reports the active violation mode ("hold" when failing to point, "release" when lingering) or null when compliant.
  onViolationChange: (violationMode: PointerCueMode | null) => void;
  // Zero-based active slide index used to scope DOM queries strictly to the incoming slide during AnimatePresence transitions.
  slideIndex: number;
}

// Grace delay after entering a speech hover area before failing to hover starts raising suspicion.
const LASER_ENGAGE_GRACE_MILLISECONDS = 900;
// Short grace delay if the player drifts off target mid-phrase before suspicion starts climbing.
const LASER_REENGAGE_GRACE_MILLISECONDS = 300;
// Grace delay after finishing the speech area before failing to stop hovering starts raising suspicion.
const LASER_RELEASE_GRACE_MILLISECONDS = 850;
// How long completed/missed confirmation badges stay visible before fading out.
const FEEDBACK_BADGE_DURATION_MILLISECONDS = 700;
// Subtle outward padding around the highlighted slide element so the border hugs cards cleanly without obscuring text.
const FRAME_OUTSET_PIXELS = 4;
// Forgiving hit-test padding so hovering near a card or chip edge registers reliably without frustrating pixel hunting.
const TARGET_HIT_PADDING_PIXELS = 6;
// Snappy spring config giving the laser dot subtle real-world hand physics without sluggish cursor lag.
const LASER_SPRING_CONFIG = {
  damping: 42,
  mass: 0.25,
  stiffness: 900,
};

// Slide-only laser pointer cursor and DOM-anchored highlight overlay mounted inside PresentationScreen.
export function SlideLaserOverlay({
  activeCue,
  cueMode,
  cueWindowProgress,
  isDisabled = false,
  lastResolution,
  onHoverChange,
  onViolationChange,
  slideIndex,
}: SlideLaserOverlayProps) {
  // Measured pixel rect of activeCue's real slide DOM element relative to the overlay container.
  const [targetRect, setTargetRect] = useState<TargetRect | null>(null);
  // Transient pop badge anchored at the resolved slide element's center when a cue completes or misses.
  const [visibleResolution, setVisibleResolution] =
    useState<PositionedResolutionNotice | null>(null);
  // True while the pointer sits directly over the active slide element's bounding box.
  const [isHoveringTarget, setIsHoveringTarget] = useState(false);
  // True while the cursor is inside the presentation slide bounds so the laser dot appears only over slides.
  const [isLaserVisible, setIsLaserVisible] = useState(false);
  // True once the engage or release grace window expires while the player is in the wrong hover state.
  const [isViolating, setIsViolating] = useState(false);

  // Raw motion values updated directly from pointer events to avoid React re-renders on every mouse move.
  const rawLaserX = useMotionValue(0);
  const rawLaserY = useMotionValue(0);
  // Spring-smoothed laser coordinates bound to the glowing dot element.
  const smoothLaserX = useSpring(rawLaserX, LASER_SPRING_CONFIG);
  const smoothLaserY = useSpring(rawLaserY, LASER_SPRING_CONFIG);

  // Overlay container ref used both to find the sibling slide DOM and translate client coordinates into slide-local pixels.
  const overlayElementReference = useRef<HTMLDivElement | null>(null);
  // Latest viewport cursor coordinates kept in a ref so cue activations check hover immediately without waiting for mouse movement.
  const pointerClientPositionReference = useRef<{
    clientX: number;
    clientY: number;
  } | null>(null);
  // Tracks whether the player already engaged the current cue so mid-phrase slips use the shorter re-engage grace.
  const hasEngagedCueReference = useRef(false);
  // Tracks previous hover state to notify onHoverChange only on genuine transitions.
  const previousHoverReference = useRef(false);
  // Keep latest callbacks in refs so effects never restart unnecessarily.
  const onHoverChangeReference = useRef(onHoverChange);
  onHoverChangeReference.current = onHoverChange;
  const onViolationChangeReference = useRef(onViolationChange);
  onViolationChangeReference.current = onViolationChange;

  // Looks up the real HTML or SVG element on the active slide matching targetId; scoping by data-slide-index ignores exiting slides.
  const findSlideTargetElement = useCallback(
    (targetId: string): Element | null => {
      const slideContainer = overlayElementReference.current?.parentElement;
      if (!slideContainer) {
        return null;
      }
      return slideContainer.querySelector(
        `[data-slide-index="${slideIndex}"] [data-pointer-target="${targetId}"]`,
      );
    },
    [slideIndex],
  );

  // Converts a target element's viewport bounding box into slide-local coordinates relative to the overlay container.
  const measureTargetRect = useCallback(
    (targetId: string): TargetRect | null => {
      const overlayElement = overlayElementReference.current;
      const targetElement = findSlideTargetElement(targetId);
      if (!overlayElement || !targetElement) {
        return null;
      }
      const overlayBounds = overlayElement.getBoundingClientRect();
      const targetBounds = targetElement.getBoundingClientRect();
      return {
        height: targetBounds.height,
        left: targetBounds.left - overlayBounds.left,
        top: targetBounds.top - overlayBounds.top,
        width: targetBounds.width,
      };
    },
    [findSlideTargetElement],
  );

  // Updates hover state and notifies the host only when laser-over-target status actually changes.
  const updateHoverState = useCallback((nextIsHovering: boolean) => {
    if (previousHoverReference.current !== nextIsHovering) {
      previousHoverReference.current = nextIsHovering;
      onHoverChangeReference.current(nextIsHovering);
    }
    if (nextIsHovering) {
      hasEngagedCueReference.current = true;
    }
    setIsHoveringTarget(nextIsHovering);
  }, []);

  // Checks whether the last known cursor position overlaps the active slide element's live bounding box (with cozy hit padding).
  const syncTargetHover = useCallback(() => {
    const pointerPosition = pointerClientPositionReference.current;
    if (!pointerPosition || !activeCue) {
      updateHoverState(false);
      return;
    }

    const targetElement = findSlideTargetElement(activeCue.targetId);
    if (!targetElement) {
      updateHoverState(false);
      return;
    }

    const targetBounds = targetElement.getBoundingClientRect();
    const isInsideTarget =
      pointerPosition.clientX >= targetBounds.left - TARGET_HIT_PADDING_PIXELS &&
      pointerPosition.clientX <=
        targetBounds.right + TARGET_HIT_PADDING_PIXELS &&
      pointerPosition.clientY >= targetBounds.top - TARGET_HIT_PADDING_PIXELS &&
      pointerPosition.clientY <=
        targetBounds.bottom + TARGET_HIT_PADDING_PIXELS;
    updateHoverState(isInsideTarget);
  }, [activeCue, findSlideTargetElement, updateHoverState]);

  // Shows a short-lived hit or miss pop badge right over the resolved slide element's center whenever lastResolution changes.
  useEffect(() => {
    if (!lastResolution) {
      setVisibleResolution(null);
      return;
    }

    const resolvedRect = measureTargetRect(lastResolution.cue.targetId);
    if (!resolvedRect) {
      return;
    }

    setVisibleResolution({
      ...lastResolution,
      centerX: resolvedRect.left + resolvedRect.width / 2,
      centerY: resolvedRect.top + resolvedRect.height / 2,
    });
    const clearTimerId = window.setTimeout(() => {
      setVisibleResolution(null);
    }, FEEDBACK_BADGE_DURATION_MILLISECONDS);

    return () => window.clearTimeout(clearTimerId);
  }, [lastResolution, measureTargetRect]);

  // Measures the active slide target element across mount transitions and container resizes, and syncs initial hover immediately.
  useEffect(() => {
    hasEngagedCueReference.current = false;

    if (!activeCue || isDisabled) {
      setTargetRect(null);
      updateHoverState(false);
      return;
    }

    let animationFrameId = 0;
    let remainingSettleFrames = 14;

    // Polls briefly while AnimatePresence finishes entering the slide so the highlight frame locks onto final resting pixels.
    function syncMeasuredBounds() {
      const nextRect = measureTargetRect(activeCue!.targetId);
      if (nextRect) {
        setTargetRect(nextRect);
        syncTargetHover();
      }
      if (!nextRect || remainingSettleFrames > 0) {
        remainingSettleFrames -= 1;
        animationFrameId = window.requestAnimationFrame(syncMeasuredBounds);
      }
    }

    animationFrameId = window.requestAnimationFrame(syncMeasuredBounds);

    // Re-measure automatically whenever the projection curtain resizes with the browser window.
    const resizeObserver = new ResizeObserver(() => {
      const resizedRect = measureTargetRect(activeCue.targetId);
      setTargetRect(resizedRect);
      syncTargetHover();
    });
    if (overlayElementReference.current) {
      resizeObserver.observe(overlayElementReference.current);
    }

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
    };
  }, [
    activeCue,
    isDisabled,
    measureTargetRect,
    slideIndex,
    syncTargetHover,
    updateHoverState,
  ]);

  // Hide the laser and clear violations immediately if gameplay becomes disabled (e.g. game over or victory modal opens).
  useEffect(() => {
    if (!isDisabled) {
      return;
    }
    setIsLaserVisible(false);
    setIsViolating(false);
    onViolationChangeReference.current(null);
    pointerClientPositionReference.current = null;
    updateHoverState(false);
  }, [isDisabled, updateHoverState]);

  // Evaluates whether the player's hover state mismatches the active phase ("hold" needs hover; "release" needs no hover) after a brief natural reaction grace.
  useEffect(() => {
    if (!activeCue || isDisabled) {
      setIsViolating(false);
      onViolationChangeReference.current(null);
      return;
    }

    const needsHoverCorrection =
      (cueMode === "hold" && !isHoveringTarget) ||
      (cueMode === "release" && isHoveringTarget);

    if (!needsHoverCorrection) {
      setIsViolating(false);
      onViolationChangeReference.current(null);
      return;
    }

    // Grant generous initial reaction grace on entering "hold" or "release", and tighter grace if slipping off mid-hold.
    const graceMilliseconds =
      cueMode === "release"
        ? LASER_RELEASE_GRACE_MILLISECONDS
        : hasEngagedCueReference.current
          ? LASER_REENGAGE_GRACE_MILLISECONDS
          : LASER_ENGAGE_GRACE_MILLISECONDS;

    const graceTimerId = window.setTimeout(() => {
      setIsViolating(true);
      onViolationChangeReference.current(cueMode);
    }, graceMilliseconds);

    return () => {
      window.clearTimeout(graceTimerId);
    };
  }, [activeCue, cueMode, isDisabled, isHoveringTarget]);

  // Clears any lingering suspicion violation if the overlay unmounts mid-cue.
  useEffect(() => {
    return () => {
      onViolationChangeReference.current(null);
    };
  }, []);

  // Updates slide-local laser coordinates and target overlap on every pointer movement inside the slide.
  function handlePointerMove(pointerEvent: PointerEvent<HTMLDivElement>) {
    if (isDisabled) {
      return;
    }

    const overlayBounds =
      overlayElementReference.current!.getBoundingClientRect();
    rawLaserX.set(pointerEvent.clientX - overlayBounds.left);
    rawLaserY.set(pointerEvent.clientY - overlayBounds.top);
    pointerClientPositionReference.current = {
      clientX: pointerEvent.clientX,
      clientY: pointerEvent.clientY,
    };

    if (!isLaserVisible) {
      setIsLaserVisible(true);
    }

    syncTargetHover();
  }

  // Snaps the laser immediately to the entry edge so it never flies across from an old position on re-entry.
  function handlePointerEnter(pointerEvent: PointerEvent<HTMLDivElement>) {
    if (isDisabled) {
      return;
    }

    const overlayBounds =
      overlayElementReference.current!.getBoundingClientRect();
    const localX = pointerEvent.clientX - overlayBounds.left;
    const localY = pointerEvent.clientY - overlayBounds.top;
    // Jump both raw and spring values on enter so the red dot appears right where the cursor crossed the bezel.
    rawLaserX.set(localX);
    rawLaserY.set(localY);
    smoothLaserX.jump(localX);
    smoothLaserY.jump(localY);

    pointerClientPositionReference.current = {
      clientX: pointerEvent.clientX,
      clientY: pointerEvent.clientY,
    };
    setIsLaserVisible(true);
    syncTargetHover();
  }

  // Hides the laser dot and clears target hover the moment the cursor leaves the presentation screen.
  function handlePointerLeave() {
    setIsLaserVisible(false);
    pointerClientPositionReference.current = null;
    updateHoverState(false);
  }

  // Fraction of the speech area remaining while in "hold" mode; stays empty in "release" mode once typing passed endCharIndex.
  const remainingWindowRatio =
    cueMode === "hold" ? Math.max(0, Math.min(1, 1 - cueWindowProgress)) : 0;

  // Derived visual flags keep frame colors and pill copy readable across hold, locked, release, and violation states.
  const isLockedHold = cueMode === "hold" && isHoveringTarget;
  const isReleaseMode = cueMode === "release";
  // Flip the compact status pill to the bottom edge whenever the highlighted card sits near the top of the slide so it never clips.
  const shouldDockPillBelow = targetRect !== null && targetRect.top < 30;

  return (
    // Covers the full slide canvas; cursor-none hides the OS arrow strictly over the slide while gameplay is active.
    <div
      className={`absolute inset-0 z-20 overflow-hidden ${
        isDisabled ? "pointer-events-none" : "cursor-none"
      }`}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onPointerMove={handlePointerMove}
      ref={overlayElementReference}
    >
      {/* Translucent tactical highlight frame hugging the real slide element so the underlying chart/text stays 100% readable. */}
      <AnimatePresence>
        {activeCue && targetRect && !isDisabled && (
          <motion.div
            animate={{
              opacity: 1,
              scale: 1,
              x: isViolating ? [0, -3, 3, -2, 0] : 0,
            }}
            className="pointer-events-none absolute select-none"
            exit={{ opacity: 0, scale: 0.96 }}
            initial={{ opacity: 0, scale: 0.96 }}
            key={activeCue.id}
            style={{
              height: targetRect.height + FRAME_OUTSET_PIXELS * 2,
              left: targetRect.left - FRAME_OUTSET_PIXELS,
              top: targetRect.top - FRAME_OUTSET_PIXELS,
              width: targetRect.width + FRAME_OUTSET_PIXELS * 2,
            }}
            transition={{
              opacity: { duration: 0.14, ease: "easeOut" },
              scale: { duration: 0.14, ease: "easeOut" },
              x: isViolating
                ? { duration: 0.24, repeat: Infinity }
                : { duration: 0.12 },
            }}
          >
            {/* Expanding radar ring signaling when the player needs to move onto the highlighted slide area or lift off it. */}
            {!isLockedHold && (
              <motion.span
                animate={{ opacity: [0.6, 0], scale: [1, 1.06] }}
                className={`absolute inset-0 rounded-xl border-2 ${
                  isReleaseMode && !isViolating
                    ? "border-amber-400"
                    : "border-rose-500"
                }`}
                transition={{
                  duration: isViolating ? 0.45 : 0.85,
                  ease: "easeOut",
                  repeat: Infinity,
                }}
              />
            )}

            {/* Open highlight frame with soft translucent wash so the player points directly at the real slide content. */}
            <div
              className={`relative h-full w-full overflow-hidden rounded-xl border-[3px] transition-colors duration-100 ${
                isLockedHold
                  ? "border-emerald-400 bg-emerald-400/12 shadow-[0_0_0_2px_#1b1726,0_0_16px_rgba(52,211,153,0.45)]"
                  : isReleaseMode
                    ? isViolating
                      ? "border-rose-500 bg-rose-500/14 shadow-[0_0_0_2px_#1b1726,0_0_16px_rgba(244,63,94,0.45)]"
                      : "border-amber-400 bg-amber-400/14 shadow-[0_0_0_2px_#1b1726,0_0_14px_rgba(251,191,36,0.4)]"
                    : "border-rose-500 bg-rose-500/10 shadow-[0_0_0_2px_#1b1726,0_0_16px_rgba(244,63,94,0.4)]"
              }`}
            >
              {/* Slim speech-window progress bar integrated along the bottom rim of the highlighted slide area. */}
              <div className="absolute inset-x-0 bottom-0 h-1 bg-[#1b1726]/20">
                <div
                  className={`h-full transition-[width,background-color] duration-100 ${
                    isLockedHold
                      ? "bg-emerald-400"
                      : isReleaseMode
                        ? "bg-amber-400"
                        : "bg-rose-500"
                  }`}
                  style={{ width: `${remainingWindowRatio * 100}%` }}
                />
              </div>
            </div>

            {/* Compact Paper Mario x Operation: Tango prompt pill docked to the rim so it never covers the slide card's copy. */}
            <div
              className={`absolute right-1.5 flex items-center gap-1 rounded-full border-2 border-[#1b1726] px-2 py-0.5 text-[10px] font-black tracking-wider uppercase shadow-[2px_2px_0_#1b1726] ${
                shouldDockPillBelow ? "-bottom-3.5" : "-top-3.5"
              } ${
                isLockedHold
                  ? "bg-emerald-400 text-[#1b1726]"
                  : isReleaseMode && !isViolating
                    ? "bg-amber-400 text-[#1b1726]"
                    : "bg-rose-500 text-white"
              }`}
            >
              {isReleaseMode ? (
                <MoveUpRight className="h-3 w-3 shrink-0 stroke-[3]" />
              ) : (
                <Crosshair className="h-3 w-3 shrink-0 stroke-[3]" />
              )}
              <span>
                {isReleaseMode
                  ? isViolating
                    ? "Lazeri Çek!"
                    : "Üstünden Çek!"
                  : isLockedHold
                    ? "Lazer Kilitli"
                    : isViolating
                      ? "Burayı Göster!"
                      : "Lazeri Tut"}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Brief floating confirmation pop showing "Pointed!" or "Missed!" right over the resolved slide element. */}
      <AnimatePresence>
        {visibleResolution && (
          <motion.div
            animate={{ opacity: 1, scale: 1, y: -14 }}
            className={`pointer-events-none absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-1 rounded-full border-2 border-[#1b1726] px-2.5 py-1 text-[11px] font-black uppercase shadow-[3px_3px_0_#1b1726] ${
              visibleResolution.status === "completed"
                ? "bg-emerald-400 text-[#1b1726]"
                : "bg-rose-500 text-white"
            }`}
            exit={{ opacity: 0, scale: 0.9, y: -24 }}
            initial={{ opacity: 0, scale: 0.75, y: 0 }}
            key={`${visibleResolution.cue.id}-${visibleResolution.status}`}
            style={{
              left: visibleResolution.centerX,
              top: visibleResolution.centerY,
            }}
            transition={{ duration: 0.22, ease: "easeOut" }}
          >
            {visibleResolution.status === "completed" ? (
              <>
                <Check className="h-3.5 w-3.5 stroke-[3]" />
                <span>İşaretlendi!</span>
              </>
            ) : (
              <>
                <X className="h-3.5 w-3.5 stroke-[3]" />
                <span>Kaçırdın!</span>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Glowing red laser pointer dot following the cursor only while inside the slide bounds. */}
      {isLaserVisible && !isDisabled && (
        <motion.div
          className="pointer-events-none absolute top-0 left-0 z-30"
          style={{
            x: smoothLaserX,
            y: smoothLaserY,
          }}
        >
          {/* Outer atmospheric red bloom mimicking a real laser beam scattering off a matte projection curtain. */}
          <span
            className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-red-500/40 blur-[4px] transition-transform duration-100 ${
              isHoveringTarget ? "h-8 w-8 scale-110" : "h-6 w-6"
            }`}
          />
          {/* Vivid crimson laser ring anchoring the dot's perceived brightness. */}
          <span
            className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-red-500 shadow-[0_0_12px_3px_rgba(239,68,68,0.9)] transition-transform duration-100 ${
              isHoveringTarget ? "h-3.5 w-3.5 scale-110" : "h-3 w-3"
            }`}
          />
          {/* White-hot pinpoint center giving the laser unmistakable precision on bright cream slides. */}
          <span className="absolute h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white" />
        </motion.div>
      )}
    </div>
  );
}
