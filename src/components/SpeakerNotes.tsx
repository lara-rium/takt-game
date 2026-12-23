// Motion primitives animate the 2-line vertical scroll and smooth caret glide without remounting children.
import { motion } from "motion/react";
// React hooks manage typed input state, DOM character measurement refs, and keyboard listeners.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
// Shared cue types let SpeakerNotes visually mark speech areas that require hovering the slide laser.
import type { PointerCueStatus, SlidePointerCue } from "../types";

// Props contract for the 2-line Monkeytype-style teleprompter embedded in the top half of takt.
export interface SpeakerNotesProps {
  // True when keyboard input is currently routed to speaker notes rather than the hacking panel.
  isFocused: boolean;
  // True while the player's laser is locked onto the active slide target so the active speech area glows emerald in sync.
  isLaserLocked?: boolean;
  // Fires once when the player finishes typing the final character of the speech.
  onComplete?: () => void;
  // Fires on every accurate keystroke with the updated typed length so the suspicion engine can adapt cadence and lower suspicion.
  onCorrectKey?: (nextTypedLength: number) => void;
  // Fires on every incorrect keystroke with the updated typed length so the host game can add suspicion and trigger glitches.
  onMistake?: (nextTypedLength: number) => void;
  // Reports fractional speech progress (0 to 1) after each keystroke for slide sync and meters.
  onProgress?: (progress: number) => void;
  // Speech character ranges where the player must hover the laser pointer on the slide before typing past endCharIndex.
  pointerCues?: SlidePointerCue[];
  // Map of resolved cue ids to their outcome ("completed" or "missed") so speech-area highlights update live.
  pointerCueStatuses?: Record<string, PointerCueStatus>;
  // Full speaker notes string the player must type smoothly.
  speechText: string;
}

// Caret coordinates measured in pixels relative to the wrapping text flow container.
interface CaretPosition {
  // Horizontal distance from the left edge of the text container to the active character.
  left: number;
  // Vertical distance from the top edge of the text container to the active character's line.
  top: number;
}

// Word token paired with its starting index in speechText so per-character rendering maps directly to typedText.
interface WordSegment {
  // Index of the first character of this word inside the full speechText string.
  startIndex: number;
  // Word text including its trailing space so spaces never wrap alone onto the start of the next line.
  text: string;
}

// Splits a speech string into word segments with trailing spaces preserved so flex-wrap breaks cleanly between words.
function splitIntoWordSegments(speechText: string): WordSegment[] {
  // Divide on spaces to isolate each word token.
  const rawWords = speechText.split(" ");
  // Accumulate structured segments alongside their running character offset.
  const segments: WordSegment[] = [];
  // Track the exact character index in speechText as we walk each word.
  let runningIndex = 0;

  // Convert each word into a segment with its trailing space (except the final word).
  for (let wordIndex = 0; wordIndex < rawWords.length; wordIndex += 1) {
    // Append a trailing space to every word except the last so typing matches speechText verbatim.
    const segmentText =
      wordIndex < rawWords.length - 1
        ? `${rawWords[wordIndex]} `
        : rawWords[wordIndex];
    // Store the segment alongside its exact starting index in speechText.
    segments.push({ startIndex: runningIndex, text: segmentText });
    // Advance the offset by the segment length so the next word aligns with speechText.
    runningIndex += segmentText.length;
  }

  return segments;
}

