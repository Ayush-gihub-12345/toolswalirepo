// Audio helpers for the QubitTools audio category. Pure functions over Float32Array channel data, so they can be tested without a browser.
// Everything runs on the device: no audio is ever uploaded.

const clampN = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const asNum = (n, d = 0) => (Number.isFinite(Number(n)) ? Number(n) : d);

export const dbToGain = (db) => Math.pow(10, db / 20);
export const gainToDb = (g) => (g > 0 ? 20 * Math.log10(g) : -Infinity);

export function formatTime(sec) {
  const s = Math.max(0, asNum(sec));
  const m = Math.floor(s / 60);
  const rest = s - m * 60;
  return `${m}:${rest.toFixed(2).padStart(5, "0")}`;
}

// ─── Measuring ───────────────────────────────────────────────────────────
export function peakOf(channels) {
  let p = 0;
  for (const ch of channels) for (let i = 0; i < ch.length; i++) { const a = Math.abs(ch[i]); if (a > p) p = a; }
  return p;
}
export function rmsOf(channels) {
  let sum = 0, n = 0;
  for (const ch of channels) { for (let i = 0; i < ch.length; i++) sum += ch[i] * ch[i]; n += ch.length; }
  return n ? Math.sqrt(sum / n) : 0;
}
// One bar per bucket for drawing a waveform: the loudest sample in that slice, across all channels.
export function waveformPeaks(channels, buckets) {
  const n = channels[0]?.length || 0;
  const out = new Float32Array(Math.max(1, buckets));
  if (!n) return out;
  const size = n / out.length;
  for (let b = 0; b < out.length; b++) {
    const from = Math.floor(b * size), to = Math.min(n, Math.max(from + 1, Math.floor((b + 1) * size)));
    const step = Math.max(1, Math.floor((to - from) / 256));
    let p = 0;
    for (const ch of channels) for (let i = from; i < to; i += step) { const a = Math.abs(ch[i]); if (a > p) p = a; }
    out[b] = p;
  }
  return out;
}

// ─── Editing ─────────────────────────────────────────────────────────────
export function trimChannels(channels, rate, startSec, endSec) {
  const n = channels[0]?.length || 0;
  const a = clampN(Math.round(asNum(startSec) * rate), 0, n);
  const b = clampN(Math.round(asNum(endSec, n / rate) * rate), a, n);
  return channels.map((ch) => ch.slice(a, b));
}
export const reverseChannels = (channels) => channels.map((ch) => Float32Array.from(ch).reverse());

// Mix down to one channel.
export function toMono(channels) {
  if (channels.length <= 1) return channels.map((c) => c.slice());
  const n = channels[0].length, out = new Float32Array(n);
  for (const ch of channels) for (let i = 0; i < n; i++) out[i] += ch[i] / channels.length;
  return [out];
}
// Make a list of channels have exactly `n` channels: mono is copied to both sides, more than n are mixed or dropped.
export function matchChannels(channels, n) {
  if (channels.length === n) return channels;
  if (n === 1) return toMono(channels);
  if (channels.length === 1) return Array.from({ length: n }, () => channels[0]);
  return Array.from({ length: n }, (_, i) => channels[Math.min(i, channels.length - 1)]);
}

