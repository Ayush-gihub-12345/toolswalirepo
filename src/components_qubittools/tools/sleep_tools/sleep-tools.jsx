"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Icon from "@/components/Icon";
import { ErrorNote, Field, Panel, Segmented, Slider, Toggle } from "../../kit.jsx";
import { loadScript } from "../../utils.js";
import {
  BINAURAL_PRESETS, BREATH_PATTERNS, CARRIER_MAX, CARRIER_MIN, BEAT_MAX, BEAT_MIN, LAYERS, LULLABY_KEYS, LULLABY_SCALES, MIXER_PRESETS, TIMER_OPTIONS, binauralFreqs, brainwaveBand, breathSize, clamp01,
  countActive, cycleSeconds, fadeSeconds, formatCountdown, nextIndex, phaseAt, phasesFor, presetLevels, scaleMidiRange, timerLabel,
} from "@/lib/qubit/sleep.js";
import { midiToFreq } from "@/lib/qubit/audio.js";
import { pcOf } from "@/lib/qubit/music.js";

// Sleep sound tools. Every sound is made live in the browser with Tone.js (a self-hosted file at /vendor/qubit/Tone.js that loads only here).
// No recordings are used and nothing is uploaded.

const Note = ({ children }) => <p className="text-muted text-xs">{children}</p>;
const pct = (v) => `${Math.round(v * 100)}%`;

// ─── Tone.js ─────────────────────────────────────────────────────────────
async function getTone() {
  if (!window.Tone) await loadScript("/vendor/qubit/Tone.js");
  if (!window.Tone) throw new Error("The sound engine did not load.");
  return window.Tone;
}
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
const dispose = (nodes) => nodes.forEach((n) => { try { if (n.stop) n.stop(); } catch {} try { n.dispose(); } catch {} });
const tick = (fn) => { try { return fn(); } catch { return undefined; } };

// ─── The sound layers ────────────────────────────────────────────────────
// How loud each layer is at level 1, so that equal sliders sound about equally loud.
const TRIM = { rain: 0.95, thunder: 1.2, ocean: 1.3, wind: 0.65, fire: 0.9, crickets: 0.7, fan: 0.7, white: 0.2, pink: 0.75, brown: 0.7 };
const toneHz = (t) => 150 * Math.pow(16000 / 150, clamp01(t)); // 0 is dark, 1 is bright

