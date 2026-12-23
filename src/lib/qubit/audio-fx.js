// Effects for a recording, on plain rows of samples: speed, pitch, equalizer, echo, reverb, voices and more.
// Every function takes and returns [left, right] (or one row), and leaves its input alone.
import { peakOf } from "./audio.js";

const TAU = Math.PI * 2, map = (ch, f) => ch.map((c, i) => f(c, i));

/** Longer or shorter without changing the pitch (WSOLA): overlapping pieces are laid where they fit the wave best. */
export function stretch(channels, rate, factor) {
  if (Math.abs(factor - 1) < 0.001) return channels.map((c) => c.slice());
  const win = Math.round(rate * 0.05) & ~1, hop = win >> 1, seek = Math.round(rate * 0.012), n = channels[0].length, len = Math.max(win, Math.round(n * factor)), out = channels.map(() => new Float32Array(len + win)), lead = channels[0], other = channels[1], H = Float32Array.from({ length: win }, (_, i) => 0.5 - 0.5 * Math.cos((TAU * i) / win)), at = (i) => (i >= 0 && i < n ? (other ? lead[i] + other[i] : lead[i]) : 0);
  let want = 0;
  for (let o = 0, k = 0; o < len; o += hop, k++) {
    const ideal = Math.round(o / factor); let best = ideal;
    if (k) { let top = -Infinity; for (let s = -seek; s <= seek; s += 4) { let c = 0; for (let i = 0; i < hop; i += 8) c += at(ideal + s + i) * at(want + i); if (c > top) { top = c; best = ideal + s; } } for (let s = best - 3, e = best + 3; s <= e; s++) { let c = 0; for (let i = 0; i < hop; i += 8) c += at(s + i) * at(want + i); if (c > top) { top = c; best = s; } } }
    channels.forEach((c, x) => { const y = out[x]; for (let i = 0; i < win; i++) { const j = best + i; if (j >= 0 && j < n) y[o + i] += c[j] * (k === 0 && i < hop ? 1 : H[i]); } });
    want = best + hop;
  }
  return out.map((y) => y.slice(0, len));
}
const sample = (c, x) => { const i = Math.floor(x), f = x - i, a = c[i] || 0; return a + ((c[i + 1] ?? a) - a) * f; };
/** Plays faster or slower like a tape: the pitch moves too. */
export const tape = (ch, speed) => map(ch, (c) => Float32Array.from({ length: Math.max(1, Math.round(c.length / speed)) }, (_, i) => sample(c, i * speed)));
export const pitch = (ch, rate, semitones) => { const k = 2 ** (semitones / 12); return tape(stretch(ch, rate, k), k); };

// ─── Filters ──────────────────────────────────────────────────────────────────
function biquad(kind, f, rate, { q = 0.707, db = 0 } = {}) {
  const w = (TAU * Math.min(f, rate * 0.49)) / rate, c = Math.cos(w), s = Math.sin(w), al = s / (2 * q), A = 10 ** (db / 40), r = 2 * Math.sqrt(A) * al;
  const [b0, b1, b2, a0, a1, a2] = { lp: [(1 - c) / 2, 1 - c, (1 - c) / 2, 1 + al, -2 * c, 1 - al], hp: [(1 + c) / 2, -1 - c, (1 + c) / 2, 1 + al, -2 * c, 1 - al], peak: [1 + al * A, -2 * c, 1 - al * A, 1 + al / A, -2 * c, 1 - al / A], low: [A * (A + 1 - (A - 1) * c + r), 2 * A * (A - 1 - (A + 1) * c), A * (A + 1 - (A - 1) * c - r), A + 1 + (A - 1) * c + r, -2 * (A - 1 + (A + 1) * c), A + 1 + (A - 1) * c - r], high: [A * (A + 1 + (A - 1) * c + r), -2 * A * (A - 1 + (A + 1) * c), A * (A + 1 + (A - 1) * c - r), A + 1 - (A - 1) * c + r, 2 * (A - 1 - (A + 1) * c), A + 1 - (A - 1) * c - r] }[kind];
  return [b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0];
}
export function filterRow(x, [b0, b1, b2, a1, a2]) { const y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < x.length; i++) { const v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; } return y; }
export const run = (ch, rate, list) => map(ch, (c) => list.reduce((x, [kind, f, o]) => filterRow(x, biquad(kind, f, rate, o)), c));
export const BANDS = [32, 64, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];
export const equalize = (ch, rate, gains) => run(ch, rate, BANDS.map((f, i) => ["peak", f, { q: 1.1, db: gains[i] || 0 }]).filter((x) => x[2].db && x[1] < rate * 0.48));
export const bass = (ch, rate, db, f = 110) => run(ch, rate, [["low", f, { db }]]);
/** Keeps the loudest point at or below `top`, turning the whole sound down when needed. With `up`, quiet sounds are raised too. */
export function safe(ch, top = 0.97, up = false) { const p = peakOf(ch); if (p < 1e-6 || (p <= top && !up)) return ch; const g = top / p; return map(ch, (c) => c.map((x) => x * g)); }

