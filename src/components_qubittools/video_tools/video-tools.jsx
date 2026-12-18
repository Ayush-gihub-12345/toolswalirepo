"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { RESIZE_PRESETS, dragCrop, evenSize, fitRect, formatTime, frameTimes, parseTime, ratioCrop, screenshotName } from "@/lib/qubit/media-ops.js";
import { baseName, formatBytes } from "@/lib/qubit/image-math.js";
import { Dropzone, ErrorNote, Field, Panel, Segmented, Toggle } from "../kit.jsx";
import { makeCanvas, saveBlob, toBlob, uid } from "../utils.js";
import { bitrateFor, isVideo, pickRecorderType, seekTo, waitEvent, zipFiles } from "./video-utils.js";

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// Loads one chosen file into a <video> and keeps its size and length.
function useVideoSource() {
  const [src, setSrc] = useState(null);
  const [err, setErr] = useState("");
  const ref = useRef(null);
  const put = useCallback((files) => {
    const f = files[0];
    if (!f) return;
    setErr("");
    if (ref.current) URL.revokeObjectURL(ref.current);
    const url = URL.createObjectURL(f);
    ref.current = url;
    setSrc({ url, name: f.name, size: f.size, w: 0, h: 0, duration: 0 });
  }, []);
  useEffect(() => () => { if (ref.current) URL.revokeObjectURL(ref.current); }, []);
  const meta = (v) => setSrc((s) => (s ? { ...s, w: v.videoWidth, h: v.videoHeight, duration: v.duration } : s));
  const fail = () => { setErr("This video could not be played here. Try an MP4 (H.264) or WebM file."); setSrc(null); };
  const clear = () => { if (ref.current) URL.revokeObjectURL(ref.current); ref.current = null; setSrc(null); setErr(""); };
  return { src, err, put, meta, fail, clear, setErr };
}

function TimeField({ label, value, onChange, onNow }) {
  return (
    <Field label={label}>
      <span className="flex gap-2">
        <input className="input w-full tabular-nums" value={value} onChange={(e) => onChange(e.target.value)} inputMode="decimal" placeholder="0:00.00" spellCheck={false} />
        <button type="button" className="btn btn-soft btn-sm shrink-0" onClick={onNow}>Now</button>
      </span>
    </Field>
  );
}