// Renders a 2-line Monkeytype-style teleprompter that auto-scrolls line by line as the player types.
export function SpeakerNotes({
  isFocused,
  isLaserLocked = false,
  onComplete,
  onCorrectKey,
  onMistake,
  onProgress,
  pointerCues = [],
  pointerCueStatuses = {},
  speechText,
}: SpeakerNotesProps) {
  // Stores every character the player has typed so far; length doubles as the active cursor index.
  const [typedText, setTypedText] = useState("");
  // Holds measured pixel coordinates of the active character to drive the gliding caret and 2-line scroll.
  const [caretPosition, setCaretPosition] = useState<CaretPosition>({
    left: 0,
    top: 0,
  });

  // Array of DOM span refs indexed by character position so we can measure offsetLeft and offsetTop accurately.
  const characterElementReferences = useRef<(HTMLSpanElement | null)[]>([]);
  // Trailing marker ref positioned after the final character so the caret still has a valid coordinate at 100% completion.
  const endMarkerReference = useRef<HTMLSpanElement | null>(null);

  // Pre-split speechText into atomic word blocks so lines never break mid-word.
  const wordSegments = splitIntoWordSegments(speechText);
  // Current character index awaiting the next keystroke.
  const activeCharacterIndex = typedText.length;

  // Measure the active character's exact layout offset synchronously after render so the caret and line scroll stay locked without flicker.
  useLayoutEffect(() => {
    // Pick the active character span, or the trailing marker once the full script has been typed.
    const activeElement =
      characterElementReferences.current[activeCharacterIndex] ??
      endMarkerReference.current!;

    // Update caret coordinates; top also drives the vertical y-translation to keep the active line pinned at row 1.
    setCaretPosition({
      left: activeElement.offsetLeft,
      top: activeElement.offsetTop,
    });
  }, [activeCharacterIndex, speechText]);

  // Capture global typing input only while speaker notes hold focus so keystrokes never collide with keyboard hacking minigames.
  useEffect(() => {
    // Skip registering a listener while focus belongs to the hacking panel.
    if (!isFocused) {
      return;
    }

    // Processes single printable keystrokes against the current speech script; Backspace is intentionally unsupported since spoken words cannot be unsaid.
    function handleKeyDown(keyboardEvent: KeyboardEvent) {
      // Ignore browser/OS shortcut combinations and Tab (reserved by TaktWindow for focus switching).
      if (
        keyboardEvent.altKey ||
        keyboardEvent.ctrlKey ||
        keyboardEvent.metaKey ||
        keyboardEvent.key === "Tab"
      ) {
        return;
      }

      // Once the current slide's notes are fully typed, lock further input until the player clicks to advance.
      if (typedText.length >= speechText.length) {
        return;
      }

      // Accept only single printable characters; ignore non-character keys including Backspace, Shift, Escape, and Arrow keys so players cannot erase spoken words.
      if (keyboardEvent.key.length !== 1) {
        return;
      }

      // Prevent Space from scrolling the page or triggering focused buttons.
      keyboardEvent.preventDefault();

      // Advance the typed buffer even on typos so Monkeytype-style red highlights and gibberish flow naturally.
      const nextTypedText = `${typedText}${keyboardEvent.key}`;
      // Compare the pressed character against the expected character at the active cursor index.
      const expectedCharacter = speechText[typedText.length];
      if (keyboardEvent.key !== expectedCharacter) {
        // Alert the host game subtly on typos without jolting the teleprompter text.
        onMistake?.(nextTypedText.length);
      } else {
        // Report accurate characters so the suspicion engine cools suspicion and calibrates personal typing pace.
        onCorrectKey?.(nextTypedText.length);
      }

      setTypedText(nextTypedText);
      // Emit normalized progress (0 to 1) after every typed character.
      onProgress?.(nextTypedText.length / speechText.length);

      // Fire completion once the final character of speechText is reached.
      if (nextTypedText.length === speechText.length) {
        onComplete?.();
      }
    }

    // Listen on window so typing works seamlessly without needing a hidden input element focused.
    window.addEventListener("keydown", handleKeyDown);
    // Remove listener on focus loss or unmount to avoid duplicate key handling.
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    isFocused,
    onComplete,
    onCorrectKey,
    onMistake,
    onProgress,
    speechText,
    typedText,
  ]);

  return (
    // Outer viewport locks the teleprompter to 2 visible lines (h-14 = 2 * leading-7).
    <div className="relative h-14 overflow-hidden select-none">
      {/* Vertical viewport track shifts upward by the active line's offsetTop so exactly 2 lines (active + next) stay visible. */}
      <motion.div
        animate={{ y: -caretPosition.top }}
        className="relative flex flex-wrap font-mono text-[15px] leading-7 tracking-wide"
        transition={{ duration: 0.16, ease: "easeOut" }}
      >
        {/* Smooth Monkeytype-style caret bar gliding across character offsets; dims when speech is unfocused. */}
        <motion.span
          animate={{
            opacity: isFocused ? [1, 1, 0.25, 1] : 0.2,
            x: caretPosition.left,
            y: caretPosition.top + 3,
          }}
          className="pointer-events-none absolute top-0 left-0 h-[22px] w-[2px] rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.85)]"
          transition={{
            opacity: {
              duration: 1,
              repeat: isFocused ? Infinity : 0,
            },
            x: { duration: 0.07, ease: "easeOut" },
            y: { duration: 0.12, ease: "easeOut" },
          }}
        />

        {/* Render each word inside an inline-flex group so line wrapping only happens between whole words. */}
        {wordSegments.map((wordSegment) => (
          <span className="inline-flex" key={wordSegment.startIndex}>
            {Array.from(wordSegment.text).map(
              (expectedCharacter, offsetInWord) => {
                // Compute the character's global index inside speechText and typedText.
                const characterIndex = wordSegment.startIndex + offsetInWord;
                // True once the player's cursor has moved past this character.
                const isTyped = characterIndex < typedText.length;
                // True when the typed character matches the script at this position.
                const isCorrect =
                  isTyped && typedText[characterIndex] === expectedCharacter;
                // True when a wrong character was entered at this position.
                const isWrong = isTyped && !isCorrect;
                // Highlight wrong spaces with an underline tint so missed whitespace stays obvious.
                const isSpace = expectedCharacter === " ";
                // Mark sentence-ending punctuation visually so players spot safe pause breathers ahead of time.
                const isSentenceBreak =
                  expectedCharacter === "." ||
                  expectedCharacter === "!" ||
                  expectedCharacter === "?";
                // Find whether this character falls inside a speech-synced slide-laser hover area.
                const matchingPointerCue = pointerCues.find(
                  (pointerCue) =>
                    characterIndex >= pointerCue.startCharIndex &&
                    characterIndex < pointerCue.endCharIndex,
                );
                const pointerCueStatus = matchingPointerCue
                  ? pointerCueStatuses[matchingPointerCue.id]
                  : undefined;
                // True while the player's caret is currently inside an unresolved hover area.
                const isActivePointerArea =
                  matchingPointerCue !== undefined &&
                  pointerCueStatus === undefined &&
                  activeCharacterIndex >= matchingPointerCue.startCharIndex &&
                  activeCharacterIndex < matchingPointerCue.endCharIndex;

                // Pick inset bottom-border / tint styling for speech hover areas without altering line height or caret offset measurement.
                const pointerAreaClassName = matchingPointerCue
                  ? pointerCueStatus === "completed"
                    ? "shadow-[inset_0_-2px_0_rgba(52,211,153,0.65)]"
                    : pointerCueStatus === "missed"
                      ? "bg-rose-950/45 shadow-[inset_0_-2px_0_rgba(244,63,94,0.45)]"
                      : isActivePointerArea
                        ? isLaserLocked
                          ? "bg-emerald-500/20 shadow-[inset_0_-2px_0_rgba(52,211,153,0.95)]"
                          : "bg-rose-500/25 shadow-[inset_0_-2px_0_rgba(251,113,133,0.95)]"
                        : "bg-rose-500/10 shadow-[inset_0_-2px_0_rgba(251,113,133,0.65)]"
                  : "";

                // Pick high-contrast glowing OLED phosphor colors for untyped, correct, wrong, and safe-breather punctuation states.
                const colorClassName = isWrong
                  ? isSpace
                    ? "bg-rose-500/40 underline decoration-rose-400"
                    : "rounded-[2px] bg-rose-500/25 text-rose-300 drop-shadow-[0_0_6px_rgba(251,113,133,0.65)]"
                  : isSentenceBreak
                    ? isCorrect
                      ? "rounded-[2px] bg-cyan-400/25 text-cyan-200 underline decoration-cyan-300/90 decoration-dotted underline-offset-4 drop-shadow-[0_0_6px_rgba(34,211,238,0.6)]"
                      : "text-cyan-300/90 underline decoration-cyan-400/75 decoration-dotted underline-offset-4"
                    : isCorrect
                      ? "text-emerald-300 drop-shadow-[0_0_7px_rgba(52,211,153,0.45)]"
                      : matchingPointerCue && pointerCueStatus === undefined
                        ? "text-rose-200"
                        : "text-zinc-500/90";

                return (
                  <span
                    className={`whitespace-pre transition-colors duration-75 ${pointerAreaClassName} ${colorClassName}`}
                    key={characterIndex}
                    ref={(element) => {
                      // Store each character span so useLayoutEffect can measure its pixel offset directly.
                      characterElementReferences.current[characterIndex] =
                        element;
                    }}
                  >
                    {expectedCharacter}
                  </span>
                );
              },
            )}
          </span>
        ))}

        {/* Invisible trailing span anchors caretPosition at the same line height after the final character completes. */}
        <span className="inline-block h-7 w-0" ref={endMarkerReference} />
      </motion.div>
    </div>
  );
}
