// Import shared cue type so dummy placeholders match the contract another agent will wire to real speech and slide elements.
import type { SlidePointerCue } from "../types";

// Arbitrary dummy laser-pointer areas fitted to slide speaker-note ranges; another agent will choose the real per-slide speech ranges and slide targets later.
export const samplePointerCues: SlidePointerCue[] = [
  {
    // Speech area on slide 1: "welcome to our fifty slide deep dive" (indices 25..61).
    endCharIndex: 61,
    id: "dummy-pointer-cue-1",
    label: "Dummy Target 01",
    startCharIndex: 25,
    xPercent: 68,
    yPercent: 42,
  },
  {
    // Speech area on slide 1: "synergizing sustainable excellence at scale" (indices 65..108).
    endCharIndex: 108,
    id: "dummy-pointer-cue-2",
    label: "Dummy Target 02",
    startCharIndex: 65,
    xPercent: 32,
    yPercent: 58,
  },
  {
    // Speech area on slide 1: "because we have zero bathroom breaks" (indices 120..156).
    endCharIndex: 156,
    id: "dummy-pointer-cue-3",
    label: "Dummy Target 03",
    startCharIndex: 120,
    xPercent: 70,
    yPercent: 38,
  },
];
