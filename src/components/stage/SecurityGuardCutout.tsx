// Import AnimatePresence and motion from motion/react for articulated running legs, radio pings, and the capture burst.
import { AnimatePresence, motion } from "motion/react";

// Three-stage lifecycle for the bank security guard on stage: posted at watch, sprinting across on bust, or gripping the presenter.
export type GuardCatchPhase = "grabbed" | "idle" | "running";

// Props accepted by the bank security personnel cutout; keys are ordered alphabetically.
export interface SecurityGuardCutoutProps {
  // Drives whether the guard stands watch, sprints across the stage, or grabs the presenter on arrival.
  catchPhase?: GuardCatchPhase;
  // Current suspicion meter from 0 to 100 escalating the guard's posted posture from calm to earpiece alert to poised tension.
  suspicion?: number;
}

// Duration in seconds of one full left-right athletic sprint stride cycle (two clean cycles across the 520ms dash).
const SPRINT_CYCLE_SECONDS = 0.26;

// Paper Mario–style 2.5D corporate bank security personnel (tailored black suit, dark shades, acoustic earpiece) who stays posted until sprinting in to catch the player on failure.
export function SecurityGuardCutout({
  catchPhase = "idle",
  suspicion = 0,
}: SecurityGuardCutoutProps) {
  const isRunning = catchPhase === "running";
  const isGrabbed = catchPhase === "grabbed";
  // Posted tension ramps up as suspicion climbs so the guard visibly locks onto the presenter before busting them.
  const isTense = catchPhase === "idle" && suspicion >= 65;
  const isAlert = catchPhase === "idle" && !isTense && suspicion >= 35;

  // Whole-body motion: composed bodyguard breathing when idle, forward-leaning double-bounce sprint while running, and firm grab lean on capture.
  const bodyAnimate = isGrabbed
    ? { rotate: -7, scale: 1.03, scaleY: 1, y: -2 }
    : isRunning
      ? {
          rotate: -11,
          scale: 1,
          scaleY: [1, 1.03, 0.96, 1.03, 1],
          y: [0, -10, 0, -10, 0],
        }
      : isTense
        ? { rotate: [-2.5, -3.5, -2.5], scale: 1, scaleY: [1, 0.99, 1], y: [0, -2, 0] }
        : isAlert
          ? { rotate: [-1.2, -2, -1.2], scale: 1, scaleY: [1, 1.008, 1], y: [0, -1.5, 0] }
          : { rotate: [-0.25, 0.25, -0.25], scale: 1, scaleY: [1, 1.008, 1], y: [0, -1.5, 0] };

  // Snappy spring settles the grab cleanly; repeating curve matches the two-beat stride cycle during the sprint.
  const bodyTransition = isGrabbed
    ? { damping: 15, stiffness: 280, type: "spring" as const }
    : {
        duration: isRunning
          ? SPRINT_CYCLE_SECONDS
          : isTense
            ? 1.05
            : isAlert
              ? 1.9
              : 3.6,
        ease: "easeInOut" as const,
        repeat: Infinity,
      };

  // Subtle lapel-mic LED escalates from standby emerald to amber radio check to crimson lock-on.
  const micLedColor =
    isGrabbed || isRunning || isTense
      ? "#fb7185"
      : isAlert
        ? "#fbbf24"
        : "#34d399";

  return (
    // Anchored at the bottom (originY: 1) so breathing and sprint bounces lift naturally off the stage floor.
    <motion.div
      animate={bodyAnimate}
      className="relative flex h-full w-full items-end justify-center select-none"
      style={{ originY: 1 }}
      transition={bodyTransition}
    >
      {/* Inline vector cutout with overflow-visible so sprint dust, extended grab arm, and comic burst never clip. */}
      <svg
        aria-label="Sunumu izleyen banka güvenlik görevlisi"
        className="h-full max-w-full w-auto overflow-visible"
        viewBox="0 0 240 350"
      >
        <defs>
          {/* Unique Paper Mario sticker filter ID avoids colliding with ProtagonistCutout's filter definition. */}
          <filter
            height="140%"
            id="security-guard-paper-cutout"
            width="165%"
            x="-40%"
            y="-14%"
          >
            {/* Expand outer silhouette alpha by 4.5px to form the uniform cream cardstock border. */}
            <feMorphology
              in="SourceAlpha"
              operator="dilate"
              radius="4.5"
              result="expandedAlpha"
            />
            {/* Warm off-white paper color matching ProtagonistCutout so both characters live in the same diorama. */}
            <feFlood floodColor="#fffdf7" result="paperColor" />
            {/* Clip paper fill to the dilated silhouette outline. */}
            <feComposite
              in="paperColor"
              in2="expandedAlpha"
              operator="in"
              result="paperBorder"
            />
            {/* Crisp unblurred 2.5D stage shadow cast toward bottom-right. */}
            <feDropShadow
              dx="6"
              dy="8"
              floodColor="#140f21"
              floodOpacity="0.45"
              result="cutoutShadow"
              stdDeviation="0"
            />
            {/* Stack shadow, cardstock border, and character vector artwork in paint order. */}
            <feMerge>
              <feMergeNode in="cutoutShadow" />
              <feMergeNode in="paperBorder" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Grounded contact shadow shrinks slightly during airborne sprint beats to sell foot lift off the carpet. */}
        <motion.ellipse
          animate={
            isRunning
              ? { opacity: [0.4, 0.24, 0.4, 0.24, 0.4], rx: [60, 48, 60, 48, 60] }
              : { opacity: 0.4, rx: 62 }
          }
          cx="122"
          cy="330"
          fill="#1b1124"
          ry="11"
          transition={
            isRunning
              ? { duration: SPRINT_CYCLE_SECONDS, ease: "easeInOut", repeat: Infinity }
              : { duration: 0.2 }
          }
        />

        {/* Comic speed lines and dust puffs trailing to the right while the security guard sprints left toward the presenter. */}
        <AnimatePresence>
          {isRunning && (
            <motion.g
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              initial={{ opacity: 0 }}
            >
              <motion.g
                animate={{ opacity: [0.9, 0.2, 0.9], x: [0, 22, 0] }}
                transition={{ duration: 0.22, ease: "easeOut", repeat: Infinity }}
              >
                <circle
                  cx="178"
                  cy="318"
                  fill="#e2e8f0"
                  r="10"
                  stroke="#1b1726"
                  strokeWidth="3"
                />
                <circle
                  cx="196"
                  cy="322"
                  fill="#f8fafc"
                  r="7"
                  stroke="#1b1726"
                  strokeWidth="2.5"
                />
              </motion.g>
              <motion.g
                animate={{ opacity: [0.85, 0.25, 0.85], x: [0, 18, 0] }}
                stroke="#e2e8f0"
                strokeLinecap="round"
                strokeWidth="3.5"
                transition={{ duration: 0.18, ease: "linear", repeat: Infinity }}
              >
                <line x1="184" x2="226" y1="154" y2="154" />
                <line x1="190" x2="236" y1="188" y2="188" />
                <line x1="180" x2="218" y1="224" y2="224" />
              </motion.g>
            </motion.g>
          )}
        </AnimatePresence>

        {/* Unified Paper Mario cardstock sticker group containing the articulated bodyguard character. */}
        <g filter="url(#security-guard-paper-cutout)">
          {/* Far/back articulated leg (viewer's right): originX/originY with transformBox="view-box" pins the rotation pivot to the exact SVG hip coordinate instead of Motion's default fill-box center. */}
          <motion.g
            animate={
              isRunning
                ? { rotate: [-22, 18, 26, 0, -22] }
                : isGrabbed
                  ? { rotate: -18 }
                  : { rotate: 0 }
            }
            style={{
              originX: "136px",
              originY: "232px",
              transformBox: "view-box",
            }}
            transition={
              isRunning
                ? { duration: SPRINT_CYCLE_SECONDS, ease: "linear", repeat: Infinity }
                : { duration: 0.16 }
            }
          >
            {/* Upper trouser thigh extends slightly above the hip pivot (y=222) so rotation stays tucked under the suit jacket hem with zero gap. */}
            <path
              d="M126 222 C126 216 146 216 146 222 L146 274 C146 283 126 283 126 274 Z"
              fill="#191e2c"
              stroke="#1b1726"
              strokeLinejoin="round"
              strokeWidth="4"
            />
            {/* Nested shin + Oxford dress shoe pivots at the exact SVG knee joint (136, 274) and bends only backward (negative degrees). */}
            <motion.g
              animate={
                isRunning
                  ? { rotate: [-42, -50, -16, -6, -42] }
                  : isGrabbed
                    ? { rotate: -6 }
                    : { rotate: 0 }
              }
              style={{
                originX: "136px",
                originY: "274px",
                transformBox: "view-box",
              }}
              transition={
                isRunning
                  ? { duration: SPRINT_CYCLE_SECONDS, ease: "linear", repeat: Infinity }
                  : { duration: 0.16 }
              }
            >
              {/* Rounded knee cap centered on (136, 274) blends seamlessly into the thigh at every bend angle. */}
              <path
                d="M126 274 C126 265 146 265 146 274 L148 312 L126 312 Z"
                fill="#191e2c"
                stroke="#1b1726"
                strokeLinejoin="round"
                strokeWidth="4"
              />
              {/* Sleek polished black leather Oxford dress shoe suited for executive bank security. */}
              <path
                d="M114 313 C114 306 125 305 149 306 L151 322 L110 322 C108 318 110 315 114 313 Z"
                fill="#0f121a"
                stroke="#1b1726"
                strokeLinejoin="round"
                strokeWidth="3.8"
              />
              <path
                d="M117 315 L132 315"
                stroke="#64748b"
                strokeLinecap="round"
                strokeWidth="2.4"
              />
            </motion.g>
          </motion.g>

          {/* Near/front articulated leg (viewer's left): half-cycle opposite the back leg, pinned to the exact SVG hip coordinate (106, 232). */}
          <motion.g
            animate={
              isRunning
                ? { rotate: [26, 0, -22, 18, 26] }
                : isGrabbed
                  ? { rotate: 16 }
                  : { rotate: 0 }
            }
            style={{
              originX: "106px",
              originY: "232px",
              transformBox: "view-box",
            }}
            transition={
              isRunning
                ? { duration: SPRINT_CYCLE_SECONDS, ease: "linear", repeat: Infinity }
                : { duration: 0.16 }
            }
          >
            {/* Front upper trouser thigh tucked up under the jacket hem with a rounded knee ball-joint at (106, 274). */}
            <path
              d="M96 222 C96 216 116 216 116 222 L116 274 C116 283 96 283 96 274 Z"
              fill="#121622"
              stroke="#1b1726"
              strokeLinejoin="round"
              strokeWidth="4"
            />
            {/* Front shin + Oxford dress shoe pivots cleanly around the SVG knee coordinate (106, 274) and plants vertical on grab. */}
            <motion.g
              animate={
                isRunning
                  ? { rotate: [-16, -6, -42, -50, -16] }
                  : isGrabbed
                    ? { rotate: -16 }
                    : { rotate: 0 }
              }
              style={{
                originX: "106px",
                originY: "274px",
                transformBox: "view-box",
              }}
              transition={
                isRunning
                  ? { duration: SPRINT_CYCLE_SECONDS, ease: "linear", repeat: Infinity }
                  : { duration: 0.16 }
              }
            >
              <path
                d="M96 274 C96 265 116 265 116 274 L118 312 L96 312 Z"
                fill="#121622"
                stroke="#1b1726"
                strokeLinejoin="round"
                strokeWidth="4"
              />
              {/* Front polished black leather Oxford dress shoe. */}
              <path
                d="M84 313 C84 306 95 305 119 306 L121 322 L80 322 C78 318 80 315 84 313 Z"
                fill="#0f121a"
                stroke="#1b1726"
                strokeLinejoin="round"
                strokeWidth="3.8"
              />
              <path
                d="M87 315 L102 315"
                stroke="#64748b"
                strokeLinecap="round"
                strokeWidth="2.4"
              />
            </motion.g>
          </motion.g>

          {/* Front suit arm (viewer's left): stays bolted to shoulder pivot (90, 146) using view-box originX/originY without translating off the torso. */}
          {isGrabbed ? (
            <motion.g
              animate={{ rotate: 0 }}
              initial={{ rotate: -26 }}
              style={{
                originX: "90px",
                originY: "148px",
                transformBox: "view-box",
              }}
              transition={{ damping: 14, stiffness: 300, type: "spring" }}
            >
              {/* Extended tailored suit sleeve starts inside the shoulder socket (x=96) and reaches directly onto the presenter's shoulder. */}
              <path
                d="M96 138 C56 143 20 144 -14 139 L-16 161 C20 166 58 166 96 158 Z"
                fill="#1b2030"
                stroke="#1b1726"
                strokeLinejoin="round"
                strokeWidth="4"
              />
              {/* Crisp white dress-shirt cuff peeking out past the tailored jacket sleeve. */}
              <rect
                fill="#f8fafc"
                height="20"
                rx="2"
                stroke="#1b1726"
                strokeWidth="3"
                width="7"
                x="-19"
                y="140"
              />
              {/* Firm security hand clamping down onto the presenter's shoulder. */}
              <path
                d="M-20 139 C-32 136 -39 143 -39 151 C-39 159 -30 165 -20 162 C-14 160 -13 143 -20 139 Z"
                fill="#e3af8a"
                stroke="#1b1726"
                strokeLinejoin="round"
                strokeWidth="3.6"
              />
              <path
                d="M-24 140 C-28 132 -20 128 -15 134 L-16 143 Z"
                fill="#e3af8a"
                stroke="#1b1726"
                strokeLinejoin="round"
                strokeWidth="3"
              />
            </motion.g>
          ) : isRunning ? (
            <motion.g
              animate={{ rotate: [-22, 24, -22] }}
              style={{
                originX: "90px",
                originY: "146px",
                transformBox: "view-box",
              }}
              transition={{
                duration: SPRINT_CYCLE_SECONDS,
                ease: "easeInOut",
                repeat: Infinity,
              }}
            >
              {/* Bent-elbow runner's arm anchored cleanly inside the left shoulder socket so pumping never detaches from the jacket. */}
              <path
                d="M84 140 C86 132 100 134 100 144 L94 186 C93 193 87 197 80 196 L48 186 L52 169 L76 176 Z"
                fill="#1b2030"
                stroke="#1b1726"
                strokeLinejoin="round"
                strokeWidth="4"
              />
              <circle
                cx="46"
                cy="176"
                fill="#e3af8a"
                r="10"
                stroke="#1b1726"
                strokeWidth="3.5"
              />
            </motion.g>
          ) : (
            <g>
              {/* Classic executive bodyguard stance: left arm bent cleanly toward the center jacket waist. */}
              <path
                d="M86 140 C66 158 68 188 94 202 L106 188 C88 178 88 164 98 152 Z"
                fill="#1b2030"
                stroke="#1b1726"
                strokeLinejoin="round"
                strokeWidth="4"
              />
            </g>
          )}

          {/* Broad-shouldered tailored charcoal-black executive suit jacket reading unmistakably as private bank security rather than police. */}
          <path
            d="M78 134 C94 122 152 122 168 134 L164 236 L82 236 Z"
            fill="#1f2536"
            stroke="#1b1726"
            strokeLinejoin="round"
            strokeWidth="4"
          />

          {/* Crisp white dress shirt V-front framed neatly beneath the dark suit lapels. */}
          <path
            d="M104 126 L136 126 L120 182 Z"
            fill="#f8fafc"
            stroke="#1b1726"
            strokeLinejoin="round"
            strokeWidth="3.2"
          />

          {/* Sleek corporate dark-crimson tie that trails back slightly from its collar knot during the capture sprint. */}
          <motion.path
            animate={{ rotate: isRunning ? -14 : 0 }}
            d="M116 134 L124 134 L126 176 L120 185 L114 176 Z"
            fill="#881337"
            stroke="#1b1726"
            strokeLinejoin="round"
            strokeWidth="2.8"
            style={{
              originX: "120px",
              originY: "134px",
              transformBox: "view-box",
            }}
          />

          {/* Sharp tailored suit lapels flanking the shirt and tie. */}
          <path
            d="M104 126 L92 142 L103 156 L96 164 L118 188 L112 146 Z"
            fill="#2b334a"
            stroke="#1b1726"
            strokeLinejoin="round"
            strokeWidth="3.2"
          />
          <path
            d="M136 126 L148 142 L137 156 L144 164 L122 188 L128 146 Z"
            fill="#2b334a"
            stroke="#1b1726"
            strokeLinejoin="round"
            strokeWidth="3.2"
          />

          {/* Twin dark suit buttons reinforcing the tailored private-security blazer silhouette. */}
          <circle cx="120" cy="198" fill="#0f121a" r="3.2" />
          <circle cx="120" cy="214" fill="#0f121a" r="3.2" />

          {/* Clean rectangular bank HQ corporate SECURITY ID card clipped to the chest pocket (replacing any police shield badge). */}
          <g>
            <rect
              fill="#f8fafc"
              height="24"
              rx="2.5"
              stroke="#1b1726"
              strokeWidth="2.8"
              width="20"
              x="134"
              y="160"
            />
            {/* Dark header bar on the corporate security ID card. */}
            <rect fill="#0f172a" height="6" width="16" x="136" y="162" />
            {/* Tiny photo & clearance lines on the bank ID badge. */}
            <rect fill="#38bdf8" height="7" rx="1" width="6" x="137" y="171" />
            <line stroke="#1b1726" strokeWidth="2" x1="145" x2="151" y1="173" y2="173" />
            <line stroke="#64748b" strokeWidth="2" x1="145" x2="150" y1="177" y2="177" />
          </g>

          {/* Discreet lapel comms clip with tiny live status LED on the right collar. */}
          <rect
            fill="#0f172a"
            height="11"
            rx="2"
            stroke="#1b1726"
            strokeWidth="2.4"
            width="8"
            x="145"
            y="138"
          />
          <motion.circle
            animate={{
              opacity: isGrabbed || isRunning || isTense ? [1, 0.25, 1] : [0.95, 0.55, 0.95],
            }}
            cx="149"
            cy="143.5"
            fill={micLedColor}
            r="2.2"
            transition={{
              duration: isGrabbed || isRunning || isTense ? 0.35 : 1.5,
              repeat: Infinity,
            }}
          />

          {/* Neck connecting broad suit shoulders to the square-jawed head. */}
          <rect
            fill="#d9a17c"
            height="22"
            rx="7"
            stroke="#1b1726"
            strokeWidth="3.5"
            width="24"
            x="108"
            y="106"
          />

          {/* Square-jawed Paper Mario bank bodyguard head turned slightly left toward the presenter. */}
          <path
            d="M93 64 C93 42 151 42 151 64 L151 94 C151 110 139 116 121 116 C103 116 93 108 93 92 Z"
            fill="#e3af8a"
            stroke="#1b1726"
            strokeLinejoin="round"
            strokeWidth="4"
          />

          {/* Ear with translucent coiled acoustic Secret-Service-style earpiece spiraling cleanly into the suit collar. */}
          <circle
            cx="152"
            cy="85"
            fill="#e3af8a"
            r="7"
            stroke="#1b1726"
            strokeWidth="3.5"
          />
          <path
            d="M153 90 C160 97 148 105 155 113 C161 118 151 126 149 138"
            fill="none"
            stroke="#cbd5e1"
            strokeLinecap="round"
            strokeWidth="3"
          />

          {/* Sleek executive slicked-back hair with crisp side part (zero police cap!). */}
          <path
            d="M90 66 C88 42 103 31 125 31 C146 31 157 44 155 69 L147 58 C136 52 118 51 102 56 L96 63 Z"
            fill="#1f2433"
            stroke="#1b1726"
            strokeLinejoin="round"
            strokeWidth="4"
          />
          {/* Subtle silver-slate temple streak giving seasoned corporate head-of-security character. */}
          <path
            d="M104 42 Q124 38 142 46"
            fill="none"
            stroke="#64748b"
            strokeLinecap="round"
            strokeWidth="3"
          />

          {/* Iconic dark wraparound bodyguard sunglasses reflecting cool white or crimson alert glare. */}
          <path
            d="M90 73 L117 73 L114 88 C112 92 96 92 92 87 Z"
            fill="#0b0f19"
            stroke="#1b1726"
            strokeLinejoin="round"
            strokeWidth="3.2"
          />
          <path
            d="M120 73 L145 73 L143 87 C139 92 124 92 122 88 Z"
            fill="#0b0f19"
            stroke="#1b1726"
            strokeLinejoin="round"
            strokeWidth="3.2"
          />
          <line stroke="#1b1726" strokeWidth="3.2" x1="115" x2="122" y1="77" y2="77" />
          <line stroke="#1b1726" strokeWidth="3.2" x1="145" x2="154" y1="78" y2="82" />
          <line
            stroke={isGrabbed || isRunning || isTense ? "#fda4af" : "#e2e8f0"}
            strokeLinecap="round"
            strokeWidth="2.6"
            x1="96"
            x2="104"
            y1="84"
            y2="77"
          />
          <line
            stroke={isGrabbed || isRunning || isTense ? "#fda4af" : "#e2e8f0"}
            strokeLinecap="round"
            strokeWidth="2.6"
            x1="126"
            x2="134"
            y1="84"
            y2="77"
          />

          {/* Heavy expressive eyebrows above the shades that furrow sharply as suspicion climbs or during capture. */}
          <path
            d={
              isGrabbed || isRunning || isTense
                ? "M92 66 L115 72"
                : isAlert
                  ? "M92 68 L115 71"
                  : "M93 69 L114 69"
            }
            fill="none"
            stroke="#1b1726"
            strokeLinecap="round"
            strokeWidth="3.8"
          />
          <path
            d={
              isGrabbed || isRunning || isTense
                ? "M143 66 L121 72"
                : isAlert
                  ? "M143 68 L121 71"
                  : "M122 69 L142 69"
            }
            fill="none"
            stroke="#1b1726"
            strokeLinecap="round"
            strokeWidth="3.8"
          />

          {/* Stoic corporate-security expression opening into a stern shout only when running or grabbing the presenter. */}
          {isGrabbed || isRunning ? (
            <path
              d="M107 103 Q118 96 130 103 Q118 108 107 103 Z"
              fill="#7f1d1d"
              stroke="#1b1726"
              strokeLinejoin="round"
              strokeWidth="3"
            />
          ) : (
            <path
              d={isTense ? "M108 103 Q118 99 129 103" : "M109 102 L127 102"}
              fill="none"
              stroke="#1b1726"
              strokeLinecap="round"
              strokeWidth="3.2"
            />
          )}

          {/* Back suit arm (viewer's right): clasped at waist when idle, pressing earpiece on alert/tense/grabbed, or pumping from its exact shoulder pivot while sprinting. */}
          {isRunning ? (
            <motion.g
              animate={{ rotate: [24, -22, 24] }}
              style={{
                originX: "156px",
                originY: "146px",
                transformBox: "view-box",
              }}
              transition={{
                duration: SPRINT_CYCLE_SECONDS,
                ease: "easeInOut",
                repeat: Infinity,
              }}
            >
              {/* Back bent runner's arm with rounded shoulder cap anchored at (156, 146) so it stays seamlessly joined to the suit jacket. */}
              <path
                d="M148 144 C148 134 164 134 166 144 L176 178 C178 184 174 190 168 191 L142 195 L139 178 L156 174 Z"
                fill="#1f2536"
                stroke="#1b1726"
                strokeLinejoin="round"
                strokeWidth="4"
              />
              <circle
                cx="137"
                cy="186"
                fill="#e3af8a"
                r="10"
                stroke="#1b1726"
                strokeWidth="3.5"
              />
            </motion.g>
          ) : isAlert || isTense || isGrabbed ? (
            <g>
              {/* Raised suit arm pressing fingers against the acoustic earpiece to radio bank security HQ. */}
              <path
                d="M162 142 C186 150 190 120 171 92 L156 99 C169 118 167 130 153 130 Z"
                fill="#1f2536"
                stroke="#1b1726"
                strokeLinejoin="round"
                strokeWidth="4"
              />
              <circle
                cx="162"
                cy="91"
                fill="#e3af8a"
                r="9.5"
                stroke="#1b1726"
                strokeWidth="3.5"
              />
            </g>
          ) : (
            <g>
              {/* Executive bodyguard right arm folding cleanly into clasped hands across the front of the jacket. */}
              <path
                d="M162 140 C176 158 172 188 144 202 L134 188 C152 178 156 164 148 152 Z"
                fill="#1f2536"
                stroke="#1b1726"
                strokeLinejoin="round"
                strokeWidth="4"
              />
              {/* Clasped hands resting cleanly at the center waist in classic VIP security posture. */}
              <rect
                fill="#e3af8a"
                height="18"
                rx="8"
                stroke="#1b1726"
                strokeWidth="3.5"
                width="34"
                x="102"
                y="189"
              />
            </g>
          )}
        </g>

        {/* Animated amber radio arcs pulsing near the earpiece whenever the guard tunes into HQ chatter. */}
        <AnimatePresence>
          {isAlert && (
            <motion.g
              animate={{ opacity: [0.25, 0.95, 0.25], scale: [0.92, 1.08, 0.92] }}
              exit={{ opacity: 0 }}
              initial={{ opacity: 0 }}
              style={{
                originX: "178px",
                originY: "82px",
                transformBox: "view-box",
              }}
              transition={{ duration: 1.1, ease: "easeInOut", repeat: Infinity }}
            >
              <path
                d="M174 72 Q183 82 174 92"
                fill="none"
                stroke="#fbbf24"
                strokeLinecap="round"
                strokeWidth="3.5"
              />
              <path
                d="M182 65 Q195 82 182 99"
                fill="none"
                stroke="#fbbf24"
                strokeLinecap="round"
                strokeWidth="3.5"
              />
            </motion.g>
          )}
        </AnimatePresence>

        {/* Pulsing red Paper Mario exclamation alert hovering over the guard when suspicion enters high danger. */}
        <AnimatePresence>
          {isTense && (
            <motion.g
              animate={{ scale: [1, 1.15, 1], y: [0, -5, 0] }}
              exit={{ opacity: 0, scale: 0.5 }}
              initial={{ opacity: 0, scale: 0.4, y: 10 }}
              style={{
                originX: "120px",
                originY: "6px",
                transformBox: "view-box",
              }}
              transition={{ duration: 0.55, ease: "easeInOut", repeat: Infinity }}
            >
              <rect
                fill="#f43f5e"
                height="26"
                rx="6"
                stroke="#1b1726"
                strokeWidth="3.5"
                width="12"
                x="114"
                y="-18"
              />
              <circle
                cx="120"
                cy="16"
                fill="#f43f5e"
                r="6.5"
                stroke="#1b1726"
                strokeWidth="3.5"
              />
            </motion.g>
          )}
        </AnimatePresence>

        {/* Paper Mario jagged comic burst popping the instant the guard reaches and grabs the presenter. */}
        <AnimatePresence>
          {isGrabbed && (
            <motion.g
              animate={{ opacity: 1, rotate: -6, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.5 }}
              initial={{ opacity: 0, rotate: 12, scale: 0.2, y: 18 }}
              style={{
                originX: "112px",
                originY: "-4px",
                transformBox: "view-box",
              }}
              transition={{ damping: 12, stiffness: 320, type: "spring" }}
            >
              <polygon
                fill="#facc15"
                points="38,-20 62,-12 78,-32 102,-16 128,-34 144,-14 176,-22 166,0 190,12 160,20 168,38 134,24 110,38 90,22 56,34 66,14 36,6 60,-4"
                stroke="#1b1726"
                strokeLinejoin="round"
                strokeWidth="4"
              />
              <text
                dominantBaseline="middle"
                fill="#991b1b"
                fontFamily="ui-sans-serif, system-ui, sans-serif"
                fontSize="15"
                fontWeight="900"
                letterSpacing="0.03em"
                textAnchor="middle"
                x="114"
                y="5"
              >
                {/* Slightly smaller 15px font keeps the longer Turkish starburst cry inside the polygon bounds. */}
                YAKALANDIN!
              </text>
            </motion.g>
          )}
        </AnimatePresence>
      </svg>
    </motion.div>
  );
}
