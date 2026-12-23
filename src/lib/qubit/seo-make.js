// Pure helpers behind the SEO makers and keyword tools.
import { lines, wordsIn } from "./seo-text.js";

const WANT = [
  ["To reach a site", /\b(login|log in|sign in|website|official|app download|customer (care|service)|contact number|homepage)\b/i],
  ["To visit a place", /\b(near me|nearby|open now|directions|closest|opening hours)\b/i],
  ["To buy", /\b(buy|price|prices|cheap|cheapest|deal|deals|discount|coupon|for sale|order|shop|store|online shopping|cost|rental|hire|quote|on sale)\b/i],
  ["To compare", /\b(best|top|vs|versus|review|reviews|compare|comparison|alternative|alternatives|better than|difference between|ranking)\b/i],
  ["To learn", /^(how|what|why|when|where|who|which|can|is|are|does|do|should|will)\b|\b(guide|tutorial|meaning|definition|examples?|ideas|tips|recipe|recipes|learn|explained|history|benefits|diy|template|instructions|symptoms|causes)\b/i],
];
/** What someone who searches this most likely wants. */
export const intentOf = (k) => WANT.find(([, re]) => re.test(k))?.[0] || "Not clear";

export function cleanKeywords(text, { drop = "", least = 1, order = true } = {}) {
  const out = new Map(), no = drop.toLowerCase().split(/[,\n]+/).map((x) => x.trim()).filter(Boolean); let twice = 0, dropped = 0;
  for (const raw of lines(text)) {
    const k = raw.toLowerCase().replace(/["“”[\]+]/g, "").replace(/\s+/g, " ").trim(), w = wordsIn(k); if (!k) continue;
    if (w.length < least || no.some((n) => ` ${w.join(" ")} `.includes(` ${n} `))) { dropped++; continue; }
    const id = order ? [...w].sort().join(" ") : k; if (out.has(id)) twice++; else out.set(id, k);
  }
  return { list: [...out.values()], twice, dropped };
}

/** The share of searchers who click the result at places 1 to 10, from public studies. Further down it fades out. */
export const PLACE = [0.276, 0.158, 0.11, 0.084, 0.063, 0.049, 0.039, 0.033, 0.027, 0.024];
export const clicksAt = (p) => { if (p > 10) return Math.max(0, 0.012 * Math.exp(-(p - 11) / 8)); const lo = Math.floor(p), f = p - lo; return PLACE[lo - 1] + (f ? ((PLACE[lo] ?? 0.012) - PLACE[lo - 1]) * f : 0); };

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
export function titleIdeasFor({ q, k, b = "", c = "", n = 9 }) {
  const w = q.trim().toLowerCase(), W = cap(w), y = new Date().getFullYear(), x = Math.max(2, Math.round(Number(n)) || 9), at = c.trim() ? ` in ${c.trim()}` : "", end = b.trim() ? ` | ${b.trim()}` : "";
  const T = {
    guide: [`${W}: a simple guide`, `${W} for beginners: where to start`, `${W}, explained step by step`, `How ${w} works, in plain words`, `${W}: what to know first`, `${W}: common mistakes and fixes`, `The ${y} guide to ${w}`, `${W}: answers to common questions`],
    list: [`${x} ${w} ideas worth trying`, `${x} best ${w} picks for ${y}`, `${W}: ${x} tips that save time`, `${x} ${w} mistakes to avoid`, `${x} kinds of ${w}, compared`, `Top ${x}: ${w}`],
    product: [`${W}${at}: prices and sizes`, `Buy ${w} online${at}`, `${W}: compare and choose`, `${W} on sale`, `Shop ${w}`, `${W} with fast delivery`],
    service: [`${W}${at}: get a quote`, `${W}${at}: prices and booking`, `${W}${at}, done right`, `Trusted ${w}${at}`, `${W} near you${at}`, `Need ${w}${at}? Call today`],
    home: [...(b.trim() ? [`${b.trim()}: ${w}${at}`, `${b.trim()}, ${w} made simple`] : []), `${W}${at}`, `${W} you can count on${at}`],
  };
  return [...new Set((T[k] || T.guide).flatMap((t) => (k === "home" || !end ? [t] : [`${t}${end}`, t])))];
}
