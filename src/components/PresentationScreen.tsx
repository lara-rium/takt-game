// Import varied header and status icons from lucide-react in alphabetical order.
import {
  AlertTriangle,
  BarChart3,
  Columns2,
  Crosshair,
  Filter,
  GitBranch,
  Grid2x2,
  Layers,
  PieChart,
  Quote,
  Route,
  Sparkles,
  Table2,
  TrendingUp,
} from "lucide-react";
// Import AnimatePresence and motion from motion/react for snappy Paper Mario slide transitions.
import { AnimatePresence, motion } from "motion/react";
// Import the default 50-slide deck and typed union from src/data/slides.ts.
import {
  presentationSlides,
  type PresentationSlide,
  type TitleSlide,
} from "../data/slides";
// Import the shared slide pointer cue types for laser-target props.
import type { PointerCueMode, SlidePointerCue } from "../types";
// Import the slide-only laser pointer cursor and hold-then-release dummy target overlay.
import {
  SlideLaserOverlay,
  type CueResolutionNotice,
} from "./presentation/SlideLaserOverlay";
// Import all 14 corporate layout renderers and department theme palettes.
import {
  BarChartSlideBody,
  BigStatSlideBody,
  ComparisonSlideBody,
  DataTableSlideBody,
  DonutChartSlideBody,
  FlywheelSlideBody,
  FunnelSlideBody,
  KpiGridSlideBody,
  OrgChartSlideBody,
  QuadrantPlotSlideBody,
  QuoteSlideBody,
  RoadmapSlideBody,
  TitleSlideCanvas,
  VennSlideBody,
  slideThemePalettes,
  type SlideThemePalette,
} from "./presentation/SlideLayouts";

// Props for the stage presentation screen; keys are ordered alphabetically.
export interface PresentationScreenProps {
  // Currently active speech-synced laser target cue; omit or pass null when no target is active.
  activePointerCue?: SlidePointerCue | null;
  // When true, flashes a brief accidental terminal leak over the corporate slide on mistakes.
  isGlitching?: boolean;
  // Disables the slide-only laser cursor and target interaction when a run is not actively playing.
  isLaserDisabled?: boolean;
  // Most recent completed or missed cue notice forwarded so the overlay can flash a short pop badge.
  lastPointerResolution?: CueResolutionNotice | null;
  // Reports live laser-over-target hover changes so the host can manage hold/release transitions.
  onLaserHoverChange?: (isHovering: boolean) => void;
  // Reports the active violation mode ("hold" or "release") or null so suspicion climbs and triggers matching crowd remarks.
  onPointerViolationChange?: (violationMode: PointerCueMode | null) => void;
  // Active phase for activePointerCue: hold during the highlighted speech area, then stop hovering afterward.
  pointerCueMode?: PointerCueMode;
  // Normalized 0-to-1 progress through the active cue's speech window while in "hold" mode.
  pointerCueWindowProgress?: number;
  // Zero-based index selecting which slide to render from the active deck.
  slideIndex?: number;
  // Optional deck override allowing randomized or custom slide decks later with zero refactor.
  slides?: PresentationSlide[];
}

// Formats a zero-based slide number and deck size into a two-digit Turkish counter (e.g. "Slayt 04 / 50").
function formatSlideCounter(slideIndex: number, totalSlides: number) {
  const currentNumber = String(slideIndex + 1).padStart(2, "0");
  const totalNumber = String(totalSlides).padStart(2, "0");
  return `Slayt ${currentNumber} / ${totalNumber}`;
}

