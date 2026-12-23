// Crisp terminal icon reinforces the raw shell injection theme.
import { Terminal } from "lucide-react";
// Motion jolts the command bar when the player hits a syntax typo.
import { motion } from "motion/react";
// React hooks manage randomized shell commands, cursor position, and error shake state.
import { useEffect, useState } from "react";
// Shared minigame contract keeps focus and host callbacks uniform across every breach stage.
import type { MinigameProps } from "../types";

// Short, punchy heist shell commands typed in two rapid rounds.
const COMMAND_POOL = [
  "drop logs",
  "flush dns",
  "kill 443",
  "nuke audit",
  "ping vault",
  "root auth",
  "sudo dump",
] as const;

// Number of shell commands required to clear this stage.
const TOTAL_COMMANDS = 2;

// Picks two distinct shell commands for a fresh terminal breach run.
function pickCommandPair(): string[] {
  const pool = [...COMMAND_POOL];
  const selected: string[] = [];

  while (selected.length < TOTAL_COMMANDS) {
    const pick = Math.floor(Math.random() * pool.length);
    selected.push(pool.splice(pick, 1)[0]);
  }

  return selected;
}

// Keyboard typing minigame: inject two short heist shell commands accurately into the bank terminal.
export function TerminalInject({
  isFocused,
  onFail,
  onProgress,
  onSuccess,
}: MinigameProps) {
  // Two distinct shell commands chosen once per mount.
  const [commands] = useState<string[]>(pickCommandPair);
  // Active command index (0 or 1).
  const [commandIndex, setCommandIndex] = useState(0);
  // Number of matched characters inside the current command.
  const [typedLength, setTypedLength] = useState(0);
  // Brief red error flag triggered on a mistyped character.
  const [hasErrorFlash, setHasErrorFlash] = useState(false);

  // Clear the brief syntax-error shake automatically.
  useEffect(() => {
    if (!hasErrorFlash) {
      return;
    }
    const timeoutId = window.setTimeout(() => setHasErrorFlash(false), 280);
    return () => window.clearTimeout(timeoutId);
  }, [hasErrorFlash]);

  // Captures single printable keystrokes only while keyboard focus is armed on the hack bay.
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

      keyboardEvent.preventDefault();
      const activeCommand = commands[commandIndex];
      const expectedCharacter = activeCommand[typedLength];

      if (keyboardEvent.key.toLowerCase() === expectedCharacter) {
        const nextTypedLength = typedLength + 1;
        const totalCharacters = commands[0].length + commands[1].length;
        const completedCharacters =
          (commandIndex === 1 ? commands[0].length : 0) + nextTypedLength;

        onProgress(completedCharacters / totalCharacters);

        if (nextTypedLength >= activeCommand.length) {
          const nextCommandIndex = commandIndex + 1;
          if (nextCommandIndex >= TOTAL_COMMANDS) {
            setTypedLength(nextTypedLength);
            onSuccess();
          } else {
            setCommandIndex(nextCommandIndex);
            setTypedLength(0);
          }
        } else {
          setTypedLength(nextTypedLength);
        }
        return;
      }

      setHasErrorFlash(true);
      onFail();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    commandIndex,
    commands,
    isFocused,
    onFail,
    onProgress,
    onSuccess,
    typedLength,
  ]);

  const activeCommand = commands[commandIndex];

  return (
    <div className="flex flex-col gap-3 font-mono">
      {/* Header tracking active shell payload and syntax status. */}
      <div className="flex items-center justify-between text-[10px] tracking-wider uppercase">
        <span className="flex items-center gap-1 text-cyan-300">
          <Terminal className="h-3 w-3" />
          <span>
            Payload {commandIndex + 1} / {TOTAL_COMMANDS}
          </span>
        </span>
        <span
          className={
            hasErrorFlash ? "font-bold text-rose-400" : "text-zinc-400"
          }
        >
          {hasErrorFlash ? "Syntax Rejected!" : "Root Shell Ready"}
        </span>
      </div>

      {/* Live command prompt rendering matched emerald characters, active cursor, and pending text. */}
      <motion.div
        animate={hasErrorFlash ? { x: [0, -6, 6, -3, 0] } : { x: 0 }}
        className={`flex h-14 items-center gap-2 rounded-xl border-2 bg-zinc-900 px-3 text-base font-bold tracking-wider ${
          hasErrorFlash ? "border-rose-400" : "border-zinc-700"
        }`}
        transition={{ duration: 0.2 }}
      >
        <span className="text-amber-400">$</span>
        <div className="flex items-center">
          {Array.from(activeCommand).map((character, characterIndex) => {
            const isTyped = characterIndex < typedLength;
            const isCurrent = characterIndex === typedLength;

            return (
              <span
                className={
                  isTyped
                    ? "text-emerald-300"
                    : isCurrent
                      ? "rounded bg-cyan-400/25 px-0.5 text-white underline decoration-cyan-400"
                      : "text-zinc-500"
                }
                key={characterIndex}
              >
                {character === " " ? "\u00A0" : character}
              </span>
            );
          })}
        </div>
      </motion.div>

      {/* Bottom key hint reminding the player to type the exact command text. */}
      <div className="flex items-center justify-between text-[11px] text-zinc-400">
        <span>Type the exact shell command.</span>
        <span className="rounded border border-zinc-700 bg-zinc-900 px-2 py-0.5 text-[10px] font-bold text-amber-300">
          KEYBOARD
        </span>
      </div>
    </div>
  );
}
