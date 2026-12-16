// Data and rules for the QubitTools sleep sound tools. Pure functions, no sound: the tools play these with Tone.js.
import { scaleNotes } from "./music.js";

// ─── Sound layers ────────────────────────────────────────────────────────
export const LAYERS = [
  { id: "rain", name: "Rain" },
  { id: "thunder", name: "Thunder" },
  { id: "ocean", name: "Ocean waves" },
  { id: "wind", name: "Wind" },
  { id: "fire", name: "Fireplace" },
  { id: "crickets", name: "Crickets" },
  { id: "fan", name: "Fan" },
  { id: "white", name: "White noise" },
  { id: "pink", name: "Pink noise" },
  { id: "brown", name: "Brown noise" },
];
export const layerById = (id) => LAYERS.find((l) => l.id === id) || null;

// Ready-made mixes. Levels are 0 to 1.
export const MIXER_PRESETS = [
  { id: "rainy-night", name: "Rainy night", levels: { rain: 0.7, thunder: 0.25, wind: 0.2, crickets: 0 } },
  { id: "ocean-calm", name: "Calm ocean", levels: { ocean: 0.75, wind: 0.15 } },
  { id: "campfire", name: "Campfire", levels: { fire: 0.7, crickets: 0.3, wind: 0.1 } },
  { id: "night-forest", name: "Night forest", levels: { crickets: 0.55, wind: 0.3, brown: 0.15 } },
  { id: "deep-sleep", name: "Deep sleep", levels: { brown: 0.6, fan: 0.25 } },
  { id: "storm", name: "Storm", levels: { rain: 0.85, thunder: 0.6, wind: 0.5 } },
];
export const presetLevels = (preset) => Object.fromEntries(LAYERS.map((l) => [l.id, clamp01((preset && preset.levels && preset.levels[l.id]) || 0)]));
export const clamp01 = (n) => (Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0);
export const countActive = (levels) => LAYERS.filter((l) => (levels && levels[l.id]) > 0.001).length;