// ─── Space ────────────────────────────────────────────────────────────────────
export function echo(ch, rate, { time = 0.3, back = 0.4, wet = 0.4 } = {}) { const d = Math.max(1, Math.round(time * rate)), tail = Math.round(rate * Math.min(6, time * (1 + 5 * back / (1.02 - back)))); return map(ch, (c) => { const w = new Float32Array(c.length + tail); for (let i = 0; i < w.length; i++) w[i] = (i >= d ? (c[i - d] || 0) + w[i - d] * back : 0); return w.map((v, i) => (c[i] || 0) + v * wet); }); }
const COMB = [1116, 1188, 1277, 1356, 1422, 1491], PASS = [556, 441, 341];
export function reverb(ch, rate, { size = 0.6, wet = 0.3, damp = 0.35 } = {}) {
  const fb = 0.7 + 0.28 * size, tail = Math.round(rate * (0.6 + 4.5 * size)), src = ch.length > 1 ? ch : [ch[0], ch[0]];
  return src.map((c, side) => { const n = c.length + tail, w = new Float32Array(n), k = rate / 44100; for (const L of COMB) { const b = new Float32Array(Math.round((L + side * 23) * k)); let p = 0, lp = 0; for (let i = 0; i < n; i++) { const y = b[p]; lp = y * (1 - damp) + lp * damp; b[p] = (i < c.length ? c[i] : 0) * 0.05 + lp * fb; if (++p === b.length) p = 0; w[i] += y; } } for (const L of PASS) { const b = new Float32Array(Math.round((L + side * 23) * k)); let p = 0; for (let i = 0; i < n; i++) { const y = b[p], x = w[i]; b[p] = x + y * 0.5; w[i] = y - x; if (++p === b.length) p = 0; } } const g = wet * 5; return w.map((v, i) => (i < c.length ? c[i] : 0) * (1 - wet * 0.5) + v * g); });
}
/** The sound walks round the head: louder and earlier on one side, then on the other. */
export function around(ch, rate, secs = 8, depth = 0.85) { const m = ch.length > 1 ? ch[0].map((x, i) => (x + ch[1][i]) / 2) : ch[0], late = rate * 0.0006, L = new Float32Array(m.length), R = new Float32Array(m.length); for (let i = 0; i < m.length; i++) { const s = Math.sin((TAU * i) / rate / secs) * depth; L[i] = sample(m, Math.max(0, i - Math.max(0, s) * late)) * Math.sqrt((1 - s) / 2) * 1.35; R[i] = sample(m, Math.max(0, i - Math.max(0, -s) * late)) * Math.sqrt((1 + s) / 2) * 1.35; } return [L, R]; }

// ─── Voices ───────────────────────────────────────────────────────────────────
const ring = (ch, rate, f, amt = 1) => map(ch, (c) => c.map((x, i) => x * (1 - amt) + x * Math.sin((TAU * f * i) / rate) * amt * 1.6)), drive = (ch, k) => map(ch, (c) => c.map((x) => Math.tanh(x * k) / Math.tanh(k)));
const wobble = (ch, rate, hz, depth) => map(ch, (c) => Float32Array.from(c, (_, i) => sample(c, Math.max(0, i - depth * rate * (1 + Math.sin((TAU * hz * i) / rate))))));
export const VOICES = {
  chipmunk: ["Chipmunk", (c, r) => pitch(c, r, 8)], deep: ["Deep voice", (c, r) => pitch(c, r, -5)], monster: ["Monster", (c, r) => reverb(drive(pitch(c, r, -9), 2.2), r, { size: 0.5, wet: 0.2 })],
  robot: ["Robot", (c, r) => echo(drive(ring(c, r, 52, 0.85), 1.8), r, { time: 0.013, back: 0.72, wet: 0.7 })], alien: ["Alien", (c, r) => ring(wobble(pitch(c, r, 4), r, 6.5, 0.0035), r, 330, 0.35)], phone: ["Old telephone", (c, r) => drive(run(c, r, [["hp", 420], ["hp", 420], ["lp", 3000], ["lp", 3000]]), 2.4)],
  radio: ["Walkie-talkie", (c, r) => { const x = drive(run(c, r, [["hp", 650], ["hp", 650], ["lp", 2400], ["lp", 2400]]), 6); let s = 9; return map(x, (y) => y.map((v) => { s = (s * 48271) % 2147483647; return v + (s / 2147483647 - 0.5) * 0.035; })); }], cave: ["Cave", (c, r) => reverb(echo(c, r, { time: 0.31, back: 0.45, wet: 0.35 }), r, { size: 0.9, wet: 0.4 })],
  hall: ["Large hall", (c, r) => reverb(c, r, { size: 0.85, wet: 0.35 })], water: ["Under water", (c, r) => wobble(run(c, r, [["lp", 620], ["lp", 620]]), r, 2.2, 0.004)], helium: ["Helium", (c, r) => pitch(c, r, 5)], back: ["Backwards", (c) => map(c, (x) => x.slice().reverse())],
};

