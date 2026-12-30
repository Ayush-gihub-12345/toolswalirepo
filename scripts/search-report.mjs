// Which pages people see in Google but do not open, and why. Works on your own computer from a Search Console export:
//   Search Console > Performance > Export > Download CSV, unzip it, then:  npm run search:report -- "C:/path/to/folder"
// It reads Queries.csv, finds the page of ours that fits each search (BM25 over names, search words and what a tool does)
// and writes search-report.csv next to it. Pages that need new words get an entry in src/lib/qubit-seo/search-words.js.
import fs from "node:fs";
import path from "node:path";
import { createServer } from "vite";

const stem = (w) => w.replace(/(ings?|ers?|ed|es|s)$/, "").replace(/ity$/, "");
export const words = (s) => (String(s).toLowerCase().match(/[\p{L}\p{N}]+/gu) || []).filter((w) => !/^(a|an|the|of|to|in|for|and|or|is|my|how|what|free|online|tool|tools)$/.test(w)).map((w) => (w.length > 4 ? stem(w) : w));
/** Rows of a CSV file, quotes and all. */
export function csv(text) {
  const rows = [[""]]; let q = false;
  for (const c of text.replace(/^\uFEFF/, "").replace(/\r/g, "")) {
    if (c === '"') q = !q; else if (c === "," && !q) rows.at(-1).push(""); else if (c === "\n" && !q) rows.push([""]); else rows.at(-1)[rows.at(-1).length - 1] += c;
  }
  return rows.filter((r) => r.length > 1);
}
/** A finder over pages: [{ id, text }] where the text of a name is given twice to count more. */
export function finder(pages) {
  const docs = pages.map((p) => { const n = new Map(), w = words(p.text); for (const x of w) n.set(x, (n.get(x) || 0) + 1); return { id: p.id, n, len: w.length }; });
  const df = new Map(), avg = docs.reduce((a, d) => a + d.len, 0) / docs.length;
  for (const d of docs) for (const w of d.n.keys()) df.set(w, (df.get(w) || 0) + 1);
  return (query) => {
    const q = [...new Set(words(query))];
    let best = null;
    for (const d of docs) {
      let score = 0, hit = 0;
      for (const w of q) { const f = d.n.get(w); if (!f) continue; hit++; score += Math.log(1 + (docs.length - df.get(w) + 0.5) / (df.get(w) + 0.5)) * ((f * 2.2) / (f + 1.2 * (0.25 + (0.75 * d.len) / avg))); }
      if (score > (best?.score || 0)) best = { id: d.id, score, cover: hit / q.length };
    }
    return best && best.cover >= 0.6 ? best : null;
  };
}
/** What to do about one search. position is empty when the export has none. */
export function advice({ impressions, clicks, position }, missing) {
  if (impressions < 10) return "Too few views to tell";
  if (position > 20) return "Too low to be seen: needs links and a stronger page, a new title will not help yet";
  if (missing.length) return `Put these words in the title: ${missing.join(", ")}`;
  if (position > 7) return "Close to the top: add to the page and link to it from others";
  if (!clicks || clicks / impressions < 0.01) return "Seen but not opened: look at the search yourself, people may want something else";
  return "Doing well";
}

async function main() {
  const folder = process.argv[2], file = folder && [path.join(folder, "Queries.csv"), folder].find((f) => fs.existsSync(f) && fs.statSync(f).isFile());
  if (!file) { console.error("Give the folder of the Search Console export, the one with Queries.csv in it."); process.exit(1); }
  const vite = await createServer({ configFile: false, logLevel: "error", appType: "custom", server: { middlewareMode: true, hmr: false, ws: false }, resolve: { alias: { "@": path.resolve("src") } } });
  try {
    const { ALL_TOOLS } = await vite.ssrLoadModule("/src/lib/qubit-tools-all.js"), { toolSeo } = await vite.ssrLoadModule("/src/lib/qubit-seo/all.js"), { toolTitle } = await vite.ssrLoadModule("/src/lib/qubit-seo/titles.js");
    const find = finder(ALL_TOOLS.map((t) => ({ id: t.id, text: `${t.name} ${t.name} ${t.keywords || ""} ${t.about}` }))), byId = new Map(ALL_TOOLS.map((t) => [t.id, t]));
    const [head, ...rows] = csv(fs.readFileSync(file, "utf8")), at = (re) => head.findIndex((h) => re.test(h)), [c, i, p] = [at(/click/i), at(/impression/i), at(/position/i)], num = (x) => Number(String(x ?? "").replace(/[,%]/g, ""));
    const out = rows.map((r) => {
      const row = { query: r[0], clicks: num(r[c]), impressions: num(r[i]), position: p < 0 || !r[p] ? "" : num(r[p]) }, hit = find(row.query), title = hit ? toolTitle(byId.get(hit.id), toolSeo(byId.get(hit.id))) : "";
      const have = new Set(words(title)), missing = hit ? words(row.query).filter((w) => !have.has(w)) : [];
      return { ...row, page: hit ? `/${hit.id}` : "", title, advice: hit ? advice(row, missing) : "No page of ours fits this search" };
    }).sort((a, b) => b.impressions - a.impressions);
    const cell = (x) => (/[",\n]/.test(x) ? `"${String(x).replace(/"/g, '""')}"` : x), to = path.join(path.dirname(file), "search-report.csv");
    fs.writeFileSync(to, `\uFEFF${[Object.keys(out[0] || {}), ...out.map(Object.values)].map((r) => r.map(cell).join(",")).join("\n")}\n`);
    for (const o of out.slice(0, 25)) console.log(`${String(o.impressions).padStart(6)} seen ${String(o.clicks).padStart(4)} opened  ${o.query}  ->  ${o.page || "-"}\n        ${o.advice}`);
    console.log(`\n${out.length} searches written to ${to}`);
  } finally { await vite.close(); }
}
if (process.argv[1] && import.meta.url.endsWith(path.basename(process.argv[1]))) await main();
