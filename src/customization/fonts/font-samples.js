// One short sentence per site language, shown as the live sample in Preferences > General, so the chosen font is
// previewed in the script it is meant for ("Every book opens a quiet room of its own.").
export const FONT_SAMPLES = {
  en: "Every book opens a quiet room of its own.",
  hi: "हर किताब अपना एक शांत कमरा खोल देती है।",
  ur: "ہر کتاب اپنا ایک پرسکون کمرہ کھول دیتی ہے۔",
  ar: "كل كتاب يفتح غرفة هادئة خاصة به.",
  es: "Cada libro abre una habitación tranquila propia.",
  fr: "Chaque livre ouvre une pièce paisible qui lui est propre.",
  zh: "每一本书都会打开一间属于它的安静房间。",
  ja: "どの本も、それだけの静かな部屋を開いてくれます。",
  de: "Jedes Buch öffnet einen stillen Raum für sich.",
  ru: "Каждая книга открывает свою тихую комнату.",
  bn: "প্রতিটি বই নিজের একটি শান্ত ঘর খুলে দেয়।",
  ta: "ஒவ்வொரு புத்தகமும் தனக்கே உரிய அமைதியான அறையைத் திறக்கிறது.",
  te: "ప్రతి పుస్తకం తనదైన ఒక ప్రశాంతమైన గదిని తెరుస్తుంది.",
  mr: "प्रत्येक पुस्तक आपली स्वतःची एक शांत खोली उघडते.",
  gu: "દરેક પુસ્તક પોતાનો એક શાંત ઓરડો ખોલી આપે છે.",
  kn: "ಪ್ರತಿ ಪುಸ್ತಕವೂ ತನ್ನದೇ ಆದ ಒಂದು ಶಾಂತ ಕೋಣೆಯನ್ನು ತೆರೆಯುತ್ತದೆ.",
  ml: "ഓരോ പുസ്തകവും സ്വന്തമായ ഒരു ശാന്തമായ മുറി തുറക്കുന്നു.",
  pa: "ਹਰ ਕਿਤਾਬ ਆਪਣਾ ਇੱਕ ਸ਼ਾਂਤ ਕਮਰਾ ਖੋਲ੍ਹ ਦਿੰਦੀ ਹੈ।",
  pt: "Cada livro abre uma sala tranquila só sua.",
  it: "Ogni libro apre una stanza tranquilla tutta sua.",
  ko: "모든 책은 저마다의 조용한 방을 열어 줍니다.",
  tr: "Her kitap kendine ait sessiz bir oda açar.",
  fa: "هر کتاب اتاقی آرام و مخصوص به خود را باز می‌کند.",
};
export const fontSample = (lang) => FONT_SAMPLES[lang] || FONT_SAMPLES.en;
