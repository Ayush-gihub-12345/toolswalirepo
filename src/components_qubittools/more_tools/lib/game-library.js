// Pure helpers for the Gaming Tools: a personal game list (pinned across every tool) and the maths the tools use.
// No React and no storage access here; see src/hooks/useGameLibrary.js for persistence.

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const positive = (v) => {
  if (v === '' || v === null || v === undefined) return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : null;
};

// Titles from this publisher are never shown with a store thumbnail (generated graphic only).
const NO_IMAGE_TITLES = /grand theft auto|\bgta\b|red dead|max payne|\bbully\b|l\.?a\.? noire|manhunt|midnight club/i;
export const isRockstarTitle = (name) => NO_IMAGE_TITLES.test(String(name || ''));

/** Only https thumbnails served from the Steam store CDN are accepted. */
function cleanImage(url) {
  if (typeof url !== 'string') return null;
  try {
    const u = new URL(url);
    return u.protocol === 'https:' && u.hostname.endsWith('steamstatic.com') ? u.toString() : null;
  } catch {
    return null;
  }
}

export const gameIdFromName = (name) => (typeof name === 'string' ? slug(name) : '');

const text = (v, max = 4000) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : null);

function cleanDetails(d) {
  if (!d || typeof d !== 'object') return null;
  const req = d.requirements && typeof d.requirements === 'object' ? { minimum: text(d.requirements.minimum), recommended: text(d.requirements.recommended) } : null;
  return {
    released: text(d.released, 20),
    platforms: Array.isArray(d.platforms) ? d.platforms.filter((p) => typeof p === 'string').slice(0, 12) : [],
    requirements: req && (req.minimum || req.recommended) ? req : null,
  };
}

/** @returns {null | {id:string,name:string,sizeGb:number|null,price:number|null,hours:number|null,storyHours:number|null}} */
export function normalizeGame(input) {
  const name = typeof input?.name === 'string' ? input.name.trim().slice(0, 80) : '';
  if (!name || !slug(name)) return null;
  return {
    id: slug(name),
    name,
    sizeGb: positive(input.sizeGb),
    price: positive(input.price),
    hours: positive(input.hours),
    storyHours: positive(input.storyHours),
    details: cleanDetails(input.details),
    image: isRockstarTitle(name) ? null : cleanImage(input.image),
    lookupId: /^\d{1,9}$/.test(String(input.lookupId ?? '')) ? String(input.lookupId) : null,
  };
}

export function upsertGame(list, game) {
  const base = Array.isArray(list) ? list : [];
  if (!game) return base;
  return base.some((g) => g.id === game.id) ? base.map((g) => (g.id === game.id ? game : g)) : [...base, game];
}

export const removeGame = (list, id) => (Array.isArray(list) ? list.filter((g) => g.id !== id) : []);

export function searchGames(list, query) {
  if (!Array.isArray(list)) return [];
  const q = typeof query === 'string' ? query.trim().toLowerCase() : '';
  return q ? list.filter((g) => g.name.toLowerCase().includes(q)) : list;
}

/** Reads saved JSON defensively: anything unreadable becomes an empty list. */
export function parseStored(raw) {
  try {
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data.map(normalizeGame).filter(Boolean) : [];
  } catch {
    return [];
  }
}

/**
 * Normalises a game-lookup response. Two shapes are understood:
 * a plain array of `{ external, ... }` rows and `{ results: [{ name, playtime, released }] }`.
 */
export function parseSearchResults(json) {
  const rows = Array.isArray(json) ? json : Array.isArray(json?.results) ? json.results : [];
  const seen = new Set();
  const out = [];
  for (const row of rows) {
    const name = typeof row?.name === 'string' ? row.name : typeof row?.external === 'string' ? row.external : '';
    const game = normalizeGame({ name, hours: row?.playtime > 0 ? row.playtime : null, image: row?.image || row?.thumb });
    if (game && row?.id) game.lookupId = String(row.id);
    if (!game || seen.has(game.id)) continue;
    seen.add(game.id);
    out.push({ ...game, released: typeof row?.released === 'string' ? row.released : null });
  }
  return out;
}

