// Maths the calculators share. Formulas in calculators/*.calc can use every name exported here, and everything in Math.
export const fail = (message) => { throw new Error(message); };
export const need = (ok, message) => ok || fail(message);
export const sum = (a) => a.reduce((s, x) => s + x, 0);
export const mean = (a) => (a.length ? sum(a) / a.length : NaN);
export const sorted = (a) => [...a].sort((x, y) => x - y);
export const quantile = (a, q) => { const s = sorted(a), p = (s.length - 1) * q, i = Math.floor(p); return s.length ? s[i] + (p - i) * ((s[i + 1] ?? s[i]) - s[i]) : NaN; };
export const median = (a) => quantile(a, 0.5);
export const ss = (a) => { const m = mean(a); return sum(a.map((x) => (x - m) ** 2)); };
export const variance = (a) => ss(a) / (a.length - 1);
export const sd = (a) => Math.sqrt(variance(a));
export const psd = (a) => Math.sqrt(ss(a) / a.length);
export const cov = (x, y) => { const a = mean(x), b = mean(y); return sum(x.map((v, i) => (v - a) * (y[i] - b))) / (x.length - 1); };
export const corr = (x, y) => cov(x, y) / (sd(x) * sd(y));
export const ranks = (a) => { const s = sorted(a); return a.map((x) => (s.indexOf(x) + s.lastIndexOf(x)) / 2 + 1); };
export const modes = (a) => { const c = new Map(); a.forEach((x) => c.set(x, (c.get(x) || 0) + 1)); const m = Math.max(...c.values()); return m === 1 ? [] : [...c].filter((x) => x[1] === m).map((x) => x[0]); };
export const pairs = (x, y) => { need(x.length === y.length, "Both lists need the same number of values."); need(x.length > 1, "Enter at least two pairs of values."); return x.length; };
export const enough = (a, n = 2) => need(a.length >= n, `Enter at least ${n} numbers.`);

export const rad = (d) => (d * Math.PI) / 180;
export const deg = (r) => (r * 180) / Math.PI;
const clean = (x) => (Math.abs(x) < 1e-15 ? 0 : x);
export const sind = (d) => clean(Math.sin(rad(d)));
export const cosd = (d) => clean(Math.cos(rad(d)));
export const tand = (d) => (cosd(d) === 0 ? NaN : clean(sind(d) / cosd(d)));
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const mod = (a, n) => ((a % n) + n) % n;
export const round = (x, n = 0) => { const p = 10 ** n; return Math.round((x + Number.EPSILON * Math.sign(x)) * p) / p; };
export const int = (x, what = "Every value") => { need(Number.isInteger(x), `${what} must be a whole number.`); return x; };
export const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
export const lcm = (a, b) => (a && b ? Math.abs(a * b) / gcd(a, b) : 0);
export const factors = (n) => { const o = []; n = Math.abs(n); for (let p = 2; p * p <= n; p++) while (n % p === 0) { o.push(p); n /= p; } if (n > 1) o.push(n); return o; };
export const divisors = (n) => { const o = []; n = Math.abs(n); for (let i = 1; i * i <= n; i++) if (n % i === 0) { o.push(i); if (i !== n / i) o.push(n / i); } return sorted(o); };
export const isPrime = (n) => Number.isInteger(n) && n > 1 && factors(n).length === 1;
export const powers = (a) => { const c = new Map(); a.forEach((x) => c.set(x, (c.get(x) || 0) + 1)); return [...c].map(([p, e]) => (e > 1 ? `${p}^${e}` : p)).join(" × ") || "1"; };
export const powmod = (b, e, m) => { let r = 1n, x = ((BigInt(b) % BigInt(m)) + BigInt(m)) % BigInt(m), n = BigInt(e); while (n > 0n) { if (n & 1n) r = (r * x) % BigInt(m); x = (x * x) % BigInt(m); n >>= 1n; } return Number(r % BigInt(m)); };
export const inverse = (a, m) => { let [r0, r1, s0, s1] = [mod(a, m), m, 1, 0]; while (r1) { const q = Math.floor(r0 / r1); [r0, r1, s0, s1] = [r1, r0 - q * r1, s1, s0 - q * s1]; } return r0 === 1 ? mod(s0, m) : NaN; };

