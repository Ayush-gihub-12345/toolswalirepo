// Pure helpers behind the SEO tools: widths of search titles, robots.txt rules, sitemaps, keyword lists and page code.
export const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export const lines = (t) => String(t ?? "").split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
export const wordsIn = (t) => String(t ?? "").toLowerCase().match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) || [];
export const isUrl = (t) => /^https?:\/\/[^\s/]+\.[^\s/]+/i.test(String(t ?? "").trim());

// Widths of Arial letters, in thousandths of the letter size.
const W = { 222: "ijl", 278: " !,./:;I[]\\ft|", 333: "()-`r", 260: "", 389: "*", 500: "ckJsvxyz", 556: "$?0123456789L_abdeghnopqu#", 584: "+<=>~", 611: "FTZ", 667: "&ABEKPSVXY", 722: "CDHNRUw", 778: "GOQ", 833: "Mm", 889: "%", 944: "W", 1015: "@" }, WIDE = {};
for (const [n, s] of Object.entries(W)) for (const c of s) WIDE[c] = Number(n);
export const pixels = (t, size = 20) => Math.round([...String(t ?? "")].reduce((s, c) => s + (WIDE[c] ?? (/[\u1100-\uffdc\u{1f000}-\u{1ffff}]/u.test(c) ? 1000 : 556)), 0) * size / 1000);
/** Cuts a text at whole words so it fits in `max` pixels, as search results do. */
export function fit(t, max, size = 20) {
  t = String(t ?? "").trim(); if (pixels(t, size) <= max) return t;
  let out = ""; for (const w of t.split(" ")) { if (pixels(`${out} ${w} …`, size) > max) break; out = out ? `${out} ${w}` : w; }
  return `${out || t.slice(0, 40)} …`;
}
export const TITLE_MAX = 580, DESC_MAX = 920, DESC_PHONE = 680;

