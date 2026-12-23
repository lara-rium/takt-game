// Import motion from motion/react so the seated crowd bobs, slouches, or perks up by mood.
import { motion } from "motion/react";
// Import AudienceMood from shared types so mood values match the rest of the game engine.
import type { AudienceMood } from "../../types";

// Props accepted by the foreground back-of-head audience component.
interface AudienceCutoutsProps {
  // Current mood controlling animation tempo, vertical posture, and suspicion tension.
  audienceMood?: AudienceMood;
}

// Distinct back-of-head hairstyle variants giving the bank exec crowd Paper Mario personality.
type HairStyle = "bald" | "bob" | "bun" | "curly" | "pompadour" | "short" | "spiky";

// Typed definition for a single seated crowd cutout; keys are ordered alphabetically.
interface AudienceMember {
  // Optional glasses temple arms peeking past the ears from behind.
  hasGlasses?: boolean;
  // Optional security earpiece coil for subtle bank-HQ humor.
  hasSecurityEarpiece?: boolean;
  // Hair silhouette drawn atop the back of the head.
  hairStyle: HairStyle;
  // Fill color for the executive's hair or scalp silhouette.
  hairTone: string;
  // Horizontal center coordinate inside the 1200x230 audience SVG viewBox.
  horizontalCenter: number;
  // Fill color for the back of the suit jacket/shoulders.
  jacketTone: string;
  // Per-member phase delay in seconds so the crowd never bounces in robotic unison.
  phaseDelay: number;
  // Uniform scale multiplier to separate back-row depth from larger front-row silhouettes.
  scale: number;
  // Vertical offset adjusting individual seating height.
  verticalOffset: number;
}

// Back row of executives seated directly below the stage footlights (smaller scale, slightly higher).
const backRowMembers: AudienceMember[] = [
  { hairStyle: "short", hairTone: "#231c33", horizontalCenter: 95, jacketTone: "#2a233d", phaseDelay: 0.1, scale: 0.84, verticalOffset: 42 },
  { hairStyle: "bun", hairTone: "#35263f", horizontalCenter: 220, jacketTone: "#252940", phaseDelay: 0.5, scale: 0.84, verticalOffset: 40 },
  { hairStyle: "bald", hairTone: "#c49c85", horizontalCenter: 350, hasGlasses: true, jacketTone: "#2c243a", phaseDelay: 0.25, scale: 0.85, verticalOffset: 44 },
  { hairStyle: "pompadour", hairTone: "#261f38", horizontalCenter: 485, jacketTone: "#232a3d", phaseDelay: 0.7, scale: 0.84, verticalOffset: 38 },
  { hairStyle: "bob", hairTone: "#3b283b", horizontalCenter: 615, jacketTone: "#2d2238", phaseDelay: 0.35, scale: 0.84, verticalOffset: 42 },
  { hairStyle: "spiky", hairTone: "#202336", horizontalCenter: 745, hasSecurityEarpiece: true, jacketTone: "#1f2436", phaseDelay: 0.6, scale: 0.85, verticalOffset: 40 },
  { hairStyle: "curly", hairTone: "#2d2138", horizontalCenter: 880, hasGlasses: true, jacketTone: "#2b253d", phaseDelay: 0.15, scale: 0.84, verticalOffset: 41 },
  { hairStyle: "short", hairTone: "#3a344d", horizontalCenter: 1010, jacketTone: "#262238", phaseDelay: 0.45, scale: 0.85, verticalOffset: 43 },
  { hairStyle: "bun", hairTone: "#251d33", horizontalCenter: 1125, jacketTone: "#2a243b", phaseDelay: 0.8, scale: 0.83, verticalOffset: 40 },
];

// Front row seated closest to the camera (larger, darker foreground silhouettes framing the bottom edge).
const frontRowMembers: AudienceMember[] = [
  { hairStyle: "bob", hairTone: "#1b1429", horizontalCenter: 45, jacketTone: "#181426", phaseDelay: 0.2, scale: 1.04, verticalOffset: 78 },
  { hairStyle: "bald", hairTone: "#9e7a69", horizontalCenter: 175, hasGlasses: true, jacketTone: "#1b172b", phaseDelay: 0.65, scale: 1.05, verticalOffset: 82 },
  { hairStyle: "curly", hairTone: "#1e162e", horizontalCenter: 310, jacketTone: "#171829", phaseDelay: 0.1, scale: 1.06, verticalOffset: 76 },
  { hairStyle: "short", hairTone: "#241d36", horizontalCenter: 450, hasSecurityEarpiece: true, jacketTone: "#151929", phaseDelay: 0.5, scale: 1.05, verticalOffset: 80 },
  { hairStyle: "bun", hairTone: "#21162b", horizontalCenter: 585, jacketTone: "#1b1529", phaseDelay: 0.3, scale: 1.04, verticalOffset: 77 },
  { hairStyle: "pompadour", hairTone: "#1c172b", horizontalCenter: 720, hasGlasses: true, jacketTone: "#19182b", phaseDelay: 0.75, scale: 1.05, verticalOffset: 76 },
  { hairStyle: "spiky", hairTone: "#221b33", horizontalCenter: 860, jacketTone: "#1c1629", phaseDelay: 0.4, scale: 1.05, verticalOffset: 80 },
  { hairStyle: "bob", hairTone: "#1d152b", horizontalCenter: 995, jacketTone: "#181629", phaseDelay: 0.85, scale: 1.04, verticalOffset: 78 },
  { hairStyle: "short", hairTone: "#261f38", horizontalCenter: 1140, jacketTone: "#1a1529", phaseDelay: 0.25, scale: 1.05, verticalOffset: 81 },
];

