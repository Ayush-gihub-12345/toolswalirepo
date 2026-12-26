// Shows how a calculator got its answer: reads its formula, puts the numbers in, and works it through a round at a time.
// Formulas are the text of calculators/*.calc (^ is a power). One that cannot be read this way, such as a loop, gives no
// working. The result of the working is checked against the calculator's own answer, so the two never disagree.
import * as lib from "./lib.js";
import { show } from "./engine.js";

/* ---------- read a formula ---------- */
const CHECKS = new Set(["need", "enough", "pairs", "int"]);
class Unread extends Error {}
const no = () => { throw new Unread(); };
const TOKEN = /\s*(?:(\d+\.?\d*(?:e[+-]?\d+)?|\.\d+)|("(?:[^"]*)")|([A-Za-z_]\w*)|(===|!==|==|!=|<=|>=|&&|\|\||\?\?|\*\*|=>|\.\.\.|[-+*/%^<>?:(),![\].]))/iy;
/** `${a} ft ${b} in` -> [tree, " ft ", tree, " in"] and where it ends. */
function template(s, at) {
  const parts = []; let text = "";
  for (let i = at + 1; i < s.length; i++) {
    if (s[i] === "`") { if (text) parts.push(text); return [parts, i + 1]; }
    if (s.startsWith("${", i)) { let depth = 1, j = i + 2; for (; j < s.length && depth; j++) { if (s[j] === "`") no(); if (s[j] === "{") depth++; if (s[j] === "}") depth--; } if (text) parts.push(text); text = ""; parts.push(parse(s.slice(i + 2, j - 1))); i = j - 1; } else text += s[i];
  }
  return no();
}
function tokens(s) {
  const out = []; let at = 0; s = s.replace(/\bMath\./g, "");
  while (at < s.trimEnd().length) {
    const open = s.slice(at).match(/^\s*`/); if (open) { const [parts, end] = template(s, at + open[0].length - 1); out.push({ t: "tpl", v: parts }); at = end; continue; }
    TOKEN.lastIndex = at; const m = TOKEN.exec(s); if (!m) no();
    at = TOKEN.lastIndex;
    out.push(m[1] ? { t: "num", v: Number(m[1]) } : m[2] ? { t: "str", v: m[2].slice(1, -1) } : m[3] ? { t: "id", v: m[3] } : { t: "op", v: m[4] });
  }
  return out;
}
const ORDER = [["??"], ["||"], ["&&"], ["===", "!==", "==", "!="], ["<", "<=", ">", ">="], ["+", "-"], ["*", "/", "%"]];
/** Text of a formula -> tree: {num}|{str}|{id}|{neg}|{not}|{op,a,b}|{call,args}|{list}|{if,then,else}. Throws when it is not plain sums. */
export function parse(text) {
  const ts = tokens(text); let i = 0;
  const is = (v) => ts[i]?.t === "op" && ts[i].v === v, take = (v) => (is(v) ? (i++, true) : no());
  const args = (end) => { const l = []; while (!is(end)) { if (is("...")) { i++; l.push({ spread: choice() }); } else l.push(choice()); if (!is(end)) take(","); } i++; return l; };
  // The only functions written inside a formula that are read: list.map(x => …) and list.map((x, i) => …).
  const arrow = () => { const p = []; if (is("(")) { i++; while (!is(")")) { if (ts[i]?.t !== "id") no(); p.push(ts[i++].v); if (is(",")) i++; } i++; } else if (ts[i]?.t === "id") p.push(ts[i++].v); else no(); take("=>"); if (is("(") && ts[i + 1]?.v === "{") no(); return { p, body: choice() }; };
  const atom = () => {
    let e = first();
    for (;;) {
      if (is("[")) { i++; const at = choice(); take("]"); e = { of: e, at }; continue; }
      if (!is(".")) return e;
      i++; const n = ts[i++]; if (n?.t !== "id") no();
      if (n.v === "map") { take("("); e = { src: e, ...arrow() }; take(")"); } else if (n.v === "length") e = { call: "count", args: [e] }; else if (is("(")) no(); else e = { of: e, at: { str: n.v } };
    }
  };
  const first = () => {
    const t = ts[i++]; if (!t) no();
    if (t.t === "tpl") return { parts: t.v };
    if (t.t === "num") return { num: t.v };
    if (t.t === "str") return { str: t.v };
    if (t.t === "id") { if (is("(")) { i++; return { call: t.v, args: args(")") }; } if (is("=>")) no(); return { id: t.v }; }
    // (need(…), answer): the checks that come first are left out.
    if (t.v === "(") { let e = choice(); while (is(",")) { if (!CHECKS.has(e.call)) no(); i++; e = choice(); } take(")"); if (is("=>") || is("(")) no(); return e; }
    if (t.v === "[") return { list: args("]") };
    return no();
  };
  const power = () => { const a = atom(); if (is("^") || is("**")) { i++; return { op: "^", a, b: sign() }; } return a; };
  const sign = () => { if (is("-")) { i++; return { neg: sign() }; } if (is("+")) { i++; return sign(); } if (is("!")) { i++; return { not: sign() }; } return power(); };
  const level = (n) => { if (n === ORDER.length) return sign(); let a = level(n + 1); while (ts[i]?.t === "op" && ORDER[n].includes(ts[i].v)) { const op = ts[i++].v; a = { op, a, b: level(n + 1) }; } return a; };
  const choice = () => { const a = level(0); if (!is("?")) return a; i++; const then = choice(); take(":"); return { if: a, then, else: choice() }; };
  const e = choice(); if (i < ts.length) no();
  return e;
}

/* ---------- work it out ---------- */
const CONST = { PI: Math.PI, E: Math.E, Infinity, NaN, true: true, false: false };
const OPS = { "+": (a, b) => a + b, "-": (a, b) => a - b, "*": (a, b) => a * b, "/": (a, b) => a / b, "%": (a, b) => a % b, "^": (a, b) => a ** b, "<": (a, b) => a < b, "<=": (a, b) => a <= b, ">": (a, b) => a > b, ">=": (a, b) => a >= b, "==": (a, b) => a == b, "===": (a, b) => a === b, "!=": (a, b) => a != b, "!==": (a, b) => a !== b }; // eslint-disable-line eqeqeq
const toDeg = (x) => (x * 180) / Math.PI;
const LOCAL = { gcfAll: (a) => a.reduce((x, y) => lib.gcd(x, y)), lcmAll: (a) => a.reduce((x, y) => lib.lcm(x, y)), nums: (t) => String(t).split(/[\s,;]+/).filter(Boolean).map(Number).filter(Number.isFinite), count: (a) => a.length, atand: (x) => toDeg(Math.atan(x)), asind: (x) => toDeg(Math.asin(x)), acosd: (x) => toDeg(Math.acos(x)), atan2d: (y, x) => toDeg(Math.atan2(y, x)) };
// Constants of nature, by the name they have in lib.js.
const NATURE = { NA: "Avogadro’s number", Rgas: "gas constant", g0: "gravity", cLight: "speed of light", Grav: "gravitational constant", mu0: "magnetic constant", eps0: "electric constant", kB: "Boltzmann’s constant", hPlanck: "Planck’s constant", me: "mass of an electron", mp: "mass of a proton", qe: "charge of an electron", sigmaSB: "Stefan–Boltzmann constant", Fara: "Faraday constant", Mearth: "mass of the Earth", Msun: "mass of the Sun" };
const fnOf = (n) => (n in LOCAL ? LOCAL[n] : n in CONST ? no() : typeof lib[n] === "function" ? lib[n] : typeof Math[n] === "function" ? Math[n] : no());
function value(e, vars) {
  if ("num" in e) return e.num; if ("str" in e) return e.str; if ("val" in e) return e.val;
  if (e.id) return e.id in vars ? vars[e.id] : e.id in CONST ? CONST[e.id] : e.id in NATURE ? lib[e.id] : no();
  if (e.parts) return e.parts.map((p) => (typeof p === "string" ? p : value(p, vars))).join("");
  if (e.src) { const [x, n] = e.p; return value(e.src, vars).map((v, i) => value(e.body, { ...vars, [x]: v, ...(n ? { [n]: i } : {}) })); }
  if (e.of) { const v = value(e.of, vars)?.[value(e.at, vars)]; return typeof v === "function" ? no() : v; }
  if (e.neg) return -value(e.neg, vars); if (e.not) return !value(e.not, vars); if (e.list) return e.list.map((x) => value(x, vars));
  if (e.if) return value(e.if, vars) ? value(e.then, vars) : value(e.else, vars);
  if (e.op === "&&") return value(e.a, vars) && value(e.b, vars); if (e.op === "||") return value(e.a, vars) || value(e.b, vars); if (e.op === "??") return value(e.a, vars) ?? value(e.b, vars);
  if (e.op) return OPS[e.op](value(e.a, vars), value(e.b, vars));
  return fnOf(e.call)(...e.args.flatMap((x) => (x.spread ? value(x.spread, vars) : [value(x, vars)])));
}
const PARTS = ["neg", "not", "a", "b", "if", "then", "else", "of", "at", "spread"];
const idsIn = (e, set = new Set()) => { if (e.id) set.add(e.id); if (e.src) { idsIn(e.src, set); idsIn(e.body).forEach((n) => e.p.includes(n) || set.add(n)); } for (const p of e.parts || []) if (typeof p !== "string") idsIn(p, set); for (const k of PARTS) if (e[k]) idsIn(e[k], set); for (const x of [...(e.args || []), ...(e.list || [])]) idsIn(x, set); return set; };

/* ---------- write it ---------- */
const p = (s) => (/^[\p{L}\d.,π]+$/u.test(s) ? s : `(${s})`);
const of = (words) => (a) => `${words} ${p(a)}`, itself = (a) => a;
const FN = {
  nums: itself, gcfAll: of("greatest common factor of"), lcmAll: of("least common multiple of"),
  sqrt: (a) => `√${p(a)}`, cbrt: (a) => `∛${p(a)}`, abs: (a) => `|${a}|`, exp: (a) => `e^{${a}}`, log: (a) => `ln(${a})`, log10: (a) => `log₁₀(${a})`, log2: (a) => `log₂(${a})`,
  sind: (a) => `sin(${a}°)`, cosd: (a) => `cos(${a}°)`, tand: (a) => `tan(${a}°)`, sin: (a) => `sin(${a})`, cos: (a) => `cos(${a})`, tan: (a) => `tan(${a})`, atand: of("angle whose tan is"), asind: of("angle whose sin is"), acosd: of("angle whose cos is"), atan2d: (y, x) => `angle whose tan is ${p(y)} ÷ ${p(x)}`,
  rad: (a) => `(${a} in radians)`, deg: (a) => `(${a} in degrees)`, atan: (a) => `atan(${a})`, asin: (a) => `asin(${a})`, acos: (a) => `acos(${a})`, sinh: (a) => `sinh(${a})`, cosh: (a) => `cosh(${a})`, tanh: (a) => `tanh(${a})`,
  ceil: of("round up"), floor: of("round down"), trunc: of("whole part of"), round: (a, n) => `round ${p(a)}${n && n !== "0" ? ` to ${n} ${n === "1" ? "decimal" : "decimals"}` : ""}`, min: (...a) => `smallest of (${a.join(", ")})`, max: (...a) => `largest of (${a.join(", ")})`, clamp: (x, a, b) => `(${x}, kept between ${a} and ${b})`,
  sum: of("sum of"), mean: of("average of"), median: of("middle value of"), sd: of("standard deviation of"), psd: of("standard deviation of"), variance: of("variance of"), count: of("how many in"), sorted: of("in order,"), pow: (a, b) => `${p(a)}^{${b}}`, hypot: (...a) => `√(${a.map((x) => `${p(x)}²`).join(" + ")})`,
  gcd: (a, b) => `greatest common factor of (${a}, ${b})`, lcm: (a, b) => `least common multiple of (${a}, ${b})`, mod: (a, b) => `remainder of ${p(a)} ÷ ${p(b)}`, fact: (a) => `${p(a)}!`, comb: (n, k) => `ways to choose ${p(k)} from ${p(n)}`, perm: (n, k) => `ways to arrange ${p(k)} out of ${p(n)}`, gamma: (a) => `Γ(${a})`,
  ncdf: of("share of the normal curve below"), ninv: of("z-score with this share below it:"), lerp: of("table value for"), int: itself, unfrac: itself, day: itself, secs: itself, mins: itself, num: itself, frac: itself, longDate: itself, clock: itself, hm: itself, hms: itself, dateOf: itself,
};
// Functions that only change how an answer is written, and those that turn typed text into a number.
const FORMAT = new Set(["longDate", "clock", "hm", "hms", "num", "frac"]), READS = new Set(["day", "mins", "secs", "unfrac"]);
const shortDate = (n) => new Date(n * 864e5).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const SIGN = { "*": "×", "/": "÷", "-": "−", "%": "mod", "<=": "≤", ">=": "≥", "==": "=", "===": "=", "!=": "≠", "!==": "≠", "&&": "and", "||": "or" };
const RANK = { "||": 1, "&&": 2, "==": 3, "===": 3, "!=": 3, "!==": 3, "<": 4, "<=": 4, ">": 4, ">=": 4, "+": 5, "-": 5, "*": 6, "/": 6, "%": 6, "^": 8 };
const rank = (e) => (e.op ? RANK[e.op] || 0 : e.neg ? 7 : e.if ? 0 : "val" in e && typeof e.val === "number" && e.val < 0 ? 7 : 9);
const plain = (v) => (typeof v === "number" && !Number.isNaN(v) ? show(v).replace("-", "−") : v === true ? "yes" : v === false ? "no" : Array.isArray(v) ? (v.length > 12 ? `${v.slice(0, 12).map(plain).join(", ")}, …` : v.map(plain).join(", ")) : v && typeof v === "object" ? no() : v === undefined || Number.isNaN(v) ? no() : `“${v}”`);
/** Tree -> text. ^{…} marks a raised part. */
function write(e, name) {
  const w = (x) => write(x, name), wrap = (x, least) => (rank(x) < least ? `(${w(x)})` : w(x));
  if ("num" in e) return plain(e.num); if ("str" in e) return `“${e.str}”`; if ("val" in e) return e.name || plain(e.val);
  if (e.id) return e.id === "PI" ? "π" : e.id === "E" ? "e" : name(e.id);
  if (e.parts) return e.parts.map((x) => (typeof x === "string" ? x : w(x))).join("");
  if (e.spread) return w(e.spread);
  if (e.src) return write(e.body, (k) => (k === e.p[0] ? `each of ${w(e.src)}` : k === e.p[1] ? "\u0001" : name(k)));
  if (e.of) { const at = w(e.at); return at === "\u0001" ? `matching ${w(e.of)}` : "num" in e.at ? `${w(e.of)} (figure ${e.at.num + 1})` : no(); }
  if (e.neg) return `−${wrap(e.neg, 8)}`; if (e.not) return `not ${wrap(e.not, 9)}`; if (e.list) return e.list.map(w).join(", ");
  if (e.op === "^") return `${/ /.test(w(e.a)) && rank(e.a) === 9 && !e.a.call ? `(${w(e.a)})` : wrap(e.a, 9)}^{${w(e.b)}}`;
  if (e.op) { const r = RANK[e.op] || no(); return `${wrap(e.a, r)} ${SIGN[e.op] || e.op} ${wrap(e.b, r + ("*+".includes(e.op) && !("val" in e.b && rank(e.b) === 7) ? 0 : 1) + (e.op === "*" && e.b.op === "/" ? 1 : 0) + (rank(e.b) === 7 && r > 4 ? 3 : 0))}`; }
  if ((e.call === "sum" || e.call === "mean") && (e.args[0].list || Array.isArray(e.args[0].val))) {
    const l = e.args[0].list || e.args[0].val.map((v) => ({ val: v })); if (!l.length) no();
    const t = (l.length > 12 ? l.slice(0, 12) : l).map((x) => wrap(x, 5)).join(" + ") + (l.length > 12 ? " + …" : "");
    return e.call === "mean" ? `(${t}) ÷ ${l.length}` : `(${t})`;
  }
  if (e.call === "lerp") return FN.lerp(w(e.args[0]));
  if (e.call && FN[e.call]) return FN[e.call](...e.args.map(w));
  return no();
}

/* ---------- a round at a time ---------- */
const leaf = (e) => "num" in e || "val" in e || "str" in e || (e.spread && leaf(e.spread)) || (e.neg && leaf(e.neg)) || (e.list && e.list.every(leaf)) || (e.id && e.id in CONST);
const val = (e) => ({ val: value(e, {}) });
const FAMILY = { "*": "*/", "/": "*/", "+": "+-", "-": "+-" };
function chain(e, fam) { return e.op && fam.includes(e.op) ? chain(e.a, fam) && leaf(e.b) : leaf(e); }
function round(e) {
  if (leaf(e)) return e.neg ? val(e) : e;
  if (e.parts) return { parts: e.parts.map((x) => (typeof x === "string" ? x : FORMAT.has(x.call) && x.args.every(leaf) ? value(x, {}) : FORMAT.has(x.call) ? { ...x, args: x.args.map(round) } : round(x))) };
  if (e.spread) return { spread: round(e.spread) };
  if (e.neg) return { neg: round(e.neg) }; if (e.not) return leaf(e.not) ? val(e) : { not: round(e.not) }; if (e.list) return { list: e.list.map(round) };
  if (e.op) {
    if (FAMILY[e.op] ? chain(e, FAMILY[e.op]) : leaf(e.a) && leaf(e.b)) return val(e);
    if (FAMILY[e.op] && e.a.op && FAMILY[e.op].includes(e.a.op) && !leaf(e.a) && !chain(e.a, FAMILY[e.op])) return { ...e, a: round(e.a), b: leaf(e.b) ? e.b : round(e.b) };
    // 2 × 3 + (4 − 1): both sides move on together; a run of × or + that is not ready yet stays as it is written.
    return { ...e, a: leaf(e.a) || (FAMILY[e.op] && e.a.op && FAMILY[e.op].includes(e.a.op) && !leaf(e.b)) ? e.a : round(e.a), b: leaf(e.b) ? e.b : round(e.b) };
  }
  if (e.args.every(leaf)) return val(e);
  return { ...e, args: e.args.map(round) };
}

const FLIP = { "<": ">=", ">=": "<", ">": "<=", "<=": ">", "==": "!=", "===": "!==", "!=": "==", "!==": "===" };
const same = (a, b) => a === b || (typeof a === "number" && typeof b === "number" && (Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b)) || (Number.isNaN(a) && Number.isNaN(b))));
const put = (e, vars, pick) => {
  if (e.id && e.id in vars) return { val: vars[e.id], ...(pick(e.id) ? { name: pick(e.id) } : {}) };
  if (e.id && e.id in NATURE) return { val: lib[e.id] };
  if (READS.has(e.call)) { const t = value(e.args[0], vars), v = value(e, vars); return typeof t === "string" ? { val: v, name: e.call === "day" ? shortDate(v) : t } : { val: v }; }
  if (e.of || e.call === "nums") return { val: value(e, vars) };
  if (e.src) { const l = value(e.src, vars); if (l.length > 8) return { val: value(e, vars) }; return { list: l.map((v, i) => put(e.body, { ...vars, [e.p[0]]: v, ...(e.p[1] ? { [e.p[1]]: i } : {}) }, pick)) }; }
  const o = { ...e }; for (const k of PARTS) if (o[k]) o[k] = put(o[k], vars, pick);
  if (o.parts) o.parts = o.parts.map((x) => (typeof x === "string" ? x : put(x, vars, pick)));
  if (o.args) o.args = o.args.map((x) => put(x, vars, pick)); if (o.list) o.list = o.list.map((x) => put(x, vars, pick)); return o;
};

/** Follows the choices a formula makes for these values, and says why. */
function decide(e, vars, name, why) {
  if (e.if) {
    const yes = !!value(e.if, vars); let c = e.if;
    if (c.op && c.a.id !== "on") try { if (!yes && c.op && FLIP[c.op]) c = { ...c, op: FLIP[c.op] }; else if (!yes) c = { not: c }; const words = write(c, name), nums = write(put(c, vars, () => ""), name); why.push(words === nums ? words : `${words} (${nums})`); } catch (x) { if (!(x instanceof Unread)) throw x; }
    return decide(yes ? e.then : e.else, vars, name, why);
  }
  if (e.op === "&&" && e.a.call === "need") return decide(e.b, vars, name, why);
  if (e.call === "need") return e;
  if (e.call === "deg" && LOCAL[`${e.args[0].call}d`]) return decide({ ...e.args[0], call: `${e.args[0].call}d` }, vars, name, why);
  // A loan payment is shown as the formula it is.
  if (e.call === "pmt") { const [P, r, n] = e.args, one = { num: 1 }; return decide(value(r, vars) === 0 ? { op: "/", a: P, b: n } : { op: "/", a: { op: "*", a: P, b: r }, b: { op: "-", a: one, b: { op: "^", a: { op: "+", a: one, b: r }, b: { neg: n } } } }, vars, name, why); }
  if (e.parts) return { parts: e.parts.map((x) => (typeof x === "string" ? x : decide(x, vars, name, why))) };
  const o = { ...e }; for (const k of ["neg", "a", "b"]) if (o[k]) o[k] = decide(o[k], vars, name, why);
  if (o.args && o.call !== "band") o.args = o.args.map((x) => decide(x, vars, name, why)); return o;
}

const bare = (l) => l.replace(/\s*\([^)]*\)\s*$/, "").replace(/, about$/, "");
const lower = (l) => bare(l).replace(/^[A-Z](?=[a-z])/, (x) => x.toLowerCase());

/** One line of a formula worked through: { words, why, lines } or null. */
function through(text, want, vars, nameOf, pickName) {
  try {
    const why = []; let tree = decide(parse(text), vars, nameOf, why);
    if (tree.call === "band") {
      const x = value(tree.args[0], vars), rows = tree.args.slice(1).map((r) => value(r, vars)), n = rows.findIndex((r) => r.length === 1 || x < r[0]), row = rows[n]; if (!row || !same(row.at(-1), want)) return null;
      const from = n > 0 ? `${plain(rows[n - 1][0])} or more` : "", to = row.length > 1 ? `less than ${plain(row[0])}` : "";
      return { words: `${write(tree.args[0], nameOf)}, read from the bands`, why, plain: true, lines: [`${plain(x)} is ${[from, to].filter(Boolean).join(" and ")}`] };
    }
    if (!same(value(tree, vars), want)) return null;
    if ("str" in tree) return why.length ? { words: "", why, lines: [] } : null;
    while (FORMAT.has(tree.call)) tree = tree.args[0];
    const words = write(tree, nameOf), lines = []; if (words.length > 260 || words.includes("\u0001")) return null; let e = put(tree, vars, pickName);
    const done = (x) => leaf(x) || (x.parts && x.parts.every((y) => typeof y === "string" || leaf(y)));
    for (let i = 0; i < 12; i++) { const s = write(e, nameOf); if (s !== lines.at(-1) && s !== words) lines.push(s); if (done(e)) break; e = round(e); }
    if (!done(e)) return null;
    return { words, why, lines };
  } catch (x) { if (x instanceof Unread || x instanceof TypeError || x instanceof RangeError) return null; throw x; }
}

/**
 * The working for one answer. def.how: [[name, formula]…]; args: what went in; seen: every value the calculator named on the
 * way; key: the answer's letter. Gives { used: [input letters], steps: [{ k, label, words, why, lines, value }] }; the last
 * step is the answer itself. A part with no working of its own has only its value. null when nothing can be shown.
 */
export function working(def, args, seen, key) {
  const how = new Map((def.how || []).map(([k, x]) => [k, x])), inputs = new Map(def.in.map((i) => [i.k, i])), outs = new Map(def.out.map((o) => [o.k, o]));
  if (!how.has(key)) return null;
  const clash = inputs.has(key), all = { ...seen, ...args }; // an answer with an input's letter is never used by other lines
  const words = (x) => { try { return idsIn(parse(x)); } catch { return new Set((x.replace(/"[^"]*"/g, "").match(/(?<![.\w])[A-Za-z_]\w*/g) || [])); } };
  const order = [], used = new Set(), begun = new Set();
  const visit = (k) => { if (begun.has(k)) return; begun.add(k); for (const n of words(how.get(k))) { if (n === k && !clash) continue; if (inputs.has(n)) used.add(n); else if (how.has(n) && n !== k && !order.includes(n)) visit(n); } if (!order.includes(k)) order.push(k); };
  visit(key);
  const label = (k) => (inputs.has(k) ? lower(inputs.get(k).l) : outs.has(k) ? lower(outs.get(k).l) : k.replace(/([a-z])([A-Z])/g, "$1 $2"));
  const pickName = () => ""; let letters = false; // true when a formula is too long for whole names
  const steps = order.map((k) => {
    const want = seen[clash && k === key ? `_${k}` : k];
    // Time zones: the time there is your time and the hours between the two places.
    if (how.get(k) === "clock(z.m)" && seen.z && args.t) { const n = seen.z.ahead; return { k, label: outs.get(k).l, known: true, value: want, why: [], plain: true, words: "your time + the hours between the two places", lines: [`${args.t} ${n < 0 ? "−" : "+"} ${lib.hm(Math.abs(n))}`] }; }
    let t = through(how.get(k), want, all, label, pickName);
    if (!t || t.words.length > 150) { const s = through(how.get(k), want, all, (n) => n, pickName); if (s) { t = s; if (s.words.length > 1) letters = true; } } if (t?.words && !t.words.includes(" ") && t.words === t.lines[0]) t.lines = [];
    return { k, label: outs.has(k) ? outs.get(k).l : label(k), known: outs.has(k), value: want, ...(t || { words: "", why: [], lines: [] }) };
  }).filter((s) => s.k === key || typeof s.value === "number" || typeof s.value === "string");
  // Letters are explained when a formula is too long for whole names.
  const last = steps.at(-1);
  if (last.value === undefined || typeof last.value === "object") return null;
  // An answer that cannot be worked through line by line shows the formula written for it.
  if (!last.words && !last.why.length && def.f) last.words = [].concat(def.f).join("; ");
  const clear = steps.filter((x) => x === last || x.words || x.why.length || x.lines.length);
  if (clear.length === 1 && !last.words && !last.why.length) return null;
  return { used: def.in.filter((i) => used.has(i.k)).map((i) => i.k), steps: clear, letters };
}

/** The working of a calculator from older-steps.js. inputs: [{ k, l }]; values: what each field holds. Every step is shown, in
 *  order. null when a step cannot be worked out, or when the answer marked in the list is not among the results shown. */
export function olderWorking(list, inputs, values, results) {
  const vars = { ...values }, labels = new Map(inputs.map((i) => [i.k, lower(i.l)])), used = new Set(), steps = []; let letters = false;
  try {
    for (const s of list) {
      const tree = parse(s.x), v = value(tree, vars); if (typeof v !== "number" || !Number.isFinite(v)) return null;
      let t = through(s.x, v, vars, (n) => labels.get(n) || n, () => ""); if (!t) { t = through(s.x, v, vars, (n) => n, () => ""); letters = true; } if (!t) return null;
      if (s.main && results && !shownIn(v, results)) return null;
      idsIn(tree).forEach((n) => values[n] !== undefined && inputs.some((i) => i.k === n) && !steps.some((x) => x.k === n) && used.add(n));
      vars[s.k] = v; labels.set(s.k, lower(s.l)); steps.push({ k: s.k, label: s.l, known: true, value: v, main: s.main, ...t });
    }
  } catch (x) { if (x instanceof Unread || x instanceof TypeError || x instanceof Error) return null; throw x; }
  return { used: inputs.filter((i) => used.has(i.k)).map((i) => i.k), steps, letters };
}
/** Whether a number is one of those written in the results, as far as they are rounded. */
export function shownIn(v, results) {
  const nums = (String(results).replace(/(\d),(?=\d)/g, "$1").match(/-?\d+(?:\.\d+)?/g) || []);
  return nums.some((n) => { const d = (n.split(".")[1] || "").length; return [v, v * 100].some((x) => Math.abs(Math.abs(x) - Math.abs(Number(n))) <= 0.51 * 10 ** -d + Math.abs(x) * 1e-9); });
}
