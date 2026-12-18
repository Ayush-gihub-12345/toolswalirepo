"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Icon from "@/components/Icon";
import { ActionBar, CopyButton, Dropzone, ErrorNote, Field, FileList, Panel, ResultCard, Segmented, Slider, Toggle, moveItem, useJob } from "../kit.jsx";
import {
  TUNINGS, WAVES, bpmFromTaps, detectPitch, encodeWav, formatTime, freqToNote, gainToDb, joinClips, midiToFreq, noteLabel, noteLengths, parseNote, peakOf, processAudio,
  tempoName, toneChannels, waveformPeaks, wavelengthM, NOTE_NAMES,
} from "@/lib/qubit/audio.js";

// Audio tools. Sound is decoded, edited and played in this browser: nothing is uploaded.

const Note = ({ children }) => <p className="text-muted text-xs">{children}</p>;
const isAudio = (f) => f.type.startsWith("audio/") || /\.(mp3|wav|ogg|oga|m4a|aac|flac|opus|webm|weba)$/i.test(f.name);
const MAX_BYTES = 300 * 1024 * 1024;
const opts = (list) => list.map((v) => ({ value: v, label: v }));
const num = (v, d = 2) => (Number.isFinite(v) ? String(Number(v.toFixed(d))) : "–");
const baseName = (n) => n.replace(/\.[^.]+$/, "") || "audio";

// One audio context shared by every tool on the page; browsers only allow a handful.
let shared = null;
function audioCtx() {
  const AC = typeof window !== "undefined" && (window.AudioContext || window.webkitAudioContext);
  if (!AC) throw new Error("This browser cannot play or decode audio.");
  if (!shared || shared.state === "closed") shared = new AC();
  if (shared.state === "suspended") shared.resume();
  return shared;
}
async function decodeFile(file) {
  if (file.size > MAX_BYTES) throw new Error(`${file.name} is larger than 300 MB. Cut it into smaller pieces first.`);
  const data = await file.arrayBuffer();
  let buf;
  try { buf = await audioCtx().decodeAudioData(data); }
  catch { throw new Error(`${file.name} could not be read. Try a common format such as MP3, WAV, M4A, OGG or FLAC.`); }
  const channels = Array.from({ length: Math.min(buf.numberOfChannels, 2) }, (_, i) => buf.getChannelData(i).slice());
  return { channels, rate: buf.sampleRate, seconds: buf.duration };
}
// Play channel data once. Returns a function that stops it.
function playChannels(channels, rate, onEnd) {
  const ctx = audioCtx();
  const buf = ctx.createBuffer(channels.length, channels[0].length, rate);
  channels.forEach((c, i) => buf.copyToChannel(c, i));
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.connect(ctx.destination);
  src.onended = () => onEnd && onEnd();
  src.start();
  return () => { src.onended = null; try { src.stop(); } catch {} onEnd && onEnd(); };
}
// A short steady tone, for hearing a note.
function playTone(freq, seconds = 1.2, type = "sine", volume = 0.25) {
  const ctx = audioCtx(), t = ctx.currentTime;
  const osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = type; osc.frequency.value = freq;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(volume, t + 0.02); g.gain.setValueAtTime(volume, t + seconds - 0.05); g.gain.linearRampToValueAtTime(0, t + seconds);
  osc.connect(g).connect(ctx.destination);
  osc.start(t); osc.stop(t + seconds + 0.02);
}
const wavBlob = (channels, rate, bits) => new Blob([encodeWav(channels, rate, bits)], { type: "audio/wav" });
const BITS = [{ value: 16, label: "16-bit (smaller)" }, { value: 24, label: "24-bit (studio)" }];

// ─── Trim, fade and edit ────────────────────────────────────────────────
function Waveform({ peaks, start, end, seconds }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current;
    if (!c || !peaks) return;
    const W = c.width, H = c.height, mid = H / 2;
    const g = c.getContext("2d");
    const color = getComputedStyle(c).getPropertyValue("--tool").trim() || "#6366f1";
    g.clearRect(0, 0, W, H);
    g.fillStyle = color;
    const bw = W / peaks.length;
    for (let i = 0; i < peaks.length; i++) { const h = Math.max(1, peaks[i] * (H - 6)); g.fillRect(i * bw, mid - h / 2, Math.max(1, bw - 0.5), h); }
    g.fillStyle = "rgba(0,0,0,0.45)";
    const x0 = (start / seconds) * W, x1 = (end / seconds) * W;
    g.fillRect(0, 0, x0, H); g.fillRect(x1, 0, W - x1, H);
    g.fillStyle = "#fff"; g.fillRect(x0, 0, 2, H); g.fillRect(x1 - 2, 0, 2, H);
  }, [peaks, start, end, seconds]);
  return <canvas ref={ref} width={900} height={140} className="h-32 w-full rounded-xl border border-[var(--line)] bg-[var(--surface)]" role="img" aria-label="Sound wave. The bright lines mark where the clip starts and ends." />;
}