function createLayer(Tone, id, out) {
  const nodes = [];
  const keep = (n) => { nodes.push(n); return n; };
  const gain = keep(new Tone.Gain(0).connect(out));
  const trim = TRIM[id] ?? 0.3;
  let setParam = () => {};
  let trigger = null;
  const noise = (type) => keep(new Tone.Noise(type).start());
  const loop = (fn, every) => { const l = keep(new Tone.Loop(fn, every)); l.start(0); return l; };

  if (id === "white" || id === "pink" || id === "brown") {
    const filt = keep(new Tone.Filter(toneHz(0.85), "lowpass", -24));
    noise(id).chain(filt, gain);
    setParam = (p) => { if (p && p.tone != null) filt.frequency.rampTo(toneHz(p.tone), 0.2); };
  } else if (id === "rain") {
    const bedGain = keep(new Tone.Gain(0.6).connect(gain));
    const lp = keep(new Tone.Filter(8000, "lowpass", -12));
    const hp = keep(new Tone.Filter(400, "highpass", -12));
    noise("pink").chain(hp, lp, bedGain);
    const hiss = keep(new Tone.Gain(0.1).connect(gain));
    noise("white").chain(keep(new Tone.Filter(4500, "highpass")), hiss);
    const bp = keep(new Tone.Filter(3500, "bandpass").connect(gain));
    const drop = keep(new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.03, sustain: 0, release: 0.01 } }).connect(bp));
    let prob = 0.3;
    loop((time) => {
      if (Math.random() < prob) {
        bp.frequency.setValueAtTime(1500 + Math.random() * 5000, time);
        drop.triggerAttackRelease(0.02, time, 0.15 + Math.random() * 0.5);
      }
    }, 0.03);
    setParam = (p) => {
      const i = clamp01(p && p.intensity != null ? p.intensity : 0.5);
      bedGain.gain.rampTo(0.3 + 0.7 * i, 0.5);
      lp.frequency.rampTo(4500 + 5500 * i, 0.5);
      hiss.gain.rampTo(0.04 + 0.14 * i, 0.5);
      prob = 0.08 + 0.55 * i;
    };
  } else if (id === "thunder") {
    const rumbleEnv = keep(new Tone.AmplitudeEnvelope({ attack: 0.5, decay: 3.5, sustain: 0.15, release: 4 }).connect(gain));
    noise("brown").chain(keep(new Tone.Filter(200, "lowpass", -24)), rumbleEnv);
    const midEnv = keep(new Tone.AmplitudeEnvelope({ attack: 0.15, decay: 2, sustain: 0, release: 2.5 }).connect(gain));
    noise("pink").chain(keep(new Tone.Filter(450, "lowpass", -24)), keep(new Tone.Gain(0.5)), midEnv);
    const crackBp = keep(new Tone.Filter(1800, "highpass").connect(gain));
    const crack = keep(new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.002, decay: 0.18, sustain: 0 } }).connect(crackBp));
    let gap = 90;
    trigger = () => {
      const t = Tone.now() + 0.05, len = 2.5 + Math.random() * 3.5;
      crack.volume.value = -14;
      crack.triggerAttackRelease(0.1, t, 0.6);
      rumbleEnv.triggerAttackRelease(len, t + 0.1);
      midEnv.triggerAttackRelease(len * 0.6, t + 0.15);
      if (Math.random() < 0.5) { rumbleEnv.triggerAttackRelease(len * 0.5, t + len + 1.2); }
    };
    loop(() => { if (Math.random() < 1 / gap && gain.gain.value > 0.001) trigger(); }, 1);
    setParam = (p) => { gap = 160 - 130 * clamp01(p && p.frequency != null ? p.frequency : 0.4); };
  } else if (id === "ocean") {
    const trains = [];
    const build = (period, ratio, phase) => {
      const filt = keep(new Tone.Filter(300, "lowpass", -12));
      const env = keep(new Tone.Gain(0));
      noise("pink").chain(filt, env, gain);
      const lf = keep(new Tone.LFO({ frequency: 1 / (period * ratio), min: 250, max: 1800, phase }).connect(filt.frequency));
      const lg = keep(new Tone.LFO({ frequency: 1 / (period * ratio), min: 0.05, max: 1, phase }).connect(env.gain));
      lf.start(); lg.start();
      trains.push({ lf, lg, ratio, filt });
    };
    build(12, 1, 0);
    build(12, 1.37, 140);
    setParam = (p) => {
      const speed = clamp01(p && p.speed != null ? p.speed : 0.4), surf = clamp01(p && p.surf != null ? p.surf : 0.5);
      const period = 16 - 10 * speed;
      for (const t of trains) {
        t.lf.frequency.rampTo(1 / (period * t.ratio), 2);
        t.lg.frequency.rampTo(1 / (period * t.ratio), 2);
        t.lf.max = 900 + 2600 * surf;
      }
    };
  } else if (id === "wind") {
    const bp = keep(new Tone.Filter(500, "bandpass"));
    bp.Q.value = 1.1;
    const gust = keep(new Tone.Gain(0));
    noise("pink").chain(bp, gust, gain);
    keep(new Tone.LFO({ frequency: 0.07, min: 250, max: 1100 }).connect(bp.frequency)).start();
    keep(new Tone.LFO({ frequency: 0.045, min: 0.25, max: 1 }).connect(gust.gain)).start();
    const howl = keep(new Tone.Gain(0.3).connect(gain));
    noise("brown").chain(keep(new Tone.Filter(260, "lowpass", -12)), howl);
  } else if (id === "fire") {
    const roar = keep(new Tone.Gain(0.7).connect(gain));
    noise("brown").chain(keep(new Tone.Filter(380, "lowpass", -12)), roar);
    const hissG = keep(new Tone.Gain(0.1).connect(gain));
    noise("pink").chain(keep(new Tone.Filter(2600, "bandpass")), hissG);
    const hp = keep(new Tone.Filter(1200, "highpass").connect(gain));
    const crackle = keep(new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.014, sustain: 0 } }).connect(hp));
    const popBp = keep(new Tone.Filter(650, "bandpass").connect(gain));
    const pop = keep(new Tone.NoiseSynth({ noise: { type: "brown" }, envelope: { attack: 0.001, decay: 0.07, sustain: 0 } }).connect(popBp));
    loop((time) => {
      const r = Math.random();
      if (r < 0.22) crackle.triggerAttackRelease(0.012, time, 0.1 + Math.random() * Math.random());
      if (r > 0.97) pop.triggerAttackRelease(0.05, time, 0.5 + Math.random() * 0.5);
    }, 0.05);
  } else if (id === "crickets") {
    const lp = keep(new Tone.Filter(5800, "lowpass").connect(gain));
    [[4180, 0.93], [4390, 1.09], [4620, 1.27]].forEach(([f, every], n) => {
      const osc = keep(new Tone.Oscillator(f, "sine").start());
      const env = keep(new Tone.AmplitudeEnvelope({ attack: 0.004, decay: 0.02, sustain: 0.2, release: 0.02 }));
      osc.chain(env, keep(new Tone.Gain(0.3)), lp);
      const l = keep(new Tone.Loop((time) => {
        for (let k = 0; k < 3; k++) env.triggerAttackRelease(0.02, time + k * 0.075);
      }, every));
      l.humanize = 0.25;
      l.probability = 0.75;
      l.start(n * 0.31);
    });
  } else if (id === "fan") {
    const lp = keep(new Tone.Filter(1200, "lowpass", -24));
    noise("pink").chain(lp, gain);
    keep(new Tone.LFO({ frequency: 0.13, min: 1050, max: 1350 }).connect(lp.frequency)).start();
    const hum = keep(new Tone.Gain(0.03).connect(gain));
    keep(new Tone.Oscillator(118, "sine").start()).connect(hum);
  }

  return {
    set(level) { gain.gain.rampTo(clamp01(level) * trim, 0.25); },
    param: setParam,
    trigger,
    dispose() { dispose(nodes); },
  };
}