// ─── Cutting and cleaning ─────────────────────────────────────────────────────
/** Takes away what both sides share, which is mostly the singer. The bass is kept. Needs a stereo recording. */
export function noVocals(ch, rate, keep = 160) { if (ch.length < 2) throw new Error("This recording has one channel. Taking out the voice needs a stereo song."); let same = 0, all = 0; for (let i = 0; i < ch[0].length; i += 7) { same += (ch[0][i] - ch[1][i]) ** 2; all += ch[0][i] ** 2 + ch[1][i] ** 2; } if (all > 0 && same / all < 1e-5) throw new Error("Both sides of this recording are the same, so nothing would be left."); const low = run([ch[0].map((x, i) => (x + ch[1][i]) / 2)], rate, [["lp", keep], ["lp", keep]])[0], side = run([ch[0].map((x, i) => (x - ch[1][i]) / 2)], rate, [["hp", keep]])[0]; return [side.map((x, i) => x + low[i]), side.map((x, i) => -x + low[i])]; }
export const onlyVocals = (ch, rate) => { if (ch.length < 2) throw new Error("This recording has one channel. This needs a stereo song."); return run([ch[0].map((x, i) => (x + ch[1][i]) / 2)], rate, [["hp", 180], ["hp", 180], ["lp", 7000]]); };
/** Cuts pauses. Returns { channels, cut: seconds removed, parts }. */
export function noSilence(ch, rate, { db = -40, min = 0.5, keep = 0.15 } = {}) {
  const w = Math.round(rate * 0.02), n = Math.ceil(ch[0].length / w), lim = 10 ** (db / 20), loud = Array.from({ length: n }, (_, k) => { let m = 0; for (const c of ch) for (let i = k * w, e = Math.min(c.length, i + w); i < e; i++) { const a = Math.abs(c[i]); if (a > m) m = a; } return m > lim; }), pad = Math.round((keep * rate) / w), need = Math.round((min * rate) / w), parts = [];
  for (let k = 0; k < n; k++) { if (!loud[k]) continue; let e = k; while (e + 1 < n) { let q = e + 1; while (q < n && !loud[q]) q++; if (q < n && q - e - 1 < need) e = q; else break; } const a = Math.max(0, k - pad), b = Math.min(n, e + 1 + pad); if (parts.length && a <= parts.at(-1)[1]) parts.at(-1)[1] = b; else parts.push([a, b]); k = e; }
  if (!parts.length) throw new Error("Everything is quieter than the limit. Choose a lower limit.");
  const total = parts.reduce((s, [a, b]) => s + Math.min(ch[0].length, b * w) - a * w, 0), f = Math.min(64, w); return { channels: map(ch, (c) => { const o = new Float32Array(total); let p = 0; for (const [a, b] of parts) { const s = c.subarray(a * w, Math.min(c.length, b * w)); o.set(s, p); for (let i = 0; i < f && i < s.length; i++) { o[p + i] *= i / f; o[p + s.length - 1 - i] *= i / f; } p += s.length; } return o; }), cut: (ch[0].length - total) / rate, parts: parts.length };
}
/** Puts a beep, or silence, over stretches of time. list: [[from, to]] in seconds. */
export const bleep = (ch, rate, list, { hz = 1000, loud = 0.35 } = {}) => map(ch, (c) => { const o = c.slice(); for (const [a, b] of list) for (let i = Math.max(0, Math.round(a * rate)), e = Math.min(o.length, Math.round(b * rate)); i < e; i++) o[i] = loud * Math.sin((TAU * hz * i) / rate); return o; });
/** Turns loud parts down and lifts the rest, so speech is even. */
export function even(ch, rate, amount = 0.5) { const th = 0.35 - amount * 0.27, ratio = 1.5 + amount * 6, up = Math.exp(-1 / (rate * 0.005)), down = Math.exp(-1 / (rate * 0.18)); let env = 0; const n = ch[0].length, g = new Float32Array(n); for (let i = 0; i < n; i++) { let m = 0; for (const c of ch) m = Math.max(m, Math.abs(c[i])); env = m > env ? up * env + (1 - up) * m : down * env + (1 - down) * m; g[i] = env > th ? (th + (env - th) / ratio) / env : 1; } return safe(map(ch, (c) => c.map((x, i) => x * g[i])), 0.95, true); }
export const mmss = (t) => { const p = String(t).trim().split(":").map(Number); if (!p.length || p.length > 3 || p.some((x) => !Number.isFinite(x) || x < 0)) return null; return p.reduce((s, x) => s * 60 + x, 0); };
export function ranges(text, max) { return String(text).split(/[\n,;]+/).map((x) => x.trim()).filter(Boolean).map((l) => { const [a, b] = l.split(/\s*(?:-|–|to)\s*/).map(mmss); if (a == null || b == null || b <= a) throw new Error(`"${l}" is not a range. Write 0:04.5 - 0:05.2.`); if (a >= max) throw new Error(`${l} is after the end of the recording.`); return [a, Math.min(b, max)]; }); }
