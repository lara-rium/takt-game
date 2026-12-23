// Crisp icons indicate peeking memory preview and matched hex blocks.
import { Check, Eye } from "lucide-react";
// Motion animates mismatch shake feedback on memory cells.
import { motion } from "motion/react";
// React hooks and mouse event types manage shuffled pairs, initial reveal, and flip timing.
import { type MouseEvent, useEffect, useState } from "react";
// Shared minigame contract keeps host callbacks uniform across every breach stage.
import type { MinigameProps } from "../types";

// Four hex byte pairs duplicated into an 8-card memory grid.
const HEX_PAIRS = ["0xA4", "0x7F", "0xC2", "0x9E"] as const;
// Initial flash duration so the player can memorize positions before cards mask.
const PREVIEW_MILLISECONDS = 1400;
// Delay before a mismatched pair flips face-down again.
const MISMATCH_HOLD_MILLISECONDS = 450;

// Builds a Fisher-Yates shuffled deck of eight hex memory tiles.
function createShuffledDeck(): string[] {
  const deck = [...HEX_PAIRS, ...HEX_PAIRS];
  for (let index = deck.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [deck[index], deck[swapIndex]] = [deck[swapIndex], deck[index]];
  }
  return deck;
}

// Mouse memory minigame: glimpse four hex pairs briefly, then flip matching memory addresses to clear the page.
export function HexMatch({ onFail, onProgress, onSuccess }: MinigameProps) {
  // Eight shuffled hex labels generated once per mount.
  const [cards] = useState<string[]>(() => createShuffledDeck());
  // True during the opening memory flash before cards mask.
  const [isPreviewing, setIsPreviewing] = useState(true);
  // Indices of the one or two currently flipped unmatched cards.
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  // Hex values already paired and locked open.
  const [matchedValues, setMatchedValues] = useState<string[]>([]);
  // True while two mismatched cards shake red before flipping back down.
  const [isMismatching, setIsMismatching] = useState(false);

  // End the opening face-up preview automatically so play starts right away.
  useEffect(() => {
    const timeoutId = window.setTimeout(
      () => setIsPreviewing(false),
      PREVIEW_MILLISECONDS,
    );
    return () => window.clearTimeout(timeoutId);
  }, []);

  // Flip mismatched cards back down after a short readable flash.
  useEffect(() => {
    if (!isMismatching) {
      return;
    }
    const timeoutId = window.setTimeout(() => {
      setFlippedIndices([]);
      setIsMismatching(false);
    }, MISMATCH_HOLD_MILLISECONDS);
    return () => window.clearTimeout(timeoutId);
  }, [isMismatching]);

  // Handles clicking a masked hex tile without stealing keyboard focus from speaker notes.
  function handleCardClick(
    cardIndex: number,
    mouseEvent: MouseEvent<HTMLButtonElement>,
  ) {
    mouseEvent.stopPropagation();

    if (
      isPreviewing ||
      isMismatching ||
      flippedIndices.includes(cardIndex) ||
      matchedValues.includes(cards[cardIndex])
    ) {
      return;
    }

    const nextFlipped = [...flippedIndices, cardIndex];
    setFlippedIndices(nextFlipped);

    if (nextFlipped.length < 2) {
      return;
    }

    const [firstIndex, secondIndex] = nextFlipped;
    if (cards[firstIndex] === cards[secondIndex]) {
      const nextMatched = [...matchedValues, cards[firstIndex]];
      setMatchedValues(nextMatched);
      setFlippedIndices([]);
      onProgress(nextMatched.length / HEX_PAIRS.length);

      if (nextMatched.length >= HEX_PAIRS.length) {
        onSuccess();
      }
      return;
    }

    setIsMismatching(true);
    onFail();
  }

  return (
    <div className="flex flex-col gap-2.5 font-mono">
      {/* Status row indicating whether memory is still flashing or ready for pair clicks. */}
      <div className="flex items-center justify-between text-[10px] tracking-wider uppercase">
        <span className="flex items-center gap-1 text-cyan-300">
          <Eye className="h-3 w-3" />
          <span>
            {isPreviewing ? "Hex Çiftlerini Ezberle..." : "Bellek Çiftlerini Eşleştir"}
          </span>
        </span>
        <span className="text-zinc-400">
          {matchedValues.length} / {HEX_PAIRS.length} Çift
        </span>
      </div>

      {/* 4x2 memory buffer grid showing hex codes while previewing, flipped, or matched. */}
      <div className="grid grid-cols-4 gap-1.5">
        {cards.map((value, cardIndex) => {
          const isMatched = matchedValues.includes(value);
          const isFlipped = flippedIndices.includes(cardIndex);
          const isRevealed = isPreviewing || isMatched || isFlipped;
          const isCardMismatch = isMismatching && isFlipped;

          return (
            <motion.button
              animate={isCardMismatch ? { x: [0, -4, 4, -2, 0] } : { x: 0 }}
              className={`flex h-12 cursor-pointer items-center justify-center gap-1 rounded-lg border text-xs font-bold transition-colors ${
                isCardMismatch
                  ? "border-rose-400 bg-rose-500/30 text-rose-100"
                  : isMatched
                    ? "border-emerald-400/70 bg-emerald-400/15 text-emerald-300"
                    : isRevealed
                      ? "border-cyan-400 bg-cyan-400/15 text-cyan-200"
                      : "border-zinc-700 bg-zinc-900 text-zinc-500 hover:border-cyan-400/70 hover:text-zinc-300"
              }`}
              disabled={isMatched || isPreviewing}
              key={cardIndex}
              onClick={(mouseEvent) => handleCardClick(cardIndex, mouseEvent)}
              transition={{ duration: 0.2 }}
              type="button"
            >
              {isMatched && <Check className="h-3 w-3 shrink-0" />}
              <span>{isRevealed ? value : "??"}</span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