// A set of layers played together. Settings are { levels: {id: 0..1}, params: {id: {...}} }.
const layersEngine = (ids) => async (Tone, out) => {
  const layers = Object.fromEntries(ids.map((id) => [id, createLayer(Tone, id, out)]));
  Tone.getTransport().start();
  return {
    update(s) {
      for (const id of ids) {
        layers[id].set(s.levels ? s.levels[id] || 0 : 0);
        layers[id].param(s.params ? s.params[id] : undefined);
      }
    },
    trigger(id) { if (layers[id] && layers[id].trigger) layers[id].trigger(); },
    dispose() {
      Object.values(layers).forEach((l) => l.dispose());
      tick(() => { Tone.getTransport().stop(); Tone.getTransport().cancel(); });
    },
  };
};

// ─── The player: play, volume, sleep timer ───────────────────────────────
// build(Tone, out) makes the sounds and returns { update(settings), dispose() }.
function useSleepEngine(build, settings, { timer = true, defaultMinutes = 30 } = {}) {
  const { Tone, error: loadError } = useTone();
  const [playing, setPlaying] = useState(false);
  const [busy, setBusy] = useState(false);
  const [minutes, setMinutes] = useState(timer ? defaultMinutes : 0);
  const [volume, setVolume] = useState(0.7);
  const [left, setLeft] = useState(null);
  const [error, setError] = useState("");
  const eng = useRef(null);
  const endAt = useRef(0);
  const pending = useRef(Promise.resolve());
  const live = useRef({});
  live.current = { settings, minutes, volume, build };

  // Volume and the fade at the end of the timer are set on the audio clock, so they stay exact even if the tab is in the background.
  const plan = useCallback((ramp) => {
    const e = eng.current;
    if (!e || !Tone) return;
    const g = e.master.gain, now = Tone.now(), { volume: vol, minutes: min } = live.current;
    g.cancelScheduledValues(now);
    if (!(min > 0)) { g.rampTo(vol, ramp); return; }
    const remaining = Math.max(0, (endAt.current - Date.now()) / 1000), fade = fadeSeconds(min * 60);
    if (remaining > fade) {
      g.rampTo(vol, ramp);
      g.setValueAtTime(vol, now + remaining - fade);
      g.linearRampToValueAtTime(0, now + remaining);
    } else {
      g.rampTo(0, Math.max(0.05, remaining));
    }
  }, [Tone]);

  const stop = useCallback((fade = 1.2) => {
    const e = eng.current;
    eng.current = null;
    setPlaying(false); setLeft(null);
    if (!e) return;
    tick(() => { e.master.gain.cancelScheduledValues(Tone.now()); e.master.gain.rampTo(0, fade); });
    pending.current = new Promise((res) => setTimeout(() => { tick(() => e.sounds.dispose()); tick(() => e.limiter.dispose()); tick(() => e.master.dispose()); res(); }, fade * 1000 + 200));
  }, [Tone]);

  const start = useCallback(async () => {
    if (!Tone || eng.current || busy) return;
    setBusy(true); setError("");
    try {
      await begin(Tone);
      await pending.current;
      const master = new Tone.Gain(0), limiter = new Tone.Limiter(-2);
      master.chain(limiter, Tone.getDestination());
      const sounds = await live.current.build(Tone, master);
      eng.current = { master, limiter, sounds };
      sounds.update(live.current.settings);
      endAt.current = live.current.minutes > 0 ? Date.now() + live.current.minutes * 60000 : 0;
      plan(3);
      setPlaying(true);
      setLeft(live.current.minutes > 0 ? live.current.minutes * 60 : null);
    } catch (e) { setError(String((e && e.message) || e)); }
    setBusy(false);
  }, [Tone, busy, plan]);

  useEffect(() => { if (eng.current) eng.current.sounds.update(settings); }, [settings]);
  useEffect(() => { if (eng.current) plan(0.2); }, [volume, plan]);
  useEffect(() => {
    if (!eng.current) return;
    endAt.current = minutes > 0 ? Date.now() + minutes * 60000 : 0; // a new timer starts counting from now
    setLeft(minutes > 0 ? minutes * 60 : null);
    plan(0.2);
  }, [minutes, plan]);
  // The countdown. When it runs out the sound has already faded to nothing.
  useEffect(() => {
    if (!playing) return undefined;
    const check = () => {
      if (!(endAt.current > 0)) return;
      const rem = (endAt.current - Date.now()) / 1000;
      if (rem <= 0) stop(0.3); else setLeft(rem);
    };
    const t = setInterval(check, 1000);
    document.addEventListener("visibilitychange", check);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", check); };
  }, [playing, stop]);
  useEffect(() => () => {
    const e = eng.current;
    eng.current = null;
    if (e) { tick(() => e.sounds.dispose()); tick(() => e.limiter.dispose()); tick(() => e.master.dispose()); }
  }, []);

  return { Tone, loadError, error, playing, busy, start, stop, toggle: () => (eng.current ? stop() : start()), minutes, setMinutes, volume, setVolume, left, timer, engine: eng };
}

