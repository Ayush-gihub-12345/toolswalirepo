// What the admin pages keep in the D1 database: the settings, a daily count per tool, searches that found nothing, and
// the activity list. No visitor details are stored anywhere here. Works with any D1-style database.
const TABLES = [
  "CREATE TABLE IF NOT EXISTS qt_settings (name TEXT PRIMARY KEY, value TEXT NOT NULL)",
  "CREATE TABLE IF NOT EXISTS qt_opens (day TEXT NOT NULL, tool TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (day, tool))",
  "CREATE TABLE IF NOT EXISTS qt_misses (id TEXT PRIMARY KEY, n INTEGER NOT NULL, words TEXT, last TEXT NOT NULL)",
  "CREATE TABLE IF NOT EXISTS qt_log (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, who TEXT NOT NULL, what TEXT NOT NULL)",
];
const ready = new WeakMap();
function tables(db) {
  if (!ready.has(db)) ready.set(db, db.batch(TABLES.map((t) => db.prepare(t))).catch((e) => { ready.delete(db); throw e; }));
  return ready.get(db);
}

export const dayOf = (now = Date.now()) => new Date(now).toISOString().slice(0, 10);
const daysAgo = (n, now) => dayOf(now - n * 86400000);

/** The saved settings as they were stored, or null. Reading never creates tables, so a fresh database costs nothing. */
export async function loadSettings(db) {
  try {
    const row = await db.prepare("SELECT value FROM qt_settings WHERE name = 'site'").first();
    return row ? JSON.parse(row.value) : null;
  } catch (e) {
    if (/no such table/i.test(String(e?.message || e))) return null;
    throw e;
  }
}

export async function saveSettings(db, settings, who, what, now = Date.now(), forBrowser = null) {
  await tables(db);
  await db.batch([
    db.prepare("INSERT INTO qt_settings (name, value) VALUES ('site', ?1) ON CONFLICT (name) DO UPDATE SET value = ?1").bind(JSON.stringify(settings)),
    // The part every visitor's browser asks for, ready to send (public.js).
    ...(forBrowser ? [db.prepare("INSERT INTO qt_settings (name, value) VALUES ('browser', ?1) ON CONFLICT (name) DO UPDATE SET value = ?1").bind(JSON.stringify(forBrowser))] : []),
    ...what.map((w) => db.prepare("INSERT INTO qt_log (at, who, what) VALUES (?1, ?2, ?3)").bind(now, who, w.slice(0, 400))),
  ]);
}

export async function countOpen(db, tool, now = Date.now()) {
  await tables(db);
  await db.prepare("INSERT INTO qt_opens (day, tool, n) VALUES (?1, ?2, 1) ON CONFLICT (day, tool) DO UPDATE SET n = n + 1").bind(dayOf(now), tool).run();
}

/** A search as it may be counted, or "" when it could hold something personal: an address, a number, a whole sentence. */
export function searchWords(v) {
  const s = String(v ?? "").toLowerCase().replace(/\s+/g, " ").trim();
  return s.length >= 3 && s.length <= 40 && s.split(" ").length <= 5 && !/[@/\\:]|\d{5}/.test(s) ? s : "";
}

export const MISSES_SHOWN = 3;
/** Counts a search that found nothing. The words themselves are only kept once the same search came in three times. */
export async function countMiss(db, words, now = Date.now()) {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(words));
  const id = Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("");
  await tables(db);
  await db.prepare("INSERT INTO qt_misses (id, n, words, last) VALUES (?1, 1, NULL, ?2) ON CONFLICT (id) DO UPDATE SET n = n + 1, last = ?2, words = CASE WHEN n + 1 >= ?3 THEN ?4 ELSE words END")
    .bind(id, dayOf(now), MISSES_SHOWN, words).run();
}

export async function overview(db, days = 30, now = Date.now()) {
  await tables(db);
  const all = async (sql, ...args) => (await db.prepare(sql).bind(...args).all()).results || [];
  const from = daysAgo(days - 1, now), today = dayOf(now);
  // Old counts are cleared here, so nothing needs a timer.
  await db.batch([
    db.prepare("DELETE FROM qt_opens WHERE day < ?1").bind(daysAgo(400, now)),
    db.prepare("DELETE FROM qt_misses WHERE last < ?1 OR (words IS NULL AND last < ?2)").bind(daysAgo(90, now), daysAgo(14, now)),
  ]);
  const [byDay, top, misses] = await Promise.all([
    all("SELECT day, SUM(n) AS n FROM qt_opens WHERE day >= ?1 AND day <= ?2 GROUP BY day", daysAgo(29, now), today),
    all("SELECT tool, SUM(n) AS n FROM qt_opens WHERE day >= ?1 GROUP BY tool ORDER BY n DESC, tool LIMIT 10", from),
    all("SELECT words, n, last FROM qt_misses WHERE words IS NOT NULL ORDER BY n DESC, last DESC LIMIT 20"),
  ]);
  const n = Object.fromEntries(byDay.map((r) => [r.day, Number(r.n)]));
  const series = Array.from({ length: 30 }, (_, i) => { const day = daysAgo(29 - i, now); return { day, n: n[day] || 0 }; });
  const sum = (k) => series.slice(-k).reduce((a, x) => a + x.n, 0);
  return { today: sum(1), week: sum(7), month: sum(30), series, top: top.map((r) => ({ tool: r.tool, n: Number(r.n) })), misses: misses.map((r) => ({ words: r.words, n: Number(r.n), last: r.last })) };
}

/** The activity list, newest first. `before` is the id of the last line already shown. */
export async function activity(db, before = 0, limit = 50) {
  await tables(db);
  const { results = [] } = await db.prepare("SELECT id, at, who, what FROM qt_log WHERE (?1 = 0 OR id < ?1) ORDER BY id DESC LIMIT ?2").bind(before, limit + 1).all();
  return { items: results.slice(0, limit).map((r) => ({ ...r })), more: results.length > limit };
}
