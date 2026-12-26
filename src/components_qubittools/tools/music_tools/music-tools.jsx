"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Icon from "@/components/Icon";
import { ErrorNote, Field, Panel, ResultCard, Segmented, Slider, Toggle } from "../../kit.jsx";
import { loadScript } from "../../utils.js";
import { encodeWav, formatTime, midiToFreq, noteLabel } from "@/lib/qubit/audio.js";
import {
  CHORD_TYPES, DRUM_PRESETS, DRUM_STEPS, DRUM_TRACKS, GUITAR_CHORDS, GUITAR_STRINGS, PROGRESSIONS, ROOTS, SCALES, chordName, chordNotes, diatonicChords, fretNotes, keyLabelFor, keyToMidi, keyboardLayout,
  pcOf, presetGrid, progressionChords, scaleNotes, thereminFreq, thereminMidi, voiceChord,
} from "@/lib/qubit/music.js";

// Music instrument tools, played with Tone.js. The library is a self-hosted file (/vendor/qubit/Tone.js) that loads only on these tools.
// Everything is made in this browser: no recordings are used and nothing is uploaded.

const Note = ({ children }) => <p className="text-muted text-xs">{children}</p>;
const opts = (list) => list.map((v) => ({ value: v, label: v }));
const num = (v, d = 2) => (Number.isFinite(v) ? String(Number(v.toFixed(d))) : "–");

// ─── Tone.js ─────────────────────────────────────────────────────────────
async function getTone() {
  if (!window.Tone) await loadScript("/vendor/qubit/Tone.js");
  if (!window.Tone) throw new Error("The sound engine did not load.");
  return window.Tone;
}
// Loads the engine as soon as the tool opens. Sound can only start after a tap or key press, which each tool does with `begin`.
function useTone() {
  const [state, setState] = useState({ Tone: null, error: "" });
  useEffect(() => {
    let alive = true;
    getTone().then((Tone) => alive && setState({ Tone, error: "" })).catch((e) => alive && setState({ Tone: null, error: String((e && e.message) || e) }));
    return () => { alive = false; };
  }, []);
  return state;
}
const begin = async (Tone) => { if (Tone.getContext().state !== "running") await Tone.start(); };

// Each sound the tools can make. `voice` is a Tone synth and `options` are its settings.
const INSTRUMENTS = [
  { id: "piano", name: "Piano", voice: "Synth", options: { oscillator: { type: "triangle8" }, envelope: { attack: 0.005, decay: 1.4, sustain: 0.08, release: 1.4 } }, volume: -6 },
  { id: "epiano", name: "Electric piano", voice: "FMSynth", options: { harmonicity: 3.01, modulationIndex: 14, oscillator: { type: "triangle" }, envelope: { attack: 0.01, decay: 0.4, sustain: 0.2, release: 1.2 }, modulation: { type: "square" }, modulationEnvelope: { attack: 0.002, decay: 0.2, sustain: 0, release: 0.2 } }, volume: -10 },
  { id: "organ", name: "Organ", voice: "Synth", options: { oscillator: { type: "fatsine", count: 3, spread: 12 }, envelope: { attack: 0.02, decay: 0.05, sustain: 1, release: 0.25 } }, volume: -10 },
  { id: "bell", name: "Bell", voice: "FMSynth", options: { harmonicity: 8, modulationIndex: 2, oscillator: { type: "sine" }, envelope: { attack: 0.001, decay: 2, sustain: 0.02, release: 2 }, modulation: { type: "square" }, modulationEnvelope: { attack: 0.002, decay: 0.2, sustain: 0, release: 0.2 } }, volume: -12 },
  { id: "pad", name: "Soft pad", voice: "AMSynth", options: { harmonicity: 2, oscillator: { type: "sine" }, envelope: { attack: 0.8, decay: 0.5, sustain: 0.8, release: 2.5 }, modulation: { type: "square" }, modulationEnvelope: { attack: 0.5, decay: 0, sustain: 1, release: 0.5 } }, volume: -10 },
  { id: "marimba", name: "Marimba", voice: "Synth", options: { oscillator: { type: "sine3" }, envelope: { attack: 0.001, decay: 0.45, sustain: 0, release: 0.4 } }, volume: -4 },
  { id: "lead", name: "Synth lead", voice: "Synth", options: { oscillator: { type: "fatsawtooth", count: 3, spread: 20 }, envelope: { attack: 0.01, decay: 0.2, sustain: 0.6, release: 0.6 } }, volume: -14 },
];
const instrumentById = (id) => INSTRUMENTS.find((i) => i.id === id) || INSTRUMENTS[0];
const INSTRUMENT_OPTIONS = INSTRUMENTS.map((i) => ({ value: i.id, label: i.name }));

// A polyphonic instrument followed by reverb and the output. Works live, and inside Tone.Offline for saving a file.
async function buildInstrument(Tone, id, reverb = 0.2) {
  const def = instrumentById(id);
  const poly = new Tone.PolySynth(Tone[def.voice], def.options);
  poly.maxPolyphony = 24;
  poly.volume.value = def.volume;
  const rev = new Tone.Reverb({ decay: 2.4, wet: reverb });
  poly.chain(rev, Tone.getDestination());
  await rev.ready;
  return { poly, rev, dispose() { try { poly.releaseAll(); poly.dispose(); rev.dispose(); } catch {} } };
}
// Sound made inside Tone.Offline, as a WAV Blob.
async function renderWav(Tone, seconds, make) {
  const buf = await Tone.Offline(async () => { await make(); }, seconds, 2);
  const ab = buf.get();
  const channels = Array.from({ length: ab.numberOfChannels }, (_, i) => ab.getChannelData(i).slice());
  return new Blob([encodeWav(channels, ab.sampleRate, 16)], { type: "audio/wav" });
}
const useIsMounted = () => { const r = useRef(false); useEffect(() => { r.current = true; return () => { r.current = false; }; }, []); return r; };

