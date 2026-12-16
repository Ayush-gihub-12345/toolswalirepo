// Music theory and pattern data for the QubitTools music tools. Pure functions, no sound: the tools play these with Tone.js.
import { midiToFreq, noteLabel } from "./audio.js";

const mod12 = (n) => ((n % 12) + 12) % 12;
export const SHARPS = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
export const FLATS = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
// The twelve keys as they are usually named.
export const ROOTS = ["C", "Db", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"];
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export function pcOf(name) {
  const m = String(name || "").trim().match(/^([A-Ga-g])([#b♯♭]?)$/);
  if (!m) return null;
  return mod12(PC[m[1].toUpperCase()] + (m[2] === "#" || m[2] === "♯" ? 1 : m[2] ? -1 : 0));
}

// ─── Scales ──────────────────────────────────────────────────────────────
export const SCALES = [
  { id: "major", name: "Major", steps: [0, 2, 4, 5, 7, 9, 11] },
  { id: "minor", name: "Natural minor", steps: [0, 2, 3, 5, 7, 8, 10] },
  { id: "harmonic-minor", name: "Harmonic minor", steps: [0, 2, 3, 5, 7, 8, 11] },
  { id: "melodic-minor", name: "Melodic minor", steps: [0, 2, 3, 5, 7, 9, 11] },
  { id: "dorian", name: "Dorian", steps: [0, 2, 3, 5, 7, 9, 10] },
  { id: "phrygian", name: "Phrygian", steps: [0, 1, 3, 5, 7, 8, 10] },
  { id: "lydian", name: "Lydian", steps: [0, 2, 4, 6, 7, 9, 11] },
  { id: "mixolydian", name: "Mixolydian", steps: [0, 2, 4, 5, 7, 9, 10] },
  { id: "locrian", name: "Locrian", steps: [0, 1, 3, 5, 6, 8, 10] },
  { id: "major-pentatonic", name: "Major pentatonic", steps: [0, 2, 4, 7, 9] },
  { id: "minor-pentatonic", name: "Minor pentatonic", steps: [0, 3, 5, 7, 10] },
  { id: "blues", name: "Blues", steps: [0, 3, 5, 6, 7, 10] },
  { id: "whole-tone", name: "Whole tone", steps: [0, 2, 4, 6, 8, 10] },
  { id: "chromatic", name: "Chromatic", steps: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] },
];
export const scaleById = (id) => SCALES.find((s) => s.id === id) || null;

const FLAT_MAJOR_KEYS = new Set([5, 10, 3, 8, 1, 6]); // F, Bb, Eb, Ab, Db, Gb
const FLAT_MINOR_KEYS = new Set([2, 7, 0, 5, 10, 3]); // D, G, C, F, Bb, Eb
// Spell notes with flats or sharps, the way a musician would write that key.
export function usesFlats(rootName, minorish) {
  const pc = pcOf(rootName);
  if (pc === null) return false;
  if (/[b♭]$/.test(rootName.trim()) && rootName.trim().length > 1) return true;
  if (/[#♯]$/.test(rootName.trim())) return false;
  return minorish ? FLAT_MINOR_KEYS.has(pc) : FLAT_MAJOR_KEYS.has(pc);
}
const spell = (pc, flats) => (flats ? FLATS : SHARPS)[mod12(pc)];

export function scaleNotes(rootName, scaleId) {
  const sc = scaleById(scaleId), r = pcOf(rootName);
  if (!sc || r === null) return [];
  const flats = usesFlats(rootName, sc.steps[2] === 3);
  return sc.steps.map((s, i) => ({ name: spell(r + s, flats), pc: mod12(r + s), degree: i + 1, step: s }));
}

// ─── Chords ──────────────────────────────────────────────────────────────
export const CHORD_TYPES = [
  { id: "maj", name: "Major", symbol: "", steps: [0, 4, 7] },
  { id: "min", name: "Minor", symbol: "m", steps: [0, 3, 7] },
  { id: "dim", name: "Diminished", symbol: "dim", steps: [0, 3, 6] },
  { id: "aug", name: "Augmented", symbol: "aug", steps: [0, 4, 8] },
  { id: "sus2", name: "Suspended 2nd", symbol: "sus2", steps: [0, 2, 7] },
  { id: "sus4", name: "Suspended 4th", symbol: "sus4", steps: [0, 5, 7] },
  { id: "6", name: "Major 6th", symbol: "6", steps: [0, 4, 7, 9] },
  { id: "maj7", name: "Major 7th", symbol: "maj7", steps: [0, 4, 7, 11] },
  { id: "min7", name: "Minor 7th", symbol: "m7", steps: [0, 3, 7, 10] },
  { id: "7", name: "Dominant 7th", symbol: "7", steps: [0, 4, 7, 10] },
  { id: "m7b5", name: "Half-diminished", symbol: "m7♭5", steps: [0, 3, 6, 10] },
  { id: "dim7", name: "Diminished 7th", symbol: "dim7", steps: [0, 3, 6, 9] },
  { id: "add9", name: "Add 9", symbol: "add9", steps: [0, 4, 7, 14] },
  { id: "9", name: "Dominant 9th", symbol: "9", steps: [0, 4, 7, 10, 14] },
];
export const chordTypeById = (id) => CHORD_TYPES.find((c) => c.id === id) || null;

export function chordNotes(rootName, typeId) {
  const t = chordTypeById(typeId), r = pcOf(rootName);
  if (!t || r === null) return [];
  const flats = usesFlats(rootName, typeId === "min" || typeId === "min7" || typeId === "dim" || typeId === "m7b5");
  return t.steps.map((s) => ({ name: spell(r + s, flats), pc: mod12(r + s), step: s }));
}
export const chordName = (rootName, typeId) => `${rootName}${chordTypeById(typeId)?.symbol ?? ""}`;
// MIDI numbers for playing a chord: a bass note an octave below, and the chord stacked upward from `octave`.
export function voiceChord(rootName, typeId, octave = 3) {
  const t = chordTypeById(typeId), r = pcOf(rootName);
  if (!t || r === null) return null;
  const root = 12 * (octave + 1) + r;
  return { bass: root - 12, notes: t.steps.map((s) => root + s) };
}

// Triads (or sevenths) built on each note of the major or natural minor scale.
const TRIAD_BY_INTERVALS = { "4,7": "maj", "3,7": "min", "3,6": "dim", "4,8": "aug" };
const SEVENTH_BY_INTERVALS = { "4,7,11": "maj7", "3,7,10": "min7", "4,7,10": "7", "3,6,10": "m7b5", "3,6,9": "dim7" };
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII"];
export function diatonicChords(rootName, mode = "major", sevenths = false) {
  const scale = scaleNotes(rootName, mode === "minor" ? "minor" : "major");
  if (!scale.length) return [];
  const steps = scale.map((n) => n.step);
  return scale.map((n, i) => {
    const at = (k) => steps[(i + k) % 7] + (i + k >= 7 ? 12 : 0);
    const iv = [0, 2, 4, ...(sevenths ? [6] : [])].map((k) => at(k) - steps[i]);
    const key = iv.slice(1).join(",");
    const type = (sevenths ? SEVENTH_BY_INTERVALS : TRIAD_BY_INTERVALS)[key];
    const lower = type === "min" || type === "dim" || type === "min7" || type === "m7b5" || type === "dim7";
    const roman = (lower ? ROMAN[i].toLowerCase() : ROMAN[i]) + (type === "dim" || type === "dim7" ? "°" : type === "aug" ? "+" : type === "m7b5" ? "ø" : "") + (type === "7" ? "7" : type === "maj7" ? "maj7" : type === "min7" ? "7" : "");
    return { degree: i + 1, roman, root: n.name, type, name: chordName(n.name, type), notes: chordNotes(n.name, type) };
  });
}

export const PROGRESSIONS = [
  { id: "pop", name: "I – V – vi – IV (pop)", mode: "major", degrees: [1, 5, 6, 4] },
  { id: "fifties", name: "I – vi – IV – V (50s)", mode: "major", degrees: [1, 6, 4, 5] },
  { id: "sad-pop", name: "vi – IV – I – V", mode: "major", degrees: [6, 4, 1, 5] },
  { id: "simple", name: "I – IV – V – I", mode: "major", degrees: [1, 4, 5, 1] },
  { id: "jazz", name: "ii – V – I (jazz, 7ths)", mode: "major", degrees: [2, 5, 1, 1], sevenths: true },
  { id: "blues", name: "12-bar blues", mode: "major", degrees: [1, 1, 1, 1, 4, 4, 1, 1, 5, 4, 1, 5], dominant: true },
  { id: "minor-epic", name: "i – VI – III – VII (minor)", mode: "minor", degrees: [1, 6, 3, 7] },
  { id: "minor-classic", name: "i – iv – v – i (minor)", mode: "minor", degrees: [1, 4, 5, 1] },
  { id: "minor-drive", name: "i – VII – VI – VII (minor)", mode: "minor", degrees: [1, 7, 6, 7] },
];
export function progressionChords(rootName, prog) {
  const base = diatonicChords(rootName, prog.mode, !!prog.sevenths);
  if (!base.length) return [];
  return prog.degrees.map((d) => {
    const c = base[d - 1];
    if (!prog.dominant) return c;
    return { ...c, type: "7", name: chordName(c.root, "7"), roman: c.roman.toUpperCase().replace("°", "") + "7", notes: chordNotes(c.root, "7") };
  });
}

// ─── Guitar ──────────────────────────────────────────────────────────────
export const GUITAR_STRINGS = [40, 45, 50, 55, 59, 64]; // E2 A2 D3 G3 B3 E4, low to high
// frets: one number per string from the low E; -1 means do not play that string.
export const GUITAR_CHORDS = [
  { name: "C", root: "C", type: "maj", frets: [-1, 3, 2, 0, 1, 0] },
  { name: "D", root: "D", type: "maj", frets: [-1, -1, 0, 2, 3, 2] },
  { name: "E", root: "E", type: "maj", frets: [0, 2, 2, 1, 0, 0] },
  { name: "F", root: "F", type: "maj", frets: [1, 3, 3, 2, 1, 1] },
  { name: "G", root: "G", type: "maj", frets: [3, 2, 0, 0, 0, 3] },
  { name: "A", root: "A", type: "maj", frets: [-1, 0, 2, 2, 2, 0] },
  { name: "B", root: "B", type: "maj", frets: [-1, 2, 4, 4, 4, 2] },
  { name: "Am", root: "A", type: "min", frets: [-1, 0, 2, 2, 1, 0] },
  { name: "Bm", root: "B", type: "min", frets: [-1, 2, 4, 4, 3, 2] },
  { name: "Dm", root: "D", type: "min", frets: [-1, -1, 0, 2, 3, 1] },
  { name: "Em", root: "E", type: "min", frets: [0, 2, 2, 0, 0, 0] },
  { name: "Fm", root: "F", type: "min", frets: [1, 3, 3, 1, 1, 1] },
  { name: "Gm", root: "G", type: "min", frets: [3, 5, 5, 3, 3, 3] },
  { name: "A7", root: "A", type: "7", frets: [-1, 0, 2, 0, 2, 0] },
  { name: "B7", root: "B", type: "7", frets: [-1, 2, 1, 2, 0, 2] },
  { name: "C7", root: "C", type: "7", frets: [-1, 3, 2, 3, 1, 0] },
  { name: "D7", root: "D", type: "7", frets: [-1, -1, 0, 2, 1, 2] },
  { name: "E7", root: "E", type: "7", frets: [0, 2, 0, 1, 0, 0] },
  { name: "G7", root: "G", type: "7", frets: [3, 2, 0, 0, 0, 1] },
  { name: "Cmaj7", root: "C", type: "maj7", frets: [-1, 3, 2, 0, 0, 0] },
  { name: "Fmaj7", root: "F", type: "maj7", frets: [-1, -1, 3, 2, 1, 0] },
  { name: "Am7", root: "A", type: "min7", frets: [-1, 0, 2, 0, 1, 0] },
  { name: "Dm7", root: "D", type: "min7", frets: [-1, -1, 0, 2, 1, 1] },
  { name: "Em7", root: "E", type: "min7", frets: [0, 2, 0, 0, 0, 0] },
  { name: "Dsus4", root: "D", type: "sus4", frets: [-1, -1, 0, 2, 3, 3] },
  { name: "Asus2", root: "A", type: "sus2", frets: [-1, 0, 2, 2, 0, 0] },
];
// The notes a shape sounds: [{ string, fret, midi }], low string first.
export function fretNotes(frets, tuning = GUITAR_STRINGS) {
  const out = [];
  frets.forEach((f, i) => { if (Number.isInteger(f) && f >= 0) out.push({ string: i, fret: f, midi: tuning[i] + f }); });
  return out;
}
export const midiName = noteLabel;

// ─── Drums ───────────────────────────────────────────────────────────────
export const DRUM_STEPS = 16;
export const DRUM_TRACKS = [
  { id: "kick", name: "Kick" },
  { id: "snare", name: "Snare" },
  { id: "clap", name: "Clap" },
  { id: "hatC", name: "Hi-hat" },
  { id: "hatO", name: "Open hat" },
  { id: "tomH", name: "High tom" },
  { id: "tomL", name: "Low tom" },
];
export const parsePattern = (s) => Array.from({ length: DRUM_STEPS }, (_, i) => s[i] === "x");
export const DRUM_PRESETS = [
  { id: "rock", name: "Rock", bpm: 110, tracks: { kick: "x.......x.x.....", snare: "....x.......x...", hatC: "x.x.x.x.x.x.x.x." } },
  { id: "hiphop", name: "Hip hop", bpm: 90, tracks: { kick: "x..x..x.....x...", snare: "....x.......x...", hatC: "x.x.x.x.x.x.x.x.", hatO: "..............x." } },
  { id: "house", name: "House", bpm: 124, tracks: { kick: "x...x...x...x...", clap: "....x.......x...", hatO: "..x...x...x...x.", hatC: "x.x.x.x.x.x.x.x." } },
  { id: "disco", name: "Disco", bpm: 118, tracks: { kick: "x...x...x...x...", snare: "....x.......x...", hatO: "..x...x...x...x.", hatC: "x.x.x.x.x.x.x.x." } },
  { id: "funk", name: "Funk", bpm: 100, tracks: { kick: "x..x..x...x..x..", snare: "....x..x.x..x...", hatC: "xxxxxxxxxxxxxxxx" } },
  { id: "trap", name: "Trap", bpm: 140, tracks: { kick: "x.........x.....", snare: "........x.......", clap: "........x.......", hatC: "x.x.x.xxx.x.x.xx" } },
  { id: "reggae", name: "Reggae (one drop)", bpm: 76, tracks: { kick: "........x.......", snare: "........x.......", hatC: "x.x.x.x.x.x.x.x." } },
];
export function presetGrid(preset) {
  const grid = {};
  for (const t of DRUM_TRACKS) grid[t.id] = parsePattern(preset.tracks[t.id] || "");
  return grid;
}
// When step `i` (0 to 15) plays, in seconds from the start. Swing pushes every second sixteenth later by a fraction of a step.
export function stepTime(i, bpm, swing = 0) {
  const step = 60 / bpm / 4;
  return i * step + (i % 2 === 1 ? Math.max(0, Math.min(0.66, swing)) * step : 0);
}

// ─── Keyboard ────────────────────────────────────────────────────────────
// The computer keys that play notes, starting at C. Black keys are on the row above.
const KEYS = "awsedftgyhujkolp;'";
export function keyToOffset(key) {
  const i = KEYS.indexOf(String(key || "").toLowerCase());
  return i < 0 || String(key).length !== 1 ? null : i;
}
export const keyToMidi = (key, octave) => { const o = keyToOffset(key); return o === null ? null : 12 * (octave + 1) + o; };
export const keyLabelFor = (offset) => (offset >= 0 && offset < KEYS.length ? KEYS[offset].toUpperCase() : "");
const BLACK = new Set([1, 3, 6, 8, 10]);
// Keys for `octaves` octaves starting at C of `octave`, plus the C that closes the last one.
export function keyboardLayout(octave, octaves) {
  const start = 12 * (octave + 1), n = octaves * 12 + 1;
  const keys = [];
  let white = 0;
  for (let i = 0; i < n; i++) {
    const midi = start + i, black = BLACK.has(i % 12);
    keys.push({ midi, black, label: noteLabel(midi), whiteIndex: black ? white - 1 : white, offset: i });
    if (!black) white++;
  }
  return { keys, whiteCount: white };
}

// ─── Theremin ────────────────────────────────────────────────────────────
// Left to right across the pad (0 to 1) maps to pitch. With `pcs` (pitch classes of a scale) the pitch snaps to the nearest scale note.
export function thereminMidi(x, lo, hi, pcs = null) {
  const m = lo + Math.max(0, Math.min(1, x)) * (hi - lo);
  if (!pcs || !pcs.length) return m;
  let best = Math.round(m), bestD = Infinity;
  for (let k = Math.floor(lo); k <= Math.ceil(hi); k++) {
    if (!pcs.includes(mod12(k))) continue;
    const d = Math.abs(k - m);
    if (d < bestD) { best = k; bestD = d; }
  }
  return best;
}
export const thereminFreq = (x, lo, hi, pcs = null, a4 = 440) => midiToFreq(thereminMidi(x, lo, hi, pcs), a4);
