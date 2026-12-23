// Visual theme palette applied per slide so the 50-slide deck feels stitched together by rival departments.
export type SlideTheme = "burgundy" | "charcoal" | "forest" | "navy" | "teal";

// Status badge variant used inside corporate spreadsheet tracker tables.
export type TableStatus = "atRisk" | "blocked" | "onTrack" | "vibing";

// Single vertical bar inside a corporate barChart slide; keys are ordered alphabetically.
export interface BarChartEntry {
  // Short x-axis label printed underneath the bar.
  label: string;
  // Bar height from 0 to 100 rendered as an inline percentage; skipping collapses the bar to 0px.
  percentage: number;
  // Explicit figure displayed above the bar so executives never have to read an axis.
  valueLabel: string;
}

// Progress-bar breakdown row paired with a bigStat hero figure.
export interface BreakdownRow {
  // Category name describing what contributes to the hero number.
  label: string;
  // Fill width from 0 to 100 driving the horizontal meter bar.
  percentage: number;
  // Right-aligned metric string paired with the bar.
  value: string;
}

// Side callout card paired with a barChart slide to deliver deadpan commentary.
export interface ChartCallout {
  // Short punchline text inside the callout box.
  body: string;
  // Uppercase eyebrow heading introducing the callout card.
  heading: string;
  // Bold highlight stat pinned to the top-right of the callout card.
  metric: string;
}

// One side of a two-column comparison slide (legacy state vs. future state).
export interface ComparisonColumn {
  // Bottom summary stamp grading that side of the comparison.
  footer: string;
  // Column banner title distinguishing the two paradigms.
  heading: string;
  // Four concise bullet items stacked densely inside the column card.
  points: string[];
}

// Individual row inside a corporate dataTable slide.
export interface DataTableRow {
  // Cell strings aligned with the table's column headers.
  cells: string[];
  // Color-coded RAG status token styling the trailing badge pill.
  status: TableStatus;
  // Short uppercase status label rendered inside the RAG badge.
  statusLabel: string;
}

// Single slice inside an SVG donutChart slide.
export interface DonutSegment {
  // Short explanatory note printed next to the legend label.
  detail: string;
  // Slice name shown in the breakdown legend.
  label: string;
  // Whole-number share (all segments sum to 100) controlling arc sweep angle.
  percentage: number;
}

// Single tapering step inside a corporate funnel slide.
export interface FunnelStage {
  // Deadpan explanation of why volume collapsed at this stage.
  annotation: string;
  // Headline figure displayed inside the funnel bar.
  count: string;
  // Stage name shown beside the count.
  label: string;
  // Percentage width (100 down to ~35) shaping the tapered funnel silhouette.
  widthPercent: number;
}

// Single metric tile displayed inside a 6-card kpiGrid dashboard slide.
export interface KpiMetric {
  // Delta pill string (e.g. "+14%", "-99%") highlighting questionable momentum.
  delta: string;
  // Fine-print disclaimer undermining the bold metric above it.
  footnote: string;
  // Controls green vs. crimson badge tinting on the delta pill.
  isPositive: boolean;
  // Uppercase label describing what the metric allegedly measures.
  label: string;
  // Giant executive figure anchoring visual focus inside the tile.
  value: string;
}

// Single quadrant inside a 2x2 strategic flywheel/matrix slide.
export interface MatrixQuadrant {
  // Satiric explanation of what this phase actually entails.
  description: string;
  // Bold quadrant title naming the corporate buzzword step.
  heading: string;
  // Responsible team chip pinned to the bottom of the quadrant card.
  owner: string;
  // Short badge tag shown in the top-left corner of the quadrant.
  tag: string;
}

// Node box inside a bloated corporate orgChart hierarchy slide.
export interface OrgNode {
  // Optional subordinate count displayed on child branch cards.
  headcount?: string;
  // Deadpan description of what this layer of management actually does.
  note: string;
  // Department or committee tag printed above the title.
  role: string;
  // Over-inflated corporate job title.
  title: string;
}

// Plotted data point inside a Gartner-style 2x2 quadrantPlot slide.
export interface QuadrantPoint {
  // Marks our own company dot in gold with a star pulse in the top-right corner.
  isHighlight?: boolean;
  // Short label printed next to the plotted dot.
  label: string;
  // Horizontal coordinate from 8 to 92 inside the SVG plot area.
  x: number;
  // Vertical coordinate from 8 to 92 (higher values plot closer to the top edge).
  y: number;
}

// Corner labels naming the four regions of a quadrantPlot chart.
export interface QuadrantRegionLabels {
  bottomLeft: string;
  bottomRight: string;
  topLeft: string;
  topRight: string;
}

// Individual milestone inside a horizontal 4-step roadmap slide.
export interface RoadmapStep {
  // Two dense bullet deliverables stacked inside the phase column.
  deliverables: string[];
  // Short phase title rendered below the timeline badge.
  heading: string;
  // Owner chip stamped at the bottom of the phase card.
  owner: string;
  // Timeline marker (e.g. "Q1", "Y2", "M3") pinned to the step header.
  phase: string;
}

// Single overlapping circle entry inside a 3-circle venn slide.
export interface VennCircle {
  // Deadpan breakdown explaining that circle's contribution.
  detail: string;
  // Short uppercase title placed inside the SVG circle and legend card.
  label: string;
}

// Common metadata shared across every slide variant; keys are ordered alphabetically.
interface SlideBase {
  // Bold executive takeaway strip pinned near the bottom so no slide has dead vertical air.
  bottomLine: string;
  // Small uppercase eyebrow category above the main slide headline.
  kicker: string;
  // Lowercase Monkeytype-style teleprompter script synced to this slide; finishing it advances to the next slide.
  speakerNotes: string;
  // Color palette styling headers, badges, and charts on this slide.
  theme: SlideTheme;
  // Primary headline displayed prominently at the top of the slide.
  title: string;
}

// Bar chart slide with value labels, dashed benchmark target line, and side metric callouts.
export interface BarChartSlide extends SlideBase {
  badge: string;
  bars: BarChartEntry[];
  callouts: ChartCallout[];
  chartLabel: string;
  layout: "barChart";
  targetLabel: string;
  targetPercent: number;
}

// Split hero-stat slide pairing one giant executive figure with horizontal breakdown bars.
export interface BigStatSlide extends SlideBase {
  breakdown: BreakdownRow[];
  heroCaption: string;
  heroDelta: string;
  heroLabel: string;
  heroValue: string;
  layout: "bigStat";
}

// Dense two-column contrast slide mocking "old way vs. new way" corporate transformations.
export interface ComparisonSlide extends SlideBase {
  layout: "comparison";
  leftColumn: ComparisonColumn;
  rightColumn: ComparisonColumn;
}

// Spreadsheet tracker slide with color-coded RAG status badges.
export interface DataTableSlide extends SlideBase {
  columns: string[];
  layout: "dataTable";
  rows: DataTableRow[];
}

// Segmented SVG donut chart slide with center stat, legend breakdown, and side commentary.
export interface DonutChartSlide extends SlideBase {
  centerLabel: string;
  centerValue: string;
  layout: "donutChart";
  noteBody: string;
  noteHeading: string;
  segments: DonutSegment[];
}

// 2x2 framework matrix slide with center synergy hub and owner tags.
export interface FlywheelSlide extends SlideBase {
  centerLabel: string;
  layout: "flywheel";
  quadrants: MatrixQuadrant[];
}

// Tapering corporate funnel slide illustrating comical drop-off rates.
export interface FunnelSlide extends SlideBase {
  layout: "funnel";
  stages: FunnelStage[];
}

// Dense 6-tile (3x2) KPI scorecard dashboard packed with delta pills and footnotes.
export interface KpiGridSlide extends SlideBase {
  layout: "kpiGrid";
  metrics: KpiMetric[];
}

// Corporate hierarchy diagram parodying layers of middle management.
export interface OrgChartSlide extends SlideBase {
  children: OrgNode[];
  layout: "orgChart";
  root: OrgNode;
}

// Gartner Magic Quadrant–style 2x2 scatter plot placing us shamelessly in the top-right.
export interface QuadrantPlotSlide extends SlideBase {
  layout: "quadrantPlot";
  points: QuadrantPoint[];
  quadrantLabels: QuadrantRegionLabels;
  xAxisLabel: string;
  yAxisLabel: string;
}

// Editorial split pull-quote slide pairing a dark speaker dossier with a giant hollow platitude.
export interface QuoteSlide extends SlideBase {
  attribution: string;
  contextPoints: string[];
  layout: "quote";
  quote: string;
  roleBadge: string;
}

