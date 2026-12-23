// Motion drives per-person Paper Mario torso posture, independent head motion, mistake shockwaves, and speech-bubble pops.
import {
  AnimatePresence,
  motion,
  type TargetAndTransition,
  type Transition,
} from "motion/react";
// Memo prevents unnecessary crowd re-renders when discrete props stay stable; hooks manage reaction timers.
import { memo, useEffect, useRef, useState } from "react";
// useAudienceRemark drives non-repeating crowd speech bubbles directly above seated executives.
import { useAudienceRemark } from "../../hooks/useAudienceRemark";
// SuspicionSnapshot and SuspicionTrigger align speech bubbles, mistake flinches, pause reactions, and overload directly with useSuspicionEngine.
import type {
  SuspicionSnapshot,
  SuspicionTrigger,
} from "../../hooks/useSuspicionEngine";
// Shared unions keep mood and game-phase states consistent with App and Stage.
import type { AudienceMood, GamePhase } from "../../types";
// Paper Mario comic emotes and animated silhouette gesture props give each personality expressive body language.
import {
  AudienceEmoteBubble,
  AudienceGestureProp,
  type AudienceEmoteType,
  type AudienceGestureType,
} from "./AudienceEmotes";

// Quantized suspicion bands (0 calm, 1 uneasy, 2 tense, 3 critical) so AudienceCutouts reacts to severity without re-rendering every frame.
export type SuspicionTier = 0 | 1 | 2 | 3;

// Props accepted by the foreground back-of-head audience component; keys are ordered alphabetically.
export interface AudienceCutoutsProps {
  // Current mood controlling ambient posture, rim lighting, and resting personality loops.
  audienceMood?: AudienceMood;
  // False before the first keystroke so slide-wave reactions stay quiet on initial mount.
  hasStarted?: boolean;
  // True when an accidental terminal leak flashes across the projection curtain, startling the room.
  isSlideGlitching?: boolean;
  // Latest engine trigger differentiating steady flow, awkward pauses, typos, and 100% overload.
  lastTrigger?: SuspicionTrigger;
  // Monotonic typo counter firing a fresh room-wide flinch and rotating grumpy emotes on every single mistake.
  mistakeCount?: number;
  // Active game phase driving standing-ovation cheers on victory or security lockdown on game over.
  phase?: GamePhase;
  // Active slide index firing subtle left-to-right auditorium reaction waves when slides advance.
  slideIndex?: number;
  // Optional live suspicion snapshot enabling Paper Mario speech bubbles over audience heads; omitting hides bubbles cleanly.
  suspicionSnapshot?: SuspicionSnapshot;
  // Quantized suspicion severity scaling how many executives flare up visibly on mistakes.
  suspicionTier?: SuspicionTier;
}

// Distinct back-of-head hairstyle variants giving the bank exec crowd Paper Mario silhouette variety.
type HairStyle =
  | "bald"
  | "bob"
  | "bun"
  | "curly"
  | "pompadour"
  | "short"
  | "spiky";

// Six distinct boardroom personality archetypes so adjacent seats animate and react in varied, lifelike ways.
type AudiencePersonality =
  | "grump"
  | "nodder"
  | "notetaker"
  | "security"
  | "sleeper"
  | "whisperer";

// Typed definition for a single seated crowd cutout; keys are ordered alphabetically.
interface AudienceMember {
  // Individual speed multiplier preventing seats with the same archetype from syncing up robotically.
  baseTempo: number;
  // Hair silhouette drawn atop the back of the head.
  hairStyle: HairStyle;
  // Fill color for the executive's hair or scalp silhouette.
  hairTone: string;
  // Optional glasses temple arms peeking past the ears from behind.
  hasGlasses?: boolean;
  // Optional security earpiece coil paired with the security personality.
  hasSecurityEarpiece?: boolean;
  // Horizontal center coordinate inside the 1200x225 audience SVG viewBox.
  horizontalCenter: number;
  // Fill color for the back of the suit jacket and shoulders.
  jacketTone: string;
  // Archetype driving distinct idle loops, gesture props, and mistake reactions.
  personality: AudiencePersonality;
  // Per-member phase offset in seconds so ambient loops ripple naturally across the room.
  phaseDelay: number;
  // Uniform scale multiplier separating smaller back-row silhouettes from larger front-row cutouts.
  scale: number;
  // Unique seat number (0 to 17) used for deterministic rotating spotlight selection on mistakes.
  seatIndex: number;
  // Vertical offset adjusting individual seating height.
  verticalOffset: number;
  // Horizontal direction (-1 left, 1 right) the member leans when whispering or glancing at a neighbor.
  whisperDirection: -1 | 1;
}

// Computed motion, prop, and comic emote bundle for one seat's current frame state; keys ordered alphabetically.
interface SeatAnimationPlan {
  // Floating comic badge above the head, or null when no badge should display.
  emote: AudienceEmoteType | null;
  // Horizontal shift for the comic badge so whispers and earpiece alerts hug the active side.
  emoteOffset: number;
  // Raised silhouette limb or prop beside the shoulders, or null when resting.
  gesture: AudienceGestureType | null;
  // Independent head keyframes (nods, angry shakes, 2.5D head turns, or sleepy droops).
  headAnimate: TargetAndTransition;
  // Transition timing for the head group.
  headTransition: Transition;
  // Per-seat rim highlight color so grumpy or startled members flash hot crimson/amber individually.
  rimHighlight: string;
  // Torso and shoulder keyframes (posture height, slouching, leaning, or Paper Mario squash-and-stretch).
  torsoAnimate: TargetAndTransition;
  // Transition timing for the torso group.
  torsoTransition: Transition;
}

// Duration a typo shockwave holds grumpy reactions and comic badges before easing back to ambient life.
const MISTAKE_REACTION_DURATION_MILLISECONDS = 1200;
// Duration a slide-advance ripple holds attentive nods, applause, or scrutiny across the crowd.
const SLIDE_REACTION_DURATION_MILLISECONDS = 1050;

