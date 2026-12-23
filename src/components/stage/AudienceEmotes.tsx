// AnimatePresence lets comic reaction badges pop out cleanly instead of snapping away; motion drives springy Paper Mario bounce and limb gestures.
import { AnimatePresence, motion } from "motion/react";

// Distinct Paper Mario comic emote symbols shown above individual audience members; ordered alphabetically.
export type AudienceEmoteType =
  | "anger"
  | "clap"
  | "confused"
  | "double-take"
  | "grumble"
  | "security"
  | "sleep"
  | "whisper";

// Expressive silhouette props raised beside a seated cutout so body language reads clearly even from behind.
export type AudienceGestureType =
  | "clap"
  | "coffee"
  | "earpiece"
  | "grump-hand"
  | "notepad";

// Props accepted by AudienceEmoteBubble; ordered alphabetically.
interface AudienceEmoteBubbleProps {
  // Active comic symbol to render, or null when the member has no floating badge.
  emote: AudienceEmoteType | null;
  // Horizontal anchor offset inside the member's local SVG space so whispers lean toward neighbors and security pings sit over the right ear.
  horizontalOffset?: number;
  // Monotonic key forcing a fresh pop-in spring when consecutive mistakes hit the same seat; skipping this leaves repeated triggers static.
  pulseKey: number;
}

// Props accepted by AudienceGestureProp; ordered alphabetically.
interface AudienceGesturePropProps {
  // Active hand or prop gesture to animate beside the cutout, or null when resting.
  gesture: AudienceGestureType | null;
  // Suit jacket fill so raised sleeves match the member's tailored shoulders seamlessly.
  jacketTone: string;
  // Rim highlight stroke tying raised limbs into the auditorium's current lighting mood.
  rimHighlight: string;
}

