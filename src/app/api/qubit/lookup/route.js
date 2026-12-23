import { getCf } from "@/lib/cf/env";
import { clientKey, reply } from "@/lib/qubit-server";
import { allow } from "@/lib/qubit/rooms";
import { fromOwnSite, makeCache, readJson } from "@/lib/qubit/own-site";
import { publicUrl } from "@/lib/qubit/web-page";
import { cleanWord, code2, suggest } from "@/lib/qubit/suggest";

// POST /api/qubit/lookup  { kind, ... }  ->  { list } | { names } | { found }
// Public lookups browsers cannot make by themselves: search suggestions, names in public certificate logs, vote estimates,
// archived copies, site popularity, domain records, security grades and app search. What the visitor typed goes to that service only; nothing is stored here.
export const dynamic = "force-dynamic";

const hits = new Map(), big = new Map(), cache = makeCache(30 * 60 * 1000);
// The archive turns away requests that do not name a client.
const json = async (url, ms = 12000, method = "GET") => { const r = await fetch(url, { method, headers: { accept: "application/json", "user-agent": "Mozilla/5.0 (compatible; QubitTools/1.0)" }, signal: AbortSignal.timeout(ms) }); if (r.status === 404) return null; if (!r.ok) throw new Error(String(r.status)); return r.json(); };
const hostIn = (t) => publicUrl(t)?.hostname.replace(/^www\./, "") || null;
const VIDEO = /^[\w-]{11}$/;