export function AudioTrimmer() {
  const [clip, setClip] = useState(null);
  const [name, setName] = useState("");
  const [start, setStart] = useState(0);
  const [end, setEnd] = useState(0);
  const [fadeIn, setFadeIn] = useState(0);
  const [fadeOut, setFadeOut] = useState(0);
  const [gainDb, setGainDb] = useState(0);
  const [normalize, setNormalize] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [reverse, setReverse] = useState(false);
  const [mono, setMono] = useState(false);
  const [bits, setBits] = useState(16);
  const [result, setResult] = useState(null);
  const [playing, setPlaying] = useState(null);
  const { busy, error, setError, run } = useJob();
  const stopRef = useRef(null);
  useEffect(() => () => stopRef.current && stopRef.current(), []);

  const peaks = useMemo(() => (clip ? waveformPeaks(clip.channels, 450) : null), [clip]);
  const load = useCallback(async (files) => {
    stopRef.current && stopRef.current();
    setResult(null);
    const c = await run(() => decodeFile(files[0]));
    if (!c) return;
    setClip(c); setName(files[0].name); setStart(0); setEnd(Math.round(c.seconds * 100) / 100); setFadeIn(0); setFadeOut(0); setGainDb(0); setNormalize(false); setSpeed(1); setReverse(false); setMono(false);
  }, [run]);
  const opt = { start, end, fadeIn, fadeOut, gainDb, normalize, speed, reverse, mono };
  const outSeconds = clip ? Math.max(0, end - start) / speed : 0;

  const preview = () => {
    if (playing) { stopRef.current && stopRef.current(); return; }
    try {
      const r = processAudio(clip.channels, clip.rate, opt);
      if (!r.channels[0].length) { setError("Nothing to play: the clip is empty."); return; }
      setError("");
      setPlaying(true);
      stopRef.current = playChannels(r.channels, r.rate, () => { setPlaying(null); stopRef.current = null; });
    } catch (e) { setError(String(e.message || e)); setPlaying(null); }
  };
  const save = () => run(async () => {
    stopRef.current && stopRef.current();
    const r = processAudio(clip.channels, clip.rate, opt);
    if (!r.channels[0].length) throw new Error("The clip is empty. Move the end handle to the right of the start handle.");
    const blob = wavBlob(r.channels, r.rate, bits);
    setResult({ blob, name: `${baseName(name)}-edited.wav`, extra: `${formatTime(r.seconds)} · peak ${num(gainToDb(r.peak), 1)} dB`, clipped: r.peak >= 1 });
  });

  if (!clip) {
    return (
      <div className="grid gap-4">
        <Dropzone accept="audio/*" multiple={false} filter={isAudio} onFiles={load} icon="headphones" title="Drop an audio file here" hint="MP3, WAV, M4A, OGG, FLAC and more. It stays on this device." />
        {busy && <p className="text-muted text-center text-sm" role="status">Reading the file…</p>}
        <ErrorNote>{error}</ErrorNote>
      </div>
    );
  }
  return (
    <div className="grid gap-4">
      <Panel title={name}>
        <div className="grid gap-4">
          <Waveform peaks={peaks} start={start} end={end} seconds={clip.seconds} />
          <p className="text-muted text-sm">Length {formatTime(clip.seconds)} · {clip.rate} Hz · {clip.channels.length === 1 ? "mono" : "stereo"} · loudest point {num(gainToDb(peakOf(clip.channels)), 1)} dB</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Start"><Slider value={start} onChange={(v) => setStart(Math.min(v, Math.max(0, end - 0.05)))} min={0} max={clip.seconds} step={0.01} format={formatTime} /></Field>
            <Field label="End"><Slider value={end} onChange={(v) => setEnd(Math.max(v, Math.min(clip.seconds, start + 0.05)))} min={0} max={clip.seconds} step={0.01} format={formatTime} /></Field>
          </div>
        </div>
      </Panel>
      <Panel title="Changes">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Fade in"><Slider value={fadeIn} onChange={setFadeIn} min={0} max={10} step={0.1} format={(v) => `${v}s`} /></Field>
          <Field label="Fade out"><Slider value={fadeOut} onChange={setFadeOut} min={0} max={10} step={0.1} format={(v) => `${v}s`} /></Field>
          <Field label="Volume" hint={normalize ? "Turned off while Make as loud as possible is on." : "Above 0 dB can make loud parts crackle."}><Slider value={gainDb} onChange={setGainDb} min={-24} max={12} step={0.5} format={(v) => `${v > 0 ? "+" : ""}${v} dB`} /></Field>
          <Field label="Speed" hint="Faster is higher in pitch, like a tape."><Slider value={speed} onChange={setSpeed} min={0.5} max={2} step={0.05} format={(v) => `${num(v)}×`} /></Field>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 sm:col-span-2">
            <Toggle checked={normalize} onChange={setNormalize}>Make as loud as possible (no clipping)</Toggle>
            <Toggle checked={reverse} onChange={setReverse}>Reverse</Toggle>
            <Toggle checked={mono} onChange={setMono} >Make mono</Toggle>
          </div>
        </div>
      </Panel>
      <Panel title="Save">
        <div className="grid gap-4">
          <Field label="Quality"><Segmented label="WAV quality" value={bits} onChange={setBits} options={BITS} /></Field>
          <p className="text-muted text-sm">The new clip will be {formatTime(outSeconds)} long and is saved as a WAV file.</p>
          <ActionBar onClick={save} busy={busy} disabled={end - start <= 0} secondary={<button type="button" className="btn btn-soft btn-lg" onClick={preview}><Icon name={playing ? "pause" : "play"} size={18} /> {playing ? "Stop" : "Play preview"}</button>}>Save as WAV</ActionBar>
          <button type="button" className="btn btn-ghost btn-sm justify-self-start" onClick={() => { stopRef.current && stopRef.current(); setClip(null); setResult(null); }}>Choose another file</button>
        </div>
      </Panel>
      <ErrorNote>{error}</ErrorNote>
      {result && <ResultCard title="Your clip is ready" files={[{ blob: result.blob, name: result.name, extra: result.extra }]} note={result.clipped ? "Some loud parts reach the limit and may crackle. Lower the volume or use Make as loud as possible." : undefined} />}
    </div>
  );
}

