// Meeting point for "Send files": the sender parks an encrypted connection offer under a hash of the 6-digit code, the
// receiver picks it up and parks an encrypted reply. The server only ever holds locked blobs for 10 minutes; it never
// sees the code or the files. Works with any D1-style database (prepare().bind().first()/run()).

export const ROOM_TTL_MS = 10 * 60 * 1000;
export const MAX_BLOB = 12000;

export const validRoom = (v) => typeof v === "string" && /^[0-9a-f]{64}$/.test(v);
export const validToken = (v) => typeof v === "string" && /^[0-9a-f]{32}$/.test(v);
export const validBlob = (v) => typeof v === "string" && v.length > 20 && v.length <= MAX_BLOB && /^2\.[A-Za-z0-9_-]+$/.test(v);

export const randomHex = (bytes = 16) => Array.from(crypto.getRandomValues(new Uint8Array(bytes)), (b) => b.toString(16).padStart(2, "0")).join("");

let ready = null;
export const forgetSchema = () => { ready = null; };
export function ensureTable(db) {
  return (ready ||= db.prepare("CREATE TABLE IF NOT EXISTS qt_rooms (room TEXT PRIMARY KEY, offer TEXT NOT NULL, token TEXT NOT NULL, joined INTEGER NOT NULL DEFAULT 0, join_token TEXT, answer TEXT, expires_at INTEGER NOT NULL)").run()
    .catch((e) => { ready = null; throw e; }));
}

const changed = (r) => (r?.meta?.changes ?? r?.changes ?? 0) > 0;

// -> { token } or { error: "bad" | "taken" }
export async function createRoom(db, { room, offer }, now = Date.now(), token = randomHex()) {
  if (!validRoom(room) || !validBlob(offer)) return { error: "bad" };
  await ensureTable(db);
  await db.prepare("DELETE FROM qt_rooms WHERE expires_at < ?1").bind(now).run();
  const r = await db.prepare("INSERT OR IGNORE INTO qt_rooms (room, offer, token, expires_at) VALUES (?1, ?2, ?3, ?4)").bind(room, offer, token, now + ROOM_TTL_MS).run();
  return changed(r) ? { token } : { error: "taken" };
}

// First visitor wins; a second one (or an expired room) gets null. -> { offer, joinToken } | null
export async function joinRoom(db, { room }, now = Date.now(), joinToken = randomHex()) {
  if (!validRoom(room)) return null;
  await ensureTable(db);
  const r = await db.prepare("UPDATE qt_rooms SET joined = 1, join_token = ?3 WHERE room = ?1 AND joined = 0 AND expires_at > ?2").bind(room, now, joinToken).run();
  if (!changed(r)) return null;
  const row = await db.prepare("SELECT offer FROM qt_rooms WHERE room = ?1 AND join_token = ?2").bind(room, joinToken).first();
  return row ? { offer: row.offer, joinToken } : null;
}

export async function postAnswer(db, { room, joinToken, answer }, now = Date.now()) {
  if (!validRoom(room) || !validToken(joinToken) || !validBlob(answer)) return false;
  await ensureTable(db);
  const r = await db.prepare("UPDATE qt_rooms SET answer = ?3 WHERE room = ?1 AND join_token = ?2 AND answer IS NULL AND expires_at > ?4").bind(room, joinToken, answer, now).run();
  return changed(r);
}

// Sender checks in. -> { joined, answer, expiresAt } | null (gone, expired or wrong token)
export async function pollRoom(db, { room, token }, now = Date.now()) {
  if (!validRoom(room) || !validToken(token)) return null;
  await ensureTable(db);
  const row = await db.prepare("SELECT joined, answer, expires_at FROM qt_rooms WHERE room = ?1 AND token = ?2 AND expires_at > ?3").bind(room, token, now).first();
  return row ? { joined: !!row.joined, answer: row.answer || null, expiresAt: row.expires_at } : null;
}

export async function closeRoom(db, { room, token }) {
  if (!validRoom(room) || !validToken(token)) return false;
  await ensureTable(db);
  return changed(await db.prepare("DELETE FROM qt_rooms WHERE room = ?1 AND token = ?2").bind(room, token).run());
}

// Best-effort limiter kept in memory (one per server instance): true while `key` has made fewer than `limit` hits in `windowMs`.
export function allow(map, key, limit, windowMs, now = Date.now()) {
  const hits = (map.get(key) || []).filter((t) => now - t < windowMs);
  if (hits.length >= limit) { map.set(key, hits); return false; }
  hits.push(now);
  map.set(key, hits);
  if (map.size > 5000) map.delete(map.keys().next().value);
  return true;
}

// True once `key` has already used up `limit` hits inside the window (records nothing).
export const over = (map, key, limit, windowMs, now = Date.now()) => (map.get(key) || []).filter((t) => now - t < windowMs).length >= limit;
