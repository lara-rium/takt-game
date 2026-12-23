// Crisp key icon reinforces the Caesar cipher decryption theme.
import { KeyRound } from "lucide-react";
// Motion jolts the cipher cards on a wrong letter guess.
import { motion } from "motion/react";
// React hooks track randomized encrypted letters and typed progress.
import { useEffect, useState } from "react";
// Shared minigame contract keeps focus and host callbacks uniform across every breach stage.
import type { MinigameProps } from "../types";

// Full uppercase English alphabet used for Caesar shift indexing.
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
// Number of shifted letters to decode in this stage.
const CODE_LENGTH = 3;

// Encrypted puzzle pairing displayed ciphertext letters with their +1 alphabetic decoded plaintext.
interface CipherPuzzle {
  cipherLetters: string[];
  plainLetters: string[];
}

// Generates three letters from A..Y shifted +1 forward in the alphabet so decoding stays strictly alphabetic without wrapping Z back to A.
function createCipherPuzzle(): CipherPuzzle {
  const cipherLetters: string[] = [];
  const plainLetters: string[] = [];

  for (let index = 0; index < CODE_LENGTH; index += 1) {
    // Cap the random index at ALPHABET.length - 2 (Y) so cipherPosition + 1 always stays within A..Z instead of indexing out of bounds on Z.
    const cipherPosition = Math.floor(Math.random() * (ALPHABET.length - 1));
    cipherLetters.push(ALPHABET[cipherPosition]);
    // Advance one letter forward (+1) in ALPHABET so every target is the next alphabetic character.
    plainLetters.push(ALPHABET[cipherPosition + 1]);
  }

  return { cipherLetters, plainLetters };
}

// Keyboard cipher minigame: decode three forward-shifted letters (+1 in the alphabet) by typing the next letter.
export function CipherShift({
  isFocused,
  onFail,
  onProgress,
  onSuccess,
}: MinigameProps) {
  // Randomized cipher token created once per mount via initializer function so it stays stable across re-renders.
  const [puzzle] = useState<CipherPuzzle>(createCipherPuzzle);
  // Count of decoded letters entered so far.
  const [stepIndex, setStepIndex] = useState(0);
  // Brief red error shake triggered when typing the wrong decoded letter.
  const [hasErrorFlash, setHasErrorFlash] = useState(false);

  // Clear the brief error shake automatically.
  useEffect(() => {
    if (!hasErrorFlash) {
      return;
    }
    const timeoutId = window.setTimeout(() => setHasErrorFlash(false), 280);
    return () => window.clearTimeout(timeoutId);
  }, [hasErrorFlash]);

  // Captures A-Z letter presses only while keyboard focus belongs to the hack bay.
  useEffect(() => {
    if (!isFocused) {
      return;
    }

    function handleKeyDown(keyboardEvent: KeyboardEvent) {
      if (
        keyboardEvent.altKey ||
        keyboardEvent.ctrlKey ||
        keyboardEvent.metaKey ||
        keyboardEvent.key.length !== 1
      ) {
        return;
      }

      const normalizedKey = keyboardEvent.key.toUpperCase();
      if (!/^[A-Z]$/.test(normalizedKey)) {
        return;
      }

      keyboardEvent.preventDefault();
      if (stepIndex >= CODE_LENGTH) {
        return;
      }

      if (normalizedKey === puzzle.plainLetters[stepIndex]) {
        const nextStepIndex = stepIndex + 1;
        setStepIndex(nextStepIndex);
        onProgress(nextStepIndex / CODE_LENGTH);

        if (nextStepIndex >= CODE_LENGTH) {
          onSuccess();
        }
        return;
      }

      setHasErrorFlash(true);
      onFail();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isFocused, onFail, onProgress, onSuccess, puzzle, stepIndex]);

  return (
    <div className="flex flex-col gap-2.5 font-mono">
      {/* Header showing the fixed +1 alphabetic Caesar rule and mistake status. */}
      <div className="flex items-center justify-between text-[10px] tracking-wider uppercase">
        <span className="flex items-center gap-1 font-bold text-amber-300">
          <KeyRound className="h-3 w-3" />
          {/* Fixed A→B hint clarifies the +1 forward alphabetic rule at a glance. */}
          <span>+1 Kaydır (A→B)</span>
        </span>
        <span
          className={
            hasErrorFlash ? "font-bold text-rose-400" : "text-zinc-400"
          }
        >
          {hasErrorFlash ? "Yanlış Çözüm!" : `${stepIndex} / ${CODE_LENGTH}`}
        </span>
      </div>

      {/* Three cipher cards displaying the encrypted glyph above its decoded output slot. */}
      <motion.div
        animate={hasErrorFlash ? { x: [0, -6, 6, -3, 0] } : { x: 0 }}
        className="grid grid-cols-3 gap-2"
        transition={{ duration: 0.2 }}
      >
        {puzzle.cipherLetters.map((cipherLetter, index) => {
          const isDecoded = index < stepIndex;
          const isCurrent = index === stepIndex;

          return (
            <div
              className={`flex flex-col items-center justify-center rounded-xl border-2 py-1.5 transition-all ${
                isDecoded
                  ? "border-emerald-400 bg-emerald-400/15"
                  : isCurrent
                    ? "border-cyan-400 bg-cyan-400/15 shadow-[0_0_10px_rgba(34,211,238,0.3)]"
                    : "border-zinc-800 bg-zinc-900"
              }`}
              key={index}
            >
              {/* Displays the source letter and fixed +1 offset so players know to type the next alphabetic letter. */}
              <span className="text-[10px] font-bold text-zinc-400">
                {cipherLetter} +1
              </span>
              <span
                className={`mt-0.5 text-xl font-black ${
                  isDecoded
                    ? "text-emerald-300"
                    : isCurrent
                      ? "text-white"
                      : "text-zinc-600"
                }`}
              >
                {isDecoded ? puzzle.plainLetters[index] : "?"}
              </span>
            </div>
          );
        })}
      </motion.div>

      {/* Bottom prompt reminding the player to type the shifted letters. */}
      <div className="flex items-center justify-between text-[11px] text-zinc-400">
        <span>Kaydırılmış her harfi yaz.</span>
        <span className="rounded border border-zinc-700 bg-zinc-900 px-2 py-0.5 text-[10px] font-bold text-amber-300">
          A-Z TUŞLARI
        </span>
      </div>
    </div>
  );
}