// ---------- robots.txt ----------
export function parseRobots(text) {
  const groups = [], maps = []; let g = null, open = false;
  for (const raw of String(text ?? "").replace(/^\ufeff/, "").split(/\r?\n/)) {
    const m = /^\s*([A-Za-z-]+)\s*:\s*(.*?)\s*$/.exec(raw.replace(/#.*/, "")); if (!m) continue;
    const k = m[1].toLowerCase(), v = m[2];
    if (k === "user-agent") { if (!open) { g = { agents: [], rules: [] }; groups.push(g); open = true; } g.agents.push(v.toLowerCase()); }
    else if (k === "sitemap") maps.push(v);
    else if (k === "allow" || k === "disallow") { open = false; if (g && v) g.rules.push({ allow: k === "allow", path: v }); }
    else if (k === "crawl-delay") { open = false; if (g) g.delay = v; }
  }
  return { groups, maps };
}
const ruleHits = (rule, path) => new RegExp(`^${rule.replace(/\$$/, "\u0000").replace(/[.+?^{}()|[\]\\$]/g, "\\$&").replace(/\*+/g, ".*").replace(/\u0000/, "$")}`).test(path);
/** Google's way: the group that names the robot, else *; the longest rule that fits wins; allow wins a tie. */
export function robotsAllow(robots, agent, path) {
  const a = agent.toLowerCase(), names = robots.groups.flatMap((g) => g.agents).filter((n) => n !== "*" && a.startsWith(n)).sort((x, y) => y.length - x.length), who = names[0] || "*";
  const rules = robots.groups.filter((g) => g.agents.includes(who)).flatMap((g) => g.rules).filter((r) => ruleHits(r.path, path)).sort((x, y) => y.path.length - x.path.length || y.allow - x.allow);
  return { ok: rules[0]?.allow ?? true, rule: rules[0], group: robots.groups.some((g) => g.agents.includes(who)) ? who : "none" };
}

// ---------- sitemaps ----------
const xmlText = (s) => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/&(amp|lt|gt|quot|apos);/g, (_, e) => ({ amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" })[e]).trim();
export function parseSitemap(xml) {
  const t = String(xml ?? ""), index = /<(?:\w+:)?sitemapindex[\s>]/i.test(t), set = /<(?:\w+:)?urlset[\s>]/i.test(t); if (!index && !set) return null;
  const urls = [...t.matchAll(index ? /<sitemap[\s>]([\s\S]*?)<\/sitemap>/gi : /<url[\s>]([\s\S]*?)<\/url>/gi)].map((m) => ({ loc: xmlText(/<loc>([\s\S]*?)<\/loc>/i.exec(m[1])?.[1] || ""), mod: xmlText(/<lastmod>([\s\S]*?)<\/lastmod>/i.exec(m[1])?.[1] || "") }));
  return { index, urls };
}
export function makeSitemap(list, { mod = "", freq = "" } = {}) {
  const good = [...new Set(lines(list).filter(isUrl).map((u) => new URL(u).href))];
  return { urls: good, bad: lines(list).filter((u) => !isUrl(u)), xml: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${good.map((u) => `  <url>\n    <loc>${esc(u)}</loc>${mod ? `\n    <lastmod>${esc(mod)}</lastmod>` : ""}${freq ? `\n    <changefreq>${freq}</changefreq>` : ""}\n  </url>`).join("\n")}\n</urlset>` };
}

// ---------- keywords ----------
export function combine(lists, { sep = " ", both = false } = {}) {
  const sets = lists.map(lines).filter((l) => l.length); if (!sets.length) return [];
  const walk = (ls) => ls.reduce((acc, l) => acc.flatMap((a) => l.map((w) => (a === null ? w : `${a}${sep}${w}`))).slice(0, 20000), [null]);
  const out = walk(sets); if (both && sets.length > 1) out.push(...walk([...sets].reverse()));
  return [...new Set(out)].slice(0, 20000);
}
const SMALL = new Set("a an and are as at be best by for from how in is it me my near of on or the to top vs what when where which who why with your".split(" "));
const stem = (w) => w.replace(/(ies)$/, "y").replace(/(?<=\w{3})(es|s)$/, "");
/** Puts each keyword in the group of the word it shares with the most others. */
export function groupWords(list) {
  const all = [...new Set(lines(list).map((x) => x.toLowerCase()))], keys = new Map(all.map((k) => [k, [...new Set(wordsIn(k).filter((w) => !SMALL.has(w)).map(stem))]])), uses = {};
  for (const ws of keys.values()) for (const w of ws) uses[w] = (uses[w] || 0) + 1;
  const common = (w) => uses[w] > all.length * 0.6 && all.length > 4, groups = new Map();
  for (const [k, ws] of keys) { const best = ws.filter((w) => uses[w] > 1 && !common(w)).sort((a, b) => uses[b] - uses[a] || (a < b ? -1 : 1))[0] || "Other"; groups.set(best, [...(groups.get(best) || []), k]); }
  return [...groups].sort((a, b) => (a[0] === "Other") - (b[0] === "Other") || b[1].length - a[1].length);
}
export function density(text, top = 15) {
  const w = wordsIn(text), out = [1, 2, 3].map((n) => { const m = new Map(); for (let i = 0; i + n <= w.length; i++) { const p = w.slice(i, i + n); if (p.some((x, j) => (n === 1 || j === 0 || j === n - 1) && (SMALL.has(x) || x.length < 2))) continue; const k = p.join(" "); m.set(k, (m.get(k) || 0) + 1); } return [...m].filter(([, c]) => n === 1 || c > 1).sort((a, b) => b[1] - a[1]).slice(0, top).map(([k, c]) => [k, c, (c * n / w.length) * 100]); });
  return { words: w.length, one: out[0], two: out[1], three: out[2] };
}
export const timesIn = (text, phrase) => { const p = wordsIn(phrase).join(" "); return p ? ` ${wordsIn(text).join(" ")} `.split(` ${p} `).length - 1 : 0; };

// ---------- schema.org ----------
const RULES = {
  Article: ["headline", "image", "datePublished", "author"], NewsArticle: ["headline", "image", "datePublished", "author"], BlogPosting: ["headline", "image", "datePublished", "author"],
  Product: ["name"], Offer: ["price|priceSpecification", "priceCurrency|priceSpecification"], AggregateRating: ["ratingValue", "ratingCount|reviewCount"], Review: ["author", "reviewRating"],
  FAQPage: ["mainEntity"], Question: ["name", "acceptedAnswer|suggestedAnswer"], HowTo: ["name", "step"], BreadcrumbList: ["itemListElement"], Event: ["name", "startDate", "location"],
  Recipe: ["name", "image"], VideoObject: ["name", "thumbnailUrl", "uploadDate"], LocalBusiness: ["name", "address"], Organization: ["name"], Person: ["name"], WebSite: ["name", "url"], JobPosting: ["title", "description", "datePosted", "hiringOrganization"], SoftwareApplication: ["name"], Course: ["name", "description"], ImageObject: ["contentUrl|url"],
};
/** Checks one JSON-LD text. Returns { items: [{ type, missing }], error }. */
export function checkSchema(text) {
  let data; try { data = JSON.parse(text); } catch (e) { return { items: [], error: `The code is not valid JSON: ${e.message}` }; }
  const items = [], walk = (x, top, ctx) => {
    if (Array.isArray(x)) return x.forEach((y) => walk(y, top, ctx));
    if (!x || typeof x !== "object") return;
    const c = x["@context"] || ctx, types = [].concat(x["@type"] || []);
    if (types.length) { const need = [...new Set(types.flatMap((t) => RULES[t] || []))].filter((r) => !r.split("|").some((k) => x[k] != null && x[k] !== "" && !(Array.isArray(x[k]) && !x[k].length))); const stub = !top && Object.keys(x).every((k) => ["@type", "@id"].includes(k)); if ((top || types.some((t) => RULES[t])) && !stub) items.push({ type: types.join(", "), missing: need.map((r) => r.split("|").join(" or ")), top, known: types.some((t) => RULES[t]), context: /schema\.org/.test(JSON.stringify(c || "")) }); }
    else if (top && !x["@graph"]) items.push({ type: "No @type", missing: ["@type"], top, known: false, context: /schema\.org/.test(JSON.stringify(c || "")) });
    for (const [k, v] of Object.entries(x)) if (k !== "@context") walk(v, k === "@graph", c);
  };
  walk(data, true, null);
  return { items };
}
export const jsonLd = (o) => `<script type="application/ld+json">\n${JSON.stringify(clean({ "@context": "https://schema.org", ...o }), null, 2).replace(/</g, "\\u003c")}\n</script>`;
const clean = (x) => (Array.isArray(x) ? x.map(clean).filter((y) => y !== undefined) : x && typeof x === "object" ? (() => { const o = Object.fromEntries(Object.entries(x).map(([k, v]) => [k, clean(v)]).filter(([, v]) => v !== undefined)); return Object.keys(o).some((k) => !["@type", "@context"].includes(k)) ? o : undefined; })() : x === "" || x == null ? undefined : x);

// ---------- hreflang ----------
export const goodLang = (c) => /^(x-default|[a-z]{2,3}(-[A-Za-z]{4})?(-([A-Za-z]{2}|\d{3}))?)$/i.test(c) && !/-(uk|eu)$/i.test(c);
export const utm = (base, p) => { const u = new URL(base); for (const [k, v] of Object.entries(p)) if (String(v ?? "").trim()) u.searchParams.set(`utm_${k}`, String(v).trim().replace(/\s+/g, "_")); return u.href; };
export function urlChecks(text) {
  const u = new URL(isUrl(text) ? text : `https://${text}`), path = decodeURIComponent(u.pathname), parts = path.split("/").filter(Boolean), last = parts.at(-1) || "";
  return { url: u, better: `${u.origin.replace(/^http:/, "https:")}/${parts.map((x) => x.replace(/\.(html?|php|aspx?)$/i, "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "")).filter(Boolean).join("/")}`, checks: [
    [u.protocol === "https:" ? "good" : "bad", u.protocol === "https:" ? "It uses https" : "It uses http", "Browsers mark http pages as not secure."],
    [u.href.length <= 75 ? "good" : u.href.length <= 115 ? "warn" : "bad", `It is ${u.href.length} characters long`, "Short addresses are easier to read and share."],
    [/[A-Z]/.test(path) ? "warn" : "good", /[A-Z]/.test(path) ? "It has capital letters" : "It is all in small letters", "Servers can treat /Page and /page as two pages."],
    [/_|%20|\s/.test(u.pathname + path) ? "warn" : "good", /_|%20|\s/.test(u.pathname + path) ? "It has underscores or spaces" : "Words are split with hyphens", "Google suggests hyphens between words."],
    [u.search ? "warn" : "good", u.search ? `It has ${[...u.searchParams].length} values after the ?` : "It has nothing after a ?", "The same page under many addresses needs a canonical link."],
    [parts.length <= 4 ? "good" : "warn", `It is ${parts.length} folders deep`],
    [/\d{5,}|[a-f0-9]{16,}/.test(last) ? "warn" : "good", /\d{5,}|[a-f0-9]{16,}/.test(last) ? "It has a long number or code" : "The words tell what the page is about"],
  ] };
}
