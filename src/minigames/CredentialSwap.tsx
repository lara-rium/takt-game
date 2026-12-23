// Crisp ID card icon reinforces employee credential spoofing.
import { IdCard } from "lucide-react";
// Motion jolts the badge cards when picking the wrong employee role or mistyping a PIN digit.
import { motion } from "motion/react";
// React hooks track round progress, randomized employee badges, selected card, and PIN entry.
import { useEffect, useState } from "react";
// Shared minigame contract keeps focus and host callbacks uniform across every breach stage.
import type { MinigameProps } from "../types";

// Number of spoofed executive badges required to forge the session token.
const TOTAL_SWAPS = 2;

// Employee credential card displayed for mouse selection and keyboard PIN entry.
interface EmployeeBadge {
  codePrefix: string;
  pin: string;
  role: string;
}

// Three distinct bank corporate roles shuffled into each round.
const ROLE_TEMPLATES = [
  { codePrefix: "CFO", role: "Finance" },
  { codePrefix: "SEC", role: "Security" },
  { codePrefix: "OPS", role: "Vault Ops" },
] as const;

// Generates three employee badges with fresh two-digit PINs and picks one target role to impersonate.
function createSwapRound(excludeRole?: string): {
  badges: EmployeeBadge[];
  targetRole: string;
} {
  const badges = ROLE_TEMPLATES.map((template) => ({
    codePrefix: template.codePrefix,
    pin: String(10 + Math.floor(Math.random() * 90)),
    role: template.role,
  }));

  const rolePool = badges.filter((badge) => badge.role !== excludeRole);
  const targetRole =
    rolePool[Math.floor(Math.random() * rolePool.length)].role;

  return { badges, targetRole };
}

// Hybrid identity minigame: click the requested bank employee badge with the mouse, then type its 2-digit PIN twice.
export function CredentialSwap({
  isFocused,
  onFail,
  onProgress,
  onSuccess,
}: MinigameProps) {
  // Completed badge swaps count (0 to TOTAL_SWAPS).
  const [swapCount, setSwapCount] = useState(0);
  // Active set of three employee badges and target role prompt.
  const [round, setRound] = useState(() => createSwapRound());
  // True once the player clicks the matching badge card and must now type its 2-digit PIN.
  const [isBadgeSelected, setIsBadgeSelected] = useState(false);
  // Count of matching PIN digits typed so far (0, 1, or 2).
  const [typedDigits, setTypedDigits] = useState(0);
  // Brief red error flag on wrong badge click or wrong PIN digit.
  const [hasErrorFlash, setHasErrorFlash] = useState(false);

  const targetBadge = round.badges.find(
    (badge) => badge.role === round.targetRole,
  )!;

  // Clear the brief error shake automatically.
  useEffect(() => {
    if (!hasErrorFlash) {
      return;
    }
    const timeoutId = window.setTimeout(() => setHasErrorFlash(false), 300);
    return () => window.clearTimeout(timeoutId);
  }, [hasErrorFlash]);

  // Captures numeric digit keys (0-9) once the target employee badge has been clicked.
  useEffect(() => {
    if (!isFocused || !isBadgeSelected) {
      return;
    }

    function handleKeyDown(keyboardEvent: KeyboardEvent) {
      if (!/^[0-9]$/.test(keyboardEvent.key)) {
        return;
      }

      keyboardEvent.preventDefault();
      if (keyboardEvent.key === targetBadge.pin[typedDigits]) {
        const nextTypedDigits = typedDigits + 1;
        if (nextTypedDigits >= targetBadge.pin.length) {
          const nextSwapCount = swapCount + 1;
          setSwapCount(nextSwapCount);
          setIsBadgeSelected(false);
          setTypedDigits(0);
          onProgress(nextSwapCount / TOTAL_SWAPS);

          if (nextSwapCount >= TOTAL_SWAPS) {
            onSuccess();
          } else {
            setRound(createSwapRound(round.targetRole));
          }
        } else {
          setTypedDigits(nextTypedDigits);
          onProgress((swapCount + 0.5) / TOTAL_SWAPS);
        }
        return;
      }

      setHasErrorFlash(true);
      setTypedDigits(0);
      onFail();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    isBadgeSelected,
    isFocused,
    onFail,
    onProgress,
    onSuccess,
    round.targetRole,
    swapCount,
    targetBadge.pin,
    typedDigits,
  ]);

  // Selects an employee badge card; click bubbles naturally to TaktWindow so keyboard focus arms to the hack bay.
  function handleBadgeClick(role: string) {
    if (swapCount >= TOTAL_SWAPS) {
      return;
    }

    if (role === round.targetRole) {
      setIsBadgeSelected(true);
      setTypedDigits(0);
      return;
    }

    setHasErrorFlash(true);
    setIsBadgeSelected(false);
    setTypedDigits(0);
    onFail();
  }

  return (
    <div className="flex flex-col gap-2.5 font-mono">
      {/* Header announcing which bank department clearance to impersonate. */}
      <div className="flex items-center justify-between text-[10px] tracking-wider uppercase">
        <span className="flex items-center gap-1 text-amber-300">
          <IdCard className="h-3.5 w-3.5" />
          <span>
            Spoof: <strong className="text-white">{round.targetRole}</strong>
          </span>
        </span>
        <span
          className={
            hasErrorFlash ? "font-bold text-rose-400" : "text-zinc-400"
          }
        >
          {hasErrorFlash
            ? "Invalid Token!"
            : isBadgeSelected
              ? `Type PIN: ${targetBadge.pin}`
              : `Badge ${swapCount + 1} / ${TOTAL_SWAPS}`}
        </span>
      </div>

      {/* Three clickable employee badge cards with live PIN digit highlights. */}
      <motion.div
        animate={hasErrorFlash ? { x: [0, -6, 6, -3, 0] } : { x: 0 }}
        className="grid grid-cols-3 gap-2"
        transition={{ duration: 0.2 }}
      >
        {round.badges.map((badge) => {
          const isSelectedTarget =
            isBadgeSelected && badge.role === round.targetRole;

          return (
            <button
              className={`flex h-16 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 px-1 transition-all ${
                isSelectedTarget
                  ? "border-emerald-400 bg-emerald-400/20 text-emerald-200 shadow-[0_0_12px_rgba(52,211,153,0.35)]"
                  : "border-zinc-700 bg-zinc-900 text-zinc-200 hover:border-cyan-400"
              }`}
              key={badge.role}
              onClick={() => handleBadgeClick(badge.role)}
              type="button"
            >
              <span className="text-[10px] font-bold tracking-wider uppercase">
                {badge.role}
              </span>
              <span className="rounded bg-zinc-950 px-1.5 py-0.5 text-[11px] font-black text-cyan-300">
                {badge.codePrefix}-
                {Array.from(badge.pin).map((digit, index) => (
                  <span
                    className={
                      isSelectedTarget && index < typedDigits
                        ? "text-emerald-300"
                        : isSelectedTarget && index === typedDigits
                          ? "text-amber-300 underline"
                          : "text-cyan-300"
                    }
                    key={index}
                  >
                    {digit}
                  </span>
                ))}
              </span>
            </button>
          );
        })}
      </motion.div>

      {/* Bottom control summary for the hybrid click + PIN flow. */}
      <div className="flex items-center justify-between text-[10px] text-zinc-400">
        <span>1. Click matching badge · 2. Type 2-digit PIN</span>
        <span className="rounded border border-zinc-700 bg-zinc-900 px-2 py-0.5 font-bold text-amber-300">
          CLICK + 0-9
        </span>
      </div>
    </div>
  );
}