// Four-phase horizontal timeline slide with paired deliverables and accountable owners.
export interface RoadmapSlide extends SlideBase {
  layout: "roadmap";
  steps: RoadmapStep[];
}

// Full-bleed cover, section divider, or closing slide with highlight agenda chips.
export interface TitleSlide extends SlideBase {
  highlights: string[];
  layout: "title";
  presenterLine: string;
  subtitle: string;
  tag: string;
}

// Three-circle overlapping Venn diagram slide with legend breakdown cards.
export interface VennSlide extends SlideBase {
  centerLabel: string;
  circles: VennCircle[];
  layout: "venn";
}

// Discriminated union of all 14 corporate slide layouts; variants are ordered alphabetically.
export type PresentationSlide =
  | BarChartSlide
  | BigStatSlide
  | ComparisonSlide
  | DataTableSlide
  | DonutChartSlide
  | FlywheelSlide
  | FunnelSlide
  | KpiGridSlide
  | OrgChartSlide
  | QuadrantPlotSlide
  | QuoteSlide
  | RoadmapSlide
  | TitleSlide
  | VennSlide;

// Complete 50-slide generic, dense, deadpan corporate keynote deck across 14 layouts and 5 themes.
export const presentationSlides: PresentationSlide[] = [
  {
    bottomLine: "Mandatory Q4 Alignment Session // Recording Enabled",
    highlights: [
      "50 High-Density Slides",
      "Zero Bathroom Breaks",
      "100% Forward-Looking",
    ],
    kicker: "Q4 Enterprise Keynote // Boardroom A",
    layout: "title",
    presenterLine: "Presented by: Office of Strategic Optimization",
    speakerNotes:
      "good morning, boardroom. welcome to our fifty slide deep dive on synergizing sustainable excellence at scale. settle in because we have zero bathroom breaks and plenty of completely normal business to cover.",
    subtitle:
      "A Holistic Deep-Dive Into Leveraging Core Value-Add Paradigms Going Forward",
    tag: "Confidential — Do Not Distribute (Or Read)",
    theme: "teal",
    title: "Synergizing Sustainable Excellence at Scale",
  },
  {
    bottomLine:
      "Target finish time is 4:00 PM; realistic finish time is whenever the projector bulb dies.",
    kicker: "Executive Overview",
    layout: "roadmap",
    speakerNotes:
      "first, let us align on our alignment agenda before this projector bulb gives out. we will revisit that midnight preread, inspect nineteen charts pointing up, and book a follow up sync about this sync.",
    steps: [
      {
        deliverables: [
          "Re-read pre-read sent at 11:58 PM",
          "Confirm everyone sees my screen",
        ],
        heading: "Level-Set",
        owner: "Chief of Staff",
        phase: "01",
      },
      {
        deliverables: [
          "Revisit Q3 parking-lot items",
          "Move them to Q1 parking lot",
        ],
        heading: "Ideate",
        owner: "Strategy Ops",
        phase: "02",
      },
      {
        deliverables: [
          "Inspect 19 charts pointing up",
          "Ignore 14 caveats in 6pt font",
        ],
        heading: "Optimize",
        owner: "FP&A Desk",
        phase: "03",
      },
      {
        deliverables: [
          "Assign owners to unnamed tasks",
          "Book a sync about this sync",
        ],
        heading: "Cascade",
        owner: "All Hands",
        phase: "04",
      },
    ],
    theme: "teal",
    title: "Agenda: Aligning on Alignment",
  },
  {
    bottomLine:
      "Every single KPI exceeded expectations after we quietly lowered expectations in September.",
    kicker: "Key Performance Indicators",
    layout: "kpiGrid",
    metrics: [
      {
        delta: "+4.2%",
        footnote: "Unverified internal estimate",
        isPositive: true,
        label: "Synergy Index",
        value: "104.2%",
      },
      {
        delta: "+1.9x",
        footnote: "Meetings per meeting",
        isPositive: true,
        label: "Alignment Rate",
        value: "4.8x",
      },
      {
        delta: "0 Opens",
        footnote: "PDF attachments circulated",
        isPositive: false,
        label: "Decks Sent",
        value: "19.4K",
      },
      {
        delta: "100%",
        footnote: "Self-certified by Legal",
        isPositive: true,
        label: "Audit Vibe",
        value: "A++",
      },
      {
        delta: "-18%",
        footnote: "Free coffee downgraded",
        isPositive: true,
        label: "Breakroom OpEx",
        value: "$14K",
      },
      {
        delta: "+42",
        footnote: "New undefined acronyms",
        isPositive: false,
        label: "Jargon Count",
        value: "318",
      },
    ],
    speakerNotes:
      "our third quarter scorecard looks incredible after we quietly lowered expectations in september. legal gave our audit vibe an a plus, and downgrading breakroom coffee saved fourteen thousand dollars.",
    theme: "teal",
    title: "Q3 Enterprise Impact Scorecard",
  },
  {
    bottomLine:
      "Board consensus confirms our time is overwhelmingly spent discussing work rather than risking actual output.",
    centerLabel: "Weekly Hrs",
    centerValue: "42.5h",
    kicker: "Time Allocation Study",
    layout: "donutChart",
    noteBody:
      "By trimming 11 minutes of deep focus daily, staff unlocked space for two extra alignment standups.",
    noteHeading: "Productivity Breakthrough",
    segments: [
      {
        detail: "Status calls about status calls",
        label: "Alignment Syncs",
        percentage: 44,
      },
      {
        detail: "Nudging boxes 2px in PowerPoint",
        label: "Deck Formatting",
        percentage: 28,
      },
      {
        detail: 'Replying "per my last email"',
        label: "Inbox Defense",
        percentage: 21,
      },
      {
        detail: "Actual core job duties",
        label: "Real Work",
        percentage: 7,
      },
    ],
    speakerNotes:
      "this bandwidth breakdown proves our teams spend ninety three percent of their week talking about work instead of risking actual output. cutting eleven minutes of deep focus unlocked two brand new status calls.",
    theme: "teal",
    title: "Where High-Value Bandwidth Goes",
  },
  {
    bottomLine:
      "Right side of the chart is substantially taller than the left, validating our Q4 bonus pool.",
    badge: "+318% Projected",
    bars: [
      { label: "Q1", percentage: 22, valueLabel: "2.1" },
      { label: "Q2", percentage: 33, valueLabel: "3.4" },
      { label: "Q3", percentage: 46, valueLabel: "4.9" },
      { label: "Q4", percentage: 61, valueLabel: "6.8" },
      { label: "Q1E", percentage: 78, valueLabel: "9.2" },
      { label: "Q2E", percentage: 96, valueLabel: "14.1" },
    ],
    callouts: [
      {
        body: "Y-axis units intentionally omitted for executive clarity",
        heading: "Methodology",
        metric: "R² = 0.11",
      },
      {
        body: "Forecast assumes zero competitors and infinite demand",
        heading: "Key Assumption",
        metric: "100% Bull",
      },
    ],
    chartLabel: "Synergy Units (Adjusted for Vibes)",
    kicker: "Macro Outlook",
    layout: "barChart",
    speakerNotes:
      "as you can clearly see, the bars on the right are much taller than the bars on the left. we removed the axis labels for clarity, and this completely validates our fourth quarter bonus pool.",
    targetLabel: "Stretch Target",
    targetPercent: 72,
    theme: "teal",
    title: "Unstoppable Upward Momentum",
  },
  {
    bottomLine:
      "No competitor comes close once we invent both axes specifically to flatter our own brochure.",
    kicker: "Competitive Landscape",
    layout: "quadrantPlot",
    points: [
      { label: "Legacy Bank Co", x: 22, y: 26 },
      { label: "Regional Trust", x: 34, y: 42 },
      { label: "FinTech Startup", x: 64, y: 31 },
      { label: "Global MegaCorp", x: 46, y: 63 },
      { label: "Niche Rival", x: 24, y: 74 },
      { isHighlight: true, label: "APEX TRUST (US)", x: 84, y: 86 },
    ],
    quadrantLabels: {
      bottomLeft: "Struggling Dinosaurs",
      bottomRight: "Confused Disruptors",
      topLeft: "Boring Incumbents",
      topRight: "Visionary Synergy Leaders",
    },
    speakerNotes:
      "our proprietary magic quadrant puts apex trust squarely in the visionary corner. nobody comes close once we invent both axes specifically to flatter our own brochure.",
    theme: "teal",
    title: "Proprietary Magic Quadrant Positioning",
    xAxisLabel: "Ability to Say 'Synergy' Without Laughing →",
    yAxisLabel: "Slide Deck Production Velocity →",
  },
  {
    bottomLine:
      "Transforming static chaos into cloud-hosted chaos represents a 10x leap in monthly subscription fees.",
    kicker: "Organizational Transformation",
    layout: "comparison",
    leftColumn: {
      footer: "Grade: C- (Unacceptable)",
      heading: "Legacy State (Outdated)",
      points: [
        "Static spreadsheets emailed as attachments",
        "Employees working without a 4-letter acronym",
        "Unmonitored lunch breaks exceeding 18 minutes",
        "Problems solved directly in one 3-minute chat",
      ],
    },
    rightColumn: {
      footer: "Grade: A+ (Best-in-Class)",
      heading: "Future State (Bold)",
      points: [
        "Cloud spreadsheets linked in 14 Slack threads",
        "Mandatory proprietary framework per email",
        "Asynchronous desk-side nutrient optimization",
        "Problems escalated through 5 steering committees",
      ],
    },
    speakerNotes:
      "we are boldly transforming old static chaos into cloud hosted chaos across fourteen chat threads. instead of fixing problems in three minutes, we now escalate them through five steering committees.",
    theme: "teal",
    title: "From Silos to Synchronized Silos",
  },
  {
    bottomLine:
      "Action item: appoint a sub-committee to draft a charter defining what a needle technically is.",
    attribution: "Chief Transformation Officer, Q2 Offsite (Aspen)",
    contextPoints: [
      "Delivered after a $19,000 catered chalet breakfast",
      "Received 45 seconds of mandatory standing applause",
      "Printed onto 8,000 polyester lanyards immediately",
    ],
    kicker: "North Star Philosophy",
    layout: "quote",
    quote:
      "We don't just move the needle. We convene a cross-functional task force to evaluate whether the needle should be relocated.",
    roleBadge: "C-Suite Keynote",
    speakerNotes:
      "our chief transformation officer nailed our philosophy after a nineteen thousand dollar breakfast in aspen. we never just move the needle until a task force decides if the needle should even move.",
    theme: "teal",
    title: "Our Guiding Strategic Principle",
  },
  {
    bottomLine:
      "Notice how every single initiative remains 'On Track' right up until the afternoon it gets quietly cancelled.",
    columns: ["Initiative", "Exec Sponsor", "Budget", "Target Date"],
    kicker: "Program Governance",
    layout: "dataTable",
    rows: [
      {
        cells: ["Project Phoenix 2.0", "SVP Growth", "$4.8M", "Q4 2024*"],
        status: "onTrack",
        statusLabel: "On Track",
      },
      {
        cells: ["Core Ledger Rewrite", "CTO Office", "$19.2M", "TBD (2029)"],
        status: "atRisk",
        statusLabel: "At Risk",
      },
      {
        cells: ["AI Coffee Machine", "Innovation Lab", "$620K", "Live Beta"],
        status: "vibing",
        statusLabel: "Vibing",
      },
      {
        cells: ["Fix Elevator #3", "Facilities", "$8,500", "Deferred"],
        status: "blocked",
        statusLabel: "Blocked",
      },
      {
        cells: ["Logo Navy +2% Dark", "Brand Comms", "$1.4M", "Shipped"],
        status: "onTrack",
        statusLabel: "On Track",
      },
    ],
    speakerNotes:
      "every project in our portfolio stays proudly on track until the afternoon we quietly cancel it. our logo is now two percent darker navy, while elevator three remains blocked until further notice.",
    theme: "teal",
    title: "Q4 Strategic Portfolio Tracker",
  },
  {
    bottomLine:
      "True competitive advantage lives in the tiny overlap where nobody knows who owns the deadline.",
    centerLabel: "MAX SYNERGY",
    circles: [
      {
        detail: "Setting impossible goals on Friday at 5:30 PM",
        label: "Agility",
      },
      {
        detail: "Requiring 11 signatures to buy printer toner",
        label: "Compliance",
      },
      {
        detail: "Adding purple sparkle icons to legacy forms",
        label: "Innovation",
      },
    ],
    kicker: "Strategic Sweet Spot",
    layout: "venn",
    speakerNotes:
      "true advantage lives right where friday evening agility meets eleven signatures for printer toner. slap a purple sparkle icon on a legacy form and suddenly nobody knows who owns the deadline.",
    theme: "teal",
    title: "Where Three Buzzwords Collide",
  },
  {
    bottomLine:
      "94.6% of callers abandon the queue before reaching a human—our highest operational efficiency ever.",
    breakdown: [
      { label: "Hung Up During Jazz Flute Loop", percentage: 62, value: "62%" },
      { label: "Trapped in 'Press 4 for More Options'", percentage: 24, value: "24%" },
      { label: "Deflected by Unhelpful Chatbot", percentage: 11, value: "11%" },
      { label: "Accidentally Reached Actual Agent", percentage: 3, value: "3%" },
    ],
    heroCaption: "Share of customer inquiries resolved without human cost",
    heroDelta: "+19.4% YoY",
    heroLabel: "Self-Service Deflection",
    heroValue: "97.0%",
    kicker: "Client Obsession",
    layout: "bigStat",
    speakerNotes:
      "ninety seven percent of callers never reach a human agent, marking a historic win for efficiency. most simply hang up during our soothing jazz flute loop, which keeps support costs near zero.",
    theme: "teal",
    title: "Frictionless Support Containment",
  },
  {
    bottomLine:
      "This 4-stage loop guarantees every initiative produces at least 60 pages of documentation before dying.",
    centerLabel: "VALUE LOOP",
    kicker: "Proprietary Methodology",
    layout: "flywheel",
    quadrants: [
      {
        description: "Put neon sticky notes on glass wall and photograph them",
        heading: "Ideate",
        owner: "Design Guild",
        tag: "Phase A",
      },
      {
        description: "Convert sticky notes into an unread 60-page PDF",
        heading: "Operationalize",
        owner: "PMO Office",
        tag: "Phase B",
      },
      {
        description: "Host a town hall where chat and mic are disabled",
        heading: "Evangelize",
        owner: "Internal Comms",
        tag: "Phase C",
      },
      {
        description: "Quietly abandon the initiative six months later",
        heading: "Sunset",
        owner: "Nobody",
        tag: "Phase D",
      },
    ],
    speakerNotes:
      "our value loop turns neon sticky notes into an unread sixty page document in record time. after one town hall with the chat disabled, we quietly abandon the project six months later.",
    theme: "teal",
    title: "The Core Value-Creation Matrix",
  },
  {
    bottomLine:
      "A lean 4-tier management tree ensures every single intern enjoys six conflicting supervisors.",
    children: [
      {
        headcount: "4 Directors",
        note: "Writes weekly summaries of summaries",
        role: "Alignment",
        title: "VP of Vision",
      },
      {
        headcount: "7 Managers",
        note: "Moves Jira tickets left and right",
        role: "Delivery",
        title: "VP of Velocity",
      },
      {
        headcount: "3 Analysts",
        note: "Actually opens Excel once a week",
        role: "Execution",
        title: "VP of Value",
      },
      {
        headcount: "1 Intern",
        note: "Maintains the entire production bank",
        role: "Core Ops",
        title: "VP of Synergy",
      },
    ],
    kicker: "Organizational Design",
    layout: "orgChart",
    root: {
      note: "Approves font sizes and attends Davos",
      role: "Executive Sponsor",
      title: "Chief Alignment Officer",
    },
    speakerNotes:
      "flattening our org chart guarantees every single intern enjoys six conflicting supervisors. our directors write summaries of summaries while one brave intern quietly keeps the entire production bank alive.",
    theme: "teal",
    title: "Flattening Our Lean Org Structure",
  },
  {
    bottomLine:
      "We successfully turned 12,000 bright ideas into one broken intranet banner in just 14 months.",
    kicker: "Innovation Conversion",
    layout: "funnel",
    speakerNotes:
      "look at this innovation funnel converting twelve thousand bright ideas into one renamed login button. it only took fourteen months and three legal reviews to ship that masterpiece.",
    stages: [
      {
        annotation: "Submitted via mandatory suggestion form",
        count: "12,400",
        label: "Raw Ideas",
        widthPercent: 100,
      },
      {
        annotation: "Survived first legal compliance skim",
        count: "1,120",
        label: "Shortlisted",
        widthPercent: 78,
      },
      {
        annotation: "Assigned to a cross-functional steering group",
        count: "48",
        label: "Funded Pilots",
        widthPercent: 58,
      },
      {
        annotation: "Shipped as a renamed login button",
        count: "1",
        label: "Launched",
        widthPercent: 38,
      },
    ],
    theme: "teal",
    title: "From Brainstorm to Production Reality",
  },
  {
    bottomLine:
      "Stock rose 8% immediately after our CFO said 'Generative AI' four times during a microphone check.",
    badge: "100% AI-Adjacent",
    bars: [
      { label: "2021", percentage: 12, valueLabel: "3" },
      { label: "2022", percentage: 21, valueLabel: "9" },
      { label: "2023", percentage: 48, valueLabel: "44" },
      { label: "2024", percentage: 71, valueLabel: "92" },
      { label: "2025", percentage: 87, valueLabel: "148" },
      { label: "2026", percentage: 99, valueLabel: "264" },
    ],
    callouts: [
      {
        body: "Mostly nested Excel IF statements with a sparkle icon",
        heading: "Core AI Stack",
        metric: "94% Excel",
      },
      {
        body: "Positive ROI projected right after the next re-org",
        heading: "Payback Window",
        metric: "Q5 2028",
      },
    ],
    chartLabel: 'Mentions of "AI" Per Earnings Call',
    kicker: "Innovation Vertical",
    layout: "barChart",
    speakerNotes:
      "our stock jumped eight percent the moment our finance chief said artificial intelligence four times during a mic check. ninety four percent of our stack is still spreadsheet formulas with sparkle icons.",
    targetLabel: "Peer Buzzword Avg",
    targetPercent: 64,
    theme: "teal",
    title: "Enterprise AI Readiness Index",
  },
  {
    bottomLine:
      "Our air-gapped speaker Wi-Fi shares only one harmless routing bridge with Vault B (do not tell Audit).",
    centerLabel: "ZERO TRUST*",
    kicker: "Enterprise Security",
    layout: "flywheel",
    quadrants: [
      {
        description: "Password rotated every 90 days (Winter2026!)",
        heading: "Firewall",
        owner: "InfoSec",
        tag: "Layer 1",
      },
      {
        description: "400-page binder untouched since March 2019",
        heading: "Audit Trail",
        owner: "Risk Ops",
        tag: "Layer 2",
      },
      {
        description: "Air-gapped* (*temporarily bridged to Vault B)",
        heading: "Speaker Wi-Fi",
        owner: "AV Vendor",
        tag: "Layer 3",
      },
      {
        description: "Blame an unnamed third-party logistics vendor",
        heading: "Incident Plan",
        owner: "PR Crisis",
        tag: "Layer 4",
      },
    ],
    speakerNotes:
      "our security posture is airtight, from our seasonal password rotation to our untouched audit binder. please ignore the footnote saying this speaker network bridges directly into vault b, because that is totally routine.",
    theme: "teal",
    title: "Defense-in-Depth Security Posture",
  },
  {
    bottomLine:
      "Cutting breakroom coffee saved $14K while funding a bold $4.1M geometric bronze orb for the lobby.",
    badge: "-14% Coffee Spend",
    bars: [
      { label: "Pens", percentage: 18, valueLabel: "$9K" },
      { label: "Oat Milk", percentage: 35, valueLabel: "$24K" },
      { label: "Snacks", percentage: 52, valueLabel: "$48K" },
      { label: "Chairs", percentage: 68, valueLabel: "$71K" },
      { label: "Heat", percentage: 82, valueLabel: "$94K" },
      { label: "Bonuses", percentage: 97, valueLabel: "$4.2M" },
    ],
    callouts: [
      {
        body: "Switched breakroom espresso to lukewarm brown water",
        heading: "Quick Win",
        metric: "-$14K/yr",
      },
      {
        body: "Reinvested directly into executive floor marble",
        heading: "Capital Deploy",
        metric: "+$4.1M",
      },
    ],
    chartLabel: "OpEx Savings vs. Executive Reinvestment",
    kicker: "Margin Expansion",
    layout: "barChart",
    speakerNotes:
      "disciplined cost sizing starts with swapping breakroom espresso for lukewarm brown water. those fourteen thousand dollars in savings proudly helped fund a four million dollar bronze orb for the lobby.",
    targetLabel: "Board Efficiency Line",
    targetPercent: 55,
    theme: "teal",
    title: "Disciplined Cost Right-Sizing",
  },
  {
    bottomLine:
      "Three saplings behind the parking garage officially offset 14 private-jet offsite flights.",
    kicker: "Corporate Responsibility",
    layout: "kpiGrid",
    metrics: [
      {
        delta: "Safe",
        footnote: "After current execs retire",
        isPositive: true,
        label: "Net-Zero Year",
        value: "2050",
      },
      {
        delta: "+100%",
        footnote: "Reused verbatim from 2018",
        isPositive: true,
        label: "Recycled Copy",
        value: "100%",
      },
      {
        delta: "-3 pgs",
        footnote: "Shrunk body text to 7pt",
        isPositive: true,
        label: "Paper Saved",
        value: "42%",
      },
      {
        delta: "+1 Shrub",
        footnote: "Planted behind Lot C",
        isPositive: true,
        label: "Carbon Offset",
        value: "3 Trees",
      },
      {
        delta: "Green",
        footnote: "Switched logo PDF to RGB",
        isPositive: true,
        label: "ESG Badge",
        value: "Gold",
      },
      {
        delta: "14 Jets",
        footnote: "Excluded from Scope 3",
        isPositive: false,
        label: "Offsite Travel",
        value: "N/A",
      },
    ],
    speakerNotes:
      "we are committed to hitting net zero right after everyone in this room retires. three saplings planted behind the parking garage officially offset all fourteen private jet trips to our leadership retreats.",
    theme: "teal",
    title: "Our Green Footprint Commitment",
  },
  {
    bottomLine: "Section II begins now // Refills of lukewarm water are prohibited",
    highlights: [
      "Human Capital Vibes",
      "Return-to-Office Magic",
      "Calendar Saturation",
    ],
    kicker: "Section Break // Please Do Not Leave",
    layout: "title",
    presenterLine: "Apex Trust Global // Strategic Momentum Block",
    speakerNotes:
      "welcome to part two, operationalizing excellence. we are two minutes behind schedule, so bathroom breaks are denied and refills of lukewarm water remain strictly prohibited.",
    subtitle:
      "Deepening Our Commitment to Frameworks That Sound Extremely Expensive",
    tag: "Bathroom Break Denied (2 Minutes Behind Schedule)",
    theme: "navy",
    title: "Part II: Operationalizing Excellence",
  },
  {
    bottomLine:
      "Spontaneous watercooler magic peaks when 40 people sit on identical Zoom calls from adjacent desks.",
    kicker: "Workplace Strategy",
    layout: "comparison",
    leftColumn: {
      footer: "Risk: Too Much Quiet Focus",
      heading: "Remote Reality",
      points: [
        "Zero commute stress and 4 hours of deep work",
        "Clean home bathroom with functioning lock",
        "Suspiciously high output without hovering",
        "Healthy lunch eaten away from a glowing monitor",
      ],
    },
    rightColumn: {
      footer: "Reward: Maximum Visible Presence",
      heading: "In-Office Synergy",
      points: [
        "Taking Zoom calls from an open-plan bench",
        "Fluorescent lighting calibrated for alertness",
        "Mandatory casual pizza Friday (2 slices max)",
        "45-minute commute to sit on the exact same Slack",
      ],
    },
    speakerNotes:
      "spontaneous watercooler magic peaks when forty employees commute nearly an hour to sit on identical video calls side by side. nothing builds morale like bright fluorescent lights and a strict two slice pizza cap.",
    theme: "navy",
    title: "Unlocking Spontaneous Watercooler Magic",
  },
  {
    bottomLine:
      "Reminder: 'Quick Question' emails sent at 8:45 PM on Sunday generate our highest panic velocity.",
    badge: '+640% "Noted"',
    bars: [
      { label: "Mon", percentage: 28, valueLabel: "11K" },
      { label: "Tue", percentage: 44, valueLabel: "19K" },
      { label: "Wed", percentage: 61, valueLabel: "27K" },
      { label: "Thu", percentage: 75, valueLabel: "35K" },
      { label: "Fri", percentage: 96, valueLabel: "52K" },
      { label: "Sun", percentage: 86, valueLabel: "44K" },
    ],
    callouts: [
      {
        body: 'Subject line "Quick Question" averaged 39 reply-alls',
        heading: "Top Performer",
        metric: "39 Replies",
      },
      {
        body: "Always CC three VPs who have zero context",
        heading: "Best Practice",
        metric: "3+ VPs",
      },
    ],
    chartLabel: "Emails Sent After 6:00 PM (Weekly Volume)",
    kicker: "Internal Communications",
    layout: "barChart",
    speakerNotes:
      "our evening email metrics are surging, led by sunday night messages titled quick question. remembering to copy three confused vice presidents reliably generates thirty nine panicked reply alls.",
    targetLabel: "Burnout Floor",
    targetPercent: 60,
    theme: "navy",
    title: "Reply-All Engagement Trajectory",
  },
  {
    bottomLine:
      "Bell-curve calibration guarantees even superheroes receive a crisp 1.8% merit adjustment.",
    kicker: "Talent Calibration",
    layout: "comparison",
    leftColumn: {
      footer: "Actual Verified Contribution",
      heading: "What You Did All Year",
      points: [
        "Saved the bank $2.4M single-handedly",
        "Covered three unfilled roles for eleven months",
        "Fixed a critical outage on New Year's Eve",
        "Trained your own newly hired manager",
      ],
    },
    rightColumn: {
      footer: "Official HR Final Determination",
      heading: "Your Calibrated Rating",
      points: [
        '"Meets Expectations (Strong)" — 1.8% bump',
        '"Opportunity to delegate more effectively"',
        '"Need to demonstrate more executive presence"',
        '"Let us revisit promotion scope next cycle"',
      ],
    },
    speakerNotes:
      "bell curve calibration keeps every review fair and inspiring. even after saving the bank two million dollars and training your own boss, you still earn a crisp one point eight percent merit bump.",
    theme: "navy",
    title: "Translating Feedback Into Growth",
  },
  {
    bottomLine:
      "Remember: family dinner is cancelled if Q4 margins dip below 23.4%.",
    attribution: "VP of People & Culture Optimization",
    contextPoints: [
      "Shared 48 hours before a 9% 'strategic right-sizing'",
      "Paired with a free meditation app trial (14 days)",
      "Rated 'Inspiring' by 100% of the C-Suite panel",
    ],
    kicker: "Human Capital",
    layout: "quote",
    quote:
      "Here at Apex Trust, we are a family—specifically the kind that conducts quarterly performance calibrations and reserves the right to right-size at will.",
    roleBadge: "Town Hall Quote",
    speakerNotes:
      "here at apex trust, we truly are a family. specifically the kind that hands out a free two week meditation trial right before conducting a strategic nine percent right sizing.",
    theme: "navy",
    title: "We Are a High-Performing Family",
  },
  {
    bottomLine:
      "298 of our 312 Slack channels are variations of #proj-phoenix-final-v2-new.",
    kicker: "Collaboration Telemetry",
    layout: "kpiGrid",
    metrics: [
      {
        delta: "40m Wait",
        footnote: 'After typing just "Hi"',
        isPositive: false,
        label: "Ping Suspense",
        value: "14 sec",
      },
      {
        delta: "+84 MoM",
        footnote: "Zero archived since 2021",
        isPositive: false,
        label: "Active Channels",
        value: "312",
      },
      {
        delta: "Binding?",
        footnote: "Legally meaningless nod",
        isPositive: true,
        label: "Thumbs-Up Rate",
        value: "89%",
      },
      {
        delta: "+420",
        footnote: "Mostly spinning parrots",
        isPositive: true,
        label: "Custom Emojis",
        value: "4.2K",
      },
      {
        delta: "11:42 PM",
        footnote: "Peak 'Quick Sync?' hour",
        isPositive: false,
        label: "Late Pings",
        value: "1,840",
      },
      {
        delta: "99.1%",
        footnote: "Active green dot spoofers",
        isPositive: true,
        label: "Mouse Jiggler",
        value: "Elite",
      },
    ],
    speakerNotes:
      "our digital collaboration tools stay buzzing around the clock across three hundred twelve channels. most of those channels are named project phoenix final, and our mouse jiggler uptime remains elite.",
    theme: "navy",
    title: "Real-Time Digital Responsiveness",
  },
  {
    bottomLine:
      "By Day 90, every new hire has mastered nodding convincingly at acronyms nobody remembers.",
    kicker: "Employee Lifecycle",
    layout: "roadmap",
    speakerNotes:
      "our ninety day ramp journey turns eager newcomers into seasoned pros. after surviving nineteen unskippable phishing videos and an old welcome tape, they learn their manager quit last tuesday.",
    steps: [
      {
        deliverables: [
          "Stare at wall waiting for IT",
          "Sign 47-page NDA in hallway",
        ],
        heading: "Day 1 Wait",
        owner: "Helpdesk",
        phase: "Day 1",
      },
      {
        deliverables: [
          "19 unskippable phishing clips",
          "Watch 2016 CEO welcome VHS",
        ],
        heading: "Compliance",
        owner: "HR Portal",
        phase: "Wk 2",
      },
      {
        deliverables: [
          'Nod politely at "BPR-X2"',
          "Get added to 18 dead channels",
        ],
        heading: "Immersion",
        owner: "Team Buddy",
        phase: "Mo 2",
      },
      {
        deliverables: [
          "Learn your boss quit last week",
          "Report now to Interim VP",
        ],
        heading: "Re-Org",
        owner: "Destiny",
        phase: "Day 90",
      },
    ],
    theme: "navy",
    title: "New Hire 90-Day Ramp Journey",
  },
  {
    bottomLine:
      "A 45-reply email thread officially counts as 'taking it offline' under corporate law.",
    centerLabel: "SYNC LOOP",
    kicker: "Productivity Framework",
    layout: "flywheel",
    quadrants: [
      {
        description: "30-min call to align on the main call's slides",
        heading: "Pre-Sync",
        owner: "PM Lead",
        tag: "Step 1",
      },
      {
        description: "60-min call where one person reads slides aloud",
        heading: "Main Sync",
        owner: "VP Host",
        tag: "Step 2",
      },
      {
        description: '30-min debrief decoding "per my last email"',
        heading: "Post-Sync",
        owner: "All Staff",
        tag: "Step 3",
      },
      {
        description: "Take it offline into a 45-reply thread",
        heading: "Offline",
        owner: "Reply-All",
        tag: "Step 4",
      },
    ],
    speakerNotes:
      "our meeting lifecycle guarantees maximum alignment before, during, and after every call. we hold a pre sync to review the slides, read them aloud, and then take everything offline into a forty five reply thread.",
    theme: "navy",
    title: "The Meeting Efficiency Lifecycle",
  },
  {
    bottomLine:
      "Paid $4.2M to external consultants so they could put our intern's exact memo inside a blue 2x2.",
    columns: ["Source", "Cost", "Slide Count", "Outcome"],
    kicker: "External Advisory ROI",
    layout: "dataTable",
    rows: [
      {
        cells: ["Internal Analysts (2023)", "$0", "3 slides", "Ignored"],
        status: "blocked",
        statusLabel: "Rejected",
      },
      {
        cells: ["Tier-1 Consultants (2025)", "$4.2M", "240 slides", "Ovation"],
        status: "onTrack",
        statusLabel: "Approved",
      },
      {
        cells: ["Phase 2 Implementation", "$6.8M", "180 slides", "Scoped"],
        status: "atRisk",
        statusLabel: "Overrun",
      },
      {
        cells: ["Change Readiness Audit", "$1.9M", "95 slides", "Pending"],
        status: "vibing",
        statusLabel: "In Flight",
      },
      {
        cells: ["Post-Audit Audit", "$950K", "60 slides", "Queued"],
        status: "onTrack",
        statusLabel: "Booked",
      },
    ],
    speakerNotes:
      "smart leaders know when to bring in external wisdom. we ignored our own analysts for free, then happily paid outside consultants four million dollars to put the exact same memo into a blue grid.",
    theme: "navy",
    title: "Partnering With Tier-1 Thought Leaders",
  },
  {
    bottomLine:
      "64°F floor temperature ensures only executives in three-piece Italian wool stay warm.",
    breakdown: [
      { label: "Booked Phone Booths (Empty Inside)", percentage: 95, value: "38 / 40" },
      { label: "Conference Rooms Held by Recurring Ghosts", percentage: 84, value: "84%" },
      { label: "Hot-Desk Musical Chairs Oversubscription", percentage: 78, value: "118%" },
      { label: "Subsidized $18 Lobby Salad Adoption", percentage: 19, value: "19%" },
    ],
    heroCaption: "Employees competing for every 100 open-plan hot desks on Tuesdays",
    heroDelta: "+32% Friction",
    heroLabel: "HQ Desk Ratio",
    heroValue: "118%",
    kicker: "Facilities Optimization",
    layout: "bigStat",
    speakerNotes:
      "headquarters utilization hits one hundred eighteen percent every tuesday during hot desk musical chairs. we also keep the floor at sixty four degrees so executives in heavy wool suits stay comfortable.",
    theme: "navy",
    title: "HQ Workspace Utilization Audit",
  },
  {
    bottomLine:
      "Our crisis playbook replaces panic with soothing buzzwords before Tuesday's cheerful LinkedIn post.",
    centerLabel: "PR SHIELD",
    kicker: "Reputation Management",
    layout: "flywheel",
    quadrants: [
      {
        description: 'State "we take this matter very seriously"',
        heading: "Acknowledge",
        owner: "Legal",
        tag: "Step A",
      },
      {
        description: 'Call outage an "unscheduled maintenance window"',
        heading: "Reframe",
        owner: "Comms",
        tag: "Step B",
      },
      {
        description: 'Cite "unprecedented macroeconomic headwinds"',
        heading: "Deflect",
        owner: "IR Desk",
        tag: "Step C",
      },
      {
        description: "Publish an inspiring leadership carousel",
        heading: "Move On",
        owner: "Social",
        tag: "Step D",
      },
    ],
    speakerNotes:
      "whenever an outage hits, our crisis playbook keeps shareholders calm. we reframe any disaster as unscheduled maintenance, blame global headwinds, and post an inspiring leadership carousel by tuesday morning.",
    theme: "navy",
    title: "Proactive Stakeholder Messaging",
  },
  {
    bottomLine: "Halfway mark reached // Please silence laptops, we can hear Slack pings",
    highlights: [
      "Cloud Boomerang Plan",
      "Mandatory E-Learning",
      "SaaS License Bloat",
    ],
    kicker: "Halfway Checkpoint // Stretch Your Wrists",
    layout: "title",
    presenterLine: "Apex Trust Global // Macro Resilience Track",
    speakerNotes:
      "congratulations on reaching our halfway checkpoint, navigating macro headwinds. please stretch your wrists and mute those laptops, because we can definitely hear every single chat ping from up here.",
    subtitle:
      "Turning Ambiguous Market Uncertainties Into Exciting Buzzword Opportunities",
    tag: "Please Mute Laptops (We Can Hear Slack Pings)",
    theme: "charcoal",
    title: "Part III: Navigating Macro Headwinds",
  },
  {
    bottomLine:
      "We spent four years migrating to the cloud so we could triumphantly migrate back on-prem as 'Hybrid'.",
    kicker: "Execution Horizon",
    layout: "roadmap",
    speakerNotes:
      "our five year cloud journey delivered rich operational learnings. after picking the vendor with the nicest golf trip and briefly breaking payroll in ohio, we moved the database back to the basement and called it hybrid.",
    steps: [
      {
        deliverables: [
          "Pay consultants to audit servers",
          "Receive 200-page deck saying 'Cloud'",
        ],
        heading: "Discovery",
        owner: "Arch Board",
        phase: "Y1",
      },
      {
        deliverables: [
          "Compare 11 identical SaaS demos",
          "Pick vendor with best golf trip",
        ],
        heading: "Vendor RFP",
        owner: "Procurement",
        phase: "Y2",
      },
      {
        deliverables: [
          "Break Ohio payroll for 400 staff",
          "Declare pilot 'rich in learnings'",
        ],
        heading: "Pilot",
        owner: "Infra Ops",
        phase: "Y3",
      },
      {
        deliverables: [
          "Move core DB back to basement",
          "Rebrand architecture as Hybrid",
        ],
        heading: "Scale",
        owner: "CTO Office",
        phase: "Y4+",
      },
    ],
    theme: "charcoal",
    title: "5-Year Cloud Migration Journey",
  },
  {
    bottomLine:
      "92% of compliance training happens in the final 4 hours of Day 30 with browser tabs muted.",
    centerLabel: "Quiz Speed",
    centerValue: "4.2m",
    kicker: "Risk Mitigation",
    layout: "donutChart",
    noteBody:
      "Guessing option 'C' three consecutive times remains our fastest path to world-class regulatory governance.",
    noteHeading: "Learning Science Insight",
    segments: [
      {
        detail: "Completed on Day 30 at 4:55 PM",
        label: "Final-Hour Panic",
        percentage: 68,
      },
      {
        detail: "Played muted on second monitor",
        label: "Audio Muted",
        percentage: 21,
      },
      {
        detail: "Escalated to manager's manager",
        label: "Overdue Escalation",
        percentage: 8,
      },
      {
        detail: "Actually read the policy PDF",
        label: "Genuine Readers",
        percentage: 3,
      },
    ],
    speakerNotes:
      "compliance training velocity hit a record four minute average this year. nearly everyone finishes muted at four fifty five on the final day, proving option c remains our strongest governance tool.",
    theme: "charcoal",
    title: "Annual Mandatory E-Learning Velocity",
  },
  {
    bottomLine:
      "All difficult town-hall questions are routed safely into the 'Let's Take That Offline' Bermuda Triangle.",
    kicker: "Employee Voice",
    layout: "comparison",
    leftColumn: {
      footer: "Upvoted by 1,400 Staff on Slido",
      heading: "Submitted Question",
      points: [
        '"Are more layoffs planned before Q2?"',
        '"Why did executive bonuses double this year?"',
        '"When will the broken elevator get fixed?"',
        '"Why did free oat milk vanish overnight?"',
      ],
    },
    rightColumn: {
      footer: "Delivered With Warm 32-Tooth Smile",
      heading: "Live Executive Answer",
      points: [
        '"Great question—we are focused on agility!"',
        '"Let us take that one offline with HR."',
        '"Love the passion! Next pre-screened one?"',
        '"We are leaning into hydration simplicity."',
      ],
    },
    speakerNotes:
      "we pride ourselves on transparent two way dialogue at every town hall. when staff ask about bonuses or missing oat milk, we smile warmly and route the question straight into the offline triangle.",
    theme: "charcoal",
    title: "Transparent Two-Way Dialogue",
  },
  {
    bottomLine:
      "Nine approval signatures are needed to buy a $29 HDMI cable, yet a $400K SaaS tool auto-renewed silently.",
    kicker: "Procurement Synergy",
    layout: "kpiGrid",
    metrics: [
      {
        delta: "Net-30*",
        footnote: "Interpreted poetically",
        isPositive: false,
        label: "Invoice Cycle",
        value: "14 wks",
      },
      {
        delta: "+3 VPs",
        footnote: "For one $29 HDMI cable",
        isPositive: false,
        label: "Sign-Off Steps",
        value: "9",
      },
      {
        delta: "All Red",
        footnote: "All doing worse Excel",
        isPositive: false,
        label: "Overlap Tools",
        value: "47",
      },
      {
        delta: "Not Me",
        footnote: 'Everyone says "that is Ops"',
        isPositive: false,
        label: "Admin Owners",
        value: "0",
      },
      {
        delta: "+36 mo",
        footnote: "Missed cancel window by 1d",
        isPositive: false,
        label: "Auto-Renewals",
        value: "$1.8M",
      },
      {
        delta: "100%",
        footnote: "PDF forms printed & scanned",
        isPositive: true,
        label: "Digital Intake",
        value: "Paper",
      },
    ],
    speakerNotes:
      "procurement keeps tight control over every dollar. it takes nine signatures to approve a twenty nine dollar cable, while forty seven overlapping tools quietly auto renew for another three years.",
    theme: "charcoal",
    title: "Vendor Consolidation Scorecard",
  },
  {
    bottomLine:
      "The only thing more bloated than our SaaS spend is our stack of licenses nobody remembers buying.",
    badge: "+520% Unused Seats",
    bars: [
      { label: "CRM", percentage: 34, valueLabel: "$410K" },
      { label: "BI", percentage: 49, valueLabel: "$620K" },
      { label: "ERP", percentage: 63, valueLabel: "$890K" },
      { label: "HCM", percentage: 76, valueLabel: "$1.1M" },
      { label: "AI", percentage: 90, valueLabel: "$1.7M" },
      { label: "Misc", percentage: 98, valueLabel: "$2.4M" },
    ],
    callouts: [
      {
        body: "Zero employees know who holds the master admin login",
        heading: "Key Finding",
        metric: "0 Logins",
      },
      {
        body: "Auto-renewed for 36 more months yesterday at noon",
        heading: "Contract Alert",
        metric: "Locked",
      },
    ],
    chartLabel: "Annual SaaS Spend on Dormant Enterprise Seats",
    kicker: "CapEx Allocation",
    layout: "barChart",
    speakerNotes:
      "our software portfolio keeps growing faster than anyone can count. nobody remembers who holds the master admin login, and our largest dormant contract helpfully auto renewed yesterday at noon.",
    targetLabel: "Actual Usage",
    targetPercent: 22,
    theme: "charcoal",
    title: "Enterprise Software License Growth",
  },
  {
    bottomLine:
      "Open-door accessibility works best behind six weeks of calendar screening and an intake form.",
    attribution: "EVP of Organizational Harmony",
    contextPoints: [
      "Calendar permanently blocked with 'Strategic Focus'",
      "Assistant redirects all inquiries to a SharePoint FAQ",
      "Won 'Most Approachable Leader' in internal poll",
    ],
    kicker: "Leadership Accessibility",
    layout: "quote",
    quote:
      "My door is always open—provided you submit an intake form, align with my chief of staff, and book a 15-minute slot six weeks in advance.",
    roleBadge: "Executive Memo",
    speakerNotes:
      "leadership stays radically accessible across every floor. my door is always wide open, as long as you file an intake form and reserve a fifteen minute slot six weeks in advance.",
    theme: "charcoal",
    title: "Radical Transparency at Every Level",
  },
  {
    bottomLine:
      "Our agile transformation added 16 hours of weekly Scrum rituals to a strict waterfall deadline.",
    kicker: "Delivery Governance",
    layout: "quadrantPlot",
    points: [
      { label: "Actual Coding", x: 18, y: 82 },
      { label: "45m Standup", x: 76, y: 24 },
      { label: "Story Point Debate", x: 84, y: 18 },
      { label: "Backlog Grooming", x: 68, y: 36 },
      { label: "Sprint Retro", x: 54, y: 44 },
      { isHighlight: true, label: "META-SYNC (US)", x: 88, y: 88 },
    ],
    quadrantLabels: {
      bottomLeft: "Ignored Engineering",
      bottomRight: "Calendar Black Holes",
      topLeft: "Suspiciously Useful",
      topRight: "Peak Ceremony Theater",
    },
    speakerNotes:
      "our agile transformation brought sixteen glorious hours of weekly scrum rituals to a rigid waterfall deadline. actual coding stays neatly tucked away while our meta sync dominates peak ceremony theater.",
    theme: "charcoal",
    title: "Agile Ceremony Value Distribution",
    xAxisLabel: "Hours Consumed Per Sprint →",
    yAxisLabel: "Executive Visibility Score →",
  },
  {
    bottomLine:
      "Four layers of review ensure every simple software patch takes nine weeks to ship on Friday at 4:59 PM.",
    kicker: "Release Pipeline",
    layout: "funnel",
    speakerNotes:
      "four thorough review layers protect every release. a fifteen minute bug fix waits eleven days for committee review, pivots after a podcast, ships friday at five, and rolls back five minutes later.",
    stages: [
      {
        annotation: "Urgent hotfix written in 15 minutes",
        count: "100%",
        label: "Code Ready",
        widthPercent: 100,
      },
      {
        annotation: "Waits 11 days for Change Advisory Board",
        count: "62%",
        label: "CAB Review",
        widthPercent: 80,
      },
      {
        annotation: "Paused because VP heard a tech podcast",
        count: "28%",
        label: "Scope Pivot",
        widthPercent: 58,
      },
      {
        annotation: "Deployed Friday 4:59 PM, rolled back 5:04 PM",
        count: "4%",
        label: "Prod Ship",
        widthPercent: 38,
      },
    ],
    theme: "charcoal",
    title: "Agile Waterfall Release Velocity",
  },
  {
    bottomLine:
      "Employees gain priceless exposure from formatting slides at midnight—way better than inflation raises.",
    kicker: "Talent Acquisition",
    layout: "comparison",
    leftColumn: {
      footer: "Posted on LinkedIn With Rocket Emojis",
      heading: "Job Posting Copy",
      points: [
        '"Fast-paced, entrepreneurial environment"',
        '"Wear many hats with limitless growth"',
        '"Competitive total rewards package"',
        '"Dynamic, collaborative team culture"',
      ],
    },
    rightColumn: {
      footer: "Discovered by Week Two",
      heading: "Actual Day-to-Day",
      points: [
        "Everything is on fire and undocumented",
        "Three full-time jobs for one mid-level band",
        "Free branded water bottle (BPA-curious)",
        "Endless Slack pings during your dentist visit",
      ],
    },
    speakerNotes:
      "our recruiting copy translates smoothly into day to day reality. wearing many hats means doing three jobs at once, and competitive total rewards include a complimentary branded water bottle.",
    theme: "charcoal",
    title: "Decoding Modern Career Opportunities",
  },
  {
    bottomLine:
      "Our Change Management Org guarantees nobody gets confused—because nobody knows who approves anything.",
    children: [
      {
        headcount: "5 Leads",
        note: "Writes emails about upcoming changes",
        role: "Comms Pod",
        title: "Change Narrator",
      },
      {
        headcount: "6 Coaches",
        note: "Runs icebreakers on Miro boards",
        role: "Vibe Pod",
        title: "Agility Sherpa",
      },
      {
        headcount: "4 Analysts",
        note: "Surveys whether people like change",
        role: "Pulse Pod",
        title: "Sentiment Lead",
      },
    ],
    kicker: "Transformation Office",
    layout: "orgChart",
    root: {
      note: "Presents slides explaining why the last re-org failed",
      role: "Change Sponsor",
      title: "SVP of Re-Org Continuity",
    },
    speakerNotes:
      "our change enablement spine prevents confusion during constant restructuring. change narrators email about upcoming shifts while agility sherpas run upbeat icebreakers to explain why the last reorganization failed.",
    theme: "charcoal",
    title: "Dedicated Change Enablement Spine",
  },
  {
    bottomLine: "Final 10 slides // Hallway catering has been aggressively cleared",
    highlights: [
      "Napa Retreat ROI",
      "Acronym Inflation",
      "Mandatory Next Steps",
    ],
    kicker: "Supplemental Alignment // 10 Slides Left",
    layout: "title",
    presenterLine: "Apex Trust Global // Executive Endurance Round",
    speakerNotes:
      "welcome to the mandatory appendix for our final ten slides. please stay seated because facilities already cleared the hallway catering, and the fonts are about to get even smaller.",
    subtitle:
      "Even Smaller Fonts, Bigger Buzzwords, and Increasingly Dubious Footnotes",
    tag: "Catering Has Been Cleared From Hallway",
    theme: "forest",
    title: "Part IV: Mandatory Appendix",
  },
  {
    bottomLine:
      "Spending $480K in Napa produced a 3-word motto and two mild trust-fall ankle sprains.",
    breakdown: [
      { label: "Vineyard Keynote & Sommelier Strategy", percentage: 54, value: "$259K" },
      { label: "Executive Mindfulness Yurt Rental", percentage: 26, value: "$125K" },
      { label: "Custom Embroidered Patagonia Vests", percentage: 14, value: "$67K" },
      { label: "Actual Whiteboard Markers & Notes", percentage: 6, value: "$29K" },
    ],
    heroCaption: "Total Q3 offsite investment classified cleanly under 'R&D'",
    heroDelta: "1 New Motto",
    heroLabel: "Napa Retreat Spend",
    heroValue: "$480K",
    kicker: "Leadership Alignment",
    layout: "bigStat",
    speakerNotes:
      "our leadership retreat in napa delivered extraordinary value under research and development. for just four hundred eighty thousand dollars, we rented a mindfulness yurt, bought matching vests, and coined a three word motto.",
    theme: "forest",
    title: "Q3 Offsite Strategic Deliverables",
  },
  {
    bottomLine:
      "Nothing says 'data-driven' like deciding the answer during a morning jog and cropping the y-axis.",
    centerLabel: "DATA DRIVEN",
    kicker: "Analytics Center of Excellence",
    layout: "flywheel",
    quadrants: [
      {
        description: "Exec picks conclusion during 6 AM Peloton ride",
        heading: "Decide",
        owner: "C-Suite",
        tag: "Step 1",
      },
      {
        description: "Analysts dig until one sub-segment agrees",
        heading: "Harvest",
        owner: "BI Team",
        tag: "Step 2",
      },
      {
        description: "Crop y-axis so +0.4% looks like Everest",
        heading: "Polish",
        owner: "Deck Ops",
        tag: "Step 3",
      },
      {
        description: 'Solemnly declare "the data spoke for itself"',
        heading: "Declare",
        owner: "Boardroom",
        tag: "Step 4",
      },
    ],
    speakerNotes:
      "nothing proves we are data driven like choosing the answer during a morning bike ride. analysts then hunt for one agreeing metric, crop the chart nicely, and declare the data spoke for itself.",
    theme: "forest",
    title: "The Evidence-Based Decision Cycle",
  },
  {
    bottomLine:
      "Our internal glossary was retired in 2025 after nobody could agree what 'KPI' stands for.",
    centerLabel: "Jargon %",
    centerValue: "94%",
    kicker: "Corporate Linguistics",
    layout: "donutChart",
    noteBody:
      "Achieved historic density milestone by successfully nesting three undefined acronyms inside a single slide title.",
    noteHeading: "Communication Excellence",
    segments: [
      {
        detail: "BPR, QBR, OKR, EOD, COB, FTE",
        label: "3-Letter Acronyms",
        percentage: 42,
      },
      {
        detail: "Boil the ocean, double-click, circle back",
        label: "Action Idioms",
        percentage: 31,
      },
      {
        detail: "Synergy, leverage, holistic, paradigm",
        label: "Filler Buzzwords",
        percentage: 21,
      },
      {
        detail: "Plain, understandable English",
        label: "Actual Meaning",
        percentage: 6,
      },
    ],
    speakerNotes:
      "internal memos hit a historic ninety four percent jargon density this quarter. we even retired our glossary after nobody in leadership could agree on what our favorite three letter acronyms stand for.",
    theme: "forest",
    title: "Internal Memo Composition Audit",
  },
  {
    bottomLine:
      "Banning Notepad while taping the vault Wi-Fi password to reception keeps everyone properly confused.",
    columns: ["Endpoint Action", "Risk Tier", "IT Policy", "Enforcement"],
    kicker: "IT Governance",
    layout: "dataTable",
    rows: [
      {
        cells: ["Install PDF Dark Mode", "Critical", "Permabanned", "Instant Lock"],
        status: "blocked",
        statusLabel: "Blocked",
      },
      {
        cells: ["Copy Text to Notepad", "High", "Ticket Needed", "VP Sign-Off"],
        status: "atRisk",
        statusLabel: "Flagged",
      },
      {
        cells: ["Root Pass on Sticky Note", "Low*", "Reception Desk", "Honour System"],
        status: "onTrack",
        statusLabel: "Allowed",
      },
      {
        cells: ["Vault Creds on Speaker Net", "Negligible*", "Legacy Bridge", "Auto-Accept"],
        status: "vibing",
        statusLabel: "Active",
      },
      {
        cells: ["Macro From Unknown PDF", "Medium", "Click Allow", "Self-Service"],
        status: "onTrack",
        statusLabel: "Cleared",
      },
    ],
    speakerNotes:
      "our endpoint rules keep everyone safely on their toes. copying text into notepad requires executive sign off, while vault credentials on the speaker network stay conveniently active on the honor system.",
    theme: "burgundy",
    title: "Modernizing Endpoint Friction Rules",
  },
  {
    bottomLine:
      "True executive balance means unplugging completely after finishing the 7 AM Monday deck on Sunday.",
    attribution: "Chief Wellness & Output Officer",
    contextPoints: [
      "Sent Friday at 5:47 PM with 'High Importance' flag",
      "Includes link to 3-minute desk breathing video",
      "Attendance at Monday 6:45 AM dry-run is mandatory",
    ],
    kicker: "Wellness & Resilience",
    layout: "quote",
    quote:
      "We strongly encourage everyone to unplug completely over the weekend, right after finishing the urgent board deck due Monday at 7:00 AM.",
    roleBadge: "Internal Memo #409",
    speakerNotes:
      "we care deeply about sustainable energy and healthy boundaries. please unplug completely all weekend, right after you finish the urgent board deck due monday at seven sharp.",
    theme: "burgundy",
    title: "Protecting Sustainable Energy",
  },
  {
    bottomLine:
      "Capital stewardship prioritizes high-visibility lobby sculptures over chairs with all five wheels.",
    kicker: "Resource Stewardship",
    layout: "comparison",
    leftColumn: {
      footer: "Status: Pushed to FY2029",
      heading: "Deprioritized (Low-Impact)",
      points: [
        "Inflation-adjusted employee compensation",
        "Fixing the 1998 core server held up by tape",
        "Replacing office chairs missing two wheels",
        "Repairing the 4th-floor ice machine",
      ],
    },
    rightColumn: {
      footer: "Status: Fast-Tracked Immediately",
      heading: "Greenlit (High-Visibility)",
      points: [
        "Shifting our brand navy darker by 2%",
        "Executive mindfulness yurt retreat",
        "Custom corporate anthem in Dolby Atmos",
        "3D holographic lobby mission statement",
      ],
    },
    speakerNotes:
      "smart capital stewardship prioritizes high visibility wins over boring maintenance. we deferred replacing broken office chairs so we could fast track a corporate anthem in full surround sound.",
    theme: "burgundy",
    title: "Strategic Capital Prioritization",
  },
  {
    bottomLine:
      "Live room sensors confirm 84% blank stares—our strongest indicator of deep intellectual reflection.",
    kicker: "Keynote Telemetry",
    layout: "kpiGrid",
    metrics: [
      {
        delta: "+12%",
        footnote: "Read as deep thought",
        isPositive: true,
        label: "Blank Stares",
        value: "84%",
      },
      {
        delta: "Stealth",
        footnote: "Disguised as coughing",
        isPositive: false,
        label: "Hidden Yawns",
        value: "19",
      },
      {
        delta: "Urgent",
        footnote: "Typed under table",
        isPositive: true,
        label: "Silent Emails",
        value: "412",
      },
      {
        delta: "100%",
        footnote: "On every bold chart",
        isPositive: true,
        label: "Head Nods",
        value: "Sync",
      },
      {
        delta: "0%",
        footnote: "Left on presenter clicker",
        isPositive: false,
        label: "Attention Left",
        value: "2 min",
      },
      {
        delta: "5 / 5",
        footnote: "Pre-selected on form",
        isPositive: true,
        label: "Target Survey",
        value: "100%",
      },
    ],
    speakerNotes:
      "live room sensors show eighty four percent blank stares, confirming deep intellectual reflection across the table. thank you for hiding your yawns so politely while typing four hundred urgent emails under your laps.",
    theme: "burgundy",
    title: "Live Audience Engagement Audit",
  },
  {
    bottomLine:
      "Every slide in this deck will be recycled in March by Find-and-Replacing 'Q4' with 'Q1'.",
    centerLabel: "FOREVER DECK",
    circles: [
      {
        detail: "Email 94MB PDF to all 8,000 staff at 5 PM",
        label: "Distribute",
      },
      {
        detail: "Bury in unsearchable SharePoint subfolder",
        label: "Archive",
      },
      {
        detail: 'Swap "Q4" to "Q1" and present again',
        label: "Recycle",
      },
    ],
    kicker: "Change Activation",
    layout: "venn",
    speakerNotes:
      "rest assured this ninety four megabyte deck will live on forever. after burying it inside an unsearchable folder tonight, we will simply swap fourth quarter to first quarter and present it again in march.",
    theme: "burgundy",
    title: "How This Deck Lives On Forever",
  },
  {
    bottomLine:
      "Thank you for your bandwidth; please scan the QR code and submit a mandatory 5/5 rating.",
    highlights: [
      "Cascade to Direct Reports",
      "Boil Ocean in Q1",
      "Hold Hard Questions",
    ],
    kicker: "Thank You For Your Bandwidth // End of Deck",
    layout: "title",
    presenterLine: "Apex Trust Global // End of Deck — Slide 50 of 50",
    speakerNotes:
      "that wraps all fifty slides of pure enterprise alignment. please hold any difficult questions until after the merger, scan the screen to rate this keynote five out of five, and let me slip quietly out the side door.",
    subtitle: "(Please Hold All Difficult Questions Until After the Merger)",
    tag: "Please Scan QR Code to Rate This Keynote 5/5",
    theme: "teal",
    title: "Questions, Comments, or Synergy?",
  },
];