// Picks a distinct lucide-react header badge icon per slide layout so consecutive slides feel visually varied.
function renderLayoutHeaderIcon(
  layout: Exclude<PresentationSlide, TitleSlide>["layout"],
) {
  switch (layout) {
    case "barChart":
      return <BarChart3 className="h-4 w-4" />;
    case "bigStat":
      return <TrendingUp className="h-4 w-4" />;
    case "comparison":
      return <Columns2 className="h-4 w-4" />;
    case "dataTable":
      return <Table2 className="h-4 w-4" />;
    case "donutChart":
      return <PieChart className="h-4 w-4" />;
    case "flywheel":
      return <Grid2x2 className="h-4 w-4" />;
    case "funnel":
      return <Filter className="h-4 w-4" />;
    case "kpiGrid":
      return <Sparkles className="h-4 w-4" />;
    case "orgChart":
      return <GitBranch className="h-4 w-4" />;
    case "quadrantPlot":
      return <Crosshair className="h-4 w-4" />;
    case "quote":
      return <Quote className="h-4 w-4" />;
    case "roadmap":
      return <Route className="h-4 w-4" />;
    case "venn":
      return <Layers className="h-4 w-4" />;
  }
}

// Dispatches non-title slides to their matching dense template renderer based on the layout discriminant.
function renderContentSlideBody(
  slide: Exclude<PresentationSlide, TitleSlide>,
  palette: SlideThemePalette,
) {
  switch (slide.layout) {
    case "barChart":
      return <BarChartSlideBody palette={palette} slide={slide} />;
    case "bigStat":
      return <BigStatSlideBody palette={palette} slide={slide} />;
    case "comparison":
      return <ComparisonSlideBody palette={palette} slide={slide} />;
    case "dataTable":
      return <DataTableSlideBody palette={palette} slide={slide} />;
    case "donutChart":
      return <DonutChartSlideBody palette={palette} slide={slide} />;
    case "flywheel":
      return <FlywheelSlideBody palette={palette} slide={slide} />;
    case "funnel":
      return <FunnelSlideBody palette={palette} slide={slide} />;
    case "kpiGrid":
      return <KpiGridSlideBody palette={palette} slide={slide} />;
    case "orgChart":
      return <OrgChartSlideBody palette={palette} slide={slide} />;
    case "quadrantPlot":
      return <QuadrantPlotSlideBody palette={palette} slide={slide} />;
    case "quote":
      return <QuoteSlideBody palette={palette} slide={slide} />;
    case "roadmap":
      return <RoadmapSlideBody palette={palette} slide={slide} />;
    case "venn":
      return <VennSlideBody palette={palette} slide={slide} />;
  }
}

