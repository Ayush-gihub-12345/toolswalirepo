"use client";
// Tools for a video file of your own: make a GIF, keep one part, or save its sound.
import { useEffect, useRef, useState } from "react";
import { formatTime, parseTime } from "@/lib/qubit/media-ops.js";
import { encodeWav } from "@/lib/qubit/audio.js";
import { gifFile, gifMapper, gifPalette } from "@/lib/qubit/gif.js";
import { Dropzone, ErrorNote, Field, Panel } from "../../kit.jsx";
import { makeCanvas, saveBlob } from "../../utils.js";
import { isVideo, pickRecorderType, seekTo, waitEvent } from "../../video_tools/video-utils.js";

const size = (n) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`), bare = (n) => n.replace(/\.[^.]+$/, "");

async function toGif({ url, from, to, width, fps, step, halted }) {
  const v = document.createElement("video"); v.muted = true; v.playsInline = true; v.preload = "auto"; v.src = url; await waitEvent(v, "loadeddata");
  const w = Math.min(width, v.videoWidth), h = Math.round((v.videoHeight * w) / v.videoWidth), c = makeCanvas(w, h), g = c.getContext("2d", { willReadFrequently: true }), n = Math.max(1, Math.round((to - from) * fps));
  if (n * w * h > 180e6) throw new Error("That GIF would be too big. Pick a shorter part, a smaller width or fewer frames.");
  const grab = async (i) => { await seekTo(v, Math.min(v.duration - 0.01, from + i / fps)); g.drawImage(v, 0, 0, w, h); return g.getImageData(0, 0, w, h).data; };
  const some = []; for (let k = 0; k < Math.min(8, n); k++) some.push(await grab(Math.floor((k * n) / Math.min(8, n))));
  const palette = gifPalette(some), map = gifMapper(palette), frames = [];
  for (let i = 0; i < n; i++) { if (halted()) return null; frames.push(map(await grab(i))); step(`Frame ${i + 1} of ${n}`); if (i % 5 === 4) await new Promise((r) => setTimeout(r)); }
  return { blob: new Blob(gifFile(w, h, palette, frames, Math.round(100 / fps)), { type: "image/gif" }), ext: "gif", note: `${n} frames, ${w} × ${h}` };
}
async function toPart({ url, from, to, step, halted }) {
  const type = pickRecorderType(); if (!type || !HTMLCanvasElement.prototype.captureStream) throw new Error("Saving video does not work in this browser. Use a recent Chrome, Edge or Firefox.");
  const v = document.createElement("video"); v.playsInline = true; v.preload = "auto"; v.src = url; await waitEvent(v, "loadeddata"); await seekTo(v, from);
  const ac = new AudioContext(), out = ac.createMediaStreamDestination(); ac.createMediaElementSource(v).connect(out); await ac.resume();
  const c = makeCanvas(v.videoWidth & ~1, v.videoHeight & ~1), g = c.getContext("2d"); g.drawImage(v, 0, 0, c.width, c.height);
  const stream = c.captureStream(30); out.stream.getAudioTracks().forEach((t) => stream.addTrack(t));
  const rec = new MediaRecorder(stream, { ...(type.mime ? { mimeType: type.mime } : {}), videoBitsPerSecond: Math.min(16e6, Math.max(2e6, c.width * c.height * 4)) }), parts = []; rec.ondataavailable = (e) => e.data.size && parts.push(e.data);
  const done = new Promise((r) => { rec.onstop = r; });
  try {
    rec.start(500); await v.play();
    await new Promise((res) => { const go = () => { g.drawImage(v, 0, 0, c.width, c.height); step(`${Math.round(Math.min(1, (v.currentTime - from) / (to - from)) * 100)}% saved`); if (halted() || v.ended || v.currentTime >= to) res(); else setTimeout(go, 1000 / 60); }; go(); });
    v.pause(); rec.stop(); await done;
  } finally { v.pause(); if (rec.state !== "inactive") rec.stop(); ac.close().catch(() => {}); }
  return halted() ? null : { blob: new Blob(parts, { type: (type.mime || "video/webm").split(";")[0] }), ext: type.ext, note: `${formatTime(to - from)} long` };
}
async function toSound({ file, from, to }) {
  const ac = new AudioContext(); let b; try { b = await ac.decodeAudioData(await file.arrayBuffer()); } catch { throw new Error("No sound could be read from this file. It may be silent, or in a format this browser cannot open."); } finally { ac.close().catch(() => {}); }
  const a = Math.floor(from * b.sampleRate), z = Math.min(b.length, Math.ceil(to * b.sampleRate)), ch = Array.from({ length: Math.min(2, b.numberOfChannels) }, (_, i) => b.getChannelData(i).subarray(a, z)), wav = encodeWav(ch, b.sampleRate);
  return { blob: wav instanceof Blob ? wav : new Blob([wav], { type: "audio/wav" }), ext: "wav", note: `${formatTime((z - a) / b.sampleRate)} long, ${b.sampleRate.toLocaleString("en-US")} Hz` };
}
const JOBS = { gif: { make: toGif, go: "Make the GIF", max: 10 }, part: { make: toPart, go: "Save this part" }, sound: { make: toSound, go: "Save the sound" } };

export default function ClipTools({ job }) {
  const J = JOBS[job], vid = useRef(null), off = useRef(false), [src, setSrc] = useState(null), [from, setFrom] = useState("0"), [to, setTo] = useState(""), [width, setWidth] = useState(480), [fps, setFps] = useState(10), [out, setOut] = useState(null), [busy, setBusy] = useState(""), [err, setErr] = useState("");
  const url = src?.url; useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]); useEffect(() => () => { if (out) URL.revokeObjectURL(out.url); }, [out]); useEffect(() => () => { off.current = true; }, []);
  const put = ([file]) => { if (!file) return; setErr(""); setOut(null); setFrom("0"); setTo(""); setSrc({ file, url: URL.createObjectURL(file), length: 0 }); };
  const ready = (d) => { const len = Number.isFinite(d) ? d : 0; setSrc((s) => ({ ...s, length: len })); setTo((t) => t || formatTime(J.max ? Math.min(len, 5) : len, 2)); };
  // Screen and browser recordings do not say how long they are until the player has jumped to the end.
  const measure = (v) => { if (v.duration !== Infinity) return ready(v.duration); v.ondurationchange = () => { if (Number.isFinite(v.duration)) { v.ondurationchange = null; v.currentTime = 0; ready(v.duration); } }; v.currentTime = 1e101; };
  const run = async () => {
    const a = parseTime(from), b = parseTime(to); setErr(""); setOut(null);
    if (!(a >= 0) || !(b > a)) return setErr("Check the start and end times."); if (J.max && b - a > 30) return setErr("Keep a GIF under 30 seconds.");
    off.current = false; setBusy("Starting…"); vid.current?.pause();
    try { const r = await J.make({ file: src.file, url: src.url, from: a, to: Math.min(b, src.length || b), width: Number(width), fps: Number(fps), step: setBusy, halted: () => off.current }); if (r) setOut({ ...r, url: URL.createObjectURL(r.blob), name: `${bare(src.file.name)}${job === "part" ? "-part" : ""}.${r.ext}` }); }
    catch (e) { setErr(e.message || "That did not work."); } setBusy("");
  };
  if (!src) return <div className="grid gap-4"><Dropzone multiple={false} accept="video/*" filter={isVideo} onFiles={put} title="Drop a video here" hint="MP4, WebM or MOV" icon="play" /><ErrorNote>{err}</ErrorNote></div>;
  const time = (label, v, set) => <Field label={label}><span className="flex gap-2"><input className="input w-full tabular-nums" value={v} onChange={(e) => set(e.target.value)} /><button type="button" className="btn btn-soft btn-sm shrink-0" onClick={() => set(formatTime(vid.current.currentTime, 2))}>Now</button></span></Field>;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-2">
      <div className="grid gap-3"><video ref={vid} src={src.url} controls playsInline onLoadedMetadata={(e) => measure(e.currentTarget)} onError={() => { setErr("This video could not be opened. Try an MP4 (H.264) or WebM file."); setSrc(null); }} className="max-h-[26rem] w-full rounded-xl bg-black" /><button type="button" className="btn btn-ghost btn-sm justify-self-start" onClick={() => { off.current = true; setSrc(null); setOut(null); }}>Choose another video</button></div>
      <div className="grid gap-4">
        <Panel title="Which part"><div className="grid grid-cols-2 gap-3">{time("From", from, setFrom)}{time("To", to, setTo)}
          {job === "gif" && <><Field label="Width"><select className="input w-full" value={width} onChange={(e) => setWidth(e.target.value)}>{[240, 320, 480, 640].map((x) => <option key={x} value={x}>{x} px</option>)}</select></Field><Field label="Frames a second"><select className="input w-full" value={fps} onChange={(e) => setFps(e.target.value)}>{[5, 10, 15, 20].map((x) => <option key={x}>{x}</option>)}</select></Field></>}</div>
          <div className="mt-4 flex flex-wrap items-center gap-3"><button type="button" className="btn btn-primary" disabled={Boolean(busy)} onClick={run}>{J.go}</button>{busy && <><button type="button" className="btn btn-soft" onClick={() => { off.current = true; }}>Stop</button><span className="text-muted text-sm" role="status">{busy}</span></>}</div>
          {job === "part" && <p className="text-muted mt-3 text-sm">Saving takes as long as the part plays. Keep this page open.</p>}</Panel>
        <ErrorNote>{err}</ErrorNote>
        {out && <Panel title="Your file">{job === "gif" ? <img src={out.url} alt="The finished GIF" className="max-h-80 rounded-xl" /> : job === "part" ? <video src={out.url} controls playsInline className="max-h-80 w-full rounded-xl bg-black" /> : <audio src={out.url} controls className="w-full" />}<p className="text-muted my-3 text-sm">{out.note}, {size(out.blob.size)}</p><button type="button" className="btn btn-primary" onClick={() => saveBlob(out.blob, out.name)}>Download {out.ext.toUpperCase()}</button></Panel>}
      </div>
    </div>
  );
}
