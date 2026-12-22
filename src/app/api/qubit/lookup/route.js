import { getCf } from "@/lib/cf/env";
import { clientKey, reply } from "@/lib/qubit-server";
import { allow } from "@/lib/qubit/rooms";
import { fromOwnSite, makeCache, readJson } from "@/lib/qubit/own-site";
import { publicUrl } from "@/lib/qubit/web-page";
import { cleanWord, code2, suggest } from "@/lib/qubit/suggest";

// POST /api/qubit/lookup  { kind, ... }  ->  { list } | { names } | { found }
// Public lookups browsers cannot make by themselves: search suggestions, names in public certificate logs, vote estimates
// and archived copies. What the visitor typed goes to that service only; nothing is stored here.
export const dynamic = "force-dynamic";

const hits = new Map(), big = new Map(), cache = makeCache(30 * 60 * 1000);
// The archive turns away requests that do not name a client.
const json = async (url, ms = 12000) => { const r = await fetch(url, { headers: { accept: "application/json", "user-agent": "Mozilla/5.0 (compatible; QubitTools/1.0)" }, signal: AbortSignal.timeout(ms) }); if (r.status === 404) return null; if (!r.ok) throw new Error(String(r.status)); return r.json(); };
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