const G = [676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
export const gamma = (x) => { if (x < 0.5) return Math.PI / (Math.sin(Math.PI * x) * gamma(1 - x)); x -= 1; let a = 0.99999999999980993; G.forEach((g, i) => { a += g / (x + i + 1); }); const t = x + 7.5; return Math.sqrt(2 * Math.PI) * t ** (x + 0.5) * Math.exp(-t) * a; };
export const lgamma = (x) => { x -= 1; let a = 0.99999999999980993; G.forEach((g, i) => { a += g / (x + i + 1); }); const t = x + 7.5; return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a); };
export const fact = (n) => { if (n < 0 || !Number.isInteger(n)) return NaN; let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; };
export const comb = (n, k) => { if (k < 0 || k > n) return 0; k = Math.min(k, n - k); let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return n < 60 ? Math.round(r) : r; };
export const perm = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r *= n - i; return k > n ? 0 : r; };
const gammaP = (s, x) => { if (x <= 0) return 0; if (x < s + 1) { let t = 1 / s, a = t; for (let n = 1; n < 1000; n++) { t *= x / (s + n); a += t; if (t < a * 1e-16) break; } return a * Math.exp(-x + s * Math.log(x) - lgamma(s)); } let b = x + 1 - s, c = 1e300, d = 1 / b, h = d; for (let i = 1; i < 1000; i++) { const an = -i * (i - s); b += 2; d = 1 / (an * d + b || 1e-300); c = b + an / c || 1e-300; const f = d * c; h *= f; if (Math.abs(f - 1) < 1e-16) break; } return 1 - Math.exp(-x + s * Math.log(x) - lgamma(s)) * h; };
export const betaI = (x, a, b) => { if (x <= 0) return 0; if (x >= 1) return 1; if (x > (a + 1) / (a + b + 2)) return 1 - betaI(1 - x, b, a); let c = 1, d = 1 / (1 - ((a + b) * x) / (a + 1) || 1e-300), h = d; for (let m = 1; m < 500; m++) { let n = (m * (b - m) * x) / ((a + 2 * m - 1) * (a + 2 * m)); d = 1 / (1 + n * d || 1e-300); c = 1 + n / c || 1e-300; h *= d * c; n = (-(a + m) * (a + b + m) * x) / ((a + 2 * m) * (a + 2 * m + 1)); d = 1 / (1 + n * d || 1e-300); c = 1 + n / c || 1e-300; const f = d * c; h *= f; if (Math.abs(f - 1) < 1e-15) break; } return (Math.exp(a * Math.log(x) + b * Math.log(1 - x) + lgamma(a + b) - lgamma(a) - lgamma(b)) * h) / a; };
export const erf = (x) => Math.sign(x) * gammaP(0.5, x * x);
export const ncdf = (z) => 0.5 * (1 + erf(z / Math.SQRT2));
const invert = (f, p, lo, hi) => { for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (f(m) < p) lo = m; else hi = m; } return (lo + hi) / 2; };
export const ninv = (p) => invert(ncdf, p, -40, 40);
export const chicdf = (x, k) => gammaP(k / 2, x / 2);
export const chiinv = (p, k) => invert((x) => chicdf(x, k), p, 0, 1e5);
export const tcdf = (t, v) => { const p = 0.5 * betaI(v / (v + t * t), v / 2, 0.5); return t > 0 ? 1 - p : p; };
export const tinv = (p, v) => invert((x) => tcdf(x, v), p, -1e4, 1e4);
export const fcdf = (f, a, b) => betaI((a * f) / (a * f + b), a / 2, b / 2);
export const finv = (p, a, b) => invert((x) => fcdf(x, a, b), p, 0, 1e6);

