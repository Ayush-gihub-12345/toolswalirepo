// Client-side TRANSLITERATION — spelling an English proper noun (book title,
// author name, publisher name) phonetically in the visitor's script (e.g.
// "Atomic Habits" -> "एटॉमिक हैबिट्स" in Hindi), not translating its meaning.
// That's a deliberately different job from browserTranslate.js (which
// handles description/summary/key_points and is left untouched): a reader
// browsing in Hindi still wants to recognize the English title by how it
// sounds, the way Indian bookstores and shelves actually label English
// books — not a semantic translation of the words.
//
// Uses Google's public "Input Tools" transliteration endpoint (the same
// engine behind Google's IME keyboards) — same pattern as
// browserTranslate.js: called from the browser only, cached in localStorage
// forever after (see CACHE_PREFIX's version note below for the one
// exception: a cache-format change invalidates old entries).
//
// Important limitation, stated plainly rather than oversold: this is a
// phonetic-input engine, not a pronunciation-aware transliterator. It has no
// English lexicon, so a word whose spelling doesn't fully determine its
// pronunciation (e.g. "read", which sounds different in "I read books" vs
// "I have read it") gets one phonetic guess with no way to know which
// reading was meant — sometimes the wrong one. This is an inherent ceiling
// of applying an IME (built for informal romanized typing) to English
// orthography, not something a better prompt/config fixes. What IS fixed
// here: word-by-word requests instead of one whole-string request (see
// transliterateWord/transliterateTitle below — keeps one bad word from
// dragging down every word after it in the same title), and
// TitleTransliterated.jsx now keeps the original English text available via
// a title="" tooltip, so a reader who doesn't recognize the phonetic
// rendering can still see the real title.
//
// Chinese and Korean reject the request outright, and Japanese returned
// garbled mixed kanji/kana nonsense for an English phrase — so those three
// are deliberately NOT in this map and fall through to the original title
// unchanged, rather than ship broken output. Latin-script languages
// (es/fr/de/pt/it) need no transliteration at all (confirmed: the API
// itself just echoes the input back for these) and are skipped before ever
// making a network call.
import { decodeEntities } from "@/lib/html-entities";

const ITC_BY_LANG = {
  hi: "hi-t-i0-und", // Hindi
  bn: "bn-t-i0-und", // Bengali
  te: "te-t-i0-und", // Telugu
  mr: "mr-t-i0-und", // Marathi
  ta: "ta-t-i0-und", // Tamil
  gu: "gu-t-i0-und", // Gujarati
  kn: "kn-t-i0-und", // Kannada
  ml: "ml-t-i0-und", // Malayalam
  pa: "pa-t-i0-und", // Punjabi
  ur: "ur-t-i0-und", // Urdu
  ru: "ru-t-i0-und", // Russian
  ar: "ar-t-i0-und", // Arabic
  fa: "fa-t-i0-und", // Persian
};

const ENDPOINT = "https://inputtools.google.com/request";
// v2: switched from whole-string to word-by-word transliteration (see
// transliterateTitle below) — a v1-cached whole-string result is a different
// shape/quality of output, so it must not be read back as if it were a v2
// word-level cache hit. Same reasoning as CACHE_VERSION in db.js: a stored
// value's meaning changed under what would otherwise be the same key.
const CACHE_PREFIX = "bq_tl5:"; // v5: a word that began with a bare vowel sign ("िमूस्ती", "ृथ्वीक") is repaired; v4 entries keep those; v3 entries have "&amp;" and "थे" for "The"

