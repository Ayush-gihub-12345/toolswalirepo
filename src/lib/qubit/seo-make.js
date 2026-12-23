// Pure helpers behind the SEO makers and keyword tools.
import { isUrl, lines, wordsIn } from "./seo-text.js";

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

const many = (t) => { const l = lines(t); return l.length ? l : undefined; }, up = (v) => (Number(v) > 0 ? Number(v) : undefined);
/** A schema.org object from the form of the schema maker. Empty parts are dropped later, by jsonLd. */
export function schemaOf(v) {
  const t = v.k, base = { "@type": t, name: v.name, url: v.url, image: v.img, description: v.desc }, place = { "@type": "PostalAddress", streetAddress: v.street, addressLocality: v.city, addressCountry: v.land };
  const rating = up(v.rate) && up(v.count) ? { "@type": "AggregateRating", ratingValue: v.rate, ratingCount: Math.round(Number(v.count)) } : undefined, by = (n, k = "Person") => (n?.trim() ? { "@type": k, name: n.trim() } : undefined);
  switch (t) {
    case "Article": return { "@type": t, headline: v.name, mainEntityOfPage: v.url, image: v.img, description: v.desc, datePublished: v.day, author: by(v.who), publisher: by(v.pub, "Organization") };
    case "Product": return { "@type": t, name: v.name, image: v.img, description: v.desc, brand: by(v.brand, "Brand"), offers: v.price ? { "@type": "Offer", url: v.url, price: v.price, priceCurrency: v.cur?.toUpperCase(), availability: "https://schema.org/InStock" } : undefined, aggregateRating: rating };
    case "LocalBusiness": return { ...base, telephone: v.phone, address: place, openingHours: v.hours };
    case "Event": return { ...base, startDate: v.day, endDate: v.end, location: { "@type": "Place", name: v.place, address: place }, organizer: by(v.firm, "Organization") };
    case "Recipe": return { "@type": t, name: v.name, image: v.img, description: v.desc, author: by(v.who), datePublished: v.day, totalTime: up(v.mins) ? `PT${Math.round(Number(v.mins))}M` : undefined, recipeIngredient: many(v.ing), recipeInstructions: many(v.steps)?.map((s) => ({ "@type": "HowToStep", text: s })), aggregateRating: rating };
    case "VideoObject": return { "@type": t, name: v.name, description: v.desc, thumbnailUrl: v.img, uploadDate: v.day, duration: up(v.len) ? `PT${Math.round(Number(v.len))}S` : undefined, embedUrl: v.url };
    case "Organization": return { "@type": t, name: v.name, url: v.url, logo: v.img, description: v.desc, telephone: v.phone, sameAs: many(v.same) };
    case "Person": return { ...base, jobTitle: v.role, worksFor: by(v.firm, "Organization"), sameAs: many(v.same) };
    default: return { "@type": t, title: v.name, description: v.desc, datePosted: v.day, validThrough: v.end, hiringOrganization: by(v.firm, "Organization"), jobLocation: { "@type": "Place", address: place }, baseSalary: up(v.pay) ? { "@type": "MonetaryAmount", currency: v.cur?.toUpperCase(), value: { "@type": "QuantitativeValue", value: Number(v.pay), unitText: "YEAR" } } : undefined };
  }
}

/** Redirect rules for four kinds of server, from lines that hold an old path and a new address. */
export function redirectRules(text, kind = "301") {
  const pairs = [], bad = [];
  for (const l of lines(text)) {
    const [a, b] = l.split(/\s*[|\t]\s*|\s+->\s+/).map((x) => x.trim()); let from = a; if (isUrl(a)) { const u = new URL(a); from = u.pathname; }
    if (from?.startsWith("/") && !/\s/.test(from) && b && !/\s/.test(b) && (b.startsWith("/") || isUrl(b)) && from !== b) pairs.push([from, b]); else bad.push(l);
  }
  const olds = new Set(pairs.map(([a]) => a)), re = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), star = (s) => s.replace(/[(){}:*+?\\]/g, "\\$&");
  return {
    n: pairs.length, bad, loops: pairs.filter(([, b]) => olds.has(b)).map(([a]) => a),
    apache: `RewriteEngine On\n${pairs.map(([a, b]) => `RewriteRule ^${re(a.slice(1).replace(/\/$/, ""))}/?$ ${b.replace(/%/g, "\\%")} [R=${kind},L${b.includes("%") ? ",NE" : ""}]`).join("\n")}`,
    nginx: pairs.map(([a, b]) => `location = ${a} { return ${kind} ${b}; }`).join("\n"), pages: pairs.map(([a, b]) => `${a} ${b} ${kind}`).join("\n"),
    next: `async redirects() {\n  return [\n${pairs.map(([a, b]) => `    { source: ${JSON.stringify(star(a))}, destination: ${JSON.stringify(b)}, permanent: ${kind === "301"} },`).join("\n")}\n  ];\n}`,
  };
}