/** 0.75 as "3/4", 1.5 as "1 1/2". */
export const frac = (x, mixed = false, limit = 1e6) => { if (!Number.isFinite(x)) return ""; const s = x < 0 ? "-" : ""; x = Math.abs(x); let [a, b, c, d] = [0, 1, 1, 0], y = x; for (let i = 0; i < 40; i++) { const n = Math.floor(y); const [e, f] = [n * c + a, n * d + b]; if (f > limit) break; [a, b, c, d] = [c, d, e, f]; if (Math.abs(x - c / d) < 1e-12 * Math.max(1, x) || y === n) break; y = 1 / (y - n); } if (d === 1) return s + c; const w = Math.floor(c / d); return mixed && w ? `${s}${w} ${c - w * d}/${d}` : `${s}${c}/${d}`; };
/** "1 1/2", "3/4" or "0.75" as a number. */
export const unfrac = (t) => { const m = String(t).trim().match(/^(-?)(?:(\d+)\s+)?(\d+)\s*\/\s*(\d+)$/); const v = m ? (m[1] ? -1 : 1) * (Number(m[2] || 0) + m[3] / m[4]) : Number(t); return Number.isFinite(v) && String(t).trim() ? v : fail(`"${t}" is not a number or a fraction like 3/4.`); };
export const root = (x, n) => (x < 0 && n % 2 ? -((-x) ** (1 / n)) : x ** (1 / n));
/** √72 as "6√2". */
export const surd = (n, k = 2) => { if (!Number.isInteger(n) || n < 0) return ""; let o = 1, i = 1; const c = new Map(); factors(n).forEach((p) => c.set(p, (c.get(p) || 0) + 1)); c.forEach((e, p) => { o *= p ** Math.floor(e / k); i *= p ** (e % k); }); const r = { 2: "√", 3: "∛", 4: "∜" }[k] || `${k}√`; return i === 1 ? String(o) : `${o === 1 ? "" : o}${r}${i}`; };
export const num = (x, n = 6) => { const r = Number(Number(x).toPrecision(n)); return Object.is(r, -0) ? "0" : String(r).replace("-", "−"); };
/** a + bi for reading. */
export const cx = (a, b) => (Math.abs(b) < 1e-12 ? num(a) : `${Math.abs(a) < 1e-12 ? "" : `${num(a)} `}${b < 0 ? "−" : Math.abs(a) < 1e-12 ? "" : "+"}${Math.abs(a) < 1e-12 ? "" : " "}${Math.abs(Math.abs(b) - 1) < 1e-12 ? "" : num(Math.abs(b))}i`);
export const poly = (c, x = "x") => c.map((v, i) => [v, c.length - 1 - i]).filter((t) => t[0]).map(([v, p], i) => `${v < 0 ? (i ? " − " : "−") : i ? " + " : ""}${Math.abs(v) === 1 && p ? "" : num(Math.abs(v))}${p ? x : ""}${p > 1 ? `^${p}` : ""}`).join("") || "0";
export const polyval = (c, x) => c.reduce((s, v) => s * x + v, 0);
/** All roots of a polynomial, highest power first, as [real, imaginary]. */
export const roots = (c) => { c = [...c]; while (c.length && !c[0]) c.shift(); const n = c.length - 1; if (n < 1) return []; c = c.map((v) => v / c[0]); let z = Array.from({ length: n }, (_, i) => { const a = (2 * Math.PI * i) / n + 0.4, r = 1 + Math.max(...c.slice(1).map(Math.abs)); return [r * 0.5 * Math.cos(a), r * 0.5 * Math.sin(a)]; }); const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]; const div = (a, b) => { const d = b[0] ** 2 + b[1] ** 2 || 1e-300; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; }; for (let k = 0; k < 500; k++) z = z.map((x, i) => { const p = c.reduce((s, v) => { const t = mul(s, x); return [t[0] + v, t[1]]; }, [0, 0]); const q = z.reduce((s, y, j) => (j === i ? s : mul(s, [x[0] - y[0], x[1] - y[1]])), [1, 0]); const d = div(p, q); return [x[0] - d[0], x[1] - d[1]]; }); return z.map(([a, b]) => [Math.abs(a) < 1e-9 ? 0 : round(a, 9), Math.abs(b) < 1e-7 ? 0 : round(b, 9)]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); };

