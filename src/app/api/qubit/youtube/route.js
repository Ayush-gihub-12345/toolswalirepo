import { getCf } from "@/lib/cf/env";
import { clientKey, reply } from "@/lib/qubit-server";
import { allow } from "@/lib/qubit/rooms";
import { fromOwnSite, makeCache, readJson } from "@/lib/qubit/own-site";
import { isFresh, isSearch, youtubeUrl } from "@/lib/qubit/youtube";

// POST /api/qubit/youtube  { tool, endpoint, params }  ->  { ok, status, data }
// Asks the YouTube Data API for the visitor, so the key (secret YOUTUBE_API_KEY) never reaches the browser. Only the
// calls listed in lib/qubit/youtube-calls.js can be made.
export const dynamic = "force-dynamic";

const hits = new Map(), searches = new Map();
const slow = makeCache(10 * 60 * 1000), fresh = makeCache(45 * 1000);

export async function POST(request) {
  if (!fromOwnSite(request)) return reply({ error: "This lookup only works from the QubitTools site." }, 403);
  const body = await readJson(request, 20000);
  const url = body && youtubeUrl(String(body.tool || ""), String(body.endpoint || "default"), body.params);
  if (!url) return reply({ error: "That lookup is not available." }, 400);
  const cache = isFresh(body.tool, body.endpoint) ? fresh : slow; // the live counters
  const { env } = await getCf();
  const key = env.YOUTUBE_API_KEY || process.env.YOUTUBE_API_KEY;
  if (!key) return reply({ error: "YouTube lookups are not switched on yet. Please try again later." }, 503);
  const known = cache.get(url.href);
  if (known) return reply(known);
  const who = clientKey(request, env);
  if (!allow(hits, who, 60, 60 * 1000) || (isSearch(url) && !allow(searches, who, 10, 60 * 60 * 1000))) return reply({ error: "That is a lot of lookups in a short time. Wait a little and try again." }, 429);
  const id = url.href;
  url.searchParams.set("key", key);
  try {
    const res = await fetch(url, { headers: { accept: "application/json" }, signal: AbortSignal.timeout(12000) });
    const data = await res.json();
    if (res.status === 403 && /quota|rateLimit/i.test(JSON.stringify(data?.error?.errors || ""))) return reply({ error: "Today's YouTube lookups are used up. They start again at midnight Pacific time." }, 429);
    if (!res.ok && [400, 401, 403].includes(res.status) && /API key|accessNotConfigured|blocked/i.test(data?.error?.message || "")) { console.error("youtube key", res.status, data?.error?.status); return reply({ error: "YouTube lookups are not working right now. Please try again later." }, 503); }
    const out = { ok: res.ok, status: res.status, data };
    if (res.ok) cache.set(id, out);
    return reply(out);
  } catch { return reply({ error: "YouTube did not answer in time. Try again in a moment." }, 502); }
}
