// Lock icons distinguish sealed tumblers, pried-open memory slots, and permanently latched pins.
import { Check, Lock, LockOpen } from "lucide-react";
// Motion animates snap-shut error shakes on mistyped keys or expired pin timers.
import { motion } from "motion/react";
// React hooks track tumbler state, countdown timers, and focused keyboard entry.
import { useEffect, useState } from "react";
// Shared minigame contract ensures consistent focus and callback wiring with the host bay.
import type { MinigameProps } from "../types";

// Unambiguous uppercase alphanumeric characters (excludes 0/O and 1/I) so hex keys read effortlessly under pressure.
const CODE_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
// Length of each tumbler pin's root override key.
const CODE_LENGTH = 3;
// Number of vault tumbler pins to latch for the finale breach.
const PIN_COUNT = 3;
// How long a pried-open tumbler stays exposed before snapping shut in milliseconds.
const PIN_WINDOW_MILLISECONDS = 4500;

// Per-tumbler state stored for all three vault pins.
interface TumblerPin {
  code: string;
  isLatched: boolean;
}

// Generates a random three-character override key from CODE_ALPHABET.
function createOverrideCode(): string {
  return Array.from(
    { length: CODE_LENGTH },
    () => CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)],
  ).join("");
}

// Hybrid mouse + keyboard finale minigame: click a vault pin to pry it open, then type its 3-char key before it snaps shut.
export function VaultOverride({
  isFocused,
  onFail,
  onProgress,
  onSuccess,
}: MinigameProps) {
  // Three independent vault pins initialized with fresh override codes.
  const [pins, setPins] = useState<TumblerPin[]>(() =>
    Array.from({ length: PIN_COUNT }, () => ({
      code: createOverrideCode(),
      isLatched: false,
    })),
  );
  // Index of the currently pried-open pin (0, 1, or 2), or null when all unlatched pins are sealed.
  const [activePinIndex, setActivePinIndex] = useState<number | null>(null);
  // Number of matching characters typed so far for the currently open pin.
  const [typedLength, setTypedLength] = useState(0);
  // Remaining fraction (1 down to 0) of the active pin's open window.
  const [remainingFraction, setRemainingFraction] = useState(1);
  // Index of a pin currently flashing red after a typo or timeout snap.
  const [failedPinIndex, setFailedPinIndex] = useState<number | null>(null);

  // Clear the brief red snap-shut highlight automatically.
  useEffect(() => {
    if (failedPinIndex === null) {
      return;
    }
    const timeoutId = window.setTimeout(() => setFailedPinIndex(null), 340);
    return () => window.clearTimeout(timeoutId);
  }, [failedPinIndex]);

  // Runs a smooth countdown while a pin is pried open; snaps shut and triggers onFail if the timer expires.
  useEffect(() => {
    if (activePinIndex === null) {
      return;
    }

    const openedPinIndex = activePinIndex;
    const openedAt = performance.now();
    let frameId = 0;

    function tick(now: number) {
      const elapsed = now - openedAt;
      const fraction = Math.max(0, 1 - elapsed / PIN_WINDOW_MILLISECONDS);
      setRemainingFraction(fraction);

      if (fraction <= 0) {
        // Shutter snapped closed before the override code was entered; rotate its code and penalize suspicion.
        setPins((previousPins) =>
          previousPins.map((pin, index) =>
            index === openedPinIndex
              ? { ...pin, code: createOverrideCode() }
              : pin,
          ),
        );
        setActivePinIndex(null);
        setTypedLength(0);
        setFailedPinIndex(openedPinIndex);
        onFail();
        return;
      }

      frameId = window.requestAnimationFrame(tick);
    }

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [activePinIndex, onFail]);

  // Captures alphanumeric keystrokes while the hack bay is focused and a vault pin is pried open.
  useEffect(() => {
    if (!isFocused || activePinIndex === null) {
      return;
    }

    const openedPinIndex = activePinIndex;

    function handleKeyDown(keyboardEvent: KeyboardEvent) {
      if (
        keyboardEvent.altKey ||
        keyboardEvent.ctrlKey ||
        keyboardEvent.metaKey ||
        keyboardEvent.key.length !== 1
      ) {
        return;
      }

      // Accept only letters and digits; ignore spaces and punctuation so stray keys are filtered cleanly.
      const normalizedKey = keyboardEvent.key.toUpperCase();
      if (!/^[A-Z0-9]$/.test(normalizedKey)) {
        return;
      }

      keyboardEvent.preventDefault();
      const targetCode = pins[openedPinIndex].code;
      const expectedCharacter = targetCode[typedLength];

      if (normalizedKey === expectedCharacter) {
        const nextTypedLength = typedLength + 1;

        if (nextTypedLength >= CODE_LENGTH) {
          // Latch the pin permanently and report updated vault completion progress.
          const nextPins = pins.map((pin, index) =>
            index === openedPinIndex ? { ...pin, isLatched: true } : pin,
          );
          const latchedCount = nextPins.filter((pin) => pin.isLatched).length;
          setPins(nextPins);
          setActivePinIndex(null);
          setTypedLength(0);
          onProgress(latchedCount / PIN_COUNT);

          if (latchedCount >= PIN_COUNT) {
            onSuccess();
          }
        } else {
          setTypedLength(nextTypedLength);
        }
        return;
      }

      // Wrong key triggers a tumbler snap-shut and rotates the code for that pin.
      setPins((previousPins) =>
        previousPins.map((pin, index) =>
          index === openedPinIndex
            ? { ...pin, code: createOverrideCode() }
            : pin,
        ),
      );
      setActivePinIndex(null);
      setTypedLength(0);
      setFailedPinIndex(openedPinIndex);
      onFail();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    activePinIndex,
    isFocused,
    onFail,
    onProgress,
    onSuccess,
    pins,
    typedLength,
  ]);

  // Opens a sealed tumbler pin on mouse click; intentionally lets the click bubble to TaktWindow so keyboard focus arms to "hack".
  function handlePryPin(pinIndex: number) {
    if (pins[pinIndex].isLatched) {
      return;
    }
    setActivePinIndex(pinIndex);
    setTypedLength(0);
    setRemainingFraction(1);
  }

  return (
    <div className="flex flex-col gap-2 font-mono">
      {pins.map((pin, pinIndex) => {
        const isOpen = activePinIndex === pinIndex;
        const isFailed = failedPinIndex === pinIndex;

        return (
          <motion.div
            animate={isFailed ? { x: [0, -5, 5, -2, 0] } : { x: 0 }}
            className={`relative overflow-hidden rounded-lg border px-2.5 py-1.5 transition-colors ${
              isFailed
                ? "border-rose-400 bg-rose-500/20"
                : pin.isLatched
                  ? "border-emerald-500/60 bg-emerald-500/10"
                  : isOpen
                    ? "border-cyan-400 bg-cyan-950/40 shadow-[0_0_10px_rgba(34,211,238,0.2)]"
                    : "border-zinc-800 bg-zinc-900/80"
            }`}
            key={pinIndex}
            transition={{ duration: 0.2 }}
          >
            {/* Shrinking thermal countdown bar pinned along the bottom edge while the tumbler is open. */}
            {isOpen && (
              <div
                className="pointer-events-none absolute bottom-0 left-0 h-0.5 bg-amber-400"
                style={{ width: `${remainingFraction * 100}%` }}
              />
            )}

            <div className="flex items-center justify-between gap-2">
              {/* Mouse trigger button to pry open each vault tumbler pin. */}
              <button
                className={`flex cursor-pointer items-center gap-1.5 rounded-md border px-2 py-1 text-[10px] font-bold tracking-wider uppercase transition-colors ${
                  pin.isLatched
                    ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-300"
                    : isOpen
                      ? "border-amber-400/70 bg-amber-400/15 text-amber-200"
                      : "border-zinc-700 bg-zinc-950 text-zinc-200 hover:border-cyan-400"
                }`}
                disabled={pin.isLatched}
                onClick={() => handlePryPin(pinIndex)}
                type="button"
              >
                {pin.isLatched ? (
                  <Check className="h-3 w-3" />
                ) : isOpen ? (
                  <LockOpen className="h-3 w-3" />
                ) : (
                  <Lock className="h-3 w-3" />
                )}
                <span>
                  {pin.isLatched
                    ? `Pim 0${pinIndex + 1} Kilitli`
                    : isOpen
                      ? `Pim 0${pinIndex + 1} Açık`
                      : `Pim 0${pinIndex + 1} Aç`}
                </span>
              </button>

              {/* Three-character override code slots revealed only while this pin is pried open. */}
              <div className="flex items-center gap-1">
                {Array.from(pin.code).map((character, characterIndex) => {
                  const isTyped =
                    pin.isLatched ||
                    (isOpen && characterIndex < typedLength);
                  const isCurrent = isOpen && characterIndex === typedLength;

                  return (
                    <span
                      className={`flex h-7 w-7 items-center justify-center rounded border text-xs font-black transition-colors ${
                        isTyped
                          ? "border-emerald-400 bg-emerald-400/20 text-emerald-300"
                          : isCurrent
                            ? "border-cyan-300 bg-cyan-400/20 text-white"
                            : isOpen
                              ? "border-zinc-600 bg-zinc-950 text-zinc-200"
                              : "border-zinc-800 bg-zinc-950 text-zinc-600"
                      }`}
                      key={characterIndex}
                    >
                      {pin.isLatched || isOpen ? character : "•"}
                    </span>
                  );
                })}
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