// ─── Join ───────────────────────────────────────────────────────────────
export function AudioJoiner() {
  const [items, setItems] = useState([]);
  const [gap, setGap] = useState(0);
  const [bits, setBits] = useState(16);
  const [result, setResult] = useState(null);
  const id = useRef(1);
  const { busy, error, setError, run } = useJob();
  const add = useCallback(async (files) => {
    setResult(null);
    const added = await run(async () => {
      const out = [];
      for (const file of files) out.push({ id: id.current++, file, clip: await decodeFile(file) });
      return out;
    });
    if (added) setItems((l) => [...l, ...added.map((a) => ({ ...a, extra: formatTime(a.clip.seconds) }))]);
  }, [run]);
  const join = () => run(async () => {
    const r = joinClips(items.map((i) => i.clip), gap);
    setResult({ blob: wavBlob(r.channels, r.rate, bits), name: "joined-audio.wav", extra: `${formatTime(r.seconds)} · ${r.rate} Hz` });
  });
  return (
    <div className="grid gap-4">
      <Dropzone accept="audio/*" filter={isAudio} onFiles={add} icon="headphones" title={items.length ? "Add more audio files" : "Drop your audio files here"} hint="They are joined in the order shown below." compact={items.length > 0} />
      {busy && !result && <p className="text-muted text-center text-sm" role="status">Reading the files…</p>}
      <ErrorNote>{error}</ErrorNote>
      {items.length > 0 && (
        <>
          <FileList items={items} onMove={(i, d) => { setItems((l) => moveItem(l, i, d)); setResult(null); }} onRemove={(i) => { setItems((l) => l.filter((_, k) => k !== i)); setResult(null); }} />
          <Panel title="Join">
            <div className="grid gap-4">
              <Field label="Silence between files"><Slider value={gap} onChange={setGap} min={0} max={5} step={0.1} format={(v) => `${v}s`} /></Field>
              <Field label="Quality"><Segmented label="WAV quality" value={bits} onChange={setBits} options={BITS} /></Field>
              <Note>The result uses the sample rate of the first file. Mono files are copied to both sides when mixed with stereo ones.</Note>
              <ActionBar onClick={() => { setError(""); join(); }} busy={busy} disabled={items.length < 2}>Join {items.length} files</ActionBar>
              {items.length < 2 && <Note>Add at least two files.</Note>}
            </div>
          </Panel>
        </>
      )}
      {result && <ResultCard title="Your joined audio is ready" files={[result]} onReset={() => { setItems([]); setResult(null); }} />}
    </div>
  );
}

// ─── Tone generator ─────────────────────────────────────────────────────
const TONE_PRESETS = [["A4 (440 Hz)", 440], ["Middle C", 261.63], ["1 kHz test tone", 1000], ["50 Hz hum", 50], ["100 Hz", 100], ["10 kHz", 10000], ["17 kHz", 17000]];
const toFreq = (pos) => 20 * Math.pow(1000, pos / 1000);
const toPos = (f) => Math.round((Math.log(Math.max(20, Math.min(20000, f)) / 20) / Math.log(1000)) * 1000);

