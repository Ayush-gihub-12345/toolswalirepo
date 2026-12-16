// Where each app lives. On the live site every app has its own address; local and dev builds keep /xx/<app>.
// Chapters and Prasang have their own redirect rules (chapters-host.js, prasang-host.js).
const SUBDOMAIN = { chapters: "chapters", prasang: "prasang", comics: "comic", anime: "anime", playables: "apexplay", qubittools: "qubittools", academy: "academy", think: "think", "apex-comic": "apexcomic" };

export const LIVE = process.env.NODE_ENV === "production" && process.env.NEXT_PUBLIC_APP_ENV !== "dev";

/** The address of a page such as "/comics" or "/playables/chess". BookQubit's own pages stay as /xx/... */
export function appHref(lang, path, live = LIVE) {
  const here = `/${lang}${path === "/" ? "" : path}`;
  const m = /^\/([a-z-]+)([/?#].*)?$/.exec(path);
  const section = m?.[1];
  if (!live || !SUBDOMAIN[section]) return here;
  const origin = `https://${SUBDOMAIN[section]}.bookqubit.com`;
  const rest = m[2] && m[2] !== "/" ? m[2] : "";
  if (!rest && lang === "en") return `${origin}/`;
  return `${origin}${here}`;
}

/** A line of the app menu: straight to the app's address. `hrefs` are the caller's own addresses from where it is. */
export function menuHref(app, current, hrefs, live = LIVE) {
  const books = String(hrefs.books || "");
  if (!app.path) return hrefs[app.id] || books;
  if (live && app.id !== current) return appHref(books.match(/\/([a-z]{2})\/?$/)?.[1] || "en", `/${app.path}`, true);
  return hrefs[app.id] || `${books.replace(/\/$/, "")}/${app.path}`;
}

/** A request on bookqubit.com for an app's page belongs on the app's address. Null: serve it where it is. */
export function mainRedirect(host, pathname, readerLang = "en") {
  if (host !== "www.bookqubit.com" && host !== "bookqubit.com") return null;
  const m = /^\/([a-z]{2})(\/(?:chapters|prasang|comics|anime|playables|qubittools|academy|think)(?:\/.*)?)$/.exec(pathname);
  if (!m) return null;
  const to = appHref(m[1], m[2], true);
  // "/" on the app's address is read in the reader's own language, so an English home asked for by someone reading
  // another language keeps its path. That answer depends on the reader, so it is not a permanent one.
  if (m[1] === "en" && readerLang !== "en" && to.endsWith(".bookqubit.com/")) return { to: `${to}en${m[2]}`, status: 307 };
  return { to, status: 308 };
}

// The browser fetches an app's home while the reader is still pressing its link, so it is there on release (Chrome and
// Edge; others ignore it). Homes only: nothing else is worth fetching on a guess.
export const PREFETCH_RULES = { prefetch: [{ source: "document", where: { href_matches: ["https://*.bookqubit.com/", "https://www.bookqubit.com/en"] }, eagerness: "moderate" }] };