// Renders the crisp vector artwork inside each comic reaction badge; thick #0f0a1a strokes match the Paper Mario stage aesthetic.
function AudienceEmoteArtwork({ emote }: { emote: AudienceEmoteType }) {
  switch (emote) {
    case "anger":
      // Classic four-corner comic anger vein pulsing red-orange above grumpy executives on mistakes.
      return (
        <g>
          <circle
            cx="0"
            cy="0"
            fill="#fff7ed"
            r="15"
            stroke="#0f0a1a"
            strokeWidth="3.2"
          />
          <g
            fill="none"
            stroke="#e11d48"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="3"
          >
            <path d="M-8 -3 Q-3 -3 -3 -8" />
            <path d="M8 -3 Q3 -3 3 -8" />
            <path d="M-8 3 Q-3 3 -3 8" />
            <path d="M8 3 Q3 3 3 8" />
          </g>
        </g>
      );

    case "clap":
      // Warm four-point approval sparkle marking appreciative slide reactions and standing ovations.
      return (
        <g>
          <path
            d="M0 -15 L4 -4 L15 0 L4 4 L0 15 L-4 4 L-15 0 L-4 -4 Z"
            fill="#fde047"
            stroke="#0f0a1a"
            strokeLinejoin="round"
            strokeWidth="3"
          />
          <circle cx="14" cy="-11" fill="#5eead4" r="3.5" stroke="#0f0a1a" strokeWidth="2" />
        </g>
      );

    case "confused":
      // Playful cream cardstock pill with a bold question mark for early typos or hesitant pauses.
      return (
        <g>
          <rect
            fill="#fefce8"
            height="26"
            rx="9"
            stroke="#0f0a1a"
            strokeWidth="3.2"
            width="24"
            x="-12"
            y="-13"
          />
          <text
            dominantBaseline="central"
            fill="#b45309"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
            fontSize="18"
            fontWeight="900"
            textAnchor="middle"
            x="0"
            y="0.5"
          >
            ?
          </text>
        </g>
      );

    case "double-take":
      // Sharp amber-crimson "?!" comic card when a typo lands under rising boardroom suspicion.
      return (
        <g>
          <rect
            fill="#ffe4e6"
            height="27"
            rx="9"
            stroke="#0f0a1a"
            strokeWidth="3.2"
            width="34"
            x="-17"
            y="-13.5"
          />
          <text
            dominantBaseline="central"
            fill="#be123c"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
            fontSize="16"
            fontWeight="900"
            textAnchor="middle"
            x="0"
            y="0.5"
          >
            ?!
          </text>
        </g>
      );

    case "grumble":
      // Stormy comic scribble cloud showing visible grumpiness when a speaker stumbles or drags.
      return (
        <g>
          <path
            d="M-15 6 C-21 4 -21 -5 -13 -6 C-11 -14 2 -16 7 -9 C16 -10 21 -2 15 6 Z"
            fill="#334155"
            stroke="#0f0a1a"
            strokeLinejoin="round"
            strokeWidth="3.2"
          />
          {/* Angry zig-zag scribble tucked inside the grumble puff. */}
          <path
            d="M-9 -1 L-4 -5 L0 1 L5 -5 L10 0"
            fill="none"
            stroke="#fb7185"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2.6"
          />
        </g>
      );

    case "security":
      // High-contrast red alert pill flaring above security agents reaching for their earpieces.
      return (
        <g>
          <rect
            fill="#e11d48"
            height="26"
            rx="8"
            stroke="#0f0a1a"
            strokeWidth="3.2"
            width="22"
            x="-11"
            y="-13"
          />
          <text
            dominantBaseline="central"
            fill="#fff1f2"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
            fontSize="18"
            fontWeight="900"
            textAnchor="middle"
            x="0"
            y="0.5"
          >
            !
          </text>
        </g>
      );

    case "sleep":
      // Soft floating "zZ" marks drifting above dozing executives during bored stretches.
      return (
        <g>
          <text
            fill="#bae6fd"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
            fontSize="15"
            fontWeight="900"
            stroke="#0f0a1a"
            strokeLinejoin="round"
            strokeWidth="3.5"
            style={{ paintOrder: "stroke" }}
            x="-10"
            y="5"
          >
            z
          </text>
          <text
            fill="#e0f2fe"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
            fontSize="20"
            fontWeight="900"
            stroke="#0f0a1a"
            strokeLinejoin="round"
            strokeWidth="4"
            style={{ paintOrder: "stroke" }}
            x="1"
            y="-3"
          >
            Z
          </text>
        </g>
      );

    case "whisper":
      // Compact three-dot boardroom gossip speech bubble tilted gently above leaning whisperers.
      return (
        <g>
          <rect
            fill="#f8fafc"
            height="22"
            rx="10"
            stroke="#0f0a1a"
            strokeWidth="3"
            width="34"
            x="-17"
            y="-11"
          />
          <circle cx="-7" cy="0" fill="#1e293b" r="2.4" />
          <circle cx="0" cy="0" fill="#1e293b" r="2.4" />
          <circle cx="7" cy="0" fill="#1e293b" r="2.4" />
        </g>
      );
  }
}

// Pops a Paper Mario comic reaction emblem above a seated audience member with bouncy spring entry and gentle hover motion.
export function AudienceEmoteBubble({
  emote,
  horizontalOffset = 0,
  pulseKey,
}: AudienceEmoteBubbleProps) {
  // Sleep Zs drift gently upward in a loop, while sharp reactions (anger/security/double-take) rattle with comic tension.
  const isSleep = emote === "sleep";
  const isSharpAlert =
    emote === "anger" || emote === "double-take" || emote === "security";

  return (
    // AnimatePresence keeps the exiting badge mounted briefly so it shrinks cleanly instead of popping out abruptly.
    <AnimatePresence>
      {emote && (
        // Outer positioning group pins the badge cleanly above the crown so inner spring scales never fight translation coordinates.
        <g transform={`translate(${horizontalOffset} -16)`}>
          <motion.g
            animate={
              isSleep
                ? { opacity: [0.65, 1, 0.7], scale: [0.92, 1.06, 0.92], y: [2, -10, 2] }
                : isSharpAlert
                  ? {
                      opacity: 1,
                      rotate: [-8, 8, -5, 4, 0],
                      scale: [0.35, 1.18, 0.98, 1.04, 1],
                      y: [10, -6, 0],
                    }
                  : {
                      opacity: 1,
                      rotate: [-4, 3, 0],
                      scale: [0.4, 1.12, 1],
                      y: [8, -4, 0],
                    }
            }
            exit={{ opacity: 0, scale: 0.45, y: -10 }}
            initial={{ opacity: 0, scale: 0.35, y: 10 }}
            // Key combines emote and pulseKey so consecutive mistakes re-fire the comic pop even if the same symbol wins twice.
            key={`${emote}-${pulseKey}`}
            transition={
              isSleep
                ? { duration: 2.2, ease: "easeInOut", repeat: Infinity }
                : { duration: 0.34, ease: "easeOut" }
            }
          >
            <AudienceEmoteArtwork emote={emote} />
          </motion.g>
        </g>
      )}
    </AnimatePresence>
  );
}

