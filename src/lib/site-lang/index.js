// The words around the tools (menus, buttons, headings and the welcome card) in the languages people can choose. The
// tools' own text is English. Each language is a file of its own, loaded when it is chosen. {x} stands for a name.
export const KEYS = `Files|Money|Health|Science|Engineering|Home|Text|Developer|Web and SEO|Media|Faith|Money and work|Health and living|Maths and science|Home and garden|Text and typing|Media and games|Faith and stars|All tools|Popular tools|Tool sets|All categories|Most used|Other categories|About|Find a tool or calculator|Load example|Pin|Pinned|Copy link|Share result|Clear|Calculate|Convert|Find|Check|Compare|Generate|Solve|Evaluate|Estimate|Test|Your details|Solve for|Result|Quick answer|Common questions|The formula|Often used with|How to use {x}|More in {x}|Welcome to QubitTools|Choose your language to begin.|Language|Search a language|No language found|We use cookies to keep your settings and count visits.|Accept all|Only what is needed|Language and cookies`.split("|");
// Code, name in the language itself, name in English, and its word for "language".
export const SITE_LANGS = [
  ["en", "English", "English", "Language"], ["hi", "हिन्दी", "Hindi", "भाषा"], ["bn", "বাংলা", "Bengali", "ভাষা"], ["te", "తెలుగు", "Telugu", "భాష"], ["mr", "मराठी", "Marathi", "भाषा"], ["ta", "தமிழ்", "Tamil", "மொழி"],
  ["gu", "ગુજરાતી", "Gujarati", "ભાષા"], ["kn", "ಕನ್ನಡ", "Kannada", "ಭಾಷೆ"], ["ml", "മലയാളം", "Malayalam", "ഭാഷ"], ["pa", "ਪੰਜਾਬੀ", "Punjabi", "ਭਾਸ਼ਾ"], ["ur", "اردو", "Urdu", "زبان"],
];
const FILES = { hi: () => import("./hi.js"), bn: () => import("./bn.js"), te: () => import("./te.js"), mr: () => import("./mr.js"), ta: () => import("./ta.js"), gu: () => import("./gu.js"), kn: () => import("./kn.js"), ml: () => import("./ml.js"), pa: () => import("./pa.js"), ur: () => import("./ur.js") };

/** The words of a language as a Map from the English ones; empty for English and for a language there is no file for. */
export async function wordsOf(code) {
  if (!Object.hasOwn(FILES, code)) return new Map();
  const words = (await FILES[code]()).default.split("|");
  return new Map(KEYS.map((k, i) => [k, words[i]]));
}
const PATTERNS = KEYS.filter((k) => k.includes("{x}")).map((k) => [k, k.replace("{x}", "")]);
/** One piece of text in the language of the words, or null when there is nothing to change. */
export function say(words, text) {
  const s = text.trim();
  if (!s || s.length > 120) return null;
  const same = words.get(s);
  if (same) return text.replace(s, () => same);
  for (const [k, start] of PATTERNS) if (s.startsWith(start) && words.has(k)) return words.get(k).replace("{x}", () => s.slice(start.length));
  return null;
}
