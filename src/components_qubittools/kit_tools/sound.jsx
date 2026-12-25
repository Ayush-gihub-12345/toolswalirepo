"use client";

import { useState } from "react";
import { AUDIO_IN, AUDIO_OUT, BITRATES, SAMPLE_RATES, applyGain, gainTo, mp3Size, peak, resample, toMono, toPcm16, toWav } from "@/lib/qubit-kits/media.js";
import { formatBytes } from "@/lib/qubit/image-math.js";
import { trim } from "@/lib/qubit-kits/make.js";
import { ActionBar, Dropzone, ErrorNote, Field, Panel, ResultCard, Toggle, useJob } from "../kit.jsx";
import { loadScript } from "../utils.js";
import { Facts, Num } from "./facts.jsx";

const inOf = (id) => AUDIO_IN.find((x) => x.id === id);
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;

/** Decodes any sound the browser can read into plain samples. */
async function decode(file) {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) throw new Error("This browser cannot read sound files.");
  const ctx = new Ctx();
  try {
    const audio = await ctx.decodeAudioData(await file.arrayBuffer());
    return { channels: Array.from({ length: audio.numberOfChannels }, (_, i) => audio.getChannelData(i)), rate: audio.sampleRate, seconds: audio.duration };
  } catch {
    throw new Error(`${file.name} could not be read. Your browser may not support this format: try converting it to WAV first, or use a recent Chrome or Edge.`);
  } finally { ctx.close?.(); }
}
async function encodeMp3(channels, rate, kbps, onProgress) {
  await loadScript("/vendor/qubit/lame.min.js");
  const Lame = window.lamejs;
  if (!Lame) throw new Error("The MP3 encoder could not be loaded. Check your connection and try again.");
  const count = Math.min(2, channels.length);
  const encoder = new Lame.Mp3Encoder(count, rate, kbps);
  const left = toPcm16(channels[0]), right = count > 1 ? toPcm16(channels[1]) : null;
  const block = 1152, parts = [];
  for (let i = 0; i < left.length; i += block) {
    const piece = count > 1 ? encoder.encodeBuffer(left.subarray(i, i + block), right.subarray(i, i + block)) : encoder.encodeBuffer(left.subarray(i, i + block));
    if (piece.length) parts.push(new Uint8Array(piece));
    if (i % (block * 200) === 0) { onProgress?.(i / left.length); await new Promise((r) => setTimeout(r)); }
  }
  const last = encoder.flush();
  if (last.length) parts.push(new Uint8Array(last));
  return new Blob(parts, { type: "audio/mpeg" });
}