// Main corporate presentation screen component meant to mount inside Stage's ProjectionCurtain slot.
export function PresentationScreen({
  activePointerCue = null,
  isGlitching = false,
  isLaserDisabled = false,
  lastPointerResolution = null,
  onLaserHoverChange = () => {},
  onPointerViolationChange = () => {},
  pointerCueMode = "hold",
  pointerCueWindowProgress = 0,
  slideIndex = 0,
  slides = presentationSlides,
}: PresentationScreenProps) {
  // Direct lookup of the active slide and its department theme palette.
  const currentSlide = slides[slideIndex];
  const palette = slideThemePalettes[currentSlide.theme];
  const slideCounter = formatSlideCounter(slideIndex, slides.length);

  return (
    // Relative full-bleed canvas matching ProjectionCurtain's screen dimensions.
    <div
      className="relative h-full w-full overflow-hidden text-[#1b1726] select-none"
      style={{ backgroundColor: palette.surface }}
    >
      {/* AnimatePresence mode="wait" snaps the outgoing slide cleanly before flipping in the next. */}
      <AnimatePresence mode="wait">
        <motion.div
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className="h-full w-full"
          // Tags the active slide DOM subtree so SlideLaserOverlay only queries targets on the incoming slide during transitions.
          data-slide-index={slideIndex}
          exit={{ opacity: 0, scale: 0.985, y: -6 }}
          initial={{ opacity: 0, scale: 0.985, y: 8 }}
          key={slideIndex}
          transition={{ duration: 0.16, ease: "easeOut" }}
        >
          {currentSlide.layout === "title" ? (
            <TitleSlideCanvas
              palette={palette}
              slide={currentSlide}
              slideCounter={slideCounter}
            />
          ) : (
            <div className="flex h-full w-full flex-col justify-between p-3 sm:p-4">
              {/* Shared boardroom header styled with the slide's department accent and layout-specific icon. */}
              <header className="flex items-center justify-between gap-2 border-b-2 border-[#1b1726]/20 pb-2">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border-2 border-[#1b1726] text-[#faf7ef] shadow-[2px_2px_0_#1b1726]"
                    style={{ backgroundColor: palette.accent }}
                  >
                    {renderLayoutHeaderIcon(currentSlide.layout)}
                  </span>
                  <div className="min-w-0">
                    <p
                      className="truncate text-[10px] font-black tracking-[0.18em] uppercase"
                      style={{ color: palette.accentText }}
                    >
                      {currentSlide.kicker}
                    </p>
                    <h2 className="truncate text-sm font-black tracking-tight sm:text-base lg:text-lg">
                      {currentSlide.title}
                    </h2>
                  </div>
                </div>
                <span
                  className="shrink-0 rounded border-2 border-[#1b1726] px-2.5 py-0.5 text-[10px] font-black tracking-wider uppercase shadow-[2px_2px_0_#1b1726] sm:text-xs"
                  style={{ backgroundColor: palette.highlight }}
                >
                  {slideCounter}
                </span>
              </header>

              {/* Main layout-specific body expanding to fill the middle band cleanly. */}
              <div className="my-2.5 flex min-h-0 flex-1 flex-col">
                {renderContentSlideBody(currentSlide, palette)}
              </div>

              {/* Dense McKinsey-style executive "So What" takeaway bar tagged so cues quoting the punchline highlight the footer. */}
              <footer
                className="flex items-center justify-between gap-3 rounded-md border-2 border-[#1b1726] bg-white px-2.5 py-1.5 shadow-[2px_2px_0_#1b1726]"
                data-pointer-target="bottom-line"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className="shrink-0 rounded border border-[#1b1726] px-1.5 py-0.5 text-[9px] font-black tracking-wider text-[#faf7ef] uppercase"
                    style={{ backgroundColor: palette.accent }}
                  >
                    Özetle
                  </span>
                  <p className="truncate text-[11px] font-extrabold text-[#1b1726] lg:text-xs">
                    {currentSlide.bottomLine}
                  </p>
                </div>
                <span className="hidden shrink-0 text-[9px] font-black tracking-widest text-[#6b647d] uppercase sm:inline">
                  Apex Trust // Gizli
                </span>
              </footer>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Slide-scoped red laser pointer cursor and DOM-anchored hold-then-release target highlight layer. */}
      <SlideLaserOverlay
        activeCue={activePointerCue}
        cueMode={pointerCueMode}
        cueWindowProgress={pointerCueWindowProgress}
        isDisabled={isLaserDisabled}
        lastResolution={lastPointerResolution}
        onHoverChange={onLaserHoverChange}
        onViolationChange={onPointerViolationChange}
        slideIndex={slideIndex}
      />

      {/* Optional accidental hack-leak glitch overlay ready to trigger on failed hack steps or stalls. */}
      {isGlitching && (
        <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center bg-[#1b1726]/85 p-4 backdrop-blur-[1px]">
          <div className="flex items-center gap-2 rounded-lg border-2 border-[#f43f5e] bg-[#0f172a] px-4 py-2.5 font-mono text-xs font-black tracking-wider text-[#fda4af] uppercase shadow-[4px_4px_0_#f43f5e] sm:text-sm">
            <AlertTriangle className="h-4 w-4 shrink-0 text-[#f43f5e]" />
            <span>ERR_403_VAULT_SOCKET // SPEAKER_FEED_LEAK</span>
          </div>
        </div>
      )}
    </div>
  );
}
