// Things a reader keeps that live only in the browser (localStorage), carried to their account so every BookQubit
// address and device shows them. Shelves, likes, lists and reading progress are already stored in the account.
// Pure merge rules (tested in tests/sync.test.js); values are the stored JSON strings.

const list = (id, max) => ({ type: "list", id, max });

export const SYNC_KEYS = {
  "prasang:saved": list((x) => x.href, 200),
  "prasang:lines": list((x) => `${x.href}|${x.text}`, 200),
  "prasang:notes": list((x) => x.href, 200),
  "prasang:recent": list((x) => x.href, 12),
  "prasang:reading": { type: "object" },
  "bq-playables-v1": { type: "stats" },
  "bq:favs": list((x) => x.key, 300), // likes and saves across apps (lib/favs.js)
  "bq-chapters-saved": list((x) => x.slug, 200),
  "bq:progress": list((x) => x.key, 100), // episodes watched, chapters read (lib/progress.js)
  "bq:academy:plan": { type: "object" }, // the reading plan (components/academy/ReadingPlan.jsx)
  "bq:think:journal": list((x) => x.id, 60), // Kan't Think reflections (lib/think-journal.js)
  "bookqubit.font.preferences.v5": { type: "object" },
};
export const MAX_VALUE = 100_000; // characters per key

const parse = (s) => { try { return JSON.parse(s); } catch { return null; } };

/** Both sides changed: keep everything from both (lists), the higher score (games), or this device's choice (settings). */
export function mergeValue(key, local, server) {
  const rule = SYNC_KEYS[key];
  const a = parse(local), b = parse(server);
  if (a == null) return server;
  if (b == null) return local;
  if (rule.type === "list" && Array.isArray(a) && Array.isArray(b)) {
    const seen = new Set();
    return JSON.stringify([...a, ...b].filter((x) => x && !seen.has(rule.id(x)) && seen.add(rule.id(x))).slice(0, rule.max));
  }
  if (rule.type === "stats") {
    const out = { ...b };
    for (const [game, s] of Object.entries(a)) {
      const t = out[game] || {};
      out[game] = { ...t, ...s };
      for (const f of ["best", "plays", "streak"]) out[game][f] = Math.max(Number(s?.[f]) || 0, Number(t[f]) || 0);
    }
    return JSON.stringify(out);
  }
  return local;
}

/**
 * What to write where. `local` and `server` map key -> string; `meta` is what this device saw at its last sync
 * ({ uid, seen }). Returns { apply: keys to write (or null to remove) here, push: keys to send, meta: the new one }.
 */
export function planSync(local, server, meta, uid) {
  const apply = {}, push = {}, seen = {};
  const switched = !!meta?.uid && meta.uid !== uid; // another account: never upload the previous reader's things
  for (const key of Object.keys(SYNC_KEYS)) {
    const l = local[key] ?? undefined, s = server[key] ?? undefined;
    let final;
    if (switched) final = s;
    else if (!meta?.uid) final = l !== undefined && s !== undefined ? mergeValue(key, l, s) : (l ?? s);
    else {
      const base = meta.seen?.[key];
      const localChanged = l !== undefined && l !== base;
      const serverChanged = s !== undefined && s !== base;
      final = localChanged && serverChanged ? mergeValue(key, l, s) : localChanged ? l : (s ?? l);
    }
    if (final !== l) apply[key] = final ?? null;
    if (!switched && final !== undefined && final !== s && final.length <= MAX_VALUE) push[key] = final;
    if (final !== undefined) seen[key] = final;
  }
  return { apply, push, meta: { uid, seen } };
}
