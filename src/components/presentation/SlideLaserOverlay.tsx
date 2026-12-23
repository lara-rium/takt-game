// Crisp spy-thriller icons distinguish hold prompts, release warnings, and hit/miss feedback pops.
import { Check, Crosshair, MoveUpRight, X } from "lucide-react";
// Motion primitives and spring values drive the responsive laser dot and Paper Mario target pop animations.
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from "motion/react";
// React hooks track laser coordinates, target overlap, grace timers, and transient completion badges.
import {
  type PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
// Shared cue types align target phases and coordinates with App and SpeakerNotes.
import type {
  PointerCueMode,
  PointerCueStatus,
  SlidePointerCue,
} from "../../types";

// Transient outcome notice passed from the host whenever a cue finishes cleanly or gets missed.
export interface CueResolutionNotice {
  // Resolved cue providing coordinates where the pop badge should appear.
  cue: SlidePointerCue;
  // Outcome determining green completion vs. crimson miss styling.
  status: PointerCueStatus;
}

// Props for the slide-scoped laser pointer and hold-then-release dummy target overlay; keys are ordered alphabetically.
export interface SlideLaserOverlayProps {
  // Currently mounted slide target cue; null when no hold or release interaction is active.
  activeCue: SlidePointerCue | null;
  // Whether the player must keep hovering on activeCue ("hold") or move the laser off it ("release").
  cueMode: PointerCueMode;
  // Normalized 0-to-1 progress through the active cue's speech character window while in "hold" mode.
  cueWindowProgress: number;
  // Disables the custom laser cursor and target interaction when the game is not in the active playing phase.
  isDisabled?: boolean;
  // Most recent completed or missed cue notice used to flash a brief pop badge at its coordinates.
  lastResolution: CueResolutionNotice | null;
  // Reports live laser-over-target hover changes so the host can manage hold/release transitions and takt HUD badges.
  onHoverChange: (isHovering: boolean) => void;
  // Reports the active violation mode ("hold" when failing to point, "release" when lingering) or null when compliant.
  onViolationChange: (violationMode: PointerCueMode | null) => void;
}

// Grace delay after entering a speech hover area before failing to hover starts raising suspicion.
const LASER_ENGAGE_GRACE_MILLISECONDS = 900;
// Short grace delay if the player drifts off target mid-phrase before suspicion starts climbing.
const LASER_REENGAGE_GRACE_MILLISECONDS = 300;
// Grace delay after finishing the speech area before failing to stop hovering starts raising suspicion.
const LASER_RELEASE_GRACE_MILLISECONDS = 850;
// How long completed/missed confirmation badges stay visible before fading out.
const FEEDBACK_BADGE_DURATION_MILLISECONDS = 700;
// Snappy spring config giving the laser dot subtle real-world hand physics without sluggish cursor lag.
const LASER_SPRING_CONFIG = {
  damping: 42,
  mass: 0.25,
  stiffness: 900,
};

// Slide-only laser pointer cursor and continuous hold-then-release dummy target overlay mounted inside PresentationScreen.
export function SlideLaserOverlay({
  activeCue,
  cueMode,
  cueWindowProgress,
  isDisabled = false,
  lastResolution,
  onHoverChange,
  onViolationChange,
}: SlideLaserOverlayProps) {
  // Transient pop badge shown briefly where the latest cue was completed or missed.
  const [visibleResolution, setVisibleResolution] =
    useState<CueResolutionNotice | null>(null);
  // True while the pointer sits directly inside the active dummy target's bounding box.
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

  // Overlay container ref used to translate viewport client coordinates into slide-local pixels.
  const overlayElementReference = useRef<HTMLDivElement | null>(null);
  // Active dummy target element ref used for direct bounding-box hit testing even when a cue spawns under a stationary cursor.
  const targetElementReference = useRef<HTMLDivElement | null>(null);
  // Latest viewport cursor coordinates kept in a ref so cue spawns can check hover immediately without waiting for mouse movement.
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

  // Shows a short-lived hit or miss pop badge whenever lastResolution changes.
  useEffect(() => {
    if (!lastResolution) {
      return;
    }

    setVisibleResolution(lastResolution);
    const clearTimerId = window.setTimeout(() => {
      setVisibleResolution(null);
    }, FEEDBACK_BADGE_DURATION_MILLISECONDS);

    return () => window.clearTimeout(clearTimerId);
  }, [lastResolution]);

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

  // Checks whether the last known cursor position currently overlaps the mounted dummy target box.
  const syncTargetHover = useCallback(() => {
    const pointerPosition = pointerClientPositionReference.current;
    const targetElement = targetElementReference.current;
    if (!pointerPosition || !targetElement) {
      updateHoverState(false);
      return;
    }

    const targetBounds = targetElement.getBoundingClientRect();
    const isInsideTarget =
      pointerPosition.clientX >= targetBounds.left &&
      pointerPosition.clientX <= targetBounds.right &&
      pointerPosition.clientY >= targetBounds.top &&
      pointerPosition.clientY <= targetBounds.bottom;
    updateHoverState(isInsideTarget);
  }, [updateHoverState]);

  // Resets engagement tracking when a new cue mounts and immediately checks if the laser is already sitting over it.
  useEffect(() => {
    hasEngagedCueReference.current = false;

    if (!activeCue || isDisabled) {
      updateHoverState(false);
      return;
    }

    // Defer one animation frame so the newly mounted target box has laid out before measuring getBoundingClientRect.
    const measureFrameId = window.requestAnimationFrame(syncTargetHover);
    return () => window.cancelAnimationFrame(measureFrameId);
  }, [activeCue?.id, isDisabled, syncTargetHover, updateHoverState]);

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

  // Derived visual flags keep target colors and copy readable across hold, locked, release, and violation states.
  const isLockedHold = cueMode === "hold" && isHoveringTarget;
  const isReleaseMode = cueMode === "release";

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
      {/* Active dummy text target spawned at the cue's coordinates for continuous hold during the phrase and release right after. */}
      <AnimatePresence>
        {activeCue && !isDisabled && (
          <motion.div
            animate={{
              opacity: 1,
              scale: isLockedHold ? 1.04 : 1,
              x: isViolating ? [0, -3, 3, -2, 0] : 0,
            }}
            className="absolute -translate-x-1/2 -translate-y-1/2 select-none"
            exit={{ opacity: 0, scale: 0.85 }}
            initial={{ opacity: 0, scale: 0.78 }}
            key={activeCue.id}
            ref={targetElementReference}
            style={{
              left: `${activeCue.xPercent}%`,
              top: `${activeCue.yPercent}%`,
            }}
            transition={{
              opacity: { duration: 0.16, ease: "easeOut" },
              scale: { duration: 0.16, ease: "easeOut" },
              x: isViolating
                ? { duration: 0.24, repeat: Infinity }
                : { duration: 0.12 },
            }}
          >
            {/* Expanding radar ring signaling when the player needs to move onto the target or move off it. */}
            {!isLockedHold && (
              <motion.span
                animate={{ opacity: [0.65, 0], scale: [1, 1.45] }}
                className={`pointer-events-none absolute inset-0 rounded-xl border-2 ${
                  isReleaseMode && !isViolating
                    ? "border-amber-400"
                    : "border-rose-500"
                }`}
                transition={{
                  duration: isViolating ? 0.5 : 0.9,
                  ease: "easeOut",
                  repeat: Infinity,
                }}
              />
            )}

            {/* Paper Mario x Operation: Tango target plaque communicating hold vs. locked vs. stop-hovering states. */}
            <div
              className={`relative min-w-[158px] overflow-hidden rounded-xl border-2 border-[#1b1726] px-3 py-2 shadow-[4px_4px_0_#1b1726] transition-colors ${
                isLockedHold
                  ? "bg-emerald-50 ring-2 ring-emerald-400"
                  : isReleaseMode
                    ? isViolating
                      ? "bg-rose-50 ring-2 ring-rose-500"
                      : "bg-amber-50 ring-2 ring-amber-400"
                    : "bg-[#fff8eb] ring-2 ring-rose-500/80"
              }`}
            >
              <div className="relative flex items-center gap-2">
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 border-[#1b1726] text-white ${
                    isLockedHold
                      ? "bg-emerald-500"
                      : isReleaseMode && !isViolating
                        ? "bg-amber-500"
                        : "bg-rose-500"
                  }`}
                >
                  {isReleaseMode ? (
                    <MoveUpRight className="h-3.5 w-3.5" />
                  ) : (
                    <Crosshair className="h-3.5 w-3.5" />
                  )}
                </span>
                <div className="min-w-0">
                  <p
                    className={`text-[9px] font-black tracking-[0.14em] uppercase ${
                      isLockedHold
                        ? "text-emerald-700"
                        : isReleaseMode && !isViolating
                          ? "text-amber-700"
                          : "text-rose-700"
                    }`}
                  >
                    {isReleaseMode
                      ? isViolating
                        ? "Move Laser Off!"
                        : "Stop Hovering!"
                      : isLockedHold
                        ? "Keep Holding..."
                        : isViolating
                          ? "Hold Laser Here!"
                          : "Hold Laser"}
                  </p>
                  <p className="truncate text-xs font-black text-[#1b1726]">
                    {activeCue.label}
                  </p>
                </div>
              </div>

              {/* Bottom speech-window progress bar showing how much highlighted text remains before the player should release. */}
              <div className="relative mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#1b1726]/15">
                <div
                  className={`h-full transition-[width,background-color] duration-100 ${
                    isLockedHold
                      ? "bg-emerald-500"
                      : isReleaseMode
                        ? "bg-amber-500"
                        : "bg-rose-500"
                  }`}
                  style={{ width: `${remainingWindowRatio * 100}%` }}
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Brief floating confirmation pop showing "Pointed!" or "Missed!" at the resolved cue's coordinates. */}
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
              left: `${visibleResolution.cue.xPercent}%`,
              top: `${visibleResolution.cue.yPercent}%`,
            }}
            transition={{ duration: 0.22, ease: "easeOut" }}
          >
            {visibleResolution.status === "completed" ? (
              <>
                <Check className="h-3.5 w-3.5 stroke-[3]" />
                <span>Pointed!</span>
              </>
            ) : (
              <>
                <X className="h-3.5 w-3.5 stroke-[3]" />
                <span>Missed!</span>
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