// Renders a single hairstyle silhouette seen from behind so each crowd member is instantly distinct.
function AudienceHair({
  hairStyle,
  hairTone,
  rimHighlight,
}: {
  hairStyle: HairStyle;
  hairTone: string;
  rimHighlight: string;
}) {
  if (hairStyle === "bald") {
    // Shiny bald dome with side fringe and warm stage rim light reflecting off the top.
    return (
      <g>
        <circle cx="0" cy="48" fill={hairTone} r="31" stroke="#110c1c" strokeWidth="4" />
        <path
          d="M-30 52 C-26 68 26 68 30 52 C27 61 18 65 0 65 C-18 65 -27 61 -30 52 Z"
          fill="#2d263d"
        />
        <path
          d="M-14 27 Q0 21 14 27"
          fill="none"
          stroke={rimHighlight}
          strokeLinecap="round"
          strokeWidth="3.5"
        />
      </g>
    );
  }

  if (hairStyle === "bun") {
    // Neat top knot / executive bun viewed from the back.
    return (
      <g>
        <circle cx="0" cy="14" fill={hairTone} r="14" stroke="#110c1c" strokeWidth="4" />
        <circle cx="0" cy="49" fill={hairTone} r="32" stroke="#110c1c" strokeWidth="4" />
        <path
          d="M-18 27 Q0 19 18 27"
          fill="none"
          stroke={rimHighlight}
          strokeLinecap="round"
          strokeWidth="3"
        />
      </g>
    );
  }

  if (hairStyle === "bob") {
    // Crisp chin-length bob flaring gently around the collar from behind.
    return (
      <path
        d="M-34 74 C-38 42 -26 17 0 17 C26 17 38 42 34 74 C22 79 -22 79 -34 74 Z"
        fill={hairTone}
        stroke="#110c1c"
        strokeLinejoin="round"
        strokeWidth="4"
      />
    );
  }

  if (hairStyle === "curly") {
    // Rounded cloud of curls framing the back of the head.
    return (
      <path
        d="M-32 62 C-42 52 -38 30 -24 25 C-18 12 18 12 24 25 C38 30 42 52 32 62 C26 75 -26 75 -32 62 Z"
        fill={hairTone}
        stroke="#110c1c"
        strokeLinejoin="round"
        strokeWidth="4"
      />
    );
  }

  if (hairStyle === "pompadour") {
    // Tall swept-back executive coiffure peaking asymmetrically above the crown.
    return (
      <path
        d="M-30 56 C-34 32 -24 12 4 12 C28 12 36 30 30 56 C24 72 -24 72 -30 56 Z"
        fill={hairTone}
        stroke="#110c1c"
        strokeLinejoin="round"
        strokeWidth="4"
      />
    );
  }

  if (hairStyle === "spiky") {
    // Sharp triangular tufts evoking classic Paper Mario NPC silhouettes.
    return (
      <path
        d="M-30 58 L-34 34 L-20 38 L-14 14 L0 26 L14 14 L20 38 L34 34 L30 58 C24 73 -24 73 -30 58 Z"
        fill={hairTone}
        stroke="#110c1c"
        strokeLinejoin="round"
        strokeWidth="4"
      />
    );
  }

  // Default tidy corporate crop viewed from behind.
  return (
    <circle cx="0" cy="48" fill={hairTone} r="31" stroke="#110c1c" strokeWidth="4" />
  );
}

