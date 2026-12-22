// A stand-in for Cloudflare's D1 database on a developer's own computer, where Cloudflare's local runtime cannot always
// start. It keeps its data in .wrangler/local.sqlite with Node's built-in SQLite. Never used on the live site.
let db;

export function localDb(file) {
  if (db && !file) return db;
  const sqlite = globalThis.process?.getBuiltinModule?.("node:sqlite");
  if (!sqlite) return null;
  if (!file) process.getBuiltinModule("node:fs").mkdirSync(".wrangler", { recursive: true });
  const raw = new sqlite.DatabaseSync(file || ".wrangler/local.sqlite");
  const statement = (sql, args = []) => ({
    bind: (...a) => statement(sql, a),
    first: async () => raw.prepare(sql).get(...args) ?? null,
    all: async () => ({ results: raw.prepare(sql).all(...args) }),
    run: async () => { const r = raw.prepare(sql).run(...args); return { meta: { changes: Number(r.changes) } }; },
  });
  const made = { prepare: (sql) => statement(sql), batch: async (list) => { const out = []; for (const s of list) out.push(await s.run()); return out; } };
  if (!file) db = made;
  return made;
}
