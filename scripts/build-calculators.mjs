// Turns calculators/*.calc into the site's calculators. Run: node scripts/build-calculators.mjs
//
// A .calc file is a list of calculators, one after another:
//
//   @physics.mechanics bolt #0369a1        category.group, icon and colour for the calculators below it
//   |Newton's second law|Find the force…   address (made from the name when empty) | name | what it does | other addresses
//   m Mass [kg] 10; a Acceleration [m/s²] 9.81            inputs: letter, label, unit, example value
//   F Force [N] = m*a                                     answers, one per line; any number of them
//   : k = m*2       a step used by the answers below      ~ F = m × a   the formula to show, when the code is hard to read
//   + Smokes:2 | Age {Under 65:0|65 or more:1}   points: yes/no questions and choices, added up as T
//   ! text          a note shown with the answer          ? 98.1        what the first answer must be for the example
//   %acres-to-hectares,other-address acre>ha 5                    a converter between two units calc/units.js knows, and an example
//   %yards-to-miles|yards [yd]|miles [mi]|x/1760|5|note            the same with its own formula, where x is the value typed in
//   *kpa-converter|kPa converter|What it does|kPa 100|Pa, bar, psi    one unit shown in several others, and an example
//   & old-tool-id other-address …                         more addresses for a tool that already exists
//
// calculators/second-names.txt lists pages that share a calculator with another page: "cosine inverse" and "arccos".
// Each has its own name, description and starting values:
//
//   # arccos-calculator                                   the calculator, or older tool, the pages below it share
//   cosine-inverse|Cosine inverse|What it does|x=0.25; r=[rad]|r
//        address | name | what it does | starting values, with [a unit] to start in | letters of the answers to show first
//   Starting values: k=5, k=5 [cm], k=[cm] for a unit alone, k= to start empty (for amounts only a doctor or vet can set).
//
// Inputs can also be {A:1|B:2} a choice, #1,2,3 a list of numbers, "text", ""long text"", @2026-01-31 or @today a date and
// @14:30 a time. A ? after the letter makes an input optional. Formulas can use Math and everything in calc/lib.js.
import fs from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(ROOT, "calculators"), OUT = path.join(ROOT, "src/components_qubittools/calc"), DATA = path.join(OUT, "data");
const load = (f) => import(`${pathToFileURL(f).href}?${fs.statSync(f).mtimeMs}`);
const lib = await load(path.join(OUT, "lib.js")), { unitsLike, convert, kindOf, LONG } = await load(path.join(OUT, "units.js")), engine = await load(path.join(OUT, "engine.js")), { like } = await load(path.join(OUT, "like.js"));
const LIB = Object.keys(lib), MATH = Object.getOwnPropertyNames(Math);
// Helpers only a few calculators need; a file of calculators loads one of these when it uses a name from it.
const EXTRA = [], EXTRA_FILES = ["growth.js", "vectors.js", "taxes.js"];
for (const f of EXTRA_FILES) EXTRA.push([f, Object.keys(await load(path.join(OUT, f)))]);
const slug = (s) => s.toLowerCase().replace(/['’]/g, "").replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const stem = (id) => id.replace(/-(converter|conversion|calculator)$/, "");
const KIND = /(calculator|converter|generator|counter|solver|checker|simulator|finder|translator|roller|chart|planner|table|encoder|decoder|score|tool|picker)$/i;
const ICONS = new Set([...fs.readFileSync(path.join(ROOT, "src/components/Icon.jsx"), "utf8").matchAll(/^\s+(\w+):/gm)].map((m) => m[1]));
const problems = [], bad = (where, why) => problems.push(`${where}: ${why}`);

/* ---------- read ---------- */
const FREE_UNITS = new Set();
function input(text, where) {
  const m = text.trim().match(/^([A-Za-z_]\w*)(\??)\s+(.+?)(?:\s+\[([^\]]*)\])?(?:\s+(-?[\d.]+(?:e[+-]?\d+)?|\{.+\}|#.*|"".*""|".*"|@\S+))?$/);
  if (!m) { bad(where, `input not understood: ${text}`); return null; }
  const [, k, opt, l, u = "", d = ""] = m, base = { k, l, ...(opt ? { opt: 1 } : {}) };
  if (d[0] === "{") return { ...base, t: "pick", o: d.slice(1, -1).split("|").map((o) => { const c = o.lastIndexOf(":"), n = Number(o.slice(c + 1)); return c > 0 && o.slice(c + 1).trim() && Number.isFinite(n) ? [o.slice(0, c), n] : [o, o]; }) };
  if (d[0] === "#") return { ...base, t: "list", d: d.slice(1).trim() };
  if (d.startsWith('""')) return { ...base, t: "long", d: d.slice(2, -2).replace(/\\n/g, "\n") };
  if (d[0] === '"') return { ...base, t: "text", d: d.slice(1, -1) };
  if (d[0] === "@") return { ...base, t: /:/.test(d) ? "time" : "date", d: d.slice(1) };
  if (d === "" && !opt) bad(where, `no example value for ${k}`);
  if (u && u !== "$" && u !== "%" && !unitsLike(u).length) FREE_UNITS.add(u);
  return { ...base, t: "num", u, d };
}
// A line starting with % becomes a converter: one value in, one out, the other way round, and a table of common amounts.
function pair(s, where) {
  let m = s.match(/^([a-z0-9-,]+)\s+(\S.*?)>(\S.*?)(?:\s+(\d[\d.]*))?$/), from, to, fu, tu, x, ex, note, ids;
  if (s.includes("|")) { let a, b; [ids, a, b, x, ex, note] = s.split("|"); [from, fu] = [a.replace(/\s*\[.*/, ""), a.match(/\[(.*)\]/)?.[1] ?? ""]; [to, tu] = [b.replace(/\s*\[.*/, ""), b.match(/\[(.*)\]/)?.[1] ?? ""]; }
  else if (m) {
    [, ids, fu, tu, ex] = m; from = LONG[fu]; to = LONG[tu];
    if (!from || !to) { bad(where, `no name for ${fu} or ${tu}`); return null; }
    const zero = convert(0, fu, tu), f = Number((convert(1, fu, tu) - zero).toPrecision(12)), z = Number(zero.toPrecision(12));
    x = z ? `x*${f}${z < 0 ? "-" : "+"}${Math.abs(z)}` : `x*${f}`;
  } else { bad(where, `converter not understood: ${s}`); return null; }
  const names = ids.split(",").map((n) => n.replace(/-(converter|conversion|calculator)$/, "")), id = `${names[0]}-converter`, alias = names.flatMap((n) => [n, `${n}-conversion`, `${n}-converter`]).filter((n) => n !== id), up = (w) => w.replace(/^[a-z](?=[a-z])/, (c) => c.toUpperCase()), e = Number(ex || 1);
  const fn = `(x=>${x})`, one = e === 1 ? "" : `${fn}(1)`;
  return { soft: 1, id, name: `${up(from)} to ${to} converter`, about: `Turn ${from} into ${to}, or back again, with a table of common amounts.`, alias, note, in: [{ k: "x", l: up(from), t: "num", u: fu, d: String(e) }], out: [], steps: [], f: [`${to} = ${x.replace(/\bx\b/g, from)}`], rows: [["y", up(to), tu, x], ...(one ? [["o", `1 ${from} in ${to}`, "", one]] : []), ["table", "Common amounts", "", `table([${JSON.stringify(up(from))},${JSON.stringify(up(to))}],${JSON.stringify([1, 2, 3, 4, 5, 10, 15, 20, 25, 50, 100, 250, 500, 1000].map((n) => n * (e >= 1000 ? 10 ** Math.floor(Math.log10(e)) : 1)))}.map(x=>[num(x),num(${x})]))`]] };
}
// A line starting with * becomes a converter from one unit to several others.
const address = (at) => (at.endsWith("-conversion") ? `${stem(at)}-converter` : KIND.test(at) ? at : `${at}-calculator`);
function hub(s, where) {
  const [ids, name, about, ex, others] = s.split("|").map((x) => x.trim()), [at, ...more] = ids.split(","), m = (ex || "").match(/^(.+) (-?[\d.]+)$/), up = (w) => w.replace(/^[a-z](?=[a-z])/, (c) => c.toUpperCase());
  if (!m || !others) { bad(where, `converter not understood: ${s}`); return null; }
  const [, u, d] = m, long = (x) => LONG[x] || x, id = address(at);
  const rows = others.split(/\s*,\s*/).map((t, i) => {
    if (kindOf(t) !== kindOf(u)) { bad(where, `${t} is not the same kind as ${u}`); return null; }
    const zero = Number(convert(0, u, t).toPrecision(12)), f = Number((convert(1, u, t) - convert(0, u, t)).toPrecision(12));
    return [`y${i + 1}`, `In ${long(t)}`, t, zero ? `x*${f}${zero < 0 ? "-" : "+"}${Math.abs(zero)}` : `x*${f}`];
  }).filter(Boolean);
  return { id, name, about: `${about}.`, alias: [at, ...more].filter((a) => a !== id), in: [{ k: "x", l: up(long(u)), t: "num", u, d }], out: [], steps: [], f: rows.slice(0, 4).map((r) => `${long(r[2])} = ${r[3].replace(/\bx\b/, long(u))}`), rows };
}
// calculators/second-names.txt: { base, id, at, name, about, set, first } for each line.
function readNames(file) {
  const all = []; let base = "";
  fs.readFileSync(file, "utf8").split(/\r?\n/).forEach((raw, n) => {
    const s = raw.trim(), where = `second-names.txt:${n + 1}`;
    if (!s || s.startsWith("//")) return;
    if (s[0] === "#") { base = s.slice(1).trim(); return; }
    const [at, nm, about, sets = "", first = ""] = s.split("|").map((x) => x.trim());
    if (!base || !about) { bad(where, `name not understood: ${s}`); return; }
    const set = {}, units = {};
    for (const x of sets.split(/;\s*/).filter(Boolean)) {
      const m = x.match(/^(\w+)=(.*?)(?:\s*\[([^\]]+)\])?$/);
      if (!m) { bad(where, `starting value not understood: ${x}`); continue; }
      if (m[2] || !m[3]) set[m[1]] = m[2].replace(/\\n/g, "\n");
      if (m[3]) units[m[1]] = m[3];
    }
    all.push({ base, at, id: address(at), name: KIND.test(nm) || /!$/.test(nm) ? nm.replace(/!$/, "") : `${nm} calculator`, about: /[.?!]$/.test(about) ? about : `${about}.`, set, units, first: first.split(/[\s,]+/).filter(Boolean), where });
  });
  return all;
}
/** The calculator a second name stands for, with its own name, starting values and order of answers. */
function sameAs(c, t) {
  for (const [k, v] of Object.entries(t.set)) { const i = c.in.find((x) => x.k === k); if (!i) bad(t.where, `${c.id} has no input ${k}`); else if (i.t === "pick" && !i.o.some((o) => o[0] === v)) bad(t.where, `${k} has no choice ${v}`); }
  for (const [k, u] of Object.entries(t.units)) { const i = [...c.in, ...c.out].find((x) => x.k === k); if (!i || !unitsLike(i.u).includes(u)) bad(t.where, `${k} cannot be in ${u}`); }
  const at = t.first.map((k) => c.out.findIndex((o) => o.k === k)); if (at.includes(-1)) bad(t.where, `${c.id} has no answer ${t.first.join(" ")}`);
  const order = at.length ? [...at, ...c.out.map((_, i) => i).filter((i) => !at.includes(i))].filter((i) => i >= 0) : null;
  const made = { [c.id]: { in: c.in, out: c.out } }; like(made, t.id, c.id, { set: t.set, order });
  return { ...c, id: t.id, name: t.name, about: t.about, alias: t.at === t.id ? [] : [t.at], in: made[t.id].in, out: made[t.id].out, test: undefined, soft: undefined, like: c.id, set: t.set, units: t.units, order, where: t.where };
}
function read(file) {
  const name = path.basename(file, ".calc"), all = [], extra = []; let at = null, c = null, line = 0;
  for (const raw of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    line++; const s = raw.trim(), where = `${name}.calc:${line}`;
    if (!s || s.startsWith("//")) continue;
    if (s[0] === "@") { const [g, icon, tone] = s.slice(1).split(/\s+/), [cat, sub] = g.split("."); at = { cat, sub, icon, tone }; c = null; if (!ICONS.has(icon)) bad(where, `no icon called ${icon}`); continue; }
    if (s[0] === "*") { c = null; const h = hub(s.slice(1), where); if (h) { const { rows, ...rest } = h, made = { ...at, ...rest, file: name, where }; rows.forEach(([k, l, u, x]) => { made.out.push({ k, l, u, x }); made.steps.push([k, x]); }); all.push(made); } continue; }
    if (s[0] === "&") { const [id, ...a] = s.slice(1).trim().split(/\s+/); extra.push([id, a, where]); continue; }
    if (s[0] === "%") {
      const p = pair(s.slice(1), where); c = null;
      if (p) { const { rows, ...rest } = p, made = { ...at, ...rest, file: name, where }; rows.forEach(([k, l, u, x]) => { made.out.push({ k, l, u, x }); made.steps.push([k, x]); }); all.push(made); }
      continue;
    }
    const head = s.match(/^([a-z0-9-]*)\|([^|]+)\|([^|]+)(?:\|(.*))?$/);
    if (head) {
      const [, own, n, about, alias = ""] = head, nm = KIND.test(n) || /!$/.test(n) ? n.replace(/!$/, "") : `${n} calculator`;
      c = { ...at, id: own || slug(nm), name: nm, about: /[.?!]$/.test(about.trim()) ? about.trim() : `${about.trim()}.`, alias: alias.split(/\s+/).filter(Boolean), file: name, in: null, out: [], steps: [], where };
      all.push(c); continue;
    }
    if (!c) { bad(where, "a line before any calculator"); continue; }
    if (s[0] === "+") {
      c.in ||= []; c.sum ||= [];
      for (const q of s.slice(1).split(/\s+\|\s+(?![^{]*\})/)) {
        const k = `q${c.sum.length + 1}`, m = q.trim().match(/^(.+?)(?::(-?[\d.]+)|\s+(\{.+\}))$/);
        if (!m) { bad(where, `points not understood: ${q}`); continue; }
        c.sum.push(k); c.in.push(input(`${k} ${m[1]} ${m[3] || `{No:0|Yes:${m[2]}}`}`, where));
      }
      const total = `T = ${c.sum.join(" + ")}`, at0 = c.steps.findIndex((x) => typeof x === "string" && x.startsWith("T = q1"));
      if (at0 < 0) c.steps.push(total); else c.steps[at0] = total;
      c.f ||= "Score = the points of all your answers added up";
      continue;
    }
    if (s[0] === "!") c.note = s.slice(1).trim();
    else if (s[0] === "~") c.f = s.slice(1).trim();
    else if (s[0] === "?") c.test = s.slice(1).trim();
    else if (s[0] === ":") c.steps.push(s.slice(1).trim());
    else if (!c.in) c.in = s === "-" ? [] : s.split(/;\s*(?=[A-Za-z_]\w*\??\s)/).map((x) => input(x, where)).filter(Boolean);
    else { const m = s.match(/^([A-Za-z_]\w*)\s+((?:\([^)]*\)|[^(=])+?)(?:\s+\[([^\]]*)\])?\s*=(?!=)\s*(.+)$/); if (!m) { bad(where, `answer not understood: ${s}`); continue; } c.out.push({ k: m[1], l: m[2], u: m[3] || "", x: m[4] }); c.steps.push([m[1], m[4]]); }
  }
  // Health pages always say what they are not.
  for (const x of all) if (/^(health|nursing|medical-scores|lab-results|eyes-and-teeth|fitness|vets)$/.test(x.cat)) x.note = [x.note, x.cat === "vets" ? "For information only. A vet should judge your own animal." : "For information only. A doctor should judge your own case."].filter(Boolean).join(" ");
  return { name, all, extra };
}

/* ---------- code ---------- */
// ^ is a power, except inside "text", in the plain words of a `template`, and at the start of a pattern such as /^[01]+$/.
const powersIn = (x) => x.replace(/"[^"]*"|(?<![/[(|])\^/g, (m) => (m === "^" ? "**" : m));
function js(x) {
  let out = "", from = 0, depth = []; // depth: open braces inside each ${ } we are in
  const code = (to) => { out += powersIn(x.slice(from, to)); from = to; };
  for (let i = 0; i < x.length; i++) {
    if (x[i] === '"') { i = x.indexOf('"', i + 1); if (i < 0) break; continue; }
    if (depth.length && x[i] === "{") depth[depth.length - 1]++;
    const back = depth.length && x[i] === "}" && depth[depth.length - 1]-- === 0;
    if (!back && x[i] !== "`") continue;
    if (back) depth.pop();
    code(i + 1);
    while (i + 1 < x.length && x[i + 1] !== "`" && x.slice(i + 1, i + 3) !== "${") i++;
    i += x[i + 1] === "`" ? 1 : 2;
    if (x[i] === "{") depth.push(0);
    out += x.slice(from, i + 1); from = i + 1;
  }
  code(x.length);
  // A block with its own lines and a return: { let s = 0; …; return s; }
  return out.replace(/^(\w+ = )?(\{.*\breturn\b.*\})$/s, "$1(() => $2)()");
}
function body(c) {
  const args = c.in.map((i) => i.k).join(", ");
  const steps = c.steps.map((s) => (Array.isArray(s) ? `const _${s[0]} = ${js(s[1])};` : `const ${js(s)};`));
  // An answer can be used by the lines after it under its own letter, unless an input has that letter.
  const lines = steps.map((l, i) => { const s = c.steps[i]; return Array.isArray(s) && s[0] !== "table" && !c.in.some((x) => x.k === s[0]) ? l.replace(`_${s[0]}`, s[0]) : l; });
  // `see` is given every value named on the way, for the step-by-step working (calc/working.js).
  const named = c.steps.map((x) => (Array.isArray(x) ? (c.in.some((i) => i.k === x[0]) || x[0] === "table" ? `_${x[0]}` : x[0]) : x.match(/^(\w+) =(?!=)/)?.[1])).filter((n) => n && n !== "_table");
  return `({ ${args} }, see) => { ${lines.join(" ")} see?.({ ${[...new Set(named)].join(", ")} }); return [${c.out.map((o) => (o.k === "table" || c.in.some((x) => x.k === o.k) ? `_${o.k}` : o.k)).join(", ")}]; }`;
}
// The formulas as they were written, for the working. Tables and long code have none.
const how = (c) => c.steps.map((x) => (Array.isArray(x) ? x : [x.match(/^(\w+) =(?!=)/)?.[1], x.replace(/^\w+ =\s*/, "")])).filter(([k, x]) => k && k !== "table" && x.length < 400);
const names = (code, set, mine) => { const seen = new Set(code.replace(/"[^"]*"|'[^']*'/g, "").match(/(?<![.\w$])[A-Za-z_]\w*/g) || []); return set.filter((n) => seen.has(n) && !mine.has(n)); };
const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
function pretty(c) {
  if (c.f) return Array.isArray(c.f) ? c.f.map((f) => f.replace(/\*/g, " × ").replace(/\//g, " ÷ ")) : [c.f];
  return c.out.filter((o) => o.x.length < 90 && !/=>|\?|"|`|\b(table|fail|need|band|map|lerp|join|toFixed|brackets|round\(|longDate|frac|num|hm|hms|clock)\b/.test(o.x)).slice(0, 4).map((o) => `${o.k} = ${o.x
    .replace(/\*\*|\^/g, "^").replace(/\^(\d)(?!\d|\.)/g, (_, d) => SUP[d]).replace(/\s*\*\s*/g, " × ").replace(/\s*\/\s*/g, " ÷ ").replace(/([\w)\]²³])\s*([+])\s*/g, "$1 + ").replace(/([\w)\]²³])\s*-\s*/g, "$1 − ").replace(/\bPI\b/g, "π").replace(/\bsqrt\(/g, "√(").replace(/\bcbrt\(/g, "∛(").replace(/\b(sin|cos|tan)d\(/g, "$1(").replace(/\blog\(/g, "ln(").replace(/\blog10\(/g, "log₁₀(").replace(/\bg0\b/g, "9.80665").replace(/\s+/g, " ")}`);
}

/* ---------- build ---------- */
const save = (file, text) => { if (!fs.existsSync(file) || fs.readFileSync(file, "utf8") !== text) fs.writeFileSync(file, text); };
fs.mkdirSync(DATA, { recursive: true });
const files = fs.readdirSync(SRC).filter((f) => f.endsWith(".calc")).sort(), tools = [], alias = {}, seo = {}, cases = {}, ids = new Map();
const old = ["qubit-tools.js", "qubit-tools-more.js"].flatMap((f) => [...fs.readFileSync(path.join(ROOT, "src/lib", f), "utf8").matchAll(/\{ id: "([^"]+)", cat: "/g)].map((m) => m[1]));
old.forEach((id) => ids.set(id, "an existing tool"));
const parsed = files.map((f) => read(path.join(SRC, f)));
for (const p of parsed) for (const c of p.all) { if (ids.has(c.id)) bad(c.where, `${c.id} is already used by ${ids.get(c.id)}`); else ids.set(c.id, c.where); }
// Pages that share a calculator. The short form of a page's own address leads to that page, whoever else lists it.
const twins = readNames(path.join(SRC, "second-names.txt")), own = new Map();
for (const t of twins) { if (ids.has(t.id)) bad(t.where, `${t.id} is already used by ${ids.get(t.id)}`); else ids.set(t.id, t.where); own.set(t.at, t.id); own.set(`${t.at}-calculator`, t.id); }
for (const c of parsed.flatMap((p) => p.all)) if (stem(c.id) !== c.id && !own.has(stem(c.id))) own.set(stem(c.id), c.id);
// The extra names a converter gets by itself give way to a name written out for another tool.
const main = await load(path.join(ROOT, "src/lib/qubit-tools.js"));
const PAGES = new Set(["about", "admin", ...main.TOOL_CATEGORIES.map((c) => c.id)]); // addresses of the site itself
const addAlias = (a, id, where, soft) => { const to = [a, KIND.test(a) ? "" : `${a}-calculator`].filter(Boolean); for (const x of to) { if (ids.has(x) || x === id || PAGES.has(x)) continue; if (own.has(x) && own.get(x) !== id) { alias[x] = own.get(x); continue; } if (alias[x] && alias[x] !== id && soft) continue; if (alias[x] && alias[x] !== id) bad(where, `address ${x} already leads to ${alias[x]}`); alias[x] = id; } };
// Checking takes a while, so the results of a file are kept until it, or the shared code, changes.
const CACHE = path.join(ROOT, "node_modules/.cache/calculators.json"), hash = (t) => createHash("sha1").update(t).digest("hex");
const shared = hash(["lib.js", ...EXTRA_FILES, "units.js", "engine.js", "like.js"].map((f) => fs.readFileSync(path.join(OUT, f), "utf8")).join() + fs.readFileSync(fileURLToPath(import.meta.url), "utf8"));
const before = fs.existsSync(CACHE) ? JSON.parse(fs.readFileSync(CACHE, "utf8")) : {}, after = {};
const keep = () => { fs.mkdirSync(path.dirname(CACHE), { recursive: true }); fs.writeFileSync(CACHE, JSON.stringify({ ...before, ...after })); };
for (const f of fs.readdirSync(DATA)) if (!files.includes(f.replace(/\.js$/, ".calc"))) fs.unlinkSync(path.join(DATA, f));
for (const p of parsed) {
  // A calculator with a mistake is reported and left out, so the site always gets files that load.
  const good = p.all.filter((c) => {
    if (!c.in || !c.out.length) { bad(c.where, "no inputs or no answer"); return false; }
    if (ids.get(c.id) !== c.where) return false;
    try { new Function(`return ${body(c)}`); return true; } catch (e) { bad(c.where, `${c.id}: ${e.message}`); return false; }
  });
  const same = twins.filter((t) => ids.get(t.id) === t.where && good.some((c) => c.id === t.base)).map((t) => sameAs(good.find((c) => c.id === t.base), t));
  const defs = good.map((c) => `  ${JSON.stringify(c.id)}: {\n    in: ${JSON.stringify(c.in)},\n    out: ${JSON.stringify(c.out.map(({ x, ...o }) => o))},${c.note ? `\n    note: ${JSON.stringify(c.note)},` : ""}\n    how: ${JSON.stringify(how(c))},${c.f ? `\n    f: ${JSON.stringify(pretty(c))},` : ""}\n    calc: ${body(c)},\n  },`);
  // Names are looked up per calculator, so an input called `sum` in one does not hide the helper from another.
  const lib1 = new Set(), math1 = new Set();
  good.forEach((c) => { const b = body(c), mine = new Set([...c.in.map((i) => i.k), ...[...b.matchAll(/const (?:\{([^}]*)\}|\[([^\]]*)\]|(\w+)) =/g)].flatMap((m) => (m[1] || m[2] || m[3]).split(",").map((x) => x.trim()))]); names(b, LIB, mine).forEach((n) => lib1.add(n)); names(b, MATH, mine).forEach((n) => !LIB.includes(n) && math1.add(n)); });
  const code = `// Made from calculators/${p.name}.calc by scripts/build-calculators.mjs. Change that file, not this one.\n${same.length ? `import { like } from "../like.js";\n` : ""}${lib1.size ? `import { ${[...lib1].sort().join(", ")} } from "../lib.js";\n` : ""}${EXTRA.map(([f, all]) => { const used = all.filter((n) => new RegExp(String.raw`(?<![.\w])${n}\(`).test(defs.join())); return used.length ? `import { ${used.join(", ")} } from "../${f}";
` : ""; }).join("")}${math1.size ? `const { ${[...math1].sort().join(", ")} } = Math;\n` : ""}${same.length ? `const ALL = {\n${defs.join("\n")}\n};\n` : `export default {\n${defs.join("\n")}\n};\n`}`;
  const tail = () => (same.length ? `${same.map((c) => `like(ALL, ${JSON.stringify(c.id)}, ${JSON.stringify(c.like)}, ${JSON.stringify({ set: Object.keys(c.set).length ? c.set : undefined, units: Object.keys(c.units).length ? c.units : undefined, order: c.order || undefined, solve: c.solve?.length ? c.solve : undefined })});`).join("\n")}\nexport default ALL;\n` : "");
  const file = path.join(DATA, `${p.name}.js`), draft = path.join(DATA, `draft-${p.name}.js`);
  const every = [...good, ...same], key = hash(shared + code + tail() + JSON.stringify(every)), kept = before[p.name]?.key === key && before[p.name], had = problems.length;
  if (kept) every.forEach((c) => { [c.solve, seo[c.id]] = kept.made[c.id]; if (c.test) cases[c.id] = [c.file, c.test]; });
  else {
    fs.writeFileSync(draft, code + tail());
  let made; try { made = (await load(draft)).default; } catch (e) { bad(p.name, `the code does not load: ${e.message}`); continue; } finally { fs.unlinkSync(draft); }
  for (const c of every) {
    const def = made[c.id], values = engine.startValues(def), blank = Object.values(c.set || {}).includes(""), units = c.units || {}; let res;
    // A page that starts empty is checked with the example of the calculator it shares.
    if (blank) for (const i of made[c.like].in) if (values[i.k] === "") values[i.k] = String(i.d);
    const args = Object.fromEntries(def.in.map((i) => [i.k, engine.readInput(i, values[i.k], units[i.k])]));
    try { res = engine.run(def, args); } catch (e) { bad(c.where, `${c.id} fails on its example: ${e.message}`); continue; }
    if (!res.length || res.some((o) => (typeof o.v === "number" && !Number.isFinite(o.v)) || /NaN|undefined|Infinity|Invalid Date/.test(typeof o.v === "string" ? o.v : o.v && typeof o.v === "object" ? JSON.stringify(o.v) : ""))) bad(c.where, `${c.id} example gives ${JSON.stringify(res.map((o) => [o.k, String(o.v)]))}`);
    const first = res[0]?.v;
    if (c.test) { const want = Number(c.test), ok = Number.isFinite(want) && typeof first === "number" ? Math.abs(first - want) <= Math.max(Math.abs(want) * 0.006, 1e-12) : String(first) === c.test; if (!ok) bad(c.where, `${c.id} gives ${first}, expected ${c.test}`); cases[c.id] = [c.file, c.test]; }
    // The formula can be run backwards for an input when solving finds the example value again.
    const solve = c.in.every((i) => i.t === "num" || i.t === "pick") && typeof first === "number" && Number.isFinite(first) ? c.in.filter((i) => { if (i.t !== "num" || i.opt) return false; try { const x = engine.solveFor(def, args, i.k, first), r = Number.isFinite(x) && Number(def.calc({ ...args, [i.k]: x })[0]); return Number.isFinite(x) && Math.abs(x - args[i.k]) <= 1e-5 * Math.max(Math.abs(args[i.k]), 1e-12) && Math.abs(r - first) <= 1e-6 * Math.max(1e-12, Math.abs(first)); } catch { return false; } }).map((i) => i.k) : [];
    c.solve = solve;
    const withUnit = (n, u) => `${engine.show(n)}${u && u !== "$" ? `${/^[%°]/.test(u) ? "" : " "}${u}` : ""}`;
    const say = (i) => { const v = values[i.k]; return `${i.l.replace(/^[A-Z](?=[a-z])(?!bA1c)/, (x) => x.toLowerCase())} ${i.t === "num" ? withUnit(Number(v), units[i.k] || i.u) : v}`; };
    const short = (o) => typeof o.v === "number" || (typeof o.v !== "object" && String(o.v).length < 60); // a table has no short form
    const today = c.in.some((i) => i.d === "today");
    seo[c.id] = { f: pretty(c), w: [...c.out.filter((o) => typeof res.find((r) => r.k === o.k)?.v === "number").slice(0, 3), ...c.in].map((o) => [o.k, o.l, o.u || ""]), in: c.in.map((i) => i.l), out: res.filter((o) => o.k !== "table").map((o) => o.l), ...(solve.length ? { s: solve.map((k) => c.in.find((i) => i.k === k).l) } : {}), ...(c.note ? { n: c.note } : {}), ...(c.in.length && c.in.length < 7 && c.in.every((i) => i.t !== "long") && res[0] && short(res[0]) && !today && !blank ? { x: [c.in.filter((i) => i.t !== "num" || i.d !== "").map(say).join(", "), res.filter(short).slice(0, 2).map((o) => `${o.l.replace(/^[A-Z](?=[a-z])(?!bA1c)/, (x) => x.toLowerCase())} ${typeof o.v === "number" ? withUnit(convert(o.v, o.u, units[o.k] || o.u), units[o.k] || o.u) : o.v}`).join(" and ")] } : {}) };
  }
  }
  if (problems.length === had) after[p.name] = kept || { key, made: Object.fromEntries(every.map((c) => [c.id, [c.solve, seo[c.id]]])) };
  if (!kept) keep();
  for (const c of every) {
    if (!seo[c.id]) continue;
    tools.push([c.id, c.cat, c.sub, c.name, c.about, c.icon, c.tone, c.file, c.alias.join(" ").replace(/-/g, " "), ...(c.like ? [c.like] : [])]);
    c.alias.forEach((a) => addAlias(a, c.id, c.where, c.soft));
  }
  // Which inputs can be solved for is only known after the first run, so it is added to the file then.
  let final = code;
  good.forEach((c) => { if (c.solve?.length) final = final.replace(`  ${JSON.stringify(c.id)}: {\n    in:`, () => `  ${JSON.stringify(c.id)}: {\n    solve: ${JSON.stringify(c.solve)},\n    in:`); });
  save(file, final + tail());
  p.extra.forEach(([id, a, where]) => { if (!ids.has(id)) bad(where, `no tool called ${id}`); a.forEach((x) => addAlias(x, id, where)); });
}
// Second names of the older tools open that tool, some with a starting value.
for (const t of twins) {
  if (parsed.some((p) => p.all.some((c) => c.id === t.base))) continue;
  const b = main.QUBIT_TOOLS.find((x) => x.id === t.base); if (!b) { bad(t.where, `no tool called ${t.base}`); continue; }
  if (ids.get(t.id) !== t.where) continue;
  tools.push([t.id, b.cat, b.sub || "", t.name, t.about, b.icon, b.tone, "", t.at.replace(/-/g, " "), t.base, ...(t.set.start ? [t.set.start] : [])]);
  if (t.at !== t.id) addAlias(t.at, t.id, t.where);
}
const write = (f, s) => save(path.join(ROOT, f), s);
const MADE = "// Made by scripts/build-calculators.mjs from calculators/*.calc. Do not edit by hand.\n";
write("src/lib/qubit-tools-calc.js", `${MADE}const ROWS = [\n${tools.map((t) => JSON.stringify(t)).join(",\n")}\n];\nexport const CALC_TOOLS = ROWS.map(([id, cat, sub, name, about, icon, tone, file, keywords, like, start]) => ({ id, cat, sub, name, about, icon, tone, file, keywords, like, start }));\n`);
write("src/lib/qubit-tools-count.js", `${MADE}export const CALC_TOTAL = ${tools.length};\n// How many there are of each kind.\nexport const CALC_COUNTS = ${JSON.stringify(tools.reduce((m, t) => ({ ...m, [t[1]]: (m[t[1]] || 0) + 1 }), {}))};\n`);
write("src/lib/qubit-tools-alias.js", `${MADE}// Other addresses people may use for a tool, and the tool each one leads to.\nexport const ALIASES = ${JSON.stringify(alias, null, 0).replace(/","/g, '",\n"')};\n`);
write("src/lib/qubit-tools-ids.js", `${MADE}// The addresses alone, for the middleware, which has no use for the names and descriptions.\nexport const CALC_IDS = ${JSON.stringify(tools.map((t) => t[0]).join(" "))}.split(" ");\n`);
// One file for each .calc file, so a page loads only the one it needs.
const textDir = path.join(ROOT, "src/lib/qubit-seo/calc-data"), texts = {};
fs.mkdirSync(textDir, { recursive: true });
for (const t of tools) if (t[7] && seo[t[0]]) (texts[t[7]] ||= []).push(`${JSON.stringify(t[0])}: ${JSON.stringify(seo[t[0]])}`);
for (const [f, rows] of Object.entries(texts)) write(`src/lib/qubit-seo/calc-data/${f}.js`, `${MADE}// f formulas, w what each letter means, in/out labels, s what can be solved for, n note, x worked example.\nexport default {\n${rows.join(",\n")}\n};\n`);
for (const f of fs.readdirSync(textDir)) if (f !== "index.js" && !texts[f.replace(/\.js$/, "")]) fs.unlinkSync(path.join(textDir, f));
write("src/lib/qubit-seo/calc-data/index.js", `${MADE}export const CALC_TEXT = {\n${Object.keys(texts).sort().map((f) => `  ${JSON.stringify(f)}: () => import("./${f}.js"),`).join("\n")}\n};\n`);
write("src/components_qubittools/calc/files.js", `${MADE}export const FILES = {\n${files.map((f) => `  ${JSON.stringify(f.replace(/\.calc$/, ""))}: () => import("./data/${f.replace(/\.calc$/, ".js")}"),`).join("\n")}\n};\n`);
write("tests/calc-cases.json", `${JSON.stringify(cases, null, 0).replace(/\],/g, "],\n")}\n`);
console.log(`${tools.length} calculators, ${Object.keys(alias).length} other addresses, ${Object.keys(cases).length} with a known answer, ${tools.filter((t) => seo[t[0]]?.s).length} solve backwards`);
if (process.argv.includes("--units")) console.log("units with no switch:", [...FREE_UNITS].join(" | "));
if (problems.length) { console.log(`${problems.length} problems:\n${problems.slice(0, 80).map((x) => x.slice(0, 260)).join("\n")}`); process.exitCode = 1; }