function PlayerBar({ s, hint }) {
  return (
    <Panel title="Play">
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <button type="button" className="btn btn-primary btn-lg min-w-[10rem]" onClick={s.toggle} disabled={!s.Tone || s.busy} aria-pressed={s.playing}>
            <Icon name={s.playing ? "pause" : "play"} size={18} /> {s.playing ? "Stop" : "Play"}
          </button>
          {s.playing && s.left != null && (
            <p className="text-muted text-sm" role="timer" aria-live="off">Stops in <span className="text-[var(--fg)] font-mono font-bold">{formatCountdown(s.left)}</span></p>
          )}
        </div>
        <Field label="Volume"><Slider value={s.volume} onChange={s.setVolume} min={0.05} max={1} step={0.01} format={pct} /></Field>
        {s.timer && (
          <Field label="Sleep timer" hint="The sound fades out slowly at the end, then stops.">
            <Segmented label="Sleep timer" value={s.minutes} onChange={s.setMinutes} options={TIMER_OPTIONS.map((m) => ({ value: m, label: timerLabel(m) }))} />
          </Field>
        )}
        {hint && <Note>{hint}</Note>}
      </div>
    </Panel>
  );
}
const PHONE_TIP = "On a phone, keep this tab open. Some phones stop the sound when the screen locks, so lower the screen brightness instead.";

