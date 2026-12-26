// Runs a calculator: turns what was typed into numbers, works out the answers, and solves the formula backwards.
import { convert } from "./units.js";

export const isBlank = (v) => String(v ?? "").trim() === "";
const list = (s) => String(s).split(/[\s,;]+/).filter(Boolean).map(Number).filter(Number.isFinite);

/** The typed text as the formula expects it. Numbers arrive in the unit the formula was written in. */
export function readInput(input, raw, unit) {
  if (input.t === "num") { const n = parseFloat(raw); return Number.isFinite(n) ? convert(n, unit || input.u, input.u) : input.opt ? 0 : NaN; }
  if (input.t === "pick") { const o = input.o.find((x) => x[0] === raw) || input.o[0]; return o[1]; }
  if (input.t === "list") return list(raw);
  return String(raw ?? "");
}
export const startValues = (def) => Object.fromEntries(def.in.map((i) => [i.k, i.t === "pick" ? i.o[0][0] : i.t === "date" && i.d === "today" ? new Date().toLocaleDateString("en-CA") : String(i.d ?? "")]));

/** Every answer, in the order they are shown: [{ k, l, u, v }]. An answer that does not apply is left out. */
export function run(def, args) {
  const out = def.calc(args);
  return def.out.map((o, i) => ({ ...o, v: out[i] })).filter((o) => o.v !== undefined && o.v !== null && o.v !== "");
}

/** The value of input `k` that makes the first answer equal `target`, or NaN when there is none. */
export function solveFor(def, args, k, target) {
  const at = (x) => { try { const v = def.calc({ ...args, [k]: x })[0]; return typeof v === "number" ? v - target : NaN; } catch { return NaN; } };
  const near = Math.max(1e-300, Math.abs(target)) * 1e-9;
  const start = Math.abs(Number(def.in.find((i) => i.k === k)?.d)) || 1;
  const points = [];
  for (let e = -12; e <= 12; e += 0.1) points.push(start * 10 ** e);
  const tryOn = (xs) => {
    let best = NaN;
    for (let i = 0; i < xs.length; i++) {
      const a = xs[i], fa = at(a);
      if (Number.isFinite(fa) && Math.abs(fa) <= near * 1e-3) return a;
      if (i === xs.length - 1) break;
      const b = xs[i + 1], fb = at(b);
      if (!Number.isFinite(fa) || !Number.isFinite(fb) || fa * fb > 0) continue;
      let lo = a, hi = b, flo = fa;
      for (let n = 0; n < 200; n++) { const mid = (lo + hi) / 2, f = at(mid); if (!Number.isFinite(f)) break; if (f * flo > 0) { lo = mid; flo = f; } else hi = mid; }
      const x = (lo + hi) / 2;
      if (Math.abs(at(x)) > Math.max(near * 1e3, Math.abs(target) * 1e-6)) continue; // a jump, not a crossing
      if (!Number.isFinite(best) || Math.abs(Math.log(x / start)) < Math.abs(Math.log(best / start))) best = x;
    }
    return best;
  };
  const up = tryOn(points);
  if (Number.isFinite(up)) return up;
  return tryOn([...points].reverse().map((x) => -x).concat(0));
}

/** A number for reading: whole numbers in full, others to about six figures, very large and small ones as powers of ten. */
export function show(n) {
  if (typeof n !== "number") return String(n);
  if (Number.isNaN(n)) return "";
  if (!Number.isFinite(n)) return n > 0 ? "∞" : "−∞";
  const a = Math.abs(n);
  if (a !== 0 && (a >= 1e15 || a < 1e-4)) { const [m, e] = n.toExponential(5).split("e"); return `${String(+m)} × 10^${+e}`.replace("-", "−"); }
  if (Math.abs(n - Math.round(n)) < 1e-9 * Math.max(1, a)) return (Math.round(n) || 0).toLocaleString("en-US");
  const digits = a >= 1e5 ? 2 : a >= 1000 ? 2 : a >= 100 ? 3 : a >= 1 ? 4 : Math.min(9, 5 - Math.floor(Math.log10(a)) - 1);
  return n.toLocaleString("en-US", { maximumFractionDigits: digits });
}
// Money that never follows the visitor's country, because the rules behind it belong to one country.
export const OWN_MONEY = { "US$": "US$", "£": "£", "₹": "₹", "₱": "₱", "Rs": "Rs " };
export const showMoney = (n, symbol) => `${n < 0 ? "−" : ""}${symbol}${Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: Math.abs(n) < 1 && n !== 0 ? 4 : 2 })}`;