/** Text with one row per line as a table of numbers. */
export const matrix = (t) => { const m = String(t).trim().split(/\n|;/).filter((r) => r.trim()).map((r) => r.trim().split(/[\s,]+/).map(unfrac)); need(m.length && m.every((r) => r.length === m[0].length), "Every row needs the same number of values."); return m; };
export const mtext = (m) => m.map((r) => r.map((x) => num(Math.abs(x) < 1e-12 ? 0 : x)).join("  ")).join("\n");
export const square = (m) => { need(m.length === m[0].length, "The matrix needs as many rows as columns."); return m; };
export const transpose = (m) => m[0].map((_, j) => m.map((r) => r[j]));
export const mmul = (a, b) => { need(a[0].length === b.length, "The first matrix needs as many columns as the second has rows."); return a.map((r) => b[0].map((_, j) => sum(r.map((x, k) => x * b[k][j])))); };
export const rref = (m0, reduce = true, tiny = 1e-11) => { const m = m0.map((r) => [...r]); let r = 0, sign = 1, d = 1; for (let c = 0; c < m[0].length && r < m.length; c++) { let p = r; for (let i = r; i < m.length; i++) if (Math.abs(m[i][c]) > Math.abs(m[p][c])) p = i; if (Math.abs(m[p][c]) < tiny) continue; if (p !== r) { [m[p], m[r]] = [m[r], m[p]]; sign = -sign; } d *= m[r][c]; const v = m[r][c]; if (reduce) m[r] = m[r].map((x) => x / v); for (let i = reduce ? 0 : r + 1; i < m.length; i++) if (i !== r) { const f = m[i][c] / (reduce ? 1 : v); m[i] = m[i].map((x, j) => (j === c ? 0 : x - f * m[r][j])); } r++; } return { m, rank: r, det: r === m.length && m.length === m[0].length ? sign * d : 0 }; };
export const det = (m) => rref(square(m), false).det;
export const minv = (m) => { const n = square(m).length; const r = rref(m.map((x, i) => [...x, ...x.map((_, j) => (i === j ? 1 : 0))])).m; need(Math.abs(det(m)) > 1e-12, "This matrix has no inverse: its determinant is 0."); return r.map((x) => x.slice(n)); };
export const minor = (m, i, j) => m.filter((_, a) => a !== i).map((r) => r.filter((_, b) => b !== j));
export const cofactors = (m) => (m.length === 1 ? [[1]] : m.map((r, i) => r.map((_, j) => (-1) ** (i + j) * det(minor(m, i, j)))));
/** Characteristic polynomial, highest power first (Faddeev–LeVerrier). */
export const charpoly = (a) => { const n = square(a).length; let M = a.map((r) => r.map(() => 0)); const c = [1]; for (let k = 1; k <= n; k++) { M = mmul(a, M).map((r, i) => r.map((x, j) => x + (i === j ? c[k - 1] : 0))); const t = mmul(a, M); c.push(-sum(t.map((r, i) => r[i])) / k); } return c.map((x) => round(x, 10)); };
export const eigen = (a) => roots(charpoly(a));
/** A basis for the solutions of m·x = 0. */
export const nullspace = (m0) => { const { m } = rref(m0); const cols = m[0].length, piv = []; m.forEach((r) => { const c = r.findIndex((x) => Math.abs(x) > 1e-9); if (c >= 0) piv.push(c); }); return [...Array(cols).keys()].filter((c) => !piv.includes(c)).map((f) => { const v = Array(cols).fill(0); v[f] = 1; piv.forEach((p, i) => { v[p] = -m[i][f]; }); return v; }); };
/** Least-squares polynomial fit, highest power first. */
export const polyfit = (x, y, n) => { pairs(x, y); need(x.length > n, `Enter at least ${n + 1} points.`); const A = []; for (let i = 0; i <= n; i++) A.push([...Array(n + 1).keys()].map((j) => sum(x.map((v) => v ** (2 * n - i - j)))).concat(sum(x.map((v, k) => v ** (n - i) * y[k])))); const r = rref(A); return r.m.map((q) => q[n + 1]); };
export const r2 = (y, f) => 1 - sum(y.map((v, i) => (v - f[i]) ** 2)) / ss(y);