// ─── Sleep sounds mixer ──────────────────────────────────────────────────
const MIXER_IDS = LAYERS.map((l) => l.id);
const buildMixer = layersEngine(MIXER_IDS);
export function SleepMixer() {
  const [levels, setLevels] = useState(() => presetLevels(MIXER_PRESETS[0]));
  const [preset, setPreset] = useState(MIXER_PRESETS[0].id);
  const settings = useMemo(() => ({ levels, params: { rain: { intensity: 0.55 }, thunder: { frequency: 0.35 }, ocean: { speed: 0.4, surf: 0.5 } } }), [levels]);
  const s = useSleepEngine(buildMixer, settings);
  const active = countActive(levels);
  const set = (id) => (v) => { setPreset(""); setLevels((l) => ({ ...l, [id]: v })); };
  return (
    <div className="grid gap-4">
      <ErrorNote>{s.loadError || s.error}</ErrorNote>
      <PlayerBar s={s} hint={PHONE_TIP} />
      <Panel title="Mix">
        <div className="grid gap-4">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Presets">
            {MIXER_PRESETS.map((p) => (
              <button key={p.id} type="button" className="pill" data-active={preset === p.id} aria-pressed={preset === p.id} onClick={() => { setPreset(p.id); setLevels(presetLevels(p)); }}>{p.name}</button>
            ))}
            <button type="button" className="pill" onClick={() => { setPreset(""); setLevels(presetLevels(null)); }}>Silence all</button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {LAYERS.map((l) => (
              <Field key={l.id} label={l.name}><Slider value={levels[l.id]} onChange={set(l.id)} min={0} max={1} step={0.01} format={(v) => (v < 0.005 ? "Off" : pct(v))} /></Field>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-muted text-sm">{active === 0 ? "Nothing is on. Raise a slider or pick a preset." : `${active} ${active === 1 ? "sound" : "sounds"} playing together.`}</p>
            {s.playing && levels.thunder > 0.005 && <button type="button" className="btn btn-soft btn-sm" onClick={() => s.engine.current && s.engine.current.sounds.trigger("thunder")}>Thunder now</button>}
          </div>
        </div>
      </Panel>
    </div>
  );
}

// ─── Noise generator ─────────────────────────────────────────────────────
const NOISE_TYPES = [
  { value: "white", label: "White", about: "Bright and even, like a hiss or a radio between stations." },
  { value: "pink", label: "Pink", about: "Softer, with more low sound. Like steady rain or wind in leaves." },
  { value: "brown", label: "Brown", about: "Deep and rumbling, like a waterfall or a jet engine far away." },
];
const buildNoise = layersEngine(["white", "pink", "brown"]);
export function NoiseGenerator() {
  const [type, setType] = useState("pink");
  const [tone, setTone] = useState(0.85);
  const settings = useMemo(() => ({
    levels: { white: type === "white" ? 1 : 0, pink: type === "pink" ? 1 : 0, brown: type === "brown" ? 1 : 0 },
    params: { white: { tone }, pink: { tone }, brown: { tone } },
  }), [type, tone]);
  const s = useSleepEngine(buildNoise, settings);
  const cur = NOISE_TYPES.find((n) => n.value === type);
  return (
    <div className="grid gap-4">
      <ErrorNote>{s.loadError || s.error}</ErrorNote>
      <PlayerBar s={s} hint={PHONE_TIP} />
      <Panel title="Sound">
        <div className="grid gap-4">
          <Field label="Colour of the noise"><Segmented label="Colour of the noise" value={type} onChange={setType} options={NOISE_TYPES.map((n) => ({ value: n.value, label: n.label }))} /></Field>
          <p className="text-muted text-sm">{cur.about}</p>
          <Field label="Softness" hint="Turn it down to cut the sharp high sounds.">
            <Slider value={tone} onChange={setTone} min={0} max={1} step={0.01} format={(v) => (v > 0.97 ? "Full" : `${Math.round(toneHz(v))} Hz`)} />
          </Field>
        </div>
      </Panel>
    </div>
  );
}

// ─── Rain ────────────────────────────────────────────────────────────────
const buildRain = layersEngine(["rain", "thunder"]);
export function RainSounds() {
  const [intensity, setIntensity] = useState(0.55);
  const [thunder, setThunder] = useState(true);
  const [freq, setFreq] = useState(0.35);
  const settings = useMemo(() => ({ levels: { rain: 1, thunder: thunder ? 0.7 : 0 }, params: { rain: { intensity }, thunder: { frequency: freq } } }), [intensity, thunder, freq]);
  const s = useSleepEngine(buildRain, settings);
  const word = intensity < 0.2 ? "Drizzle" : intensity < 0.45 ? "Light rain" : intensity < 0.75 ? "Steady rain" : "Downpour";
  return (
    <div className="grid gap-4">
      <ErrorNote>{s.loadError || s.error}</ErrorNote>
      <PlayerBar s={s} hint={PHONE_TIP} />
      <Panel title="Rain">
        <div className="grid gap-4">
          <Field label="How hard it rains"><Slider value={intensity} onChange={setIntensity} min={0} max={1} step={0.01} format={() => word} /></Field>
          <Toggle checked={thunder} onChange={setThunder}>Distant thunder</Toggle>
          {thunder && (
            <div className="flex flex-wrap items-end gap-3">
              <div className="min-w-[14rem] flex-1"><Field label="How often"><Slider value={freq} onChange={setFreq} min={0} max={1} step={0.01} format={(v) => (v < 0.34 ? "Rarely" : v < 0.67 ? "Now and then" : "Often")} /></Field></div>
              {s.playing && <button type="button" className="btn btn-soft btn-sm" onClick={() => s.engine.current && s.engine.current.sounds.trigger("thunder")}>Thunder now</button>}
            </div>
          )}
        </div>
      </Panel>
    </div>
  );
}

// ─── Ocean ───────────────────────────────────────────────────────────────
const buildOcean = layersEngine(["ocean", "wind"]);
export function OceanWaves() {
  const [speed, setSpeed] = useState(0.4);
  const [surf, setSurf] = useState(0.5);
  const [wind, setWind] = useState(0.15);
  const settings = useMemo(() => ({ levels: { ocean: 1, wind }, params: { ocean: { speed, surf } } }), [speed, surf, wind]);
  const s = useSleepEngine(buildOcean, settings);
  const secs = Math.round(16 - 10 * speed);
  return (
    <div className="grid gap-4">
      <ErrorNote>{s.loadError || s.error}</ErrorNote>
      <PlayerBar s={s} hint={PHONE_TIP} />
      <Panel title="Waves">
        <div className="grid gap-4">
          <Field label="Wave speed"><Slider value={speed} onChange={setSpeed} min={0} max={1} step={0.01} format={() => `A wave every ${secs} s`} /></Field>
          <Field label="Surf" hint="Low is a calm, deep swell. High is crashing waves."><Slider value={surf} onChange={setSurf} min={0} max={1} step={0.01} format={pct} /></Field>
          <Field label="Sea breeze"><Slider value={wind} onChange={setWind} min={0} max={1} step={0.01} format={(v) => (v < 0.005 ? "Off" : pct(v))} /></Field>
        </div>
      </Panel>
    </div>
  );
}

// ─── Binaural beats ──────────────────────────────────────────────────────
const buildBinaural = async (Tone, out) => {
  const nodes = [];
  const keep = (n) => { nodes.push(n); return n; };
  const g = keep(new Tone.Gain(0.2).connect(out));
  const L = keep(new Tone.Oscillator(200, "sine").start()), R = keep(new Tone.Oscillator(206, "sine").start());
  L.chain(keep(new Tone.Panner(-1)), g);
  R.chain(keep(new Tone.Panner(1)), g);
  const bed = keep(new Tone.Gain(0).connect(out));
  keep(new Tone.Noise("pink").start()).chain(keep(new Tone.Filter(700, "lowpass", -24)), bed);
  return {
    update(s) {
      const f = binauralFreqs(s.carrier, s.beat);
      L.frequency.rampTo(f.left, 0.4);
      R.frequency.rampTo(f.right, 0.4);
      bed.gain.rampTo(clamp01(s.bed) * 0.35, 0.4);
    },
    dispose() { dispose(nodes); },
  };
};
export function BinauralBeats() {
  const [beat, setBeat] = useState(4);
  const [carrier, setCarrier] = useState(180);
  const [bed, setBed] = useState(0.3);
  const [preset, setPreset] = useState("drift");
  const settings = useMemo(() => ({ beat, carrier, bed }), [beat, carrier, bed]);
  const s = useSleepEngine(buildBinaural, settings, { defaultMinutes: 60 });
  const f = binauralFreqs(carrier, beat);
  return (
    <div className="grid gap-4">
      <ErrorNote>{s.loadError || s.error}</ErrorNote>
      <p className="rounded-xl border border-[var(--line)] p-3 text-sm" role="note"><strong>Use stereo headphones.</strong> The effect needs a different tone in each ear. Through speakers you will only hear a plain wobble.</p>
      <PlayerBar s={s} />
      <Panel title="Beat">
        <div className="grid gap-4">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Presets">
            {BINAURAL_PRESETS.map((p) => (
              <button key={p.id} type="button" className="pill" data-active={preset === p.id} aria-pressed={preset === p.id} title={p.about} onClick={() => { setPreset(p.id); setBeat(p.beat); setCarrier(p.carrier); }}>{p.name}</button>
            ))}
          </div>
          <Field label="Beat speed"><Slider value={beat} onChange={(v) => { setPreset(""); setBeat(v); }} min={BEAT_MIN} max={BEAT_MAX} step={0.5} format={(v) => `${v} Hz · ${brainwaveBand(v)}`} /></Field>
          <Field label="Base tone" hint="A lower tone is softer."><Slider value={carrier} onChange={(v) => { setPreset(""); setCarrier(v); }} min={CARRIER_MIN} max={CARRIER_MAX} step={5} format={(v) => `${v} Hz`} /></Field>
          <Field label="Soft noise behind"><Slider value={bed} onChange={setBed} min={0} max={1} step={0.01} format={(v) => (v < 0.005 ? "Off" : pct(v))} /></Field>
          <p className="text-sm" data-testid="binaural-readout">Left ear <strong>{f.left} Hz</strong> · Right ear <strong>{f.right} Hz</strong> · you hear a slow pulse of <strong>{f.beat} Hz</strong></p>
          <Note>Many people find these tones relaxing, but studies on whether binaural beats help sleep are small and mixed. This is a relaxation aid, not medical advice. Stop if it bothers you.</Note>
        </div>
      </Panel>
    </div>
  );
}

// ─── Lullaby music box ───────────────────────────────────────────────────
const buildLullaby = async (Tone, out) => {
  const nodes = [];
  const keep = (n) => { nodes.push(n); return n; };
  const rev = keep(new Tone.Reverb({ decay: 5, wet: 0.45 }));
  const echo = keep(new Tone.FeedbackDelay("8n.", 0.3));
  echo.wet.value = 0.25;
  rev.connect(out);
  echo.connect(rev);
  const box = keep(new Tone.PolySynth(Tone.FMSynth, { harmonicity: 8, modulationIndex: 1.6, oscillator: { type: "sine" }, envelope: { attack: 0.002, decay: 1.6, sustain: 0, release: 1.8 }, modulation: { type: "square" }, modulationEnvelope: { attack: 0.002, decay: 0.2, sustain: 0, release: 0.2 } }));
  box.maxPolyphony = 12;
  box.volume.value = 5;
  box.connect(echo);
  const padGain = keep(new Tone.Gain(0).connect(rev));
  const pad = keep(new Tone.PolySynth(Tone.AMSynth, { harmonicity: 2, oscillator: { type: "sine" }, envelope: { attack: 2.5, decay: 0.5, sustain: 0.8, release: 3 } }));
  pad.volume.value = -12;
  pad.connect(padGain);
  await rev.ready;
  const st = { notes: [], ix: 5, density: 0.6, pad: true, chord: [48, 55, 60] };
  const mel = keep(new Tone.Loop((time) => {
    if (!st.notes.length) return;
    st.ix = nextIndex(st.ix, st.notes.length, Math.random);
    if (Math.random() < st.density) box.triggerAttackRelease(midiToFreq(st.notes[st.ix]), "2n", time, 0.35 + Math.random() * 0.3);
  }, "4n"));
  mel.start(0);
  const pl = keep(new Tone.Loop((time) => { if (st.pad) pad.triggerAttackRelease(st.chord.map(midiToFreq), "2m", time, 0.6); }, "2m"));
  pl.start(0);
  Tone.getTransport().start();
  return {
    update(s) {
      Tone.getTransport().bpm.rampTo(s.tempo, 0.5);
      st.notes = scaleMidiRange(s.root, s.scale, 69, 93);
      st.ix = Math.min(st.ix, Math.max(0, st.notes.length - 1));
      st.density = s.density;
      st.pad = s.pad;
      const r = 36 + ((pcOf(s.root) ?? 0) % 12);
      st.chord = [r, r + 7, r + 12 + (s.scale === "minor-pentatonic" ? 3 : 4)];
      rev.wet.rampTo(s.reverb, 0.5);
      padGain.gain.rampTo(s.pad ? 1 : 0, 1);
    },
    dispose() { dispose(nodes); tick(() => { Tone.getTransport().stop(); Tone.getTransport().cancel(); }); },
  };
};
export function LullabyMusicBox() {
  const [root, setRoot] = useState("F");
  const [scale, setScale] = useState("major-pentatonic");
  const [tempo, setTempo] = useState(58);
  const [density, setDensity] = useState(0.6);
  const [reverb, setReverb] = useState(0.45);
  const [pad, setPad] = useState(true);
  const settings = useMemo(() => ({ root, scale, tempo, density, reverb, pad }), [root, scale, tempo, density, reverb, pad]);
  const s = useSleepEngine(buildLullaby, settings, { defaultMinutes: 30 });
  return (
    <div className="grid gap-4">
      <ErrorNote>{s.loadError || s.error}</ErrorNote>
      <PlayerBar s={s} hint="The tune is made up as it plays, so it never repeats. Only gentle notes from one scale are used, so nothing clashes." />
      <Panel title="Music box">
        <div className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Key"><select className="input" value={root} onChange={(e) => setRoot(e.target.value)} aria-label="Key">{LULLABY_KEYS.map((k) => <option key={k}>{k}</option>)}</select></Field>
            <Field label="Mood"><Segmented label="Mood" value={scale} onChange={setScale} options={LULLABY_SCALES.map((x) => ({ value: x.id, label: x.name }))} /></Field>
          </div>
          <Field label="Tempo"><Slider value={tempo} onChange={setTempo} min={36} max={100} format={(v) => `${v} BPM`} /></Field>
          <Field label="How many notes" hint="Fewer notes means more quiet space between them."><Slider value={density} onChange={setDensity} min={0.15} max={1} step={0.01} format={pct} /></Field>
          <Field label="Echo and space"><Slider value={reverb} onChange={setReverb} min={0} max={0.8} step={0.01} format={pct} /></Field>
          <Toggle checked={pad} onChange={setPad}>Soft chord underneath</Toggle>
        </div>
      </Panel>
    </div>
  );
}

// ─── Breathing guide ─────────────────────────────────────────────────────
const buildBreath = async (Tone, out) => {
  const nodes = [];
  const keep = (n) => { nodes.push(n); return n; };
  const rev = keep(new Tone.Reverb({ decay: 3, wet: 0.4 }).connect(out));
  const synth = keep(new Tone.Synth({ oscillator: { type: "sine" }, envelope: { attack: 0.7, decay: 0.2, sustain: 0.6, release: 1.8 } }));
  synth.volume.value = -14;
  synth.connect(rev);
  await rev.ready;
  return {
    update() {},
    cue(id, seconds) {
      const len = Math.min(3, Math.max(1, seconds * 0.5));
      if (id === "inhale") synth.triggerAttackRelease("E4", len);
      else if (id === "exhale") synth.triggerAttackRelease("A3", len);
      else if (id === "hold") synth.triggerAttackRelease("C4", 0.8, undefined, 0.4);
    },
    dispose() { dispose(nodes); },
  };
};
const CYCLE_OPTIONS = [{ value: 4, label: "4" }, { value: 6, label: "6" }, { value: 8, label: "8" }, { value: 10, label: "10" }, { value: 0, label: "No limit" }];
export function BreathingGuide() {
  const [patternId, setPatternId] = useState("478");
  const [cycles, setCycles] = useState(6);
  const [cues, setCues] = useState(true);
  const [running, setRunning] = useState(false);
  const [view, setView] = useState({ size: 0, label: "Ready", left: 0, cycle: 0 });
  const [done, setDone] = useState(false);
  const settings = useMemo(() => ({}), []);
  const s = useSleepEngine(buildBreath, settings, { timer: false });
  const pattern = BREATH_PATTERNS.find((p) => p.id === patternId);
  const phases = useMemo(() => phasesFor(pattern.steps), [pattern]);
  const raf = useRef(0);
  const t0 = useRef(0);
  const lastPhase = useRef("");
  const cfg = useRef({});
  cfg.current = { phases, cycles, cues, s };

  const end = useCallback((finished) => {
    clearInterval(raf.current);
    setRunning(false); setDone(!!finished);
    setView({ size: 0, label: finished ? "Well done" : "Ready", left: 0, cycle: 0 });
    cfg.current.s.stop(1.5);
  }, []);
  const frame = useCallback(() => {
    const { phases: ph, cycles: n, cues: on, s: eng } = cfg.current;
    const t = (performance.now() - t0.current) / 1000;
    if (n > 0 && t >= n * cycleSeconds(ph)) { end(true); return; }
    const at = phaseAt(t, ph);
    if (!at) return;
    const key = `${at.cycle}-${at.index}`;
    if (key !== lastPhase.current) {
      lastPhase.current = key;
      if (on && eng.engine.current) tick(() => eng.engine.current.sounds.cue(at.phase.id, at.phase.seconds));
    }
    setView({ size: breathSize(t, ph), label: at.phase.label, left: Math.ceil(at.left), cycle: at.cycle + 1 });
  }, [end]);
  const start = async () => {
    setDone(false);
    if (cues && s.Tone) await s.start();
    lastPhase.current = "";
    t0.current = performance.now();
    setRunning(true);
    frame();
    clearInterval(raf.current);
    raf.current = setInterval(frame, 100); // a timer, not animation frames, so the sounds keep their time when the screen is dimmed
  };
  useEffect(() => () => clearInterval(raf.current), []);
  // A change of pattern while running starts the breath again.
  useEffect(() => { if (running) { t0.current = performance.now(); lastPhase.current = ""; } }, [patternId]); // eslint-disable-line react-hooks/exhaustive-deps

  const scale = 0.45 + 0.55 * view.size;
  const total = cycles > 0 ? Math.round(cycles * cycleSeconds(phases)) : 0;
  return (
    <div className="grid gap-4">
      <ErrorNote>{s.loadError || s.error}</ErrorNote>
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-[var(--line)] p-6" style={{ background: "linear-gradient(180deg, color-mix(in srgb, var(--tool) 10%, transparent), transparent)" }}>
        <div className="grid h-64 w-64 place-items-center" aria-hidden="true">
          <div className="grid place-items-center rounded-full" style={{ width: "100%", height: "100%", transform: `scale(${scale})`, transition: "transform 0.25s linear", background: "color-mix(in srgb, var(--tool) 35%, transparent)", border: "3px solid var(--tool)" }}>
            <span className="text-3xl font-extrabold" style={{ transform: `scale(${1 / Math.max(scale, 0.45)})` }}>{running ? view.left : ""}</span>
          </div>
        </div>
        <p className="text-xl font-bold" role="status" aria-live="polite" data-testid="breath-label">{running ? view.label : done ? "Well done" : "Ready when you are"}</p>
        {running && <p className="text-muted text-sm">Breath {view.cycle}{cycles > 0 ? ` of ${cycles}` : ""}</p>}
        <button type="button" className="btn btn-primary btn-lg min-w-[10rem]" onClick={running ? () => end(false) : start}><Icon name={running ? "pause" : "play"} size={18} /> {running ? "Stop" : "Start"}</button>
      </div>
      <Panel title="Settings">
        <div className="grid gap-4">
          <Field label="Pattern"><Segmented label="Pattern" value={patternId} onChange={setPatternId} options={BREATH_PATTERNS.map((p) => ({ value: p.id, label: p.name }))} /></Field>
          <p className="text-muted text-sm">{pattern.about}. One breath takes {cycleSeconds(phases)} seconds.</p>
          <Field label="Number of breaths" hint={total ? `About ${Math.ceil(total / 60)} min in all.` : undefined}><Segmented label="Number of breaths" value={cycles} onChange={setCycles} options={CYCLE_OPTIONS} /></Field>
          <Toggle checked={cues} onChange={setCues}>Soft sounds for breathing in and out</Toggle>
          {cues && <Field label="Volume"><Slider value={s.volume} onChange={s.setVolume} min={0.05} max={1} step={0.01} format={pct} /></Field>}
          <Note>Breathe slowly through your nose if you can, and let the belly rise. Stop and breathe normally if you feel dizzy. This is a relaxation exercise, not medical advice.</Note>
        </div>
      </Panel>
    </div>
  );
}
