// What one saved calculation is, and the rules both sides (browser and server) apply to it. Pure, so it is tested.
//   { id, at, tool, in: [{ l: label, v: value, s: text shown for a choice, u: unit, k: "b" for a pressed button, cut }], out, ol }
export const KEEP = 300; // calculations kept for one person
const FIELDS = 40, VALUE = 1500, CUT = 200, ENTRY = 6000;

// Tools whose boxes hold secrets or other people's names, and tests where the typing is the point. A panel with a password box is left out too.
const SKIP = /^(password|passphrase|hash-generator|jwt-)|typing-(speed-)?(test|lessons|game)|flashcards?$|^(wifi-card-maker|secret-santa-generator|rent-receipt-generator|teleprompter|name-badge-maker|staff-rota-maker|chore-rota-maker)$/;
export const skipTool = (id) => SKIP.test(id);

const str = (x, max) => (typeof x === "string" ? x : typeof x === "number" ? String(x) : "").replace(/\0/g, "").slice(0, max);

/** One name for a tool with these inputs, so the same calculation made twice is kept once, newest first. */
export function entryId(tool, fields) {
  const text = JSON.stringify([tool, fields.map((f) => [f.l, f.v, f.k || ""])]);
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) { const c = text.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return `${(b >>> 0).toString(36)}${(a >>> 0).toString(36)}`;
}

/** A clean copy of an entry with every part cut to size, or null when it is not one. The id is always worked out again. */
export function cleanEntry(raw, now = Date.now()) {
  if (!raw || typeof raw !== "object" || typeof raw.tool !== "string" || !/^[a-z0-9-]{1,120}$/.test(raw.tool) || !Array.isArray(raw.in)) return null;
  const fields = [];
  for (const f of raw.in.slice(0, FIELDS)) {
    if (!f || typeof f !== "object") continue;
    const v = str(f.v, VALUE + 1), one = { l: str(f.l, 80), v: v.length > VALUE ? v.slice(0, CUT) : v };
    if (v.length > VALUE || f.cut) one.cut = 1; // shown, but not put back: half a text would give another answer
    if (f.s) one.s = str(f.s, 80);
    if (f.u) one.u = str(f.u, 20);
    if (f.k === "b") one.k = "b";
    if (one.l || one.v) fields.push(one);
  }
  if (!fields.some((f) => f.v)) return null;
  if (JSON.stringify(fields).length > ENTRY) for (const f of fields) if (f.v.length > 100) { f.v = f.v.slice(0, 100); f.cut = 1; }
  const at = Number.isFinite(raw.at) && raw.at > 0 ? Math.min(Math.round(raw.at), now) : now;
  return { id: entryId(raw.tool, fields), at, tool: raw.tool, in: fields, out: str(raw.out, 300), ol: str(raw.ol, 80) };
}

/** The list with this entry on top: once each, newest first, no more than KEEP. */
export const addEntry = (list, entry) => [entry, ...list.filter((x) => x.id !== entry.id)].sort((a, b) => b.at - a.at).slice(0, KEEP);

const lower = (s) => s.replace(/^[A-Z](?=[a-z])/, (x) => x.toLowerCase());
/** The inputs as short pairs for a list: a unit picker joins the box it belongs to, empty boxes are left out. */
export function pairs(entry) {
  const out = [];
  for (const f of entry.in) {
    const unit = /^unit for (.+)$/i.exec(f.l);
    const of = unit && [...out].reverse().find((p) => lower(p.l.replace(/\s*\([^)]*\)\s*$/, "")) === lower(unit[1]));
    if (of) { of.v += ` ${f.s || f.v}`; continue; }
    if (unit) continue;
    if (f.k === "b") { out.push({ l: "", v: f.l }); continue; }
    if (!f.v || f.v === "off") continue;
    const v = (f.v === "on" ? "Yes" : f.s || f.v).replace(/\s+/g, " ").trim();
    const text = v.length > 60 ? `${v.slice(0, 60)}…` : v;
    out.push({ l: f.l.replace(/\s*\(optional\)\s*$/i, ""), v: !f.u ? text : /^\p{Sc}$/u.test(f.u) ? f.u + text : `${text} ${f.u}` });
  }
  return out;
}

const dayStart = (t) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
/** [["Today", entries], ["Yesterday", entries], ["Monday, 21 December", entries]] */
export function byDay(list, now = Date.now(), locale) {
  const today = dayStart(now), groups = new Map();
  for (const e of list) { const d = dayStart(e.at); if (!groups.has(d)) groups.set(d, []); groups.get(d).push(e); }
  return [...groups].sort((a, b) => b[0] - a[0]).map(([d, items]) => {
    const ago = Math.round((today - d) / 86400000);
    const year = new Date(d).getFullYear() === new Date(now).getFullYear() ? undefined : "numeric";
    return [ago <= 0 ? "Today" : ago === 1 ? "Yesterday" : new Date(d).toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long", year }), items];
  });
}

/** Totals for the dashboard, and the tools used most. */
export function totals(list, now = Date.now()) {
  const n = new Map();
  for (const e of list) { const x = n.get(e.tool) || { tool: e.tool, name: e.name, cat: e.cat, n: 0 }; x.n++; n.set(e.tool, x); }
  return { all: list.length, week: list.filter((e) => now - e.at < 7 * 86400000).length, tools: n.size, top: [...n.values()].sort((a, b) => b.n - a.n).slice(0, 6) };
}

/** Where to go after signing in: a page of this site, or the dashboard. */
export const nextPath = (s) => (typeof s === "string" && /^\/(?![/\\])[^\\\s]*$/.test(s) && !/^\/login\b/.test(s) ? s : "/account");
