import { getCf } from "@/lib/cf/env";
import { clientKey } from "@/lib/qubit-server";
import { allow } from "@/lib/qubit/rooms";
import { fromOwnSite, makeCache } from "@/lib/qubit/own-site";
import { parseSteamDetail } from "@/components_qubittools/shared/more_tools/lib/game-library";
import { buildTasteProfile, scoreCandidates } from "@/components_qubittools/shared/more_tools/lib/game-recommend";

// Game details for the gaming tools, from public store listings. Only the name or ids typed are sent on.
// GET ?q=name                  ->  { enabled, results: [{ id, external, thumb }] }        (CheapShark)
// GET ?id=steamId&currency=INR ->  { enabled, detail }                                    (Steam store)
// GET ?ids=steamId:hours,...   ->  { enabled, tags, picks }                               (SteamSpy, one call a second)
// When a store does not answer, `enabled` is false and the tools carry on with the numbers typed by hand.
export const dynamic = "force-dynamic";

const hits = new Map(), picksHits = new Map();
const cache = makeCache(60 * 60 * 1000, 300);
const COUNTRY = { INR: "in", USD: "us", EUR: "de", GBP: "gb", AUD: "au", CAD: "ca", JPY: "jp" };
const OFF = { enabled: false, results: [], tags: [], picks: [] };
const send = (body) => Response.json(body, { headers: { "Cache-Control": "no-store" } });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function get(url, ms = 8000) {
  const res = await fetch(url, { signal: AbortSignal.timeout(ms), headers: { Accept: "application/json", "User-Agent": "GameLookup/1.0" } });
  if (!res.ok) throw new Error(`store ${res.status}`);
  return res.json();
}

async function search(q) {
  const rows = await get(`https://www.cheapshark.com/api/1.0/games?limit=8&title=${encodeURIComponent(q)}`);
  return { enabled: true, results: (Array.isArray(rows) ? rows : []).map((r) => ({ id: r.steamAppID && r.steamAppID !== "0" ? r.steamAppID : undefined, external: r.external, thumb: r.thumb })) };
}
async function detail(id, currency) {
  const d = parseSteamDetail(await get(`https://store.steampowered.com/api/appdetails?appids=${id}&l=english&cc=${COUNTRY[currency] || "us"}`), id);
  if (d?.price?.currency && currency && d.price.currency !== currency) d.price = null;
  return { enabled: true, detail: d };
}
async function picksFor(raw) {
  const mine = raw.split(",").slice(0, 6).map((x) => x.split(":")).filter(([id]) => /^\d{1,9}$/.test(id || "")).map(([id, h]) => ({ appid: Number(id), hours: Number(h) >= 0 && Number(h) <= 100000 ? Number(h) : undefined }));
  if (!mine.length) return { enabled: true, tags: [], picks: [] };
  const spy = (q) => get(`https://steamspy.com/api.php?${q}`, 12000);
  const details = {};
  for (const [i, g] of mine.entries()) { if (i) await wait(1100); details[g.appid] = await spy(`request=appdetails&appid=${g.appid}`); }
  const profile = buildTasteProfile(mine, details), lists = {};
  for (const { tag } of profile.slice(0, 3)) { await wait(1100); lists[tag] = await spy(`request=tag&tag=${encodeURIComponent(tag)}`); }
  return { enabled: true, tags: profile.slice(0, 6), picks: scoreCandidates({ lists, weights: Object.fromEntries(profile.map((p) => [p.tag, p.weight])), owned: mine.map((g) => g.appid), limit: 8 }) };
}

export async function GET(request) {
  if (!fromOwnSite(request)) return Response.json({ error: "forbidden" }, { status: 403 });
  const p = new URL(request.url).searchParams;
  const q = (p.get("q") || "").trim().slice(0, 60), id = (p.get("id") || "").trim(), ids = (p.get("ids") || "").slice(0, 200);
  const currency = /^[A-Z]{3}$/.test(p.get("currency") || "") ? p.get("currency") : "";
  if (id ? !/^\d{1,9}$/.test(id) : !ids && q.length < 2) return send({ enabled: true, results: [], detail: null });
  const key = `${q}|${id}|${currency}|${ids}`, known = cache.get(key);
  if (known) return send(known);
  const who = clientKey(request, (await getCf()).env);
  if (!allow(hits, who, 60, 60 * 1000) || (ids && !allow(picksHits, who, 5, 10 * 60 * 1000))) return send(OFF);
  try {
    const out = id ? await detail(id, currency) : ids ? await picksFor(ids) : await search(q);
    cache.set(key, out);
    return send(out);
  } catch { return send(OFF); }
}
