// Steps for the text workflow builder: each takes text and gives text.
const L = (t) => t.split("\n"), J = (l) => l.join("\n");
const num = (v, d) => { const n = parseInt(v, 10); return Number.isFinite(n) ? n : d; };
export const STEPS = {
  trim: ["Trim spaces around each line", [], (t) => J(L(t).map((l) => l.trim()))],
  empty: ["Remove empty lines", [], (t) => J(L(t).filter((l) => l.trim()))],
  dupes: ["Remove repeated lines", [], (t) => J([...new Set(L(t))])],
  sort: ["Sort lines", [["order", ["A to Z", "Z to A", "By number", "Shortest first", "Shuffle"]]], (t, { order }) => { const l = L(t), n = (s) => parseFloat(/-?\d+(\.\d+)?/.exec(s)?.[0] ?? "Infinity"); if (order === "Shuffle") { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return J(l); } l.sort(order === "By number" ? (a, b) => n(a) - n(b) : order === "Shortest first" ? (a, b) => a.length - b.length : (a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" })); return J(order === "Z to A" ? l.reverse() : l); }],
  keep: ["Keep lines that hold", [["text", "@"]], (t, { text }) => (text ? J(L(t).filter((l) => l.toLowerCase().includes(text.toLowerCase()))) : t)],
  drop: ["Remove lines that hold", [["text", "#"]], (t, { text }) => (text ? J(L(t).filter((l) => !l.toLowerCase().includes(text.toLowerCase()))) : t)],
  replace: ["Find and replace", [["find", "-"], ["with", " "]], (t, v) => (v.find ? t.split(v.find).join(v.with) : t)],
  regex: ["Replace by pattern", [["pattern", "\\s+"], ["with", " "]], (t, v) => { if (!v.pattern) return t; let r; try { r = new RegExp(v.pattern, "gm"); } catch { throw new Error("The pattern is not a valid regular expression."); } return t.replace(r, v.with.replace(/\\n/g, "\n").replace(/\\t/g, "\t")); }],
  case: ["Change capitals", [["to", ["small letters", "CAPITALS", "First Letter Of Words", "First letter of a line"]]], (t, { to }) => (to === "CAPITALS" ? t.toUpperCase() : to === "First Letter Of Words" ? t.toLowerCase().replace(/(^|[\s(-])(\p{L})/gu, (_, a, b) => a + b.toUpperCase()) : to === "First letter of a line" ? J(L(t).map((l) => l.charAt(0).toUpperCase() + l.slice(1))) : t.toLowerCase())],
  wrap: ["Add around each line", [["before", "\""], ["after", "\","]], (t, v) => J(L(t).map((l) => v.before + l + v.after))],
  number: ["Number the lines", [["from", "1"], ["then", ". "]], (t, v) => { const a = num(v.from, 1); return J(L(t).map((l, i) => `${a + i}${v.then}${l}`)); }],
  column: ["Keep one column", [["column", "1"], ["split at", ","]], (t, v) => { const s = v["split at"].replace("\\t", "\t") || ",", c = num(v.column, 1); return J(L(t).map((l) => (l.split(s).at(c < 0 ? c : c - 1) ?? "").trim())); }],
  join: ["Join lines with", [["text", ", "]], (t, { text }) => L(t).join(text)],
  split: ["New line after", [["text", ","]], (t, { text }) => (text ? J(t.split(text).map((x) => x.trim())) : t)],
  emails: ["Pull out email addresses", [], (t) => J(t.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g) || [])],
  links: ["Pull out links", [], (t) => J((t.match(/https?:\/\/[^\s<>"')\]]+/g) || []).map((x) => x.replace(/[.,;:!?]+$/, "")))],
  numbers: ["Pull out numbers", [], (t) => J(t.match(/-?\d+(?:[.,]\d+)*/g) || [])],
  first: ["Keep the first lines", [["how many", "10"]], (t, v) => J(L(t).slice(0, Math.max(0, num(v["how many"], 10))))],
  count: ["Count equal lines", [], (t) => { const m = new Map(); L(t).forEach((l) => m.set(l, (m.get(l) || 0) + 1)); return J([...m].sort((a, b) => b[1] - a[1]).map(([l, n]) => `${n}\t${l}`)); }],
};
export const RECIPES = {
  "Clean a list": [["trim"], ["empty"], ["dupes"], ["sort"]], "Emails from any text": [["emails"], ["case"], ["dupes"], ["sort"]], "List to SQL or code": [["trim"], ["empty"], ["wrap"], ["join", { text: "\n" }]], "First column of a CSV": [["column"], ["empty"], ["dupes"]], "Most common lines": [["trim"], ["empty"], ["count"], ["first"]],
};
export const newStep = (id, set = {}) => ({ id, set: { ...Object.fromEntries(STEPS[id][1].map(([k, d]) => [k, Array.isArray(d) ? d[0] : d])), ...set } });
/** Runs the steps one after the other. Returns what came out of each, and where it stopped if one failed. */
export function runSteps(text, steps) { const out = []; let t = text; for (const s of steps) { try { t = STEPS[s.id][2](t, s.set); out.push({ text: t }); } catch (e) { out.push({ error: e.message }); return { out, text: t, failed: out.length - 1 }; } } return { out, text: t, failed: -1 }; }