// ─── Keyboard ────────────────────────────────────────────────────────────
function Keys({ octave, octaves, active, highlight, onDown, onUp }) {
  const { keys, whiteCount } = useMemo(() => keyboardLayout(octave, octaves), [octave, octaves]);
  const w = 100 / whiteCount;
  return (
    <div className="relative w-full select-none overflow-hidden rounded-xl border border-[var(--line-strong)] bg-[var(--surface)]" style={{ height: 180, touchAction: "none" }} role="group" aria-label="Piano keys">
      {keys.filter((k) => !k.black).map((k) => {
        const on = active.has(k.midi), hi = highlight && highlight.has(k.midi % 12), letter = keyLabelFor(k.offset);
        return (
          <button key={k.midi} type="button" aria-label={k.label} aria-pressed={on} data-midi={k.midi}
            onPointerDown={(e) => { e.preventDefault(); try { e.currentTarget.releasePointerCapture(e.pointerId); } catch {} onDown(k.midi); }}
            onPointerEnter={(e) => { if (e.buttons & 1) onDown(k.midi); }}
            onPointerUp={() => onUp(k.midi)} onPointerLeave={() => onUp(k.midi)} onPointerCancel={() => onUp(k.midi)}
            className="absolute bottom-0 top-0 flex flex-col items-center justify-end gap-0.5 border-r border-[var(--line-strong)] pb-2 text-[10px] font-semibold outline-none focus-visible:ring-2"
            style={{ left: `${k.whiteIndex * w}%`, width: `${w}%`, background: on ? "var(--tool)" : hi ? "color-mix(in srgb, var(--tool) 22%, #fff)" : "#fff", color: on ? "#fff" : "#334155" }}>
            {letter && <span className="hidden opacity-60 sm:block">{letter}</span>}
            {k.midi % 12 === 0 && <span>{k.label}</span>}
          </button>
        );
      })}
      {keys.filter((k) => k.black).map((k) => {
        const on = active.has(k.midi), hi = highlight && highlight.has(k.midi % 12), letter = keyLabelFor(k.offset);
        return (
          <button key={k.midi} type="button" aria-label={k.label} aria-pressed={on} data-midi={k.midi}
            onPointerDown={(e) => { e.preventDefault(); try { e.currentTarget.releasePointerCapture(e.pointerId); } catch {} onDown(k.midi); }}
            onPointerEnter={(e) => { if (e.buttons & 1) onDown(k.midi); }}
            onPointerUp={() => onUp(k.midi)} onPointerLeave={() => onUp(k.midi)} onPointerCancel={() => onUp(k.midi)}
            className="absolute top-0 z-10 flex items-end justify-center rounded-b-md pb-1 text-[10px] font-semibold text-white outline-none focus-visible:ring-2"
            style={{ left: `${(k.whiteIndex + 1) * w - w * 0.3}%`, width: `${w * 0.6}%`, height: "62%", background: on ? "var(--tool)" : hi ? "color-mix(in srgb, var(--tool) 65%, #000)" : "#1e293b" }}>
            {letter && <span className="hidden opacity-70 sm:block">{letter}</span>}
          </button>
        );
      })}
    </div>
  );
}
// Computer keys A W S E D F T G Y H U J K O L P ; ' play notes from C; Z and X move the octave.
function useComputerKeys({ octave, setOctave, onDown, onUp, lo = 1, hi = 7 }) {
  const held = useRef(new Map());
  const cur = useRef({});
  cur.current = { octave, onDown, onUp };
  useEffect(() => {
    const skip = (e) => { const t = e.target; return !!t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable); };
    const down = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || skip(e)) return;
      const k = e.key.toLowerCase();
      if (k === "z") { setOctave((o) => Math.max(lo, o - 1)); return; }
      if (k === "x") { setOctave((o) => Math.min(hi, o + 1)); return; }
      const m = keyToMidi(k, cur.current.octave);
      if (m === null || held.current.has(k)) return;
      held.current.set(k, m);
      cur.current.onDown(m);
    };
    const up = (e) => {
      const k = e.key.toLowerCase();
      if (!held.current.has(k)) return;
      const m = held.current.get(k);
      held.current.delete(k);
      cur.current.onUp(m);
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); };
  }, [setOctave, lo, hi]);
}
const useHeld = () => {
  const [active, setActive] = useState(() => new Set());
  const add = useCallback((m) => setActive((s) => (s.has(m) ? s : new Set(s).add(m))), []);
  const del = useCallback((m) => setActive((s) => { if (!s.has(m)) return s; const n = new Set(s); n.delete(m); return n; }), []);
  return [active, add, del, () => setActive(new Set())];
};

// ─── Virtual piano ──────────────────────────────────────────────────────
export function VirtualPiano() {
  const { Tone, error: loadError } = useTone();
  const [inst, setInst] = useState("piano");
  const [octave, setOctave] = useState(4);
  const [octaves, setOctaves] = useState(() => (typeof window !== "undefined" && window.innerWidth < 640 ? 1 : 2));
  const [reverb, setReverb] = useState(0.25);
  const [volume, setVolume] = useState(0.8);
  const [sustain, setSustain] = useState(false);
  const [active, add, del] = useHeld();
  const [error, setError] = useState("");
  const chain = useRef(null);
  const building = useRef(null);
  const cfg = useRef({});
  cfg.current = { inst, reverb, volume };
  const sustainRef = useRef(false);
  sustainRef.current = sustain;
  const sounding = useRef(new Set());

  const ensure = useCallback(async () => {
    if (chain.current) return chain.current;
    if (!Tone) return null;
    if (!building.current) building.current = (async () => {
      await begin(Tone);
      const c = await buildInstrument(Tone, cfg.current.inst, cfg.current.reverb);
      c.id = cfg.current.inst;
      chain.current = c;
      Tone.getDestination().volume.value = Tone.gainToDb(cfg.current.volume);
      return c;
    })();
    try { return await building.current; } catch (e) { building.current = null; setError(String(e.message || e)); return null; }
  }, [Tone]);
  // A different instrument: build it, and drop the old one.
  useEffect(() => {
    if (!chain.current || chain.current.id === inst) return;
    let gone = false;
    (async () => {
      const old = chain.current;
      const c = await buildInstrument(Tone, inst, cfg.current.reverb);
      c.id = inst;
      if (gone) { c.dispose(); return; }
      chain.current = c; old.dispose(); sounding.current.clear();
    })().catch((e) => setError(String(e.message || e)));
    return () => { gone = true; };
  }, [inst, Tone]);
  useEffect(() => { if (chain.current) chain.current.rev.wet.value = reverb; }, [reverb]);
  useEffect(() => { if (Tone && chain.current) Tone.getDestination().volume.value = Tone.gainToDb(volume); }, [volume, Tone]);
  useEffect(() => () => { if (chain.current) chain.current.dispose(); chain.current = null; if (Tone) Tone.getDestination().volume.value = 0; }, [Tone]);

  const noteOn = useCallback((midi) => {
    add(midi);
    ensure().then((c) => { if (c) { c.poly.triggerAttack(midiToFreq(midi)); sounding.current.add(midi); } });
  }, [ensure, add]);
  const noteOff = useCallback((midi) => {
    del(midi);
    if (sustainRef.current) return;
    const c = chain.current;
    if (c && sounding.current.has(midi)) { c.poly.triggerRelease(midiToFreq(midi)); sounding.current.delete(midi); }
  }, [del]);
  useEffect(() => { if (!sustain && chain.current) { chain.current.poly.releaseAll(); sounding.current.clear(); } }, [sustain]);
  useComputerKeys({ octave, setOctave, onDown: noteOn, onUp: noteOff });
  const maxOct = octaves === 3 ? 5 : 6;

  return (
    <div className="grid gap-4">
      <ErrorNote>{loadError || error}</ErrorNote>
      <Keys octave={octave} octaves={octaves} active={active} onDown={noteOn} onUp={noteOff} />
      <Note>Tap or click the keys, or use your keyboard: A W S E D F T G Y H U J K O L P play the notes. Z and X move the octave.</Note>
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Sound">
          <div className="grid gap-4">
            <Field label="Instrument"><Segmented label="Instrument" value={inst} onChange={setInst} options={INSTRUMENT_OPTIONS} /></Field>
            <Field label="Reverb"><Slider value={reverb} onChange={setReverb} min={0} max={0.8} step={0.01} format={(v) => `${Math.round(v * 100)}%`} /></Field>
            <Field label="Volume"><Slider value={volume} onChange={setVolume} min={0.05} max={1} step={0.01} format={(v) => `${Math.round(v * 100)}%`} /></Field>
            <Toggle checked={sustain} onChange={setSustain}>Sustain: keep notes ringing after you let go</Toggle>
          </div>
        </Panel>
        <Panel title="Keys">
          <div className="grid gap-4">
            <Field label="Lowest octave"><Slider value={octave} onChange={(v) => setOctave(Math.min(v, maxOct))} min={1} max={maxOct} format={(v) => `C${v}`} /></Field>
            <Field label="Octaves shown"><Segmented label="Octaves shown" value={octaves} onChange={(v) => { setOctaves(v); setOctave((o) => Math.min(o, v === 3 ? 5 : 6)); }} options={[{ value: 1, label: "1" }, { value: 2, label: "2" }, { value: 3, label: "3" }]} /></Field>
          </div>
        </Panel>
      </div>
    </div>
  );
}

