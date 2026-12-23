// Pure helpers behind the web tools: lists of links, ranking exports, posts, ads and mail records.
import { lines, wordsIn } from "./seo-text.js";

/** The host of an address or a bare domain, without www. Empty when it is neither. */
export function hostOf(t) {
  t = String(t ?? "").trim().replace(/^domain:/i, ""); if (!t) return "";
  try { const h = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(t) ? t : `https://${t}`).hostname.toLowerCase().replace(/^www\./, ""); return /^[^.\s]+(\.[^.\s]+)+$/.test(h) ? h : ""; } catch { return ""; }
}
const TWO = /^(co|com|org|net|gov|ac|edu|gen|firm|ind|or|ne)$/;
/** The part of a host someone registers: news.site.co.uk gives site.co.uk. */
export function rootOf(host) { const p = host.split("."); return p.length < 3 ? host : p.slice(p.at(-1).length === 2 && TWO.test(p.at(-2)) ? -3 : -2).join("."); }

/** Rows of a pasted export. The last `nums` columns are numbers; a head line is skipped, and commas in the words are kept. */
export function rowsOf(text, cols, nums) {
  const out = [], bad = [];
  lines(text).forEach((l, i) => {
    let p = l.split(l.includes("\t") ? "\t" : l.includes("|") ? "|" : ",").map((x) => x.trim().replace(/^"|"$/g, ""));
    if (p.length > cols) p = [p.slice(0, p.length - cols + 1).join(", "), ...p.slice(p.length - cols + 1)];
    const n = p.slice(cols - nums).map((x) => (x.replace(/[%$€£₹\s]/g, "") === "" ? NaN : Number(x.replace(/[%$€£₹,\s]/g, ""))));
    if (p.length !== cols || !p[0] || n.some((x) => !Number.isFinite(x) || x < 0)) { if (i || p.length !== cols) bad.push(l); return; }
    out.push([...p.slice(0, cols - nums), ...n]);
  });
  return { rows: out, bad };
}

const SMALL = new Set("a an and are as at be by for from how in into is it its of on or our that the this to was we what when where which who why will with you your html php aspx index page pages category tag en www".split(" "));
/** The words and pairs of words in a list of page addresses, by how many pages have them. */
export function topicsIn(urls) {
  const n = new Map();
  for (const u of urls) {
    let path; try { path = decodeURIComponent(new URL(u).pathname); } catch { continue; }
    const seen = new Set();
    for (const part of path.split("/")) {
      const w = wordsIn(part.replace(/[-_.+]/g, " ")).filter((x) => x.length > 2 && !/^\d+$/.test(x) && !SMALL.has(x));
      w.forEach((x, i) => { seen.add(x); if (w[i + 1]) seen.add(`${x} ${w[i + 1]}`); });
    }
    for (const x of seen) n.set(x, (n.get(x) || 0) + 1);
  }
  return [...n].sort((a, b) => b[1] - a[1] || b[0].length - a[0].length);
}

/** Letters as X counts them: every link is 23, and emoji and Chinese, Japanese or Korean letters are 2. */
export function xLength(t) {
  let links = 0; const rest = String(t).replace(/https?:\/\/\S+/g, () => { links++; return ""; });
  return links * 23 + [...rest.replace(/\p{Extended_Pictographic}(?:\ufe0f|\u200d\p{Extended_Pictographic}|[\u{1f3fb}-\u{1f3ff}])*/gu, "漢")].reduce((s, c) => s + (/[\u1100-\u11ff\u2e80-\ud7ff\uf900-\ufaff\uff00-\uffef\u{20000}-\u{3ffff}]/u.test(c) ? 2 : 1), 0);
}
/** Cuts a long text into posts at sentences, or at words when a sentence is too long. */
export function threadOf(text, max, count = true) {
  const room = max - (count ? 8 : 0), out = []; let now = "";
  const put = (piece, gap) => { const next = now ? now + gap + piece : piece; if (xLength(next) <= room) { now = next; return true; } return false; };
  for (const para of String(text).split(/\n{2,}/).map((x) => x.trim()).filter(Boolean)) {
    let first = true;
    for (const s of para.match(/[^.!?।\n]+[.!?।]*["”’)]*|\n/g)?.map((x) => x.trim()).filter(Boolean) || []) {
      if (!put(s, first && now ? "\n\n" : " ")) {
        if (now) { out.push(now); now = ""; }
        if (!put(s, "")) for (const w of s.split(/\s+/)) if (!put(w, " ")) { if (now) out.push(now); now = ""; if (!put(w, "")) { const c = [...w]; while (c.length > room / 2) out.push(c.splice(0, Math.floor(room / 2)).join("")); now = c.join(""); } }
      }
      first = false;
    }
  }
  if (now) out.push(now);
  return count && out.length > 1 ? out.map((x, i) => `${x} ${i + 1}/${out.length}`) : out;
}

/** The parts of an SPF record. Parts marked `asks` need another DNS question; mail servers allow ten in all. */
export function spfParts(record) {
  return String(record).trim().split(/\s+/).slice(1).map((raw) => {
    const m = /^([+?~-]?)([a-z0-9]+)(?:[:=](.+?))?(?:\/\d+)?$/i.exec(raw); if (!m) return { raw, kind: "unknown" };
    const kind = m[2].toLowerCase(); return { raw, kind, value: m[3] || "", sign: m[1] || "+", asks: ["include", "a", "mx", "ptr", "exists", "redirect"].includes(kind) };
  });
}
/** The tags of a record such as v=DMARC1; p=none. */
export const tagsOf = (record) => Object.fromEntries(String(record).split(";").map((x) => x.split("=")).filter((x) => x.length > 1).map(([k, ...v]) => [k.trim().toLowerCase(), v.join("=").trim()]));

/** Five-star reviews needed so that the shown average, rounded to one decimal, reaches the goal. */
export function starsNeeded(avg, count, goal) { const need = goal - 0.05; if (avg >= need) return 0; return goal >= 5.05 ? Infinity : Math.max(0, Math.ceil((count * (need - avg)) / (5 - need) - 1e-9)); }
export const slug = (t) => wordsIn(String(t).normalize("NFKD").replace(/\p{M}/gu, "")).join("-").replace(/['’]/g, "");