/** Will `needGb` fit in `freeGb`? If not, which installed games (largest first) would free enough? */
export function fitReport({ freeGb, needGb, installed }) {
  const free = Number(freeGb) || 0;
  const need = Number(needGb) || 0;
  const remainingGb = free - need;
  if (remainingGb >= 0) return { fits: true, remainingGb, shortfallGb: 0, delete: [], canFitAfterDeleting: true };
  const shortfallGb = -remainingGb;
  const candidates = (Array.isArray(installed) ? installed : [])
    .filter((g) => Number(g.sizeGb) > 0)
    .sort((a, b) => b.sizeGb - a.sizeGb);
  const del = [];
  let freed = 0;
  for (const g of candidates) {
    if (freed >= shortfallGb) break;
    del.push(g);
    freed += g.sizeGb;
  }
  return { fits: false, remainingGb, shortfallGb, delete: del, canFitAfterDeleting: freed >= shortfallGb };
}

/** Seconds to download `sizeGb` (decimal gigabytes) at `speedMbps`, assuming a real-world efficiency factor. */
export function downloadSeconds({ sizeGb, speedMbps, efficiency = 0.85 }) {
  const size = Number(sizeGb);
  const speed = Number(speedMbps);
  if (!(size > 0) || !(speed > 0) || !(efficiency > 0)) return null;
  return (size * 8000) / (speed * efficiency);
}

export function formatDuration(seconds) {
  if (seconds === null || seconds === undefined || !Number.isFinite(seconds)) return '—';
  if (seconds < 60) return 'under a minute';
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (d > 0) return `${d} d ${h} h`;
  if (h > 0) return `${h} h ${m} min`;
  return `${m} min`;
}

export function costPerHour(price, hours) {
  const p = Number(price);
  const h = Number(hours);
  if (price === null || price === undefined || !(h > 0) || !Number.isFinite(p)) return null;
  return p / h;
}

export function finishDate({ storyHours, playedHours, hoursPerDay, from }) {
  const story = Number(storyHours);
  const played = Number(playedHours) || 0;
  const perDay = Number(hoursPerDay);
  if (!(story > 0) || !(perDay > 0)) return null;
  const remainingHours = Math.max(0, story - played);
  const days = Math.ceil(remainingHours / perDay);
  const date = new Date(from.getTime() + days * 86400000);
  return { remainingHours, days, date };
}

/** Name suggestions from a plain title list: prefix matches first, already pinned ids skipped. */
export function suggestTitles(titles, query, excludeIds = [], limit = 6) {
  const q = typeof query === 'string' ? query.trim() : '';
  if (q.length < 2 || !Array.isArray(titles)) return [];
  const skip = new Set(excludeIds);
  const games = titles.map((t) => normalizeGame({ name: t })).filter((g) => g && !skip.has(g.id));
  return rankGames(games, q).slice(0, limit);
}