// Back row of executives seated directly below the stage riser with varied archetypes so neighbors contrast cleanly.
const backRowMembers: AudienceMember[] = [
  { baseTempo: 0.94, hairStyle: "short", hairTone: "#231c33", horizontalCenter: 95, jacketTone: "#2a233d", personality: "nodder", phaseDelay: 0.1, scale: 0.84, seatIndex: 0, verticalOffset: 42, whisperDirection: 1 },
  { baseTempo: 1.08, hairStyle: "bun", hairTone: "#35263f", horizontalCenter: 220, jacketTone: "#252940", personality: "whisperer", phaseDelay: 0.5, scale: 0.84, seatIndex: 1, verticalOffset: 40, whisperDirection: 1 },
  { baseTempo: 0.88, hairStyle: "bald", hairTone: "#c49c85", hasGlasses: true, horizontalCenter: 350, jacketTone: "#2c243a", personality: "grump", phaseDelay: 0.25, scale: 0.85, seatIndex: 2, verticalOffset: 44, whisperDirection: -1 },
  { baseTempo: 1.14, hairStyle: "pompadour", hairTone: "#261f38", horizontalCenter: 485, jacketTone: "#232a3d", personality: "notetaker", phaseDelay: 0.7, scale: 0.84, seatIndex: 3, verticalOffset: 38, whisperDirection: 1 },
  { baseTempo: 0.96, hairStyle: "bob", hairTone: "#3b283b", horizontalCenter: 615, jacketTone: "#2d2238", personality: "sleeper", phaseDelay: 0.35, scale: 0.84, seatIndex: 4, verticalOffset: 42, whisperDirection: -1 },
  { baseTempo: 1.04, hairStyle: "spiky", hairTone: "#202336", hasSecurityEarpiece: true, horizontalCenter: 745, jacketTone: "#1f2436", personality: "security", phaseDelay: 0.6, scale: 0.85, seatIndex: 5, verticalOffset: 40, whisperDirection: -1 },
  { baseTempo: 0.9, hairStyle: "curly", hairTone: "#2d2138", hasGlasses: true, horizontalCenter: 880, jacketTone: "#2b253d", personality: "nodder", phaseDelay: 0.15, scale: 0.84, seatIndex: 6, verticalOffset: 41, whisperDirection: -1 },
  { baseTempo: 1.12, hairStyle: "short", hairTone: "#3a344d", horizontalCenter: 1010, jacketTone: "#262238", personality: "grump", phaseDelay: 0.45, scale: 0.85, seatIndex: 7, verticalOffset: 43, whisperDirection: -1 },
  { baseTempo: 1.02, hairStyle: "bun", hairTone: "#251d33", horizontalCenter: 1125, jacketTone: "#2a243b", personality: "whisperer", phaseDelay: 0.8, scale: 0.83, seatIndex: 8, verticalOffset: 40, whisperDirection: -1 },
];

// Front row seated closest to the camera along the bottom lip with contrasting archetypes from the seats directly behind them.
const frontRowMembers: AudienceMember[] = [
  { baseTempo: 1.06, hairStyle: "bob", hairTone: "#1b1429", horizontalCenter: 45, jacketTone: "#181426", personality: "whisperer", phaseDelay: 0.2, scale: 1.04, seatIndex: 9, verticalOffset: 78, whisperDirection: 1 },
  { baseTempo: 0.92, hairStyle: "bald", hairTone: "#9e7a69", hasGlasses: true, horizontalCenter: 175, jacketTone: "#1b172b", personality: "sleeper", phaseDelay: 0.65, scale: 1.05, seatIndex: 10, verticalOffset: 82, whisperDirection: 1 },
  { baseTempo: 1.1, hairStyle: "curly", hairTone: "#1e162e", horizontalCenter: 310, jacketTone: "#171829", personality: "nodder", phaseDelay: 0.1, scale: 1.06, seatIndex: 11, verticalOffset: 76, whisperDirection: -1 },
  { baseTempo: 0.98, hairStyle: "short", hairTone: "#241d36", hasSecurityEarpiece: true, horizontalCenter: 450, jacketTone: "#151929", personality: "security", phaseDelay: 0.5, scale: 1.05, seatIndex: 12, verticalOffset: 80, whisperDirection: -1 },
  { baseTempo: 0.86, hairStyle: "bun", hairTone: "#21162b", horizontalCenter: 585, jacketTone: "#1b1529", personality: "grump", phaseDelay: 0.3, scale: 1.04, seatIndex: 13, verticalOffset: 77, whisperDirection: 1 },
  { baseTempo: 1.16, hairStyle: "pompadour", hairTone: "#1c172b", hasGlasses: true, horizontalCenter: 720, jacketTone: "#19182b", personality: "notetaker", phaseDelay: 0.75, scale: 1.05, seatIndex: 14, verticalOffset: 76, whisperDirection: -1 },
  { baseTempo: 0.95, hairStyle: "spiky", hairTone: "#221b33", horizontalCenter: 860, jacketTone: "#1c1629", personality: "whisperer", phaseDelay: 0.4, scale: 1.05, seatIndex: 15, verticalOffset: 80, whisperDirection: -1 },
  { baseTempo: 1.04, hairStyle: "bob", hairTone: "#1d152b", horizontalCenter: 995, jacketTone: "#181629", personality: "nodder", phaseDelay: 0.85, scale: 1.04, seatIndex: 16, verticalOffset: 78, whisperDirection: -1 },
  { baseTempo: 0.9, hairStyle: "short", hairTone: "#261f38", horizontalCenter: 1140, jacketTone: "#1a1529", personality: "grump", phaseDelay: 0.25, scale: 1.05, seatIndex: 17, verticalOffset: 81, whisperDirection: -1 },
];

// Deterministic hash rotating which seats get comic emotes per event so consecutive typos wake different executives without random render flicker.
function isSeatSpotlighted(
  seatIndex: number,
  eventCount: number,
  quota: number,
): boolean {
  return ((seatIndex * 7 + eventCount * 5) % 18) < quota;
}

