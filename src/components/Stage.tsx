// Import motion from motion/react to sprint the security guard across the stage and trigger impact shake on capture.
import { motion } from "motion/react";
// Import React hooks and ReactNode so Stage can time the sprint-to-grab transition and host the live presentation component.
import { type ReactNode, useEffect, useState } from "react";
// Import SuspicionSnapshot and SuspicionTrigger so the stage forwards live speech-bubble and crowd reaction signals.
import type {
  SuspicionSnapshot,
  SuspicionTrigger,
} from "../hooks/useSuspicionEngine";
// Import shared game types so stage lighting and foreground crowd react to live game state.
import type { AudienceMood, GamePhase } from "../types";
// Import stage subcomponents in alphabetical order.
import { AudienceCutouts, type SuspicionTier } from "./stage/AudienceCutouts";
import { ProjectionCurtain } from "./stage/ProjectionCurtain";
import { ProtagonistCutout } from "./stage/ProtagonistCutout";
import {
  type GuardCatchPhase,
  SecurityGuardCutout,
} from "./stage/SecurityGuardCutout";

// Props accepted by the corporate keynote stage; keys are ordered alphabetically.
export interface StageProps {
  // Current crowd mood driving foreground audience motion and subtle tension lighting.
  audienceMood?: AudienceMood;
  // False before the first typed character so slide waves wait until the keynote actually starts.
  hasStarted?: boolean;
  // True once suspicion exhausts its mercy buffer so bank security sprints across the stage and catches the presenter.
  isCaught?: boolean;
  // True when an accidental terminal leak flashes on the projection curtain, startling the room.
  isSlideGlitching?: boolean;
  // Latest engine trigger differentiating steady flow, awkward pauses, typos, and 100% overload.
  lastTrigger?: SuspicionTrigger;
  // Monotonic typo count triggering snappy grumpy/suspicious shockwaves across the seated crowd.
  mistakeCount?: number;
  // Current run phase enabling standing ovations on win and security lockdown on game over.
  phase?: GamePhase;
  // Presentation content projected onto the motorized curtain behind the presenter.
  presentation?: ReactNode;
  // Active slide index triggering subtle auditorium reaction waves whenever a new slide appears.
  slideIndex?: number;
  // Suspicion meter from 0 to 100 passed down to the presenter, security guard, and stage tension glow.
  suspicion?: number;
  // Optional live suspicion snapshot forwarded to AudienceCutouts to power overhead crowd speech bubbles.
  suspicionSnapshot?: SuspicionSnapshot;
}

// Horizontal stage left-percent where the security guard plants their feet right beside the presenter on capture.
const GUARD_CAUGHT_LEFT_PERCENT = 17.5;
// Horizontal stage left-percent where the security guard stands watch symmetrically opposite the presenter.
const GUARD_IDLE_LEFT_PERCENT = 73.5;
// Duration in milliseconds of the guard's sprint across the stage before arriving to grab the presenter.
const GUARD_RUN_DURATION_MILLISECONDS = 520;

// Recessed ceiling track-light fixture centers across the corporate auditorium soffit.
const ceilingLightPositions = [185, 420, 680, 940, 1085];

// Converging stage-riser seam pairs [topX, bottomX] giving the modern keynote platform 2.5D perspective depth.
const stagePanelLines: Array<[number, number]> = [
  [180, 80],
  [330, 270],
  [480, 460],
  [600, 600],
  [720, 740],
  [870, 930],
  [1020, 1120],
];

// Vertical acoustic wood-slat X positions decorating the left and right corporate architectural wing pillars.
const wingSlatPositions = [14, 30, 46, 62];