/** Every "X to MP3 or WAV" page, with the quality options that page is about. */
export function Audio({ p, id }) {
  const from = inOf(p.from), to = AUDIO_OUT.find((x) => x.id === p.to) || AUDIO_OUT[0];
  const [file, setFile] = useState(null);
  const [info, setInfo] = useState(null);
  const [bitrate, setBitrate] = useState(String(p.bitrate || 192));
  const [rate, setRate] = useState(String(p.rate || 0));
  const [mono, setMono] = useState(false);
  const [result, setResult] = useState(null);
  const { busy, error, setError, progress, run } = useJob();

  const take = async ([f]) => {
    setResult(null); setInfo(null); setError("");
    setFile(f);
    try { const a = await decode(f); setInfo({ seconds: a.seconds, rate: a.rate, channels: a.channels.length, peak: peak(a.channels) }); }
    catch (e) { setError(e.message); setFile(null); }
  };

  const convert = () => run(async (setProgress) => {
    const audio = await decode(file);
    let channels = mono ? toMono(audio.channels) : audio.channels;
    let outRate = audio.rate;
    if (Number(rate) > 0 && Number(rate) !== audio.rate) { channels = channels.map((c) => resample(c, audio.rate, Number(rate))); outRate = Number(rate); }
    const name = file.name.replace(/\.[^.]+$/, "");
    if (to.id === "mp3") {
      const blob = await encodeMp3(channels, outRate, Number(bitrate), setProgress);
      setResult({ blob, name: `${name}.mp3` });
    } else {
      const bytes = toWav(channels, outRate, 16);
      setResult({ blob: new Blob([bytes], { type: "audio/wav" }), name: `${name}.wav` });
    }
    setProgress(1);
  });

  return (
    <div className="grid gap-5">
      <Dropzone multiple={false} accept={`audio/*,video/*,.${from.ext}`} onFiles={take} title={`Drop a ${from.name} file`} hint={`${from.note}. It is converted here in your browser.`} icon="headphones" />
      {info && (
        <Panel title={file.name}>
          <Facts rows={[["Length", clock(info.seconds)], ["Sample rate", `${info.rate.toLocaleString("en-US")} Hz`], ["Channels", info.channels === 1 ? "mono" : info.channels === 2 ? "stereo" : String(info.channels)], ["Size now", formatBytes(file.size)], ...(to.id === "mp3" ? [["Size as MP3", formatBytes(mp3Size(info.seconds, Number(bitrate)))]] : [["Size as WAV", formatBytes(info.seconds * (Number(rate) || info.rate) * 2 * (mono ? 1 : info.channels))]])]} />
        </Panel>
      )}
      {file && (
        <Panel title="Settings">
          <div className="grid gap-3 sm:grid-cols-2">
            {to.id === "mp3" && <Field label="Quality (kbit/s)"><select className="input" value={bitrate} onChange={(e) => setBitrate(e.target.value)}>{BITRATES.map((b) => <option key={b} value={b}>{b} kbps{b === 128 ? " — standard" : b === 320 ? " — best" : b <= 96 ? " — small file" : ""}</option>)}</select></Field>}
            <Field label="Sample rate"><select className="input" value={rate} onChange={(e) => setRate(e.target.value)}><option value="0">Keep as it is</option>{SAMPLE_RATES.map((r) => <option key={r} value={r}>{r.toLocaleString("en-US")} Hz</option>)}</select></Field>
            <div className="self-end"><Toggle checked={mono} onChange={setMono}>Mix down to mono</Toggle></div>
          </div>
        </Panel>
      )}
      {file && <ActionBar onClick={convert} busy={busy} progress={progress}>Convert to {to.name}</ActionBar>}
      <ErrorNote>{error}</ErrorNote>
      {result && <ResultCard files={[result]} note={`${to.name}${to.id === "mp3" ? ` at ${bitrate} kbit/s` : " at 16 bit"}.`} onReset={() => { setResult(null); setFile(null); setInfo(null); }} />}
      <p className="text-muted text-xs">{to.id === "mp3" ? "MP3 is made with the LAME encoder, which runs in your browser." : "WAV keeps everything, so the file is large."} The file is read, converted and saved on your own computer. {id.includes("video") || /mp4|mkv|mov/.test(p.from) ? "Only the sound is taken out; the picture is left behind." : ""}</p>
    </div>
  );
}

/** The "change the bitrate" and "change the sample rate" pages, which take any file the browser can read. */
export function AudioSetting({ p }) {
  const to = p.bitrate ? "mp3" : "wav";
  return <Audio p={{ from: "mp3", to, bitrate: p.bitrate, rate: p.rate }} id={`audio-${to}`} />;
}