// ─── Synthesizer ────────────────────────────────────────────────────────
const SYNTH_PRESETS = [
  { name: "Soft pad", wave: "sine", a: 0.8, d: 0.4, s: 0.8, r: 2, cutoff: 3000, res: 1, delay: 0.15, reverb: 0.4 },
  { name: "Pluck", wave: "triangle", a: 0.002, d: 0.25, s: 0, r: 0.3, cutoff: 5000, res: 2, delay: 0.2, reverb: 0.2 },
  { name: "Bass", wave: "sawtooth", a: 0.005, d: 0.2, s: 0.5, r: 0.15, cutoff: 700, res: 4, delay: 0, reverb: 0.05 },
  { name: "Lead", wave: "square", a: 0.01, d: 0.15, s: 0.6, r: 0.3, cutoff: 6000, res: 3, delay: 0.3, reverb: 0.25 },
];
export function Synthesizer() {
  const { Tone, error: loadError } = useTone();
  const [p, setP] = useState({ wave: "sawtooth", a: 0.02, d: 0.3, s: 0.5, r: 0.6, cutoff: 2500, res: 2, delay: 0.1, reverb: 0.2, volume: 0.7 });
  const [octave, setOctave] = useState(3);
  const [octaves, setOctaves] = useState(() => (typeof window !== "undefined" && window.innerWidth < 640 ? 1 : 2));
  const [active, add, del] = useHeld();
  const [error, setError] = useState("");
  const chain = useRef(null);
  const building = useRef(null);
  const pr = useRef(p);
  pr.current = p;
  const apply = useCallback((c, v) => {
    c.poly.set({ oscillator: { type: v.wave }, envelope: { attack: v.a, decay: v.d, sustain: v.s, release: v.r } });
    c.filter.frequency.value = v.cutoff; c.filter.Q.value = v.res; c.delay.wet.value = v.delay; c.rev.wet.value = v.reverb;
    c.Tone.getDestination().volume.value = c.Tone.gainToDb(v.volume);
  }, []);
  const ensure = useCallback(async () => {
    if (chain.current) return chain.current;
    if (!Tone) return null;
    if (!building.current) building.current = (async () => {
      await begin(Tone);
      const poly = new Tone.PolySynth(Tone.Synth);
      poly.maxPolyphony = 16; poly.volume.value = -10;
      const filter = new Tone.Filter(2500, "lowpass", -24), delay = new Tone.FeedbackDelay("8n.", 0.35), rev = new Tone.Reverb({ decay: 2.5, wet: 0.2 });
      poly.chain(filter, delay, rev, Tone.getDestination());
      await rev.ready;
      const c = { Tone, poly, filter, delay, rev, dispose() { try { poly.releaseAll(); poly.dispose(); filter.dispose(); delay.dispose(); rev.dispose(); } catch {} } };
      apply(c, pr.current);
      chain.current = c;
      return c;
    })();
    try { return await building.current; } catch (e) { building.current = null; setError(String(e.message || e)); return null; }
  }, [Tone, apply]);
  useEffect(() => { if (chain.current) apply(chain.current, p); }, [p, apply]);
  useEffect(() => () => { if (chain.current) chain.current.dispose(); chain.current = null; if (Tone) Tone.getDestination().volume.value = 0; }, [Tone]);
  const noteOn = useCallback((m) => { add(m); ensure().then((c) => c && c.poly.triggerAttack(midiToFreq(m))); }, [ensure, add]);
  const noteOff = useCallback((m) => { del(m); chain.current && chain.current.poly.triggerRelease(midiToFreq(m)); }, [del]);
  useComputerKeys({ octave, setOctave, onDown: noteOn, onUp: noteOff });
  const set = (k) => (v) => setP((x) => ({ ...x, [k]: v }));
  const sec = (v) => `${num(v)}s`;
  return (
    <div className="grid gap-4">
      <ErrorNote>{loadError || error}</ErrorNote>
      <Keys octave={octave} octaves={octaves} active={active} onDown={noteOn} onUp={noteOff} />
      <Note>Play with the keys on screen or your keyboard: A W S E D F T G Y H U J K O L P. Z and X move the octave.</Note>
      <div className="flex flex-wrap gap-2">{SYNTH_PRESETS.map((s) => <button key={s.name} type="button" className="pill" onClick={() => setP((x) => ({ ...x, wave: s.wave, a: s.a, d: s.d, s: s.s, r: s.r, cutoff: s.cutoff, res: s.res, delay: s.delay, reverb: s.reverb }))}>{s.name}</button>)}</div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Oscillator and shape">
          <div className="grid gap-4">
            <Field label="Wave"><Segmented label="Wave" value={p.wave} onChange={set("wave")} options={opts(["sine", "triangle", "square", "sawtooth"])} /></Field>
            <Field label="Attack (how fast it starts)"><Slider value={p.a} onChange={set("a")} min={0.001} max={2} step={0.001} format={sec} /></Field>
            <Field label="Decay"><Slider value={p.d} onChange={set("d")} min={0.01} max={2} step={0.01} format={sec} /></Field>
            <Field label="Sustain (level while held)"><Slider value={p.s} onChange={set("s")} min={0} max={1} step={0.01} format={(v) => `${Math.round(v * 100)}%`} /></Field>
            <Field label="Release (fade after letting go)"><Slider value={p.r} onChange={set("r")} min={0.01} max={4} step={0.01} format={sec} /></Field>
          </div>
        </Panel>
        <Panel title="Filter and effects">
          <div className="grid gap-4">
            <Field label="Filter cutoff"><Slider value={p.cutoff} onChange={set("cutoff")} min={100} max={12000} step={50} format={(v) => `${v} Hz`} /></Field>
            <Field label="Filter resonance"><Slider value={p.res} onChange={set("res")} min={0.5} max={15} step={0.1} format={(v) => num(v, 1)} /></Field>
            <Field label="Echo"><Slider value={p.delay} onChange={set("delay")} min={0} max={0.8} step={0.01} format={(v) => `${Math.round(v * 100)}%`} /></Field>
            <Field label="Reverb"><Slider value={p.reverb} onChange={set("reverb")} min={0} max={0.8} step={0.01} format={(v) => `${Math.round(v * 100)}%`} /></Field>
            <Field label="Volume"><Slider value={p.volume} onChange={set("volume")} min={0.05} max={1} step={0.01} format={(v) => `${Math.round(v * 100)}%`} /></Field>
            <Field label="Lowest octave"><Slider value={octave} onChange={setOctave} min={1} max={6} format={(v) => `C${v}`} /></Field>
            <Field label="Octaves shown"><Segmented label="Octaves shown" value={octaves} onChange={setOctaves} options={[{ value: 1, label: "1" }, { value: 2, label: "2" }, { value: 3, label: "3" }]} /></Field>
          </div>
        </Panel>
      </div>
    </div>
  );
}

