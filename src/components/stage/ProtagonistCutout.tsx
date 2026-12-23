// Import motion from motion/react for Paper Mario springy idle breathing and 2.5D sway.
import { motion } from "motion/react";

// Props for the protagonist stage cutout; keys are ordered alphabetically.
interface ProtagonistCutoutProps {
  // True once the security guard busts the player so the presenter recoils in comic shock.
  isCaught?: boolean;
  // Current suspicion meter from 0 to 100; values >= 65 show a nervous comic sweat drop.
  suspicion?: number;
}

// Gender-neutral undercover hacker presenter rendered as a 2.5D Paper Mario paper cutout holding takt.
export function ProtagonistCutout({
  isCaught = false,
  suspicion = 0,
}: ProtagonistCutoutProps) {
  // Flag nervous posture once suspicion crosses two-thirds; skips extra state hooks.
  const isNervous = suspicion >= 65;

  return (
    // Animated wrapper anchored at the character's feet (origin-bottom) so breathing squashes upward naturally.
    // Caught state snaps into a surprised backward recoil while calm posture stays stiff and composed.
    <motion.div
      animate={
        isCaught
          ? { rotate: -7, scaleY: 0.96, x: -10, y: -6 }
          : {
              rotate: isNervous ? [-1.4, 1.4, -1.4] : [-0.25, 0.25, -0.25],
              scaleY: isNervous ? [1, 0.985, 1] : [1, 1.008, 1],
              x: 0,
              y: isNervous ? [0, -2, 0] : [0, -1.5, 0],
            }
      }
      className="relative flex h-full w-full items-end justify-center select-none"
      style={{ originY: 1 }}
      transition={
        isCaught
          ? { damping: 14, stiffness: 280, type: "spring" }
          : {
              duration: isNervous ? 0.9 : 3.4,
              ease: "easeInOut",
              repeat: Infinity,
            }
      }
    >
      {/* Inline vector cutout; viewBox defines a crisp character coordinate space scaling cleanly at any stage height. */}
      <svg
        aria-label="Presenter holding takt on stage"
        className="h-full max-w-full w-auto overflow-visible"
        viewBox="0 0 220 340"
      >
        <defs>
          {/* Paper Mario sticker filter: dilates the alpha silhouette into a uniform cream cardstock border + hard shadow. */}
          <filter
            height="128%"
            id="protagonist-paper-cutout"
            width="136%"
            x="-18%"
            y="-10%"
          >
            {/* Expand outer silhouette by 4.5px to form the physical white cardstock edge. */}
            <feMorphology
              in="SourceAlpha"
              operator="dilate"
              radius="4.5"
              result="expandedAlpha"
            />
            {/* Fill the expanded silhouette with warm off-white paper color. */}
            <feFlood floodColor="#fffdf7" result="paperColor" />
            {/* Clip paperColor to the expanded alpha outline so it hugs the character cleanly. */}
            <feComposite
              in="paperColor"
              in2="expandedAlpha"
              operator="in"
              result="paperBorder"
            />
            {/* Cast a crisp unblurred 2.5D theater cutout shadow behind the sticker. */}
            <feDropShadow
              dx="6"
              dy="8"
              floodColor="#140f21"
              floodOpacity="0.45"
              result="cutoutShadow"
              stdDeviation="0"
            />
            {/* Stack shadow, cardstock border, and original character artwork in paint order. */}
            <feMerge>
              <feMergeNode in="cutoutShadow" />
              <feMergeNode in="paperBorder" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Grounded contact shadow ellipse resting on the wooden floorboards beneath the sneakers. */}
        <ellipse
          cx="104"
          cy="322"
          fill="#1b1124"
          opacity="0.38"
          rx="58"
          ry="11"
        />

        {/* Entire character artwork wrapped in the Paper Mario sticker filter so limbs and takt share one unified cutout edge. */}
        <g filter="url(#protagonist-paper-cutout)">
          {/* Layered nape-length back hair giving a tousled, gender-neutral silhouette. */}
          <path
            d="M72 60 C66 76 68 96 76 108 L86 105 L124 105 L134 108 C142 96 144 76 138 60 Z"
            fill="#232942"
            stroke="#1b1726"
            strokeLinejoin="round"
            strokeWidth="4"
          />

          {/* Left leg and trouser (viewer's left) planted firmly on the stage. */}
          <path
            d="M80 226 L75 304 L97 304 L103 234 Z"
            fill="#1e2233"
            stroke="#1b1726"
            strokeLinejoin="round"
            strokeWidth="4"
          />
          {/* Right leg and trouser (viewer's right) angled slightly outward in a relaxed keynote stance. */}
          <path
            d="M107 234 L114 304 L136 304 L130 226 Z"
            fill="#252a3f"
            stroke="#1b1726"
            strokeLinejoin="round"
            strokeWidth="4"
          />

          {/* Left minimalist sneaker (low-key hacker tell paired with corporate blazer). */}
          <path
            d="M68 302 C68 294 78 293 97 295 L100 315 L63 315 C61 310 64 305 68 302 Z"
            fill="#f5f3ec"
            stroke="#1b1726"
            strokeLinejoin="round"
            strokeWidth="4"
          />
          <path d="M65 310 L98 310" stroke="#2dd4bf" strokeWidth="3.5" />

          {/* Right minimalist sneaker matching the left. */}
          <path
            d="M113 295 C132 293 144 295 147 303 C150 307 151 311 149 315 L112 315 Z"
            fill="#f5f3ec"
            stroke="#1b1726"
            strokeLinejoin="round"
            strokeWidth="4"
          />
          <path d="M114 310 L147 310" stroke="#2dd4bf" strokeWidth="3.5" />

          {/* Presenting arm (viewer's right) gestures casually toward the slides, or jolts up in surrender when caught by security. */}
          <g transform={isCaught ? "rotate(-28 138 150)" : undefined}>
            <path
              d="M136 144 C156 150 172 140 184 126 L194 139 C178 159 158 172 136 168 Z"
              fill="#2b324b"
              stroke="#1b1726"
              strokeLinejoin="round"
              strokeWidth="4"
            />
            {/* Open presenting hand with relaxed fingers pointing toward the slide screen. */}
            <path
              d="M182 127 C188 117 198 116 202 121 C206 125 202 135 193 141 C187 143 181 136 182 127 Z"
              fill="#efc4a2"
              stroke="#1b1726"
              strokeLinejoin="round"
              strokeWidth="3.5"
            />
          </g>

          {/* Smart-casual tailored charcoal blazer torso passing as a FinTech speaker outfit. */}
          <path
            d="M72 134 C84 125 126 125 138 134 L144 229 L66 229 Z"
            fill="#2b324b"
            stroke="#1b1726"
            strokeLinejoin="round"
            strokeWidth="4"
          />

          {/* Dark slate-teal hoodie/mock-neck layer visible under the open blazer (subtle hacker vibe). */}
          <path
            d="M88 128 L122 128 L119 227 L91 227 Z"
            fill="#1f4d57"
            stroke="#1b1726"
            strokeLinejoin="round"
            strokeWidth="3.5"
          />
          {/* Mock-neck / hidden hoodie collar hugging the neck. */}
          <path
            d="M90 124 C96 118 114 118 120 124 L122 138 C113 143 97 143 88 138 Z"
            fill="#25606c"
            stroke="#1b1726"
            strokeLinejoin="round"
            strokeWidth="3.5"
          />

          {/* Left and right crisp blazer lapels framing the inner shirt. */}
          <path
            d="M88 128 L76 140 L86 154 L79 162 L92 188 L92 128 Z"
            fill="#37405e"
            stroke="#1b1726"
            strokeLinejoin="round"
            strokeWidth="3.5"
          />
          <path
            d="M122 128 L134 140 L124 154 L131 162 L118 188 L118 128 Z"
            fill="#37405e"
            stroke="#1b1726"
            strokeLinejoin="round"
            strokeWidth="3.5"
          />

          {/* Conference lanyard strap draped around the collar holding a fake bank visitor badge. */}
          <path
            d="M94 134 L106 184 L117 134"
            fill="none"
            stroke="#f4d35e"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="3"
          />
          {/* Slightly crooked GUEST badge hanging from the lanyard. */}
          <g transform="rotate(4 106 196)">
            <rect
              fill="#faf7ef"
              height="24"
              rx="3"
              stroke="#1b1726"
              strokeWidth="3"
              width="19"
              x="97"
              y="184"
            />
            <rect fill="#2dd4bf" height="5" width="13" x="100" y="188" />
            <line
              stroke="#1b1726"
              strokeLinecap="round"
              strokeWidth="2.5"
              x1="101"
              x2="112"
              y1="198"
              y2="198"
            />
            <line
              stroke="#6b647d"
              strokeLinecap="round"
              strokeWidth="2"
              x1="101"
              x2="109"
              y1="203"
              y2="203"
            />
          </g>

          {/* Neck connecting torso to head. */}
          <rect
            fill="#e5b48e"
            height="20"
            rx="7"
            stroke="#1b1726"
            strokeWidth="3.5"
            width="18"
            x="96"
            y="108"
          />

          {/* Neutral oval face shape with soft warm tone. */}
          <path
            d="M77 66 C77 44 133 44 133 66 C133 95 123 115 105 115 C87 115 77 95 77 66 Z"
            fill="#efc4a2"
            stroke="#1b1726"
            strokeLinejoin="round"
            strokeWidth="4"
          />

          {/* Subtle wireless comms earpiece tucked behind the viewer's-left ear (barely noticeable to execs). */}
          <circle
            cx="76"
            cy="87"
            fill="#efc4a2"
            r="6"
            stroke="#1b1726"
            strokeWidth="3.5"
          />
          <circle cx="76" cy="88" fill="#2dd4bf" r="2.2" />

          {/* Right ear on the viewer's right side of the head. */}
          <circle
            cx="134"
            cy="87"
            fill="#efc4a2"
            r="6"
            stroke="#1b1726"
            strokeWidth="3.5"
          />

          {/* Eyes widen into panicked cartoon whites with pinpoint pupils on bust; otherwise stay composed keynote eyes. */}
          {isCaught ? (
            <g>
              <circle cx="94" cy="83" fill="#ffffff" r="5.2" stroke="#1b1726" strokeWidth="2.4" />
              <circle cx="116" cy="83" fill="#ffffff" r="5.2" stroke="#1b1726" strokeWidth="2.4" />
              <circle cx="95.5" cy="83" fill="#1b1726" r="2" />
              <circle cx="117.5" cy="83" fill="#1b1726" r="2" />
            </g>
          ) : (
            <g>
              <ellipse cx="94" cy="83" fill="#1b1726" rx="3.2" ry="4" />
              <ellipse cx="116" cy="83" fill="#1b1726" rx="3.2" ry="4" />
              {/* Small catchlights keep the character approachable and clearly the hero; omitting them makes the gaze feel cold or villainous. */}
              <circle cx="95.1" cy="81.6" fill="#ffffff" r="1" />
              <circle cx="117.1" cy="81.6" fill="#ffffff" r="1" />
            </g>
          )}

          {/* Clean modern wireframe glasses tilt slightly askew when jolted by the security guard's shoulder grab. */}
          <g transform={isCaught ? "rotate(6 105 83)" : undefined}>
            <rect
              fill="#e2f7f5"
              fillOpacity="0.22"
              height="14"
              rx="4"
              stroke="#1b1726"
              strokeWidth="2.6"
              width="18"
              x="84"
              y="76"
            />
            <rect
              fill="#e2f7f5"
              fillOpacity="0.22"
              height="14"
              rx="4"
              stroke="#1b1726"
              strokeWidth="2.6"
              width="18"
              x="108"
              y="76"
            />
            <line stroke="#1b1726" strokeWidth="2.6" x1="102" x2="108" y1="82" y2="82" />
          </g>

          {/* Eyebrows shoot up sharply in panic when caught, lift slightly when nervous, and stay level during calm delivery. */}
          <path
            d={
              isCaught
                ? "M85 70 Q92 66 99.5 69"
                : isNervous
                  ? "M86 73.5 Q93 72.5 99.5 70.5"
                  : "M86 73.2 Q93 72.6 99.5 73"
            }
            fill="none"
            stroke="#1b1726"
            strokeLinecap="round"
            strokeWidth="2.8"
          />
          <path
            d={
              isCaught
                ? "M110.5 69 Q118 66 125 70"
                : isNervous
                  ? "M124 73.5 Q117 72.5 110.5 70.5"
                  : "M110.5 73 Q117 72.6 124 73.2"
            }
            fill="none"
            stroke="#1b1726"
            strokeLinecap="round"
            strokeWidth="2.8"
          />

          {/* Open cartoon gasp when caught; otherwise polite keynote smile that flattens into a tight nervous line at high suspicion. */}
          {isCaught ? (
            <ellipse
              cx="105"
              cy="101.5"
              fill="#7f1d1d"
              rx="5.5"
              ry="6.5"
              stroke="#1b1726"
              strokeWidth="2.8"
            />
          ) : (
            <path
              d={isNervous ? "M97.5 100.8 Q105 100.2 112.5 100.8" : "M97 100 Q105 103.5 113 100"}
              fill="none"
              stroke="#1b1726"
              strokeLinecap="round"
              strokeWidth="2.8"
            />
          )}

          {/* Tousled medium-short layered indigo hair with spiky-casual gender-neutral bangs. */}
          <path
            d="M68 78 C64 46 80 30 105 30 C128 30 144 45 141 77 L133 65 C127 59 121 56 115 55 L110 66 C103 66 96 63 91 58 L84 68 C78 72 72 75 68 78 Z"
            fill="#28304d"
            stroke="#1b1726"
            strokeLinejoin="round"
            strokeWidth="4"
          />
          {/* Subtle cool highlight streak along the hair crown for crisp paper-illustration depth. */}
          <path
            d="M86 42 Q105 36 124 44"
            fill="none"
            stroke="#4c5a8a"
            strokeLinecap="round"
            strokeWidth="3"
          />

          {/* Comic sweat drop appearing near the temple when suspicion is high, doubling up in shock if caught. */}
          {(isNervous || isCaught) && (
            <path
              d="M138 56 C138 56 144 65 144 69 C144 73 141 75 138 75 C135 75 132 73 132 69 C132 65 138 56 138 56 Z"
              fill="#67e8f9"
              stroke="#1b1726"
              strokeLinejoin="round"
              strokeWidth="2.8"
            />
          )}
          {isCaught && (
            <path
              d="M62 52 C62 52 56 60 56 64 C56 67 59 69 62 69 C65 69 68 67 68 64 C68 60 62 52 62 52 Z"
              fill="#67e8f9"
              stroke="#1b1726"
              strokeLinejoin="round"
              strokeWidth="2.8"
            />
          )}

          {/* Presenter's right arm (viewer's left) bent slightly out so takt stands clear of the blazer silhouette. */}
          <path
            d="M72 142 C49 152 38 171 45 190 L63 185 C58 174 63 164 78 158 Z"
            fill="#2b324b"
            stroke="#1b1726"
            strokeLinejoin="round"
            strokeWidth="4"
          />

          {/* Flat rear shell of the takt tablet angled slightly so its display stays hidden from the audience. */}
          <g transform="rotate(-14 42 166)">
            {/* Simple matte gunmetal tablet back casing; wider 38x48 proportions read as a handheld tablet rather than a slim clicker, and removing the recessed grip + top accent bar keeps the rear clean. */}
            <rect
              fill="#3c4766"
              height="48"
              rx="5.5"
              stroke="#14111d"
              strokeWidth="3.8"
              width="38"
              x="23"
              y="138"
            />
            {/* Back-shell takt wordmark centered in the exposed upper half above the fingers; dominantBaseline and textAnchor keep it centered across browsers if font metrics vary. */}
            <text
              dominantBaseline="middle"
              fill="#e2e8f0"
              fontFamily="ui-sans-serif, system-ui, sans-serif"
              fontSize="11"
              fontWeight="800"
              letterSpacing="0.04em"
              textAnchor="middle"
              x="42"
              y="157"
            >
              takt
            </text>
            {/* Side tactile gray button preserved on the tablet's right rim; painted after the casing so its outline merges cleanly instead of getting hidden behind the thick casing stroke. */}
            <rect
              fill="#cbd5e1"
              height="10"
              rx="1.5"
              stroke="#14111d"
              strokeWidth="2.2"
              width="4.5"
              x="60"
              y="148"
            />
          </g>

          {/* Fingers wrapping around the lower rear shell of the takt tablet to hold it naturally. */}
          <path
            d="M36 179 C33 174 41 169 49 172 L59 180 C61 187 55 194 46 193 C40 192 37 185 36 179 Z"
            fill="#efc4a2"
            stroke="#1b1726"
            strokeLinejoin="round"
            strokeWidth="3.5"
          />
        </g>
      </svg>
    </motion.div>
  );
}