export function AudioTool({ p }) {
  const [file, setFile] = useState(null);
  const [info, setInfo] = useState(null);
  const [db, setDb] = useState("-1");
  const [from, setFrom] = useState("0");
  const [to, setTo] = useState("30");
  const [result, setResult] = useState(null);
  const [size, setSize] = useState({ minutes: "3", kbps: "192" });
  const { busy, error, setError, progress, run } = useJob();
  const tool = p.tool;

  if (tool === "audio-size") {
    const seconds = (Number(size.minutes) || 0) * 60;
    return (
      <div className="grid gap-5">
        <div className="grid gap-3 sm:grid-cols-2">
          <Num label="Length (minutes)" value={size.minutes} onChange={(v) => setSize((s) => ({ ...s, minutes: v }))} />
          <Field label="Bitrate (kbit/s)"><select className="input" value={size.kbps} onChange={(e) => setSize((s) => ({ ...s, kbps: e.target.value }))}>{BITRATES.map((b) => <option key={b}>{b}</option>)}</select></Field>
        </div>
        <Panel title="File size" out>
          <Facts rows={[["As MP3", formatBytes(mp3Size(seconds, Number(size.kbps)))], ["As WAV, 44.1 kHz stereo", formatBytes(seconds * 44100 * 2 * 2)], ["As WAV, 16 kHz mono", formatBytes(seconds * 16000 * 2)], ["An hour at this bitrate", formatBytes(mp3Size(3600, Number(size.kbps)))], ["Hours on a 1 GB card", trim(1e9 / Math.max(1, mp3Size(3600, Number(size.kbps))), 1)]]} />
        </Panel>
      </div>
    );
  }
  if (tool === "audio-to-text-note") {
    const minutes = Number(size.minutes) || 0;
    return (
      <div className="grid gap-5">
        <div className="max-w-xs"><Num label="Recording length (minutes)" value={size.minutes} onChange={(v) => setSize((s) => ({ ...s, minutes: v }))} /></div>
        <Panel title="Typing it up" out>
          <Facts rows={[["Clear speech, one speaker", `${trim(minutes * 4, 0)} minutes of typing`], ["Two or more speakers", `${trim(minutes * 6, 0)} minutes`], ["Poor recording or accents", `${trim(minutes * 8, 0)} minutes`], ["Words, at 150 a minute", `${Math.round(minutes * 150).toLocaleString("en-US")}`], ["Pages, at 500 words", String(Math.ceil((minutes * 150) / 500))]]} />
        </Panel>
        <p className="text-muted text-sm">A rule of thumb is four minutes of typing for each minute of clear audio. Slowing playback to 75% usually saves more time than it costs.</p>
      </div>
    );
  }

  const take = async ([f]) => {
    setResult(null); setError(""); setFile(f);
    try { const a = await decode(f); setInfo({ seconds: a.seconds, rate: a.rate, channels: a.channels.length, peak: peak(a.channels) }); }
    catch (e) { setError(e.message); setFile(null); setInfo(null); }
  };
  const go = () => run(async (setProgress) => {
    const audio = await decode(file);
    let channels = audio.channels;
    let name = file.name.replace(/\.[^.]+$/, "");
    if (tool === "audio-mono") { channels = toMono(channels); name += "-mono"; }
    if (tool === "audio-stereo") { channels = channels.length === 1 ? [channels[0], channels[0]] : channels; name += "-stereo"; }
    if (tool === "audio-normalise") { channels = applyGain(channels, gainTo(channels, Number(db) || -1)); name += "-normalised"; }
    if (tool === "audio-gain") { channels = applyGain(channels, 10 ** ((Number(db) || 0) / 20)); name += "-gain"; }
    if (tool === "ringtone-maker") {
      const a = Math.max(0, Number(from) || 0), b = Math.min(audio.seconds, Number(to) || audio.seconds);
      if (b <= a) throw new Error("The end must come after the start.");
      channels = channels.map((c) => c.slice(Math.floor(a * audio.rate), Math.floor(b * audio.rate)));
      name += "-ringtone";
    }
    setProgress(0.5);
    if (tool === "ringtone-maker") {
      const blob = await encodeMp3(channels, audio.rate, 192, setProgress);
      setResult({ blob, name: `${name}.mp3` });
    } else {
      setResult({ blob: new Blob([toWav(channels, audio.rate, 16)], { type: "audio/wav" }), name: `${name}.wav` });
    }
    setProgress(1);
  });

  return (
    <div className="grid gap-5">
      <Dropzone multiple={false} accept="audio/*,video/*" onFiles={take} title="Drop a sound file" hint="It is read and changed here in your browser." icon="headphones" />
      {info && <Panel title={file.name}><Facts rows={[["Length", clock(info.seconds)], ["Sample rate", `${info.rate.toLocaleString("en-US")} Hz`], ["Channels", info.channels === 1 ? "mono" : "stereo"], ["Loudest peak", `${trim(20 * Math.log10(Math.max(1e-6, info.peak)), 1)} dB`]]} /></Panel>}
      {file && tool === "audio-normalise" && <div className="max-w-xs"><Num label="Bring the peak to (dB)" value={db} onChange={setDb} /></div>}
      {file && tool === "audio-gain" && <div className="max-w-xs"><Num label="Change by (dB)" value={db} onChange={setDb} /></div>}
      {file && tool === "ringtone-maker" && <div className="grid max-w-md gap-3 sm:grid-cols-2"><Num label="Start (seconds)" value={from} onChange={setFrom} /><Num label="End (seconds)" value={to} onChange={setTo} /></div>}
      {file && tool === "audio-info" && <Panel title="Everything we can read" out><Facts rows={[["File", file.name], ["Type", file.type || "not stated"], ["Size", formatBytes(file.size)], ["Length", clock(info?.seconds || 0)], ["Sample rate", `${(info?.rate || 0).toLocaleString("en-US")} Hz`], ["Channels", String(info?.channels || 0)], ["Average bitrate", `${Math.round((file.size * 8) / Math.max(1, info?.seconds || 1) / 1000)} kbit/s`]]} /></Panel>}
      {file && tool !== "audio-info" && <ActionBar onClick={go} busy={busy} progress={progress}>{tool === "ringtone-maker" ? "Make the ringtone" : "Save the new file"}</ActionBar>}
      <ErrorNote>{error}</ErrorNote>
      {result && <ResultCard files={[result]} onReset={() => { setResult(null); setFile(null); setInfo(null); }} />}
      <p className="text-muted text-xs">Everything happens in your browser; the file is never uploaded.</p>
    </div>
  );
}
