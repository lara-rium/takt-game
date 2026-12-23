// Import icons from lucide-react in alphabetical order for varied corporate slide visual accents.
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Quote,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Users,
  XCircle,
} from "lucide-react";
// Import Fragment so horizontal roadmap cards and arrow connectors pair without extra DOM boxes.
import { Fragment } from "react";
// Import typed layout variants and theme tokens from src/data/slides.ts in alphabetical order.
import type {
  BarChartSlide,
  BigStatSlide,
  ComparisonSlide,
  DataTableSlide,
  DonutChartSlide,
  FlywheelSlide,
  FunnelSlide,
  KpiGridSlide,
  OrgChartSlide,
  QuadrantPlotSlide,
  QuoteSlide,
  RoadmapSlide,
  SlideTheme,
  TableStatus,
  TitleSlide,
  VennSlide,
} from "../../data/slides";

// Complete visual token bundle for one corporate department theme; keys are ordered alphabetically.
export interface SlideThemePalette {
  accent: string;
  accentSoft: string;
  accentText: string;
  chartColors: string[];
  highlight: string;
  surface: string;
}

// Five distinct corporate palettes so consecutive sections feel stitched together by rival departments.
export const slideThemePalettes: Record<SlideTheme, SlideThemePalette> = {
  burgundy: {
    accent: "#6b1d34",
    accentSoft: "#fbebf0",
    accentText: "#5a1428",
    chartColors: ["#6b1d34", "#b83359", "#f4d35e", "#475569"],
    highlight: "#fde047",
    surface: "#fcf6f8",
  },
  charcoal: {
    accent: "#27272a",
    accentSoft: "#efeff2",
    accentText: "#18181b",
    chartColors: ["#27272a", "#0d9488", "#f59e0b", "#e11d48"],
    highlight: "#fbbf24",
    surface: "#f4f4f6",
  },
  forest: {
    accent: "#1c4532",
    accentSoft: "#eaf5ee",
    accentText: "#153627",
    chartColors: ["#1c4532", "#2f855a", "#eab308", "#475569"],
    highlight: "#d9f99d",
    surface: "#f5faf6",
  },
  navy: {
    accent: "#1e3a5f",
    accentSoft: "#eaf1fb",
    accentText: "#172d4a",
    chartColors: ["#1e3a5f", "#2563eb", "#f59e0b", "#0f766e"],
    highlight: "#fcd34d",
    surface: "#f6f8fc",
  },
  teal: {
    accent: "#1f4d57",
    accentSoft: "#edf6f6",
    accentText: "#173c44",
    chartColors: ["#1f4d57", "#2a7f8a", "#f4d35e", "#7c3aed"],
    highlight: "#f4d35e",
    surface: "#faf7ef",
  },
};

// RAG badge background and text color pairs for corporate spreadsheet tracker tables.
const tableStatusClasses: Record<TableStatus, string> = {
  atRisk: "bg-[#fef3c7] text-[#92400e]",
  blocked: "bg-[#ffe4e6] text-[#9f1239]",
  onTrack: "bg-[#dcfce7] text-[#166534]",
  vibing: "bg-[#ede9fe] text-[#5b21b6]",
};

// Circle geometry shared across all SVG donut charts so stroke-dasharray math stays exact.
const donutRadius = 38;
const donutCircumference = 2 * Math.PI * donutRadius;