// Renders one seated audience paper cutout facing away from the camera toward the stage.
function AudienceMemberCutout({
  audienceMood,
  member,
  rimHighlight,
}: {
  audienceMood: AudienceMood;
  member: AudienceMember;
  rimHighlight: string;
}) {
  // Mood-driven Paper Mario motion: engaged bobs happily, bored slouches down, suspicious perks up & glances around.
  const animationKeyframes =
    audienceMood === "suspicious"
      ? { rotate: [-2.8, 2.8, -2.8], y: [-6, -11, -6] }
      : audienceMood === "bored"
        ? { rotate: [-1.2, 1.2, -1.2], y: [8, 12, 8] }
        : { rotate: [-0.8, 0.8, -0.8], y: [0, -6, 0] };

  // Tempo tightens when suspicious and drags lazily when bored.
  const animationDuration =
    audienceMood === "suspicious" ? 1.1 : audienceMood === "bored" ? 3.8 : 2.2;

  return (
    // Outer <g> positions and scales the seat cleanly inside the shared audience SVG coordinate system.
    <g
      transform={`translate(${member.horizontalCenter} ${member.verticalOffset}) scale(${member.scale})`}
    >
      {/* Animated inner <motion.g> pivots from the shoulders so heads bob without detaching from the bottom edge. */}
      <motion.g
        animate={animationKeyframes}
        transition={{
          delay: member.phaseDelay,
          duration: animationDuration,
          ease: "easeInOut",
          repeat: Infinity,
        }}
      >
        {/* Broad tailored suit shoulders seen from behind, anchored well past the bottom edge so bouncing never exposes gaps. */}
        <path
          d="M-66 190 L-60 112 C-58 92 -34 83 -14 82 L14 82 C34 83 58 92 60 112 L66 190 Z"
          fill={member.jacketTone}
          stroke="#0f0a1a"
          strokeLinejoin="round"
          strokeWidth="4.5"
        />
        {/* Crisp stage rim-light trace along the upper shoulders reflecting the bright spotlight ahead. */}
        <path
          d="M-54 102 C-48 89 -28 84 -14 83 M14 83 C28 84 48 89 54 102"
          fill="none"
          opacity="0.55"
          stroke={rimHighlight}
          strokeLinecap="round"
          strokeWidth="3"
        />

        {/* Crisp shirt collar peeking cleanly above the back of the suit jacket. */}
        <path
          d="M-18 82 L18 82 L13 94 L-13 94 Z"
          fill="#d9d4e3"
          stroke="#0f0a1a"
          strokeLinejoin="round"
          strokeWidth="3"
        />

        {/* Back of ears poking out symmetrically from the silhouette. */}
        <circle cx="-32" cy="52" fill="#8f6c5d" r="6" stroke="#0f0a1a" strokeWidth="3.5" />
        <circle cx="32" cy="52" fill="#8f6c5d" r="6" stroke="#0f0a1a" strokeWidth="3.5" />

        {/* Optional glasses temple arms extending around the ears for visual variety. */}
        {member.hasGlasses && (
          <g stroke="#d4cee3" strokeLinecap="round" strokeWidth="2.6">
            <line x1="-36" x2="-26" y1="49" y2="49" />
            <line x1="26" x2="36" y1="49" y2="49" />
          </g>
        )}

        {/* Optional bank security translucent coiled earpiece dropping down behind the right ear. */}
        {member.hasSecurityEarpiece && (
          <path
            d="M32 56 C38 62 29 67 35 73 C39 77 31 82 28 87"
            fill="none"
            stroke="#94a3b8"
            strokeLinecap="round"
            strokeWidth="2.5"
          />
        )}

        {/* Back-of-head hair silhouette rendered above the collar and ears. */}
        <AudienceHair
          hairStyle={member.hairStyle}
          hairTone={member.hairTone}
          rimHighlight={rimHighlight}
        />
      </motion.g>
    </g>
  );
}

// Foreground theater crowd viewed strictly from behind, matching Paper Mario: TTYD's battle audience framing.
export function AudienceCutouts({ audienceMood = "engaged" }: AudienceCutoutsProps) {
  // Rim highlight shifts from cool projector-white to nervous alert crimson when the crowd grows suspicious.
  const rimHighlight = audienceMood === "suspicious" ? "#fb7185" : "#cbd5e1";

  return (
    // Full-width bottom overlay; pointer-events-none ensures the crowd never blocks clicks on the stage or presentation.
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-[23%] select-none">
      {/* Preserve bottom-mid alignment and slice edges horizontally so seats fill ultra-wide screens seamlessly. */}
      <svg
        aria-label="Audience watching the presentation from the front rows"
        className="h-full w-full overflow-visible"
        preserveAspectRatio="xMidYMax slice"
        viewBox="0 0 1200 225"
      >
        {/* Back row painted first so the nearer front row overlaps them with natural theater depth. */}
        <g>
          {backRowMembers.map((member, seatIndex) => (
            <AudienceMemberCutout
              audienceMood={audienceMood}
              key={`back-${seatIndex}`}
              member={member}
              rimHighlight={rimHighlight}
            />
          ))}
        </g>

        {/* Front row painted closest to the camera along the bottom lip of the screen. */}
        <g>
          {frontRowMembers.map((member, seatIndex) => (
            <AudienceMemberCutout
              audienceMood={audienceMood}
              key={`front-${seatIndex}`}
              member={member}
              rimHighlight={rimHighlight}
            />
          ))}
        </g>
      </svg>
    </div>
  );
}
