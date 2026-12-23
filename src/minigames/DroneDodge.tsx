// Crisp icons label the extraction start node and vault exit gate.
import { Flag, Radar } from "lucide-react";
// Motion jolts the scanner corridor when a red laser trips the cursor.
import { motion } from "motion/react";
// React hooks and pointer event types animate the sweeping scanner beams and track cursor position.
import { type MouseEvent, useEffect, useRef, useState } from "react";
// Shared minigame contract keeps host callbacks uniform across every breach stage.
import type { MinigameProps } from "../types";

// Vertical height of each oscillating red IDS scanner bar as a percentage of corridor height.
const BEAM_HEIGHT_PERCENT = 46;
// Horizontal center coordinates (in percent) of the two red laser gates inside the corridor.
const BEAM_X_POSITIONS = [38, 66] as const;
// Half-width hit tolerance around each vertical laser column in percentage points.
const BEAM_HALF_WIDTH_PERCENT = 4.2;

// Mouse stealth minigame: click ENTRY, then glide your cursor cleanly across to VAULT without touching either sweeping laser.
export function DroneDodge({ onFail, onProgress, onSuccess }: MinigameProps) {
  // True once the player clicks ENTRY and is actively escorting the payload cursor across the corridor.
  const [isEscorting, setIsEscorting] = useState(false);
  // Rendered vertical top positions (0 to 100 - BEAM_HEIGHT_PERCENT) for the two oscillating red lasers.
  const [beamTops, setBeamTops] = useState<[number, number]>([4, 48]);
  // Live pointer coordinates (0 to 100) rendered as the glowing extraction drone dot while escorting.
  const [cursorPosition, setCursorPosition] = useState<{
    x: number;
    y: number;
  }>({ x: 8, y: 50 });
  // Brief red alarm flash when a scanner beam intercepts the cursor.
  const [isTripped, setIsTripped] = useState(false);

  // Refs allow the 60fps animation loop and pointer-move handler to check collisions without stale closures.
  const arenaReference = useRef<HTMLDivElement | null>(null);
  const beamTopsReference = useRef<[number, number]>([4, 48]);
  const isEscortingReference = useRef(false);
  const cursorReference = useRef({ x: 8, y: 50 });
  const isDoneReference = useRef(false);

  // Drives both vertical scanner beams in opposing sine waves and checks live collisions even if the cursor holds still.
  useEffect(() => {
    let frameId = 0;
    const startedAt = performance.now();

    function stepFrame(now: number) {
      if (isDoneReference.current) {
        return;
      }

      const elapsedSeconds = (now - startedAt) / 1000;
      const maxTop = 100 - BEAM_HEIGHT_PERCENT;
      const firstTop = ((Math.sin(elapsedSeconds * 2.5) + 1) / 2) * maxTop;
      const secondTop =
        ((Math.sin(elapsedSeconds * 3.1 + Math.PI) + 1) / 2) * maxTop;
      const nextTops: [number, number] = [firstTop, secondTop];

      beamTopsReference.current = nextTops;
      setBeamTops(nextTops);

      // Check collision continuously so parking inside a sweeping beam also trips the alarm.
      if (isEscortingReference.current) {
        const { x, y } = cursorReference.current;
        const hitBeam = BEAM_X_POSITIONS.some((beamX, index) => {
          const withinX = Math.abs(x - beamX) <= BEAM_HALF_WIDTH_PERCENT;
          const withinY =
            y >= nextTops[index] && y <= nextTops[index] + BEAM_HEIGHT_PERCENT;
          return withinX && withinY;
        });

        if (hitBeam) {
          isEscortingReference.current = false;
          setIsEscorting(false);
          setIsTripped(true);
          onProgress(0);
          onFail();
        }
      }

      frameId = window.requestAnimationFrame(stepFrame);
    }

    frameId = window.requestAnimationFrame(stepFrame);
    return () => window.cancelAnimationFrame(frameId);
  }, [onFail, onProgress]);

  // Clear the red trip-alarm flash after a short beat.
  useEffect(() => {
    if (!isTripped) {
      return;
    }
    const timeoutId = window.setTimeout(() => setIsTripped(false), 360);
    return () => window.clearTimeout(timeoutId);
  }, [isTripped]);

  // Arms the stealth run from the left ENTRY pad without stealing keyboard focus from speech.
  function handleArmEntry(mouseEvent: MouseEvent<HTMLButtonElement>) {
    mouseEvent.stopPropagation();
    if (isDoneReference.current) {
      return;
    }
    isEscortingReference.current = true;
    cursorReference.current = { x: 10, y: 50 };
    setCursorPosition({ x: 10, y: 50 });
    setIsEscorting(true);
    onProgress(0.1);
  }

  // Updates normalized cursor coordinates inside the corridor and completes when reaching the VAULT exit strip.
  function handleArenaMouseMove(mouseEvent: MouseEvent<HTMLDivElement>) {
    if (!isEscortingReference.current || !arenaReference.current) {
      return;
    }

    const bounds = arenaReference.current.getBoundingClientRect();
    const x = Math.max(
      0,
      Math.min(100, ((mouseEvent.clientX - bounds.left) / bounds.width) * 100),
    );
    const y = Math.max(
      0,
      Math.min(100, ((mouseEvent.clientY - bounds.top) / bounds.height) * 100),
    );

    cursorReference.current = { x, y };
    setCursorPosition({ x, y });
    onProgress(Math.min(0.95, Math.max(0.1, x / 88)));

    if (x >= 84) {
      isDoneReference.current = true;
      isEscortingReference.current = false;
      setIsEscorting(false);
      onProgress(1);
      onSuccess();
    }
  }

  // Cancels an active run cleanly if the pointer leaves the corridor walls.
  function handleArenaMouseLeave() {
    if (!isEscortingReference.current) {
      return;
    }
    isEscortingReference.current = false;
    setIsEscorting(false);
    onProgress(0);
  }

  return (
    <div
      className="flex flex-col gap-2 font-mono"
      onClick={(mouseEvent) => mouseEvent.stopPropagation()}
    >
      {/* Top status line guiding the player to click Start and weave across. */}
      <div className="flex items-center justify-between text-[10px] tracking-wider uppercase">
        <span className="flex items-center gap-1 text-cyan-300">
          <Radar className="h-3 w-3" />
          <span>
            {isEscorting
              ? "Kasa Çıkışına Süzül!"
              : "Başlat'a Tıkla, Lazerlerden Kaç"}
          </span>
        </span>
        <span className={isTripped ? "font-bold text-rose-400" : "text-zinc-400"}>
          {isTripped ? "Tarayıcı Yakaladı!" : isEscorting ? "Aktif" : "Hazır"}
        </span>
      </div>

      {/* Laser stealth corridor with ENTRY pad, two oscillating scanner bars, and VAULT goal zone. */}
      <motion.div
        animate={isTripped ? { x: [0, -5, 5, -2, 0] } : { x: 0 }}
        className={`relative h-[104px] w-full overflow-hidden rounded-xl border-2 bg-zinc-900 ${
          isTripped
            ? "border-rose-400"
            : isEscorting
              ? "border-cyan-400"
              : "border-zinc-700"
        }`}
        onMouseLeave={handleArenaMouseLeave}
        onMouseMove={handleArenaMouseMove}
        ref={arenaReference}
        transition={{ duration: 0.2 }}
      >
        {/* Left ENTRY launch pad button. */}
        <button
          className={`absolute top-2 bottom-2 left-2 z-10 flex w-14 cursor-pointer flex-col items-center justify-center rounded-lg border text-[9px] font-bold tracking-wider uppercase transition-colors ${
            isEscorting
              ? "border-cyan-400/60 bg-cyan-400/15 text-cyan-200"
              : "border-amber-400 bg-amber-400/20 text-amber-200 hover:bg-amber-400/30"
          }`}
          onClick={handleArmEntry}
          type="button"
        >
          <span>{isEscorting ? "AKTİF" : "BAŞLAT"}</span>
        </button>

        {/* Right VAULT extraction goal strip. */}
        <div className="pointer-events-none absolute top-2 right-2 bottom-2 flex w-14 flex-col items-center justify-center rounded-lg border border-emerald-400/60 bg-emerald-400/15 text-[9px] font-bold tracking-wider text-emerald-300 uppercase">
          <Flag className="mb-0.5 h-3.5 w-3.5" />
          <span>KASA</span>
        </div>

        {/* Two oscillating red IDS scanner lasers blocking the corridor. */}
        {BEAM_X_POSITIONS.map((beamX, index) => (
          <div
            className="pointer-events-none absolute w-3 -translate-x-1/2 rounded-full border border-rose-300 bg-rose-500/80 shadow-[0_0_12px_rgba(244,63,94,0.85)]"
            key={beamX}
            style={{
              height: `${BEAM_HEIGHT_PERCENT}%`,
              left: `${beamX}%`,
              top: `${beamTops[index]}%`,
            }}
          />
        ))}

        {/* Glowing cyan extraction drone beacon tracking the pointer while escorting. */}
        {isEscorting && (
          <div
            className="pointer-events-none absolute h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.95)]"
            style={{
              left: `${cursorPosition.x}%`,
              top: `${cursorPosition.y}%`,
            }}
          />
        )}
      </motion.div>
    </div>
  );
}