// ─── Sleep timer ─────────────────────────────────────────────────────────
export const TIMER_OPTIONS = [0, 15, 30, 45, 60, 90, 120, 480]; // minutes, 0 = keep playing
export const timerLabel = (m) => (m === 0 ? "Off" : m >= 60 ? `${m / 60} h` : `${m} min`);
// The sound fades out over the last part of the timer: a tenth of it, but never under 5 seconds or over 60.
export function fadeSeconds(totalSeconds) {
  if (!(totalSeconds > 0)) return 0;
  return Math.min(totalSeconds, Math.min(60, Math.max(5, totalSeconds / 10)));
}
export function formatCountdown(seconds) {
  const s = Math.max(0, Math.ceil(Number.isFinite(seconds) ? seconds : 0));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  const two = (n) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${two(m)}:${two(r)}` : `${m}:${two(r)}`;
}
// Where a timer started at startMs stands at nowMs. fadeGain goes from 1 down to 0 across the fade.
export function timerState(startMs, minutes, nowMs) {
  if (!(minutes > 0)) return { active: false, remaining: Infinity, fading: false, fadeGain: 1, done: false };
  const total = minutes * 60;
  const left = Math.max(0, total - (nowMs - startMs) / 1000);
  const fade = fadeSeconds(total);
  const fading = left < fade;
  return { active: true, remaining: left, fading, fadeGain: fading ? left / fade : 1, done: left <= 0 };
}

// ─── Binaural beats ──────────────────────────────────────────────────────
export const BINAURAL_PRESETS = [
  { id: "deep", name: "Deep sleep", beat: 2, carrier: 150, about: "Slow delta beat, 2 Hz" },
  { id: "drift", name: "Drifting off", beat: 4, carrier: 180, about: "Low theta beat, 4 Hz" },
  { id: "relax", name: "Relax", beat: 6, carrier: 200, about: "Theta beat, 6 Hz" },
  { id: "calm", name: "Calm", beat: 10, carrier: 220, about: "Alpha beat, 10 Hz" },
  { id: "focus", name: "Focus", beat: 15, carrier: 250, about: "Beta beat, 15 Hz" },
];
export const CARRIER_MIN = 80, CARRIER_MAX = 500, BEAT_MIN = 0.5, BEAT_MAX = 30;
export const clamp = (n, lo, hi) => (Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : lo);
// The two tones: the left ear hears the carrier, the right ear hears the carrier plus the beat.
export function binauralFreqs(carrier, beat) {
  const c = clamp(carrier, CARRIER_MIN, CARRIER_MAX), b = clamp(beat, BEAT_MIN, BEAT_MAX);
  return { left: c, right: Math.round((c + b) * 100) / 100, beat: b };
}
export function brainwaveBand(beat) {
  if (beat < 4) return "Delta";
  if (beat < 8) return "Theta";
  if (beat < 13) return "Alpha";
  return "Beta";
}

// ─── Lullaby music box ───────────────────────────────────────────────────
export const LULLABY_SCALES = [
  { id: "major-pentatonic", name: "Soft major" },
  { id: "minor-pentatonic", name: "Dreamy minor" },
];
export const LULLABY_KEYS = ["C", "D", "F", "G", "A"];
// Seeded random numbers, so a melody can be repeated in a test.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// Every note of the scale between two MIDI numbers, low to high.
export function scaleMidiRange(root, scaleId, lo, hi) {
  const pcs = new Set(scaleNotes(root, scaleId).map((n) => n.pc));
  const out = [];
  for (let m = Math.ceil(lo); m <= hi; m++) if (pcs.has(((m % 12) + 12) % 12)) out.push(m);
  return out;
}
// The next note index in a gentle melody: mostly one step up or down, now and then a rest or a small leap.
export function nextIndex(prev, size, rng) {
  const r = rng();
  let d;
  if (r < 0.34) d = 1;
  else if (r < 0.68) d = -1;
  else if (r < 0.78) d = 0;
  else if (r < 0.86) d = 2;
  else if (r < 0.94) d = -2;
  else if (r < 0.97) d = 3;
  else d = -3;
  let n = prev + d;
  if (n < 0) n = -n; // bounce off the bottom
  if (n > size - 1) n = 2 * (size - 1) - n; // and the top
  return Math.min(size - 1, Math.max(0, n));
}
// A melody of `steps` notes. density is the chance each step sounds (0 to 1), a rest is null.
export function lullabyMelody(notes, steps, density, rng, startIndex) {
  const size = notes.length;
  if (!size) return [];
  let ix = startIndex == null ? Math.floor(size / 2) : Math.min(size - 1, Math.max(0, startIndex));
  const out = [];
  for (let i = 0; i < steps; i++) {
    const sounding = rng() < clamp(density, 0, 1);
    ix = nextIndex(ix, size, rng);
    out.push(sounding ? notes[ix] : null);
  }
  return out;
}

// ─── Breathing ───────────────────────────────────────────────────────────
export const BREATH_PATTERNS = [
  { id: "478", name: "4-7-8", steps: [4, 7, 8, 0], about: "Breathe in 4, hold 7, breathe out 8" },
  { id: "box", name: "Box 4-4-4-4", steps: [4, 4, 4, 4], about: "In, hold, out, hold, four each" },
  { id: "calm", name: "Slow 4-6", steps: [4, 0, 6, 0], about: "Breathe in 4, out 6" },
  { id: "even", name: "Even 5-5", steps: [5, 0, 5, 0], about: "Breathe in 5, out 5" },
];
const PHASE_NAMES = [
  { id: "inhale", label: "Breathe in" },
  { id: "hold", label: "Hold" },
  { id: "exhale", label: "Breathe out" },
  { id: "rest", label: "Hold" },
];
// The phases of one breath. A step of 0 seconds is left out.
export function phasesFor(steps) {
  return (steps || []).map((s, i) => ({ ...PHASE_NAMES[i], seconds: s })).filter((p) => p.seconds > 0);
}
export const cycleSeconds = (phases) => phases.reduce((a, p) => a + p.seconds, 0);
// What the guide shows t seconds after it started: the phase, how far through it, and which breath.
export function phaseAt(t, phases) {
  const total = cycleSeconds(phases);
  if (!(total > 0)) return null;
  const x = Math.max(0, t);
  const cycle = Math.floor(x / total);
  let into = x - cycle * total;
  for (let i = 0; i < phases.length; i++) {
    const p = phases[i];
    if (into < p.seconds) return { index: i, phase: p, into, left: p.seconds - into, progress: into / p.seconds, cycle };
    into -= p.seconds;
  }
  const last = phases[phases.length - 1];
  return { index: phases.length - 1, phase: last, into: last.seconds, left: 0, progress: 1, cycle };
}
// How big the circle is: it grows while breathing in, stays, shrinks while breathing out. 0 is small, 1 is full.
export function breathSize(t, phases) {
  const at = phaseAt(t, phases);
  if (!at) return 0;
  const id = at.phase.id;
  if (id === "inhale") return at.progress;
  if (id === "exhale") return 1 - at.progress;
  // A hold keeps the size the breath ended on: full after an inhale, empty after an exhale.
  const before = phases[(at.index + phases.length - 1) % phases.length];
  return before.id === "inhale" ? 1 : 0;
}