// Renders animated Paper Mario silhouette arms and props peeking around an audience member's shoulders during specific reactions.
export function AudienceGestureProp({
  gesture,
  jacketTone,
  rimHighlight,
}: AudienceGesturePropProps) {
  return (
    <AnimatePresence>
      {gesture === "clap" && (
        // Pair of rhythmic clapping hands bouncing excitedly beside the shoulders during slide applause or victory.
        <motion.g
          animate={{ opacity: 1, y: [0, -7, 0] }}
          exit={{ opacity: 0, y: 12 }}
          initial={{ opacity: 0, y: 12 }}
          key="clap"
          transition={{
            opacity: { duration: 0.16 },
            y: { duration: 0.34, ease: "easeInOut", repeat: Infinity },
          }}
        >
          {/* Left clapping hand rotating inward toward the center beat. */}
          <motion.g
            animate={{ rotate: [-14, 10, -14], x: [-2, 5, -2] }}
            style={{ originX: 0.5, originY: 0.9 }}
            transition={{ duration: 0.34, ease: "easeInOut", repeat: Infinity }}
          >
            <rect
              fill="#d7ab92"
              height="24"
              rx="8"
              stroke="#0f0a1a"
              strokeWidth="3.5"
              width="16"
              x="-58"
              y="56"
            />
          </motion.g>
          {/* Right clapping hand mirroring the left beat. */}
          <motion.g
            animate={{ rotate: [14, -10, 14], x: [2, -5, 2] }}
            style={{ originX: 0.5, originY: 0.9 }}
            transition={{ duration: 0.34, ease: "easeInOut", repeat: Infinity }}
          >
            <rect
              fill="#d7ab92"
              height="24"
              rx="8"
              stroke="#0f0a1a"
              strokeWidth="3.5"
              width="16"
              x="42"
              y="56"
            />
          </motion.g>
        </motion.g>
      )}

      {gesture === "coffee" && (
        // Steaming corporate coffee mug bobbing gently beside a relaxed sleeper executive.
        <motion.g
          animate={{ opacity: 1, rotate: [-3, 3, -3], y: [0, -3, 0] }}
          exit={{ opacity: 0, y: 14 }}
          initial={{ opacity: 0, y: 14 }}
          key="coffee"
          style={{ originX: 0.5, originY: 0.9 }}
          transition={{
            opacity: { duration: 0.25 },
            rotate: { duration: 2.8, ease: "easeInOut", repeat: Infinity },
            y: { duration: 2.8, ease: "easeInOut", repeat: Infinity },
          }}
        >
          <rect
            fill="#e2e8f0"
            height="22"
            rx="4"
            stroke="#0f0a1a"
            strokeWidth="3.2"
            width="18"
            x="40"
            y="60"
          />
          <path
            d="M58 65 C65 65 65 77 58 77"
            fill="none"
            stroke="#0f0a1a"
            strokeWidth="3"
          />
          {/* Subtle animated steam curl drifting off the hot coffee. */}
          <motion.path
            animate={{ opacity: [0.3, 0.85, 0.3], y: [0, -5, 0] }}
            d="M46 54 Q49 48 46 42 M53 55 Q56 49 53 43"
            fill="none"
            stroke="#cbd5e1"
            strokeLinecap="round"
            strokeWidth="2.2"
            transition={{ duration: 1.9, ease: "easeInOut", repeat: Infinity }}
          />
        </motion.g>
      )}

      {gesture === "earpiece" && (
        // Security agent lifting a sleeved hand right up to the coiled right-ear comms piece with a blinking red alert dot.
        <motion.g
          animate={{ opacity: 1, rotate: [0, -4, 0], y: 0 }}
          exit={{ opacity: 0, y: 18 }}
          initial={{ opacity: 0, y: 18 }}
          key="earpiece"
          style={{ originX: 0.5, originY: 1 }}
          transition={{
            opacity: { duration: 0.16 },
            rotate: { duration: 0.7, ease: "easeInOut", repeat: Infinity },
            y: { duration: 0.18, ease: "easeOut" },
          }}
        >
          {/* Bent suit sleeve rising from the right shoulder toward the ear. */}
          <path
            d="M48 106 C62 94 64 74 52 58 L41 64 C49 75 48 88 38 98 Z"
            fill={jacketTone}
            stroke="#0f0a1a"
            strokeLinejoin="round"
            strokeWidth="3.8"
          />
          {/* Hand pressed right beside the translucent earpiece coil. */}
          <circle
            cx="42"
            cy="56"
            fill="#c99e85"
            r="8.5"
            stroke="#0f0a1a"
            strokeWidth="3.2"
          />
          {/* Blinking covert red transmission LED confirming security is calling in backup. */}
          <motion.circle
            animate={{ opacity: [0.35, 1, 0.35], scale: [0.85, 1.35, 0.85] }}
            cx="34"
            cy="55"
            fill="#f43f5e"
            r="3.8"
            transition={{ duration: 0.55, repeat: Infinity }}
          />
        </motion.g>
      )}

      {gesture === "grump-hand" && (
        // Exasperated executive hand thrown up beside the shoulder on a clumsy speaker mistake.
        <motion.g
          animate={{ opacity: 1, rotate: [-10, 12, -10], y: [0, -4, 0] }}
          exit={{ opacity: 0, y: 14 }}
          initial={{ opacity: 0, y: 14 }}
          key="grump-hand"
          style={{ originX: 0.5, originY: 1 }}
          transition={{
            opacity: { duration: 0.14 },
            rotate: { duration: 0.38, ease: "easeInOut", repeat: Infinity },
            y: { duration: 0.38, ease: "easeInOut", repeat: Infinity },
          }}
        >
          <path
            d="M-50 100 C-63 86 -62 66 -51 55 L-41 63 C-48 72 -48 83 -39 94 Z"
            fill={jacketTone}
            stroke="#0f0a1a"
            strokeLinejoin="round"
            strokeWidth="3.6"
          />
          <circle
            cx="-46"
            cy="55"
            fill="#d7ab92"
            r="8"
            stroke="#0f0a1a"
            strokeWidth="3.2"
          />
          {/* Tiny motion arc accentuating the annoyed hand wave. */}
          <path
            d="M-63 46 Q-60 39 -53 38"
            fill="none"
            stroke={rimHighlight}
            strokeLinecap="round"
            strokeWidth="2.4"
          />
        </motion.g>
      )}

      {gesture === "notepad" && (
        // Compliance auditor's legal pad and furiously scribbling pen peeking above the right shoulder.
        <motion.g
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 14 }}
          initial={{ opacity: 0, y: 14 }}
          key="notepad"
          transition={{ duration: 0.18 }}
        >
          {/* Yellow corporate legal pad tilted slightly outward so it reads cleanly against the dark hall. */}
          <rect
            fill="#fef08a"
            height="28"
            rx="3"
            stroke="#0f0a1a"
            strokeWidth="3.2"
            transform="rotate(10 49 69)"
            width="22"
            x="38"
            y="55"
          />
          <line stroke="#94a3b8" strokeWidth="2" x1="43" x2="54" y1="64" y2="66" />
          <line stroke="#94a3b8" strokeWidth="2" x1="42" x2="53" y1="71" y2="73" />
          {/* Pen jiggling back and forth to mimic frantic note-taking. */}
          <motion.line
            animate={{ x: [-2, 3, -2], y: [0, -2, 1, 0] }}
            stroke="#0f0a1a"
            strokeLinecap="round"
            strokeWidth="4"
            transition={{ duration: 0.24, repeat: Infinity }}
            x1="46"
            x2="58"
            y1="72"
            y2="52"
          />
          <motion.line
            animate={{ x: [-2, 3, -2], y: [0, -2, 1, 0] }}
            stroke="#38bdf8"
            strokeLinecap="round"
            strokeWidth="2"
            transition={{ duration: 0.24, repeat: Infinity }}
            x1="48"
            x2="58"
            y1="68"
            y2="52"
          />
        </motion.g>
      )}
    </AnimatePresence>
  );
}
