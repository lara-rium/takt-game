// Union of every crowd situation that triggers a distinct pool of subtle boardroom whispers; omitting a variant would force unrelated states to share copy.
export type RemarkCategory =
  | "bored"
  | "engaged"
  | "hack-fail"
  | "mistake-high"
  | "mistake-low"
  | "overload"
  | "pause-mid-word"
  | "pause-sentence-break"
  | "pause-word-break"
  | "pointer-hold"
  | "pointer-release"
  | "suspicious"
  | "waiting";

// Varied, understated spoken boardroom remarks grouped alphabetically by situation so typos and pauses feel like quiet crowd whispers instead of loud error alerts.
export const AUDIENCE_REMARKS: Record<RemarkCategory, readonly string[]> = {
  // Mid-suspicion steady state: mild side-eye and quiet skepticism.
  bored: [
    "Are we sure these numbers are right?",
    "Did they skip slide four?",
    "Hmm. That part felt kinda rushed.",
    "Hold on, let me check my binder...",
    "Something about that chart looks off.",
    "That sounded a little rehearsed.",
    "Wait, did that slide just move?",
  ],
  // Low-suspicion steady state: warm, low-key boardroom approval.
  engaged: [
    "Clean delivery so far.",
    "Finally, someone who read the deck.",
    "Honestly, great energy up there.",
    "Okay, I'm actually into this.",
    "Ooh, love the quarterly cadence.",
    "Remind me to underline that later.",
    "Solid framing on that point.",
  ],
  // Covert hack blunders: boardroom reactions to clicker beeps and brief terminal leaks on the projector.
  "hack-fail": [
    "Did the projector just flash green code?",
    "Hey, why did their clicker just beep like that?",
    "Hold on, was that a terminal window on slide six?",
    "Is anyone else hearing static from the podium?",
    "That remote does not look standard issue.",
    "Wait, why did the firewall monitor just blink?",
  ],
  // High-suspicion typo reactions: sharper whispers without screaming alarms.
  "mistake-high": [
    "Can we run that last word back for the minutes?",
    "Did anyone else just catch that gibberish?",
    "Did they just read a file path out loud?",
    "Excuse me, what language was that?",
    "Okay, that sounded suspiciously like hex.",
    "That definitely wasn't a real financial term.",
    "Wait—was that a password?",
  ],
  // Low-suspicion typo reactions: casual, subtle side-comments on a slip of the tongue.
  "mistake-low": [
    "Bit of a tongue-twister right there.",
    "Did they just swallow a syllable?",
    "Probably just dry air in here.",
    "Thought I heard a weird syllable in there.",
    "Wait, what was that word?",
    "Was that corporate jargon or a slip?",
    "Whoa, almost lost that word.",
  ],
  // Critical 100% suspicion whispers while security closes in during the hidden grace window.
  overload: [
    "Hey, did somebody already call security?",
    "I'm quietly pinging compliance right now.",
    "Is that... is that a hacking clicker?",
    "Okay, somebody grab the door.",
    "Wait, don't let them leave the podium.",
    "Yeah, go ahead and wave the guards in.",
  ],
  // Subtle remarks when the speaker freezes right inside a word.
  "pause-mid-word": [
    "Are they going to finish that syllable?",
    "Did they just stop halfway through a word?",
    "Half a word and then... nothing?",
    "Huh, that word just vanished into thin air.",
    "Strange spot to take a breath.",
    "Wait, did their teleprompter just freeze?",
    "Weird place to lose your train of thought.",
  ],
  // Subtle remarks when a safe sentence or clause breather stretches on too long.
  "pause-sentence-break": [
    "Anyone else hearing crickets right now?",
    "Are we waiting on the next slide?",
    "Big buildup... hope the next line's good.",
    "Dramatic pause... maybe a touch too long.",
    "Long beat between sentences there.",
    "Okay, nice breath—anytime now.",
    "Still with us up there?",
  ],
  // Subtle remarks when the speaker stalls between words mid-sentence.
  "pause-word-break": [
    "Are we waiting for a punchline?",
    "Awkward little beat right there.",
    "Bit of a hang mid-sentence there.",
    "Did it just get weirdly quiet in here?",
    "Feels like they forgot the next line.",
    "They're staring awfully hard at that clicker.",
    "Uh... you good up there?",
  ],
  // Subtle remarks when the speaker fails to shine the laser on the active slide target while talking about it.
  "pointer-hold": [
    "Are they going to point at the chart or...?",
    "Did they forget they're holding a laser pointer?",
    "Hello? Which box on that slide?",
    "I have no idea which number they mean.",
    "Is their laser pointer dead?",
    "That laser is wandering everywhere except the chart.",
    "Wait, which part of the slide are they talking about?",
  ],
  // Subtle remarks when the speaker awkwardly leaves the laser parked on an old slide spot after moving on.
  "pointer-release": [
    "Are they just gonna leave that red dot parked there?",
    "Did their hand freeze on the pointer?",
    "Okay, you can turn the laser off now.",
    "Someone tell them the laser is still stuck on that label.",
    "Uh, they're still shining the laser on the last point...",
    "We've moved on, why are they still pointing there?",
    "Why is the red dot still sitting on that box?",
  ],
  // High-suspicion steady state: hushed distrust across the conference table.
  suspicious: [
    "Hold on, I'm muting the conference line.",
    "I'm taking very fast notes right now.",
    "Is anyone else getting a weird vibe?",
    "Something about this keynote feels deeply off.",
    "That projection does not match the audit.",
    "Wait, who actually invited this consultant?",
    "Why is their clicker blinking like that?",
  ],
  // Pre-run remarks before the first keystroke starts the presentation.
  waiting: [
    "All eyes on the podium.",
    "Alright, show us those Q4 numbers.",
    "Coffee's poured—let's hear it.",
    "Floor is all yours.",
    "Hope this one's shorter than last quarter's.",
    "Whenever you're ready up there.",
  ],
};

// Selects a random remark from the requested category while excluding previousRemark so consecutive picks never repeat verbatim.
export function pickRandomRemark(
  category: RemarkCategory,
  previousRemark?: string,
): string {
  // Filter out the currently visible line so back-to-back mistakes or transitions always surface fresh copy; skipping this allows jarring duplicate rolls.
  const candidates = AUDIENCE_REMARKS[category].filter(
    (remark) => remark !== previousRemark,
  );
  // Pick a uniform random index across the remaining candidates.
  const randomIndex = Math.floor(Math.random() * candidates.length);
  return candidates[randomIndex];
}
