// v5: Jost became the default (the Book Land look), so earlier saved choices start again from Jost.
export const STORAGE_KEY = "bookqubit.font.preferences.v5";
export const MAX_FONTS_PER_LANGUAGE = 10;

// The first font of a list is the default. Jost: the geometric sans the whole platform is designed around.
const LATIN_FONTS_10 = [
  { id: "jost", name: "Jost", cssVar: "var(--font-jost)" },
  { id: "inter", name: "Inter", cssVar: "var(--f-inter)" },
  { id: "jakarta", name: "Plus Jakarta Sans", cssVar: "var(--f-jakarta)" },
  { id: "dm-sans", name: "DM Sans", cssVar: "var(--f-dm-sans)" },
  { id: "newsreader", name: "Newsreader", cssVar: "var(--f-newsreader)" },
  { id: "lora", name: "Lora", cssVar: "var(--f-lora)" },
  { id: "merriweather", name: "Merriweather", cssVar: "var(--f-merriweather)" },
  { id: "playfair", name: "Playfair Display", cssVar: "var(--f-playfair)" },
  { id: "source-serif", name: "Source Serif 4", cssVar: "var(--f-source-serif)" },
  { id: "jetbrains-mono", name: "JetBrains Mono", cssVar: "var(--f-jetbrains-mono)" },
  { id: "plex-mono", name: "IBM Plex Mono", cssVar: "var(--f-plex-mono)" },
];

const DEVANAGARI_FONTS = [
  { id: "noto-deva", name: "Noto Sans Devanagari", cssVar: "var(--f-noto-deva)" },
  { id: "hind", name: "Hind", cssVar: "var(--f-hind)" },
  { id: "mukta", name: "Mukta", cssVar: "var(--f-mukta)" },
  { id: "poppins", name: "Poppins", cssVar: "var(--f-poppins)" },
  { id: "rozha-one", name: "Rozha One", cssVar: "var(--f-rozha-one)" },
];

const ARABIC_SCRIPT_FONTS = [
  { id: "noto-ar-sans", name: "Noto Sans Arabic", cssVar: "var(--f-noto-ar-sans)" },
  { id: "noto-ar-naskh", name: "Noto Naskh Arabic", cssVar: "var(--f-noto-ar-naskh)" },
  { id: "cairo", name: "Cairo", cssVar: "var(--f-cairo)" },
  { id: "tajawal", name: "Tajawal", cssVar: "var(--f-tajawal)" },
  { id: "almarai", name: "Almarai", cssVar: "var(--f-almarai)" },
];

function capFonts(list) {
  return list.slice(0, MAX_FONTS_PER_LANGUAGE);
}

