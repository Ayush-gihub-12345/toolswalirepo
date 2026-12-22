import { sameOrigin } from "@/lib/qubit-server";
import { QT_ORIGIN } from "@/lib/qubit-seo/origin";

/** True for a call made by a page of this site, on the plain address (sameOrigin) or on the official www one. */
export function fromOwnSite(request) {
  if (sameOrigin(request)) return true;
  return request.headers.get("origin") === QT_ORIGIN && ["same-origin", null].includes(request.headers.get("sec-fetch-site"));
}

/** The JSON body of a POST, or null when it is missing, broken or longer than `max` characters. */
export async function readJson(request, max = 4000) {
  try { const text = await request.text(); return text.length > max ? null : JSON.parse(text); } catch { return null; }
}

/** A small memory of recent answers, so the same lookup does not spend quota twice. One per server instance. */
export function makeCache(ttlMs, max = 200) {
  const m = new Map();
  return {
    get(k, now = Date.now()) { const x = m.get(k); if (!x) return undefined; if (now - x.at > ttlMs) { m.delete(k); return undefined; } return x.v; },
    set(k, v, now = Date.now()) { m.delete(k); m.set(k, { v, at: now }); if (m.size > max) m.delete(m.keys().next().value); },
  };
}