export function ToneGenerator() {
  const [freq, setFreq] = useState(440);
  const [type, setType] = useState("sine");
  const [volume, setVolume] = useState(0.2);
  const [playing, setPlaying] = useState(false);
  const [seconds, setSeconds] = useState(5);
  const [error, setError] = useState("");
  const nodes = useRef(null);

  const stop = useCallback(() => {
    const n = nodes.current;
    if (!n) return;
    nodes.current = null;
    const t = n.ctx.currentTime;
    n.gain.gain.cancelScheduledValues(t);
    n.gain.gain.setValueAtTime(n.gain.gain.value, t);
    n.gain.gain.linearRampToValueAtTime(0, t + 0.05);
    n.osc.stop(t + 0.06);
    setPlaying(false);
  }, []);
  const start = () => {
    try {
      const ctx = audioCtx();
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = type; osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, ctx.currentTime); gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + 0.03);
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      nodes.current = { ctx, osc, gain };
      setPlaying(true); setError("");
    } catch (e) { setError(String(e.message || e)); }
  };
  useEffect(() => { const n = nodes.current; if (n) { n.osc.type = type; n.osc.frequency.setTargetAtTime(freq, n.ctx.currentTime, 0.01); } }, [freq, type]);
  useEffect(() => { const n = nodes.current; if (n) n.gain.gain.setTargetAtTime(volume, n.ctx.currentTime, 0.01); }, [volume]);
  useEffect(() => stop, [stop]);

  const note = freqToNote(freq);
  const [file, setFile] = useState(null);
  const makeFile = () => {
    const ch = toneChannels({ freq, type, seconds, rate: 44100, volume });
    setFile({ blob: wavBlob(ch, 44100, 16), name: `tone-${num(freq, 1)}hz-${type}.wav` });
  };
  return (
    <div className="grid gap-4">
      <Panel title="Tone">
        <div className="grid gap-4">
          <div className="grid items-end gap-4 sm:grid-cols-[10rem_1fr]">
            <Field label="Frequency (Hz)">
              <input type="number" className="input" min={20} max={20000} step="any" value={freq} aria-label="Frequency in hertz" onChange={(e) => { const v = Number(e.target.value); if (Number.isFinite(v)) setFreq(Math.min(20000, Math.max(20, v))); }} />
            </Field>
            <input type="range" min={0} max={1000} value={toPos(freq)} onChange={(e) => setFreq(Math.round(toFreq(Number(e.target.value)) * 100) / 100)} aria-label="Frequency slider" className="w-full accent-[var(--tool)]" />
          </div>
          {note && <p className="text-muted text-sm">Nearest note: <strong>{note.name}{note.octave}</strong> ({note.cents > 0 ? "+" : ""}{note.cents} cents)</p>}
          <div className="flex flex-wrap gap-2">{TONE_PRESETS.map(([l, f]) => <button key={l} type="button" className="pill" onClick={() => setFreq(f)}>{l}</button>)}</div>
          <Field label="Wave"><Segmented label="Wave shape" value={type} onChange={setType} options={opts(WAVES)} /></Field>
          <Field label="Volume" hint="Start low. High, pure tones can be tiring or harmful at loud volume."><Slider value={volume} onChange={setVolume} min={0} max={1} step={0.01} format={(v) => `${Math.round(v * 100)}%`} /></Field>
          <div className="flex flex-wrap gap-3">
            <button type="button" className="btn btn-primary btn-lg min-w-[10rem]" onClick={playing ? stop : start}><Icon name={playing ? "pause" : "play"} size={18} /> {playing ? "Stop" : "Play"}</button>
          </div>
          <ErrorNote>{error}</ErrorNote>
        </div>
      </Panel>
      <Panel title="Save as a file">
        <div className="grid gap-4">
          <Field label="Length"><Slider value={seconds} onChange={setSeconds} min={1} max={60} format={(v) => `${v}s`} /></Field>
          <div><button type="button" className="btn btn-soft" onClick={makeFile}>Make WAV file</button></div>
          {file && <ResultCard title="Your tone is ready" files={[file]} />}
        </div>
      </Panel>
    </div>
  );
}

// ─── Metronome ──────────────────────────────────────────────────────────
const SUBS = [{ value: 1, label: "Beats" }, { value: 2, label: "Eighths" }, { value: 3, label: "Triplets" }, { value: 4, label: "Sixteenths" }];