// Computes distinct torso motion, head motion, gesture props, and comic emotes for a single executive based on their personality and live presentation events.
function buildSeatAnimationPlan({
  audienceMood,
  isMistakeReacting,
  isOverloaded,
  isPauseStalling,
  isSlideGlitching,
  isSlideReacting,
  member,
  mistakeCount,
  phase,
  slideIndex,
  suspicionTier,
}: {
  audienceMood: AudienceMood;
  isMistakeReacting: boolean;
  isOverloaded: boolean;
  isPauseStalling: boolean;
  isSlideGlitching: boolean;
  isSlideReacting: boolean;
  member: AudienceMember;
  mistakeCount: number;
  phase: GamePhase;
  slideIndex: number;
  suspicionTier: SuspicionTier;
}): SeatAnimationPlan {
  // Alternating polarity ensures back-to-back typos flip head-shake direction so Motion re-fires a visible jolt every single time.
  const mistakePolarity = mistakeCount % 2 === 0 ? 1 : -1;
  // Staggered wave delay radiating outward from the presenter's left-side podium across the room.
  const waveDelay = (member.horizontalCenter / 1200) * 0.22;
  // Default rim light shifts from cool conference white to nervous rose as suspicion climbs.
  const baseRimHighlight =
    audienceMood === "suspicious" || suspicionTier >= 2 ? "#fb7185" : "#cbd5e1";

  // 1. Victory: joyful Paper Mario standing-ovation bounce, clapping hands, and celebratory sparkles.
  if (phase === "won") {
    const showsClap =
      member.personality === "nodder" ||
      member.personality === "whisperer" ||
      member.seatIndex % 3 === 0;
    return {
      emote: member.seatIndex % 4 === 0 ? "clap" : null,
      emoteOffset: 0,
      gesture: showsClap ? "clap" : null,
      headAnimate: {
        rotate: [-6, 6, -6],
        x: 0,
        y: [0, -5, 0],
      },
      headTransition: {
        delay: member.phaseDelay * 0.4,
        duration: 0.46 * member.baseTempo,
        ease: "easeInOut",
        repeat: Infinity,
      },
      rimHighlight: "#5eead4",
      torsoAnimate: {
        rotate: [-2.5, 2.5, -2.5],
        scaleX: [1.03, 0.96, 1.03],
        scaleY: [0.96, 1.07, 0.96],
        x: 0,
        y: [0, -14, 0],
      },
      torsoTransition: {
        delay: member.phaseDelay * 0.4,
        duration: 0.46 * member.baseTempo,
        ease: "easeInOut",
        repeat: Infinity,
      },
    };
  }

  // 2. Cover blown, 100% overload, or accidental terminal leak glitch: room-wide uproar tailored to each personality.
  if (phase === "lost" || isOverloaded || isSlideGlitching) {
    const isSecurity = member.personality === "security";
    const isGrump = member.personality === "grump";
    const isWhisperer = member.personality === "whisperer";
    const isNotetaker = member.personality === "notetaker";

    return {
      emote: isSecurity
        ? "security"
        : isGrump
          ? "anger"
          : isWhisperer
            ? "whisper"
            : isSeatSpotlighted(member.seatIndex, mistakeCount + slideIndex, 10)
              ? "double-take"
              : null,
      emoteOffset: isSecurity ? 16 : isWhisperer ? member.whisperDirection * 14 : 0,
      gesture: isSecurity
        ? "earpiece"
        : isGrump
          ? "grump-hand"
          : isNotetaker
            ? "notepad"
            : null,
      headAnimate: isWhisperer
        ? {
            rotate: [member.whisperDirection * 9, member.whisperDirection * 15, member.whisperDirection * 7],
            x: member.whisperDirection * 5,
            y: [-2, 2, -2],
          }
        : {
            rotate: [-8 * mistakePolarity, 8 * mistakePolarity, -6 * mistakePolarity],
            x: [-3 * mistakePolarity, 3 * mistakePolarity, -2 * mistakePolarity],
            y: [-4, -1, -4],
          },
      headTransition: {
        delay: waveDelay * 0.4,
        duration: 0.36 * member.baseTempo,
        ease: "easeInOut",
        repeat: Infinity,
      },
      rimHighlight: "#f43f5e",
      torsoAnimate: isWhisperer
        ? {
            rotate: member.whisperDirection * 9,
            scaleX: 1.02,
            scaleY: 1.02,
            x: member.whisperDirection * 12,
            y: [-8, -12, -8],
          }
        : {
            rotate: [-2.5, 2.5, -2.5],
            scaleX: [1.03, 0.98, 1.03],
            scaleY: [1.02, 1.06, 1.02],
            x: [-2, 2, -2],
            y: [-9, -14, -9],
          },
      torsoTransition: {
        delay: waveDelay * 0.4,
        duration: 0.42 * member.baseTempo,
        ease: "easeInOut",
        repeat: Infinity,
      },
    };
  }

  // 3. Mistake shockwave: rotating spotlight seats flare visibly grumpy/suspicious while the rest of the crowd ripples in shock.
  if (isMistakeReacting) {
    // Scale the number of loudly reacting seats with suspicion so early slips feel subtle and late slips rattle half the room.
    const spotlightQuota =
      suspicionTier >= 2 ? 10 : suspicionTier === 1 ? 6 : 4;
    const isSpotlight =
      isSeatSpotlighted(member.seatIndex, mistakeCount, spotlightQuota) ||
      (suspicionTier >= 1 &&
        (member.personality === "grump" || member.personality === "security"));

    // Grumpy executives hunch up and furiously shake their heads with anger/grumble badges and exasperated hand waves.
    if (member.personality === "grump" && isSpotlight) {
      return {
        emote: suspicionTier >= 1 ? "anger" : "grumble",
        emoteOffset: -10,
        gesture: "grump-hand",
        headAnimate: {
          rotate: [
            -10 * mistakePolarity,
            10 * mistakePolarity,
            -8 * mistakePolarity,
            6 * mistakePolarity,
            -3 * mistakePolarity,
          ],
          x: [-4 * mistakePolarity, 4 * mistakePolarity, -3 * mistakePolarity, 0],
          y: [3, 5, 3],
        },
        headTransition: {
          delay: waveDelay * 0.5,
          duration: 0.52,
          ease: "easeOut",
        },
        rimHighlight: "#fb7185",
        torsoAnimate: {
          rotate: [-2 * mistakePolarity, 2 * mistakePolarity, 0],
          scaleX: [1.08, 1.04, 1.06],
          scaleY: [0.92, 0.96, 0.94],
          x: 0,
          y: [-4, -8, -5],
        },
        torsoTransition: {
          delay: waveDelay * 0.5,
          duration: 0.4,
          ease: "easeOut",
        },
      };
    }

    // Undercover security snaps bolt upright, grabs the coiled earpiece, and whips eyes toward the podium.
    if (member.personality === "security" && isSpotlight) {
      return {
        emote: "security",
        emoteOffset: 16,
        gesture: "earpiece",
        headAnimate: {
          rotate: [-6, -9, -5],
          x: [-5, -6, -4],
          y: [-5, -3, -4],
        },
        headTransition: {
          delay: waveDelay * 0.35,
          duration: 0.32,
          ease: "easeOut",
        },
        rimHighlight: "#f43f5e",
        torsoAnimate: {
          rotate: -2,
          scaleX: 0.97,
          scaleY: [1.08, 1.04],
          x: -2,
          y: [-14, -10],
        },
        torsoTransition: {
          delay: waveDelay * 0.35,
          duration: 0.28,
          ease: "easeOut",
        },
      };
    }

    // Sleepers jolt straight out of their chair slump in classic Paper Mario squash-and-stretch surprise.
    if (member.personality === "sleeper" && isSpotlight) {
      return {
        emote: suspicionTier >= 1 ? "double-take" : "confused",
        emoteOffset: 0,
        gesture: null,
        headAnimate: {
          rotate: [10 * mistakePolarity, -7 * mistakePolarity, 4 * mistakePolarity, 0],
          x: [3 * mistakePolarity, -3 * mistakePolarity, 0],
          y: [-10, -4, -6],
        },
        headTransition: {
          delay: waveDelay * 0.6,
          duration: 0.45,
          ease: "easeOut",
        },
        rimHighlight: "#fbbf24",
        torsoAnimate: {
          rotate: 0,
          scaleX: [0.9, 1.05, 1],
          scaleY: [1.14, 0.97, 1.02],
          x: 0,
          y: [-16, -6, -8],
        },
        torsoTransition: {
          delay: waveDelay * 0.6,
          duration: 0.42,
          ease: "easeOut",
        },
      };
    }

    // Whisperers immediately lean far over into their neighbor's personal space to gossip about the blunder.
    if (member.personality === "whisperer" && isSpotlight) {
      return {
        emote: "whisper",
        emoteOffset: member.whisperDirection * 15,
        gesture: null,
        headAnimate: {
          rotate: [
            member.whisperDirection * 12,
            member.whisperDirection * 6,
            member.whisperDirection * 14,
          ],
          x: member.whisperDirection * 6,
          y: [0, 3, 0],
        },
        headTransition: {
          delay: waveDelay * 0.5,
          duration: 0.46,
          ease: "easeInOut",
        },
        rimHighlight: "#fbbf24",
        torsoAnimate: {
          rotate: member.whisperDirection * 10,
          scaleX: 1,
          scaleY: 1,
          x: member.whisperDirection * 13,
          y: -6,
        },
        torsoTransition: {
          delay: waveDelay * 0.5,
          duration: 0.34,
          ease: "easeOut",
        },
      };
    }

    // Notetakers whip out their yellow legal pad and furiously log the speaker's slip-up.
    if (member.personality === "notetaker" && isSpotlight) {
      return {
        emote: suspicionTier >= 1 ? "double-take" : "confused",
        emoteOffset: -6,
        gesture: "notepad",
        headAnimate: {
          rotate: [-5, 4, -5, 2],
          x: -2,
          y: [2, 6, 2, 5],
        },
        headTransition: {
          delay: waveDelay * 0.5,
          duration: 0.42,
          ease: "easeInOut",
        },
        rimHighlight: "#fbbf24",
        torsoAnimate: {
          rotate: 2,
          scaleX: 1.02,
          scaleY: 1.03,
          x: 0,
          y: -8,
        },
        torsoTransition: {
          delay: waveDelay * 0.5,
          duration: 0.3,
          ease: "easeOut",
        },
      };
    }

    // Spotlighted nodders abruptly halt their cheerleading and shake their heads in bewildered disappointment.
    if (isSpotlight) {
      return {
        emote: suspicionTier >= 2 ? "grumble" : suspicionTier === 1 ? "double-take" : "confused",
        emoteOffset: 0,
        gesture: null,
        headAnimate: {
          rotate: [
            -8 * mistakePolarity,
            8 * mistakePolarity,
            -5 * mistakePolarity,
            0,
          ],
          x: [-3 * mistakePolarity, 3 * mistakePolarity, 0],
          y: [-3, 0],
        },
        headTransition: {
          delay: waveDelay * 0.55,
          duration: 0.48,
          ease: "easeOut",
        },
        rimHighlight: suspicionTier >= 1 ? "#fb7185" : "#fbbf24",
        torsoAnimate: {
          rotate: -1.5 * mistakePolarity,
          scaleX: [1.05, 1],
          scaleY: [0.95, 1.02],
          x: 0,
          y: [-9, -5],
        },
        torsoTransition: {
          delay: waveDelay * 0.55,
          duration: 0.34,
          ease: "easeOut",
        },
      };
    }

    // Non-spotlighted seats still ripple with a quick Paper Mario flinch so the entire auditorium feels the mistake.
    return {
      emote: null,
      emoteOffset: 0,
      gesture: null,
      headAnimate: {
        rotate: [-5 * mistakePolarity, 4 * mistakePolarity, 0],
        x: [-2 * mistakePolarity, 2 * mistakePolarity, 0],
        y: [-3, 0],
      },
      headTransition: {
        delay: waveDelay,
        duration: 0.42,
        ease: "easeOut",
      },
      rimHighlight: suspicionTier >= 1 ? "#fb7185" : "#e2e8f0",
      torsoAnimate: {
        rotate: member.whisperDirection * 2.5,
        scaleX: [1.04, 1],
        scaleY: [0.96, 1.02],
        x: member.whisperDirection * 3,
        y: [-7, -3],
      },
      torsoTransition: {
        delay: waveDelay,
        duration: 0.36,
        ease: "easeOut",
      },
    };
  }

  // 4. Awkward pause stall: the crowd visibly grows restless, huddles in whispers, and side-eyes the frozen speaker.
  if (isPauseStalling) {
    const isWhisperer = member.personality === "whisperer";
    const isGrump = member.personality === "grump";
    const isSecurity = member.personality === "security";
    const pauseSpotlight = isSeatSpotlighted(member.seatIndex, slideIndex + 3, 5);

    return {
      emote: isWhisperer && pauseSpotlight
        ? "whisper"
        : isGrump && pauseSpotlight
          ? "grumble"
          : isSecurity && suspicionTier >= 1
            ? "security"
            : pauseSpotlight
              ? "confused"
              : null,
      emoteOffset: isWhisperer ? member.whisperDirection * 14 : isSecurity ? 15 : 0,
      gesture: isSecurity && suspicionTier >= 1 ? "earpiece" : null,
      headAnimate: isWhisperer
        ? {
            rotate: [member.whisperDirection * 6, member.whisperDirection * 12, member.whisperDirection * 6],
            x: member.whisperDirection * 4,
            y: [0, 2, 0],
          }
        : {
            rotate: [-5, 5, -5],
            x: [-3, 3, -3],
            y: [-2, 1, -2],
          },
      headTransition: {
        delay: member.phaseDelay * 0.5,
        duration: 1.05 * member.baseTempo,
        ease: "easeInOut",
        repeat: Infinity,
      },
      rimHighlight: suspicionTier >= 1 ? "#fb7185" : "#fde68a",
      torsoAnimate: isWhisperer
        ? {
            rotate: member.whisperDirection * 7,
            scaleX: 1,
            scaleY: 1,
            x: member.whisperDirection * 9,
            y: [-5, -8, -5],
          }
        : {
            rotate: [-1.8, 1.8, -1.8],
            scaleX: 1.01,
            scaleY: 1.02,
            x: 0,
            y: [-6, -10, -6],
          },
      torsoTransition: {
        delay: member.phaseDelay * 0.5,
        duration: 1.15 * member.baseTempo,
        ease: "easeInOut",
        repeat: Infinity,
      },
    };
  }

  // 5. Slide advance wave: a brief left-to-right auditorium reaction mirroring how well the presentation is landing.
  if (isSlideReacting) {
    const isSlideSpotlight = isSeatSpotlighted(member.seatIndex, slideIndex, 4);

    if (audienceMood === "engaged") {
      const isNodder = member.personality === "nodder";
      const isNotetaker = member.personality === "notetaker";
      return {
        emote: isNodder && isSlideSpotlight ? "clap" : null,
        emoteOffset: 0,
        gesture: isNodder && isSlideSpotlight
          ? "clap"
          : isNotetaker
            ? "notepad"
            : null,
        headAnimate: isNodder
          ? { rotate: [0, 3, 0, 3, 0], x: 0, y: [0, 7, -2, 6, 0] }
          : { rotate: [0, 2.5, 0], x: 2, y: [-3, 2, 0] },
        headTransition: {
          delay: waveDelay,
          duration: 0.65,
          ease: "easeInOut",
        },
        rimHighlight: "#99f6e4",
        torsoAnimate: {
          rotate: [0, 1.4, 0],
          scaleX: 1,
          scaleY: [1, 1.04, 1],
          x: 0,
          y: [0, -7, 0],
        },
        torsoTransition: {
          delay: waveDelay,
          duration: 0.6,
          ease: "easeOut",
        },
      };
    }

    if (audienceMood === "bored") {
      return {
        emote:
          member.personality === "sleeper" && isSlideSpotlight
            ? "sleep"
            : member.personality === "grump" && isSlideSpotlight
              ? "grumble"
              : null,
        emoteOffset: 0,
        gesture: null,
        headAnimate: {
          rotate: [-4, 4, -2],
          x: 0,
          y: [6, 10, 8],
        },
        headTransition: {
          delay: waveDelay,
          duration: 0.75,
          ease: "easeInOut",
        },
        rimHighlight: "#94a3b8",
        torsoAnimate: {
          rotate: member.whisperDirection * 2,
          scaleX: 1.02,
          scaleY: 0.96,
          x: 0,
          y: [6, 11, 8],
        },
        torsoTransition: {
          delay: waveDelay,
          duration: 0.75,
          ease: "easeInOut",
        },
      };
    }

    // Suspicious slide transition: executives crane upward squinting skeptically at the fresh chart.
    return {
      emote: isSlideSpotlight ? "confused" : null,
      emoteOffset: 0,
      gesture: member.personality === "notetaker" ? "notepad" : null,
      headAnimate: {
        rotate: [-4, 4, 0],
        x: [2, -2, 0],
        y: [-6, -3],
      },
      headTransition: {
        delay: waveDelay,
        duration: 0.55,
        ease: "easeOut",
      },
      rimHighlight: "#fb7185",
      torsoAnimate: {
        rotate: 0,
        scaleX: 1,
        scaleY: 1.04,
        x: 0,
        y: [-10, -7],
      },
      torsoTransition: {
        delay: waveDelay,
        duration: 0.5,
        ease: "easeOut",
      },
    };
  }

  // 6. Steady ambient personality loops differentiated by both archetype and live crowd mood.
  switch (member.personality) {
    case "grump":
      if (audienceMood === "suspicious") {
        return {
          emote: member.seatIndex === 2 || member.seatIndex === 13 ? "grumble" : null,
          emoteOffset: -10,
          gesture: null,
          headAnimate: {
            rotate: [-5, 5, -5],
            x: [-2, 2, -2],
            y: [1, 3, 1],
          },
          headTransition: {
            delay: member.phaseDelay,
            duration: 1.25 * member.baseTempo,
            ease: "easeInOut",
            repeat: Infinity,
          },
          rimHighlight: "#fb7185",
          torsoAnimate: {
            rotate: [-1.5, 1.5, -1.5],
            scaleX: [1.04, 1.07, 1.04],
            scaleY: [0.96, 0.94, 0.96],
            x: 0,
            y: [-5, -8, -5],
          },
          torsoTransition: {
            delay: member.phaseDelay,
            duration: 1.4 * member.baseTempo,
            ease: "easeInOut",
            repeat: Infinity,
          },
        };
      }
      if (audienceMood === "bored") {
        // Heavy exasperated sigh heave paired with a slow disapproving head shake.
        return {
          emote: member.seatIndex === 2 ? "grumble" : null,
          emoteOffset: -8,
          gesture: null,
          headAnimate: {
            rotate: [-5.5, 5.5, -5.5],
            x: [-2, 2, -2],
            y: [3, 5, 3],
          },
          headTransition: {
            delay: member.phaseDelay,
            duration: 3.1 * member.baseTempo,
            ease: "easeInOut",
            repeat: Infinity,
          },
          rimHighlight: baseRimHighlight,
          torsoAnimate: {
            rotate: [-1, 1, -1],
            scaleX: [1, 1.03, 1],
            scaleY: [1, 1.05, 0.96, 1],
            x: 0,
            y: [6, 2, 10, 6],
          },
          torsoTransition: {
            delay: member.phaseDelay,
            duration: 3.4 * member.baseTempo,
            ease: "easeInOut",
            repeat: Infinity,
          },
        };
      }
      // Hard-to-impress cynic stays mostly stiff with a reluctant tiny tilt when engaged.
      return {
        emote: null,
        emoteOffset: 0,
        gesture: null,
        headAnimate: {
          rotate: [-1.4, 1.4, -1.4],
          x: 0,
          y: [0, 1.5, 0],
        },
        headTransition: {
          delay: member.phaseDelay,
          duration: 3.2 * member.baseTempo,
          ease: "easeInOut",
          repeat: Infinity,
        },
        rimHighlight: baseRimHighlight,
        torsoAnimate: {
          rotate: [-0.5, 0.5, -0.5],
          scaleX: 1,
          scaleY: [1, 1.01, 1],
          x: 0,
          y: [1, -1.5, 1],
        },
        torsoTransition: {
          delay: member.phaseDelay,
          duration: 3.2 * member.baseTempo,
          ease: "easeInOut",
          repeat: Infinity,
        },
      };

    case "nodder":
      if (audienceMood === "suspicious") {
        // Nervous quick glances replacing their usual cheerful nodding.
        return {
          emote: null,
          emoteOffset: 0,
          gesture: null,
          headAnimate: {
            rotate: [-4.5, 4.5, -4.5],
            x: [-3, 3, -3],
            y: [-3, -1, -3],
          },
          headTransition: {
            delay: member.phaseDelay,
            duration: 1.15 * member.baseTempo,
            ease: "easeInOut",
            repeat: Infinity,
          },
          rimHighlight: "#fb7185",
          torsoAnimate: {
            rotate: [-1.8, 1.8, -1.8],
            scaleX: 1,
            scaleY: 1.02,
            x: 0,
            y: [-7, -11, -7],
          },
          torsoTransition: {
            delay: member.phaseDelay,
            duration: 1.15 * member.baseTempo,
            ease: "easeInOut",
            repeat: Infinity,
          },
        };
      }
      if (audienceMood === "bored") {
        return {
          emote: null,
          emoteOffset: 0,
          gesture: null,
          headAnimate: {
            rotate: [-2.5, 2.5, -2.5],
            x: 0,
            y: [4, 7, 4],
          },
          headTransition: {
            delay: member.phaseDelay,
            duration: 3.4 * member.baseTempo,
            ease: "easeInOut",
            repeat: Infinity,
          },
          rimHighlight: baseRimHighlight,
          torsoAnimate: {
            rotate: [-1, 1, -1],
            scaleX: 1,
            scaleY: 0.98,
            x: 0,
            y: [7, 10, 7],
          },
          torsoTransition: {
            delay: member.phaseDelay,
            duration: 3.4 * member.baseTempo,
            ease: "easeInOut",
            repeat: Infinity,
          },
        };
      }
      // Enthusiastic rhythmic corporate double-nod when the speaker is flowing smoothly.
      return {
        emote: null,
        emoteOffset: 0,
        gesture: null,
        headAnimate: {
          rotate: [-1, 2, -1],
          x: 0,
          y: [0, 6.5, -1, 5.5, 0],
        },
        headTransition: {
          delay: member.phaseDelay,
          duration: 1.85 * member.baseTempo,
          ease: "easeInOut",
          repeat: Infinity,
        },
        rimHighlight: baseRimHighlight,
        torsoAnimate: {
          rotate: [-1, 1, -1],
          scaleX: 1,
          scaleY: [1, 1.025, 1],
          x: 0,
          y: [0, -6, 0],
        },
        torsoTransition: {
          delay: member.phaseDelay,
          duration: 1.85 * member.baseTempo,
          ease: "easeInOut",
          repeat: Infinity,
        },
      };

    case "notetaker":
      if (audienceMood === "suspicious") {
        // Frantic compliance auditing with legal pad held high and rapid head flicks between podium and notes.
        return {
          emote: null,
          emoteOffset: 0,
          gesture: "notepad",
          headAnimate: {
            rotate: [-3, 5, -3],
            x: [-2, 1, -2],
            y: [-2, 5, -2],
          },
          headTransition: {
            delay: member.phaseDelay,
            duration: 0.95 * member.baseTempo,
            ease: "easeInOut",
            repeat: Infinity,
          },
          rimHighlight: "#fb7185",
          torsoAnimate: {
            rotate: [1, 3, 1],
            scaleX: 1.01,
            scaleY: 1.03,
            x: 0,
            y: [-7, -10, -7],
          },
          torsoTransition: {
            delay: member.phaseDelay,
            duration: 1.1 * member.baseTempo,
            ease: "easeInOut",
            repeat: Infinity,
          },
        };
      }
      return {
        emote: null,
        emoteOffset: 0,
        gesture: audienceMood === "engaged" && member.seatIndex === 3 ? "notepad" : null,
        headAnimate: {
          rotate: audienceMood === "bored" ? [2, 6, 2] : [-1, 3, -1],
          x: 0,
          y: audienceMood === "bored" ? [6, 11, 6] : [0, 5, 0],
        },
        headTransition: {
          delay: member.phaseDelay,
          duration: (audienceMood === "bored" ? 3.2 : 2.1) * member.baseTempo,
          ease: "easeInOut",
          repeat: Infinity,
        },
        rimHighlight: baseRimHighlight,
        torsoAnimate: {
          rotate: [-0.8, 1.2, -0.8],
          scaleX: 1,
          scaleY: 1,
          x: 0,
          y: audienceMood === "bored" ? [6, 9, 6] : [1, -3, 1],
        },
        torsoTransition: {
          delay: member.phaseDelay,
          duration: (audienceMood === "bored" ? 3.2 : 2.1) * member.baseTempo,
          ease: "easeInOut",
          repeat: Infinity,
        },
      };

    case "security":
      if (audienceMood === "suspicious") {
        // Hand raised straight to the comms earpiece while scanning briskly between the presenter and exit doors.
        return {
          emote: suspicionTier >= 3 ? "security" : null,
          emoteOffset: 16,
          gesture: "earpiece",
          headAnimate: {
            rotate: [-5, 4, -6],
            x: [-5, 3, -5],
            y: [-3, -3, -3],
          },
          headTransition: {
            delay: member.phaseDelay * 0.5,
            duration: 1.25 * member.baseTempo,
            ease: "easeInOut",
            repeat: Infinity,
          },
          rimHighlight: "#f43f5e",
          torsoAnimate: {
            rotate: [-1, 1, -1],
            scaleX: 0.99,
            scaleY: 1.04,
            x: 0,
            y: [-10, -12, -10],
          },
          torsoTransition: {
            delay: member.phaseDelay * 0.5,
            duration: 1.25 * member.baseTempo,
            ease: "easeInOut",
            repeat: Infinity,
          },
        };
      }
      // Rigid upright posture with deliberate slow left-to-right surveillance head sweeps.
      return {
        emote: null,
        emoteOffset: 0,
        gesture: null,
        headAnimate: {
          rotate: [-3.5, 3.5, -3.5],
          x: [-4, 4, -4],
          y: -2,
        },
        headTransition: {
          delay: member.phaseDelay,
          duration: (audienceMood === "bored" ? 2.4 : 3.4) * member.baseTempo,
          ease: "easeInOut",
          repeat: Infinity,
        },
        rimHighlight: baseRimHighlight,
        torsoAnimate: {
          rotate: 0,
          scaleX: 1,
          scaleY: 1.02,
          x: 0,
          y: [-4, -5.5, -4],
        },
        torsoTransition: {
          delay: member.phaseDelay,
          duration: 3.4 * member.baseTempo,
          ease: "easeInOut",
          repeat: Infinity,
        },
      };

    case "sleeper":
      if (audienceMood === "suspicious") {
        // Startled wide-awake posture with restless jittering once the room gets tense.
        return {
          emote: null,
          emoteOffset: 0,
          gesture: null,
          headAnimate: {
            rotate: [-4, 4, -4],
            x: [-2, 2, -2],
            y: [-5, -2, -5],
          },
          headTransition: {
            delay: member.phaseDelay,
            duration: 1.15 * member.baseTempo,
            ease: "easeInOut",
            repeat: Infinity,
          },
          rimHighlight: "#fb7185",
          torsoAnimate: {
            rotate: [-1.5, 1.5, -1.5],
            scaleX: 1,
            scaleY: 1.03,
            x: 0,
            y: [-7, -10, -7],
          },
          torsoTransition: {
            delay: member.phaseDelay,
            duration: 1.15 * member.baseTempo,
            ease: "easeInOut",
            repeat: Infinity,
          },
        };
      }
      if (audienceMood === "bored") {
        // Slowly nods off downward then jolts halfway back up, floating tiny "zZ" marks.
        return {
          emote: "sleep",
          emoteOffset: 8,
          gesture: null,
          headAnimate: {
            rotate: [0, 9, 13, 2, 0],
            x: 0,
            y: [2, 11, 15, 3, 2],
          },
          headTransition: {
            delay: member.phaseDelay,
            duration: 4.1 * member.baseTempo,
            ease: "easeInOut",
            repeat: Infinity,
            times: [0, 0.45, 0.72, 0.84, 1],
          },
          rimHighlight: "#94a3b8",
          torsoAnimate: {
            rotate: [0, 2.5, 3.5, 0.5, 0],
            scaleX: 1.02,
            scaleY: [0.98, 0.94, 0.93, 0.99, 0.98],
            x: 0,
            y: [8, 13, 15, 8, 8],
          },
          torsoTransition: {
            delay: member.phaseDelay,
            duration: 4.1 * member.baseTempo,
            ease: "easeInOut",
            repeat: Infinity,
            times: [0, 0.45, 0.72, 0.84, 1],
          },
        };
      }
      // Relaxed easygoing sway while holding a steaming coffee mug during calm keynote flow.
      return {
        emote: null,
        emoteOffset: 0,
        gesture: member.seatIndex === 4 ? "coffee" : null,
        headAnimate: {
          rotate: [-2.2, 2.2, -2.2],
          x: 0,
          y: [1, -2, 1],
        },
        headTransition: {
          delay: member.phaseDelay,
          duration: 3.1 * member.baseTempo,
          ease: "easeInOut",
          repeat: Infinity,
        },
        rimHighlight: baseRimHighlight,
        torsoAnimate: {
          rotate: [-1.2, 1.2, -1.2],
          scaleX: 1,
          scaleY: 1,
          x: 0,
          y: [2, -2, 2],
        },
        torsoTransition: {
          delay: member.phaseDelay,
          duration: 3.1 * member.baseTempo,
          ease: "easeInOut",
          repeat: Infinity,
        },
      };

    case "whisperer":
      if (audienceMood === "suspicious") {
        // Huddled sideways toward their neighbor with animated gossip nods and floating "..." pill.
        return {
          emote: member.seatIndex === 1 || member.seatIndex === 15 ? "whisper" : null,
          emoteOffset: member.whisperDirection * 15,
          gesture: null,
          headAnimate: {
            rotate: [
              member.whisperDirection * 7,
              member.whisperDirection * 13,
              member.whisperDirection * 7,
            ],
            x: member.whisperDirection * 5,
            y: [0, 3, 0],
          },
          headTransition: {
            delay: member.phaseDelay,
            duration: 1.05 * member.baseTempo,
            ease: "easeInOut",
            repeat: Infinity,
          },
          rimHighlight: "#fb7185",
          torsoAnimate: {
            rotate: [
              member.whisperDirection * 5,
              member.whisperDirection * 9,
              member.whisperDirection * 5,
            ],
            scaleX: 1,
            scaleY: 1,
            x: [
              member.whisperDirection * 7,
              member.whisperDirection * 11,
              member.whisperDirection * 7,
            ],
            y: [-5, -8, -5],
          },
          torsoTransition: {
            delay: member.phaseDelay,
            duration: 1.45 * member.baseTempo,
            ease: "easeInOut",
            repeat: Infinity,
          },
        };
      }
      // Periodically leans sideways to share a quiet remark with their neighbor, then straightens back up.
      return {
        emote: null,
        emoteOffset: 0,
        gesture: null,
        headAnimate: {
          rotate: [0, member.whisperDirection * 8, member.whisperDirection * 6, 0],
          x: [0, member.whisperDirection * 4, member.whisperDirection * 3, 0],
          y: audienceMood === "bored" ? [6, 8, 8, 6] : [0, 2, 1, 0],
        },
        headTransition: {
          delay: member.phaseDelay,
          duration: (audienceMood === "bored" ? 3.8 : 3.3) * member.baseTempo,
          ease: "easeInOut",
          repeat: Infinity,
        },
        rimHighlight: baseRimHighlight,
        torsoAnimate: {
          rotate: [0, member.whisperDirection * 5.5, member.whisperDirection * 4, 0],
          scaleX: 1,
          scaleY: 1,
          x: [0, member.whisperDirection * 7, member.whisperDirection * 5, 0],
          y: audienceMood === "bored" ? [7, 9, 9, 7] : [0, -2, -2, 0],
        },
        torsoTransition: {
          delay: member.phaseDelay,
          duration: (audienceMood === "bored" ? 3.8 : 3.3) * member.baseTempo,
          ease: "easeInOut",
          repeat: Infinity,
        },
      };
  }
}

