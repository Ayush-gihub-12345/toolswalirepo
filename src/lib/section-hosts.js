// Sections of BookQubit that have their own address on the same Worker, the way Chapters and Prasang do
// (chapters-host.js, prasang-host.js): comic, apexplay, academy, qubittools and anime, plus the Think site (think, English only,
// every path rewritten into /en/think in middleware.js).
// On its own address only the section's pages live; everything else goes back to www. "/" shows the section's home.
// Other hosts (local, dev) keep /xx/<section> on the same address; "<name>.localhost" works for trying them locally.
export const MAIN_HOST = "www.bookqubit.com";
export const THINK_HOST = "think.bookqubit.com";
// Addresses that were renamed: the old one forwards to the new one, path and query kept.
export const RENAMED_HOSTS = { "comicqubit.bookqubit.com": "comic.bookqubit.com" };

export const SECTION_HOSTS = {
  "comic.bookqubit.com": "comics",
  "apexplay.bookqubit.com": "playables",
  "academy.bookqubit.com": "academy",
  "qubittools.bookqubit.com": "qubittools",
  "anime.bookqubit.com": "anime",
};

/** "apexplay.bookqubit.com" or "apexplay.localhost:3000" -> "playables"; any other host -> null. */
export function sectionOfHost(host) {
  const h = String(host || "").toLowerCase();
  if (SECTION_HOSTS[h]) return SECTION_HOSTS[h];
  const local = /^([a-z]+)\.localhost(:\d+)?$/.exec(h);
  if (local) return Object.entries(SECTION_HOSTS).find(([k]) => k.split(".")[0] === local[1])?.[1] || null;
  return null;
}

/** Hosts of the sections above, for code that treats "/" on them as a home page (edge cache). */
export const isSectionHost = (host) => !!sectionOfHost(host) || host === THINK_HOST;

/** The absolute address a request on a section host should be sent to, or null to serve it where it is. */
/** think.bookqubit.com serves only Kan't Think: a book, account or sign-in address there goes to the main site. */
export function thinkRedirect(host, pathname) {
  if (String(host) !== THINK_HOST) return null;
  return /^\/[a-z]{2}(\/|$)/.test(pathname) && !/^\/[a-z]{2}\/think(\/|$)/.test(pathname) ? `https://${MAIN_HOST}${pathname}` : null;
}

export function sectionRedirect(host, pathname) {
  const section = sectionOfHost(host);
  if (!section) return null;
  if (pathname === "/") return null; // the home itself (the middleware shows /xx/<section> here)
  const own = new RegExp(`^/[a-z]{2}/${section}(/|$)`);
  if (own.test(pathname)) return null;
  const onLocal = /\.localhost/.test(String(host));
  return onLocal ? null : `https://${MAIN_HOST}${pathname}`;
}