export function Metronome() {
  const [bpm, setBpm] = useState(100);
  const [beats, setBeats] = useState(4);
  const [sub, setSub] = useState(1);
  const [accent, setAccent] = useState(true);
  const [volume, setVolume] = useState(0.6);
  const [running, setRunning] = useState(false);
  const [beat, setBeat] = useState(-1);
  const [error, setError] = useState("");
  const cfg = useRef({});
  cfg.current = { bpm, beats, sub, accent, volume };
  const run = useRef(null);

  const click = (ctx, when, strong, weak) => {
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.frequency.value = strong ? 1600 : weak ? 700 : 1100;
    const v = cfg.current.volume * (weak ? 0.5 : 1);
    g.gain.setValueAtTime(0.0001, when); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), when + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, when + 0.06);
    osc.connect(g).connect(ctx.destination);
    osc.start(when); osc.stop(when + 0.08);
  };
  const stop = useCallback(() => {
    const r = run.current;
    if (r) { clearInterval(r.timer); r.uiTimers.forEach(clearTimeout); }
    run.current = null;
    setRunning(false); setBeat(-1);
  }, []);
  const start = () => {
    try {
      const ctx = audioCtx();
      const r = { tick: 0, next: ctx.currentTime + 0.08, uiTimers: [], timer: 0 };
      const pump = () => {
        while (r.next < ctx.currentTime + 0.15) {
          const { bpm: b, beats: bt, sub: s, accent: ac } = cfg.current;
          const pos = Math.floor(r.tick / s) % bt, subPos = r.tick % s;
          click(ctx, r.next, ac && pos === 0 && subPos === 0, subPos !== 0);
          if (subPos === 0) { const ms = Math.max(0, (r.next - ctx.currentTime) * 1000); const t = setTimeout(() => run.current === r && setBeat(pos), ms); r.uiTimers.push(t); if (r.uiTimers.length > 16) r.uiTimers.shift(); }
          r.next += 60 / b / s;
          r.tick++;
        }
      };
      r.timer = setInterval(pump, 25);
      run.current = r;
      pump();
      setRunning(true); setError("");
    } catch (e) { setError(String(e.message || e)); }
  };
  useEffect(() => stop, [stop]);
  const set = (v) => setBpm(Math.min(300, Math.max(30, Math.round(Number(v) || 0))));
  return (
    <div className="grid gap-4">
      <Panel title="Tempo">
        <div className="grid gap-5">
          <div className="text-center">
            <p className="text-6xl font-extrabold tabular-nums" aria-live="off">{bpm}</p>
            <p className="text-muted text-sm">beats per minute · {tempoName(bpm)}</p>
          </div>
          <div className="flex items-center justify-center gap-2">
            {[-5, -1].map((d) => <button key={d} type="button" className="btn btn-soft btn-sm" onClick={() => set(bpm + d)} aria-label={`${d} beats per minute`}>{d}</button>)}
            <input type="number" className="input w-24 text-center" min={30} max={300} value={bpm} aria-label="Beats per minute" onChange={(e) => set(e.target.value)} />
            {[1, 5].map((d) => <button key={d} type="button" className="btn btn-soft btn-sm" onClick={() => set(bpm + d)} aria-label={`plus ${d} beats per minute`}>+{d}</button>)}
          </div>
          <input type="range" min={30} max={300} value={bpm} onChange={(e) => set(e.target.value)} aria-label="Tempo slider" className="w-full accent-[var(--tool)]" />
          <div className="flex flex-wrap justify-center gap-2" aria-label="Beat lights" role="img">
            {Array.from({ length: beats }, (_, i) => <span key={i} className="h-5 w-5 rounded-full border border-[var(--line-strong)] transition-colors" style={{ background: running && beat === i ? (accent && i === 0 ? "#f59e0b" : "var(--tool)") : "transparent" }} />)}
          </div>
          <div className="flex justify-center"><button type="button" className="btn btn-primary btn-lg min-w-[10rem]" onClick={running ? stop : start}><Icon name={running ? "pause" : "play"} size={18} /> {running ? "Stop" : "Start"}</button></div>
          <ErrorNote>{error}</ErrorNote>
        </div>
      </Panel>
      <Panel title="Rhythm">
        <div className="grid gap-4">
          <Field label="Beats in a bar"><Slider value={beats} onChange={setBeats} min={1} max={12} /></Field>
          <Field label="Clicks per beat"><Segmented label="Clicks per beat" value={sub} onChange={setSub} options={SUBS} /></Field>
          <Field label="Volume"><Slider value={volume} onChange={setVolume} min={0.05} max={1} step={0.05} format={(v) => `${Math.round(v * 100)}%`} /></Field>
          <Toggle checked={accent} onChange={setAccent}>Higher click on the first beat</Toggle>
        </div>
      </Panel>
    </div>
  );
}