// Unobstructed left-and-center audience members eligible to host speech bubbles so remarks never hide behind TaktWindow or clip off the left edge.
const speakableMembers: AudienceMember[] = [
  ...backRowMembers.slice(1, 5),
  ...frontRowMembers.slice(1, 5),
];

// SVG viewBox dimensions shared between the audience silhouettes and speech-bubble anchor math; mismatching these offsets bubbles from heads.
const AUDIENCE_VIEWBOX_WIDTH = 1200;
const AUDIENCE_VIEWBOX_HEIGHT = 225;
// CSS length expression matching preserveAspectRatio="xMidYMax slice" scale factor (max of width scale and 23vh height scale) for pixel-accurate bubble anchoring.
const AUDIENCE_SVG_UNIT = `max(100vw / ${AUDIENCE_VIEWBOX_WIDTH}, 23vh / ${AUDIENCE_VIEWBOX_HEIGHT})`;

// Computes the crown Y coordinate of an audience member inside the 1200x225 viewBox so the bubble tail points right above their hairstyle.
function getHeadTopCoordinate(member: AudienceMember): number {
  const localCrownOffset =
    member.hairStyle === "bun"
      ? 2
      : member.hairStyle === "pompadour" || member.hairStyle === "spiky"
        ? 10
        : 14;
  return member.verticalOffset + localCrownOffset * member.scale;
}

