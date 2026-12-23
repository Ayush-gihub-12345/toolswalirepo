"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { encodeWav, formatTime, waveformPeaks } from "@/lib/qubit/audio.js";

// Helpers shared by the newer sound tools: opening a file, playing samples, a wave picture and saving. Nothing is uploaded.

export const isAudio = (f) => /^(audio|video)\//.test(f.type) || /\.(mp3|wav|ogg|oga|m4a|aac|flac|opus|webm|weba|mp4|mov)$/i.test(f.name);
let shared = null;
export function audioCtx() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) throw new Error("This browser cannot play or open sound.");
  if (!shared || shared.state === "closed") shared = new AC();
  if (shared.state === "suspended") shared.resume();
  return shared;
}
export async function openSound(file) {
  if (file.size > 300 * 1048576) throw new Error(`${file.name} is larger than 300 MB. Cut it into smaller parts first.`);
  let b; try { b = await audioCtx().decodeAudioData(await file.arrayBuffer()); } catch { throw new Error(`${file.name || "This recording"} could not be opened. Try MP3, WAV, M4A, OGG or FLAC.`); }
  return { ch: Array.from({ length: Math.min(2, b.numberOfChannels) }, (_, i) => b.getChannelData(i).slice()), rate: b.sampleRate, secs: b.duration, name: (file.name || "recording").replace(/\.[^.]+$/, "") };
}
export const wavOf = (ch, rate, bits = 16) => { const w = encodeWav(ch, rate, bits); return w instanceof Blob ? w : new Blob([w], { type: "audio/wav" }); };
export const breathe = () => new Promise((r) => setTimeout(r, 30));

/** Plays one sound at a time. Returns { on: the key that plays, play(key, channels, rate), stop, at: seconds } */
export function usePlay() {
  const [on, setOn] = useState(null), now = useRef(null);
  const stop = useCallback(() => { const s = now.current; now.current = null; if (s) { s.onended = null; try { s.stop(); } catch { /* over already */ } } setOn(null); }, []);
  const play = useCallback((key, ch, rate, gain = 1) => { stop(); const ac = audioCtx(), b = ac.createBuffer(ch.length, Math.max(1, ch[0].length), rate), s = ac.createBufferSource(), g = ac.createGain(); ch.forEach((c, i) => b.copyToChannel(c, i)); g.gain.value = gain; s.buffer = b; s.connect(g).connect(ac.destination); s.onended = () => { if (now.current === s) { now.current = null; setOn(null); } }; now.current = s; s.start(); setOn(key); }, [stop]);
  useEffect(() => stop, [stop]);
  return { on, play, stop };
}

/** The shape of a sound. `marks` shades stretches of time in seconds. */
export function Wave({ ch, rate, marks = [], label = "Sound wave", height = 110 }) {
  const ref = useRef(null);
  useEffect(() => { const c = ref.current; if (!c || !ch) return; const g = c.getContext("2d"), W = c.width, H = c.height, s = getComputedStyle(c), p = waveformPeaks(ch, 300), bw = W / p.length, secs = ch[0].length / rate; g.clearRect(0, 0, W, H); g.fillStyle = s.getPropertyValue("--tool").trim() || "#6366f1"; p.forEach((v, i) => { const h = Math.max(2, v * (H - 8)); g.beginPath(); g.roundRect(i * bw + 0.5, (H - h) / 2, Math.max(1, bw - 1.2), h, 2); g.fill(); }); g.fillStyle = "rgba(220,38,38,.4)"; marks.forEach(([a, b]) => g.fillRect((a / secs) * W, 0, Math.max(2, ((b - a) / secs) * W), H)); }, [ch, rate, marks]);
  return <figure><canvas ref={ref} width={900} height={height} className="w-full rounded-xl bg-[var(--surface-2)]" style={{ height: height * 0.8 }} role="img" aria-label={label} /><figcaption className="text-muted mt-1 text-end text-xs tabular-nums">{formatTime(ch[0].length / rate)}</figcaption></figure>;
}
