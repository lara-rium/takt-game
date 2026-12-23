// Import shared pointer cue type and full 50-slide deck so speech character offsets resolve directly from each slide's Turkish speakerNotes.
import type { SlidePointerCue } from "../types";
import { presentationSlides } from "./slides";

// Authoring blueprint pairing an exact Turkish phrase inside a slide's speakerNotes with the real data-pointer-target element on that slide.
interface SlidePointerCueBlueprint {
  // Short human-readable Turkish name describing the slide area being pointed at.
  label: string;
  // Exact substring from presentationSlides[slideIndex].speakerNotes that defines the cue's active typing window.
  phrase: string;
  // Matches the data-pointer-target attribute stamped onto the target card, row, chart, or quadrant on that slide.
  targetId: string;
}

// Per-slide pointer cue blueprints aligned index-for-index with presentationSlides so speech phrases prompt hovering the matching slide area.
const slidePointerCueBlueprints: SlidePointerCueBlueprint[][] = [
  // Slide 0: Ölçekte Sürdürülebilir Mükemmellik Sinerjisi (title)
  [
    {
      label: "50 Yoğun Slayt",
      phrase: "elli slaytlık derin dalışımıza",
      targetId: "highlight-0",
    },
    {
      label: "Sıfır Tuvalet Molası",
      phrase: "sıfır tuvalet molası",
      targetId: "highlight-1",
    },
  ],
  // Slide 1: Gündem: Hizalanma Üzerine Hizalanmak (roadmap)
  [
    {
      label: "01 Seviye Eşitle",
      phrase: "gece yarısı atılan ön okumaya döneceğiz",
      targetId: "step-0",
    },
    {
      label: "04 Yayılım Yap",
      phrase: "bu toplantı hakkında yeni bir toplantı ayarlayacağız",
      targetId: "step-3",
    },
  ],
  // Slide 2: Ç3 Kurumsal Etki Karnesi (kpiGrid)
  [
    {
      label: "Düşürülen Beklentiler",
      phrase: "eylül ayında beklentileri sessizce düşürdükten sonra",
      targetId: "bottom-line",
    },
    {
      label: "Mutfak Gideri",
      phrase: "mutfak kahvesini kalitesizleştirmek on dört bin dolar tasarruf sağladı",
      targetId: "kpi-4",
    },
  ],
  // Slide 3: Yüksek Değerli Zaman Nereye Gidiyor? (donutChart)
  [
    {
      label: "Zaman Dağılımı",
      phrase: "haftanın yüzde doksan üçünü gerçek iş riskine girmeden",
      targetId: "donut-chart",
    },
    {
      label: "Verimlilik Atılımı",
      phrase: "derin odaktan on bir dakika kesmek yepyeni iki durum toplantısı açtı",
      targetId: "donut-note",
    },
  ],
  // Slide 4: Durdurulamaz Yükseliş İvmesi (barChart)
  [
    {
      label: "Yükselen Çubuklar",
      phrase: "sağdaki çubuklar soldakilerden çok daha uzun",
      targetId: "chart-panel",
    },
    {
      label: "Metodoloji",
      phrase: "eksen etiketlerini kaldırdık",
      targetId: "callout-0",
    },
  ],
  // Slide 5: Özel Sihirli Kadran Konumlandırması (quadrantPlot)
  [
    {
      label: "Vizyoner Köşe",
      phrase: "tam olarak vizyoner liderler köşesine yerleştiriyor",
      targetId: "quadrant-top-right",
    },
    {
      label: "Uydurulan Eksenler",
      phrase: "iki ekseni de broşürümüzü övmek için bizzat uydurduğumuzda",
      targetId: "bottom-line",
    },
  ],
  // Slide 6: Silolardan Senkronize Silolara Geçiş (comparison)
  [
    {
      label: "Eski Düzen",
      phrase: "eski statik kaosu",
      targetId: "left-column",
    },
    {
      label: "5 Yürütme Komitesi",
      phrase: "beş farklı yürütme komitesine aktarıyoruz",
      targetId: "right-point-3",
    },
  ],
  // Slide 7: Yol Gösterici Stratejik İlke (quote)
  [
    {
      label: "Uludağ Kahvaltısı",
      phrase: "uludağdaki on dokuz bin dolarlık kahvaltıdan sonra",
      targetId: "speaker-dossier",
    },
    {
      label: "Yol Gösterici Söz",
      phrase: "bir çalışma grubu ibrenin oynaması gerekip gerekmediğine karar vermeden",
      targetId: "quote-canvas",
    },
  ],
  // Slide 8: Ç4 Stratejik Portföy Takibi (dataTable)
  [
    {
      label: "Proje Anka 2.0",
      phrase: "gururla yolunda kalır",
      targetId: "row-0",
    },
    {
      label: "3 Nolu Asansör",
      phrase: "üç numaralı asansör ise ikinci bir emre kadar bloke durumda",
      targetId: "row-3",
    },
  ],
  // Slide 9: Üç Moda Kelimenin Çarpıştığı Yer (venn)
  [
    {
      label: "Çeviklik",
      phrase: "cuma akşamı çevikliği",
      targetId: "circle-0",
    },
    {
      label: "İnovasyon",
      phrase: "eski bir forma mor parıltı ikonu",
      targetId: "circle-2",
    },
  ],
  // Slide 10: Sürtünmesiz Destek Sınırlandırması (bigStat)
  [
    {
      label: "%97,0 Yönlendirme",
      phrase: "hiç canlı temsilciye ulaşmıyor",
      targetId: "hero-stat",
    },
    {
      label: "Caz Flüt Müziği",
      phrase: "dinlendirici caz flüt müziğimiz sırasında",
      targetId: "breakdown-0",
    },
  ],
  // Slide 11: Temel Değer Yaratma Matrisi (flywheel)
  [
    {
      label: "Faz A: Fikir Üret",
      phrase: "neon yapışkan notları",
      targetId: "quadrant-0",
    },
    {
      label: "Faz C: Yayılım Yap",
      phrase: "sohbetin kapalı olduğu tek bir genel toplantıdan sonra",
      targetId: "quadrant-2",
    },
  ],
  // Slide 12: Yalın Organizasyon Yapımızı Sadeleştirmek (orgChart)
  [
    {
      label: "Altı Yönetici",
      phrase: "birbiriyle çelişen altı yöneticiye",
      targetId: "bottom-line",
    },
    {
      label: "Sinerji GMY (1 Stajyer)",
      phrase: "tek bir cesur stajyer sessizce tüm bankayı ayakta tutuyor",
      targetId: "org-child-3",
    },
  ],
  // Slide 13: Beyin Fırtınasından Canlı Gerçekliğe (funnel)
  [
    {
      label: "12.400 Ham Fikir",
      phrase: "on iki bin parlak fikri",
      targetId: "stage-0",
    },
    {
      label: "Hukuk İncelemesi",
      phrase: "üç hukuk incelemesi",
      targetId: "stage-1",
    },
  ],
  // Slide 14: Kurumsal Yapay Zeka Hazırlık Endeksi (barChart)
  [
    {
      label: "Yapay Zeka Grafiği",
      phrase: "dört kez yapay zeka dediği an",
      targetId: "chart-panel",
    },
    {
      label: "%94 Excel Altyapısı",
      phrase: "hala parıltı ikonu eklenmiş tablo formüllerinden oluşuyor",
      targetId: "callout-0",
    },
  ],
  // Slide 15: Derinlemesine Savunma Güvenlik Duruşu (flywheel)
  [
    {
      label: "Katman 1: Güvenlik Duvarı",
      phrase: "mevsimlik şifre değişimimizden",
      targetId: "quadrant-0",
    },
    {
      label: "Katman 3: Hoparlör Wi-Fi",
      phrase: "bu hoparlör ağının doğrudan b kasasına köprü kurduğunu",
      targetId: "quadrant-2",
    },
  ],
  // Slide 16: Disiplinli Maliyet Ölçeklendirme (barChart)
  [
    {
      label: "Hızlı Kazanım (-$14K)",
      phrase: "mutfaktaki espressoyu ılık kahverengi suyla değiştirerek",
      targetId: "callout-0",
    },
    {
      label: "Lobi Bronz Küre",
      phrase: "lobiye aldığımız dört milyon dolarlık bronz küreyi",
      targetId: "bottom-line",
    },
  ],
  // Slide 17: Yeşil Ayak İzi Taahhüdümüz (kpiGrid)
  [
    {
      label: "Net-Sıfır 2050",
      phrase: "bu odadaki herkes emekli olduktan hemen sonra net sıfır",
      targetId: "kpi-0",
    },
    {
      label: "Kamp Uçuşları (14 Jet)",
      phrase: "liderlik kamplarına yapılan on dört özel jet uçuşunu",
      targetId: "kpi-5",
    },
  ],
  // Slide 18: Bölüm II: Mükemmelliği Operasyonelleştirmek (title)
  [
    {
      label: "Bölüm II Başlığı",
      phrase: "mükemmelliği operasyonelleştirmeye",
      targetId: "title-headline",
    },
    {
      label: "Tuvalet Molası İptal",
      phrase: "tuvalet molaları iptal edildi",
      targetId: "title-tag",
    },
  ],
  // Slide 19: Spontane Su Sebili Büyüsünü Açığa Çıkarmak (comparison)
  [
    {
      label: "45 Dakika Trafik",
      phrase: "aynı görüntülü toplantıya girmek için bir saat yol çekmesiyle",
      targetId: "right-point-3",
    },
    {
      label: "En Fazla 2 Dilim",
      phrase: "kişi başı iki dilim pizza sınırı",
      targetId: "right-point-2",
    },
  ],
  // Slide 20: Tümünü Yanıtla Etkileşim Eğrisi (barChart)
  [
    {
      label: "Pazar Mailleri",
      phrase: "pazar gecesi kısa bir soru başlığıyla atılan mesajlarla",
      targetId: "bar-5",
    },
    {
      label: "39 Yanıt",
      phrase: "otuz dokuz panik dolu yanıt",
      targetId: "callout-0",
    },
  ],
  // Slide 21: Geri Bildirimi Büyümeye Dönüştürmek (comparison)
  [
    {
      label: "$2.4M Tasarruf",
      phrase: "bankaya iki milyon dolar kazandırıp",
      targetId: "left-point-0",
    },
    {
      label: "%1,8 Zam",
      phrase: "yüzde bir nokta sekiz zam",
      targetId: "right-point-0",
    },
  ],
  // Slide 22: Yüksek Performanslı Bir Aileyiz (quote)
  [
    {
      label: "Aile Sözü",
      phrase: "biz gerçekten kocaman bir aileyiz",
      targetId: "quote-canvas",
    },
    {
      label: "Meditasyon Denemesi",
      phrase: "iki haftalık ücretsiz meditasyon denemesi",
      targetId: "speaker-dossier",
    },
  ],
  // Slide 23: Gerçek Zamanlı Dijital Çeviklik (kpiGrid)
  [
    {
      label: "312 Aktif Kanal",
      phrase: "üç yüz on iki aktif kanalda",
      targetId: "kpi-1",
    },
    {
      label: "Fare Oynatıcı: Elit",
      phrase: "fare oynatıcı süremiz elit seviyede",
      targetId: "kpi-5",
    },
  ],
  // Slide 24: Yeni Başlayan 90 Günlük Uyum Yolculuğu (roadmap)
  [
    {
      label: "2. Hft Uyumluluk",
      phrase: "atlanamayan on dokuz oltalama videosunu",
      targetId: "step-1",
    },
    {
      label: "Gün 90 Yeni Yapı",
      phrase: "müdürlerinin geçen salı istifa ettiğini",
      targetId: "step-3",
    },
  ],
  // Slide 25: Toplantı Verimliliği Yaşam Döngüsü (flywheel)
  [
    {
      label: "Adım 1: Ön Toplantı",
      phrase: "slaytları incelemek için ön toplantı yaparız",
      targetId: "quadrant-0",
    },
    {
      label: "Adım 4: Çevrimdışı",
      phrase: "kırk beş yanıtlı bir eposta zincirine",
      targetId: "quadrant-3",
    },
  ],
  // Slide 26: 1. Sınıf Fikir Liderleriyle İş Birliği (dataTable)
  [
    {
      label: "İç Analistler ($0)",
      phrase: "kendi analistlerimizi bedavaya görmezden geldik",
      targetId: "row-0",
    },
    {
      label: "1. Sınıf Danışman ($4.2M)",
      phrase: "dış danışmanlara dört milyon dolar ödedik",
      targetId: "row-1",
    },
  ],
  // Slide 27: Merkez Ofis Alan Kullanım Denetimi (bigStat)
  [
    {
      label: "%118 Masa Oranı",
      phrase: "yüzde yüz on sekize fırlıyor",
      targetId: "hero-stat",
    },
    {
      label: "18°C Kat Sıcaklığı",
      phrase: "katı on sekiz derecede sabit tutuyoruz",
      targetId: "bottom-line",
    },
  ],
  // Slide 28: Proaktif Paydaş İletişimi (flywheel)
  [
    {
      label: "Adım B: Çerçevele",
      phrase: "her felaketi plan dışı bakım diye yeniden çerçeveler",
      targetId: "quadrant-1",
    },
    {
      label: "Adım D: Devam Et",
      phrase: "ilham verici liderlik paylaşımı",
      targetId: "quadrant-3",
    },
  ],
  // Slide 29: Bölüm III: Makro Rüzgarlara Yön Vermek (title)
  [
    {
      label: "Bölüm III Başlığı",
      phrase: "makro rüzgarlara yön vermeye",
      targetId: "title-headline",
    },
    {
      label: "Laptopları Sessize Alın",
      phrase: "her tek sohbet bildirimini duyabiliyoruz",
      targetId: "title-tag",
    },
  ],
  // Slide 30: 5 Yıllık Bulut Göçü Yolculuğu (roadmap)
  [
    {
      label: "Y2 İhale RFP",
      phrase: "en güzel golf gezisini sunan tedarikçiyi",
      targetId: "step-1",
    },
    {
      label: "Y4+ Hibrit Ölçek",
      phrase: "veritabanını bodruma geri taşıyıp",
      targetId: "step-3",
    },
  ],
  // Slide 31: Yıllık Zorunlu E-Eğitim Hızı (donutChart)
  [
    {
      label: "4,2dk Test Hızı",
      phrase: "rekor dört dakikalık ortalamaya",
      targetId: "donut-chart",
    },
    {
      label: "C Şıkkı Stratejisi",
      phrase: "c şıkkının en güçlü yönetişim aracımız olduğunu",
      targetId: "donut-note",
    },
  ],
  // Slide 32: Şeffaf Çift Yönlü Diyalog (comparison)
  [
    {
      label: "Gönderilen Sorular",
      phrase: "primleri veya kaybolan yulaf sütünü",
      targetId: "left-column",
    },
    {
      label: "Offline'a Alalım",
      phrase: "soruyu doğrudan çevrimdışı üçgenine göndeririz",
      targetId: "right-point-1",
    },
  ],
  // Slide 33: Tedarikçi Konsolidasyon Karnesi (kpiGrid)
  [
    {
      label: "9 İmza Adımı",
      phrase: "yirmi dokuz dolarlık bir kabloyu onaylamak için dokuz imza",
      targetId: "kpi-1",
    },
    {
      label: "$1.8M Oto-Yenileme",
      phrase: "üç yıl daha otomatik yenilenir",
      targetId: "kpi-4",
    },
  ],
  // Slide 34: Kurumsal Yazılım Lisans Büyümesi (barChart)
  [
    {
      label: "0 Admin Girişi",
      phrase: "ana yönetici şifresinin kimde olduğunu",
      targetId: "callout-0",
    },
    {
      label: "Sözleşme Kilitli",
      phrase: "dün öğlen iyilik yapıp kendini yeniledi",
      targetId: "callout-1",
    },
  ],
  // Slide 35: Her Seviyede Radikal Şeffaflık (quote)
  [
    {
      label: "Açık Kapı Sözü",
      phrase: "kapım her zaman ardına kadar açıktır",
      targetId: "quote-canvas",
    },
    {
      label: "6 Hafta Eleme",
      phrase: "altı hafta önceden on beş dakikalık randevu alın",
      targetId: "bottom-line",
    },
  ],
  // Slide 36: Çevik Tören Değer Dağılımı (quadrantPlot)
  [
    {
      label: "Takvim Kara Delikleri",
      phrase: "haftalık on altı şanlı saat scrum ritüeli",
      targetId: "quadrant-bottom-right",
    },
    {
      label: "Zirve Tören Tiyatrosu",
      phrase: "meta toplantımız tören tiyatrosunun zirvesinde",
      targetId: "quadrant-top-right",
    },
  ],
  // Slide 37: Çevik Şelale Sürüm Hızı (funnel)
  [
    {
      label: "Kurul Onayı (11 Gün)",
      phrase: "kurul incelemesi için on bir gün bekler",
      targetId: "stage-1",
    },
    {
      label: "Canlı Geri Alma",
      phrase: "beş dakika sonra geri alınır",
      targetId: "stage-3",
    },
  ],
  // Slide 38: Modern Kariyer Fırsatlarını Çözümlemek (comparison)
  [
    {
      label: "Üç Tam Zamanlı İş",
      phrase: "çok şapka takmak aynı anda üç tam zamanlı iş yapmak demek",
      targetId: "right-point-1",
    },
    {
      label: "Logolu Matara",
      phrase: "ücretsiz logolu matara",
      targetId: "right-point-2",
    },
  ],
  // Slide 39: Özel Değişim Destek Omurgası (orgChart)
  [
    {
      label: "Değişim Anlatıcısı",
      phrase: "değişim anlatıcıları gelecek dönüşümleri mail atarken",
      targetId: "org-child-0",
    },
    {
      label: "Yapılanma Sürekliliği GMY",
      phrase: "son yapılanmanın neden battığını anlatır",
      targetId: "org-root",
    },
  ],
  // Slide 40: Bölüm IV: Zorunlu Ekler (title)
  [
    {
      label: "Bölüm IV Başlığı",
      phrase: "son on slaytlık zorunlu ekler bölümüne",
      targetId: "title-headline",
    },
    {
      label: "İkramlar Toplandı",
      phrase: "koridordaki ikramları çoktan topladı",
      targetId: "title-tag",
    },
  ],
  // Slide 41: Ç3 Kampı Stratejik Çıktıları (bigStat)
  [
    {
      label: "$480K Kapadokya Kampı",
      phrase: "dört yüz seksen bin dolara",
      targetId: "hero-stat",
    },
    {
      label: "Polar Yelekler",
      phrase: "uyumlu yelekler aldık",
      targetId: "breakdown-2",
    },
  ],
  // Slide 42: Kanıta Dayalı Karar Döngüsü (flywheel)
  [
    {
      label: "Adım 1: Karar Ver",
      phrase: "sabah sporunda cevabı seçmek",
      targetId: "quadrant-0",
    },
    {
      label: "Adım 4: İlan Et",
      phrase: "veriler kendi konuştu deriz",
      targetId: "quadrant-3",
    },
  ],
  // Slide 43: Şirket İçi Not Bileşim Denetimi (donutChart)
  [
    {
      label: "%94 Jargon Yoğunluğu",
      phrase: "yüzde doksan dört jargon yoğunluğuyla",
      targetId: "donut-chart",
    },
    {
      label: "3 Harfli Kısaltmalar",
      phrase: "en sevdiğimiz üç harfli kısaltmaların",
      targetId: "segment-0",
    },
  ],
  // Slide 44: Uç Nokta Sürtünme Kurallarını Modernize Etmek (dataTable)
  [
    {
      label: "Not Defteri'ne Kopyala",
      phrase: "not defterine metin kopyalamak yönetici onayı gerektirirken",
      targetId: "row-1",
    },
    {
      label: "Hoparlör Ağında Kasa Girişi",
      phrase: "iyi niyet esasıyla rahatça açık kalır",
      targetId: "row-3",
    },
  ],
  // Slide 45: Sürdürülebilir Enerjiyi Korumak (quote)
  [
    {
      label: "Fişi Çek Sözü",
      phrase: "tüm hafta sonu tamamen dinlenip fişi çekin",
      targetId: "quote-canvas",
    },
    {
      label: "Pazartesi 07:00 Sunumu",
      phrase: "pazartesi sabah yediye yetişecek acil kurul sunumunu",
      targetId: "bottom-line",
    },
  ],
  // Slide 46: Stratejik Sermaye Önceliklendirmesi (comparison)
  [
    {
      label: "Kırık Ofis Koltukları",
      phrase: "kırık ofis koltuklarını yenilemeyi erteledik",
      targetId: "left-point-2",
    },
    {
      label: "Dolby Atmos Marş",
      phrase: "tam çevresel ses sistemli kurumsal marşımızı",
      targetId: "right-point-2",
    },
  ],
  // Slide 47: Canlı İzleyici Etkileşim Denetimi (kpiGrid)
  [
    {
      label: "%84 Boş Bakış",
      phrase: "yüzde seksen dört boş bakış",
      targetId: "kpi-0",
    },
    {
      label: "412 Sessiz Mail",
      phrase: "kucağınızda dört yüz acil eposta",
      targetId: "kpi-2",
    },
  ],
  // Slide 48: Bu Sunum Sonsuza Dek Nasıl Yaşar? (venn)
  [
    {
      label: "94MB PDF Dağıt",
      phrase: "doksan dört megabaytlık sunum",
      targetId: "circle-0",
    },
    {
      label: "Ç4'ü Ç1 Yap",
      phrase: "dördüncü çeyreği birinci çeyrek yapıp",
      targetId: "circle-2",
    },
  ],
  // Slide 49: Sorular, Yorumlar veya Sinerji? (title)
  [
    {
      label: "Zor Soruları Sakla",
      phrase: "tüm zor soruları birleşme sonrasına saklayın",
      targetId: "highlight-2",
    },
    {
      label: "5/5 QR Kodu",
      phrase: "bu sunuma beş üzerinden beş verin",
      targetId: "title-tag",
    },
  ],
];

// Precomputes exact character offsets for every slide once at startup so runtime lookup is O(1) and never drifts from speakerNotes.
const slidePointerCues: SlidePointerCue[][] = presentationSlides.map(
  (slide, slideIndex) =>
    slidePointerCueBlueprints[slideIndex].map((blueprint, cueIndex) => {
      // Locate the exact spoken phrase inside this slide's speakerNotes; indexOf guarantees exact caret alignment without manual char counting.
      const startCharIndex = slide.speakerNotes.indexOf(blueprint.phrase);
      return {
        endCharIndex: startCharIndex + blueprint.phrase.length,
        id: `slide-${slideIndex}-cue-${cueIndex}`,
        label: blueprint.label,
        startCharIndex,
        targetId: blueprint.targetId,
      };
    }),
);

// Returns the speech-synced slide pointer cues for the active slide index.
export function getSlidePointerCues(slideIndex: number): SlidePointerCue[] {
  return slidePointerCues[slideIndex];
}