// ─── Tap tempo ──────────────────────────────────────────────────────────
export function TapTempo() {
  const [taps, setTaps] = useState([]);
  const tap = useCallback(() => {
    const now = performance.now();
    setTaps((l) => (l.length && now - l[l.length - 1] > 2500 ? [now] : [...l, now].slice(-16)));
  }, []);
  useEffect(() => {
    const onKey = (e) => {
      if (e.code !== "Space" || e.repeat) return;
      const t = e.target;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.tagName === "BUTTON")) return;
      e.preventDefault(); tap();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [tap]);
  const r = bpmFromTaps(taps);
  const [manual, setManual] = useState(120);
  const bpm = r ? r.bpm : manual;
  const rows = noteLengths(bpm);
  return (
    <div className="grid gap-4">
      <Panel title="Tap along to the beat">
        <div className="grid justify-items-center gap-4 text-center">
          <button type="button" onPointerDown={(e) => { e.preventDefault(); tap(); }} onKeyDown={(e) => { if (e.key === "Enter") tap(); }} className="grid h-44 w-44 place-items-center rounded-full text-white shadow-lg active:scale-95" style={{ background: "var(--tool)" }} aria-label="Tap here to the beat">
            <span className="text-lg font-bold">Tap</span>
          </button>
          <p className="text-muted text-xs">You can also press the space bar. Tap at least twice. After a pause of 2.5 seconds it starts again.</p>
          <div role="status" aria-live="polite">
            <p className="text-5xl font-extrabold tabular-nums">{r ? num(r.bpm, 1) : "–"}</p>
            <p className="text-muted text-sm">{r ? `BPM · ${tempoName(r.bpm)} · ${r.taps} taps` : "BPM"}</p>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setTaps([])} disabled={!taps.length}>Reset</button>
        </div>
      </Panel>
      <Panel title={`Note lengths at ${num(bpm, 1)} BPM`}>
        <div className="grid gap-3">
          {!r && (
            <Field label="No taps yet. Type a tempo instead:"><input type="number" className="input w-32" min={20} max={400} value={manual} aria-label="Tempo to use for the table" onChange={(e) => setManual(Math.min(400, Math.max(20, Number(e.target.value) || 120)))} /></Field>
          )}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-left"><th className="py-1 pr-4 font-semibold">Note</th><th className="py-1 pr-4 font-semibold">Normal (ms)</th><th className="py-1 pr-4 font-semibold">Dotted (ms)</th><th className="py-1 font-semibold">Triplet (ms)</th></tr></thead>
              <tbody>{rows.map((x) => <tr key={x.label} className="border-t border-[var(--line)] tabular-nums"><td className="py-1 pr-4 font-semibold">{x.label}</td><td className="py-1 pr-4">{num(x.straight, 1)}</td><td className="py-1 pr-4">{num(x.dotted, 1)}</td><td className="py-1">{num(x.triplet, 1)}</td></tr>)}</tbody>
            </table>
          </div>
          <Note>Use these as delay or reverb times in a music program. One beat (1/4) lasts {num(60000 / bpm, 1)} ms.</Note>
        </div>
      </Panel>
    </div>
  );
}

