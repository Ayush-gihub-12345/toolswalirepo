"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { coverTransform, defaultLayout } from "@/lib/qubit/media-ops.js";
import { formatBytes } from "@/lib/qubit/image-math.js";
import { Dropzone, ErrorNote, Field, Panel, Segmented, Slider } from "../kit.jsx";
import { isImage, loadBitmap, makeCanvas, saveBlob, sizeOf, uid } from "../utils.js";
import { DEFAULT_STYLE, LayoutPicker, Section, StyleControls, TextControls, TileEditor, hitCell, paintCollage, setSlotAt, slotAt } from "../image_tools/collage-core.jsx";
import { bitrateFor, isVideo, loadVideo, pickRecorderType } from "./video-utils.js";

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const SIZES = [{ value: 540, label: "540 wide" }, { value: 720, label: "720 wide" }, { value: 1080, label: "1080 wide" }];

// Video collage: several clips and pictures in one frame, saved as a new video.
export function VideoCollage() {
  const [media, setMedia] = useState([]);
  const [slots, setSlots] = useState([]);
  const [layout, setLayout] = useState("Bento");
  const [picked, setPicked] = useState(false);
  const [s, setS] = useState({ ...DEFAULT_STYLE, count: 4, ratio: 1.7778 });
  const [seed, setSeed] = useState(3);
  const [sel, setSel] = useState(-1);
  const [swap, setSwap] = useState(false);
  const [err, setErr] = useState("");
  const [playing, setPlaying] = useState(true);
  const [seconds, setSeconds] = useState(15);
  const [outW, setOutW] = useState(720);
  const [quality, setQuality] = useState("good");
  const [rec, setRec] = useState(null); // { left, total }
  const [out, setOut] = useState(null);
  const canvas = useRef(null);
  const cells = useRef([]);
  const drag = useRef(null);
  const live = useRef({});
  const audio = useRef(null);
  const recorder = useRef(null);
  const replace = useRef(null);
  const count = useRef(0);
  const type = useMemo(() => pickRecorderType(), []);
  const set = (patch) => setS((p) => ({ ...p, ...patch }));
  const H = 1000 / s.ratio;

  const items = useMemo(() => media.map((m) => ({ w: m.w, h: m.h, el: m.el, kind: m.kind, ready: m.kind === "video" ? () => m.el.readyState >= 2 : undefined })), [media]);
  live.current = { s, items, slots, layout, seed, sel, H, playing };

  // Sound goes through one audio graph so it can be both heard and recorded, with a volume per clip.
  const tap = useCallback((m) => {
    if (m.kind !== "video" || m.gain) return;
    const A = window.AudioContext || window.webkitAudioContext;
    if (!A) return;
    if (!audio.current) { const ctx = new A(); audio.current = { ctx, dest: ctx.createMediaStreamDestination() }; }
    const { ctx, dest } = audio.current;
    try {
      const node = ctx.createMediaElementSource(m.el);
      const gain = ctx.createGain();
      gain.gain.value = m.vol;
      node.connect(gain);
      gain.connect(dest);
      gain.connect(ctx.destination);
      m.gain = gain;
      m.el.muted = false;
    } catch { /* already connected, or no audio */ }
  }, []);
  const setVol = (id, vol) => {
    setMedia((prev) => prev.map((m) => {
      if (m.id !== id) return m;
      m.vol = vol;
      if (vol > 0) { tap(m); if (audio.current && audio.current.ctx.state === "suspended") audio.current.ctx.resume(); }
      if (m.gain) m.gain.gain.value = vol;
      return { ...m };
    }));
  };

  const add = useCallback(async (files) => {
    setErr("");
    const got = [];
    for (const f of files) {
      try {
        if (isVideo(f)) { const v = await loadVideo(f); v.el.play().catch(() => {}); got.push({ id: uid(), name: f.name, kind: "video", el: v.el, url: v.url, w: v.w, h: v.h, duration: v.duration, vol: 0 }); }
        else if (isImage(f)) { const b = await loadBitmap(f); const z = sizeOf(b); got.push({ id: uid(), name: f.name, kind: "image", el: b, w: z.width, h: z.height, vol: 0 }); }
      } catch (e) { setErr(e.message); }
    }
    if (!got.length) return;
    const first = !picked && count.current === 0;
    count.current = Math.min(12, count.current + got.length);
    setMedia((prev) => [...prev, ...got].slice(0, 12));
    if (first) { const n = Math.min(count.current, 9); setLayout(defaultLayout(n)); set({ count: Math.max(2, n) }); }
  }, [picked]); // eslint-disable-line react-hooks/exhaustive-deps

  // One drawing loop: the preview always, and the recording canvas while recording.
  const exportCanvas = useRef(null);
  useEffect(() => {
    let raf;
    const frame = () => {
      const c = canvas.current;
      const L = live.current;
      if (c) {
        const k = 0.9;
        const w = Math.round(1000 * k);
        const h = Math.round(L.H * k);
        if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
        cells.current = paintCollage(c.getContext("2d"), k, { ...L, media: L.items, cam: { x: 0, y: 0 }, guides: true });
      }
      const x = exportCanvas.current;
      if (x) paintCollage(x.getContext("2d"), x.width / 1000, { ...L, media: L.items, cam: { x: 0, y: 0 }, sel: -1, guides: false });
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => { media.forEach((m) => { if (m.kind === "video") { if (playing) m.el.play().catch(() => {}); else m.el.pause(); } }); }, [playing, media]);
  useEffect(() => () => {
    live.current.items.forEach((m) => { if (m.kind === "video") m.el.pause(); });
    media.forEach((m) => m.url && URL.revokeObjectURL(m.url));
    if (audio.current) audio.current.ctx.close().catch(() => {});
    if (out) URL.revokeObjectURL(out.url);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const point = (e) => { const r = canvas.current.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * 1000, y: ((e.clientY - r.top) / r.height) * H }; };
  const onDown = (e) => {
    if (!media.length) return;
    const p = point(e);
    const i = hitCell(cells.current, p);
    canvas.current.setPointerCapture(e.pointerId);
    if (swap && sel >= 0 && i >= 0 && i !== sel) {
      const a = slotAt(slots, sel); const b = slotAt(slots, i);
      setSlots((prev) => setSlotAt(setSlotAt(prev, sel, { p: b.p }), i, { p: a.p }));
      setSwap(false); setSel(i);
      return;
    }
    setSel(i);
    if (i >= 0) drag.current = { i, p, slot: slotAt(slots, i) };
  };
  const onMove = (e) => {
    const d = drag.current;
    if (!d) return;
    const p = point(e);
    const c = cells.current[d.i];
    const m = items[d.slot.p % items.length];
    if (!c || !m) return;
    const t = coverTransform(m.w, m.h, c.w, c.h, { z: d.slot.z, turned: d.slot.r % 2 !== 0 });
    const rx = (t.dw - c.w) / 2 || 1;
    const ry = (t.dh - c.h) / 2 || 1;
    setSlots((prev) => setSlotAt(prev, d.i, { x: clamp(d.slot.x + (p.x - d.p.x) / rx, -1, 1), y: clamp(d.slot.y + (p.y - d.p.y) / ry, -1, 1) }));
  };
  const onUp = () => { drag.current = null; };

  const remove = (id) => {
    const m = media.find((x) => x.id === id);
    if (m && m.kind === "video") { m.el.pause(); if (m.gain) m.gain.gain.value = 0; }
    count.current = Math.max(0, count.current - 1);
    setMedia((prev) => prev.filter((x) => x.id !== id));
    setSlots([]); setSel(-1);
  };
  const replaceFile = async (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!f || sel < 0) return;
    const at = media.length;
    await add([f]);
    setSlots((prev) => setSlotAt(prev, sel, { p: at }));
  };
  const shuffle = () => {
    setSeed((v) => v + 1);
    setSlots((prev) => { const n = Math.max(prev.length, cells.current.length); const order = media.map((_, i) => i).sort(() => Math.random() - 0.5); return Array.from({ length: n }, (_, i) => ({ ...slotAt(prev, i), p: order[i % Math.max(1, order.length)] })); });
  };

  const startRec = async () => {
    setErr("");
    if (!type) { setErr("This browser cannot record video. Use a recent Chrome, Edge or Firefox."); return; }
    if (!media.length) return;
    if (out) { URL.revokeObjectURL(out.url); setOut(null); }
    const W = Math.round(outW / 2) * 2;
    const Hh = Math.round(outW / s.ratio / 2) * 2;
    const x = makeCanvas(W, Hh);
    exportCanvas.current = x;
    media.forEach((m) => { if (m.kind === "video") { m.el.currentTime = 0; m.el.play().catch(() => {}); } });
    setPlaying(true);
    if (audio.current && audio.current.ctx.state === "suspended") await audio.current.ctx.resume();
    const fps = 30;
    const stream = x.captureStream(fps);
    if (audio.current && media.some((m) => m.gain && m.vol > 0)) audio.current.dest.stream.getAudioTracks().forEach((t) => stream.addTrack(t));
    const chunks = [];
    let r;
    try { r = new MediaRecorder(stream, { ...(type.mime ? { mimeType: type.mime } : {}), videoBitsPerSecond: bitrateFor(W, Hh, fps, quality) }); } catch (e) { exportCanvas.current = null; setErr(e.message || "Could not start recording."); return; }
    recorder.current = r;
    r.ondataavailable = (ev) => { if (ev.data && ev.data.size) chunks.push(ev.data); };
    const t0 = performance.now();
    const timer = setInterval(() => {
      const left = Math.max(0, seconds - (performance.now() - t0) / 1000);
      setRec({ left, total: seconds });
      if (left <= 0) r.state !== "inactive" && r.stop();
    }, 200);
    r.onstop = () => {
      clearInterval(timer);
      exportCanvas.current = null;
      recorder.current = null;
      setRec(null);
      const blob = new Blob(chunks, { type: type.mime ? type.mime.split(";")[0] : "video/webm" });
      if (blob.size) setOut({ blob, url: URL.createObjectURL(blob), name: `video-collage.${type.ext}`, w: W, h: Hh });
      else setErr("Nothing was recorded. Try again.");
    };
    setRec({ left: seconds, total: seconds });
    r.start(500);
  };
  const stopRec = () => { if (recorder.current && recorder.current.state !== "inactive") recorder.current.stop(); };

  const curSlot = sel >= 0 ? slotAt(slots, sel) : null;
  return (
    <div className="grid gap-5">
      {!media.length ? (
        <>
          <Dropzone accept="video/*,image/*" filter={(f) => isVideo(f) || isImage(f)} onFiles={add} title="Drop videos and pictures here" hint="Add up to 12. They stay in this browser." icon="play" />
          <ErrorNote>{err}</ErrorNote>
        </>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="grid content-start gap-3">
            <div className="card overflow-hidden p-2" style={{ background: "var(--surface-2)" }}>
              <canvas ref={canvas} role="img" aria-label="Video collage preview. Click a tile to edit it." onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} className="mx-auto block touch-none rounded-lg" style={{ maxHeight: "68vh", maxWidth: "100%", cursor: "pointer" }} />
            </div>
            <ErrorNote>{err}</ErrorNote>
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" className="btn btn-soft btn-sm" onClick={() => setPlaying((v) => !v)}>{playing ? "Pause" : "Play"}</button>
              <button type="button" className="btn btn-soft btn-sm" onClick={shuffle}>Shuffle</button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => { media.forEach((m) => m.kind === "video" && m.el.pause()); count.current = 0; setMedia([]); setSlots([]); setSel(-1); setPicked(false); }}>Start again</button>
              <Dropzone compact multiple accept="video/*,image/*" filter={(f) => isVideo(f) || isImage(f)} onFiles={add} title="Add more" />
            </div>
            <Panel title="Your clips and pictures">
              <ul className="grid gap-2">
                {media.map((m) => (
                  <li key={m.id} className="flex items-center gap-3 text-sm">
                    <span className="min-w-0 flex-1 truncate" title={m.name}>{m.kind === "video" ? "🎬" : "🖼️"} {m.name}</span>
                    {m.kind === "video" && <span className="flex w-40 items-center gap-2" title="Sound level"><span className="text-muted text-xs">Sound</span><input type="range" aria-label={`Sound of ${m.name}`} min={0} max={1} step={0.05} value={m.vol} onChange={(e) => setVol(m.id, Number(e.target.value))} className="w-full accent-[var(--tool)]" /></span>}
                    <button type="button" className="btn btn-ghost btn-sm" aria-label={`Remove ${m.name}`} onClick={() => remove(m.id)}>×</button>
                  </li>
                ))}
              </ul>
            </Panel>
          </div>
          <div className="grid content-start gap-3">
            <Section title="Layout">
              <LayoutPicker count={Math.min(9, media.length)} layout={layout} onPick={(l) => { setLayout(l); setPicked(true); setSel(-1); setSlots([]); }} />
              {["Bento", "Masonry", "Polaroid"].includes(layout) && <Field label={`Tiles: ${s.count}`}><input type="range" min={1} max={12} value={s.count} onChange={(e) => set({ count: Number(e.target.value) })} className="w-full accent-[var(--tool)]" /></Field>}
            </Section>
            <Section title="Selected tile">
              <TileEditor slot={curSlot} swapping={swap} onChange={(patch) => setSlots((prev) => setSlotAt(prev, sel, patch))} onSwap={() => setSwap((v) => !v)} onReplace={() => replace.current && replace.current.click()} />
              <input ref={replace} type="file" accept="video/*,image/*" hidden onChange={replaceFile} />
            </Section>
            <Section title="Look" open={false}><StyleControls s={s} set={set} /></Section>
            <Section title="Words" open={false}><TextControls s={s} set={set} /></Section>
            <Section title="Save as video">
              <Field label={`Length: ${seconds} seconds`}><Slider value={seconds} onChange={setSeconds} min={3} max={120} /></Field>
              <Segmented label="Size" value={outW} onChange={setOutW} options={SIZES} />
              <Segmented label="Quality" value={quality} onChange={setQuality} options={[{ value: "small", label: "Small file" }, { value: "good", label: "Good" }, { value: "high", label: "Best" }]} />
              {rec ? (
                <div className="grid gap-2" role="status" aria-live="polite">
                  <span className="h-2 overflow-hidden rounded-full bg-[var(--surface-3)]"><span className="block h-full bg-[var(--tool)]" style={{ width: `${((rec.total - rec.left) / rec.total) * 100}%` }} /></span>
                  <span className="text-sm font-semibold tabular-nums">Recording… {Math.ceil(rec.left)} s left</span>
                  <button type="button" className="btn btn-soft btn-lg" onClick={stopRec}>Stop and save now</button>
                </div>
              ) : <button type="button" className="btn btn-primary btn-lg" onClick={startRec}>Record the collage</button>}
              <p className="text-muted text-xs">It records live at normal speed, so keep this tab open until it finishes.</p>
            </Section>
            {out && (
              <Panel title="Your video is ready">
                <video src={out.url} controls playsInline className="w-full rounded-lg bg-black" style={{ maxHeight: 260 }} />
                <p className="text-muted my-2 text-sm">{out.w}×{out.h} · {formatBytes(out.blob.size)}</p>
                <button type="button" className="btn btn-primary" onClick={() => saveBlob(out.blob, out.name)}>Download {out.name.split(".").pop().toUpperCase()}</button>
              </Panel>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