// ─── Drum machine ───────────────────────────────────────────────────────
const DRUM_LEVEL = { kick: 0, snare: -8, clap: -8, hatC: -22, hatO: -22, tomH: -6, tomL: -6 };
// The seven drum sounds, made from synthesisers. Each has hit(time).
function buildDrums(Tone) {
  const nodes = [];
  const keep = (n) => { nodes.push(n); return n; };
  const out = keep(new Tone.Limiter(-2).toDestination()); // stops loud hits from clipping
  const kick = keep(new Tone.MembraneSynth({ pitchDecay: 0.05, octaves: 8, oscillator: { type: "sine" }, envelope: { attack: 0.001, decay: 0.35, sustain: 0, release: 0.1 } }).connect(out));
  const snareHp = keep(new Tone.Filter(1500, "highpass").connect(out));
  const snare = keep(new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.17, sustain: 0 } }).connect(snareHp));
  const snareBody = keep(new Tone.MembraneSynth({ pitchDecay: 0.02, octaves: 2, envelope: { attack: 0.001, decay: 0.12, sustain: 0 } }).connect(out));
  const clapBp = keep(new Tone.Filter(1400, "bandpass").connect(out));
  const clap = keep(new Tone.NoiseSynth({ noise: { type: "pink" }, envelope: { attack: 0.001, decay: 0.1, sustain: 0 } }).connect(clapBp));
  const hatC = keep(new Tone.MetalSynth({ envelope: { attack: 0.001, decay: 0.05, release: 0.01 }, harmonicity: 5.1, modulationIndex: 32, resonance: 5000, octaves: 1.5 }).connect(out));
  const hatO = keep(new Tone.MetalSynth({ envelope: { attack: 0.001, decay: 0.3, release: 0.1 }, harmonicity: 5.1, modulationIndex: 32, resonance: 5000, octaves: 1.5 }).connect(out));
  const tomH = keep(new Tone.MembraneSynth({ pitchDecay: 0.08, octaves: 3, envelope: { attack: 0.001, decay: 0.25, sustain: 0 } }).connect(out));
  const tomL = keep(new Tone.MembraneSynth({ pitchDecay: 0.08, octaves: 3, envelope: { attack: 0.001, decay: 0.3, sustain: 0 } }).connect(out));
  kick.volume.value = DRUM_LEVEL.kick; snare.volume.value = DRUM_LEVEL.snare; snareBody.volume.value = DRUM_LEVEL.snare; clap.volume.value = DRUM_LEVEL.clap;
  hatC.volume.value = DRUM_LEVEL.hatC; hatO.volume.value = DRUM_LEVEL.hatO; tomH.volume.value = DRUM_LEVEL.tomH; tomL.volume.value = DRUM_LEVEL.tomL;
  hatC.frequency.value = 250; hatO.frequency.value = 250;
  return {
    hit: {
      kick: (t) => kick.triggerAttackRelease("C1", 0.3, t),
      snare: (t) => { snare.triggerAttackRelease(0.15, t); snareBody.triggerAttackRelease("E3", 0.1, t); },
      clap: (t) => { clap.triggerAttackRelease(0.05, t); clap.triggerAttackRelease(0.09, t + 0.015); },
      hatC: (t) => hatC.triggerAttackRelease("C5", 0.05, t, 0.7),
      hatO: (t) => hatO.triggerAttackRelease("C5", 0.25, t, 0.7),
      tomH: (t) => tomH.triggerAttackRelease("G2", 0.2, t),
      tomL: (t) => tomL.triggerAttackRelease("D2", 0.25, t),
    },
    dispose() { nodes.forEach((n) => { try { n.dispose(); } catch {} }); },
  };
}
const stepSeconds = (bpm) => 60 / bpm / 4;
const swingOffset = (step, bpm, swing) => (step % 2 === 1 ? Math.min(0.66, swing) * stepSeconds(bpm) : 0);