// ─── Instrument tuner ───────────────────────────────────────────────────
export function InstrumentTuner() {
  const [tuningId, setTuningId] = useState("guitar");
  const [a4, setA4] = useState(440);
  const [running, setRunning] = useState(false);
  const [reading, setReading] = useState(null); // { freq }
  const [error, setError] = useState("");
  const rt = useRef(null);
  const tuning = TUNINGS.find((t) => t.id === tuningId);
  const strings = tuning.notes.map((n) => { const midi = parseNote(n); return { name: n, midi, freq: midiToFreq(midi, a4) }; });

  const stop = useCallback(() => {
    const r = rt.current;
    rt.current = null;
    if (r) { cancelAnimationFrame(r.raf); r.stream.getTracks().forEach((t) => t.stop()); r.ctx.close().catch(() => {}); }
    setRunning(false); setReading(null);
  }, []);
  const start = async () => {
    setError("");
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("This browser cannot use a microphone here. Open the page over https in a current browser.");
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      const AC = window.AudioContext || window.webkitAudioContext;
      const ctx = new AC();
      const src = ctx.createMediaStreamSource(stream), an = ctx.createAnalyser();
      an.fftSize = 4096;
      src.connect(an);
      const buf = new Float32Array(an.fftSize), recent = [];
      const r = { stream, ctx, raf: 0, last: 0 };
      const loop = (t) => {
        if (rt.current !== r) return;
        if (t - r.last > 70) {
          r.last = t;
          an.getFloatTimeDomainData(buf);
          const f = detectPitch(buf, ctx.sampleRate, { minFreq: 40, maxFreq: 1500 });
          recent.push(f); if (recent.length > 3) recent.shift();
          const ok = recent.filter(Boolean).sort((x, y) => x - y);
          setReading(ok.length >= 2 ? { freq: ok[Math.floor(ok.length / 2)] } : null);
        }
        r.raf = requestAnimationFrame(loop);
      };
      rt.current = r;
      r.raf = requestAnimationFrame(loop);
      setRunning(true);
    } catch (e) {
      const m = e && e.name === "NotAllowedError" ? "The microphone is blocked. Allow it in your browser, then try again." : e && e.name === "NotFoundError" ? "No microphone was found." : String((e && e.message) || e);
      setError(m);
    }
  };
  useEffect(() => stop, [stop]);

  // The string (or, for chromatic, the note) the sound is closest to, and how far off it is in cents.
  let target = null, cents = null;
  if (reading) {
    if (strings.length) {
      target = strings.reduce((best, s) => (Math.abs(Math.log2(reading.freq / s.freq)) < Math.abs(Math.log2(reading.freq / best.freq)) ? s : best));
    } else { const n = freqToNote(reading.freq, a4); if (n) target = { name: `${n.name}${n.octave}`, freq: n.freq }; }
    if (target) cents = 1200 * Math.log2(reading.freq / target.freq);
  }
  const inTune = cents !== null && Math.abs(cents) <= 5;
  const needle = cents === null ? 50 : 50 + Math.max(-50, Math.min(50, cents));
  return (
    <div className="grid gap-4">
      <Panel title="Tuner">
        <div className="grid gap-5">
          <div className="text-center" role="status" aria-live="polite">
            {target ? (
              <>
                <p className="text-6xl font-extrabold" style={{ color: inTune ? "#16a34a" : undefined }}>{target.name}</p>
                <p className="text-muted text-sm">{num(reading.freq, 1)} Hz · {inTune ? "In tune" : cents < 0 ? `${Math.round(-cents)} cents low: tune up` : `${Math.round(cents)} cents high: tune down`}</p>
              </>
            ) : (
              <>
                <p className="text-6xl font-extrabold text-[var(--muted)]">–</p>
                <p className="text-muted text-sm">{running ? "Play one note and let it ring." : "Press Start and allow the microphone."}</p>
              </>
            )}
          </div>
          <div className="relative mx-auto h-10 w-full max-w-md" role="img" aria-label={cents === null ? "Tuning meter, no sound yet" : `Tuning meter, ${Math.round(cents)} cents`}>
            <div className="absolute inset-x-0 top-4 h-2 rounded-full bg-[var(--surface-3)]" />
            <div className="absolute top-2 h-6 w-0.5 bg-[var(--fg)]" style={{ left: "50%" }} />
            <div className="absolute left-[40%] top-4 h-2 w-[20%] rounded-full" style={{ background: "#16a34a55" }} />
            <div className="absolute top-1 h-8 w-1.5 -translate-x-1/2 rounded-full transition-[left] duration-100" style={{ left: `${needle}%`, background: inTune ? "#16a34a" : "var(--tool)", opacity: cents === null ? 0.25 : 1 }} />
          </div>
          <div className="flex justify-center"><button type="button" className="btn btn-primary btn-lg min-w-[10rem]" onClick={running ? stop : start}><Icon name={running ? "pause" : "play"} size={18} /> {running ? "Stop" : "Start"}</button></div>
          <ErrorNote>{error}</ErrorNote>
          <Note>Your microphone is only used to hear the pitch. Nothing is recorded or sent anywhere. Tune in a quiet room, one string at a time.</Note>
        </div>
      </Panel>
      <Panel title="Instrument">
        <div className="grid gap-4">
          <Field label="Tuning">
            <select className="input" value={tuningId} onChange={(e) => setTuningId(e.target.value)} aria-label="Tuning">{TUNINGS.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select>
          </Field>
          <Field label="A4 reference (Hz)" hint="Most music uses 440."><input type="number" className="input w-28" min={400} max={480} step={0.5} value={a4} aria-label="A4 reference frequency" onChange={(e) => { const v = Number(e.target.value); if (v >= 400 && v <= 480) setA4(v); }} /></Field>
          {strings.length > 0 && (
            <div>
              <p className="mb-2 text-sm font-semibold">Hear a string</p>
              <div className="flex flex-wrap gap-2">{strings.map((s) => <button key={s.name} type="button" className="pill" onClick={() => { try { playTone(s.freq, 1.5, "triangle", 0.3); } catch (e) { setError(String(e.message || e)); } }}>{s.name} · {num(s.freq, 1)} Hz</button>)}</div>
            </div>
          )}
        </div>
      </Panel>
    </div>
  );
}

