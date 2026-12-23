import { YOUTUBE_CALLS } from "./youtube-calls";

const BASE = "https://www.googleapis.com/youtube/v3/";

/** The address for one tool's lookup, without the key, or null when that tool may not make that call. */
export function youtubeUrl(tool, endpoint, params = {}) {
  const call = Object.hasOwn(YOUTUBE_CALLS, tool) && Object.hasOwn(YOUTUBE_CALLS[tool], endpoint) ? YOUTUBE_CALLS[tool][endpoint] : null;
  if (!call) return null;
  const url = new URL(BASE + call.path);
  for (const [name, template] of Object.entries(call.query)) {
    const value = template.replace(/:(\w+)/g, (_, p) => { const v = params?.[p]; return typeof v === "string" || typeof v === "number" ? String(v).slice(0, p === "page" ? 14000 : 3000) : ""; });
    if (value) url.searchParams.set(name, value);
  }
  return url;
}
/** A search costs 100 units of the daily 10,000; every other lookup costs 1. */
export const isSearch = (url) => url.pathname.endsWith("/search");
/** True for a call whose answer changes by the minute, such as a live count. Ask only after youtubeUrl allowed it. */
export const isFresh = (tool, endpoint = "default") => Boolean(YOUTUBE_CALLS[tool]?.[endpoint]?.fresh);
