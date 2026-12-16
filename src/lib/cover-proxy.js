// The home page hero cover is its Largest Contentful Paint. From covers.openlibrary.org it costs a connection there,
// a redirect, and a second connection to whichever archive.org server holds the file (ia801601.us.archive.org, ...),
// which no preconnect can know in advance. Served from the page's own address (worker-edge.js, cached at the edge
// for 30 days) it reuses the connection the page came on. Only the hero uses this: grid covers stay on Open Library.

const OL = /^https:\/\/covers\.openlibrary\.org(\/b\/(?:id|isbn|olid)\/[A-Za-z0-9]+-[SML]\.jpg)$/;
const OWN = /^\/cover(\/b\/(?:id|isbn|olid)\/[A-Za-z0-9]+-[SML]\.jpg)$/;

/** An Open Library cover URL as the site's own /cover/... address; any other URL unchanged. */
export function ownCover(url) {
  const m = OL.exec(String(url || ""));
  return m ? `/cover${m[1]}` : url;
}

/** The Open Library URL behind a /cover/... path, or null when the path is anything else. */
export function coverUpstream(path) {
  const m = OWN.exec(String(path || ""));
  return m ? `https://covers.openlibrary.org${m[1]}` : null;
}

/** Phones: the media query under which the hero shows Open Library's medium file (180px wide) instead of the large one. */
export const PHONE = "(max-width: 640px)";

/**
 * The hero cover's two files: `phone` (medium, ~20 KB) for screens up to 640px, where the cover is drawn 128px wide,
 * and `wide` (large, ~70 KB) for the rest. On a slow phone connection the large file alone took 2.5 s (PageSpeed,
 * December 2026). `phone` is null for covers that are not Open Library's.
 */
export function heroSources(url) {
  const wide = ownCover(url);
  const phone = wide && wide !== url ? wide.replace(/-[SML]\.jpg$/, "-M.jpg") : null;
  return { phone, wide };
}
