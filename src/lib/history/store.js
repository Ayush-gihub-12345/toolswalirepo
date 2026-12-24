// The calculations of signed-in people, in D1. Every question names the person (uid from the checked token). Server only.
import { KEEP } from "./rules.js";

const TABLES = [
  "CREATE TABLE IF NOT EXISTS qt_history (uid TEXT NOT NULL, id TEXT NOT NULL, at INTEGER NOT NULL, tool TEXT NOT NULL, data TEXT NOT NULL, PRIMARY KEY (uid, id))",
  "CREATE INDEX IF NOT EXISTS qt_history_at ON qt_history (uid, at)",
];
const ready = new WeakMap();
function tables(db) {
  if (!ready.has(db)) ready.set(db, db.batch(TABLES.map((t) => db.prepare(t))).catch((e) => { ready.delete(db); throw e; }));
  return ready.get(db);
}

export async function listHistory(db, uid) {
  await tables(db);
  const { results } = await db.prepare("SELECT id, at, tool, data FROM qt_history WHERE uid = ?1 ORDER BY at DESC LIMIT ?2").bind(uid, KEEP).all();
  return results.map((r) => ({ ...JSON.parse(r.data), id: r.id, at: r.at, tool: r.tool }));
}

/** Saves clean entries. The same calculation again moves to the top; the oldest over the limit go. */
export async function saveHistory(db, uid, entries) {
  await tables(db);
  await db.batch([
    ...entries.map((e) => db.prepare("INSERT INTO qt_history (uid, id, at, tool, data) VALUES (?1, ?2, ?3, ?4, ?5) ON CONFLICT (uid, id) DO UPDATE SET at = MAX(at, ?3), data = ?5").bind(uid, e.id, e.at, e.tool, JSON.stringify({ in: e.in, out: e.out, ol: e.ol }))),
    db.prepare("DELETE FROM qt_history WHERE uid = ?1 AND id IN (SELECT id FROM qt_history WHERE uid = ?1 ORDER BY at DESC LIMIT -1 OFFSET ?2)").bind(uid, KEEP),
  ]);
}

export async function deleteHistory(db, uid, id) {
  await tables(db);
  await (id ? db.prepare("DELETE FROM qt_history WHERE uid = ?1 AND id = ?2").bind(uid, id) : db.prepare("DELETE FROM qt_history WHERE uid = ?1").bind(uid)).run();
}