export const LANGUAGE_FONT_CATALOG = [
  { code: "en", label: "English", native: "English", dir: "ltr", fonts: capFonts(LATIN_FONTS_10) },
  { code: "hi", label: "Hindi", native: "हिन्दी", dir: "ltr", fonts: capFonts(DEVANAGARI_FONTS) },
  { code: "ur", label: "Urdu", native: "اردو", dir: "rtl", fonts: capFonts(ARABIC_SCRIPT_FONTS) },
  { code: "ar", label: "Arabic", native: "العربية", dir: "rtl", fonts: capFonts(ARABIC_SCRIPT_FONTS) },
  {
    code: "bn",
    label: "Bengali",
    native: "বাংলা",
    dir: "ltr",
    fonts: capFonts([
      { id: "noto-beng", name: "Noto Sans Bengali", cssVar: "var(--f-noto-beng)" },
      { id: "hind-siliguri", name: "Hind Siliguri", cssVar: "var(--f-hind-siliguri)" },
      { id: "galada", name: "Galada", cssVar: "var(--f-galada)" },
    ]),
  },
  {
    code: "ta",
    label: "Tamil",
    native: "தமிழ்",
    dir: "ltr",
    fonts: capFonts([
      { id: "noto-tamil", name: "Noto Sans Tamil", cssVar: "var(--f-noto-tamil)" },
      { id: "hind-madurai", name: "Hind Madurai", cssVar: "var(--f-hind-madurai)" },
    ]),
  },
  {
    code: "te",
    label: "Telugu",
    native: "తెలుగు",
    dir: "ltr",
    fonts: capFonts([
      { id: "noto-telugu", name: "Noto Sans Telugu", cssVar: "var(--f-noto-telugu)" },
      { id: "hind-guntur", name: "Hind Guntur", cssVar: "var(--f-hind-guntur)" },
    ]),
  },
  {
    code: "kn",
    label: "Kannada",
    native: "ಕನ್ನಡ",
    dir: "ltr",
    fonts: capFonts([
      { id: "noto-kannada", name: "Noto Sans Kannada", cssVar: "var(--f-noto-kannada)" },
    ]),
  },
  {
    code: "ml",
    label: "Malayalam",
    native: "മലയാളം",
    dir: "ltr",
    fonts: capFonts([
      { id: "noto-malayalam", name: "Noto Sans Malayalam", cssVar: "var(--f-noto-malayalam)" },
    ]),
  },
  { code: "mr", label: "Marathi", native: "मराठी", dir: "ltr", fonts: capFonts(DEVANAGARI_FONTS) },
  {
    code: "gu",
    label: "Gujarati",
    native: "ગુજરાતી",
    dir: "ltr",
    fonts: capFonts([
      { id: "noto-gujarati", name: "Noto Sans Gujarati", cssVar: "var(--f-noto-gujarati)" },
      { id: "hind-vadodara", name: "Hind Vadodara", cssVar: "var(--f-hind-vadodara)" },
    ]),
  },
  {
    code: "pa",
    label: "Punjabi",
    native: "ਪੰਜਾਬੀ",
    dir: "ltr",
    fonts: capFonts([
      { id: "noto-gurmukhi", name: "Noto Sans Gurmukhi", cssVar: "var(--f-noto-gurmukhi)" },
      { id: "anek-gurmukhi", name: "Anek Gurmukhi", cssVar: "var(--f-anek-gurmukhi)" },
    ]),
  },
  { code: "es", label: "Spanish", native: "Español", dir: "ltr", fonts: capFonts(LATIN_FONTS_10) },
  { code: "fr", label: "French", native: "Français", dir: "ltr", fonts: capFonts(LATIN_FONTS_10) },
  { code: "de", label: "German", native: "Deutsch", dir: "ltr", fonts: capFonts(LATIN_FONTS_10) },
  { code: "pt", label: "Portuguese", native: "Português", dir: "ltr", fonts: capFonts(LATIN_FONTS_10) },
  { code: "it", label: "Italian", native: "Italiano", dir: "ltr", fonts: capFonts(LATIN_FONTS_10) },
  { code: "ru", label: "Russian", native: "Русский", dir: "ltr", fonts: capFonts(LATIN_FONTS_10) },
  {
    code: "ja",
    label: "Japanese",
    native: "日本語",
    dir: "ltr",
    fonts: capFonts([
      { id: "noto-jp", name: "Noto Sans JP", cssVar: "var(--f-noto-jp)" },
      { id: "noto-serif-jp", name: "Noto Serif JP", cssVar: "var(--f-noto-serif-jp)" },
      { id: "mplus-1p", name: "M PLUS 1p", cssVar: "var(--f-mplus-1p)" },
      { id: "kosugi", name: "Kosugi", cssVar: "var(--f-kosugi)" },
    ]),
  },
  {
    code: "zh",
    label: "Chinese (Simplified)",
    native: "中文",
    dir: "ltr",
    fonts: capFonts([
      { id: "noto-sc", name: "Noto Sans SC", cssVar: "var(--f-noto-sc)" },
      { id: "noto-serif-sc", name: "Noto Serif SC", cssVar: "var(--f-noto-serif-sc)" },
      { id: "zcool-xiaowei", name: "ZCOOL XiaoWei", cssVar: "var(--f-zcool-xiaowei)" },
    ]),
  },
  {
    code: "ko",
    label: "Korean",
    native: "한국어",
    dir: "ltr",
    fonts: capFonts([
      { id: "noto-kr", name: "Noto Sans KR", cssVar: "var(--f-noto-kr)" },
      { id: "noto-serif-kr", name: "Noto Serif KR", cssVar: "var(--f-noto-serif-kr)" },
    ]),
  },
  {
    code: "th",
    label: "Thai",
    native: "ไทย",
    dir: "ltr",
    fonts: capFonts([
      { id: "noto-thai", name: "Noto Sans Thai", cssVar: "var(--f-noto-thai)" },
      { id: "prompt", name: "Prompt", cssVar: "var(--f-prompt)" },
    ]),
  },
  { code: "tr", label: "Turkish", native: "Türkçe", dir: "ltr", fonts: capFonts(LATIN_FONTS_10) },
  { code: "fa", label: "Persian", native: "فارسی", dir: "rtl", fonts: capFonts(ARABIC_SCRIPT_FONTS) },
  { code: "vi", label: "Vietnamese", native: "Tiếng Việt", dir: "ltr", fonts: capFonts(LATIN_FONTS_10) },
  {
    code: "he",
    label: "Hebrew",
    native: "עברית",
    dir: "rtl",
    fonts: capFonts([
      { id: "noto-hebrew", name: "Noto Sans Hebrew", cssVar: "var(--f-noto-hebrew)" },
      { id: "frank-ruhl", name: "Frank Ruhl Libre", cssVar: "var(--f-frank-ruhl)" },
    ]),
  },
];

export function getLanguageConfig(code) {
  return (
    LANGUAGE_FONT_CATALOG.find((l) => l.code === code) ||
    LANGUAGE_FONT_CATALOG[0]
  );
}

export function getDefaultFontForLocale(code) {
  const cfg = getLanguageConfig(code);
  return cfg.fonts[0];
}