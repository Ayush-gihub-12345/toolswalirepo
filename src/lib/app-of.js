// Which BookQubit app an address belongs to: by its own host (comic., chapters. ...) or by the path on a shared one.
const HOSTS = { comic: "comics", apexplay: "play", academy: "academy", qubittools: "qubittools", anime: "anime", think: "think", chapters: "chapters", prasang: "prasang", apexcomic: "apexcomic" };
const PATHS = { comics: "comics", playables: "play", academy: "academy", qubittools: "qubittools", anime: "anime", think: "think", chapters: "chapters", prasang: "prasang", "apex-comic": "apexcomic" };

export function appOf(hostname, pathname) {
  const sub = String(hostname || "").toLowerCase().match(/^(?:www\.)?([a-z]+)\.(bookqubit\.com|localhost)$/)?.[1];
  if (sub && HOSTS[sub]) return HOSTS[sub];
  const segment = String(pathname || "").replace(/^\/[a-z]{2}(?=\/|$)/, "").split("/")[1];
  return PATHS[segment] || (/(^|\.)bookqubit\.com$/i.test(hostname) ? "books" : "qubittools"); // locally, /pdf is a tool page
}

export const isOurs = (hostname, here) => hostname === here || /(^|\.)bookqubit\.com$/.test(hostname);
