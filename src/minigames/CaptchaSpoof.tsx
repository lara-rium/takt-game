// Crisp shield icon adds satirical corporate security-gate flair.
import { ShieldQuestionMark } from "lucide-react";
// Motion jolts the spoofed bank security card when the player mistypes a glyph.
import { motion } from "motion/react";
// React hooks track randomized distorted characters, typed progress, and error flashes.
import { useEffect, useState } from "react";
// Shared minigame contract keeps focus and host callbacks uniform across every breach stage.
import type { MinigameProps } from "../types";

// Unambiguous uppercase alphabet (no 0/O or 1/I) so distorted glyphs stay legible under pressure.
const CAPTCHA_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
// Length of the spoofed anti-bot corporate challenge string.
const CODE_LENGTH = 5;

// Distorted glyph render metadata giving each character its own comedic tilt and offset.
interface CaptchaGlyph {
  character: string;
  offsetY: number;
  rotation: number;
}

// Generates five random characters with slight visual tilt so it looks like a goofy bank security test.
function createCaptchaGlyphs(): CaptchaGlyph[] {
  return Array.from({ length: CODE_LENGTH }, () => ({
    character:
      CAPTCHA_ALPHABET[Math.floor(Math.random() * CAPTCHA_ALPHABET.length)],
    offsetY: Math.round((Math.random() - 0.5) * 10),
    rotation: Math.round((Math.random() - 0.5) * 26),
  }));
}

// Keyboard decoding minigame: type the five skewed characters inside a satirical corporate anti-bot check.
export function CaptchaSpoof({
  isFocused,
  onFail,
  onProgress,
  onSuccess,
}: MinigameProps) {
  // Randomized five-glyph challenge generated once per mount.
  const [glyphs] = useState<CaptchaGlyph[]>(createCaptchaGlyphs);
  // Count of correctly entered challenge characters.
  const [typedLength, setTypedLength] = useState(0);
  // Brief red shake flag on a mistyped character.
  const [hasErrorFlash, setHasErrorFlash] = useState(false);

  // Clear the brief error shake automatically.
  useEffect(() => {
    if (!hasErrorFlash) {
      return;
    }
    const timeoutId = window.setTimeout(() => setHasErrorFlash(false), 280);
    return () => window.clearTimeout(timeoutId);
  }, [hasErrorFlash]);

  // Captures alphanumeric keystrokes only while keyboard focus belongs to the hack bay.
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
      if (!/^[A-Z0-9]$/.test(normalizedKey)) {
        return;
      }

      keyboardEvent.preventDefault();
      if (typedLength >= CODE_LENGTH) {
        return;
      }

      if (normalizedKey === glyphs[typedLength].character) {
        const nextTypedLength = typedLength + 1;
        setTypedLength(nextTypedLength);
        onProgress(nextTypedLength / CODE_LENGTH);

        if (nextTypedLength >= CODE_LENGTH) {
          onSuccess();
        }
        return;
      }

      setHasErrorFlash(true);
      onFail();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [glyphs, isFocused, onFail, onProgress, onSuccess, typedLength]);

  return (
    <div className="flex flex-col gap-2.5 font-mono">
      {/* Corporate anti-bot banner line. */}
      <div className="flex items-center justify-between text-[10px] tracking-wider uppercase">
        <span className="flex items-center gap-1 text-amber-300">
          <ShieldQuestionMark className="h-3 w-3" />
          <span>Bankacı Olduğunu Kanıtla</span>
        </span>
        <span
          className={
            hasErrorFlash ? "font-bold text-rose-400" : "text-zinc-400"
          }
        >
          {hasErrorFlash ? "Bot Tespit Edildi!" : `${typedLength} / ${CODE_LENGTH}`}
        </span>
      </div>

      {/* Noisy SVG captcha display with scanlines and skewed characters. */}
      <motion.div
        animate={hasErrorFlash ? { x: [0, -6, 6, -3, 0] } : { x: 0 }}
        className={`relative overflow-hidden rounded-xl border-2 bg-zinc-900 p-1.5 ${
          hasErrorFlash ? "border-rose-400" : "border-zinc-700"
        }`}
        transition={{ duration: 0.2 }}
      >
        <svg className="h-14 w-full" viewBox="0 0 320 56">
          {/* Distractor scanlines cutting diagonally across the captcha box. */}
          <line
            stroke="#3f3f46"
            strokeDasharray="6 4"
            strokeWidth="1.5"
            x1="8"
            x2="312"
            y1="14"
            y2="44"
          />
          <line
            stroke="#27272a"
            strokeWidth="2"
            x1="12"
            x2="308"
            y1="42"
            y2="16"
          />

          {glyphs.map((glyph, index) => {
            const x = 44 + index * 58;
            const y = 35 + glyph.offsetY;
            const isTyped = index < typedLength;
            const isCurrent = index === typedLength;

            return (
              <text
                fill={
                  isTyped ? "#34d399" : isCurrent ? "#22d3ee" : "#e4e4e7"
                }
                fontFamily="monospace"
                fontSize="26"
                fontWeight="900"
                key={index}
                textAnchor="middle"
                transform={`rotate(${glyph.rotation} ${x} ${y})`}
                x={x}
                y={y}
              >
                {glyph.character}
              </text>
            );
          })}
        </svg>
      </motion.div>

      {/* Typed slot feedback pills beneath the SVG banner. */}
      <div className="flex items-center justify-between text-[11px] text-zinc-400">
        <span>Eğik doğrulama kodunu yaz.</span>
        <span className="rounded border border-zinc-700 bg-zinc-900 px-2 py-0.5 text-[10px] font-bold text-amber-300">
          A-Z / 0-9
        </span>
      </div>
    </div>
  );
}