function cacheKey(text, lang) {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (Math.imul(31, h) + text.charCodeAt(i)) | 0;
  return `${CACHE_PREFIX}${lang}:${h}`;
}
function readCache(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function writeCache(key, value) {
  try { localStorage.setItem(key, value); } catch { /* storage full/unavailable — skip caching */ }
}

// One word -> its phonetic spelling in the target script, via a single
// Input Tools request. Splitting the caller's title into individual API
// calls (rather than sending the whole title as one string) matters because
// the IME's language model works on word boundaries: sent as one string, a
// short/common word early in a title can bias how the model reads letters
// later in the string, and any one word going wrong corrupts everything
// after it in the same response. Word-level requests contain a bad guess to
// just that word, and words are cached (and can be fixed/re-fetched)
// independently instead of the whole title needing to invalidate together.
async function transliterateWord(word, itc) {
  const url = `${ENDPOINT}?text=${encodeURIComponent(word)}&itc=${itc}&num=1&cp=0&cs=1&ie=utf-8&oe=utf-8`;
  const res = await fetch(url);
  const data = await res.json();
  // Shape: ["SUCCESS",[["input text",["candidate1","candidate2",...],...]]]
  const out = data?.[0] === "SUCCESS" ? data[1]?.[0]?.[1]?.[0] : null;
  if (!out) return out;
  // The service answers with HTML entities for punctuation ("&quot;" for a quote mark).
  return fixLeadingVowelSign(out.replace(/&(quot|#39|apos|amp|lt|gt);/g, (_m, e) => ({ quot: '"', "#39": "'", apos: "'", amp: "&", lt: "<", gt: ">" })[e]));
}

// The engine sometimes starts a word with a dependent vowel sign and no consonant to carry it ("imusti" -> "िमूस्ती",
// "Rithvik" -> "ृथ्वीक"), which renders as a stray mark. The Indic blocks share one layout, so the sign is turned into
// the full vowel at the same offset ("ि" -> "इ", "ा" -> "आ"); the vocalic "ृ" is "ri" in English names, so it becomes
// "र" + "ि". A leading anusvara/visarga/candrabindu carries no sound on its own and is dropped.
const INDIC_BASES = [0x0900, 0x0980, 0x0A00, 0x0A80, 0x0B80, 0x0C00, 0x0C80, 0x0D00]; // Devanagari ... Malayalam
const SIGN_TO_VOWEL = { 0x3e: 0x06, 0x3f: 0x07, 0x40: 0x08, 0x41: 0x09, 0x42: 0x0a, 0x46: 0x0e, 0x47: 0x0f, 0x48: 0x10, 0x4a: 0x12, 0x4b: 0x13, 0x4c: 0x14 };
export function fixLeadingVowelSign(word) {
  if (!word) return word;
  let out = word;
  for (let guard = 0; guard < 3 && out; guard++) {
    const c = out.codePointAt(0);
    const base = INDIC_BASES.find((b) => c >= b && c < b + 0x80);
    if (base === undefined) return out;
    const off = c - base;
    const rest = out.slice(1);
    if (off >= 0x01 && off <= 0x03) { out = rest; continue; }
    if (off === 0x43) return String.fromCodePoint(base + 0x30, base + 0x3f) + rest; // "ृ" -> "रि"
    if (SIGN_TO_VOWEL[off] !== undefined) return String.fromCodePoint(base + SIGN_TO_VOWEL[off]) + rest;
    return out;
  }
  return out;
}

// Splits on whitespace, keeping the separators so punctuation/spacing in the
// original title is preserved exactly (e.g. "Atomic Habits: An Easy Way"
// keeps its colon and spacing, only the words themselves get transliterated).
const WORD_SPLIT = /(\s+)/;

// The phonetic-input engine has no concept of accented Latin letters. Given
// "García" it returns a malformed Devanagari sequence (a vowel sign with no
// consonant to attach to, which renders as a dotted circle), so any author or
// title with an accent came out visibly broken. Folding to the base letters
// first ("Garcia") gives the engine something it can spell.
//
// Only words that are entirely Latin script get folded. A word in another
// script is passed through untouched: stripping combining marks from Hindi,
// Arabic, Korean etc. would destroy it, since those marks are part of the
// letters. (The caller already skips parts with no ASCII letter at all.)
const LATIN_WORD = /^[\p{Script=Latin}\p{M}'’.\-]+$/u;
function foldAccents(word) {
  return LATIN_WORD.test(word) ? word.normalize("NFD").replace(/\p{M}/gu, "") : word;
}

// The engine reads "The" as a word to type, not the article, and gives "थे" (Hindi for "were"). Small English words
// that come up in every title are spelled the way Indian bookshops spell them. Devanagari only (Hindi, Marathi).
const SMALL_WORDS_DEVANAGARI = {
  the: "द", a: "ए", an: "एन", of: "ऑफ़", and: "एंड", in: "इन", to: "टू", for: "फ़ॉर", on: "ऑन", at: "एट", by: "बाय",
  with: "विद", from: "फ़्रॉम", is: "इज़", or: "ऑर", as: "एज़", my: "माय", you: "यू", your: "योर", it: "इट", i: "आई",
};
const SMALL_WORDS = { hi: SMALL_WORDS_DEVANAGARI, mr: SMALL_WORDS_DEVANAGARI };

// Words the engine cannot spell by sound are left exactly as written: acronyms ("NASA", "R&AW", "USA"), and anything
// with digits or symbols inside ("3D", "C++"). A letter-by-letter guess ("र&ाव") is worse than the original.
const KEEP_AS_WRITTEN = /^(?:[A-Z]{2,6}|[\p{L}\d]*[\d&+/@#%][\p{L}\d&+/@#%]*)$/u;

// Splits "Memory," into leading punctuation, the word and trailing punctuation, so only the word goes to the engine.
const EDGES = /^([^\p{L}\d]*)(.*?)([^\p{L}\d]*)$/su;

// Exported for tests: the word-level rules, without the network.
export function planWord(part, lang) {
  const [, pre, core, post] = EDGES.exec(part);
  if (!core || !/[a-zA-Z]/.test(core)) return { keep: part };
  const small = SMALL_WORDS[lang]?.[core.toLowerCase()];
  if (small) return { keep: `${pre}${small}${post}` };
  if (KEEP_AS_WRITTEN.test(core)) return { keep: part };
  return { pre, core, post };
}

export async function transliterateTitle(text, lang) {
  if (!text || !lang || lang === "en") return text;
  text = decodeEntities(text);
  const itc = ITC_BY_LANG[lang];
  if (!itc) return text; // unsupported script (Latin langs, zh/ja/ko) — show original

  const key = cacheKey(text, lang);
  const hit = readCache(key);
  if (hit) return hit;

  try {
    const parts = text.split(WORD_SPLIT);
    const results = await Promise.all(
      parts.map((part, i) => {
        // Odd indices are the whitespace separators captured by the split
        // regex's group — pass through unchanged, no API call needed.
        if (i % 2 === 1 || !/[a-zA-Z]/.test(part)) return part;
        const plan = planWord(part, lang);
        if (plan.keep !== undefined) return plan.keep;
        return transliterateWord(foldAccents(plan.core), itc).then((c) => (c ? `${plan.pre}${c}${plan.post}` : part));
      })
    );
    const out = results.join("");
    // Only worth caching (and trusting) if at least one word actually came
    // back transliterated — if every request failed, `out` just equals the
    // original text and there's nothing gained by remembering that.
    if (out !== text) {
      writeCache(key, out);
      return out;
    }
  } catch { /* network/API failure — fall back to the original title below */ }
  return text;
}