// Renders a single hairstyle silhouette seen from behind so each crowd member is instantly recognizable.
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
    // Shiny bald dome with side fringe and stage rim light reflecting off the crown.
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
    // Neat executive top knot viewed from behind.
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

// Renders one seated audience paper cutout with separate torso and head rigging, gesture props, and floating comic emotes.
function AudienceMemberCutout({
  audienceMood,
  isMistakeReacting,
  isOverloaded,
  isPauseStalling,
  isSlideGlitching,
  isSlideReacting,
  member,
  mistakeCount,
  phase,
  slideIndex,
  suspicionTier,
}: {
  audienceMood: AudienceMood;
  isMistakeReacting: boolean;
  isOverloaded: boolean;
  isPauseStalling: boolean;
  isSlideGlitching: boolean;
  isSlideReacting: boolean;
  member: AudienceMember;
  mistakeCount: number;
  phase: GamePhase;
  slideIndex: number;
  suspicionTier: SuspicionTier;
}) {
  // Compute this executive's bespoke motion, gesture prop, rim light, and floating comic badge for the current game beat.
  const animationPlan = buildSeatAnimationPlan({
    audienceMood,
    isMistakeReacting,
    isOverloaded,
    isPauseStalling,
    isSlideGlitching,
    isSlideReacting,
    member,
    mistakeCount,
    phase,
    slideIndex,
    suspicionTier,
  });

  // Combines mistake and slide counters so back-to-back events re-trigger the floating emote pop spring cleanly.
  const emotePulseKey = mistakeCount * 100 + slideIndex;

  return (
    // Outer <g> locks the seat's base anchor and row scale inside the shared audience SVG coordinate system.
    <g
      transform={`translate(${member.horizontalCenter} ${member.verticalOffset}) scale(${member.scale})`}
    >
      {/* Torso motion group pivots from the lower base using view-box local coordinates (0px 150px) so raising props or emotes never shifts the pivot box. */}
      <motion.g
        animate={animationPlan.torsoAnimate}
        style={{ transformBox: "view-box", transformOrigin: "0px 150px" }}
        transition={animationPlan.torsoTransition}
      >
        {/* Expressive silhouette hands or props raised beside the shoulders during active reactions. */}
        <AudienceGestureProp
          gesture={animationPlan.gesture}
          jacketTone={member.jacketTone}
          rimHighlight={animationPlan.rimHighlight}
        />

        {/* Broad tailored suit shoulders extending past the bottom lip so big victory or shock hops never expose gaps. */}
        <path
          d="M-66 196 L-60 112 C-58 92 -34 83 -14 82 L14 82 C34 83 58 92 60 112 L66 196 Z"
          fill={member.jacketTone}
          stroke="#0f0a1a"
          strokeLinejoin="round"
          strokeWidth="4.5"
        />
        {/* Stage rim-light trace reflecting the auditorium spotlight or flashing crimson when this member grows grumpy/suspicious. */}
        <path
          d="M-54 102 C-48 89 -28 84 -14 83 M14 83 C28 84 48 89 54 102"
          fill="none"
          opacity="0.65"
          stroke={animationPlan.rimHighlight}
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

        {/* Independent head motion group pivots at the neck (0px 76px) in local space for crisp nods, angry head shakes, and 2.5D head turns. */}
        <motion.g
          animate={animationPlan.headAnimate}
          style={{ transformBox: "view-box", transformOrigin: "0px 76px" }}
          transition={animationPlan.headTransition}
        >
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
            rimHighlight={animationPlan.rimHighlight}
          />
        </motion.g>

        {/* Floating Paper Mario comic badge attached to the torso so it tracks leans and hops without tumbling during violent head shakes. */}
        <AudienceEmoteBubble
          emote={animationPlan.emote}
          horizontalOffset={animationPlan.emoteOffset}
          pulseKey={emotePulseKey}
        />
      </motion.g>
    </g>
  );
}