// ─── Video screenshot taker ───
export function VideoScreenshot() {
  const { src, err, put, meta, fail, clear, setErr } = useVideoSource();
  const vid = useRef(null);
  const [t, setT] = useState(0);
  const [start, setStart] = useState("0");
  const [end, setEnd] = useState("");
  const [gap, setGap] = useState("1");
  const [fmt, setFmt] = useState("image/png");
  const [maxW, setMaxW] = useState(0);
  const [shots, setShots] = useState([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [progress, setProgress] = useState(0);
  const cancel = useRef(false);
  const ext = fmt === "image/png" ? "png" : "jpg";
  const base = src ? baseName(src.name) : "video";

  useEffect(() => () => shots.forEach((s) => URL.revokeObjectURL(s.url)), []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (src && src.duration) setEnd((e) => e || formatTime(src.duration, 2)); }, [src]);

  const grab = async () => {
    const v = vid.current;
    const w = maxW && v.videoWidth > maxW ? maxW : v.videoWidth;
    const h = Math.round((v.videoHeight * w) / v.videoWidth);
    const c = makeCanvas(w, h);
    const g = c.getContext("2d");
    if (fmt === "image/jpeg") { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); }
    g.drawImage(v, 0, 0, w, h);
    return toBlob(c, fmt, 0.92);
  };
  const addShot = async (time, n) => {
    const blob = await grab();
    const sh = { id: uid(), name: screenshotName(base, n, time, ext), blob, url: URL.createObjectURL(blob), t: time };
    setShots((p) => [...p, sh]);
  };
  const one = async () => {
    setErr("");
    setMsg("");
    try {
      vid.current.pause();
      await addShot(vid.current.currentTime, shots.length + 1);
      setMsg("Frame captured.");
    } catch (e) { setErr(e.message || "Could not take the screenshot."); }
  };
  const onMeta = async (e) => {
    const v = e.currentTarget;
    // Some recorded WebM files report no length until the end is reached once.
    if (v.duration === Infinity) {
      v.currentTime = 1e10;
      await new Promise((r) => v.addEventListener("durationchange", r, { once: true }));
      v.currentTime = 0;
    }
    meta(v);
  };

  const plan = useMemo(() => {
    if (!src || !src.duration) return { n: 0, error: "" };
    const s = parseTime(start);
    const e = parseTime(end || formatTime(src.duration));
    const gp = Number(gap);
    try { return { times: frameTimes(s, Math.min(e, src.duration), gp, src.duration), error: "", n: frameTimes(s, Math.min(e, src.duration), gp, src.duration).length }; } catch (er) { return { n: 0, error: er.message }; }
  }, [src, start, end, gap]);

  const run = async () => {
    if (!plan.times) return;
    setErr("");
    setMsg("");
    shots.forEach((x) => URL.revokeObjectURL(x.url));
    setShots([]);
    setBusy(true);
    cancel.current = false;
    const v = vid.current;
    v.pause();
    let stopped = false;
    try {
      for (let i = 0; i < plan.times.length; i++) {
        if (cancel.current) { stopped = true; break; }
        await seekTo(v, plan.times[i]);
        await addShot(plan.times[i], i + 1);
        setProgress((i + 1) / plan.times.length);
        setMsg(`Capturing ${i + 1} / ${plan.times.length}`);
        if (i % 10 === 9) await new Promise((r) => setTimeout(r)); // let the page breathe
      }
      setMsg(stopped ? "Stopped." : "Done.");
    } catch (e) { setErr(e.message || "Stopped early."); setMsg(""); }
    setBusy(false);
    setProgress(0);
  };
  const zip = async () => {
    const files = [];
    for (const s of shots) files.push({ name: s.name, data: new Uint8Array(await s.blob.arrayBuffer()) });
    saveBlob(zipFiles(files), `${base}-screenshots.zip`);
  };
  const step = (d) => { const v = vid.current; v.pause(); v.currentTime = clamp(v.currentTime + d, 0, v.duration); };

  if (!src) return (
    <div className="grid gap-4">
      <Dropzone multiple={false} accept="video/*" filter={isVideo} onFiles={(f) => { setEnd(""); setStart("0"); put(f); }} title="Drop a video here" hint="MP4, WebM or MOV. It stays in this browser." icon="play" />
      <ErrorNote>{err}</ErrorNote>
    </div>
  );
  const total = shots.reduce((n, s) => n + s.blob.size, 0);
  return (
    <div className="grid gap-5">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div className="grid content-start gap-3">
          <video ref={vid} src={src.url} controls playsInline muted preload="auto" onLoadedMetadata={onMeta} onError={fail} onTimeUpdate={(e) => setT(e.currentTarget.currentTime)} className="w-full rounded-xl bg-black" style={{ maxHeight: "60vh" }} />
          <div className="flex flex-wrap items-center gap-2">
            <span className="badge tabular-nums">{formatTime(t)} / {formatTime(src.duration || 0)}</span>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => step(-1)}>−1 s</button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => step(-1 / 30)}>◀ frame</button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => step(1 / 30)}>frame ▶</button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => step(1)}>+1 s</button>
            <button type="button" className="btn btn-primary btn-sm" onClick={one} disabled={busy}>Capture current frame</button>
          </div>
          <p className="text-muted text-xs">{src.name} · {src.w}×{src.h} · {formatBytes(src.size)}. <button type="button" className="underline" onClick={() => { clear(); setShots([]); }}>Choose another video</button></p>
        </div>
        <Panel title="Many screenshots at once">
          <div className="grid gap-3">
            <div className="grid grid-cols-2 gap-3">
              <TimeField label="From" value={start} onChange={setStart} onNow={() => setStart(formatTime(vid.current.currentTime))} />
              <TimeField label="To" value={end} onChange={setEnd} onNow={() => setEnd(formatTime(vid.current.currentTime))} />
            </div>
            <Field label="One screenshot every (seconds)"><input className="input w-full" type="number" min="0.05" step="any" value={gap} onChange={(e) => setGap(e.target.value)} /></Field>
            <div className="flex flex-wrap items-center gap-2 text-sm" role="group" aria-label="Quick gaps"><span className="text-muted">Quick:</span>{[0.5, 1, 2, 5, 10].map((g) => <button key={g} type="button" className="btn btn-soft btn-sm" onClick={() => setGap(String(g))}>{g}s</button>)}</div>
            <Segmented label="Format" value={fmt} onChange={setFmt} options={[{ value: "image/png", label: "PNG" }, { value: "image/jpeg", label: "JPG" }]} />
            <Field label="Largest width"><select className="input w-full" value={maxW} onChange={(e) => setMaxW(Number(e.target.value))}><option value={0}>Original size</option><option value={1920}>1920 px</option><option value={1280}>1280 px</option><option value={640}>640 px</option></select></Field>
            <p className="text-sm font-semibold" role="status">{plan.error || `This will create ${plan.n} screenshot${plan.n === 1 ? "" : "s"}.`}{!plan.error && plan.n > 500 ? " That is a lot and may use much memory." : ""}</p>
            {msg && <p className="text-muted text-sm" role="status" aria-live="polite">{msg}</p>}
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn btn-primary btn-lg" disabled={busy || !plan.times} onClick={run}>{busy ? `Working… ${Math.round(progress * 100)}%` : "Take screenshots"}</button>
              {busy && <button type="button" className="btn btn-soft btn-lg" onClick={() => { cancel.current = true; }}>Stop</button>}
            </div>
          </div>
        </Panel>
      </div>
      <ErrorNote>{err}</ErrorNote>
      {shots.length > 0 && (
        <Panel title={`${shots.length} screenshot${shots.length === 1 ? "" : "s"} · ${formatBytes(total)}`}>
          <div className="mb-4 flex flex-wrap gap-2">
            <button type="button" className="btn btn-primary" onClick={zip}>Download all (ZIP)</button>
            <button type="button" className="btn btn-ghost" onClick={() => { shots.forEach((s) => URL.revokeObjectURL(s.url)); setShots([]); }}>Clear</button>
          </div>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {shots.map((s) => (
              <li key={s.id} className="card overflow-hidden p-0">
                <img src={s.url} alt={`Frame at ${formatTime(s.t)}`} loading="lazy" className="aspect-video w-full object-cover" />
                <div className="flex items-center justify-between gap-2 px-2 py-1.5 text-xs">
                  <span className="tabular-nums">{formatTime(s.t)}</span>
                  <button type="button" className="underline" onClick={() => saveBlob(s.blob, s.name)}>Save</button>
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </div>
  );
}

// ─── Video crop and resize ───
const RATIOS = [{ value: 0, label: "Free" }, { value: 1, label: "1:1" }, { value: 16 / 9, label: "16:9" }, { value: 9 / 16, label: "9:16" }, { value: 4 / 5, label: "4:5" }, { value: 4 / 3, label: "4:3" }];
const HANDLES = [["nw", "left-0 top-0 -translate-x-1/2 -translate-y-1/2 cursor-nwse-resize"], ["ne", "right-0 top-0 translate-x-1/2 -translate-y-1/2 cursor-nesw-resize"], ["sw", "left-0 bottom-0 -translate-x-1/2 translate-y-1/2 cursor-nesw-resize"], ["se", "right-0 bottom-0 translate-x-1/2 translate-y-1/2 cursor-nwse-resize"]];

export function VideoCrop() {
  const { src, err, put, meta, fail, clear, setErr } = useVideoSource();
  const vid = useRef(null);
  const wrap = useRef(null);
  const drag = useRef(null);
  const cancel = useRef(false);
  const [crop, setCrop] = useState({ x: 0, y: 0, w: 1, h: 1 });
  const [ratio, setRatio] = useState(0);
  const [preset, setPreset] = useState("");
  const [fit, setFit] = useState("cover");
  const [start, setStart] = useState("0");
  const [end, setEnd] = useState("");
  const [mute, setMute] = useState(false);
  const [quality, setQuality] = useState("good");
  const [t, setT] = useState(0);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [out, setOut] = useState(null);
  const type = useMemo(() => pickRecorderType(), []);
  const aspect = src && src.h ? src.w / src.h : 16 / 9;

  useEffect(() => { if (src && src.duration) setEnd((e) => e || formatTime(src.duration)); }, [src]);
  useEffect(() => () => { if (out) URL.revokeObjectURL(out.url); }, [out]);

  const size = useMemo(() => {
    if (!src) return { w: 0, h: 0 };
    if (preset) { const [w, h] = preset.split("x").map(Number); return { w, h }; }
    return { w: evenSize(crop.w * src.w), h: evenSize(crop.h * src.h) };
  }, [src, preset, crop]);

  const pickRatio = (r) => { setRatio(r); if (r) setCrop(ratioCrop(r, aspect)); };
  const down = (kind) => (e) => {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { kind, x: e.clientX, y: e.clientY, crop };
  };
  const move = (e) => {
    const d = drag.current;
    if (!d) return;
    const r = wrap.current.getBoundingClientRect();
    setCrop(dragCrop(d.crop, d.kind, (e.clientX - d.x) / r.width, (e.clientY - d.y) / r.height, ratio, aspect));
  };
  const up = () => { drag.current = null; };

  const toggle = () => { const v = vid.current; if (v.paused) v.play().catch(() => {}); else v.pause(); };

  const exportIt = async () => {
    setErr("");
    if (!type) { setErr("This browser cannot record video. Use a recent Chrome, Edge or Firefox."); return; }
    const s = parseTime(start);
    const e = parseTime(end || formatTime(src.duration));
    if (!(s >= 0) || !(e > s) || e > src.duration + 0.05) { setErr("Check the start and end times."); return; }
    if (out) { URL.revokeObjectURL(out.url); setOut(null); }
    setBusy(true);
    setProgress(0);
    cancel.current = false;
    vid.current && vid.current.pause();
    const v = document.createElement("video");
    v.src = src.url;
    v.playsInline = true;
    v.preload = "auto";
    let ac = null;
    let rec = null;
    try {
      await waitEvent(v, "loadedmetadata");
      await seekTo(v, s);
      const W = evenSize(size.w);
      const H = evenSize(size.h);
      const canvas = makeCanvas(W, H);
      const g = canvas.getContext("2d");
      const sx = crop.x * v.videoWidth, sy = crop.y * v.videoHeight, sw = crop.w * v.videoWidth, sh = crop.h * v.videoHeight;
      const place = fitRect(sx, sy, sw, sh, W, H, preset ? fit : "stretch");
      const draw = () => { g.fillStyle = "#000"; g.fillRect(0, 0, W, H); g.drawImage(v, place.sx, place.sy, place.sw, place.sh, place.dx, place.dy, place.dw, place.dh); };
      draw();
      const fps = 30;
      const stream = canvas.captureStream(fps);
      let audioNote = "";
      if (!mute) {
        try {
          ac = new (window.AudioContext || window.webkitAudioContext)();
          const node = ac.createMediaElementSource(v);
          const dest = ac.createMediaStreamDestination();
          node.connect(dest);
          dest.stream.getAudioTracks().forEach((tr) => stream.addTrack(tr));
          if (ac.state === "suspended") await ac.resume();
        } catch { audioNote = "The sound could not be added, so this video has no sound."; }
      }
      v.muted = false;
      const chunks = [];
      rec = new MediaRecorder(stream, { ...(type.mime ? { mimeType: type.mime } : {}), videoBitsPerSecond: bitrateFor(W, H, fps, quality) });
      rec.ondataavailable = (ev) => { if (ev.data && ev.data.size) chunks.push(ev.data); };
      const stopped = new Promise((res) => { rec.onstop = res; });
      rec.start(500);
      await v.play();
      await new Promise((resolve) => {
        const tick = () => {
          draw();
          setProgress(clamp((v.currentTime - s) / (e - s), 0, 1));
          if (cancel.current || v.ended || v.currentTime >= e - 0.03) resolve(); else requestAnimationFrame(tick);
        };
        tick();
      });
      draw();
      await new Promise((r) => setTimeout(r, 150));
      v.pause();
      rec.stop();
      await stopped;
      if (cancel.current) { setBusy(false); return; }
      const blob = new Blob(chunks, { type: type.mime ? type.mime.split(";")[0] : "video/webm" });
      setOut({ blob, url: URL.createObjectURL(blob), name: `${baseName(src.name)}-${W}x${H}.${type.ext}`, w: W, h: H, note: audioNote });
    } catch (er) {
      setErr(er.message || "Could not make the video.");
      try { if (rec && rec.state !== "inactive") rec.stop(); } catch { /* ignore */ }
    } finally {
      v.pause();
      v.removeAttribute("src");
      if (ac) ac.close().catch(() => {});
      setBusy(false);
    }
  };

  if (!src) return (
    <div className="grid gap-4">
      <Dropzone multiple={false} accept="video/*" filter={isVideo} onFiles={(f) => { setEnd(""); setStart("0"); setCrop({ x: 0, y: 0, w: 1, h: 1 }); setRatio(0); put(f); }} title="Drop a video here" hint="MP4, WebM or MOV. It stays in this browser." icon="play" />
      <ErrorNote>{err}</ErrorNote>
    </div>
  );
  const pct = (n) => `${n * 100}%`;
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <div className="grid content-start gap-3">
        <div ref={wrap} className="relative mx-auto select-none overflow-hidden rounded-xl bg-black" style={{ width: `min(100%, ${60 * aspect}vh)`, aspectRatio: `${src.w || 16} / ${src.h || 9}` }}>
          <video ref={vid} src={src.url} playsInline preload="auto" onLoadedMetadata={(e) => meta(e.currentTarget)} onError={fail} onTimeUpdate={(e) => setT(e.currentTarget.currentTime)} className="absolute inset-0 h-full w-full" />
          <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: "rgba(0,0,0,.55)", clipPath: `polygon(0 0,100% 0,100% 100%,0 100%,0 0,${pct(crop.x)} ${pct(crop.y)},${pct(crop.x)} ${pct(crop.y + crop.h)},${pct(crop.x + crop.w)} ${pct(crop.y + crop.h)},${pct(crop.x + crop.w)} ${pct(crop.y)},${pct(crop.x)} ${pct(crop.y)})` }} />
          <div role="group" aria-label="Crop box. Drag to move it, drag a corner to resize." onPointerDown={down("move")} onPointerMove={move} onPointerUp={up} onPointerCancel={up} className="absolute cursor-move touch-none border-2 border-white" style={{ left: pct(crop.x), top: pct(crop.y), width: pct(crop.w), height: pct(crop.h), boxShadow: "0 0 0 1px #0008" }}>
            {HANDLES.map(([k, cls]) => <span key={k} onPointerDown={down(k)} onPointerMove={move} onPointerUp={up} onPointerCancel={up} className={`absolute h-5 w-5 touch-none rounded-full border-2 border-white bg-[var(--tool)] ${cls}`} />)}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button type="button" className="btn btn-soft btn-sm" onClick={toggle}>Play / pause</button>
          <input type="range" aria-label="Position in the video" className="w-full accent-[var(--tool)]" min={0} max={src.duration || 1} step={0.05} value={t} onChange={(e) => { vid.current.currentTime = Number(e.target.value); }} />
          <span className="badge tabular-nums shrink-0">{formatTime(t, 1)}</span>
        </div>
        <p className="text-muted text-xs">{src.name} · {src.w}×{src.h} · {formatBytes(src.size)}. <button type="button" className="underline" onClick={() => { clear(); setOut(null); setCrop({ x: 0, y: 0, w: 1, h: 1 }); }}>Choose another video</button></p>
      </div>
      <div className="grid content-start gap-4">
        <Panel title="Crop">
          <Segmented label="Shape" value={ratio} onChange={pickRatio} options={RATIOS} />
          <button type="button" className="btn btn-ghost btn-sm mt-3" onClick={() => { setRatio(0); setCrop({ x: 0, y: 0, w: 1, h: 1 }); }}>Whole picture</button>
        </Panel>
        <Panel title="Size and length">
          <div className="grid gap-3">
            <Field label="Make it"><select className="input w-full" value={preset} onChange={(e) => setPreset(e.target.value)}>{RESIZE_PRESETS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}</select></Field>
            {preset && <Segmented label="When the shape differs" value={fit} onChange={setFit} options={[{ value: "cover", label: "Fill (cut edges)" }, { value: "contain", label: "Fit (black bars)" }, { value: "stretch", label: "Stretch" }]} />}
            <div className="grid grid-cols-2 gap-3">
              <TimeField label="Start" value={start} onChange={setStart} onNow={() => setStart(formatTime(vid.current.currentTime))} />
              <TimeField label="End" value={end} onChange={setEnd} onNow={() => setEnd(formatTime(vid.current.currentTime))} />
            </div>
            <Segmented label="Quality" value={quality} onChange={setQuality} options={[{ value: "small", label: "Small file" }, { value: "good", label: "Good" }, { value: "high", label: "Best" }]} />
            <Toggle checked={mute} onChange={setMute}>Remove the sound</Toggle>
            <p className="text-sm font-semibold" role="status">Result: {evenSize(size.w)}×{evenSize(size.h)} {type ? `· ${type.ext.toUpperCase()}` : ""}</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn btn-primary btn-lg" disabled={busy || !src.duration} onClick={exportIt}>{busy ? `Making… ${Math.round(progress * 100)}%` : "Make the video"}</button>
              {busy && <button type="button" className="btn btn-soft btn-lg" onClick={() => { cancel.current = true; }}>Stop</button>}
            </div>
            <p className="text-muted text-xs">The video plays once at normal speed while it is saved, so a 1 minute clip takes about 1 minute. Keep this tab open.</p>
          </div>
        </Panel>
        <ErrorNote>{err}</ErrorNote>
        {out && (
          <Panel title="Your video is ready">
            <video src={out.url} controls playsInline className="w-full rounded-lg bg-black" style={{ maxHeight: 280 }} />
            <p className="text-muted my-2 text-sm">{out.w}×{out.h} · {formatBytes(out.blob.size)}{out.note ? ` · ${out.note}` : ""}</p>
            <button type="button" className="btn btn-primary" onClick={() => saveBlob(out.blob, out.name)}>Download {out.name.split(".").pop().toUpperCase()}</button>
          </Panel>
        )}
      </div>
    </div>
  );
}
