// Union of every crowd situation that triggers a distinct pool of subtle boardroom whispers; omitting a variant would force unrelated states to share copy.
export type RemarkCategory =
  | "bored"
  | "engaged"
  | "hack-fail"
  | "mistake-high"
  | "mistake-low"
  | "overload"
  | "pause-mid-word"
  | "pause-sentence-break"
  | "pause-word-break"
  | "pointer-hold"
  | "pointer-release"
  | "suspicious"
  | "waiting";

// Varied, understated spoken Turkish boardroom remarks grouped alphabetically by situation so typos and pauses feel like quiet crowd whispers instead of loud error alerts.
export const AUDIENCE_REMARKS: Record<RemarkCategory, readonly string[]> = {
  // Mid-suspicion steady state: mild side-eye and quiet skepticism.
  bored: [
    "Bu rakamların doğru olduğundan emin miyiz?",
    "Dördüncü slaytı mı atladı az önce?",
    "Hmm. O kısım biraz aceleye geldi sanki.",
    "Dur bakayım, şu klasörümü bir kontrol edeyim...",
    "O grafikte bir tuhaflık var ama neyse.",
    "Biraz ezberlenmiş gibi geldi kulağa.",
    "Bir saniye, slayt kendi kendine mi oynadı?",
  ],
  // Low-suspicion steady state: warm, low-key boardroom approval.
  engaged: [
    "Şu ana kadar gayet akıcı gidiyor.",
    "Sonunda sunumu önceden okumuş biri.",
    "Açıkçası sahnedeki enerji bayağı iyi.",
    "Tamam ya, bayağı sardı bu sunum.",
    "Ooh, çeyreklik ritmi çok sevdim.",
    "Hatırlat da şunun altını çizeyim sonra.",
    "O noktayı çok temiz çerçeveledi.",
  ],
  // Covert hack blunders: boardroom reactions to clicker beeps and brief terminal leaks on the projector.
  "hack-fail": [
    "Projektörde az önce yeşil kodlar mı yanıp söndü?",
    "Hey, elindeki kumanda niye öyle bipledi?",
    "Dur bir dakika, altıncı slaytta terminal ekranı mı vardı?",
    "Kürsüden gelen cızırtıyı benden başka duyan var mı?",
    "O kumanda pek standart ofis ekipmanına benzemiyor.",
    "Bir saniye, güvenlik duvarı monitörü niye yanıp söndü?",
  ],
  // High-suspicion typo reactions: sharper whispers without screaming alarms.
  "mistake-high": [
    "Tutanaklar için o son kelimeyi bir tekrar alabilir miyiz?",
    "O saçmalığı benden başka duyan oldu mu?",
    "Az önce sesli olarak dosya yolu mu okudu o?",
    "Pardon ama o hangi dildi tam olarak?",
    "Tamam, o kulağa şüpheli derecede hex kodu gibi geldi.",
    "O kesinlikle gerçek bir finans terimi değildi.",
    "Dur—az önce şifre mi söyledi o?",
  ],
  // Low-suspicion typo reactions: casual, subtle side-comments on a slip of the tongue.
  "mistake-low": [
    "Orada dili biraz dolandı sanki.",
    "Az önce bir heceyi mi yuttu?",
    "Klimadan içerisi kurudur muhtemelen.",
    "Arada tuhaf bir hece duydum gibi oldu.",
    "Bir saniye, o kelime neydi öyle?",
    "Plaza jargonu muydu yoksa dil sürçmesi mi?",
    "Oha, o kelimeyi az daha kaybediyordu.",
  ],
  // Critical 100% suspicion whispers while security closes in during the hidden grace window.
  overload: [
    "Hey, biri güvenliği aradı mı şimdiden?",
    "Ben çaktırmadan uyumluluk ekibine yazıyorum şu an.",
    "O elindeki... o hack kumandası mı yoksa?",
    "Tamam, biri şu kapıyı tutsun hemen.",
    "Sakın kürsüden kaçmasına izin vermeyin.",
    "Aynen, güvenliklere işaret verin de gelsinler.",
  ],
  // Subtle remarks when the speaker freezes right inside a word.
  "pause-mid-word": [
    "O hecenin devamını getirecek mi acaba?",
    "Kelimenin tam ortasında mı durdu az önce?",
    "Yarım kelime ve sonra... bomboş sessizlik mi?",
    "Alla alla, kelime havada buharlaştı resmen.",
    "Nefes almak için bayağı garip bir yer.",
    "Dur, prompterı mı dondu bunun?",
    "Düşünce akışını kaybetmek için çok tuhaf bir an.",
  ],
  // Subtle remarks when a safe sentence or clause breather stretches on too long.
  "pause-sentence-break": [
    "İçeriden cırcır böceği sesi duyan tek ben miyim?",
    "Sonraki slaytı mı bekliyoruz şu an?",
    "Büyük gerilim... umarım sıradaki cümle iyidir.",
    "Dramatik es... sanki bir tık fazla uzadı.",
    "İki cümle arasında bayağı uzun bir boşluk oldu.",
    "Tamam güzel nefes aldın, ne zaman istersen artık.",
    "Hâlâ bizimle misin orada?",
  ],
  // Subtle remarks when the speaker stalls between words mid-sentence.
  "pause-word-break": [
    "Espri patlamasını mı bekliyoruz şu an?",
    "Orada bayağı garip bir sessizlik oldu.",
    "Cümlenin ortasında bir takıldı sanki.",
    "İçerisi bir anda garip şekilde sessizleşmedi mi?",
    "Sıradaki cümleyi unutmuş gibi duruyor.",
    "O kumandaya fazla derin daldı sanki.",
    "Şey... iyi misin orada?",
  ],
  // Subtle remarks when the speaker fails to shine the laser on the active slide target while talking about it.
  "pointer-hold": [
    "Grafiği gösterecek mi yoksa...?",
    "Elinde lazer işaretçi olduğunu mu unuttu?",
    "Alo? Slayttaki hangi kutudan bahsediyor?",
    "Hangi sayıdan söz ettiğini hiç anlamadım.",
    "Lazer işaretçinin pili mi bitti acaba?",
    "O lazer grafik hariç her yerde geziyor.",
    "Bir dakika, slaytın neresini anlatıyor şu an?",
  ],
  // Subtle remarks when the speaker awkwardly leaves the laser parked on an old slide spot after moving on.
  "pointer-release": [
    "O kırmızı noktayı orada mı park edecek?",
    "Eli lazerin üstünde mi dondu kaldı?",
    "Tamam artık lazeri kapatabilirsin.",
    "Biri lazerin hâlâ eski etikette kaldığını söylesin.",
    "Şey, hâlâ bir önceki maddeye lazer tutuyor...",
    "Orayı geçtik, niye hâlâ orayı gösteriyor?",
    "Kırmızı nokta niye hâlâ o kutunun üstünde duruyor?",
  ],
  // High-suspicion steady state: hushed distrust across the conference table.
  suspicious: [
    "Dur bir saniye, konferans hattını sessize alıyorum.",
    "Şu an inanılmaz hızlı not alıyorum.",
    "Garip bir elektrik alan tek ben miyim?",
    "Bu sunumda derinden ters giden bir şeyler var.",
    "O projeksiyon denetim raporuyla hiç uyuşmuyor.",
    "Dur ya, bu danışmanı kim çağırdı buraya?",
    "Elindeki kumanda niye öyle yanıp sönüyor?",
  ],
  // Pre-run remarks before the first keystroke starts the presentation.
  waiting: [
    "Tüm gözler kürsüde.",
    "Hadi bakalım, görelim şu Ç4 rakamlarını.",
    "Kahveler kondu, dinliyoruz.",
    "Söz tamamen sende.",
    "Umarım geçen çeyrektekinden kısa sürer.",
    "Ne zaman hazırsan başlayabiliriz.",
  ],
};

// Selects a random remark from the requested category while excluding previousRemark so consecutive picks never repeat verbatim.
export function pickRandomRemark(
  category: RemarkCategory,
  previousRemark?: string,
): string {
  // Filter out the currently visible line so back-to-back mistakes or transitions always surface fresh copy; skipping this allows jarring duplicate rolls.
  const candidates = AUDIENCE_REMARKS[category].filter(
    (remark) => remark !== previousRemark,
  );
  // Pick a uniform random index across the remaining candidates.
  const randomIndex = Math.floor(Math.random() * candidates.length);
  return candidates[randomIndex];
}
