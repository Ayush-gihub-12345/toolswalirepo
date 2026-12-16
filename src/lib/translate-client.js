"use client";
// The browser's side of translating: asks our own /api/translate (translated once for everyone), and when that has no
// answer (no AI on a local machine, or the day's allowance is used) the free service the book pages already use.
import { sentences, looksEnglish, isEnglish, poemQuery, translatedAudioUrl } from "./translate-text";
import { translateText } from "./browserTranslate";

const BATCH = 50;
const KEEP = 1500; // per language, on this device
const stores = new Map();
let freeUsedUp = false; // the free service has a daily allowance per visitor

function store(lang) {
  if (!stores.has(lang)) {
    let saved = [];
    try { saved = JSON.parse(localStorage.getItem(`bq_ui2:${lang}`)) || []; } catch { /* none kept */ }
    stores.set(lang, new Map(saved));
  }
  return stores.get(lang);
}
function save(lang) {
  const kept = [...store(lang)].filter(([a, b]) => a !== b).slice(-KEEP);
  try { localStorage.setItem(`bq_ui2:${lang}`, JSON.stringify(kept)); } catch { /* storage full or off */ }
}

/** The same list in `lang`; a text that could not be translated comes back as it was. */
export async function translateMany(texts, lang) {
  if (!lang || lang === "en") return texts;
  const memo = store(lang);
  const missing = [...new Set(texts.filter((t) => t && !memo.has(t)))];
  for (let i = 0; i < missing.length; i += BATCH) {
    const batch = missing.slice(i, i + BATCH);
    let made = [], ai = true; // a refusal or no network is not a reason to use the free one
    try {
      const r = await fetch("/api/translate", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ lang, texts: batch }) });
      if (r.ok) { const j = await r.json(); made = j.texts || []; ai = !!j.ai; }
    } catch { /* offline */ }
    // Only where there is no AI (a local machine): the free service is too rough on short labels to patch up the live site.
    const rest = ai ? [] : batch.map((t, k) => (made[k] ? null : k)).filter((k) => k !== null);
    for (let j = 0; j < rest.length && !freeUsedUp; j += 4) {
      await Promise.all(rest.slice(j, j + 4).map(async (k) => {
        const out = await translateText(batch[k], lang).catch(() => null);
        if (/MYMEMORY/.test(out)) freeUsedUp = true;
        else if (out && !/QUERY LENGTH|INVALID/.test(out)) made[k] = out;
      }));
    }
    // What could not be translated is kept for this visit only, so a later one tries again.
    batch.forEach((t, k) => memo.set(t, made[k] || t));
    save(lang);
  }
  return texts.map((t) => memo.get(t) ?? t);
}

export const translateLongText = async (text, lang) => (await translateMany(sentences(text), lang)).join(" ");

/** A block of text with its line breaks kept: a description, a summary. */
export async function translateBlock(text, lang) {
  const lines = String(text).split("\n");
  await translateMany(lines.flatMap(sentences), lang); // one round, then each line from memory
  return (await Promise.all(lines.map((l) => translateLongText(l, lang)))).join("\n");
}

/** A book's audio track in the reader's language. A recording of the English cannot be reused, so it gets a new one. */
export async function inReaderLanguage(track, lang) {
  if (!lang || lang === "en" || !track?.text || !looksEnglish(track.text)) return track;
  const text = await translateLongText(track.text, lang);
  if (text === sentences(track.text).join(" ")) return track;
  return { ...track, text, lang, src: translatedAudioUrl(track.src, text, lang), liveFallback: false };
}

/** A poem's lines in `lang`, or null to read it as written. */
export async function poemIn(track, lines, lang) {
  const q = poemQuery(track.href);
  if (q && !String(track.id).startsWith("opening:")) {
    try {
      const r = await fetch(`/api/prasang/translate?${q}&to=${lang}`);
      const j = r.ok ? await r.json() : null;
      if (j?.lines?.length) return j.lines;
    } catch { /* below */ }
  }
  if (!lines.some(isEnglish)) return null;
  await translateMany(lines.flatMap(sentences), lang); // one round, then each line from memory
  const out = [];
  for (const l of lines) out.push(await translateLongText(l, lang));
  return out.some((l, i) => l !== lines[i]) ? out : null;
}