// Linear-interpolated read of `src` at fractional position `p`.
const lerpAt = (src, p) => {
  const i = Math.floor(p), f = p - i;
  const a = src[i] ?? 0, b = src[i + 1] ?? a;
  return a + (b - a) * f;
};
// Play faster or slower. Like a tape: speed and pitch move together. factor 2 = twice as fast, half as long.
export function changeSpeed(channels, factor) {
  const f = clampN(asNum(factor, 1), 0.1, 10);
  if (f === 1) return channels.map((c) => c.slice());
  return channels.map((ch) => {
    const len = Math.max(1, Math.floor(ch.length / f));
    const out = new Float32Array(len);
    for (let i = 0; i < len; i++) out[i] = lerpAt(ch, i * f);
    return out;
  });
}
export function resample(channels, fromRate, toRate) {
  if (fromRate === toRate) return channels.map((c) => c.slice());
  const ratio = toRate / fromRate;
  return channels.map((ch) => {
    const len = Math.max(1, Math.round(ch.length * ratio));
    const out = new Float32Array(len);
    for (let i = 0; i < len; i++) out[i] = lerpAt(ch, i / ratio);
    return out;
  });
}
export function applyGain(channels, gain) {
  return channels.map((ch) => { const o = new Float32Array(ch.length); for (let i = 0; i < ch.length; i++) o[i] = ch[i] * gain; return o; });
}
// Straight-line fades at the start and the end. Fades are cut short if they would overlap.
export function applyFades(channels, rate, fadeInSec, fadeOutSec) {
  const n = channels[0]?.length || 0;
  let fi = Math.round(Math.max(0, asNum(fadeInSec)) * rate), fo = Math.round(Math.max(0, asNum(fadeOutSec)) * rate);
  if (fi + fo > n) { const k = n / (fi + fo); fi = Math.floor(fi * k); fo = Math.floor(fo * k); }
  return channels.map((ch) => {
    const o = Float32Array.from(ch);
    for (let i = 0; i < fi; i++) o[i] *= i / fi;
    for (let i = 0; i < fo; i++) o[n - 1 - i] *= i / fo;
    return o;
  });
}

// The whole edit in one go: trim, mono, speed, reverse, then volume (or loudest-peak normalising), then fades.
export function processAudio(channels, rate, o = {}) {
  let ch = trimChannels(channels, rate, o.start ?? 0, o.end ?? (channels[0]?.length || 0) / rate);
  if (o.mono) ch = toMono(ch);
  if (o.speed && o.speed !== 1) ch = changeSpeed(ch, o.speed);
  if (o.reverse) ch = reverseChannels(ch);
  let gain = dbToGain(asNum(o.gainDb));
  if (o.normalize) { const p = peakOf(ch); gain = p > 0 ? dbToGain(-1) / p : 1; }
  if (gain !== 1) ch = applyGain(ch, gain);
  ch = applyFades(ch, rate, o.fadeIn ?? 0, o.fadeOut ?? 0);
  return { channels: ch, rate, peak: peakOf(ch), seconds: (ch[0]?.length || 0) / rate };
}

// Put clips one after another, with an optional silent gap. Rate and channel count follow `rate` and the widest clip (at most stereo).
export function joinClips(clips, gapSec = 0, rate = clips[0]?.rate || 44100) {
  const chans = Math.min(2, Math.max(1, ...clips.map((c) => c.channels.length)));
  const prepared = clips.map((c) => matchChannels(resample(c.channels, c.rate, rate), chans));
  const gap = Math.round(Math.max(0, asNum(gapSec)) * rate);
  const total = prepared.reduce((s, c) => s + c[0].length, 0) + gap * Math.max(0, prepared.length - 1);
  const out = Array.from({ length: chans }, () => new Float32Array(total));
  let at = 0;
  prepared.forEach((c, k) => {
    for (let ci = 0; ci < chans; ci++) out[ci].set(c[ci], at);
    at += c[0].length + (k < prepared.length - 1 ? gap : 0);
  });
  return { channels: out, rate, seconds: total / rate };
}