// Memoized foreground theater crowd viewed from behind; drives both animated reactions and overhead comic speech bubbles.
export const AudienceCutouts = memo(function AudienceCutouts({
  audienceMood = "engaged",
  hasStarted = false,
  isSlideGlitching = false,
  lastTrigger = "steady",
  mistakeCount = 0,
  phase = "playing",
  slideIndex = 0,
  suspicionSnapshot,
  suspicionTier = 0,
}: AudienceCutoutsProps) {
  // Brief active window after each typo so executives visually shake, grumble, and flash comic emotes before settling back down.
  const [isMistakeReacting, setIsMistakeReacting] = useState(false);
  // Brief active window after each slide advance so an attentive ripple travels across the auditorium.
  const [isSlideReacting, setIsSlideReacting] = useState(false);

  // Refs track prior counters so initial mount never fires phantom mistake or slide reactions.
  const previousMistakeCountReference = useRef(mistakeCount);
  const previousSlideIndexReference = useRef(slideIndex);

  // Triggers a fresh grumpy/shocked reaction burst whenever mistakeCount increments, and clears cleanly on replay reset.
  useEffect(() => {
    if (mistakeCount === 0) {
      previousMistakeCountReference.current = 0;
      setIsMistakeReacting(false);
      return;
    }

    if (mistakeCount === previousMistakeCountReference.current) {
      return;
    }

    previousMistakeCountReference.current = mistakeCount;
    setIsMistakeReacting(true);

    const timerIdentifier = window.setTimeout(() => {
      setIsMistakeReacting(false);
    }, MISTAKE_REACTION_DURATION_MILLISECONDS);

    // Cancel stale timers on rapid consecutive typos so the full reaction window refreshes from the newest blunder.
    return () => window.clearTimeout(timerIdentifier);
  }, [mistakeCount]);

  // Triggers a subtle presentation reaction wave whenever the slide advances during active play.
  useEffect(() => {
    if (slideIndex === previousSlideIndexReference.current) {
      return;
    }

    previousSlideIndexReference.current = slideIndex;
    if (!hasStarted || phase !== "playing") {
      return;
    }

    setIsSlideReacting(true);

    const timerIdentifier = window.setTimeout(() => {
      setIsSlideReacting(false);
    }, SLIDE_REACTION_DURATION_MILLISECONDS);

    return () => window.clearTimeout(timerIdentifier);
  }, [hasStarted, phase, slideIndex]);

  const isOverloaded = lastTrigger === "overload";
  const isPauseStalling = lastTrigger === "pause";

  // Drives live non-repeating crowd remarks and picks an unobstructed audience member for each speech bubble.
  const activeRemark = useAudienceRemark(
    suspicionSnapshot,
    speakableMembers.length,
  );
  // Active speaker seat coordinates used to anchor the comic speech bubble directly above their head.
  const speakingMember = activeRemark
    ? speakableMembers[activeRemark.speakerIndex]
    : null;
  // Paper-cutout speech bubble palette escalates subtly from cream paper to warm amber on stumbles and rose on 100% overload.
  const bubbleFillColor = activeRemark?.isOverloaded
    ? "#ffe4e6"
    : activeRemark?.isErrorRemark
      ? "#fef3c7"
      : "#faf7ef";
  const bubbleBorderColor = activeRemark?.isOverloaded ? "#9f1239" : "#141020";

  return (
    // Full-width bottom overlay; pointer-events-none ensures animated crowd cutouts and speech bubbles never intercept clicks on stage or UI.
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-[23%] select-none">
      {/* Overflow-visible allows raised hands, victory jumps, and floating comic badges to rise cleanly above the top edge of the strip. */}
      <svg
        aria-label="Audience watching the presentation from the front rows"
        className="h-full w-full overflow-visible"
        preserveAspectRatio="xMidYMax slice"
        viewBox={`0 0 ${AUDIENCE_VIEWBOX_WIDTH} ${AUDIENCE_VIEWBOX_HEIGHT}`}
      >
        {/* Back row painted first so the nearer front row overlaps them with natural theater depth. */}
        <g>
          {backRowMembers.map((member) => (
            <AudienceMemberCutout
              audienceMood={audienceMood}
              isMistakeReacting={isMistakeReacting}
              isOverloaded={isOverloaded}
              isPauseStalling={isPauseStalling}
              isSlideGlitching={isSlideGlitching}
              isSlideReacting={isSlideReacting}
              key={`back-${member.seatIndex}`}
              member={member}
              mistakeCount={mistakeCount}
              phase={phase}
              slideIndex={slideIndex}
              suspicionTier={suspicionTier}
            />
          ))}
        </g>

        {/* Front row painted closest to the camera along the bottom lip of the viewport. */}
        <g>
          {frontRowMembers.map((member) => (
            <AudienceMemberCutout
              audienceMood={audienceMood}
              isMistakeReacting={isMistakeReacting}
              isOverloaded={isOverloaded}
              isPauseStalling={isPauseStalling}
              isSlideGlitching={isSlideGlitching}
              isSlideReacting={isSlideReacting}
              key={`front-${member.seatIndex}`}
              member={member}
              mistakeCount={mistakeCount}
              phase={phase}
              slideIndex={slideIndex}
              suspicionTier={suspicionTier}
            />
          ))}
        </g>
      </svg>

      {/* Paper Mario comic speech bubble anchored directly above the active speaker's head using exact SVG slice coordinates. */}
      <AnimatePresence mode="wait">
        {activeRemark && speakingMember && (
          <div
            className="pointer-events-none absolute -translate-x-1/2"
            key={activeRemark.remarkId}
            style={{
              // Places the bubble tail directly above the speaking executive's crown across every viewport aspect ratio.
              bottom: `calc(${AUDIENCE_VIEWBOX_HEIGHT - getHeadTopCoordinate(speakingMember) + 8} * ${AUDIENCE_SVG_UNIT})`,
              // Aligns horizontal center with the exact SVG xMid slice transform of speakingMember.horizontalCenter.
              left: `calc(50% + ${speakingMember.horizontalCenter - AUDIENCE_VIEWBOX_WIDTH / 2} * ${AUDIENCE_SVG_UNIT})`,
            }}
          >
            {/* Spring pop-in from the bottom-center origin makes each remark visibly spring out of the speaker's head. */}
            <motion.div
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className="relative w-max max-w-[220px] origin-bottom rounded-xl border-2 px-3 py-1.5 text-center font-mono text-[11px] leading-snug font-semibold shadow-[4px_4px_0_rgba(14,10,24,0.9)]"
              exit={{ opacity: 0, scale: 0.86, y: -4 }}
              initial={{ opacity: 0, scale: 0.72, y: 8 }}
              style={{
                backgroundColor: bubbleFillColor,
                borderColor: bubbleBorderColor,
                color: activeRemark.isOverloaded ? "#881337" : "#1b1726",
              }}
              transition={{ damping: 20, stiffness: 420, type: "spring" }}
            >
              <span>{activeRemark.remark}</span>

              {/* Seamless Paper Mario speech tail overlapping the bottom border so no double seam appears. */}
              <svg
                aria-hidden="true"
                className="absolute -bottom-[10px] left-1/2 h-[11px] w-[16px] -translate-x-1/2 overflow-visible"
                viewBox="0 0 16 11"
              >
                {/* Filled triangle bridges the interior of the bubble down to the tip without a top stroke seam. */}
                <polygon fill={bubbleFillColor} points="1,0 15,0 8,10" />
                {/* Two outer outline legs join the bubble's 2px bottom border cleanly down to the pointer tip. */}
                <polyline
                  fill="none"
                  points="1,2 8,10 15,2"
                  stroke={bubbleBorderColor}
                  strokeLinejoin="round"
                  strokeWidth="2.2"
                />
              </svg>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
});