const DAY = 864e5;
export const day = (s) => { const m = String(s).match(/^(-?\d+)-(\d\d)-(\d\d)$/); need(m, "Pick a date."); const d = new Date(0); d.setUTCFullYear(+m[1], m[2] - 1, +m[3]); return Math.round(d.getTime() / DAY); };
export const dateOf = (n) => new Date(n * DAY);
export const longDate = (n) => dateOf(n).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
export const addMonths = (n, k) => { const d = dateOf(n), t = d.getUTCDate(); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() + k); d.setUTCDate(Math.min(t, new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate())); return Math.round(d.getTime() / DAY); };
/** Full years, months and days between two days. */
export const ymd = (a, b) => { if (a > b) [a, b] = [b, a]; const p = dateOf(a), q = dateOf(b); let m = (q.getUTCFullYear() - p.getUTCFullYear()) * 12 + q.getUTCMonth() - p.getUTCMonth(); if (addMonths(a, m) > b) m--; return [Math.floor(m / 12), m % 12, b - addMonths(a, m)]; };
export const plural = (n, w) => `${Number(n).toLocaleString("en-US", { maximumFractionDigits: 2 })} ${w}${Math.abs(n) === 1 ? "" : "s"}`;
export const ymdText = (a, b) => { const [y, m, d] = ymd(a, b); return [y && plural(y, "year"), m && plural(m, "month"), (d || !(y || m)) && plural(d, "day")].filter(Boolean).join(", "); };
export const workdays = (a, b) => { let n = 0; for (let d = a; d < b; d++) if (![0, 6].includes(mod(d + 4, 7))) n++; return n; };
/** "14:30" or "1:05:30" as minutes. */
export const mins = (t) => { const p = String(t).trim().split(":").map(Number); need(p.length > 1 && p.every(Number.isFinite), "Enter a time like 14:30."); return p[0] * 60 + p[1] + (p[2] || 0) / 60; };
export const secs = (t) => { const p = String(t).trim().split(":").map(Number); need(p.length && p.every(Number.isFinite), "Enter a time like 25:30."); return p.reduce((s, x) => s * 60 + x, 0); };
export const hm = (m) => { const s = m < 0 ? "−" : ""; m = Math.round(Math.abs(m)); return `${s}${Math.floor(m / 60)} h ${m % 60} min`; };
export const hms = (s) => { const t = Math.round(s), h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), p = (x) => String(x).padStart(2, "0"); return h ? `${h}:${p(m)}:${p(t % 60)}` : `${m}:${p(t % 60)}`; };
/** Minutes a time zone is ahead of UTC at a moment given in minutes since 1970. */
const zones = {};
export const zoneAt = (tz, m) => { const f = zones[tz] ||= new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" }), p = Object.fromEntries(f.formatToParts(new Date(m * 60000)).map((x) => [x.type, +x.value])); return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) / 60000 - Math.floor(m); };
/** A date and a time in one zone, in another: { m: minutes of the day, day: that day, ahead: minutes the other zone is ahead }. Summer time is worked out for the date. */
export const zoned = (date, time, from, to) => { const at = day(date) * 1440 + mins(time); let u = at - zoneAt(from, at); u = at - zoneAt(from, u); const a = zoneAt(to, u), there = u + a; return { m: mod(there, 1440), day: Math.floor(there / 1440), ahead: a - zoneAt(from, u) }; };
export const clock = (m) => { m = mod(Math.round(m), 1440); const h = Math.floor(m / 60); return `${String(h).padStart(2, "0")}:${String(m % 60).padStart(2, "0")} (${h % 12 || 12}:${String(m % 60).padStart(2, "0")} ${h < 12 ? "am" : "pm"})`; };

/** Loan payment per period. */
export const pmt = (P, r, n) => (r === 0 ? P / n : (P * r) / (1 - (1 + r) ** -n));
export const irr = (flows) => { const f = (r) => flows.reduce((s, c, i) => s + c / (1 + r) ** i, 0); let lo = -0.9999, hi = 10; if (f(lo) * f(hi) > 0) return NaN; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (f(m) * f(lo) > 0) lo = m; else hi = m; } return (lo + hi) / 2; };
/** The answer for the first limit that x is under: band(22, [18.5, "Low"], [25, "Healthy"], ["High"]). */
export const band = (x, ...rows) => { for (const r of rows) if (r.length === 1 || x < r[0]) return r[r.length - 1]; };
/** Tax over brackets [[from, rate], …]. */
export const brackets = (x, rows) => rows.reduce((t, [from, rate], i) => t + Math.max(0, Math.min(x, rows[i + 1]?.[0] ?? Infinity) - from) * rate, 0);
/** Straight-line reading between the points of a table. */
export const lerp = (x, table) => { const i = clamp(table.findIndex((p) => p[0] >= x), 1, table.length - 1) || table.length - 1; const [a, b] = [table[i - 1], table[i]]; return a[1] + ((clamp(x, table[0][0], table.at(-1)[0]) - a[0]) * (b[1] - a[1])) / (b[0] - a[0]); };
export const table = (labels, rows) => ({ columns: labels.map((label, i) => ({ key: `c${i}`, label })), rows: rows.map((r) => Object.fromEntries(r.map((v, i) => [`c${i}`, typeof v === "number" ? v.toLocaleString("en-US", { maximumFractionDigits: 4 }) : v]))) });
export const g0 = 9.80665, cLight = 299792458, hPlanck = 6.62607015e-34, kB = 1.380649e-23, qe = 1.602176634e-19, NA = 6.02214076e23, Rgas = 8.314462618, Grav = 6.6743e-11, eps0 = 8.8541878128e-12, mu0 = 1.25663706212e-6, sigmaSB = 5.670374419e-8, me = 9.1093837015e-31, mp = 1.67262192369e-27, Fara = 96485.33212, Msun = 1.98847e30, Mearth = 5.9722e24;
// American Wire Gauge: the diameter of a size in mm (0000 is −3), and the smallest standard size with at least an area in mm².
export const awgMm = (n) => 0.127 * 92 ** ((36 - n) / 39);
const awgName = (n) => (n > 0 ? `${n} AWG` : `${1 - n}/0 AWG`);
export const awgFor = (mm2) => { const n = Math.floor(36 - (39 * Math.log(Math.sqrt((4 * mm2) / Math.PI) / 0.127)) / Math.log(92) + 1e-9); if (n < -3) return `${Math.ceil(mm2 / 0.5067 / 50) * 50} kcmil`; const e = n > 40 ? 40 : n > 0 && n < 20 ? n - (n % 2) : n; return awgName(e); };