// ─── Note and frequency ─────────────────────────────────────────────────
export function NoteFrequency() {
  const [mode, setMode] = useState("note");
  const [name, setName] = useState("A");
  const [octave, setOctave] = useState(4);
  const [freq, setFreq] = useState(440);
  const [midiIn, setMidiIn] = useState(69);
  const [a4, setA4] = useState(440);
  const [error, setError] = useState("");

  let midi = null, hz = null, cents = null;
  if (mode === "note") { midi = parseNote(`${name}${octave}`); if (midi !== null) hz = midiToFreq(midi, a4); }
  else if (mode === "midi") { if (Number.isInteger(midiIn) && midiIn >= 0 && midiIn <= 127) { midi = midiIn; hz = midiToFreq(midi, a4); } }
  else if (freq > 0) { const n = freqToNote(freq, a4); if (n) { midi = n.midi; hz = Number(freq); cents = n.cents; } }
  const valid = midi !== null && hz > 0;
  const tableOct = valid ? Math.floor(midi / 12) - 1 : 4;
  const table = NOTE_NAMES.map((n, i) => { const m = 12 * (tableOct + 1) + i; return { label: noteLabel(m), hz: midiToFreq(m, a4), active: m === midi }; });
  const rows = valid ? [["Note", noteLabel(midi)], ["MIDI number", String(midi)], ["Frequency", `${num(hz, 3)} Hz`], ...(cents !== null ? [["Off from the note", `${cents > 0 ? "+" : ""}${cents} cents`]] : []), ["Wavelength in air", `${num(wavelengthM(hz), 3)} m`], ["One cycle lasts", `${num(1000 / hz, 3)} ms`]] : [];
  return (
    <div className="grid gap-4">
      <Panel title="Find a note">
        <div className="grid gap-4">
          <Segmented label="Start from" value={mode} onChange={setMode} options={[{ value: "note", label: "Note name" }, { value: "freq", label: "Frequency" }, { value: "midi", label: "MIDI number" }]} />
          {mode === "note" && (
            <div className="flex flex-wrap gap-4">
              <Field label="Note"><select className="input" value={name} onChange={(e) => setName(e.target.value)} aria-label="Note name">{NOTE_NAMES.map((n) => <option key={n}>{n}</option>)}</select></Field>
              <Field label="Octave"><input type="number" className="input w-24" min={-1} max={9} value={octave} aria-label="Octave" onChange={(e) => setOctave(Math.min(9, Math.max(-1, Math.round(Number(e.target.value) || 0))))} /></Field>
            </div>
          )}
          {mode === "freq" && <Field label="Frequency (Hz)"><input type="number" className="input w-40" min={1} step="any" value={freq} aria-label="Frequency in hertz" onChange={(e) => setFreq(e.target.value === "" ? "" : Number(e.target.value))} /></Field>}
          {mode === "midi" && <Field label="MIDI number (0 to 127)"><input type="number" className="input w-32" min={0} max={127} value={midiIn} aria-label="MIDI number" onChange={(e) => setMidiIn(e.target.value === "" ? "" : Number(e.target.value))} /></Field>}
          <Field label="A4 reference (Hz)" hint="Most music uses 440."><input type="number" className="input w-28" min={400} max={480} step={0.5} value={a4} aria-label="A4 reference frequency" onChange={(e) => { const v = Number(e.target.value); if (v >= 400 && v <= 480) setA4(v); }} /></Field>
        </div>
      </Panel>
      <Panel title="Result">
        {!valid ? <ErrorNote>Enter a valid {mode === "freq" ? "frequency above zero" : mode === "midi" ? "MIDI number from 0 to 127" : "note"}.</ErrorNote> : (
          <div className="grid gap-4">
            <dl className="grid gap-2 sm:grid-cols-2">
              {rows.map(([k, v]) => <div key={k} className="card p-3"><dt className="text-muted text-xs">{k}</dt><dd className="text-lg font-bold tabular-nums" data-testid={`nf-${k}`}>{v}</dd></div>)}
            </dl>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn btn-soft btn-sm" onClick={() => { try { playTone(hz, 1.5); setError(""); } catch (e) { setError(String(e.message || e)); } }}><Icon name="play" size={15} /> Hear it</button>
              <CopyButton text={`${num(hz, 3)} Hz`} label="Copy frequency" />
            </div>
            <ErrorNote>{error}</ErrorNote>
          </div>
        )}
      </Panel>
      {valid && (
        <Panel title={`Octave ${tableOct}`}>
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {table.map((t) => <li key={t.label} className="card p-2 text-sm" style={t.active ? { borderColor: "var(--tool)", borderWidth: 2 } : undefined}><span className="font-bold">{t.label}</span> <span className="text-muted tabular-nums">{num(t.hz, 2)} Hz</span></li>)}
          </ul>
        </Panel>
      )}
    </div>
  );
}