const KINDS = {
  async suggest({ source, q, more, hl, gl }) {
    q = cleanWord(q); if (!q) return null;
    const list = await suggest(String(source), q, { more, hl: code2(hl, "en"), gl: code2(gl, "us") });
    return list && { list };
  },
  async subdomains({ domain }) {
    const host = publicUrl(domain)?.hostname.replace(/^www\./, ""); if (!host) return null;
    const rows = await json(`https://api.certspotter.com/v1/issuances?domain=${encodeURIComponent(host)}&include_subdomains=true&expand=dns_names`);
    const names = new Set((rows || []).flatMap((r) => r.dns_names || []).map((n) => n.toLowerCase().replace(/^\*\./, "")).filter((n) => n === host || n.endsWith(`.${host}`)));
    return { host, names: [...names].sort().slice(0, 500) };
  },
  // The Tranco list: the million most visited sites, made each day from several public lists.
  async rank({ domain }) {
    const host = hostIn(domain); if (!host) return null;
    const d = await json(`https://tranco-list.eu/api/ranks/domain/${encodeURIComponent(host)}`);
    return { host, ranks: (d?.ranks || []).slice(0, 40).map((r) => ({ date: String(r.date), rank: Number(r.rank) })) };
  },
  // RDAP, the public register of domains that came after whois.
  async domain({ domain }) {
    const host = hostIn(domain); if (!host) return null;
    const d = await json(`https://rdap.org/domain/${encodeURIComponent(host)}`), when = (k) => d?.events?.find((e) => e.eventAction === k)?.eventDate || "";
    if (!d) return { host, found: null };
    const by = (d.entities || []).find((e) => e.roles?.includes("registrar"));
    return { host, found: { made: when("registration"), ends: when("expiration"), changed: when("last changed"), registrar: String(by?.vcardArray?.[1]?.find((x) => x[0] === "fn")?.[3] || ""), status: (d.status || []).slice(0, 12).map(String), servers: (d.nameservers || []).slice(0, 12).map((n) => String(n.ldhName || "").toLowerCase()), dnssec: Boolean(d.secureDNS?.delegationSigned) } };
  },
  async years({ domain }) {
    const host = hostIn(domain); if (!host) return null;
    // The archive's own summary by year answers quickly. The full list is slow for big sites, so it is only the second try.
    const s = await json(`https://web.archive.org/__wb/sparkline?output=json&collection=web&url=${encodeURIComponent(host)}`).catch(() => null);
    if (s?.first_ts) { const first = String(s.first_ts); return { host, found: [first, ...Object.keys(s.years || {}).filter((y) => y > first.slice(0, 4) && s.years[y].some((n) => n > 0)).sort().map((y) => `${y}0701000000`)] }; }
    const d = await json(`https://web.archive.org/cdx/search/cdx?url=${encodeURIComponent(host)}&output=json&fl=timestamp&filter=statuscode:200&collapse=timestamp:4&limit=60`, 20000);
    return { host, found: (d || []).slice(1).map((r) => r[0]) };
  },
  async oldpages({ domain }) {
    const host = hostIn(domain); if (!host) return null;
    const d = await json(`https://web.archive.org/cdx/search/cdx?url=${encodeURIComponent(host)}/*&output=json&fl=original,timestamp&filter=statuscode:200&filter=mimetype:text/html&collapse=urlkey&limit=600`, 25000);
    return { host, found: (d || []).slice(1).map((r) => ({ url: String(r[0]).replace(/^http:/, "https:").replace(/:80(?=\/|$)/, ""), at: r[1] })) };
  },
  async grade({ domain }) {
    const host = publicUrl(domain)?.hostname; if (!host) return null;
    const d = await json(`https://observatory-api.mdn.mozilla.net/api/v2/scan?host=${encodeURIComponent(host)}`, 20000, "POST");
    return { host, found: d?.grade ? { grade: d.grade, score: d.score, passed: d.tests_passed, failed: d.tests_failed, at: d.scanned_at, link: d.details_url } : null };
  },
  async preload({ domain }) {
    const host = hostIn(domain); if (!host) return null;
    const d = await json(`https://hstspreload.org/api/v2/status?domain=${encodeURIComponent(host)}`);
    return { host, status: String(d?.status || "unknown") };
  },
  async apps({ q, gl }) {
    q = cleanWord(q); if (!q) return null;
    const d = await json(`https://itunes.apple.com/search?term=${encodeURIComponent(q)}&entity=software&limit=100&country=${code2(gl, "us")}`);
    return { list: (d?.results || []).map((a) => ({ name: a.trackName, by: a.sellerName || a.artistName, stars: a.averageUserRating, votes: a.userRatingCount, price: a.formattedPrice || "", kind: a.primaryGenreName, url: a.trackViewUrl })) };
  },
  async votes({ video }) {
    if (!VIDEO.test(video)) return null;
    const d = await json(`https://returnyoutubedislikeapi.com/votes?videoId=${video}`);
    return { found: d ? { likes: d.likes, dislikes: d.dislikes, views: d.viewCount } : null };
  },
  async archive({ video }) {
    if (!VIDEO.test(video)) return null;
    const d = await json(`https://web.archive.org/cdx/search/cdx?url=${encodeURIComponent(`youtube.com/watch?v=${video}`)}&output=json&fl=timestamp,statuscode&filter=statuscode:200&limit=40`, 15000);
    return { found: [...new Set((d || []).slice(1).map((r) => r[0]))] };
  },
};

export async function POST(request) {
  if (!fromOwnSite(request)) return reply({ error: "This lookup only works from the QubitTools site." }, 403);
  const body = await readJson(request, 2000), kind = body && Object.hasOwn(KINDS, body.kind) ? KINDS[body.kind] : null;
  if (!kind) return reply({ error: "That lookup is not available." }, 400);
  const id = JSON.stringify(body), known = cache.get(id);
  if (known) return reply(known);
  const who = clientKey(request, (await getCf()).env);
  if (!allow(hits, who, 40, 60 * 1000) || (body.more && !allow(big, who, 8, 60 * 1000))) return reply({ error: "That is a lot of lookups in a short time. Wait a minute and try again." }, 429);
  try {
    const out = await kind(body);
    if (!out) return reply({ error: "Check what you typed and try again." }, 400);
    cache.set(id, out);
    return reply(out);
  } catch { return reply({ error: "The service behind this lookup did not answer. Try again in a moment." }, 502); }
}