/* ---- Holidays and fancy letters ---- */
/** The next time a month and day come round, today included. */
export const nextDate = (t, month, dayOfMonth) => { const y = dateOf(t).getUTCFullYear(), at = (k) => Math.round(Date.UTC(k, month - 1, dayOfMonth) / DAY); return at(y) >= t ? at(y) : at(y + 1); };
export const easterDay = (y, orthodox) => {
  if (orthodox) { const a = y % 4, b = y % 7, c = y % 19, d = (19 * c + 15) % 30, e = (2 * a + 4 * b - d + 34) % 7, n = d + e + 114; return Math.round(Date.UTC(y, Math.floor(n / 31) - 1, (n % 31) + 1) / DAY) + Math.floor(y / 100) - Math.floor(y / 400) - 2; }
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
  return Math.round(Date.UTC(y, Math.floor(n / 31) - 1, (n % 31) + 1) / DAY);
};
/** Letters swapped for look-alike ones that start at the given code points. */
export const font = (t, upper, lower, digit) => [...String(t)].map((c) => { const k = c.charCodeAt(0); return upper && c >= "A" && c <= "Z" ? String.fromCodePoint(upper + k - 65) : lower && c >= "a" && c <= "z" ? String.fromCodePoint(lower + k - 97) : digit && c >= "0" && c <= "9" ? String.fromCodePoint(digit + k - 48) : c; }).join("");
export const swapLetters = (t, from, to) => { const a = [...from], b = [...to]; return [...String(t)].map((c) => b[a.indexOf(c)] ?? c).join(""); };
export const eachLetter = (t, mark) => [...String(t)].map((c) => (/\s/.test(c) ? c : c + mark)).join("");

