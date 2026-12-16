// Short links that live only in this browser's storage (no server, no database).
// A short link opens correctly on the browser that made it; "portable" links carry the address inside the link itself.

export const STORE_KEY = "qt-short-v1";
export const MAX_LINKS = 200;
const ALPHABET = "abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";

// Text typed by a person -> a safe http(s) address, or null. "example.com/a" becomes "https://example.com/a".
export function normalizeUrl(input) {
  let text = String(input ?? "").trim();
  if (!text || /\s/.test(text)) return null;
  if (!/^[a-z][a-z0-9+.-]*:/i.test(text) || /^[^/]+:\d+(\/|$)/.test(text)) text = "https://" + text.replace(/^\/\//, "");
  let u;
  try { u = new URL(text); } catch { return null; }
  if (u.protocol !== "http:" && u.protocol !== "https:") return null;
  if (!u.hostname || (!u.hostname.includes(".") && u.hostname !== "localhost")) return null;
  return u.href;
}

export const validAlias = (a) => /^[A-Za-z0-9_-]{3,32}$/.test(String(a ?? ""));

export function makeCode(taken = {}, length = 6, rand = (n) => Math.floor(Math.random() * n)) {
  for (let tries = 0; tries < 50; tries++) {
    let c = "";
    for (let i = 0; i < length; i++) c += ALPHABET[rand(ALPHABET.length)];
    if (!(c in taken)) return c;
  }
  return makeCode(taken, length + 1, rand);
}

// store shape: { [code]: { u: url, t: createdMs, n: openCount } }
export function readStore(storage) {
  try {
    const v = JSON.parse(storage.getItem(STORE_KEY) || "{}");
    return v && typeof v === "object" && !Array.isArray(v) ? v : {};
  } catch { return {}; }
}
export function writeStore(storage, store) {
  try { storage.setItem(STORE_KEY, JSON.stringify(store)); return true; } catch { return false; }
}

// Returns { store, code } or { error }. Same address twice gives the same code unless an alias is asked for.
export function addLink(store, rawUrl, alias = "", now = Date.now(), rand) {
  const url = normalizeUrl(rawUrl);
  if (!url) return { error: "That does not look like a web address. Try something like example.com/page." };
  const wanted = String(alias || "").trim();
  if (wanted) {
    if (!validAlias(wanted)) return { error: "A custom name needs 3 to 32 letters, numbers, - or _." };
    if (store[wanted] && store[wanted].u !== url) return { error: "That name is already used for another address." };
    return { store: { ...store, [wanted]: { u: url, t: store[wanted]?.t ?? now, n: store[wanted]?.n ?? 0 } }, code: wanted };
  }
  const existing = Object.keys(store).find((c) => store[c].u === url);
  if (existing) return { store, code: existing };
  if (Object.keys(store).length >= MAX_LINKS) return { error: `You can keep ${MAX_LINKS} short links in this browser. Delete some first.` };
  const code = makeCode(store, 6, rand);
  return { store: { ...store, [code]: { u: url, t: now, n: 0 } }, code };
}

export function removeLink(store, code) {
  const next = { ...store };
  delete next[code];
  return next;
}

export const listLinks = (store) => Object.entries(store).map(([code, v]) => ({ code, ...v })).sort((a, b) => b.t - a.t);

export const hostOf = (url) => { try { return new URL(url).host; } catch { return ""; } };

// Hash used by the links: "#c=<code>" (this browser) or "#u=<packed address>" (any device).
export function parseHash(hash) {
  const p = new URLSearchParams(String(hash || "").replace(/^#/, ""));
  if (p.get("c")) return { kind: "code", value: p.get("c") };
  if (p.get("u")) return { kind: "packed", value: p.get("u") };
  return null;
}