// ─── WAV ─────────────────────────────────────────────────────────────────
// 16-bit or 24-bit PCM, interleaved. Samples past full scale are clipped.
export function encodeWav(channels, rate, bits = 16) {
  if (!channels.length || !channels[0].length) throw new Error("There is no audio to save.");
  if (bits !== 16 && bits !== 24) throw new Error("Only 16-bit and 24-bit WAV files are supported.");
  const nCh = channels.length, n = channels[0].length, bytes = bits / 8, dataLen = n * nCh * bytes;
  const buf = new ArrayBuffer(44 + dataLen), v = new DataView(buf);
  const str = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  str(0, "RIFF"); v.setUint32(4, 36 + dataLen, true); str(8, "WAVE"); str(12, "fmt ");
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, nCh, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * nCh * bytes, true); v.setUint16(32, nCh * bytes, true); v.setUint16(34, bits, true);
  str(36, "data"); v.setUint32(40, dataLen, true);
  let o = 44;
  for (let i = 0; i < n; i++) {
    for (let c = 0; c < nCh; c++) {
      const x = clampN(channels[c][i], -1, 1);
      if (bits === 16) { v.setInt16(o, x < 0 ? Math.round(x * 32768) : Math.round(x * 32767), true); o += 2; }
      else {
        const s = x < 0 ? Math.round(x * 8388608) : Math.round(x * 8388607);
        v.setUint8(o, s & 255); v.setUint8(o + 1, (s >> 8) & 255); v.setUint8(o + 2, (s >> 16) & 255); o += 3;
      }
    }
  }
  return buf;
}

// ─── Tone generator ──────────────────────────────────────────────────────
export const WAVES = ["sine", "square", "triangle", "sawtooth"];
export function waveSample(type, phase) {
  const p = phase - Math.floor(phase); // 0..1
  switch (type) {
    case "square": return p < 0.5 ? 1 : -1;
    case "triangle": return 1 - 4 * Math.abs(p - 0.5);
    case "sawtooth": return 2 * p - 1;
    default: return Math.sin(2 * Math.PI * p);
  }
}
// A steady tone as samples, with a 10 ms fade at each end so the file does not click.
export function toneChannels({ freq = 440, type = "sine", seconds = 5, rate = 44100, volume = 0.5 }) {
  const f = clampN(asNum(freq, 440), 1, rate / 2 - 1);
  const n = Math.max(1, Math.round(clampN(asNum(seconds, 5), 0.05, 600) * rate));
  const out = new Float32Array(n), vol = clampN(asNum(volume, 0.5), 0, 1), ramp = Math.min(Math.floor(rate * 0.01), Math.floor(n / 2));
  for (let i = 0; i < n; i++) {
    let s = waveSample(type, (i * f) / rate) * vol;
    if (i < ramp) s *= i / ramp;
    else if (i >= n - ramp) s *= (n - 1 - i) / ramp;
    out[i] = s;
  }
  return [out];
}

