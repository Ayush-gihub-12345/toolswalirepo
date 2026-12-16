// The list of supported language codes, with zero server-only dependencies
// (no next/headers) — split out from lib/lang.js specifically so this can be
// imported by middleware.js, which runs in the Edge runtime and can't safely
// pull in next/headers just to reach one constant.
export const LANGUAGES = [
  { code: "en", name: "English" },
  // Popular Indian languages
  { code: "hi", name: "हिंदी" },
  { code: "bn", name: "বাংলা" },
  { code: "te", name: "తెలుగు" },
  { code: "mr", name: "मराठी" },
  { code: "ta", name: "தமிழ்" },
  { code: "gu", name: "ગુજરાતી" },
  { code: "kn", name: "ಕನ್ನಡ" },
  { code: "ml", name: "മലയാളം" },
  { code: "pa", name: "ਪੰਜਾਬੀ" },
  { code: "ur", name: "اردو" },
  // Popular world languages
  { code: "es", name: "Español" },
  { code: "fr", name: "Français" },
  { code: "de", name: "Deutsch" },
  { code: "pt", name: "Português" },
  { code: "it", name: "Italiano" },
  { code: "ru", name: "Русский" },
  { code: "zh", name: "中文" },
  { code: "ja", name: "日本語" },
  { code: "ko", name: "한국어" },
  { code: "ar", name: "العربية" },
  { code: "tr", name: "Türkçe" },
  { code: "fa", name: "فارسی" },
];

export const RTL = ["ur", "ar", "fa", "ps"];