// Paper Mario–style 2.5D corporate bank keynote auditorium viewed from behind the audience looking forward.
export function Stage({
  audienceMood = "engaged",
  hasStarted = false,
  isCaught = false,
  isSlideGlitching = false,
  lastTrigger = "steady",
  mistakeCount = 0,
  phase = "playing",
  presentation,
  slideIndex = 0,
  suspicion = 0,
  suspicionSnapshot,
}: StageProps) {
  // Scale subtle crimson vignette opacity with suspicion so rising panic reads across the room.
  const tensionOpacity = Math.min(0.28, (suspicion / 100) * 0.28);
  // Quantize raw suspicion into 4 discrete bands so memoized AudienceCutouts skips 60fps re-renders between thresholds.
  const suspicionTier: SuspicionTier =
    suspicion >= 80 ? 3 : suspicion >= 55 ? 2 : suspicion >= 25 ? 1 : 0;

  // Sequences the catch animation into sprint ("running") followed by impact/grab ("grabbed") so stage shake and presenter shock land on arrival.
  const [guardCatchPhase, setGuardCatchPhase] =
    useState<GuardCatchPhase>("idle");

  // Starts the sprint immediately when busted and flips to "grabbed" the instant the guard reaches the presenter; resets cleanly on replay.
  useEffect(() => {
    if (!isCaught) {
      setGuardCatchPhase("idle");
      return;
    }

    setGuardCatchPhase("running");
    const arrivalTimerId = window.setTimeout(() => {
      setGuardCatchPhase("grabbed");
    }, GUARD_RUN_DURATION_MILLISECONDS);

    return () => window.clearTimeout(arrivalTimerId);
  }, [isCaught]);

  // Guard stays firmly at their right-side post during gameplay and sprints straight to the presenter only on capture.
  const guardLeftPercent = isCaught
    ? GUARD_CAUGHT_LEFT_PERCENT
    : GUARD_IDLE_LEFT_PERCENT;
  // True only after the guard finishes sprinting across the stage and actually grabs the presenter's shoulder.
  const hasGrabbedPresenter = guardCatchPhase === "grabbed";

  return (
    // Relative auditorium container filling the viewport with a crisp Paper Mario impact shake the instant the guard arrives and grabs the player.
    <motion.section
      animate={
        hasGrabbedPresenter
          ? { x: [0, -8, 8, -5, 4, 0], y: [0, 3, -3, 2, 0] }
          : { x: 0, y: 0 }
      }
      aria-label="Corporate keynote stage"
      className="relative h-full w-full overflow-hidden bg-[#161c2c]"
      transition={{ duration: 0.36 }}
    >
      {/* Cool navy-slate corporate auditorium back wall with subtle architectural panel seams and soft ceiling wash. */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_56%_32%,#2b3957_0%,#1c253b_55%,#111626_100%)]" />
      <div
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            "repeating-linear-gradient(90deg, transparent 0 88px, rgba(12,16,28,0.7) 88px 91px), repeating-linear-gradient(0deg, transparent 0 74px, rgba(12,16,28,0.35) 74px 76px)",
        }}
      />

      {/* Crisp corporate LED downlight beam illuminating the presenter from the ceiling track without washing out slides. */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 h-full w-full"
        preserveAspectRatio="none"
        viewBox="0 0 1200 700"
      >
        <defs>
          {/* Cool-white conference spotlight gradient fading down onto the presenter's stand spot. */}
          <linearGradient id="presenter-downlight" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.22" />
            <stop offset="72%" stopColor="#bae6fd" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#bae6fd" stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon fill="url(#presenter-downlight)" points="168,36 218,36 355,565 45,565" />
      </svg>

      {/* Modern carpeted corporate keynote riser with brushed-steel edge trim and crisp LED accent strip. */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-[11.5%] z-10 h-[24%] w-full"
        preserveAspectRatio="none"
        viewBox="0 0 1200 220"
      >
        {/* Perspective dark slate-navy stage platform deck replacing theater floorboards. */}
        <polygon
          fill="#354059"
          points="85,12 1115,12 1200,132 0,132"
          stroke="#141824"
          strokeWidth="5"
        />
        {/* Soft conference downlight reflection pool brightening the center deck. */}
        <ellipse cx="560" cy="78" fill="#6478a1" opacity="0.34" rx="460" ry="42" />

        {/* Subtle modular carpet-tile perspective seams keeping crisp 2.5D depth. */}
        <g stroke="#242c40" strokeWidth="2.5">
          {stagePanelLines.map(([topCoordinate, bottomCoordinate], panelIndex) => (
            <line
              key={panelIndex}
              x1={topCoordinate}
              x2={bottomCoordinate}
              y1="14"
              y2="132"
            />
          ))}
          {/* Horizontal modular riser seam line across the platform. */}
          <line opacity="0.65" x1="48" x2="1152" y1="68" y2="68" />
        </g>

        {/* Sleek dark-charcoal front stage riser fascia separating the platform from the seating rows. */}
        <rect
          fill="#1f2738"
          height="32"
          stroke="#141824"
          strokeWidth="5"
          width="1200"
          x="0"
          y="132"
        />
        {/* Modern corporate teal-white LED trim strip running cleanly along the top edge of the stage riser. */}
        <line
          opacity="0.9"
          stroke="#5eead4"
          strokeWidth="4"
          x1="0"
          x2="1200"
          y1="135"
          y2="135"
        />
        {/* Soft upward LED lip glow kissing the front edge of the stage carpet. */}
        <rect fill="#5eead4" height="7" opacity="0.16" width="1200" x="0" y="125" />

        {/* Dark conference seating floor below the stage riser. */}
        <rect fill="#0e1320" height="60" width="1200" x="0" y="164" />
      </svg>

      {/* Pull-down motorized projection screen centered cleanly between the presenter on the left and the security guard on the right. */}
      <div className="absolute top-[7.5%] right-[21%] bottom-[32%] left-[25.5%] z-10">
        <ProjectionCurtain presentation={presentation} />
      </div>

      {/* Presenter cutout standing firmly on the left-side keynote riser, jolting in shock the instant security grabs their shoulder. */}
      <div className="pointer-events-none absolute bottom-[20%] left-[5.5%] z-20 h-[52%] w-[21%]">
        <ProtagonistCutout isCaught={hasGrabbedPresenter} suspicion={suspicion} />
      </div>

      {/* Bank security personnel posted on the right wing who sprints straight across to catch the presenter on bust (and snaps back instantly on replay). */}
      <motion.div
        animate={{ left: `${guardLeftPercent}%` }}
        className="pointer-events-none absolute bottom-[20%] z-[25] h-[54%] w-[22%]"
        initial={{ left: `${GUARD_IDLE_LEFT_PERCENT}%` }}
        transition={
          isCaught
            ? {
                duration: GUARD_RUN_DURATION_MILLISECONDS / 1000,
                ease: [0.22, 0.85, 0.36, 1],
              }
            : { duration: 0 }
        }
      >
        <SecurityGuardCutout
          catchPhase={guardCatchPhase}
          suspicion={suspicion}
        />
      </motion.div>

      {/* Left modern corporate auditorium architectural pillar with warm acoustic wood slats and vertical LED cove strip. */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-20 h-full w-[7%]"
        preserveAspectRatio="none"
        viewBox="0 0 90 700"
      >
        {/* Solid architectural side baffle framing the left edge of the auditorium. */}
        <rect
          fill="#222a3d"
          height="700"
          stroke="#121622"
          strokeWidth="5"
          width="82"
          x="0"
          y="0"
        />
        {/* Modern corporate vertical walnut acoustic slats mounted on the side wall. */}
        {wingSlatPositions.map((slatPosition) => (
          <rect
            fill="#8c6244"
            height="660"
            key={slatPosition}
            stroke="#141824"
            strokeWidth="2.5"
            width="9"
            x={slatPosition}
            y="24"
          />
        ))}
        {/* Crisp recessed architectural LED light strip along the inner pillar reveal. */}
        <rect fill="#99f6e4" height="700" opacity="0.7" width="4" x="78" y="0" />
      </svg>

      {/* Right mirrored corporate auditorium architectural pillar balancing the conference hall framing. */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-20 h-full w-[7%]"
        preserveAspectRatio="none"
        viewBox="0 0 90 700"
      >
        <rect
          fill="#222a3d"
          height="700"
          stroke="#121622"
          strokeWidth="5"
          width="82"
          x="8"
          y="0"
        />
        {wingSlatPositions.map((slatPosition) => (
          <rect
            fill="#8c6244"
            height="660"
            key={slatPosition}
            stroke="#141824"
            strokeWidth="2.5"
            width="9"
            x={slatPosition + 5}
            y="24"
          />
        ))}
        <rect fill="#99f6e4" height="700" opacity="0.7" width="4" x="8" y="0" />
      </svg>

      {/* Sleek corporate acoustic ceiling soffit with recessed LED track spotlights replacing the theater valance. */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[5.5%] w-full"
        preserveAspectRatio="none"
        viewBox="0 0 1200 46"
      >
        {/* Dark matte aluminum ceiling header beam spanning the top of the conference hall. */}
        <rect
          fill="#1b2233"
          height="36"
          stroke="#101420"
          strokeWidth="4"
          width="1200"
          x="0"
          y="0"
        />
        {/* Subtle brushed-metal underside trim line separating ceiling soffit from the wall below. */}
        <line stroke="#475569" strokeWidth="2.5" x1="0" x2="1200" y1="34" y2="34" />
        {/* Recessed conference ceiling spotlight cans gleaming subtly along the soffit. */}
        {ceilingLightPositions.map((fixtureCenter) => (
          <g key={fixtureCenter} transform={`translate(${fixtureCenter} 34)`}>
            <rect
              fill="#334155"
              height="9"
              rx="2"
              stroke="#101420"
              strokeWidth="2.5"
              width="34"
              x="-17"
              y="-5"
            />
            <ellipse cx="0" cy="4" fill="#e0f2fe" rx="11" ry="3" />
          </g>
        ))}
      </svg>

      {/* Subtle crimson tension vignette intensifying only as suspicion rises toward 100%. */}
      <div
        className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300"
        style={{
          background:
            "radial-gradient(circle at 50% 45%, transparent 48%, rgba(225, 29, 72, 0.85) 100%)",
          opacity: tensionOpacity,
        }}
      />

      {/* Seated foreground audience viewed from behind, reacting per person with live speech bubbles. */}
      <AudienceCutouts
        audienceMood={audienceMood}
        hasStarted={hasStarted}
        isSlideGlitching={isSlideGlitching}
        lastTrigger={lastTrigger}
        mistakeCount={mistakeCount}
        phase={phase}
        slideIndex={slideIndex}
        suspicionSnapshot={suspicionSnapshot}
        suspicionTier={suspicionTier}
      />
    </motion.section>
  );
}
