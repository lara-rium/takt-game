// Import icons from lucide-react for the fallback corporate slide visuals; skipping forces hand-drawn icons.
import { Building2, ShieldCheck, TrendingUp } from "lucide-react";
// Import ReactNode type so the parent can inject any live presentation element into the curtain.
import type { ReactNode } from "react";

// Props accepted by the pull-down projection curtain; keys are ordered alphabetically.
interface ProjectionCurtainProps {
  // Optional presentation view from another agent; omitting renders the generic fallback slide.
  presentation?: ReactNode;
}

// Static bar heights for the generic placeholder chart so the screen looks alive before real slides plug in.
const placeholderChartBars = [28, 38, 34, 52, 64, 78, 94];

// Generic corporate bank slide shown when no custom presentation component is passed yet.
function GenericPresentation() {
  return (
    // Full-size slide canvas with high-contrast cream paper background for effortless readability on stage.
    <div className="flex h-full w-full flex-col justify-between bg-[#faf7ef] p-4 text-[#1b1726] select-none sm:p-6">
      {/* Top corporate header bar identifying the bank keynote; skipping leaves the slide unanchored. */}
      <header className="flex items-center justify-between border-b-2 border-[#1b1726]/15 pb-2">
        <div className="flex items-center gap-2">
          {/* Brand icon badge using lucide-react Building2 for instant bank-HQ context. */}
          <span className="flex h-7 w-7 items-center justify-center rounded border-2 border-[#1b1726] bg-[#1f4d57] text-[#faf7ef]">
            <Building2 className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[10px] font-bold tracking-[0.2em] text-[#1f4d57] uppercase">
              Apex Trust Global
            </p>
            <h2 className="text-sm font-black tracking-tight sm:text-lg">
              Ç4 Kasa Sinerjisi ve Likidite
            </h2>
          </div>
        </div>
        {/* Slide number pill mimicking real boardroom decks. */}
        <span className="rounded border-2 border-[#1b1726] bg-[#f4d35e] px-2 py-0.5 text-[10px] font-black tracking-wider uppercase sm:text-xs">
          Slayt 01 / 06
        </span>
      </header>

      {/* Main two-column body combining a bold chart with corporate talking-point cards. */}
      <div className="my-3 grid min-h-0 flex-1 grid-cols-5 gap-3 sm:gap-4">
        {/* Left chart panel taking 3 of 5 columns so the upward trend reads clearly from afar. */}
        <div className="col-span-3 flex flex-col justify-between rounded-lg border-2 border-[#1b1726] bg-white p-3 shadow-[3px_3px_0_#1b1726]">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold tracking-wider text-[#524c63] uppercase sm:text-xs">
              Öngörülen Getiri
            </span>
            <span className="inline-flex items-center gap-1 rounded bg-[#dcfce7] px-1.5 py-0.5 text-[10px] font-black text-[#166534] sm:text-xs">
              <TrendingUp className="h-3 w-3" />
              +412%
            </span>
          </div>

          {/* Ascending bar graph rendered from placeholderChartBars; removing leaves an empty card. */}
          <div className="mt-2 flex flex-1 items-end gap-1.5 pt-2 sm:gap-2">
            {placeholderChartBars.map((barPercent, barIndex) => (
              <div
                className="flex h-full flex-1 flex-col justify-end"
                key={barIndex}
              >
                {/* Individual bar scaled via inline height percentage; final bar highlights in gold. */}
                <div
                  className={`w-full rounded-t border-2 border-[#1b1726] ${
                    barIndex === placeholderChartBars.length - 1
                      ? "bg-[#f4d35e]"
                      : "bg-[#2a7f8a]"
                  }`}
                  style={{ height: `${barPercent}%` }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Right key-metric column taking 2 of 5 columns with crisp corporate jargon cards. */}
        <div className="col-span-2 flex flex-col justify-between gap-2">
          <div className="flex flex-1 flex-col justify-center rounded-lg border-2 border-[#1b1726] bg-[#edf6f6] p-2.5 shadow-[3px_3px_0_#1b1726]">
            <p className="text-[10px] font-extrabold tracking-wider text-[#1f4d57] uppercase">
              Sıfır Güven Çekirdeği
            </p>
            <p className="mt-0.5 text-xs font-bold leading-tight sm:text-sm">
              %100 Hacklenemez Hoparlör Wi-Fi
            </p>
          </div>
          <div className="flex flex-1 flex-col justify-center rounded-lg border-2 border-[#1b1726] bg-[#fef6d8] p-2.5 shadow-[3px_3px_0_#1b1726]">
            <div className="flex items-center gap-1 text-[10px] font-extrabold tracking-wider text-[#7c4a03] uppercase">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Denetim Durumu</span>
            </div>
            <p className="mt-0.5 text-xs font-bold leading-tight sm:text-sm">
              Tamamen Normal Bir Sunum
            </p>
          </div>
        </div>
      </div>

      {/* Subtle footer ticker grounding the generic slide as a bank presentation. */}
      <footer className="flex items-center justify-between text-[9px] font-bold tracking-widest text-[#6b647d] uppercase sm:text-[10px]">
        <span>Gizli // Yönetim Kurulu Salonu</span>
        <span>Apex Trust Merkez</span>
      </footer>
    </div>
  );
}

// Pull-down projection curtain suspended behind the presenter on the stage back wall.
export function ProjectionCurtain({ presentation }: ProjectionCurtainProps) {
  return (
    // Column wrapper stacking the top roller casing, projection canvas, bottom dowel, and pull ring.
    <div className="relative flex h-full w-full flex-col items-center">
      {/* Overhead metal roller housing that anchors the pull-down curtain to the stage wall. */}
      <div className="relative z-20 flex h-4 w-[104%] items-center justify-between rounded-full border-[3px] border-[#1b1726] bg-gradient-to-b from-[#d8d4e3] via-[#9b94ad] to-[#635c75] px-2 shadow-[0_5px_0_rgba(16,11,26,0.55)]">
        {/* Left and right mounting end-caps mimicking physical pull-down projector hardware. */}
        <span className="h-2 w-2 rounded-full border border-[#1b1726] bg-[#363145]" />
        <span className="h-1 flex-1 mx-3 rounded-full bg-white/35" />
        <span className="h-2 w-2 rounded-full border border-[#1b1726] bg-[#363145]" />
      </div>

      {/* Main matte screen canvas with Paper Mario thick dark outline and hard cast shadow. */}
      <div className="relative z-10 -mt-1 flex min-h-0 w-full flex-1 overflow-hidden border-x-[4px] border-b-[4px] border-[#1b1726] bg-[#faf7ef] shadow-[8px_10px_0_rgba(14,10,24,0.55)]">
        {/* Render injected presentation when provided, otherwise display the generic bank slide. */}
        <div className="h-full w-full">{presentation ?? <GenericPresentation />}</div>

        {/* Soft top roller shadow cast across the top edge of the screen; pointer-events-none keeps clicks working. */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-4 bg-gradient-to-b from-[#1b1726]/20 to-transparent" />
        {/* Subtle projector glow sheen giving the flat slide a lit-canvas look without hurting legibility. */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(255,253,245,0.12),rgba(27,23,38,0.08))]" />
      </div>

      {/* Weighted bottom dowel bar that keeps the projection curtain taut. */}
      <div className="relative z-20 -mt-0.5 h-2.5 w-[102%] rounded-full border-2 border-[#1b1726] bg-gradient-to-b from-[#6e6782] to-[#3c364d] shadow-[0_4px_0_rgba(14,10,24,0.45)]" />

      {/* Center pull-cord and brass ring hanging below the dowel bar for classic pull-down screen charm. */}
      <div className="relative z-10 flex flex-col items-center">
        <div className="h-3 w-0.5 bg-[#1b1726]" />
        <div className="h-3 w-3 rounded-full border-2 border-[#1b1726] bg-[#f4d35e] shadow-[1px_2px_0_rgba(14,10,24,0.45)]" />
      </div>
    </div>
  );
}