/* ---- Music and codes ---- */
const SHARP = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"], FLAT = ["C", "D♭", "D", "E♭", "E", "F", "G♭", "G", "A♭", "A", "B♭", "B"];
/** 0 for C up to 11 for B, from names such as F#, Bb or C. */
export const noteAt = (t) => { const m = String(t).trim().match(/^([A-Ga-g])([#♯b♭]?)$/); need(m, "Write a note like C, F# or Bb."); return mod(SHARP.indexOf(m[1].toUpperCase()) + (/[#♯]/.test(m[2]) ? 1 : m[2] ? -1 : 0), 12); };
export const noteName = (i, flats) => (flats ? FLAT : SHARP)[mod(i, 12)];
export const CHORDS = { Major: [0, 4, 7], Minor: [0, 3, 7], Diminished: [0, 3, 6], Augmented: [0, 4, 8], "Suspended 2": [0, 2, 7], "Suspended 4": [0, 5, 7], "Sixth": [0, 4, 7, 9], "Dominant 7": [0, 4, 7, 10], "Major 7": [0, 4, 7, 11], "Minor 7": [0, 3, 7, 10], "Half diminished 7": [0, 3, 6, 10], "Diminished 7": [0, 3, 6, 9], "Dominant 9": [0, 4, 7, 10, 2] };
export const SCALES = { Major: [0, 2, 4, 5, 7, 9, 11], "Natural minor": [0, 2, 3, 5, 7, 8, 10], "Harmonic minor": [0, 2, 3, 5, 7, 8, 11], "Melodic minor": [0, 2, 3, 5, 7, 9, 11], "Major pentatonic": [0, 2, 4, 7, 9], "Minor pentatonic": [0, 3, 5, 7, 10], Blues: [0, 3, 5, 6, 7, 10], Dorian: [0, 2, 3, 5, 7, 9, 10], Phrygian: [0, 1, 3, 5, 7, 8, 10], Lydian: [0, 2, 4, 6, 7, 9, 11], Mixolydian: [0, 2, 4, 5, 7, 9, 10], Locrian: [0, 1, 3, 5, 6, 8, 10] };
export const bytes = (t) => [...new TextEncoder().encode(t)];
export const fromBytes = (a) => new TextDecoder().decode(new Uint8Array(a));
export const bits = (t) => { const b = String(t).replace(/\s/g, ""); need(/^[01]+$/.test(b), "Enter only 0s and 1s."); return b; };
/** "One or the other, not both". In a .calc file ^ is a power, so this has a name. */
export const xor = (a, b) => a ^ b;