const words = (name) => String(name || '').toLowerCase().replace(/['’]/g, '').split(/[^a-z0-9]+/).filter(Boolean);

/**
 * How well `name` matches `query` (0 = no match). Case-insensitive. Besides plain text it understands
 * acronyms: "gta" matches "Grand Theft Auto V", "cod" matches "Call of Duty", "bg3" matches "Baldur's Gate 3".
 */
export function matchScore(name, query) {
  const n = String(name || '').toLowerCase();
  const q = String(query || '').trim().toLowerCase().replace(/\s+/g, ' ');
  if (!q || !n) return 0;
  if (n === q) return 100;
  if (n.startsWith(q)) return 80;
  const compact = q.replace(/[^a-z0-9]/g, '');
  const w = words(name);
  const initials = w.map((x) => x[0]).join('');
  if (compact.length >= 3 && initials.startsWith(compact)) return 90; // a deliberate acronym beats a stray prefix match
  if (compact.length >= 2 && initials.startsWith(compact)) return 70;
  if (w.some((x) => x.startsWith(q))) return 60;
  if (n.includes(q)) return 40;
  return 0;
}

/** Keeps matching games and orders them best match first (stable for equal scores). */
export function rankGames(list, query) {
  if (!Array.isArray(list)) return [];
  return list
    .map((game, i) => ({ game, i, s: matchScore(game.name, query) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .map((x) => x.game);
}

/** Pulls a disk-space figure (GB) out of a system-requirements block. */
export function parseStorageGb(requirementsText) {
  if (typeof requirementsText !== 'string') return null;
  const byLabel = /(?:storage|hard\s*drive|disk|hdd|ssd)[^\n]*?(\d+(?:\.\d+)?)\s*gb/i.exec(requirementsText);
  const bySpace = /(\d+(?:\.\d+)?)\s*gb\s*(?:of\s*)?(?:available|free)\s*(?:disk\s*)?space/i.exec(requirementsText);
  const m = byLabel || bySpace;
  return m ? Number(m[1]) : null;
}

/** Normalises a game-detail response (RAWG shape) to the few fields the tools show. */
export function parseGameDetail(json) {
  if (!json || typeof json !== 'object') return null;
  const platforms = Array.isArray(json.platforms) ? json.platforms : [];
  const pc = platforms.find((p) => p?.platform?.slug === 'pc');
  const min = text(pc?.requirements?.minimum);
  const rec = text(pc?.requirements?.recommended);
  return {
    name: text(json.name, 80),
    released: text(json.released, 20),
    platforms: platforms.map((p) => p?.platform?.name).filter((n) => typeof n === 'string').slice(0, 12),
    hours: json.playtime > 0 ? json.playtime : null,
    requirements: min || rec ? { minimum: min, recommended: rec } : null,
    storageGb: parseStorageGb(min) ?? parseStorageGb(rec),
  };
}

/** Turns a small HTML snippet (Steam requirement lists) into plain text lines. */
export function htmlToText(html) {
  if (typeof html !== 'string') return null;
  const out = html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(li|p|div|ul)>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  return out ? out.slice(0, 4000) : null;
}

/** Normalises a Steam store `appdetails` response (for one app id) to the same shape as parseGameDetail. */
export function parseSteamDetail(json, appId) {
  const entry = json && typeof json === 'object' ? json[String(appId)] : null;
  const data = entry && entry.success ? entry.data : null;
  if (!data) return null;
  const req = data.pc_requirements && !Array.isArray(data.pc_requirements) ? data.pc_requirements : {};
  const min = htmlToText(req.minimum);
  const rec = htmlToText(req.recommended);
  const plat = data.platforms && typeof data.platforms === 'object' ? data.platforms : {};
  return {
    name: text(data.name, 80),
    released: text(data.release_date?.date, 30),
    platforms: [plat.windows && 'Windows', plat.mac && 'macOS', plat.linux && 'Linux'].filter(Boolean),
    hours: null,
    requirements: min || rec ? { minimum: min, recommended: rec } : null,
    storageGb: parseStorageGb(min) ?? parseStorageGb(rec),
    price: steamPrice(data),
  };
}

/** Reads the RAM figure (GB) from a requirements block, e.g. "Memory: 16 GB RAM". */
export function parseRamGb(requirementsText) {
  if (typeof requirementsText !== 'string') return null;
  const m = /(?:memory|ram)[^\n]*?(\d+(?:\.\d+)?)\s*gb/i.exec(requirementsText);
  return m ? Number(m[1]) : null;
}

/** Checks a PC's RAM and free storage against a requirements block. Missing figures stay `null` (unknown). */
export function checkRequirements({ ramGb, freeGb }, requirementsText) {
  const needRam = parseRamGb(requirementsText);
  const needStorage = parseStorageGb(requirementsText);
  const have = (v) => (v === '' || v === null || v === undefined ? null : Number(v));
  const ram = have(ramGb);
  const free = have(freeGb);
  return {
    needRam,
    needStorage,
    ramOk: needRam === null || ram === null ? null : ram >= needRam,
    storageOk: needStorage === null || free === null ? null : free >= needStorage,
  };
}

/** Deterministic hue pair for a game's generated cover graphic (original artwork, derived from the name only). */
export function gameHues(name) {
  let h = 2166136261;
  for (const ch of String(name || '')) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const a = Math.abs(h) % 360;
  return [a, (a + 45) % 360];
}

export function gameMonogram(name) {
  const words = String(name || '').replace(/[^A-Za-z0-9 ]+/g, ' ').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '?';
  return (words.length === 1 ? words[0].slice(0, 2) : words[0][0] + words[1][0]).toUpperCase();
}

const CREW = {
  cool: { a: ['Silent', 'Neon', 'Crimson', 'Iron', 'Shadow', 'Rogue', 'Turbo', 'Phantom', 'Savage', 'Frozen', 'Atomic', 'Velvet'], b: ['Wolves', 'Syndicate', 'Vipers', 'Outlaws', 'Ravens', 'Legion', 'Drifters', 'Titans', 'Cartel', 'Pilots', 'Riders', 'Crew'] },
  funny: { a: ['Soggy', 'Turbo', 'Wobbly', 'Spicy', 'Sleepy', 'Crunchy', 'Mighty', 'Chaotic', 'Fluffy', 'Sneaky', 'Cranky', 'Lazy'], b: ['Noodles', 'Pigeons', 'Biscuits', 'Llamas', 'Potatoes', 'Gremlins', 'Waffles', 'Penguins', 'Samosas', 'Pandas', 'Muffins', 'Goblins'] },
  stealth: { a: ['Null', 'Ghost', 'Echo', 'Void', 'Cipher', 'Static', 'Hollow', 'Mono', 'Quiet', 'Dark', 'Zero', 'Pale'], b: ['Unit', 'Protocol', 'Signal', 'Squad', 'Division', 'Circuit', 'Node', 'Order', 'Team', 'Cell', 'Watch', 'Pack'] },
};

/** Original crew names built from word lists. `rng` is injectable so results can be tested. */
export function generateCrewNames(style, count = 8, rng = Math.random) {
  const set = CREW[style] || CREW.cool;
  const names = new Set();
  const max = Math.min(Math.max(1, Math.floor(count) || 1), 24);
  let guard = 0;
  while (names.size < max && guard < 500) {
    guard += 1;
    names.add(`${set.a[Math.floor(rng() * set.a.length)]} ${set.b[Math.floor(rng() * set.b.length)]}`);
  }
  return [...names];
}

function steamPrice(data) {
  if (data?.is_free) return { amount: 0, currency: null, formatted: 'Free', discountPercent: 0 };
  const po = data?.price_overview;
  if (!po || !Number.isFinite(po.initial) || typeof po.currency !== 'string') return null;
  return {
    amount: Math.round(po.initial) / 100, // full (undiscounted) price in major units
    currency: po.currency,
    formatted: typeof po.initial_formatted === 'string' && po.initial_formatted ? po.initial_formatted : null,
    discountPercent: Number(po.discount_percent) || 0,
  };
}

const sampleReq = (ram, storage, recRam) => ({
  released: '2026-01-15',
  platforms: ['PC'],
  requirements: {
    minimum: 'Minimum:\nOS: Windows 10\nMemory: ' + ram + ' GB RAM\nStorage: ' + storage + ' GB available space',
    recommended: 'Recommended:\nOS: Windows 11\nMemory: ' + recRam + ' GB RAM\nStorage: ' + storage + ' GB available space',
  },
});

/** Made-up games used by the "sample loadout" buttons. Fictional names, no real titles or artwork. */
export const SAMPLE_GAMES = [
  { name: 'Neon Drift Racing', sizeGb: 48, price: 2499, hours: 36, storyHours: 25, details: sampleReq(8, 48, 16) },
  { name: 'Void Raiders', sizeGb: 92, price: 3999, hours: 12, storyHours: 40, details: sampleReq(12, 92, 16) },
  { name: 'Pocket Farm Saga', sizeGb: 6, price: 499, hours: 80, storyHours: 60, details: sampleReq(4, 6, 8) },
  { name: 'Skybound Arena', sizeGb: 150, price: 3499, hours: 5, storyHours: 70, details: sampleReq(16, 150, 32) },
];
