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

// Complete 50-slide generic, dense, deadpan Turkish corporate keynote deck across 14 layouts and 5 themes.
export const presentationSlides: PresentationSlide[] = [
  {
    bottomLine: "Zorunlu Ç4 Hizalanma Oturumu // Kayıt Aktif",
    highlights: [
      "50 Yoğun Slayt",
      "Sıfır Tuvalet Molası",
      "%100 İleriye Dönük",
    ],
    kicker: "Ç4 Kurumsal Sunum // Yönetim Kurulu A",
    layout: "title",
    presenterLine: "Sunan: Stratejik Optimizasyon Ofisi",
    speakerNotes:
      "günaydın yönetim kurulu. sürdürülebilir mükemmellikte sinerji yaratma konulu elli slaytlık derin dalışımıza hoş geldiniz. arkanıza yaslanın çünkü sıfır tuvalet molası ile konuşacak tonla tamamen normal işimiz var.",
    subtitle:
      "Önümüzdeki Dönemde Katma Değer Paradigmalarını Kaldıraçlamaya Yönelik Bütünsel Derin Dalış",
    tag: "Gizli — Dağıtmayın (Hatta Okumayın)",
    theme: "teal",
    title: "Ölçekte Sürdürülebilir Mükemmellik Sinerjisi",
  },
  {
    bottomLine:
      "Hedef bitiş 16:00; gerçekçi bitiş projektör ampulü ne zaman patlarsa.",
    kicker: "Yönetici Özeti",
    layout: "roadmap",
    speakerNotes:
      "önce projektör ampulü patlamadan şu hizalanma gündemimizde bir hizalanıp netleşelim. gece yarısı atılan ön okumaya döneceğiz, yukarı bakan on dokuz grafiğe bakıp bu toplantı hakkında yeni bir toplantı ayarlayacağız.",
    steps: [
      {
        deliverables: [
          "23:58'de atılan ön okumayı aç",
          "Ekranımın göründüğünü teyit et",
        ],
        heading: "Seviye Eşitle",
        owner: "Özel Kalem",
        phase: "01",
      },
      {
        deliverables: [
          "Ç3 otopark maddelerini aç",
          "Hepsini Ç1 otoparkına aktar",
        ],
        heading: "Fikir Üret",
        owner: "Strateji Ops",
        phase: "02",
      },
      {
        deliverables: [
          "Yukarı bakan 19 grafiğe bak",
          "6 punto 14 şerhi görmezden gel",
        ],
        heading: "Optimize Et",
        owner: "FP&A Masası",
        phase: "03",
      },
      {
        deliverables: [
          "Belirsiz işlere sorumlu ata",
          "Bu toplantı için toplantı ayarla",
        ],
        heading: "Yayılım Yap",
        owner: "Tüm Ekip",
        phase: "04",
      },
    ],
    theme: "teal",
    title: "Gündem: Hizalanma Üzerine Hizalanmak",
  },
  {
    bottomLine:
      "Eylül ayında beklentileri sessizce düşürdükten sonra tüm KPI'lar hedefleri aştı.",
    kicker: "Temel Performans Göstergeleri",
    layout: "kpiGrid",
    metrics: [
      {
        delta: "+4.2%",
        footnote: "Doğrulanmamış iç tahmin",
        isPositive: true,
        label: "Sinerji Endeksi",
        value: "%104,2",
      },
      {
        delta: "+1.9x",
        footnote: "Toplantı başına toplantı",
        isPositive: true,
        label: "Hizalanma Oranı",
        value: "4,8x",
      },
      {
        delta: "0 Açılma",
        footnote: "Dolaşımdaki PDF ekleri",
        isPositive: false,
        label: "Atılan Sunum",
        value: "19,4B",
      },
      {
        delta: "%100",
        footnote: "Hukuk kendi kendini onayladı",
        isPositive: true,
        label: "Denetim Havası",
        value: "A++",
      },
      {
        delta: "-%18",
        footnote: "Ücretsiz kahve kalitesi düştü",
        isPositive: true,
        label: "Mutfak Gideri",
        value: "$14K",
      },
      {
        delta: "+42",
        footnote: "Yeni tanımsız kısaltmalar",
        isPositive: false,
        label: "Jargon Sayısı",
        value: "318",
      },
    ],
    speakerNotes:
      "eylül ayında beklentileri sessizce düşürdükten sonra üçüncü çeyrek karnemiz harika görünüyor. hukuk ekibi denetim havamıza tam not verdi ve mutfak kahvesini kalitesizleştirmek on dört bin dolar tasarruf sağladı.",
    theme: "teal",
    title: "Ç3 Kurumsal Etki Karnesi",
  },
  {
    bottomLine:
      "Kurul mutabakatı, vaktimizin gerçek çıktı riskine girmek yerine işi konuşarak geçtiğini doğruluyor.",
    centerLabel: "Haftalık Saat",
    centerValue: "42,5s",
    kicker: "Zaman Dağılımı Etüdü",
    layout: "donutChart",
    noteBody:
      "Günlük derin odaktan 11 dakika kısarak personel fazladan iki hizalanma toplantısına yer açtı.",
    noteHeading: "Verimlilik Atılımı",
    segments: [
      {
        detail: "Durum toplantısı hakkında durum toplantısı",
        label: "Hizalanma Sync'leri",
        percentage: 44,
      },
      {
        detail: "PowerPoint'te kutuları 2px kaydırma",
        label: "Sunum Makyajı",
        percentage: 28,
      },
      {
        detail: '"Önceki mailimde belirttiğim üzere"',
        label: "Gelen Kutusu Savunması",
        percentage: 21,
      },
      {
        detail: "Asıl görev tanımı kapsamındaki iş",
        label: "Gerçek İş",
        percentage: 7,
      },
    ],
    speakerNotes:
      "bu zaman dağılımı ekiplerimizin haftanın yüzde doksan üçünü gerçek iş riskine girmeden iş hakkında konuşarak geçirdiğini kanıtlıyor. derin odaktan on bir dakika kesmek yepyeni iki durum toplantısı açtı.",
    theme: "teal",
    title: "Yüksek Değerli Zaman Nereye Gidiyor?",
  },
  {
    bottomLine:
      "Grafiğin sağ tarafı soldan epey uzun, bu da Ç4 prim havuzumuzu eksiksiz doğruluyor.",
    badge: "+%318 Öngörü",
    bars: [
      { label: "Ç1", percentage: 22, valueLabel: "2,1" },
      { label: "Ç2", percentage: 33, valueLabel: "3,4" },
      { label: "Ç3", percentage: 46, valueLabel: "4,9" },
      { label: "Ç4", percentage: 61, valueLabel: "6,8" },
      { label: "Ç1T", percentage: 78, valueLabel: "9,2" },
      { label: "Ç2T", percentage: 96, valueLabel: "14,1" },
    ],
    callouts: [
      {
        body: "Y ekseni birimleri yönetici netliği için bilerek silindi",
        heading: "Metodoloji",
        metric: "R² = 0,11",
      },
      {
        body: "Tahmin sıfır rakip ve sonsuz talep varsayar",
        heading: "Ana Varsayım",
        metric: "%100 Boğa",
      },
    ],
    chartLabel: "Sinerji Birimi (Hisler Düzeltilmiş)",
    kicker: "Makro Görünüm",
    layout: "barChart",
    speakerNotes:
      "net şekilde gördüğünüz gibi sağdaki çubuklar soldakilerden çok daha uzun. yönetici netliği için eksen etiketlerini kaldırdık ve bu tablo dördüncü çeyrek prim havuzumuzu tamamen doğruluyor.",
    targetLabel: "İddialı Hedef",
    targetPercent: 72,
    theme: "teal",
    title: "Durdurulamaz Yükseliş İvmesi",
  },
  {
    bottomLine:
      "İki ekseni de kendi broşürümüzü övmek için uydurduğumuzda hiçbir rakip yaklaşamıyor.",
    kicker: "Rekabet Ortamı",
    layout: "quadrantPlot",
    points: [
      { label: "Eski Banka A.Ş.", x: 22, y: 26 },
      { label: "Bölgesel Finans", x: 34, y: 42 },
      { label: "FinTek Girişimi", x: 64, y: 31 },
      { label: "Küresel MegaHold", x: 46, y: 63 },
      { label: "Niş Rakip", x: 24, y: 74 },
      { isHighlight: true, label: "APEX TRUST (BİZ)", x: 84, y: 86 },
    ],
    quadrantLabels: {
      bottomLeft: "Zorlanan Dinozorlar",
      bottomRight: "Kafası Karışık Yıkıcılar",
      topLeft: "Sıkıcı Eskiler",
      topRight: "Vizyoner Sinerji Liderleri",
    },
    speakerNotes:
      "özel sihirli kadranımız apex trust markasını tam olarak vizyoner liderler köşesine yerleştiriyor. iki ekseni de broşürümüzü övmek için bizzat uydurduğumuzda kimse yanımıza yaklaşamıyor.",
    theme: "teal",
    title: "Özel Sihirli Kadran Konumlandırması",
    xAxisLabel: "Gülmeden 'Sinerji' Diyebilme Yeteneği →",
    yAxisLabel: "Slayt Üretme Hızı →",
  },
  {
    bottomLine:
      "Statik kaosu bulut tabanlı kaosa çevirmek aylık abonelik faturalarında 10 kat sıçrama sağladı.",
    kicker: "Organizasyonel Dönüşüm",
    layout: "comparison",
    leftColumn: {
      footer: "Not: C- (Kabul Edilemez)",
      heading: "Eski Düzen (Modası Geçmiş)",
      points: [
        "E-posta eki olarak atılan statik Excel dosyaları",
        "4 harfli kısaltma olmadan çalışan personel",
        "18 dakikayı aşan denetimsiz öğle araları",
        "3 dakikalık tek sohbette çözülen sorunlar",
      ],
    },
    rightColumn: {
      footer: "Not: A+ (Sınıfının En İyisi)",
      heading: "Gelecek Düzen (Cesur)",
      points: [
        "14 Slack kanalına linklenen bulut tabloları",
        "Her e-postada zorunlu özel çerçeve kullanımı",
        "Asenkron masa başı besin optimizasyonu",
        "5 yürütme komitesine yükseltilen sorunlar",
      ],
    },
    speakerNotes:
      "eski statik kaosu cesurca on dört sohbet kanalına dağılmış bulut tabanlı kaosa dönüştürüyoruz. sorunları üç dakikada çözmek yerine artık beş farklı yürütme komitesine aktarıyoruz.",
    theme: "teal",
    title: "Silolardan Senkronize Silolara Geçiş",
  },
  {
    bottomLine:
      "Aksiyon maddesi: İbrenin teknik olarak ne olduğunu tanımlamak için bir alt komite kur.",
    attribution: "Dönüşüm Başkanı, Ç2 Kampı (Uludağ)",
    contextPoints: [
      "$19.000 tutarındaki dağ evi kahvaltısından sonra söylendi",
      "45 saniye boyunca zorunlu ayakta alkış aldı",
      "Anında 8.000 polyester yaka ipine basıldı",
    ],
    kicker: "Kutup Yıldızı Felsefesi",
    layout: "quote",
    quote:
      "Biz sadece ibreyi oynatmayız. İbrenin yer değiştirmesi gerekip gerekmediğini değerlendirmek için çapraz fonksiyonlu bir çalışma grubu toplarız.",
    roleBadge: "Üst Yönetim Vizyonu",
    speakerNotes:
      "dönüşüm başkanımız uludağdaki on dokuz bin dolarlık kahvaltıdan sonra felsefemizi harika özetledi. bir çalışma grubu ibrenin oynaması gerekip gerekmediğine karar vermeden asla ibreyi oynatmayız.",
    theme: "teal",
    title: "Yol Gösterici Stratejik İlke",
  },
  {
    bottomLine:
      "Her girişimin sessizce iptal edildiği öğleden sonraya kadar nasıl 'Yolunda' kaldığına dikkat edin.",
    columns: ["Girişim", "Sponsor", "Bütçe", "Hedef Tarih"],
    kicker: "Program Yönetişimi",
    layout: "dataTable",
    rows: [
      {
        cells: ["Proje Anka 2.0", "Büyüme GMY", "$4.8M", "Ç4 2024*"],
        status: "onTrack",
        statusLabel: "Yolunda",
      },
      {
        cells: ["Ana Defter Yenileme", "CTO Ofisi", "$19.2M", "Belirsiz (2029)"],
        status: "atRisk",
        statusLabel: "Riskli",
      },
      {
        cells: ["Yapay Zekalı Kahve", "İnovasyon Lab", "$620K", "Canlı Beta"],
        status: "vibing",
        statusLabel: "Takılıyor",
      },
      {
        cells: ["3 Nolu Asansör Tamiri", "İdari İşler", "$8.500", "Ertelendi"],
        status: "blocked",
        statusLabel: "Bloke",
      },
      {
        cells: ["Logo Laciverti +%2 Koyu", "Marka İletişim", "$1.4M", "Yayında"],
        status: "onTrack",
        statusLabel: "Yolunda",
      },
    ],
    speakerNotes:
      "portföyümüzdeki her proje sessizce iptal edildiği öğleden sonraya kadar gururla yolunda kalır. logomuz artık yüzde iki daha koyu lacivert, üç numaralı asansör ise ikinci bir emre kadar bloke durumda.",
    theme: "teal",
    title: "Ç4 Stratejik Portföy Takibi",
  },
  {
    bottomLine:
      "Gerçek rekabet avantajı, teslim tarihinin sahibini kimsenin bilmediği o minik kesişimde yaşar.",
    centerLabel: "MAKS SİNERJİ",
    circles: [
      {
        detail: "Cuma 17:30'da imkansız hedefler koymak",
        label: "Çeviklik",
      },
      {
        detail: "Yazıcı toneri için 11 imza istemek",
        label: "Uyumluluk",
      },
      {
        detail: "Eski formlara mor parıltı ikonu eklemek",
        label: "İnovasyon",
      },
    ],
    kicker: "Stratejik Kesişim Noktası",
    layout: "venn",
    speakerNotes:
      "gerçek rekabet avantajı cuma akşamı çevikliği ile yazıcı toneri için on bir imzanın kesiştiği yerde doğar. eski bir forma mor parıltı ikonu ekleyince teslim tarihinden kimin sorumlu olduğunu kimse bilmez.",
    theme: "teal",
    title: "Üç Moda Kelimenin Çarpıştığı Yer",
  },
  {
    bottomLine:
      "Arayanların %94,6'sı insana ulaşamadan hattı kapatıyor—tarihimizin en yüksek verimliliği.",
    breakdown: [
      { label: "Caz Flüt Müziğinde Telefonu Kapatanlar", percentage: 62, value: "%62" },
      { label: "'Diğer Seçenekler İçin 4'e Basın' Döngüsü", percentage: 24, value: "%24" },
      { label: "Faydasız Sohbet Botuyla Savuşturulanlar", percentage: 11, value: "%11" },
      { label: "Kazara Gerçek Temsilciye Ulaşanlar", percentage: 3, value: "%3" },
    ],
    heroCaption: "İnsan maliyeti olmadan çözülen müşteri çağrılarının oranı",
    heroDelta: "+%19,4 Yıllık",
    heroLabel: "Self-Servis Yönlendirme",
    heroValue: "%97,0",
    kicker: "Müşteri Takıntısı",
    layout: "bigStat",
    speakerNotes:
      "arayanların yüzde doksan yedisi hiç canlı temsilciye ulaşmıyor, bu verimlilik adına tarihi bir zafer. çoğu kişi dinlendirici caz flüt müziğimiz sırasında telefonu kapatıyor ve destek maliyetimiz sıfıra iniyor.",
    theme: "teal",
    title: "Sürtünmesiz Destek Sınırlandırması",
  },
  {
    bottomLine:
      "Bu 4 adımlı döngü, her projenin ölmeden önce en az 60 sayfa doküman üretmesini garanti eder.",
    centerLabel: "DEĞER ÇARKI",
    kicker: "Özel Metodoloji",
    layout: "flywheel",
    quadrants: [
      {
        description: "Cam duvara neon post-it yapıştırıp fotoğrafını çek",
        heading: "Fikir Üret",
        owner: "Tasarım Ekibi",
        tag: "Faz A",
      },
      {
        description: "Post-itleri okunmayan 60 sayfalık PDF'e dönüştür",
        heading: "Süreçleştir",
        owner: "PMO Ofisi",
        tag: "Faz B",
      },
      {
        description: "Sohbet ve mikrofonun kapalı olduğu genel toplantı yap",
        heading: "Yayılım Yap",
        owner: "İç İletişim",
        tag: "Faz C",
      },
      {
        description: "Altı ay sonra projeyi sessizce rafa kaldır",
        heading: "Rafa Kaldır",
        owner: "Hiç Kimse",
        tag: "Faz D",
      },
    ],
    speakerNotes:
      "değer döngümüz neon yapışkan notları rekor sürede okunmayan altmış sayfalık bir dosyaya çeviriyor. sohbetin kapalı olduğu tek bir genel toplantıdan sonra projeyi altı ay içinde sessizce rafa kaldırıyoruz.",
    theme: "teal",
    title: "Temel Değer Yaratma Matrisi",
  },
  {
    bottomLine:
      "Yalın 4 kademeli yönetim ağacı, her stajyerin çelişen altı amire sahip olmasını garantiler.",
    children: [
      {
        headcount: "4 Direktör",
        note: "Özetlerin haftalık özetini yazar",
        role: "Hizalanma",
        title: "Vizyon GMY",
      },
      {
        headcount: "7 Müdür",
        note: "Jira kartlarını sağa sola taşır",
        role: "Teslimat",
        title: "Hız GMY",
      },
      {
        headcount: "3 Analist",
        note: "Haftada bir gerçekten Excel açar",
        role: "Uygulama",
        title: "Değer GMY",
      },
      {
        headcount: "1 Stajyer",
        note: "Tüm bankanın canlı sistemini tutar",
        role: "Ana Ops",
        title: "Sinerji GMY",
      },
    ],
    kicker: "Organizasyon Tasarımı",
    layout: "orgChart",
    root: {
      note: "Yazı boyutunu onaylar ve Davos'a gider",
      role: "Üst Sponsor",
      title: "Baş Hizalanma Yöneticisi",
    },
    speakerNotes:
      "yalın organizasyon şemamız her stajyerin birbiriyle çelişen altı yöneticiye sahip olmasını garantiliyor. direktörlerimiz özetlerin özetini yazarken tek bir cesur stajyer sessizce tüm bankayı ayakta tutuyor.",
    theme: "teal",
    title: "Yalın Organizasyon Yapımızı Sadeleştirmek",
  },
  {
    bottomLine:
      "Sadece 14 ayda 12.000 parlak fikri bozuk tek bir intranet afişine dönüştürmeyi başardık.",
    kicker: "İnovasyon Dönüşümü",
    layout: "funnel",
    speakerNotes:
      "on iki bin parlak fikri adı değişmiş tek bir giriş butonuna dönüştüren şu inovasyon hunisine bakın. bu başyapıtı yayına almak sadece on dört ay ve üç hukuk incelemesi sürdü.",
    stages: [
      {
        annotation: "Zorunlu öneri formuyla toplandı",
        count: "12.400",
        label: "Ham Fikir",
        widthPercent: 100,
      },
      {
        annotation: "İlk hukuk ve uyum elemesinden sağ çıktı",
        count: "1.120",
        label: "Kısa Liste",
        widthPercent: 78,
      },
      {
        annotation: "Çapraz yürütme kuruluna havale edildi",
        count: "48",
        label: "Fonlanan Pilot",
        widthPercent: 58,
      },
      {
        annotation: "Adı değişmiş giriş butonu olarak çıktı",
        count: "1",
        label: "Canlıya Alındı",
        widthPercent: 38,
      },
    ],
    theme: "teal",
    title: "Beyin Fırtınasından Canlı Gerçekliğe",
  },
  {
    bottomLine:
      "CFO'muz mikrofon testinde dört kez 'Üretken Yapay Zeka' deyince hisse anında %8 yükseldi.",
    badge: "%100 YZ Komşusu",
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
        body: "Çoğunlukla parıltı ikonlu iç içe Excel EĞER formülleri",
        heading: "Ana YZ Altyapısı",
        metric: "%94 Excel",
      },
      {
        body: "Pozitif getiri bir sonraki yeniden yapılanmada",
        heading: "Geri Dönüş",
        metric: "Ç5 2028",
      },
    ],
    chartLabel: 'Bilanço Çağrısı Başına "Yapay Zeka" Geçişi',
    kicker: "İnovasyon Dikeyimiz",
    layout: "barChart",
    speakerNotes:
      "finans başkanımız mikrofon kontrolünde dört kez yapay zeka dediği an hisselerimiz yüzde sekiz fırladı. altyapımızın yüzde doksan dördü hala parıltı ikonu eklenmiş tablo formüllerinden oluşuyor.",
    targetLabel: "Sektör Moda Ort.",
    targetPercent: 64,
    theme: "teal",
    title: "Kurumsal Yapay Zeka Hazırlık Endeksi",
  },
  {
    bottomLine:
      "İzole hoparlör Wi-Fi ağımız B Kasası ile sadece masum tek bir köprü paylaşıyor (Denetime söylemeyin).",
    centerLabel: "SIFIR GÜVEN*",
    kicker: "Kurumsal Güvenlik",
    layout: "flywheel",
    quadrants: [
      {
        description: "Şifre her 90 günde bir değişir (Kis2026!)",
        heading: "Güvenlik Duvarı",
        owner: "Bilgi Güv.",
        tag: "Katman 1",
      },
      {
        description: "Mart 2019'dan beri açılmayan 400 sayfa klasör",
        heading: "Denetim İzi",
        owner: "Risk Ops",
        tag: "Katman 2",
      },
      {
        description: "İzole* (*geçici olarak B Kasası'na köprülü)",
        heading: "Hoparlör Wi-Fi",
        owner: "Ses Ekibi",
        tag: "Katman 3",
      },
      {
        description: "İsimsiz bir üçüncü parti lojistik firmasını suçla",
        heading: "Olay Planı",
        owner: "PR Kriz",
        tag: "Katman 4",
      },
    ],
    speakerNotes:
      "mevsimlik şifre değişimimizden el değmemiş denetim klasörümüze kadar güvenlik duruşumuz kusursuz. lütfen bu hoparlör ağının doğrudan b kasasına köprü kurduğunu yazan dipnotu takmayın çünkü o tamamen rutin.",
    theme: "teal",
    title: "Derinlemesine Savunma Güvenlik Duruşu",
  },
  {
    bottomLine:
      "Mutfak kahvesini kesmek $14K tasarruf sağladı, lobiye cesur bir $4.1M bronz küre fonladı.",
    badge: "-%14 Kahve Gideri",
    bars: [
      { label: "Kalem", percentage: 18, valueLabel: "$9K" },
      { label: "Yulaf S.", percentage: 35, valueLabel: "$24K" },
      { label: "Atıştırma", percentage: 52, valueLabel: "$48K" },
      { label: "Koltuk", percentage: 68, valueLabel: "$71K" },
      { label: "Isıtma", percentage: 82, valueLabel: "$94K" },
      { label: "Primler", percentage: 97, valueLabel: "$4.2M" },
    ],
    callouts: [
      {
        body: "Mutfak espressosu ılık kahverengi suyla değiştirildi",
        heading: "Hızlı Kazanım",
        metric: "-$14K/yıl",
      },
      {
        body: "Doğrudan yönetici katı mermerine yatırıldı",
        heading: "Sermaye Kullanımı",
        metric: "+$4.1M",
      },
    ],
    chartLabel: "İşletme Tasarrufu vs. Yönetici Yatırımı",
    kicker: "Marj Genişletme",
    layout: "barChart",
    speakerNotes:
      "disiplinli maliyet optimizasyonu mutfaktaki espressoyu ılık kahverengi suyla değiştirerek başlar. o on dört bin dolarlık tasarruf lobiye aldığımız dört milyon dolarlık bronz küreyi finanse etmeye gururla katkı sundu.",
    targetLabel: "Kurul Verimlilik Çizgisi",
    targetPercent: 55,
    theme: "teal",
    title: "Disiplinli Maliyet Ölçeklendirme",
  },
  {
    bottomLine:
      "Otopark arkasına dikilen üç fidan, 14 özel jetli yönetici kampını resmen telafi ediyor.",
    kicker: "Kurumsal Sorumluluk",
    layout: "kpiGrid",
    metrics: [
      {
        delta: "Güvenli",
        footnote: "Mevcut yönetim emekli olunca",
        isPositive: true,
        label: "Net-Sıfır Yılı",
        value: "2050",
      },
      {
        delta: "+%100",
        footnote: "2018 metni birebir kopyalandı",
        isPositive: true,
        label: "Geri Dönüşüm Metin",
        value: "%100",
      },
      {
        delta: "-3 syf",
        footnote: "Metin boyutu 7 puntoya indi",
        isPositive: true,
        label: "Kağıt Tasarrufu",
        value: "%42",
      },
      {
        delta: "+1 Çalı",
        footnote: "C Otoparkı arkasına dikildi",
        isPositive: true,
        label: "Karbon Denge",
        value: "3 Fidan",
      },
      {
        delta: "Yeşil",
        footnote: "Logo PDF'i RGB'ye çevrildi",
        isPositive: true,
        label: "ESG Rozeti",
        value: "Altın",
      },
      {
        delta: "14 Jet",
        footnote: "Kapsam 3 dışında tutuldu",
        isPositive: false,
        label: "Kamp Uçuşları",
        value: "Yok*",
      },
    ],
    speakerNotes:
      "bu odadaki herkes emekli olduktan hemen sonra net sıfır hedefine ulaşmaya kararlıyız. otopark arkasına diktiğimiz üç fidan liderlik kamplarına yapılan on dört özel jet uçuşunu resmen telafi ediyor.",
    theme: "teal",
    title: "Yeşil Ayak İzi Taahhüdümüz",
  },
  {
    bottomLine: "Bölüm II başlıyor // Ilık su tazelemek kesinlikle yasaktır",
    highlights: [
      "İnsan Sermayesi Enerjisi",
      "Ofise Dönüş Büyüsü",
      "Takvim Doygunluğu",
    ],
    kicker: "Bölüm Arası // Lütfen Salondan Çıkmayın",
    layout: "title",
    presenterLine: "Apex Trust Global // Stratejik İvme Bloğu",
    speakerNotes:
      "ikinci bölüme, yani mükemmelliği operasyonelleştirmeye hoş geldiniz. programın iki dakika gerisindeyiz, bu yüzden tuvalet molaları iptal edildi ve ılık su tazelemek kesinlikle yasaktır.",
    subtitle:
      "Kulağa Aşırı Pahalı Gelen Çerçevelere Olan Bağlılığımızı Derinleştirmek",
    tag: "Tuvalet Molası İptal (Programın 2 Dakika Gerisindeyiz)",
    theme: "navy",
    title: "Bölüm II: Mükemmelliği Operasyonelleştirmek",
  },
  {
    bottomLine:
      "Spontane su sebili büyüsü, 40 kişi yan yana oturup aynı Zoom çağrısına girdiğinde zirve yapar.",
    kicker: "İş Yeri Stratejisi",
    layout: "comparison",
    leftColumn: {
      footer: "Risk: Fazla Sessiz Odaklanma",
      heading: "Uzaktan Gerçeklik",
      points: [
        "Sıfır trafik stresi ve 4 saat derin çalışma",
        "Kilidi çalışan temiz ev banyosu",
        "Başında dikilen olmadan şüpheli yüksek çıktı",
        "Ekran karşısı dışında yenilen sağlıklı öğle yemeği",
      ],
    },
    rightColumn: {
      footer: "Ödül: Maksimum Görünür Mesai",
      heading: "Ofis İçi Sinerji",
      points: [
        "Açık ofis masasından yankılı Zoom çağrıları",
        "Uyanık kalmaya ayarlı parlak floresan ışık",
        "Zorunlu rahat cuma pizzası (en fazla 2 dilim)",
        "Aynı Slack'te oturmak için 45 dakika trafik",
      ],
    },
    speakerNotes:
      "spontane su sebili büyüsü, kırk çalışanın yan yana oturup aynı görüntülü toplantıya girmek için bir saat yol çekmesiyle zirve yapar. parlak floresan ışıkları ve kişi başı iki dilim pizza sınırı gibisi yok.",
    theme: "navy",
    title: "Spontane Su Sebili Büyüsünü Açığa Çıkarmak",
  },
  {
    bottomLine:
      "Hatırlatma: Pazar 20:45'te atılan 'Kısa Bir Soru' mailleri en yüksek panik hızını üretir.",
    badge: '+%640 "Not Edildi"',
    bars: [
      { label: "Pzt", percentage: 28, valueLabel: "11B" },
      { label: "Sal", percentage: 44, valueLabel: "19B" },
      { label: "Çar", percentage: 61, valueLabel: "27B" },
      { label: "Per", percentage: 75, valueLabel: "35B" },
      { label: "Cum", percentage: 96, valueLabel: "52B" },
      { label: "Paz", percentage: 86, valueLabel: "44B" },
    ],
    callouts: [
      {
        body: '"Kısa Bir Soru" başlığı ortalama 39 tümünü yanıtla aldı',
        heading: "En İyi Performans",
        metric: "39 Yanıt",
      },
      {
        body: "Konudan bihaber 3 GMY'yi mutlaka bilgiye ekle",
        heading: "En İyi Pratik",
        metric: "3+ GMY",
      },
    ],
    chartLabel: "18:00 Sonrası Atılan E-Postalar (Haftalık Hacim)",
    kicker: "İç İletişim",
    layout: "barChart",
    speakerNotes:
      "akşam eposta metriklerimiz pazar gecesi kısa bir soru başlığıyla atılan mesajlarla patlıyor. konuyla alakasız üç başkan yardımcısını bilgiye eklemek her seferinde otuz dokuz panik dolu yanıt üretiyor.",
    targetLabel: "Tükenmişlik Eşiği",
    targetPercent: 60,
    theme: "navy",
    title: "Tümünü Yanıtla Etkileşim Eğrisi",
  },
  {
    bottomLine:
      "Çan eğrisi kalibrasyonu, süper kahramanların bile tertemiz %1,8 zam almasını garanti eder.",
    kicker: "Yetenek Kalibrasyonu",
    layout: "comparison",
    leftColumn: {
      footer: "Gerçek Doğrulanmış Katkı",
      heading: "Tüm Yıl Ne Yaptın?",
      points: [
        "Bankaya tek başına $2.4M kazandırdın",
        "11 ay boyunca 3 boş kadroyu tek başına taşıdın",
        "Yılbaşı gecesi kritik sistem kesintisini çözdün",
        "Yeni işe alınan kendi müdürünü bizzat eğittin",
      ],
    },
    rightColumn: {
      footer: "Resmi İK Nihai Kararı",
      heading: "Kalibre Edilmiş Notun",
      points: [
        '"Beklentiyi Karşılar (Güçlü)" — %1,8 zam',
        '"Daha etkin delege etme gelişim alanı"',
        '"Daha fazla yönetici duruşu sergilemeli"',
        '"Terfi kapsamını gelecek dönem konuşalım"',
      ],
    },
    speakerNotes:
      "çan eğrisi kalibrasyonu her performans değerlendirmesini adil ve ilham verici kılar. bankaya iki milyon dolar kazandırıp kendi müdürünü eğitsen bile yine de tertemiz yüzde bir nokta sekiz zam alırsın.",
    theme: "navy",
    title: "Geri Bildirimi Büyümeye Dönüştürmek",
  },
  {
    bottomLine:
      "Unutmayın: Ç4 marjları %23,4'ün altına düşerse aile yemeği iptal edilir.",
    attribution: "İnsan ve Kültür Optimizasyonu GMY",
    contextPoints: [
      "%9'luk 'stratejik küçülmeden' 48 saat önce paylaşıldı",
      "Ücretsiz 14 günlük meditasyon uygulaması denemesi verildi",
      "Üst yönetim panelince %100 'İlham Verici' seçildi",
    ],
    kicker: "İnsan Sermayesi",
    layout: "quote",
    quote:
      "Apex Trust olarak biz bir aileyiz—özellikle her çeyrek performans kalibrasyonu yapan ve canı istediğinde küçülme hakkını saklı tutan türden.",
    roleBadge: "Genel Kurul Sözü",
    speakerNotes:
      "apex trust çatısı altında biz gerçekten kocaman bir aileyiz. özellikle yüzde dokuzluk stratejik küçülmeden hemen önce iki haftalık ücretsiz meditasyon denemesi dağıtan cinsten bir aile.",
    theme: "navy",
    title: "Yüksek Performanslı Bir Aileyiz",
  },
  {
    bottomLine:
      "312 Slack kanalımızın 298'i #proje-anka-final-v2-yeni varyasyonlarından oluşuyor.",
    kicker: "İş Birliği Telemetrisi",
    layout: "kpiGrid",
    metrics: [
      {
        delta: "40dk Bekle",
        footnote: 'Sadece "Selam" yazdıktan sonra',
        isPositive: false,
        label: "Mesaj Gerilimi",
        value: "14 sn",
      },
      {
        delta: "+84 Aylık",
        footnote: "2021'den beri sıfır arşiv",
        isPositive: false,
        label: "Aktif Kanal",
        value: "312",
      },
      {
        delta: "Bağlayıcı?",
        footnote: "Hukuken anlamsız onay",
        isPositive: true,
        label: "Başparmak Oranı",
        value: "%89",
      },
      {
        delta: "+420",
        footnote: "Çoğu dönen papağan",
        isPositive: true,
        label: "Özel Emoji",
        value: "4,2B",
      },
      {
        delta: "23:42",
        footnote: "Zirve 'Kısa Sync?' saati",
        isPositive: false,
        label: "Gece Bildirimi",
        value: "1.840",
      },
      {
        delta: "%99,1",
        footnote: "Aktif yeşil ışık taklitçileri",
        isPositive: true,
        label: "Fare Oynatıcı",
        value: "Elit",
      },
    ],
    speakerNotes:
      "dijital iş birliği araçlarımız üç yüz on iki aktif kanalda gece gündüz vızır vızır çalışıyor. bu kanalların çoğu proje anka final adında ve fare oynatıcı süremiz elit seviyede kalmaya devam ediyor.",
    theme: "navy",
    title: "Gerçek Zamanlı Dijital Çeviklik",
  },
  {
    bottomLine:
      "90. günde her yeni çalışan, kimsenin açılımını bilmediği kısaltmalara ikna edici biçimde baş sallar.",
    kicker: "Çalışan Yaşam Döngüsü",
    layout: "roadmap",
    speakerNotes:
      "doksan günlük uyum yolculuğumuz hevesli yeni başlayanları deneyimli kurumsal ustalara dönüştürür. atlanamayan on dokuz oltalama videosunu atlattıktan sonra müdürlerinin geçen salı istifa ettiğini öğrenirler.",
    steps: [
      {
        deliverables: [
          "BT beklerken boş duvara bak",
          "Koridorda 47 sayfa gizlilik imzala",
        ],
        heading: "1. Gün Bekleyiş",
        owner: "Yardım Masası",
        phase: "Gün 1",
      },
      {
        deliverables: [
          "19 atlanamayan oltalama videosu",
          "2016 CEO hoş geldin kaseti izle",
        ],
        heading: "Uyumluluk",
        owner: "İK Portalı",
        phase: "2. Hft",
      },
      {
        deliverables: [
          '"BPR-X2" denince kibarca onayla',
          "18 ölü kanala otomatik eklen",
        ],
        heading: "Oryantasyon",
        owner: "Ekip Rehberi",
        phase: "2. Ay",
      },
      {
        deliverables: [
          "Müdürün geçen salı istifa etti",
          "Artık Vekil GMY'ye bağlısın",
        ],
        heading: "Yeni Yapı",
        owner: "Kader",
        phase: "Gün 90",
      },
    ],
    theme: "navy",
    title: "Yeni Başlayan 90 Günlük Uyum Yolculuğu",
  },
  {
    bottomLine:
      "45 yanıtlı bir e-posta zinciri, kurumsal hukuka göre resmen 'konuyu offline'a almak' sayılır.",
    centerLabel: "SYNC DÖNGÜSÜ",
    kicker: "Verimlilik Çerçevesi",
    layout: "flywheel",
    quadrants: [
      {
        description: "Ana çağrının slaytlarına hizalanmak için 30dk çağrı",
        heading: "Ön Toplantı",
        owner: "PM Lideri",
        tag: "Adım 1",
      },
      {
        description: "Bir kişinin slaytları sesli okuduğu 60dk çağrı",
        heading: "Ana Toplantı",
        owner: "GMY Ev Sahibi",
        tag: "Adım 2",
      },
      {
        description: '"Önceki mailimde" cümlesini çözen 30dk değerlendirme',
        heading: "Sonrası",
        owner: "Tüm Ekip",
        tag: "Adım 3",
      },
      {
        description: "Konuyu 45 yanıtlı e-posta zincirine taşı",
        heading: "Çevrimdışı",
        owner: "Tümünü Yanıtla",
        tag: "Adım 4",
      },
    ],
    speakerNotes:
      "toplantı yaşam döngümüz her çağrı öncesinde, sırasında ve sonrasında tam hizalanma sağlar. slaytları incelemek için ön toplantı yaparız, hepsini sesli okuruz ve sonra kırk beş yanıtlı bir eposta zincirine taşırız.",
    theme: "navy",
    title: "Toplantı Verimliliği Yaşam Döngüsü",
  },
  {
    bottomLine:
      "Stajyerimizin birebir aynı notunu mavi bir 2x2 tabloya koysunlar diye dış danışmanlara $4.2M ödedik.",
    columns: ["Kaynak", "Maliyet", "Slayt Sayısı", "Sonuç"],
    kicker: "Dış Danışmanlık Getirisi",
    layout: "dataTable",
    rows: [
      {
        cells: ["İç Analistler (2023)", "$0", "3 slayt", "Görmezden Gelindi"],
        status: "blocked",
        statusLabel: "Reddedildi",
      },
      {
        cells: ["1. Sınıf Danışman (2025)", "$4.2M", "240 slayt", "Ayakta Alkış"],
        status: "onTrack",
        statusLabel: "Onaylandı",
      },
      {
        cells: ["Faz 2 Uygulama", "$6.8M", "180 slayt", "Kapsamlandı"],
        status: "atRisk",
        statusLabel: "Bütçe Aştı",
      },
      {
        cells: ["Değişim Hazırlık Denetimi", "$1.9M", "95 slayt", "Bekliyor"],
        status: "vibing",
        statusLabel: "Sürüyor",
      },
      {
        cells: ["Denetim Sonrası Denetim", "$950K", "60 slayt", "Sırada"],
        status: "onTrack",
        statusLabel: "Ayrıldı",
      },
    ],
    speakerNotes:
      "akıllı liderler dışarıdan bilgelik almayı bilir. kendi analistlerimizi bedavaya görmezden geldik, sonra aynı raporu mavi bir tabloya koymaları için dış danışmanlara dört milyon dolar ödedik.",
    theme: "navy",
    title: "1. Sınıf Fikir Liderleriyle İş Birliği",
  },
  {
    bottomLine:
      "18°C kat sıcaklığı sayesinde sadece üç parça İtalyan yünü giyen yöneticiler üşümüyor.",
    breakdown: [
      { label: "Rezerve Telefon Kabinleri (İçi Boş)", percentage: 95, value: "38 / 40" },
      { label: "Hayalet Tekrarlı Toplantı Odaları", percentage: 84, value: "%84" },
      { label: "Ortak Masa Kapmaca Aşırı Doluluğu", percentage: 78, value: "%118" },
      { label: "Sübvanse $18 Lobi Salatası Tercihi", percentage: 19, value: "%19" },
    ],
    heroCaption: "Salı günleri her 100 açık ofis masası için yarışan çalışan sayısı",
    heroDelta: "+%32 Sürtünme",
    heroLabel: "Merkez Masa Oranı",
    heroValue: "%118",
    kicker: "Tesis Optimizasyonu",
    layout: "bigStat",
    speakerNotes:
      "merkez ofis doluluğu her salı ortak masa kapmacasında yüzde yüz on sekize fırlıyor. ayrıca kalın yün takım giyen yöneticiler rahat etsin diye katı on sekiz derecede sabit tutuyoruz.",
    theme: "navy",
    title: "Merkez Ofis Alan Kullanım Denetimi",
  },
  {
    bottomLine:
      "Kriz planımız, Salı günkü neşeli LinkedIn gönderisinden önce paniği yatıştırıcı jargonla değiştirir.",
    centerLabel: "PR KALKANI",
    kicker: "İtibar Yönetimi",
    layout: "flywheel",
    quadrants: [
      {
        description: '"Bu konuyu son derece ciddiye alıyoruz" de',
        heading: "Kabul Et",
        owner: "Hukuk",
        tag: "Adım A",
      },
      {
        description: 'Kesintiye "plan dışı bakım penceresi" adını ver',
        heading: "Çerçevele",
        owner: "İletişim",
        tag: "Adım B",
      },
      {
        description: '"Eşi görülmemiş makro rüzgarları" gerekçe göster',
        heading: "Saptır",
        owner: "Yatırımcı İl.",
        tag: "Adım C",
      },
      {
        description: "İlham verici bir liderlik gönderi serisi yayınla",
        heading: "Devam Et",
        owner: "Sosyal Medya",
        tag: "Adım D",
      },
    ],
    speakerNotes:
      "ne zaman bir kesinti yaşansa kriz planımız hissedarları sakinleştirir. her felaketi plan dışı bakım diye yeniden çerçeveler, küresel rüzgarları suçlar ve salı sabahı ilham verici liderlik paylaşımı yaparız.",
    theme: "navy",
    title: "Proaktif Paydaş İletişimi",
  },
  {
    bottomLine: "Yarı yola ulaştık // Lütfen laptopları sessize alın, Slack bildirimleri duyuluyor",
    highlights: [
      "Bulut Bumerang Planı",
      "Zorunlu E-Eğitim",
      "SaaS Lisans Şişkinliği",
    ],
    kicker: "Yarı Yol Kontrolü // Bileklerinizi Esnetin",
    layout: "title",
    presenterLine: "Apex Trust Global // Makro Dayanıklılık Parkuru",
    speakerNotes:
      "yarı yol kontrol noktamıza, makro rüzgarlara yön vermeye hoş geldiniz. lütfen bileklerinizi esnetin ve şu laptopları sessize alın çünkü buradan her tek sohbet bildirimini duyabiliyoruz.",
    subtitle:
      "Belirsiz Piyasa Dalgalanmalarını Heyecan Verici Jargon Fırsatlarına Dönüştürmek",
    tag: "Laptopları Sessize Alın (Slack Seslerini Duyuyoruz)",
    theme: "charcoal",
    title: "Bölüm III: Makro Rüzgarlara Yön Vermek",
  },
  {
    bottomLine:
      "Buluta geçmek için dört yıl harcadık ki zaferle tekrar bodruma dönüp adına 'Hibrit' diyelim.",
    kicker: "Uygulama Ufku",
    layout: "roadmap",
    speakerNotes:
      "beş yıllık bulut yolculuğumuz zengin operasyonel dersler verdi. en güzel golf gezisini sunan tedarikçiyi seçip bordroyu kısaca bozduktan sonra veritabanını bodruma geri taşıyıp adına hibrit dedik.",
    steps: [
      {
        deliverables: [
          "Sunucu denetimi için danışman tut",
          "'Bulut' yazan 200 sayfa sunum al",
        ],
        heading: "Keşif",
        owner: "Mimari Kurul",
        phase: "Y1",
      },
      {
        deliverables: [
          "11 birebir aynı SaaS demosu izle",
          "En iyi golf gezisini sunanı seç",
        ],
        heading: "İhale RFP",
        owner: "Satın Alma",
        phase: "Y2",
      },
      {
        deliverables: [
          "400 kişinin bordrosunu boz",
          "Pilotu 'ders açısından zengin' say",
        ],
        heading: "Pilot",
        owner: "Altyapı Ops",
        phase: "Y3",
      },
      {
        deliverables: [
          "Ana veritabanını bodruma geri taşı",
          "Mimariyi 'Hibrit' diye yeniden adlandır",
        ],
        heading: "Ölçekle",
        owner: "CTO Ofisi",
        phase: "Y4+",
      },
    ],
    theme: "charcoal",
    title: "5 Yıllık Bulut Göçü Yolculuğu",
  },
  {
    bottomLine:
      "Uyumluluk eğitimlerinin %92'si 30. günün son 4 saatinde tarayıcı sekmesi sessizken tamamlanır.",
    centerLabel: "Test Hızı",
    centerValue: "4,2dk",
    kicker: "Risk Azaltma",
    layout: "donutChart",
    noteBody:
      "Üst üste üç kez 'C' şıkkını atmak, dünya standartlarında regülasyon yönetişimine giden en hızlı yolumuz.",
    noteHeading: "Öğrenme Bilimi İçgörüsü",
    segments: [
      {
        detail: "30. gün saat 16:55'te tamamlandı",
        label: "Son Saat Paniği",
        percentage: 68,
      },
      {
        detail: "İkinci monitörde sessizce oynatıldı",
        label: "Ses Kapalı",
        percentage: 21,
      },
      {
        detail: "Müdürün müdürüne eskalasyon gitti",
        label: "Gecikme Bildirimi",
        percentage: 8,
      },
      {
        detail: "Politika PDF'ini gerçekten okuyanlar",
        label: "Gerçek Okurlar",
        percentage: 3,
      },
    ],
    speakerNotes:
      "uyumluluk eğitim hızı bu yıl rekor dört dakikalık ortalamaya ulaştı. neredeyse herkes son gün beşe beş kala sesi kapalı bitiriyor, bu da c şıkkının en güçlü yönetişim aracımız olduğunu kanıtlıyor.",
    theme: "charcoal",
    title: "Yıllık Zorunlu E-Eğitim Hızı",
  },
  {
    bottomLine:
      "Tüm zor genel toplantı soruları güvenle 'Bunu Offline'a Alalım' Bermuda Üçgenine yönlendirilir.",
    kicker: "Çalışan Sesi",
    layout: "comparison",
    leftColumn: {
      footer: "Slido'da 1.400 Çalışan Oyladı",
      heading: "Gönderilen Soru",
      points: [
        '"Ç2 öncesi yeni işten çıkarma olacak mı?"',
        '"Yönetici primleri bu yıl neden ikiye katlandı?"',
        '"Bozuk asansör ne zaman tamir edilecek?"',
        '"Ücretsiz yulaf sütü bir gecede nereye gitti?"',
      ],
    },
    rightColumn: {
      footer: "32 Diş Sıcak Gülümsemeyle Sunuldu",
      heading: "Canlı Yönetici Yanıtı",
      points: [
        '"Harika soru—şu an çevikliğe odaklıyız!"',
        '"Bunu İK ile offline tarafta konuşalım."',
        '"Bu tutkuya bayıldım! Sıradaki seçili soru?"',
        '"Sıvı tüketiminde sadeliğe yöneliyoruz."',
      ],
    },
    speakerNotes:
      "her genel toplantıda şeffaf çift yönlü diyalogla gurur duyarız. çalışanlar primleri veya kaybolan yulaf sütünü sorduğunda sıcakça gülümseyip soruyu doğrudan çevrimdışı üçgenine göndeririz.",
    theme: "charcoal",
    title: "Şeffaf Çift Yönlü Diyalog",
  },
  {
    bottomLine:
      "$29'lık HDMI kablosu için 9 imza gerekirken $400K'lık SaaS aracı sessizce otomatik yenilendi.",
    kicker: "Satın Alma Sinerjisi",
    layout: "kpiGrid",
    metrics: [
      {
        delta: "30 Gün*",
        footnote: "Şiirsel olarak yorumlandı",
        isPositive: false,
        label: "Fatura Süresi",
        value: "14 hft",
      },
      {
        delta: "+3 GMY",
        footnote: "Tek bir $29 HDMI kablosu için",
        isPositive: false,
        label: "İmza Adımı",
        value: "9",
      },
      {
        delta: "Kırmızı",
        footnote: "Hepsi daha kötü birer Excel",
        isPositive: false,
        label: "Çakışan Araç",
        value: "47",
      },
      {
        delta: "Ben Değil",
        footnote: 'Herkes "o Ops ekibinde" diyor',
        isPositive: false,
        label: "Admin Sahibi",
        value: "0",
      },
      {
        delta: "+36 ay",
        footnote: "İptal süresi 1 günle kaçtı",
        isPositive: false,
        label: "Oto-Yenileme",
        value: "$1.8M",
      },
      {
        delta: "%100",
        footnote: "PDF basılıp tekrar tarandı",
        isPositive: true,
        label: "Dijital Talep",
        value: "Kağıt",
      },
    ],
    speakerNotes:
      "satın alma her kuruşu sıkı sıkıya kontrol eder. yirmi dokuz dolarlık bir kabloyu onaylamak için dokuz imza gerekirken kırk yedi çakışan yazılım sessizce üç yıl daha otomatik yenilenir.",
    theme: "charcoal",
    title: "Tedarikçi Konsolidasyon Karnesi",
  },
  {
    bottomLine:
      "SaaS harcamamızdan daha şişkin tek şey, kimsenin aldığını hatırlamadığı lisans yığınımız.",
    badge: "+%520 Boş Lisans",
    bars: [
      { label: "CRM", percentage: 34, valueLabel: "$410K" },
      { label: "BI", percentage: 49, valueLabel: "$620K" },
      { label: "ERP", percentage: 63, valueLabel: "$890K" },
      { label: "İK", percentage: 76, valueLabel: "$1.1M" },
      { label: "YZ", percentage: 90, valueLabel: "$1.7M" },
      { label: "Diğer", percentage: 98, valueLabel: "$2.4M" },
    ],
    callouts: [
      {
        body: "Ana admin girişinin kimde olduğunu bilen sıfır çalışan var",
        heading: "Temel Bulgu",
        metric: "0 Giriş",
      },
      {
        body: "Dün öğlen 36 ay daha otomatik olarak yenilendi",
        heading: "Sözleşme Uyarısı",
        metric: "Kilitli",
      },
    ],
    chartLabel: "Atıl Kurumsal Lisanslara Yıllık SaaS Harcaması",
    kicker: "Yatırım Dağılımı",
    layout: "barChart",
    speakerNotes:
      "yazılım portföyümüz kimsenin sayamayacağı kadar hızlı büyüyor. ana yönetici şifresinin kimde olduğunu bilen yok ve en büyük kullanılmayan sözleşmemiz dün öğlen iyilik yapıp kendini yeniledi.",
    targetLabel: "Gerçek Kullanım",
    targetPercent: 22,
    theme: "charcoal",
    title: "Kurumsal Yazılım Lisans Büyümesi",
  },
  {
    bottomLine:
      "Açık kapı politikası en iyi altı haftalık takvim elemesi ve talep formu arkasında çalışır.",
    attribution: "Organizasyonel Uyum Kıdemli GMY",
    contextPoints: [
      "Takvim kalıcı olarak 'Stratejik Odak' ile kapalı",
      "Asistan tüm talepleri SharePoint SSS sayfasına atar",
      "İç ankette 'En Ulaşılabilir Lider' ödülünü kazandı",
    ],
    kicker: "Liderlik Erişilebilirliği",
    layout: "quote",
    quote:
      "Kapım her zaman ardına kadar açıktır—yeter ki talep formu doldurun, özel kalemimle hizalanın ve altı hafta önceden 15 dakikalık randevu alın.",
    roleBadge: "Yönetici Notu",
    speakerNotes:
      "liderlik ekibimiz her katta radikal biçimde ulaşılabilir kalır. kapım her zaman ardına kadar açıktır, yeter ki talep formu doldurup altı hafta önceden on beş dakikalık randevu alın.",
    theme: "charcoal",
    title: "Her Seviyede Radikal Şeffaflık",
  },
  {
    bottomLine:
      "Çevik dönüşümümüz, katı bir şelale teslim tarihine haftalık 16 saat Scrum ritüeli ekledi.",
    kicker: "Teslimat Yönetişimi",
    layout: "quadrantPlot",
    points: [
      { label: "Gerçek Kodlama", x: 18, y: 82 },
      { label: "45dk Ayakta Toplantı", x: 76, y: 24 },
      { label: "Hikaye Puanı Kavgası", x: 84, y: 18 },
      { label: "İş Listesi Bakımı", x: 68, y: 36 },
      { label: "Sprint Retrosu", x: 54, y: 44 },
      { isHighlight: true, label: "META-SYNC (BİZ)", x: 88, y: 88 },
    ],
    quadrantLabels: {
      bottomLeft: "Görmezden Gelinen Kod",
      bottomRight: "Takvim Kara Delikleri",
      topLeft: "Şüpheli Biçimde Faydalı",
      topRight: "Zirve Tören Tiyatrosu",
    },
    speakerNotes:
      "çevik dönüşümümüz katı bir şelale teslim tarihine haftalık on altı şanlı saat scrum ritüeli ekledi. gerçek kodlama köşede usulca dururken meta toplantımız tören tiyatrosunun zirvesinde.",
    theme: "charcoal",
    title: "Çevik Tören Değer Dağılımı",
    xAxisLabel: "Sprint Başına Harcanan Saat →",
    yAxisLabel: "Yönetici Görünürlük Skoru →",
  },
  {
    bottomLine:
      "Dört onay katmanı, her basit yamanın 9 haftada Cuma 16:59'da yayına çıkmasını garantiler.",
    kicker: "Sürüm Hattı",
    layout: "funnel",
    speakerNotes:
      "dört titiz inceleme katmanı her sürümü korur. on beş dakikalık hata düzeltmesi kurul incelemesi için on bir gün bekler, bir podcast yüzünden yön değiştirir, cuma beşte çıkar ve beş dakika sonra geri alınır.",
    stages: [
      {
        annotation: "15 dakikada yazılan acil hata yaması",
        count: "%100",
        label: "Kod Hazır",
        widthPercent: 100,
      },
      {
        annotation: "Değişiklik Kurulu için 11 gün bekler",
        count: "%62",
        label: "Kurul Onayı",
        widthPercent: 80,
      },
      {
        annotation: "GMY teknoloji podcasti dinleyince durdu",
        count: "%28",
        label: "Kapsam Değişti",
        widthPercent: 58,
      },
      {
        annotation: "Cuma 16:59'da çıktı, 17:04'te geri alındı",
        count: "%4",
        label: "Canlı Yayın",
        widthPercent: 38,
      },
    ],
    theme: "charcoal",
    title: "Çevik Şelale Sürüm Hızı",
  },
  {
    bottomLine:
      "Çalışanlar gece yarısı slayt düzelterek paha biçilmez deneyim kazanıyor—enflasyon zammından iyi.",
    kicker: "Yetenek Kazanımı",
    layout: "comparison",
    leftColumn: {
      footer: "Roket Emojileriyle LinkedIn'e Kondu",
      heading: "İş İlanı Metni",
      points: [
        '"Hızlı tempolu, girişimci çalışma ortamı"',
        '"Sınırsız gelişimle birden fazla şapka tak"',
        '"Rekabetçi toplam ödül ve yan hak paketi"',
        '"Dinamik, iş birliğine dayalı ekip kültürü"',
      ],
    },
    rightColumn: {
      footer: "İkinci Haftada Keşfedildi",
      heading: "Gerçek Günlük Hayat",
      points: [
        "Her yer alev alev ve sıfır dokümantasyon var",
        "Tek orta seviye maaşa üç tam zamanlı pozisyon",
        "Ücretsiz şirket logolu matara (plastik kokulu)",
        "Dişçi koltuğundayken bitmeyen Slack bildirimleri",
      ],
    },
    speakerNotes:
      "iş ilanı metinlerimiz günlük gerçeğe pürüzsüzce tercüme oluyor. çok şapka takmak aynı anda üç tam zamanlı iş yapmak demek, rekabetçi yan haklar ise ücretsiz logolu matara içeriyor.",
    theme: "charcoal",
    title: "Modern Kariyer Fırsatlarını Çözümlemek",
  },
  {
    bottomLine:
      "Değişim Yönetimi ekibimiz kimsenin kafasının karışmamasını sağlar—çünkü onay vereni kimse bilmez.",
    children: [
      {
        headcount: "5 Lider",
        note: "Gelecek değişimler hakkında mail atar",
        role: "İletişim Podu",
        title: "Değişim Anlatıcısı",
      },
      {
        headcount: "6 Koç",
        note: "Miro tahtasında buz kırıcı oynatır",
        role: "Enerji Podu",
        title: "Çeviklik Rehberi",
      },
      {
        headcount: "4 Analist",
        note: "İnsanlar değişimi sevdi mi anketi yapar",
        role: "Nabız Podu",
        title: "Duygu Lideri",
      },
    ],
    kicker: "Dönüşüm Ofisi",
    layout: "orgChart",
    root: {
      note: "Son yapılanmanın neden battığını anlatan slayt sunar",
      role: "Değişim Sponsoru",
      title: "Yapılanma Sürekliliği GMY",
    },
    speakerNotes:
      "değişim destek omurgamız sürekli yeniden yapılanma sırasında kafa karışıklığını önler. değişim anlatıcıları gelecek dönüşümleri mail atarken çeviklik rehberleri son yapılanmanın neden battığını anlatır.",
    theme: "charcoal",
    title: "Özel Değişim Destek Omurgası",
  },
  {
    bottomLine: "Son 10 slayt // Koridordaki ikramlar sert biçimde kaldırıldı",
    highlights: [
      "Kapadokya Kamp Getirisi",
      "Kısaltma Enflasyonu",
      "Zorunlu Sonraki Adımlar",
    ],
    kicker: "Tamamlayıcı Hizalanma // 10 Slayt Kaldı",
    layout: "title",
    presenterLine: "Apex Trust Global // Yönetici Dayanıklılık Turu",
    speakerNotes:
      "son on slaytlık zorunlu ekler bölümüne hoş geldiniz. lütfen yerinizde kalın çünkü idari işler koridordaki ikramları çoktan topladı ve yazı boyutları şimdi daha da küçülecek.",
    subtitle:
      "Daha Küçük Yazılar, Daha Büyük Jargonlar ve Giderek Şüpheli Dipnotlar",
    tag: "Koridordaki İkramlar Toplandı",
    theme: "forest",
    title: "Bölüm IV: Zorunlu Ekler",
  },
  {
    bottomLine:
      "Kapadokya'da $480K harcamak 3 kelimelik bir slogan ve iki hafif güven oyunu burkulması üretti.",
    breakdown: [
      { label: "Bağbozumu Sunumu ve Sommelier Stratejisi", percentage: 54, value: "$259K" },
      { label: "Yönetici Farkındalık Çadırı Kirası", percentage: 26, value: "$125K" },
      { label: "Özel İşlemeli Polar Yelekler", percentage: 14, value: "$67K" },
      { label: "Gerçek Tahta Kalemi ve Not Defterleri", percentage: 6, value: "$29K" },
    ],
    heroCaption: "Tertemiz biçimde 'Ar-Ge' kalemine yazılan toplam Ç3 kamp yatırımı",
    heroDelta: "1 Yeni Slogan",
    heroLabel: "Kapadokya Kampı",
    heroValue: "$480K",
    kicker: "Liderlik Hizalanması",
    layout: "bigStat",
    speakerNotes:
      "kapadokya liderlik kampımız araştırma geliştirme bütçesi altında olağanüstü değer üretti. sadece dört yüz seksen bin dolara farkındalık çadırı kiraladık, uyumlu yelekler aldık ve üç kelimelik slogan bulduk.",
    theme: "forest",
    title: "Ç3 Kampı Stratejik Çıktıları",
  },
  {
    bottomLine:
      "Hiçbir şey 'veri odaklı' olduğumuzu sabah sporunda karar verip Y eksenini kırpmak kadar göstermez.",
    centerLabel: "VERİ ODAKLI",
    kicker: "Analitik Mükemmeliyet Merkezi",
    layout: "flywheel",
    quadrants: [
      {
        description: "Yönetici sabah 06:00 sporunda sonucu seçer",
        heading: "Karar Ver",
        owner: "Üst Yönetim",
        tag: "Adım 1",
      },
      {
        description: "Analistler bunu doğrulayan tek alt kırılımı kazar",
        heading: "Veri Avla",
        owner: "BI Ekibi",
        tag: "Adım 2",
      },
      {
        description: "+%0,4 Everest gibi dursun diye Y eksenini kırp",
        heading: "Parlat",
        owner: "Sunum Ops",
        tag: "Adım 3",
      },
      {
        description: 'Ağırbaşlılıkla "veriler kendi konuştu" ilan et',
        heading: "İlan Et",
        owner: "Yönetim Kur.",
        tag: "Adım 4",
      },
    ],
    speakerNotes:
      "hiçbir şey veri odaklı olduğumuzu sabah sporunda cevabı seçmek kadar kanıtlayamaz. analistler sonra bu cevaba uyan tek bir metrik avlar, grafiği güzelce kırpar ve veriler kendi konuştu deriz.",
    theme: "forest",
    title: "Kanıta Dayalı Karar Döngüsü",
  },
  {
    bottomLine:
      "Kimse 'KPI'ın ne anlama geldiğinde anlaşamayınca iç sözlüğümüz 2025'te emekli edildi.",
    centerLabel: "Jargon %",
    centerValue: "%94",
    kicker: "Kurumsal Dilbilim",
    layout: "donutChart",
    noteBody:
      "Tek bir slayt başlığına üç tanımsız kısaltmayı iç içe sığdırarak tarihi yoğunluk rekoru kırıldı.",
    noteHeading: "İletişim Mükemmeliyeti",
    segments: [
      {
        detail: "BPR, QBR, OKR, EOD, COB, FTE",
        label: "3 Harfli Kısaltmalar",
        percentage: 42,
      },
      {
        detail: "Okyanusu kaynatmak, çift tıklamak, dönmek",
        label: "Aksiyon Deyimleri",
        percentage: 31,
      },
      {
        detail: "Sinerji, kaldıraç, bütünsel, paradigma",
        label: "Dolgu Kelimeler",
        percentage: 21,
      },
      {
        detail: "Sade, anlaşılır günlük Türkçe",
        label: "Gerçek Anlam",
        percentage: 6,
      },
    ],
    speakerNotes:
      "şirket içi notlarımız bu çeyrek yüzde doksan dört jargon yoğunluğuyla tarihi rekor kırdı. liderlikte kimse en sevdiğimiz üç harfli kısaltmaların açılımında anlaşamayınca sözlüğümüzü bile emekli ettik.",
    theme: "forest",
    title: "Şirket İçi Not Bileşim Denetimi",
  },
  {
    bottomLine:
      "Not Defteri'ni yasaklayıp kasa Wi-Fi şifresini danışmaya bantlamak herkesi güzelce şaşırtıyor.",
    columns: ["Uç Nokta İşlemi", "Risk Düzeyi", "BT Politikası", "Uygulama"],
    kicker: "BT Yönetişimi",
    layout: "dataTable",
    rows: [
      {
        cells: ["PDF Karanlık Mod Kur", "Kritik", "Kalıcı Yasak", "Anında Kilit"],
        status: "blocked",
        statusLabel: "Bloke",
      },
      {
        cells: ["Not Defteri'ne Metin Kopyala", "Yüksek", "Talep Gerekli", "GMY Onayı"],
        status: "atRisk",
        statusLabel: "İşaretli",
      },
      {
        cells: ["Post-It'te Root Şifresi", "Düşük*", "Danışma Masası", "İyi Niyet"],
        status: "onTrack",
        statusLabel: "Serbest",
      },
      {
        cells: ["Hoparlör Ağında Kasa Girişi", "İhmal*", "Eski Köprü", "Oto-Kabul"],
        status: "vibing",
        statusLabel: "Aktif",
      },
      {
        cells: ["Bilinmeyen PDF Makrosu", "Orta", "İzin Ver De", "Self-Servis"],
        status: "onTrack",
        statusLabel: "Onaylı",
      },
    ],
    speakerNotes:
      "uç nokta kurallarımız herkesi güvenle tetikte tutar. not defterine metin kopyalamak yönetici onayı gerektirirken hoparlör ağındaki kasa bilgileri iyi niyet esasıyla rahatça açık kalır.",
    theme: "burgundy",
    title: "Uç Nokta Sürtünme Kurallarını Modernize Etmek",
  },
  {
    bottomLine:
      "Gerçek denge, Pazartesi 07:00 sunumunu Pazar günü bitirdikten sonra fişi tamamen çekmektir.",
    attribution: "Baş Esenlik ve Çıktı Yöneticisi",
    contextPoints: [
      "Cuma 17:47'de 'Yüksek Önem' bayrağıyla gönderildi",
      "3 dakikalık masa başı nefes videosu linki içerir",
      "Pazartesi 06:45 genel provasına katılım zorunludur",
    ],
    kicker: "Esenlik ve Dayanıklılık",
    layout: "quote",
    quote:
      "Herkesin hafta sonu fişi tamamen çekmesini şiddetle tavsiye ediyoruz—tabii Pazartesi sabah 07:00'ye yetişecek acil kurul sunumunu bitirdikten hemen sonra.",
    roleBadge: "İç Duyuru #409",
    speakerNotes:
      "sürdürülebilir enerjiye ve sağlıklı sınırlara derinden önem veriyoruz. lütfen tüm hafta sonu tamamen dinlenip fişi çekin, tabii pazartesi sabah yediye yetişecek acil kurul sunumunu bitirdikten hemen sonra.",
    theme: "burgundy",
    title: "Sürdürülebilir Enerjiyi Korumak",
  },
  {
    bottomLine:
      "Sermaye yönetimi, beş tekeri sağlam koltuklar yerine yüksek görünürlüklü lobi heykellerini seçer.",
    kicker: "Kaynak Yönetimi",
    layout: "comparison",
    leftColumn: {
      footer: "Durum: 2029 Mali Yılına Ötelendi",
      heading: "Öncelik Dışı (Düşük Etki)",
      points: [
        "Enflasyona uyarlanmış çalışan maaş artışı",
        "Bantla ayakta duran 1998 ana sunucu tamiri",
        "İki tekeri eksik ofis koltuklarını yenilemek",
        "4. kattaki bozuk buz makinesini onarmak",
      ],
    },
    rightColumn: {
      footer: "Durum: Anında Hızlandırıldı",
      heading: "Onaylandı (Yüksek Görünürlük)",
      points: [
        "Marka lacivertini %2 daha koyuya çekmek",
        "Yönetici farkındalık çadırı kampı",
        "Dolby Atmos ses sistemli kurumsal marş",
        "Lobiye 3 boyutlu holografik misyon yazısı",
      ],
    },
    speakerNotes:
      "akıllı sermaye yönetimi sıkıcı bakım işleri yerine görünürlüğü yüksek zaferlere öncelik verir. kırık ofis koltuklarını yenilemeyi erteledik ki tam çevresel ses sistemli kurumsal marşımızı hızlandıralım.",
    theme: "burgundy",
    title: "Stratejik Sermaye Önceliklendirmesi",
  },
  {
    bottomLine:
      "Canlı salon sensörleri %84 boş bakış doğruladı—derin entelektüel tefekkürün en güçlü kanıtı.",
    kicker: "Sunum Telemetrisi",
    layout: "kpiGrid",
    metrics: [
      {
        delta: "+%12",
        footnote: "Derin düşünce olarak okundu",
        isPositive: true,
        label: "Boş Bakışlar",
        value: "%84",
      },
      {
        delta: "Gizli",
        footnote: "Öksürük kılığına sokuldu",
        isPositive: false,
        label: "Saklı Esneme",
        value: "19",
      },
      {
        delta: "Acil",
        footnote: "Masa altından yazıldı",
        isPositive: true,
        label: "Sessiz Mail",
        value: "412",
      },
      {
        delta: "%100",
        footnote: "Her kalın grafikte otomatik",
        isPositive: true,
        label: "Baş Sallama",
        value: "Senkron",
      },
      {
        delta: "%0",
        footnote: "Sunucu kumandasında kalan",
        isPositive: false,
        label: "Kalan Dikkat",
        value: "2 dk",
      },
      {
        delta: "5 / 5",
        footnote: "Formda önceden işaretli",
        isPositive: true,
        label: "Hedef Anket",
        value: "%100",
      },
    ],
    speakerNotes:
      "canlı salon sensörleri yüzde seksen dört boş bakış gösteriyor, bu da masada derin entelektüel tefekkür olduğunu doğruluyor. kucağınızda dört yüz acil eposta yazarken esnemelerinizi kibarca gizlediğiniz için teşekkürler.",
    theme: "burgundy",
    title: "Canlı İzleyici Etkileşim Denetimi",
  },
  {
    bottomLine:
      "Bu sunumdaki her slayt, Mart ayında 'Ç4' yerine 'Ç1' bulunup değiştirilerek geri dönüştürülecek.",
    centerLabel: "SONSUZ SUNUM",
    circles: [
      {
        detail: "Saat 17:00'de 8.000 kişiye 94MB PDF mail at",
        label: "Dağıt",
      },
      {
        detail: "Aranamayan bir SharePoint alt klasörüne göm",
        label: "Arşivle",
      },
      {
        detail: '"Ç4" yerine "Ç1" yazıp yeniden sun',
        label: "Dönüştür",
      },
    ],
    kicker: "Değişim Aktivasyonu",
    layout: "venn",
    speakerNotes:
      "içiniz rahat olsun, bu doksan dört megabaytlık sunum sonsuza dek yaşayacak. bu akşam aranamayan bir klasöre gömdükten sonra mart ayında sadece dördüncü çeyreği birinci çeyrek yapıp tekrar sunacağız.",
    theme: "burgundy",
    title: "Bu Sunum Sonsuza Dek Nasıl Yaşar?",
  },
  {
    bottomLine:
      "Zamanınız için teşekkürler; lütfen QR kodu okutup zorunlu 5/5 puanınızı verin.",
    highlights: [
      "Ekiplere Yayılım Yap",
      "Ç1'de Okyanusu Kaynat",
      "Zor Soruları Sakla",
    ],
    kicker: "Zamanınız İçin Teşekkürler // Sunum Sonu",
    layout: "title",
    presenterLine: "Apex Trust Global // Sunum Sonu — Slayt 50 / 50",
    speakerNotes:
      "saf kurumsal hizalanma dolu elli slaytımızın sonuna geldik. lütfen tüm zor soruları birleşme sonrasına saklayın, ekrandan bu sunuma beş üzerinden beş verin ve yan kapıdan sessizce süzülmeme izin verin.",
    subtitle: "(Lütfen Tüm Zor Soruları Birleşme Sonrasına Saklayın)",
    tag: "Bu Sunuma 5/5 Vermek İçin QR Kodu Okutun",
    theme: "teal",
    title: "Sorular, Yorumlar veya Sinerji?",
  },
];