export function DrumMachine() {
  const { Tone, error: loadError } = useTone();
  const first = DRUM_PRESETS[0];
  const [grid, setGrid] = useState(() => presetGrid(first));
  const [bpm, setBpm] = useState(first.bpm);
  const [swing, setSwing] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [muted, setMuted] = useState({});
  const [running, setRunning] = useState(false);
  const [step, setStep] = useState(-1);
  const [bars, setBars] = useState(2);
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const drums = useRef(null);
  const loop = useRef(null);
  const cfg = useRef({});
  cfg.current = { grid, bpm, swing, muted };
  const alive = useIsMounted();

  const stop = useCallback(() => {
    if (Tone && loop.current !== null) { Tone.getTransport().stop(); Tone.getTransport().clear(loop.current); }
    loop.current = null;
    if (alive.current) { setRunning(false); setStep(-1); }
  }, [Tone, alive]);
  const start = async () => {
    try {
      await begin(Tone);
      if (!drums.current) drums.current = buildDrums(Tone);
      const tr = Tone.getTransport();
      tr.bpm.value = cfg.current.bpm;
      let n = 0;
      loop.current = tr.scheduleRepeat((time) => {
        const i = n % DRUM_STEPS; n++;
        const { grid: g, bpm: b, swing: sw, muted: mu } = cfg.current;
        const at = time + swingOffset(i, b, sw);
        for (const t of DRUM_TRACKS) if (g[t.id][i] && !mu[t.id]) drums.current.hit[t.id](at);
        Tone.getDraw().schedule(() => alive.current && setStep(i), at);
      }, "16n");
      tr.start();
      setRunning(true); setError("");
    } catch (e) { setError(String((e && e.message) || e)); }
  };
  useEffect(() => { if (Tone) Tone.getTransport().bpm.value = bpm; }, [bpm, Tone]);
  useEffect(() => { if (Tone) Tone.getDestination().volume.value = Tone.gainToDb(volume); }, [volume, Tone]);
  useEffect(() => () => { stop(); if (drums.current) { drums.current.dispose(); drums.current = null; } if (Tone) Tone.getDestination().volume.value = 0; }, [Tone, stop]);

  const toggle = (id, i) => { setFile(null); setGrid((g) => ({ ...g, [id]: g[id].map((v, k) => (k === i ? !v : v)) })); };
  const usePreset = (p) => { setFile(null); setGrid(presetGrid(p)); setBpm(p.bpm); };
  const clear = () => { setFile(null); setGrid(Object.fromEntries(DRUM_TRACKS.map((t) => [t.id, Array(DRUM_STEPS).fill(false)]))); };
  const save = async () => {
    setBusy(true); setError(""); setFile(null);
    try {
      const { grid: g, bpm: b, swing: sw, muted: mu } = cfg.current;
      const seconds = bars * DRUM_STEPS * stepSeconds(b) + 1.2;
      const blob = await renderWav(Tone, seconds, async () => {
        const d = buildDrums(Tone);
        Tone.getDestination().volume.value = Tone.gainToDb(volume);
        for (let k = 0; k < bars * DRUM_STEPS; k++) {
          const i = k % DRUM_STEPS, at = k * stepSeconds(b) + swingOffset(i, b, sw);
          for (const t of DRUM_TRACKS) if (g[t.id][i] && !mu[t.id]) d.hit[t.id](at);
        }
      });
      setFile({ blob, name: `drum-loop-${Math.round(b)}bpm.wav`, extra: formatTime(seconds) });
    } catch (e) { setError(String((e && e.message) || e)); }
    setBusy(false);
  };
  return (
    <div className="grid gap-4">
      <ErrorNote>{loadError || error}</ErrorNote>
      <Panel title="Pattern">
        <div className="grid gap-4">
          <div className="flex flex-wrap gap-2">{DRUM_PRESETS.map((p) => <button key={p.id} type="button" className="pill" onClick={() => usePreset(p)}>{p.name}</button>)}<button type="button" className="pill" onClick={clear}>Clear</button></div>
          {DRUM_TRACKS.map((t) => (
            <div key={t.id} className="grid gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold">{t.name}</span>
                <label className="text-muted flex items-center gap-1.5 text-xs"><input type="checkbox" className="accent-[var(--tool)]" checked={!!muted[t.id]} onChange={(e) => setMuted((m) => ({ ...m, [t.id]: e.target.checked }))} aria-label={`Mute ${t.name}`} /> Mute</label>
              </div>
              <div className="grid grid-cols-8 gap-1 sm:[grid-template-columns:repeat(16,minmax(0,1fr))]">
                {grid[t.id].map((on, i) => (
                  <button key={i} type="button" aria-label={`${t.name} step ${i + 1}`} aria-pressed={on} onClick={() => toggle(t.id, i)}
                    className="h-9 rounded-md border transition-colors sm:h-8"
                    style={{ background: on ? "var(--tool)" : Math.floor(i / 4) % 2 ? "var(--surface-2)" : "var(--surface-3)", borderColor: step === i ? "var(--fg)" : "var(--line)", borderWidth: step === i ? 2 : 1, opacity: muted[t.id] ? 0.45 : 1 }} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </Panel>
      <Panel title="Play">
        <div className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Tempo"><Slider value={bpm} onChange={setBpm} min={60} max={200} format={(v) => `${v} BPM`} /></Field>
            <Field label="Swing" hint="Pushes every second step later."><Slider value={swing} onChange={setSwing} min={0} max={0.66} step={0.01} format={(v) => `${Math.round((v / 0.66) * 100)}%`} /></Field>
            <Field label="Volume"><Slider value={volume} onChange={setVolume} min={0.05} max={1} step={0.01} format={(v) => `${Math.round(v * 100)}%`} /></Field>
          </div>
          <div><button type="button" className="btn btn-primary btn-lg min-w-[10rem]" onClick={running ? stop : start} disabled={!Tone}><Icon name={running ? "pause" : "play"} size={18} /> {running ? "Stop" : "Play"}</button></div>
        </div>
      </Panel>
      <Panel title="Save as a file">
        <div className="grid gap-4">
          <Field label="Length"><Segmented label="Bars to save" value={bars} onChange={setBars} options={[{ value: 1, label: "1 bar" }, { value: 2, label: "2 bars" }, { value: 4, label: "4 bars" }, { value: 8, label: "8 bars" }]} /></Field>
          <div><button type="button" className="btn btn-soft" onClick={save} disabled={!Tone || busy}>{busy ? "Making the file…" : "Make WAV file"}</button></div>
          {file && <ResultCard title="Your beat is ready" files={[file]} />}
        </div>
      </Panel>
    </div>
  );
}

// ─── Virtual guitar ─────────────────────────────────────────────────────
const STRING_NAMES = ["E", "A", "D", "G", "B", "e"];
function ChordDiagram({ frets }) {
  const maxFret = Math.max(4, ...frets.filter((f) => f > 0));
  const base = maxFret > 5 ? Math.min(...frets.filter((f) => f > 0)) : 1;
  const sx = (s) => 20 + s * 20, fy = (f) => 22 + (f - base + 0.5) * 22;
  return (
    <svg viewBox="0 0 140 142" className="mx-auto h-36 w-auto" role="img" aria-label={`Chord shape, frets ${frets.map((f) => (f < 0 ? "x" : f)).join(" ")}`}>
      {Array.from({ length: 6 }, (_, s) => <line key={s} x1={sx(s)} x2={sx(s)} y1={22} y2={22 + 5 * 22} stroke="currentColor" strokeOpacity="0.5" />)}
      {Array.from({ length: 6 }, (_, f) => <line key={f} x1={20} x2={120} y1={22 + f * 22} y2={22 + f * 22} stroke="currentColor" strokeOpacity={f === 0 && base === 1 ? 1 : 0.5} strokeWidth={f === 0 && base === 1 ? 3 : 1} />)}
      {base > 1 && <text x="126" y="38" fontSize="10" fill="currentColor">{base}fr</text>}
      {frets.map((f, s) => f < 0 ? <text key={s} x={sx(s)} y="14" fontSize="11" textAnchor="middle" fill="currentColor">×</text>
        : f === 0 ? <circle key={s} cx={sx(s)} cy="10" r="4" fill="none" stroke="currentColor" />
        : <circle key={s} cx={sx(s)} cy={fy(f)} r="7" fill="var(--tool)" />)}
      {STRING_NAMES.map((n, s) => <text key={s} x={sx(s)} y="138" fontSize="10" textAnchor="middle" fill="currentColor" fillOpacity="0.7">{n}</text>)}
    </svg>
  );
}
export function VirtualGuitar() {
  const { Tone, error: loadError } = useTone();
  const [chordIx, setChordIx] = useState(10); // Em
  const [spread, setSpread] = useState(35);
  const [reverb, setReverb] = useState(0.2);
  const [error, setError] = useState("");
  const chain = useRef(null);
  const building = useRef(null);
  const chord = GUITAR_CHORDS[chordIx];
  const notes = useMemo(() => fretNotes(chord.frets), [chord]);
  const ensure = useCallback(async () => {
    if (chain.current) return chain.current;
    if (!Tone) return null;
    if (!building.current) building.current = (async () => {
      await begin(Tone);
      const rev = new Tone.Reverb({ decay: 1.8, wet: 0.2 });
      const strings = GUITAR_STRINGS.map(() => new Tone.PluckSynth({ attackNoise: 1.4, dampening: 3800, resonance: 0.97 }));
      strings.forEach((s) => { s.volume.value = -4; s.connect(rev); });
      rev.toDestination();
      await rev.ready;
      chain.current = { strings, rev, dispose() { try { strings.forEach((s) => s.dispose()); rev.dispose(); } catch {} } };
      return chain.current;
    })();
    try { return await building.current; } catch (e) { building.current = null; setError(String(e.message || e)); return null; }
  }, [Tone]);
  useEffect(() => { if (chain.current) chain.current.rev.wet.value = reverb; }, [reverb]);
  useEffect(() => () => { if (chain.current) chain.current.dispose(); chain.current = null; }, []);
  const pluck = async (list, gap) => {
    const c = await ensure();
    if (!c) return;
    const t0 = Tone.now() + 0.03;
    list.forEach((n, i) => c.strings[n.string].triggerAttack(Tone.Frequency(n.midi, "midi").toNote(), t0 + (i * gap) / 1000));
  };
  const strum = (dir) => pluck(dir === "down" ? notes : [...notes].reverse(), spread);
  const byString = (s) => notes.find((n) => n.string === s);
  return (
    <div className="grid gap-4">
      <ErrorNote>{loadError || error}</ErrorNote>
      <Panel title={`Chord: ${chord.name}`} out>
        <div className="grid gap-4 sm:grid-cols-[10rem_1fr] sm:items-center">
          <ChordDiagram frets={chord.frets} />
          <div className="grid gap-3">
            <p className="text-muted text-sm">Frets from the low E string: <span className="font-mono">{chord.frets.map((f) => (f < 0 ? "x" : f)).join(" ")}</span></p>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn btn-primary" onClick={() => strum("down")} disabled={!Tone}>Strum down ↓</button>
              <button type="button" className="btn btn-soft" onClick={() => strum("up")} disabled={!Tone}>Strum up ↑</button>
            </div>
            <div className="grid grid-cols-6 gap-1.5" role="group" aria-label="Strings">
              {STRING_NAMES.map((n, s) => { const f = byString(s); return (
                <button key={s} type="button" className="btn btn-soft btn-sm !px-1" disabled={!f || !Tone} onClick={() => f && pluck([f], 0)} aria-label={`Pluck string ${n}${f ? "" : ", muted"}`}>
                  <span className="grid leading-tight"><span className="font-bold">{n}</span><span className="text-muted text-[10px]">{f ? noteLabel(f.midi) : "×"}</span></span>
                </button>); })}
            </div>
          </div>
        </div>
      </Panel>
      <Panel title="Chords">
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Chord">
          {GUITAR_CHORDS.map((g, i) => <button key={g.name} type="button" role="radio" aria-checked={i === chordIx} data-active={i === chordIx} className="pill" onClick={() => { setChordIx(i); }}>{g.name}</button>)}
        </div>
      </Panel>
      <Panel title="Sound">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Strum speed" hint="Time between strings. Smaller is a faster strum."><Slider value={spread} onChange={setSpread} min={5} max={90} format={(v) => `${v} ms`} /></Field>
          <Field label="Reverb"><Slider value={reverb} onChange={setReverb} min={0} max={0.7} step={0.01} format={(v) => `${Math.round(v * 100)}%`} /></Field>
        </div>
        <Note>A plucked-string sound made by Tone.js, in standard tuning (E A D G B E). It sounds like a nylon string, not a studio recording.</Note>
      </Panel>
    </div>
  );
}

// ─── Chord progression player ───────────────────────────────────────────
export function ChordPlayer() {
  const { Tone, error: loadError } = useTone();
  const [root, setRoot] = useState("C");
  const [progId, setProgId] = useState("pop");
  const [bpm, setBpm] = useState(90);
  const [inst, setInst] = useState("epiano");
  const [style, setStyle] = useState("block");
  const [bass, setBass] = useState(true);
  const [beats, setBeats] = useState(4);
  const [running, setRunning] = useState(false);
  const [cur, setCur] = useState(-1);
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const prog = PROGRESSIONS.find((p) => p.id === progId);
  const chords = useMemo(() => progressionChords(root, prog), [root, prog]);
  const chain = useRef(null);
  const loop = useRef(null);
  const cfg = useRef({});
  cfg.current = { chords, bpm, style, bass, beats };
  const alive = useIsMounted();

  const stop = useCallback(() => {
    if (Tone && loop.current !== null) { Tone.getTransport().stop(); Tone.getTransport().clear(loop.current); }
    loop.current = null;
    if (chain.current) chain.current.poly.releaseAll();
    if (alive.current) { setRunning(false); setCur(-1); }
  }, [Tone, alive]);
  const play = (ch, poly, time, beatSec, len, st, withBass) => {
    const v = voiceChord(ch.root, ch.type, 3);
    if (!v) return;
    const f = (m) => midiToFreq(m);
    if (withBass) poly.triggerAttackRelease(f(v.bass), len * 0.95, time);
    if (st === "arpeggio") v.notes.forEach((m, i) => poly.triggerAttackRelease(f(m), Math.max(0.3, len - i * beatSec * 0.5), time + i * beatSec * 0.5, 0.8));
    else poly.triggerAttackRelease(v.notes.map(f), len * 0.95, time, 0.8);
  };
  const ensure = async () => {
    await begin(Tone);
    if (!chain.current || chain.current.id !== inst) {
      if (chain.current) chain.current.dispose();
      chain.current = await buildInstrument(Tone, inst, 0.25);
      chain.current.id = inst;
    }
    return chain.current;
  };
  const start = async () => {
    try {
      const c = await ensure();
      const tr = Tone.getTransport();
      tr.bpm.value = cfg.current.bpm;
      let beat = 0;
      loop.current = tr.scheduleRepeat((time) => {
        const { chords: list, bpm: b, style: st, bass: bs, beats: per } = cfg.current;
        const idx = Math.floor(beat / per) % list.length;
        if (beat % per === 0) {
          play(list[idx], c.poly, time, 60 / b, per * (60 / b), st, bs);
          Tone.getDraw().schedule(() => alive.current && setCur(idx), time);
        }
        beat++;
      }, "4n");
      tr.start();
      setRunning(true); setError("");
    } catch (e) { setError(String((e && e.message) || e)); }
  };
  // A change of sound while playing: rebuild on the next start.
  useEffect(() => { if (running) stop(); }, [inst, root, progId]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (Tone) Tone.getTransport().bpm.value = bpm; }, [bpm, Tone]);
  useEffect(() => () => { stop(); if (chain.current) { chain.current.dispose(); chain.current = null; } }, [stop]);

  const hear = async (ch) => {
    try { const c = await ensure(); play(ch, c.poly, Tone.now() + 0.02, 60 / bpm, 1.6, "block", bass); } catch (e) { setError(String((e && e.message) || e)); }
  };
  const save = async () => {
    setBusy(true); setError(""); setFile(null);
    try {
      const beatSec = 60 / bpm, per = beats, loops = 2;
      const seconds = loops * chords.length * per * beatSec + 2.5;
      const blob = await renderWav(Tone, seconds, async () => {
        const c = await buildInstrument(Tone, inst, 0.25);
        for (let l = 0; l < loops; l++) chords.forEach((ch, i) => play(ch, c.poly, (l * chords.length + i) * per * beatSec, beatSec, per * beatSec, style, bass));
      });
      setFile({ blob, name: `${root}-${prog.id}-${bpm}bpm.wav`, extra: formatTime(seconds) });
    } catch (e) { setError(String((e && e.message) || e)); }
    setBusy(false);
  };
  return (
    <div className="grid gap-4">
      <ErrorNote>{loadError || error}</ErrorNote>
      <Panel title="Progression">
        <div className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Key"><select className="input" value={root} onChange={(e) => setRoot(e.target.value)} aria-label="Key">{ROOTS.map((r) => <option key={r}>{r}</option>)}</select></Field>
            <Field label="Progression"><select className="input" value={progId} onChange={(e) => setProgId(e.target.value)} aria-label="Progression">{PROGRESSIONS.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></Field>
          </div>
          <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label="Chords in order">
            {chords.map((c, i) => (
              <li key={i}>
                <button type="button" className="card w-full p-3 text-left" onClick={() => hear(c)} disabled={!Tone}
                  style={cur === i ? { borderColor: "var(--tool)", borderWidth: 2, background: "color-mix(in srgb, var(--tool) 12%, transparent)" } : undefined} aria-label={`Hear ${c.name}`}>
                  <span className="block text-xl font-extrabold">{c.name}</span>
                  <span className="text-muted block text-xs">{c.roman} · {c.notes.map((n) => n.name).join(" ")}</span>
                </button>
              </li>
            ))}
          </ol>
          <Note>Tap a chord to hear it on its own.</Note>
        </div>
      </Panel>
      <Panel title="Play">
        <div className="grid gap-4">
          <Field label="Instrument"><Segmented label="Instrument" value={inst} onChange={setInst} options={INSTRUMENT_OPTIONS.filter((o) => ["piano", "epiano", "organ", "pad", "bell", "marimba"].includes(o.value))} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Tempo"><Slider value={bpm} onChange={setBpm} min={40} max={200} format={(v) => `${v} BPM`} /></Field>
            <Field label="Beats per chord"><Segmented label="Beats per chord" value={beats} onChange={setBeats} options={[{ value: 2, label: "2" }, { value: 4, label: "4" }]} /></Field>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Segmented label="Playing style" value={style} onChange={setStyle} options={[{ value: "block", label: "Block chords" }, { value: "arpeggio", label: "Arpeggio" }]} />
            <Toggle checked={bass} onChange={setBass}>Bass note</Toggle>
          </div>
          <div><button type="button" className="btn btn-primary btn-lg min-w-[10rem]" onClick={running ? stop : start} disabled={!Tone}><Icon name={running ? "pause" : "play"} size={18} /> {running ? "Stop" : "Play"}</button></div>
        </div>
      </Panel>
      <Panel title="Save as a file">
        <div className="grid gap-3">
          <Note>Saves the progression twice through as a WAV file.</Note>
          <div><button type="button" className="btn btn-soft" onClick={save} disabled={!Tone || busy}>{busy ? "Making the file…" : "Make WAV file"}</button></div>
          {file && <ResultCard title="Your chords are ready" files={[file]} />}
        </div>
      </Panel>
    </div>
  );
}

// ─── Scale and chord finder ─────────────────────────────────────────────
export function ScaleFinder() {
  const { Tone, error: loadError } = useTone();
  const [root, setRoot] = useState("C");
  const [scaleId, setScaleId] = useState("major");
  const [chordType, setChordType] = useState("maj");
  const [error, setError] = useState("");
  const chain = useRef(null);
  const sc = useMemo(() => scaleNotes(root, scaleId), [root, scaleId]);
  const pcs = useMemo(() => new Set(sc.map((n) => n.pc)), [sc]);
  const triads = useMemo(() => (scaleId === "major" || scaleId === "minor" ? diatonicChords(root, scaleId) : []), [root, scaleId]);
  const chord = useMemo(() => chordNotes(root, chordType), [root, chordType]);
  const base = 12 * 5 + pcOf(root); // the root in octave 4
  const ensure = async () => {
    await begin(Tone);
    if (!chain.current) chain.current = await buildInstrument(Tone, "piano", 0.2);
    return chain.current;
  };
  useEffect(() => () => { if (chain.current) chain.current.dispose(); chain.current = null; }, []);
  const playScale = async () => {
    try {
      const c = await ensure(), t0 = Tone.now() + 0.05;
      const up = sc.map((n) => base + n.step), seq = [...up, base + 12, ...up.slice().reverse()];
      seq.forEach((m, i) => c.poly.triggerAttackRelease(midiToFreq(m), 0.35, t0 + i * 0.32));
    } catch (e) { setError(String((e && e.message) || e)); }
  };
  const playChord = async (steps, rootMidi) => {
    try { const c = await ensure(); c.poly.triggerAttackRelease(steps.map((s) => midiToFreq(rootMidi + s)), 1.4, Tone.now() + 0.02); } catch (e) { setError(String((e && e.message) || e)); }
  };
  const type = CHORD_TYPES.find((t) => t.id === chordType);
  const hear = async (m) => { try { const c = await ensure(); c.poly.triggerAttackRelease(midiToFreq(m), 0.8, Tone.now() + 0.01); } catch (e) { setError(String((e && e.message) || e)); } };
  return (
    <div className="grid gap-4">
      <ErrorNote>{loadError || error}</ErrorNote>
      <Panel title="Scale">
        <div className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Key"><select className="input" value={root} onChange={(e) => setRoot(e.target.value)} aria-label="Key">{ROOTS.map((r) => <option key={r}>{r}</option>)}</select></Field>
            <Field label="Scale"><select className="input" value={scaleId} onChange={(e) => setScaleId(e.target.value)} aria-label="Scale">{SCALES.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></Field>
          </div>
          <ul className="flex flex-wrap gap-2" aria-label="Notes in the scale">{sc.map((n) => <li key={n.degree} className="card min-w-[3.5rem] p-2 text-center"><span className="block text-lg font-extrabold" data-testid="scale-note">{n.name}</span><span className="text-muted block text-[10px]">{n.degree}</span></li>)}</ul>
          <Keys octave={4} octaves={2} active={new Set()} highlight={pcs} onDown={hear} onUp={() => {}} />
          <Note>The shaded keys are in the scale. Tap any key to hear it.</Note>
          <div><button type="button" className="btn btn-primary" onClick={playScale} disabled={!Tone}><Icon name="play" size={16} /> Play the scale up and down</button></div>
        </div>
      </Panel>
      {triads.length > 0 && (
        <Panel title={`Chords in ${root} ${scaleId}`} out>
          <div className="grid gap-3">
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
              {triads.map((c) => <li key={c.degree}><button type="button" className="card w-full p-2 text-center" onClick={() => playChord(chordTypeSteps(c.type), 12 * 4 + pcOf(c.root))} disabled={!Tone} aria-label={`Hear ${c.name}`}><span className="block text-lg font-extrabold" data-testid="triad">{c.name}</span><span className="text-muted block text-xs">{c.roman}</span></button></li>)}
            </ul>
            <Note>Tap a chord to hear it. Chords from the same key sound good together.</Note>
          </div>
        </Panel>
      )}
      <Panel title="Chord finder">
        <div className="grid gap-4">
          <Field label="Chord type"><select className="input" value={chordType} onChange={(e) => setChordType(e.target.value)} aria-label="Chord type">{CHORD_TYPES.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></Field>
          <p className="text-lg font-bold">{chordName(root, chordType)} <span className="text-muted text-sm font-normal">= {chord.map((n) => n.name).join(" ")}</span></p>
          <div><button type="button" className="btn btn-soft" onClick={() => playChord(type.steps, base - 12)} disabled={!Tone}><Icon name="play" size={16} /> Hear {chordName(root, chordType)}</button></div>
        </div>
      </Panel>
    </div>
  );
}
const chordTypeSteps = (id) => (CHORD_TYPES.find((t) => t.id === id) || CHORD_TYPES[0]).steps;

// ─── Theremin ───────────────────────────────────────────────────────────
export function Theremin() {
  const { Tone, error: loadError } = useTone();
  const [wave, setWave] = useState("sine");
  const [low, setLow] = useState(48);
  const [span, setSpan] = useState(3);
  const [snap, setSnap] = useState(false);
  const [root, setRoot] = useState("C");
  const [scaleId, setScaleId] = useState("major-pentatonic");
  const [pos, setPos] = useState(null); // { x, y, midi }
  const [error, setError] = useState("");
  const rig = useRef(null);
  const pad = useRef(null);
  const cfg = useRef({});
  const pcs = useMemo(() => (snap ? scaleNotes(root, scaleId).map((n) => n.pc) : null), [snap, root, scaleId]);
  cfg.current = { low, hi: low + span * 12, pcs, wave };

  useEffect(() => { if (rig.current) rig.current.osc.type = wave; }, [wave]);
  useEffect(() => () => { if (rig.current) { try { rig.current.osc.stop(); rig.current.osc.dispose(); rig.current.gain.dispose(); } catch {} rig.current = null; } }, []);
  const move = async (e, first) => {
    const el = pad.current;
    if (!el || !Tone) return;
    const r = el.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), y = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
    const { low: lo, hi, pcs: p } = cfg.current;
    const midi = thereminMidi(x, lo, hi, p), f = thereminFreq(x, lo, hi, p);
    try {
      if (!rig.current) {
        await begin(Tone);
        const gain = new Tone.Gain(0).toDestination();
        const osc = new Tone.Oscillator(f, cfg.current.wave).connect(gain);
        osc.start();
        rig.current = { osc, gain };
      }
      const { osc, gain } = rig.current;
      osc.frequency.rampTo(f, p ? 0.03 : 0.01);
      gain.gain.rampTo(0.05 + 0.6 * (1 - y), first ? 0.05 : 0.02);
      setPos({ x, y, midi: Math.round(midi) });
    } catch (err) { setError(String((err && err.message) || err)); }
  };
  const release = () => { if (rig.current) rig.current.gain.gain.rampTo(0, 0.12); setPos(null); };
  const lowOptions = [36, 48, 60, 72].map((m) => ({ value: m, label: noteLabel(m) }));
  return (
    <div className="grid gap-4">
      <ErrorNote>{loadError || error}</ErrorNote>
      <div ref={pad} role="application" aria-label="Theremin pad. Move across to change the pitch and up or down to change the volume."
        className="relative h-72 w-full cursor-crosshair select-none overflow-hidden rounded-2xl border border-[var(--line-strong)]"
        style={{ touchAction: "none", background: "linear-gradient(180deg, color-mix(in srgb, var(--tool) 35%, transparent), color-mix(in srgb, var(--tool) 6%, transparent))" }}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); move(e, true); }} onPointerMove={(e) => { if (e.buttons & 1 || pos) move(e, false); }} onPointerUp={release} onPointerCancel={release}>
        {!pos && <p className="text-muted absolute inset-0 grid place-items-center p-4 text-center text-sm">Press and drag here. Left to right changes the pitch. Higher up is louder.</p>}
        {pos && <>
          <span className="absolute h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-white shadow-lg" style={{ left: `${pos.x * 100}%`, top: `${pos.y * 100}%`, background: "var(--tool)" }} />
          <span className="absolute left-3 top-3 rounded-lg bg-black/60 px-2 py-1 text-sm font-bold text-white">{noteLabel(pos.midi)}</span>
        </>}
      </div>
      <Panel title="Settings">
        <div className="grid gap-4">
          <Field label="Wave"><Segmented label="Wave" value={wave} onChange={setWave} options={opts(["sine", "triangle", "square", "sawtooth"])} /></Field>
          <Field label="Lowest note"><Segmented label="Lowest note" value={low} onChange={setLow} options={lowOptions} /></Field>
          <Field label="Range"><Segmented label="Range in octaves" value={span} onChange={setSpan} options={[{ value: 2, label: "2 octaves" }, { value: 3, label: "3 octaves" }, { value: 4, label: "4 octaves" }]} /></Field>
          <Toggle checked={snap} onChange={setSnap}>Snap to the notes of a scale (easier to play in tune)</Toggle>
          {snap && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Key"><select className="input" value={root} onChange={(e) => setRoot(e.target.value)} aria-label="Key">{ROOTS.map((r) => <option key={r}>{r}</option>)}</select></Field>
              <Field label="Scale"><select className="input" value={scaleId} onChange={(e) => setScaleId(e.target.value)} aria-label="Scale">{SCALES.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></Field>
            </div>
          )}
        </div>
      </Panel>
    </div>
  );
}