// Renders a dense gridlined barChart slide with bar value labels, dashed target line, and metric callouts.
export function BarChartSlideBody({
  palette,
  slide,
}: {
  palette: SlideThemePalette;
  slide: BarChartSlide;
}) {
  return (
    <div className="grid min-h-0 flex-1 grid-cols-12 gap-3">
      {/* Left 8-column chart panel tagged so cues referring to the overall bar trend can anchor to the full graph. */}
      <div
        className="col-span-8 flex min-h-0 flex-col justify-between rounded-lg border-2 border-[#1b1726] bg-white p-3 shadow-[3px_3px_0_#1b1726]"
        data-pointer-target="chart-panel"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[11px] font-extrabold tracking-wider text-[#524c63] uppercase lg:text-xs">
            {slide.chartLabel}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 rounded border-2 border-[#1b1726] bg-[#dcfce7] px-2 py-0.5 text-[10px] font-black text-[#166534] lg:text-xs">
            <TrendingUp className="h-3.5 w-3.5" />
            {slide.badge}
          </span>
        </div>

        {/* Relative plot container stacking subtle reference lines, dashed target bar, and ascending columns. */}
        <div className="relative mt-2 flex min-h-0 flex-1 items-end gap-2 border-b-2 border-[#1b1726] px-1 pt-5 pb-1">
          {/* Faint background horizontal guide lines making the fabricated bars look scientifically rigorous. */}
          {[25, 50, 75].map((guidePercent) => (
            <div
              className="pointer-events-none absolute inset-x-0 border-t border-dashed border-[#1b1726]/15"
              key={guidePercent}
              style={{ bottom: `${guidePercent}%` }}
            />
          ))}

          {/* Dashed benchmark target line with a floating tag anchored on the left edge. */}
          <div
            className="pointer-events-none absolute inset-x-0 z-10 border-t-2 border-dashed border-[#e11d48]"
            style={{ bottom: `${slide.targetPercent}%` }}
          >
            <span className="absolute -top-4 left-0 rounded border border-[#1b1726] bg-[#ffe4e6] px-1.5 py-0.5 text-[9px] font-black text-[#9f1239] uppercase">
              {slide.targetLabel}
            </span>
          </div>

          {/* Individual bar columns tagged by index so cues citing a specific period or bar can highlight it directly. */}
          {slide.bars.map((barEntry, barIndex) => (
            <div
              className="relative z-10 flex h-full min-w-0 flex-1 flex-col items-center justify-end"
              data-pointer-target={`bar-${barIndex}`}
              key={barEntry.label}
            >
              <div className="flex w-full flex-1 flex-col items-center justify-end">
                <span className="mb-0.5 text-[10px] font-black text-[#1b1726] lg:text-xs">
                  {barEntry.valueLabel}
                </span>
                <div
                  className="w-full rounded-t border-2 border-[#1b1726]"
                  style={{
                    backgroundColor:
                      barIndex === slide.bars.length - 1
                        ? palette.highlight
                        : palette.chartColors[barIndex % 2],
                    height: `${barEntry.percentage}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* X-axis tick labels aligned cleanly below the solid baseline. */}
        <div className="mt-1 flex gap-2 px-1">
          {slide.bars.map((barEntry) => (
            <span
              className="flex-1 truncate text-center text-[10px] font-extrabold text-[#524c63] uppercase lg:text-xs"
              key={barEntry.label}
            >
              {barEntry.label}
            </span>
          ))}
        </div>
      </div>

      {/* Right 4-column insight stack giving each callout its own oversized stat chip. */}
      <div className="col-span-4 flex min-h-0 flex-col gap-2.5">
        {slide.callouts.map((calloutItem, calloutIndex) => (
          <div
            className="flex flex-1 flex-col justify-between rounded-lg border-2 border-[#1b1726] p-3 shadow-[3px_3px_0_#1b1726]"
            data-pointer-target={`callout-${calloutIndex}`}
            key={calloutItem.heading}
            style={{
              backgroundColor:
                calloutIndex === 0 ? palette.accentSoft : "#fef6d8",
            }}
          >
            <div className="flex items-center justify-between gap-1.5">
              <span
                className="text-[10px] font-black tracking-wider uppercase"
                style={{ color: palette.accentText }}
              >
                {calloutItem.heading}
              </span>
              <span className="rounded border border-[#1b1726] bg-white px-1.5 py-0.5 text-[10px] font-black text-[#1b1726]">
                {calloutItem.metric}
              </span>
            </div>
            <p className="mt-1 text-xs font-bold leading-snug text-[#1b1726] lg:text-sm">
              {calloutItem.body}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

// Renders a dramatic dark-panel hero stat paired with horizontal breakdown progress bars.
export function BigStatSlideBody({
  palette,
  slide,
}: {
  palette: SlideThemePalette;
  slide: BigStatSlide;
}) {
  return (
    <div className="grid min-h-0 flex-1 grid-cols-12 gap-3">
      {/* Left 5-column dark accent card tagged so cues quoting the headline stat lock onto the hero card. */}
      <div
        className="col-span-5 flex min-h-0 flex-col justify-between rounded-lg border-2 border-[#1b1726] p-4 text-[#faf7ef] shadow-[4px_4px_0_#1b1726]"
        data-pointer-target="hero-stat"
        style={{ backgroundColor: palette.accent }}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-black tracking-[0.16em] uppercase opacity-90 lg:text-xs">
            {slide.heroLabel}
          </span>
          <span
            className="rounded border-2 border-[#1b1726] px-2 py-0.5 text-[10px] font-black text-[#1b1726] uppercase"
            style={{ backgroundColor: palette.highlight }}
          >
            {slide.heroDelta}
          </span>
        </div>

        <p className="my-1 text-4xl font-black tracking-tight lg:text-5xl">
          {slide.heroValue}
        </p>

        <p className="border-t border-white/25 pt-2 text-xs font-bold leading-snug text-white/90 lg:text-sm">
          {slide.heroCaption}
        </p>
      </div>

      {/* Right 7-column breakdown card tagged both as a panel and per row for fine-grained laser cues. */}
      <div
        className="col-span-7 flex min-h-0 flex-col justify-between rounded-lg border-2 border-[#1b1726] bg-white p-3.5 shadow-[3px_3px_0_#1b1726]"
        data-pointer-target="breakdown-panel"
      >
        <div className="flex items-center justify-between border-b-2 border-[#1b1726]/15 pb-1.5">
          <span className="text-[11px] font-black tracking-wider text-[#524c63] uppercase">
            Bileşen Dağılımı
          </span>
          <span className="text-[10px] font-extrabold text-[#6b647d] uppercase">
            Ağırlıklı Pay
          </span>
        </div>

        <div className="mt-2 flex flex-1 flex-col justify-around gap-2">
          {slide.breakdown.map((breakdownRow, rowIndex) => (
            <div
              className="flex flex-col gap-1 rounded-md p-0.5"
              data-pointer-target={`breakdown-${rowIndex}`}
              key={breakdownRow.label}
            >
              <div className="flex items-center justify-between gap-2 text-xs font-extrabold lg:text-sm">
                <span className="truncate">{breakdownRow.label}</span>
                <span className="shrink-0 font-black">{breakdownRow.value}</span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full border-2 border-[#1b1726] bg-[#f1eff5]">
                <div
                  className="h-full border-r-2 border-[#1b1726]"
                  style={{
                    backgroundColor:
                      palette.chartColors[rowIndex % palette.chartColors.length],
                    width: `${breakdownRow.percentage}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Renders a dense two-column contrast table with 4 rows per side and verdict footers.
export function ComparisonSlideBody({
  palette,
  slide,
}: {
  palette: SlideThemePalette;
  slide: ComparisonSlide;
}) {
  return (
    <div className="grid min-h-0 flex-1 grid-cols-2 gap-3">
      {/* Left blush-tinted column and each bullet tagged so cues can target either the full column or one specific claim. */}
      <div
        className="flex min-h-0 flex-col justify-between rounded-lg border-2 border-[#1b1726] bg-[#fcecef] p-3 shadow-[3px_3px_0_#1b1726]"
        data-pointer-target="left-column"
      >
        <div className="flex items-center gap-2 border-b-2 border-[#1b1726]/20 pb-1.5">
          <XCircle className="h-4 w-4 shrink-0 text-[#9f1239]" />
          <h3 className="truncate text-xs font-black tracking-wide text-[#881337] uppercase lg:text-sm">
            {slide.leftColumn.heading}
          </h3>
        </div>
        <ul className="my-2 flex flex-1 flex-col justify-between gap-1.5">
          {slide.leftColumn.points.map((bulletPoint, pointIndex) => (
            <li
              className="flex flex-1 items-center rounded border-2 border-[#1b1726]/20 bg-white px-2.5 py-1 text-xs font-bold leading-tight lg:text-sm"
              data-pointer-target={`left-point-${pointIndex}`}
              key={bulletPoint}
            >
              {bulletPoint}
            </li>
          ))}
        </ul>
        <p className="rounded border border-[#1b1726] bg-[#ffe4e6] px-2 py-0.5 text-center text-[10px] font-black text-[#9f1239] uppercase">
          {slide.leftColumn.footer}
        </p>
      </div>

      {/* Right theme-tinted column and bullets tagged so future-state talking points highlight the matching right-side area. */}
      <div
        className="flex min-h-0 flex-col justify-between rounded-lg border-2 border-[#1b1726] p-3 shadow-[3px_3px_0_#1b1726]"
        data-pointer-target="right-column"
        style={{ backgroundColor: palette.accentSoft }}
      >
        <div className="flex items-center gap-2 border-b-2 border-[#1b1726]/20 pb-1.5">
          <CheckCircle2
            className="h-4 w-4 shrink-0"
            style={{ color: palette.accent }}
          />
          <h3
            className="truncate text-xs font-black tracking-wide uppercase lg:text-sm"
            style={{ color: palette.accentText }}
          >
            {slide.rightColumn.heading}
          </h3>
        </div>
        <ul className="my-2 flex flex-1 flex-col justify-between gap-1.5">
          {slide.rightColumn.points.map((bulletPoint, pointIndex) => (
            <li
              className="flex flex-1 items-center rounded border-2 border-[#1b1726]/20 bg-white px-2.5 py-1 text-xs font-bold leading-tight lg:text-sm"
              data-pointer-target={`right-point-${pointIndex}`}
              key={bulletPoint}
            >
              {bulletPoint}
            </li>
          ))}
        </ul>
        <p
          className="rounded border border-[#1b1726] px-2 py-0.5 text-center text-[10px] font-black text-[#faf7ef] uppercase"
          style={{ backgroundColor: palette.accent }}
        >
          {slide.rightColumn.footer}
        </p>
      </div>
    </div>
  );
}

// Renders a dense corporate spreadsheet tracker with alternating row stripes and RAG pills.
export function DataTableSlideBody({
  palette,
  slide,
}: {
  palette: SlideThemePalette;
  slide: DataTableSlide;
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border-2 border-[#1b1726] bg-white shadow-[3px_3px_0_#1b1726]">
      {/* Dark themed header row mirroring rigid executive governance spreadsheets. */}
      <div
        className="grid grid-cols-12 items-center gap-2 border-b-2 border-[#1b1726] px-3 py-2 text-[10px] font-black tracking-wider text-[#faf7ef] uppercase lg:text-xs"
        style={{ backgroundColor: palette.accent }}
      >
        <span className="col-span-4 truncate">{slide.columns[0]}</span>
        <span className="col-span-2 truncate">{slide.columns[1]}</span>
        <span className="col-span-2 truncate">{slide.columns[2]}</span>
        <span className="col-span-2 truncate">{slide.columns[3]}</span>
        <span className="col-span-2 text-right">Durum</span>
      </div>

      {/* Evenly distributed body rows filling the full table height without empty bottom slack. */}
      <div className="flex min-h-0 flex-1 flex-col divide-y-2 divide-[#1b1726]/15">
        {slide.rows.map((tableRow, rowIndex) => (
          <div
            className="grid flex-1 grid-cols-12 items-center gap-2 px-3 text-xs font-bold lg:text-sm"
            data-pointer-target={`row-${rowIndex}`}
            key={tableRow.cells[0]}
            style={{
              backgroundColor:
                rowIndex % 2 === 1 ? palette.accentSoft : "#ffffff",
            }}
          >
            <span className="col-span-4 truncate font-black text-[#1b1726]">
              {tableRow.cells[0]}
            </span>
            <span className="col-span-2 truncate text-[#433c57]">
              {tableRow.cells[1]}
            </span>
            <span className="col-span-2 truncate font-extrabold text-[#1b1726]">
              {tableRow.cells[2]}
            </span>
            <span className="col-span-2 truncate text-[#433c57]">
              {tableRow.cells[3]}
            </span>
            <div className="col-span-2 flex justify-end">
              <span
                className={`rounded border border-[#1b1726] px-2 py-0.5 text-[10px] font-black uppercase ${tableStatusClasses[tableRow.status]}`}
              >
                {tableRow.statusLabel}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Renders an SVG segmented donut chart with a center metric readout and color-coded legend cards.
export function DonutChartSlideBody({
  palette,
  slide,
}: {
  palette: SlideThemePalette;
  slide: DonutChartSlide;
}) {
  // Precompute cumulative dash offsets so every segment arc starts cleanly where the prior slice ends.
  let cumulativePercentage = 0;
  const computedSegments = slide.segments.map((segmentItem, segmentIndex) => {
    const startOffset = (cumulativePercentage / 100) * donutCircumference;
    const segmentLength = (segmentItem.percentage / 100) * donutCircumference;
    cumulativePercentage += segmentItem.percentage;
    return {
      color: palette.chartColors[segmentIndex % palette.chartColors.length],
      segmentItem,
      segmentLength,
      startOffset,
    };
  });

  return (
    <div className="grid min-h-0 flex-1 grid-cols-12 gap-3">
      {/* Left 5-column SVG donut ring tagged so cues quoting the center headline metric target the chart card. */}
      <div
        className="col-span-5 flex min-h-0 flex-col items-center justify-center rounded-lg border-2 border-[#1b1726] bg-white p-2 shadow-[3px_3px_0_#1b1726]"
        data-pointer-target="donut-chart"
      >
        <svg className="h-full max-h-56 w-full" viewBox="0 0 110 110">
          {/* Outer ink border framing the donut ring in classic Paper Mario style. */}
          <circle
            cx="55"
            cy="55"
            fill="none"
            r={donutRadius + 11}
            stroke="#1b1726"
            strokeWidth="2.5"
          />
          {computedSegments.map((entry) => (
            <circle
              cx="55"
              cy="55"
              fill="none"
              key={entry.segmentItem.label}
              r={donutRadius}
              stroke={entry.color}
              strokeDasharray={`${entry.segmentLength} ${donutCircumference - entry.segmentLength}`}
              strokeDashoffset={-entry.startOffset}
              strokeWidth="20"
              transform="rotate(-90 55 55)"
            />
          ))}
          {/* Inner cream cutout creating the donut hole with a bold ink outline. */}
          <circle
            cx="55"
            cy="55"
            fill="#faf7ef"
            r={donutRadius - 10}
            stroke="#1b1726"
            strokeWidth="2.5"
          />
          <text
            fill="#1b1726"
            fontSize="14"
            fontWeight="900"
            textAnchor="middle"
            x="55"
            y="54"
          >
            {slide.centerValue}
          </text>
          <text
            fill="#524c63"
            fontSize="6.5"
            fontWeight="800"
            textAnchor="middle"
            x="55"
            y="64"
          >
            {/* Locale-aware uppercase keeps Turkish dotted İ intact inside SVG text. */}
            {slide.centerLabel.toLocaleUpperCase("tr-TR")}
          </text>
        </svg>
      </div>

      {/* Right 7-column legend stack paired with an executive callout strip at the bottom. */}
      <div className="col-span-7 flex min-h-0 flex-col justify-between gap-2">
        <div className="flex flex-1 flex-col justify-between gap-1.5">
          {computedSegments.map((entry, segmentIndex) => (
            <div
              className="flex flex-1 items-center justify-between gap-2 rounded-lg border-2 border-[#1b1726] bg-white px-3 py-1.5 shadow-[2px_2px_0_#1b1726]"
              data-pointer-target={`segment-${segmentIndex}`}
              key={entry.segmentItem.label}
            >
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className="h-3.5 w-3.5 shrink-0 rounded-sm border-2 border-[#1b1726]"
                  style={{ backgroundColor: entry.color }}
                />
                <div className="min-w-0">
                  <p className="truncate text-xs font-black text-[#1b1726] lg:text-sm">
                    {entry.segmentItem.label}
                  </p>
                  <p className="truncate text-[10px] font-bold text-[#5a536e]">
                    {entry.segmentItem.detail}
                  </p>
                </div>
              </div>
              <span className="shrink-0 rounded border border-[#1b1726] bg-[#faf7ef] px-2 py-0.5 text-xs font-black lg:text-sm">
                {entry.segmentItem.percentage}%
              </span>
            </div>
          ))}
        </div>

        {/* Highlighted note box tagged so cues delivering the bottom-right punchline highlight it directly. */}
        <div
          className="rounded-lg border-2 border-[#1b1726] px-3 py-2 shadow-[2px_2px_0_#1b1726]"
          data-pointer-target="donut-note"
          style={{ backgroundColor: palette.accentSoft }}
        >
          <span
            className="text-[10px] font-black tracking-wider uppercase"
            style={{ color: palette.accentText }}
          >
            {slide.noteHeading}:{" "}
          </span>
          <span className="text-xs font-bold text-[#1b1726]">
            {slide.noteBody}
          </span>
        </div>
      </div>
    </div>
  );
}

// Renders a dense 2x2 strategic matrix with owner chips and an overlapping center hub badge.
export function FlywheelSlideBody({
  palette,
  slide,
}: {
  palette: SlideThemePalette;
  slide: FlywheelSlide;
}) {
  const quadrantBackgrounds = [
    palette.accentSoft,
    "#fef6d8",
    "#ffffff",
    "#f4effc",
  ];

  return (
    <div className="relative grid min-h-0 flex-1 grid-cols-2 grid-rows-2 gap-3">
      {slide.quadrants.map((quadrantItem, quadrantIndex) => (
        <div
          className="flex min-h-0 flex-col justify-between rounded-lg border-2 border-[#1b1726] p-3 shadow-[3px_3px_0_#1b1726]"
          data-pointer-target={`quadrant-${quadrantIndex}`}
          key={quadrantItem.heading}
          style={{ backgroundColor: quadrantBackgrounds[quadrantIndex] }}
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className="rounded border border-[#1b1726] px-2 py-0.5 text-[10px] font-black tracking-wider text-[#faf7ef] uppercase"
              style={{ backgroundColor: palette.accent }}
            >
              {quadrantItem.tag}
            </span>
            <h3 className="truncate text-sm font-black tracking-tight lg:text-base">
              {quadrantItem.heading}
            </h3>
          </div>
          <p className="my-1 text-xs font-bold leading-snug text-[#342e47] lg:text-sm">
            {quadrantItem.description}
          </p>
          <div className="flex items-center justify-between border-t border-[#1b1726]/15 pt-1 text-[10px] font-extrabold text-[#5a536e] uppercase">
            <span>Sorumlu</span>
            <span className="rounded bg-white px-1.5 py-0.5 font-black text-[#1b1726]">
              {quadrantItem.owner}
            </span>
          </div>
        </div>
      ))}

      {/* Center hub medallion pinning the four quadrants together like a classic consultant flywheel. */}
      <div className="pointer-events-none absolute top-1/2 left-1/2 z-10 -translate-x-1/2 -translate-y-1/2">
        <span
          className="inline-flex items-center gap-1 rounded-full border-2 border-[#1b1726] px-3 py-1 text-[10px] font-black tracking-wider text-[#1b1726] uppercase shadow-[2px_2px_0_#1b1726]"
          style={{ backgroundColor: palette.highlight }}
        >
          <Sparkles className="h-3 w-3" />
          {slide.centerLabel}
        </span>
      </div>
    </div>
  );
}

// Renders a tapering conversion funnel paired with right-hand drop-off explanations.
export function FunnelSlideBody({
  palette,
  slide,
}: {
  palette: SlideThemePalette;
  slide: FunnelSlide;
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col justify-between gap-2 rounded-lg border-2 border-[#1b1726] bg-white p-3.5 shadow-[3px_3px_0_#1b1726]">
      {slide.stages.map((funnelStage, stageIndex) => (
        <div
          className="grid flex-1 grid-cols-12 items-center gap-3"
          data-pointer-target={`stage-${stageIndex}`}
          key={funnelStage.label}
        >
          {/* Centered tapering bar visualizing catastrophic corporate drop-off. */}
          <div className="col-span-7 flex h-full items-center justify-center">
            <div
              className="flex h-full max-h-12 items-center justify-between rounded-md border-2 border-[#1b1726] px-3 shadow-[2px_2px_0_#1b1726]"
              style={{
                backgroundColor:
                  stageIndex === slide.stages.length - 1
                    ? palette.highlight
                    : palette.chartColors[stageIndex % 2],
                color:
                  stageIndex === slide.stages.length - 1
                    ? "#1b1726"
                    : "#faf7ef",
                width: `${funnelStage.widthPercent}%`,
              }}
            >
              <span className="truncate text-xs font-black uppercase lg:text-sm">
                {funnelStage.label}
              </span>
              <span className="shrink-0 text-sm font-black lg:text-base">
                {funnelStage.count}
              </span>
            </div>
          </div>

          {/* Right-hand callout pill explaining why volume vanished at this stage. */}
          <div
            className="col-span-5 flex h-full max-h-12 items-center rounded-md border-2 border-[#1b1726]/25 px-2.5 text-xs font-bold leading-tight text-[#2e2840]"
            style={{ backgroundColor: palette.accentSoft }}
          >
            {funnelStage.annotation}
          </div>
        </div>
      ))}
    </div>
  );
}

// Renders a dense 6-card (3x2) executive scorecard packed with delta pills and fine print.
export function KpiGridSlideBody({
  palette,
  slide,
}: {
  palette: SlideThemePalette;
  slide: KpiGridSlide;
}) {
  return (
    <div className="grid min-h-0 flex-1 grid-cols-3 grid-rows-2 gap-2.5">
      {slide.metrics.map((metricItem, metricIndex) => (
        <div
          className="flex min-h-0 flex-col justify-between rounded-lg border-2 border-[#1b1726] p-2.5 shadow-[3px_3px_0_#1b1726]"
          data-pointer-target={`kpi-${metricIndex}`}
          key={metricItem.label}
          style={{
            backgroundColor:
              metricIndex % 2 === 0 ? "#ffffff" : palette.accentSoft,
          }}
        >
          <div className="flex items-center justify-between gap-1">
            <span
              className="truncate text-[10px] font-black tracking-wider uppercase"
              style={{ color: palette.accentText }}
            >
              {metricItem.label}
            </span>
            <span
              className={`inline-flex shrink-0 items-center gap-0.5 rounded border border-[#1b1726] px-1.5 py-0.5 text-[9px] font-black ${
                metricItem.isPositive
                  ? "bg-[#dcfce7] text-[#166534]"
                  : "bg-[#ffe4e6] text-[#9f1239]"
              }`}
            >
              {metricItem.isPositive ? (
                <TrendingUp className="h-2.5 w-2.5" />
              ) : (
                <TrendingDown className="h-2.5 w-2.5" />
              )}
              {metricItem.delta}
            </span>
          </div>
          <p className="text-2xl font-black tracking-tight text-[#1b1726] lg:text-3xl">
            {metricItem.value}
          </p>
          <span className="truncate border-t border-[#1b1726]/15 pt-1 text-[10px] font-bold text-[#5a536e]">
            {metricItem.footnote}
          </span>
        </div>
      ))}
    </div>
  );
}

// Renders a bloated management orgChart tree connecting one top sponsor to subordinate pods.
export function OrgChartSlideBody({
  palette,
  slide,
}: {
  palette: SlideThemePalette;
  slide: OrgChartSlide;
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-between">
      {/* Top root executive node tagged so cues mentioning leadership sponsors anchor to the crown box. */}
      <div
        className="w-[56%] rounded-lg border-2 border-[#1b1726] p-2.5 text-center text-[#faf7ef] shadow-[4px_4px_0_#1b1726]"
        data-pointer-target="org-root"
        style={{ backgroundColor: palette.accent }}
      >
        <span
          className="inline-block rounded border border-[#1b1726] px-2 py-0.5 text-[9px] font-black tracking-wider text-[#1b1726] uppercase"
          style={{ backgroundColor: palette.highlight }}
        >
          {slide.root.role}
        </span>
        <h3 className="mt-1 text-sm font-black lg:text-base">
          {slide.root.title}
        </h3>
        <p className="text-[11px] font-bold text-white/85">{slide.root.note}</p>
      </div>

      {/* Crisp geometric tree connector bridging the top executive down to every child branch. */}
      <div className="flex w-[76%] flex-col items-center">
        <div className="h-3.5 w-0.5 bg-[#1b1726]" />
        <div className="h-0.5 w-full bg-[#1b1726]" />
        <div className="flex w-full justify-between">
          {slide.children.map((childNode) => (
            <div className="h-3.5 w-0.5 bg-[#1b1726]" key={childNode.title} />
          ))}
        </div>
      </div>

      {/* Bottom row of subordinate management boxes filling the full lower width. */}
      <div
        className="grid min-h-0 w-full flex-1 gap-2.5"
        style={{
          gridTemplateColumns: `repeat(${slide.children.length}, minmax(0, 1fr))`,
        }}
      >
        {slide.children.map((childNode, nodeIndex) => (
          <div
            className="flex flex-col justify-between rounded-lg border-2 border-[#1b1726] p-2.5 shadow-[3px_3px_0_#1b1726]"
            data-pointer-target={`org-child-${nodeIndex}`}
            key={childNode.title}
            style={{
              backgroundColor:
                nodeIndex === slide.children.length - 1
                  ? "#fef6d8"
                  : "#ffffff",
            }}
          >
            <div>
              <div className="flex items-center justify-between gap-1">
                <span
                  className="truncate text-[9px] font-black tracking-wider uppercase"
                  style={{ color: palette.accentText }}
                >
                  {childNode.role}
                </span>
                {childNode.headcount && (
                  <span className="inline-flex shrink-0 items-center gap-0.5 rounded border border-[#1b1726] bg-[#faf7ef] px-1.5 py-0.5 text-[9px] font-black">
                    <Users className="h-2.5 w-2.5" />
                    {childNode.headcount}
                  </span>
                )}
              </div>
              <h4 className="mt-1 text-xs font-black leading-tight lg:text-sm">
                {childNode.title}
              </h4>
            </div>
            <p className="mt-1.5 border-t border-[#1b1726]/15 pt-1 text-[11px] font-bold leading-snug text-[#4d4660]">
              {childNode.note}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

// Renders a Gartner Magic Quadrant–style 2x2 SVG scatter plot with us highlighted top-right.
export function QuadrantPlotSlideBody({
  palette,
  slide,
}: {
  palette: SlideThemePalette;
  slide: QuadrantPlotSlide;
}) {
  return (
    <div
      className="flex min-h-0 flex-1 flex-col rounded-lg border-2 border-[#1b1726] bg-white p-2.5 shadow-[3px_3px_0_#1b1726]"
      data-pointer-target="plot-area"
    >
      <svg
        className="min-h-0 w-full flex-1"
        preserveAspectRatio="xMidYMid meet"
        viewBox="0 0 560 240"
      >
        {/* Transparent SVG rects give the other three quadrants exact DOM bounding boxes for laser hit-testing. */}
        <rect
          data-pointer-target="quadrant-top-left"
          fill="transparent"
          height="98"
          width="245"
          x="50"
          y="14"
        />
        <rect
          data-pointer-target="quadrant-bottom-left"
          fill="transparent"
          height="98"
          width="245"
          x="50"
          y="112"
        />
        <rect
          data-pointer-target="quadrant-bottom-right"
          fill="transparent"
          height="98"
          width="245"
          x="295"
          y="112"
        />

        {/* Soft highlight tint in the top-right 'Leaders' quadrant where our company shamelessly sits. */}
        <rect
          data-pointer-target="quadrant-top-right"
          fill={palette.accentSoft}
          height="98"
          width="245"
          x="295"
          y="14"
        />

        {/* Outer plot border framing all four strategic quadrants cleanly. */}
        <rect
          fill="none"
          height="196"
          stroke="#1b1726"
          strokeWidth="2.5"
          width="490"
          x="50"
          y="14"
        />

        {/* Dashed center crosshairs dividing the four Magic Quadrant boxes. */}
        <line
          stroke="#1b1726"
          strokeDasharray="5 4"
          strokeOpacity="0.45"
          strokeWidth="1.8"
          x1="295"
          x2="295"
          y1="14"
          y2="210"
        />
        <line
          stroke="#1b1726"
          strokeDasharray="5 4"
          strokeOpacity="0.45"
          strokeWidth="1.8"
          x1="50"
          x2="540"
          y1="112"
          y2="112"
        />

        {/* Four corner quadrant labels naming each fabricated competitive tier; locale-aware uppercase preserves Turkish İ/I. */}
        <text fill="#6b647d" fontSize="9.5" fontWeight="900" x="58" y="29">
          {slide.quadrantLabels.topLeft.toLocaleUpperCase("tr-TR")}
        </text>
        <text
          fill={palette.accent}
          fontSize="9.5"
          fontWeight="900"
          textAnchor="end"
          x="532"
          y="29"
        >
          {slide.quadrantLabels.topRight.toLocaleUpperCase("tr-TR")}
        </text>
        <text fill="#6b647d" fontSize="9.5" fontWeight="900" x="58" y="202">
          {slide.quadrantLabels.bottomLeft.toLocaleUpperCase("tr-TR")}
        </text>
        <text
          fill="#6b647d"
          fontSize="9.5"
          fontWeight="900"
          textAnchor="end"
          x="532"
          y="202"
        >
          {slide.quadrantLabels.bottomRight.toLocaleUpperCase("tr-TR")}
        </text>

        {/* Plotted competitor dots plus our oversized gold star marker in the top-right corner. */}
        {slide.points.map((pointItem) => {
          const coordinateX = 50 + (pointItem.x / 100) * 490;
          const coordinateY = 14 + ((100 - pointItem.y) / 100) * 196;
          const labelAnchor = pointItem.x > 65 ? "end" : "start";
          const labelOffsetX = pointItem.x > 65 ? -12 : 11;

          return (
            <g key={pointItem.label}>
              {pointItem.isHighlight && (
                <circle
                  cx={coordinateX}
                  cy={coordinateY}
                  fill={palette.highlight}
                  opacity="0.45"
                  r="14"
                />
              )}
              <circle
                cx={coordinateX}
                cy={coordinateY}
                fill={pointItem.isHighlight ? palette.highlight : palette.accent}
                r={pointItem.isHighlight ? 8 : 5.5}
                stroke="#1b1726"
                strokeWidth="2.2"
              />
              <text
                fill={pointItem.isHighlight ? "#1b1726" : "#342e47"}
                fontSize={pointItem.isHighlight ? "11.5" : "10"}
                fontWeight="900"
                textAnchor={labelAnchor}
                x={coordinateX + labelOffsetX}
                y={coordinateY + 4}
              >
                {pointItem.label}
              </text>
            </g>
          );
        })}

        {/* Bottom X-axis and rotated left Y-axis labels completing the consultant chart feel. */}
        <text
          fill="#1b1726"
          fontSize="10.5"
          fontWeight="900"
          textAnchor="middle"
          x="295"
          y="231"
        >
          {slide.xAxisLabel}
        </text>
        <text
          fill="#1b1726"
          fontSize="10.5"
          fontWeight="900"
          textAnchor="middle"
          transform="rotate(-90 20 112)"
          x="20"
          y="112"
        >
          {slide.yAxisLabel}
        </text>
      </svg>
    </div>
  );
}

// Renders an editorial split quote slide combining a dark speaker dossier with an oversized quote panel.
export function QuoteSlideBody({
  palette,
  slide,
}: {
  palette: SlideThemePalette;
  slide: QuoteSlide;
}) {
  return (
    <div className="grid min-h-0 flex-1 grid-cols-12 gap-3">
      {/* Left 4-column dark sidebar tagged so cues introducing the speaker or offsite context target this dossier. */}
      <div
        className="col-span-4 flex min-h-0 flex-col justify-between rounded-lg border-2 border-[#1b1726] p-3.5 text-[#faf7ef] shadow-[3px_3px_0_#1b1726]"
        data-pointer-target="speaker-dossier"
        style={{ backgroundColor: palette.accent }}
      >
        <div>
          <span
            className="inline-block rounded border border-[#1b1726] px-2 py-0.5 text-[10px] font-black tracking-wider text-[#1b1726] uppercase"
            style={{ backgroundColor: palette.highlight }}
          >
            {slide.roleBadge}
          </span>
          <p className="mt-2 text-xs font-black leading-snug lg:text-sm">
            {slide.attribution}
          </p>
        </div>

        <ul className="mt-2 flex flex-col gap-1.5 border-t border-white/25 pt-2">
          {slide.contextPoints.map((contextLine) => (
            <li
              className="rounded bg-white/12 px-2 py-1 text-[11px] font-bold leading-snug text-white/95"
              key={contextLine}
            >
              &bull; {contextLine}
            </li>
          ))}
        </ul>
      </div>

      {/* Right 8-column quotation canvas tagged so cues echoing the pull quote highlight the quote card. */}
      <div
        className="col-span-8 flex min-h-0 flex-col justify-center rounded-lg border-2 border-[#1b1726] bg-white px-5 py-4 shadow-[4px_4px_0_#1b1726]"
        data-pointer-target="quote-canvas"
      >
        <span
          className="mb-3 flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#1b1726] text-[#1b1726] shadow-[2px_2px_0_#1b1726]"
          style={{ backgroundColor: palette.highlight }}
        >
          <Quote className="h-4 w-4" />
        </span>
        <blockquote className="text-base font-black leading-snug tracking-tight text-[#1b1726] lg:text-xl">
          &ldquo;{slide.quote}&rdquo;
        </blockquote>
        <div
          className="mt-4 h-1 w-20 rounded-full"
          style={{ backgroundColor: palette.accent }}
        />
      </div>
    </div>
  );
}

// Renders a dense 4-phase horizontal roadmap with dual deliverables and accountable owner chips.
export function RoadmapSlideBody({
  palette,
  slide,
}: {
  palette: SlideThemePalette;
  slide: RoadmapSlide;
}) {
  return (
    <div className="flex min-h-0 flex-1 items-stretch gap-1.5">
      {slide.steps.map((roadmapStep, stepIndex) => (
        <Fragment key={roadmapStep.phase}>
          <div
            className="flex min-w-0 flex-1 flex-col justify-between rounded-lg border-2 border-[#1b1726] bg-white p-2.5 shadow-[3px_3px_0_#1b1726]"
            data-pointer-target={`step-${stepIndex}`}
          >
            <div>
              <div className="flex items-center justify-between gap-1">
                <span
                  className="rounded border-2 border-[#1b1726] px-2 py-0.5 text-[10px] font-black uppercase"
                  style={{
                    backgroundColor:
                      stepIndex === slide.steps.length - 1
                        ? palette.highlight
                        : palette.accent,
                    color:
                      stepIndex === slide.steps.length - 1
                        ? "#1b1726"
                        : "#faf7ef",
                  }}
                >
                  {roadmapStep.phase}
                </span>
                <span className="truncate text-[9px] font-extrabold text-[#6b647d] uppercase">
                  {roadmapStep.owner}
                </span>
              </div>
              <h3 className="mt-2 text-xs font-black leading-tight lg:text-sm">
                {roadmapStep.heading}
              </h3>
            </div>

            <ul className="my-2 flex flex-1 flex-col justify-around gap-1.5">
              {roadmapStep.deliverables.map((deliverableText) => (
                <li
                  className="rounded border border-[#1b1726]/20 px-2 py-1.5 text-[11px] font-bold leading-snug text-[#342e47]"
                  key={deliverableText}
                  style={{ backgroundColor: palette.accentSoft }}
                >
                  {deliverableText}
                </li>
              ))}
            </ul>
          </div>

          {/* Forward connector arrow linking sequential roadmap phases; skipped after the last card. */}
          {stepIndex < slide.steps.length - 1 && (
            <div
              className="flex shrink-0 items-center"
              style={{ color: palette.accent }}
            >
              <ArrowRight className="h-4 w-4 stroke-[3]" />
            </div>
          )}
        </Fragment>
      ))}
    </div>
  );
}

// Renders full-bleed cover, section divider, and closing slides packed with agenda highlight chips.
export function TitleSlideCanvas({
  palette,
  slide,
  slideCounter,
}: {
  palette: SlideThemePalette;
  slide: TitleSlide;
  slideCounter: string;
}) {
  return (
    <div
      className="flex h-full w-full flex-col justify-between p-4 text-[#faf7ef] sm:p-5"
      style={{ backgroundColor: palette.accent }}
    >
      {/* Top corporate branding strip and high-contrast slide counter pill. */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className="flex h-7 w-7 items-center justify-center rounded border-2 border-[#1b1726] text-[#1b1726] shadow-[2px_2px_0_#1b1726]"
            style={{ backgroundColor: palette.highlight }}
          >
            <Building2 className="h-4 w-4" />
          </span>
          <span className="text-xs font-black tracking-[0.2em] uppercase">
            Apex Trust Global
          </span>
        </div>
        <span className="rounded border-2 border-[#1b1726] bg-[#faf7ef] px-2.5 py-0.5 text-[11px] font-black tracking-wider text-[#1b1726] uppercase">
          {slideCounter}
        </span>
      </div>

      {/* Main cream paper hero card anchored with highlight chips and a bold confidential stamp. */}
      <div className="my-2.5 flex min-h-0 flex-1 flex-col items-center justify-between rounded-xl border-[3px] border-[#1b1726] bg-[#faf7ef] px-5 py-4 text-center text-[#1b1726] shadow-[5px_5px_0_#1b1726]">
        <span
          className="rounded border border-[#1b1726] px-2.5 py-0.5 text-[10px] font-black tracking-[0.16em] uppercase"
          style={{
            backgroundColor: palette.accentSoft,
            color: palette.accentText,
          }}
        >
          {slide.kicker}
        </span>

        <div data-pointer-target="title-headline">
          <h2 className="text-xl font-black leading-tight tracking-tight lg:text-3xl">
            {slide.title}
          </h2>
          <p className="mx-auto mt-1.5 max-w-[90%] text-xs font-bold leading-snug text-[#4d4660] lg:text-sm">
            {slide.subtitle}
          </p>
        </div>

        {/* Three horizontal agenda/meta chips tagged by index so cover cues can target individual chips. */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          {slide.highlights.map((highlightChip, highlightIndex) => (
            <span
              className="rounded-md border-2 border-[#1b1726] bg-white px-2.5 py-1 text-[10px] font-black uppercase shadow-[2px_2px_0_#1b1726] lg:text-xs"
              data-pointer-target={`highlight-${highlightIndex}`}
              key={highlightChip}
            >
              {highlightChip}
            </span>
          ))}
        </div>

        <span
          className="rounded border-2 border-[#1b1726] px-3 py-0.5 text-[10px] font-black tracking-wider uppercase shadow-[2px_2px_0_#1b1726]"
          data-pointer-target="title-tag"
          style={{ backgroundColor: palette.highlight }}
        >
          {slide.tag}
        </span>
      </div>

      {/* Bottom attribution bar tagged so section-divider footers can be targeted when referenced in speech. */}
      <div
        className="flex items-center justify-between text-[10px] font-extrabold tracking-widest text-white/85 uppercase"
        data-pointer-target="title-footer"
      >
        <span>{slide.presenterLine}</span>
        <span>{slide.bottomLine}</span>
      </div>
    </div>
  );
}

// Renders a 3-circle overlapping SVG Venn diagram paired with 3 color-coded breakdown cards.
export function VennSlideBody({
  palette,
  slide,
}: {
  palette: SlideThemePalette;
  slide: VennSlide;
}) {
  const circlePositions = [
    { cx: 145, cy: 74, labelX: 145, labelY: 48 },
    { cx: 98, cy: 142, labelX: 78, labelY: 162 },
    { cx: 192, cy: 142, labelX: 212, labelY: 162 },
  ];

  return (
    <div className="grid min-h-0 flex-1 grid-cols-12 gap-3">
      {/* Left 6-column SVG Venn diagram tagged so cues about the sweet-spot overlap can highlight the diagram. */}
      <div
        className="col-span-6 flex min-h-0 items-center justify-center rounded-lg border-2 border-[#1b1726] bg-white p-2 shadow-[3px_3px_0_#1b1726]"
        data-pointer-target="venn-diagram"
      >
        <svg className="h-full max-h-60 w-full" viewBox="0 0 290 220">
          {slide.circles.map((circleEntry, circleIndex) => {
            const position = circlePositions[circleIndex];
            const fillColor =
              palette.chartColors[circleIndex % palette.chartColors.length];
            return (
              <g key={circleEntry.label}>
                <circle
                  cx={position.cx}
                  cy={position.cy}
                  fill={fillColor}
                  fillOpacity="0.28"
                  r="60"
                  stroke="#1b1726"
                  strokeWidth="2.5"
                />
                <text
                  fill="#1b1726"
                  fontSize="11"
                  fontWeight="900"
                  textAnchor="middle"
                  x={position.labelX}
                  y={position.labelY}
                >
                  {circleEntry.label.toLocaleUpperCase("tr-TR")}
                </text>
              </g>
            );
          })}

          {/* Center intersection medallion naming the mythical corporate sweet spot. */}
          <rect
            fill={palette.highlight}
            height="24"
            rx="12"
            stroke="#1b1726"
            strokeWidth="2.2"
            width="98"
            x="96"
            y="107"
          />
          <text
            fill="#1b1726"
            fontSize="9.5"
            fontWeight="900"
            textAnchor="middle"
            x="145"
            y="122"
          >
            {slide.centerLabel}
          </text>
        </svg>
      </div>

      {/* Right 6-column card stack decoding each buzzword circle in plain deadpan prose. */}
      <div className="col-span-6 flex min-h-0 flex-col justify-between gap-2">
        {slide.circles.map((circleEntry, circleIndex) => (
          <div
            className="flex flex-1 flex-col justify-center rounded-lg border-2 border-[#1b1726] bg-white p-3 shadow-[3px_3px_0_#1b1726]"
            data-pointer-target={`circle-${circleIndex}`}
            key={circleEntry.label}
          >
            <div className="flex items-center gap-2">
              <span
                className="h-3.5 w-3.5 rounded-full border-2 border-[#1b1726]"
                style={{
                  backgroundColor:
                    palette.chartColors[
                      circleIndex % palette.chartColors.length
                    ],
                }}
              />
              <h3 className="text-xs font-black tracking-wider uppercase lg:text-sm">
                {circleEntry.label}
              </h3>
            </div>
            <p className="mt-1 text-xs font-bold leading-snug text-[#3d3652] lg:text-sm">
              {circleEntry.detail}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