// ─── Notes ───────────────────────────────────────────────────────────────
export const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export const midiToFreq = (midi, a4 = 440) => a4 * Math.pow(2, (midi - 69) / 12);
export function freqToNote(freq, a4 = 440) {
  const f = Number(freq);
  if (!(f > 0) || !(a4 > 0)) return null;
  const exact = 69 + 12 * Math.log2(f / a4);
  const midi = Math.round(exact);
  return { midi, name: NOTE_NAMES[((midi % 12) + 12) % 12], octave: Math.floor(midi / 12) - 1, cents: Math.round((exact - midi) * 100 * 10) / 10, freq: midiToFreq(midi, a4) };
}
// "A4", "c#3", "Db5" -> MIDI number, or null.
export function parseNote(text) {
  const m = String(text || "").trim().match(/^([A-Ga-g])([#♯b♭]?)(-?\d)$/);
  if (!m) return null;
  const acc = m[2] === "#" || m[2] === "♯" ? 1 : m[2] ? -1 : 0;
  return 12 * (Number(m[3]) + 1) + SEMI[m[1].toUpperCase()] + acc;
}
export const noteLabel = (midi) => `${NOTE_NAMES[((midi % 12) + 12) % 12]}${Math.floor(midi / 12) - 1}`;
export const SPEED_OF_SOUND = 343; // metres per second in air at 20 °C
export const wavelengthM = (freq) => SPEED_OF_SOUND / freq;

export const TUNINGS = [
  { id: "guitar", name: "Guitar (standard)", notes: ["E2", "A2", "D3", "G3", "B3", "E4"] },
  { id: "guitar-drop-d", name: "Guitar (drop D)", notes: ["D2", "A2", "D3", "G3", "B3", "E4"] },
  { id: "bass", name: "Bass (4 string)", notes: ["E1", "A1", "D2", "G2"] },
  { id: "ukulele", name: "Ukulele", notes: ["G4", "C4", "E4", "A4"] },
  { id: "violin", name: "Violin", notes: ["G3", "D4", "A4", "E5"] },
  { id: "chromatic", name: "Any note (chromatic)", notes: [] },
];

// Find the pitch of a short stretch of sound (YIN method). Returns Hz, or null when the sound is too quiet or has no clear pitch.
export function detectPitch(buf, rate, { minFreq = 40, maxFreq = 1500, threshold = 0.12, gate = 0.008 } = {}) {
  const n = buf.length;
  let sum = 0;
  for (let i = 0; i < n; i++) sum += buf[i] * buf[i];
  if (Math.sqrt(sum / n) < gate) return null;
  const maxTau = Math.min(Math.floor(rate / minFreq), Math.floor(n / 2));
  const minTau = Math.max(2, Math.floor(rate / maxFreq));
  const W = n - maxTau;
  if (W < 32 || maxTau <= minTau + 2) return null;
  const d = new Float32Array(maxTau + 1);
  for (let tau = 1; tau <= maxTau; tau++) {
    let s = 0;
    for (let j = 0; j < W; j++) { const x = buf[j] - buf[j + tau]; s += x * x; }
    d[tau] = s;
  }
  const cm = new Float32Array(maxTau + 1);
  cm[0] = 1;
  let run = 0;
  for (let tau = 1; tau <= maxTau; tau++) { run += d[tau]; cm[tau] = run === 0 ? 1 : (d[tau] * tau) / run; }
  let tau = -1;
  for (let t = minTau; t < maxTau; t++) {
    if (cm[t] < threshold) { while (t + 1 < maxTau && cm[t + 1] < cm[t]) t++; tau = t; break; }
  }
  if (tau < 0) return null;
  let better = tau;
  if (tau > 1 && tau < maxTau) { // parabolic refinement between the neighbouring lags
    const a = cm[tau - 1], b = cm[tau], c = cm[tau + 1], den = a - 2 * b + c;
    if (den !== 0) better = tau + (a - c) / (2 * den);
  }
  return rate / better;
}

// ─── Tempo ───────────────────────────────────────────────────────────────
export function tempoName(bpm) {
  const b = asNum(bpm);
  if (b < 40) return "Grave";
  if (b < 60) return "Largo";
  if (b < 66) return "Larghetto";
  if (b < 76) return "Adagio";
  if (b < 108) return "Andante";
  if (b < 120) return "Moderato";
  if (b < 156) return "Allegro";
  if (b < 176) return "Vivace";
  if (b < 200) return "Presto";
  return "Prestissimo";
}
// Tap tempo: average gap between the most recent taps (times in milliseconds).
export function bpmFromTaps(times, maxTaps = 8) {
  const t = times.slice(-Math.max(2, maxTaps));
  if (t.length < 2) return null;
  const avg = (t[t.length - 1] - t[0]) / (t.length - 1);
  return avg > 0 ? { bpm: 60000 / avg, taps: t.length } : null;
}
// Length of common note values at a tempo, in milliseconds, as used for delay and reverb times.
export function noteLengths(bpm) {
  const quarter = 60000 / bpm;
  return [["1/1", 4], ["1/2", 2], ["1/4", 1], ["1/8", 0.5], ["1/16", 0.25], ["1/32", 0.125]].map(([label, q]) => ({
    label, straight: q * quarter, dotted: q * quarter * 1.5, triplet: (q * quarter * 2) / 3,
  }));
}
