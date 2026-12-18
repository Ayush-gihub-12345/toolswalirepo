"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { WALL, coverTransform, defaultLayout, layoutsFor } from "@/lib/qubit/media-ops.js";
import { Dropzone, ErrorNote, Field, Segmented } from "../kit.jsx";
import { isImage, loadBitmap, makeCanvas, saveBlob, sizeOf, toBlob, uid } from "../utils.js";
import { DEFAULT_STYLE, LayoutPicker, Section, StyleControls, TextControls, TileEditor, hitCell, paintCollage, setSlotAt, slotAt } from "./collage-core.jsx";

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// Photo collage: drop pictures, choose a layout, move each picture inside its tile, save as PNG or JPG.
export function CollageMaker() {
  const [media, setMedia] = useState([]);
  const [slots, setSlots] = useState([]);
  const [layout, setLayout] = useState("Bento");
  const [picked, setPicked] = useState(false);
  const [s, setS] = useState({ ...DEFAULT_STYLE, count: 5 });
  const [seed, setSeed] = useState(7);
  const [cam, setCam] = useState({ x: 0, y: 0 });
  const [sel, setSel] = useState(-1);
  const [swap, setSwap] = useState(false);
  const [err, setErr] = useState("");
  const [fmt, setFmt] = useState("image/png");
  const [width, setWidth] = useState(2000);
  const [busy, setBusy] = useState(false);
  const canvas = useRef(null);
  const cells = useRef([]);
  const drag = useRef(null);
  const replace = useRef(null);
  const mediaCount = useRef(0);
  const set = (patch) => setS((p) => ({ ...p, ...patch }));
  const H = 1000 / s.ratio;
  const items = useMemo(() => media.map((m) => ({ w: m.w, h: m.h, el: m.el, kind: "image" })), [media]);

  const add = useCallback(async (files) => {
    setErr("");
    const got = [];
    for (const f of files) {
      try { const b = await loadBitmap(f); const z = sizeOf(b); got.push({ id: uid(), name: f.name, el: b, w: z.width, h: z.height }); } catch (e) { setErr(e.message); }
    }
    if (!got.length) return;
    const first = !picked && mediaCount.current === 0;
    const total = Math.min(30, mediaCount.current + got.length);
    mediaCount.current = total;
    setMedia((prev) => [...prev, ...got].slice(0, 30));
    if (first) {
      const n = Math.min(total, 9);
      setLayout(defaultLayout(n));
      setS((p) => ({ ...p, count: Math.max(2, n) }));
    }
  }, [picked]);

  const paint = useCallback((g, scale, guides) => {
    cells.current = paintCollage(g, scale, { s, media: items, slots, layout, cam, seed, sel, guides });
  }, [s, items, slots, layout, cam, seed, sel]);

  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    const scale = 0.9;
    c.width = Math.round(1000 * scale);
    c.height = Math.round(H * scale);
    paint(c.getContext("2d"), scale, true);
  }, [paint, H]);

  const point = (e) => {
    const r = canvas.current.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 1000, y: ((e.clientY - r.top) / r.height) * H };
  };
  const onDown = (e) => {
    if (!media.length) return;
    const p = point(e);
    const i = hitCell(cells.current, p);
    canvas.current.setPointerCapture(e.pointerId);
    if (layout === WALL) { drag.current = { wall: true, p, cam }; return; }
    if (swap && sel >= 0 && i >= 0 && i !== sel) {
      const a = slotAt(slots, sel);
      const b = slotAt(slots, i);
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
    if (d.wall) { setCam({ x: d.cam.x + (p.x - d.p.x), y: d.cam.y + (p.y - d.p.y) }); return; }
    const c = cells.current[d.i];
    const m = items[d.slot.p % items.length];
    if (!c || !m) return;
    const t = coverTransform(m.w, m.h, c.w, c.h, { z: d.slot.z, turned: d.slot.r % 2 !== 0 });
    const rx = (t.dw - c.w) / 2 || 1;
    const ry = (t.dh - c.h) / 2 || 1;
    // The picture follows the pointer; a flipped picture moves the other way sideways.
    setSlots((prev) => setSlotAt(prev, d.i, { x: clamp(d.slot.x + (p.x - d.p.x) / rx, -1, 1), y: clamp(d.slot.y + (p.y - d.p.y) / ry, -1, 1) }));
  };
  const onUp = () => { drag.current = null; };
  const onWheel = (e) => {
    if (sel < 0 || layout === WALL) return;
    e.preventDefault();
    setSlots((prev) => setSlotAt(prev, sel, { z: clamp(slotAt(prev, sel).z * (e.deltaY < 0 ? 1.06 : 0.94), 1, 3) }));
  };
  useEffect(() => {
    const c = canvas.current;
    if (!c) return undefined;
    c.addEventListener("wheel", onWheel, { passive: false });
    return () => c.removeEventListener("wheel", onWheel);
  });

  const remove = (id) => {
    mediaCount.current = Math.max(0, mediaCount.current - 1);
    setMedia((prev) => prev.filter((m) => m.id !== id));
    setSlots([]);
    setSel(-1);
  };
  const shuffle = () => {
    setSeed((v) => v + 1);
    setSlots((prev) => {
      const n = Math.max(prev.length, cells.current.length);
      const order = Array.from({ length: Math.max(1, media.length) }, (_, i) => i).sort(() => Math.random() - 0.5);
      return Array.from({ length: n }, (_, i) => ({ ...slotAt(prev, i), p: order[i % order.length] }));
    });
  };
  const replaceFile = async (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!f || sel < 0) return;
    try {
      const b = await loadBitmap(f);
      const z = sizeOf(b);
      const at = media.length;
      setMedia((prev) => [...prev, { id: uid(), name: f.name, el: b, w: z.width, h: z.height }].slice(0, 30));
      setSlots((prev) => setSlotAt(prev, sel, { p: at }));
    } catch (er) { setErr(er.message); }
  };

  const save = async () => {
    setBusy(true);
    setErr("");
    try {
      const w = Math.round(width);
      const c = makeCanvas(w, Math.round(w / s.ratio));
      const g = c.getContext("2d");
      if (fmt === "image/jpeg") { g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); }
      paintCollage(g, w / 1000, { s, media: items, slots, layout, cam, seed, sel: -1, guides: false });
      const blob = await toBlob(c, fmt, 0.92);
      saveBlob(blob, `collage.${fmt === "image/png" ? "png" : "jpg"}`);
    } catch (e) { setErr(e.message || "Could not save the collage."); } finally { setBusy(false); }
  };

  const count = layout === WALL ? 0 : cells.current.length || s.count;
  const names = layoutsFor(Math.max(1, Math.min(9, media.length || 4)));
  const curSlot = sel >= 0 && layout !== WALL ? slotAt(slots, sel) : null;

  return (
    <div className="grid gap-5">
      {!media.length ? (
        <Dropzone accept="image/*" filter={isImage} onFiles={add} title="Drop your pictures here" hint="Add 1 to 30 pictures. They stay on this device." icon="palette" />
      ) : (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="grid content-start gap-3">
            <div className="card overflow-hidden p-2" style={{ background: "var(--surface-2)" }}>
              <canvas ref={canvas} role="img" aria-label="Collage preview. Click a tile to edit it." onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} className="mx-auto block w-full touch-none rounded-lg" style={{ maxHeight: "72vh", width: "auto", maxWidth: "100%", cursor: layout === WALL ? "grab" : "pointer" }} />
            </div>
            <ErrorNote>{err}</ErrorNote>
            <div className="flex flex-wrap items-center gap-2">
              <Dropzone compact multiple accept="image/*" filter={isImage} onFiles={add} title="Add pictures" />
              <button type="button" className="btn btn-soft btn-sm" onClick={shuffle}>Shuffle</button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => { mediaCount.current = 0; setMedia([]); setSlots([]); setSel(-1); setPicked(false); }}>Start again</button>
            </div>
            <ul className="flex gap-2 overflow-x-auto pb-1" aria-label="Your pictures">
              {media.map((m) => (
                <li key={m.id} className="relative shrink-0">
                  <ThumbOf m={m} />
                  <button type="button" aria-label={`Remove ${m.name}`} onClick={() => remove(m.id)} className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-black/70 text-xs text-white">×</button>
                </li>
              ))}
            </ul>
          </div>
          <div className="grid content-start gap-3">
            <Section title="Layout">
              <LayoutPicker count={Math.min(9, media.length)} layout={layout} wall onPick={(l) => { setLayout(l); setPicked(true); setSel(-1); setSlots([]); setCam({ x: 0, y: 0 }); }} />
              {layoutsFor(media.length).length === 0 && media.length > 9 && <p className="text-muted text-xs">Ready-made layouts go up to 9 pictures. Bento, Masonry and Polaroid take any number.</p>}
              {["Bento", "Masonry", "Polaroid"].includes(layout) && (
                <Field label={`Tiles: ${s.count}`}><input type="range" min={1} max={20} value={s.count} onChange={(e) => set({ count: Number(e.target.value) })} className="w-full accent-[var(--tool)]" /></Field>
              )}
              <span className="sr-only">{names.length} ready-made layouts for this many pictures</span>
            </Section>
            <Section title="Selected tile">
              <TileEditor slot={curSlot} swapping={swap} onChange={(patch) => setSlots((prev) => setSlotAt(prev, sel, patch))} onSwap={() => setSwap((v) => !v)} onReplace={() => replace.current && replace.current.click()} />
              <input ref={replace} type="file" accept="image/*" hidden onChange={replaceFile} />
              {layout === WALL && <p className="text-muted text-sm">Drag the wall to look around. The pictures repeat without end.</p>}
            </Section>
            <Section title="Look" open={false}><StyleControls s={s} set={set} /></Section>
            <Section title="Words" open={false}><TextControls s={s} set={set} /></Section>
            <Section title="Save">
              <Segmented label="Format" value={fmt} onChange={setFmt} options={[{ value: "image/png", label: "PNG" }, { value: "image/jpeg", label: "JPG" }]} />
              <Field label={`Width: ${width}px`}><input type="range" min={600} max={3200} step={100} value={width} onChange={(e) => setWidth(Number(e.target.value))} className="w-full accent-[var(--tool)]" /></Field>
              <button type="button" className="btn btn-primary btn-lg" disabled={busy} onClick={save}>{busy ? "Saving…" : "Save collage"}</button>
              <span className="sr-only">{count} tiles</span>
            </Section>
          </div>
        </div>
      )}
    </div>
  );
}

function ThumbOf({ m }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const k = 56 / Math.max(m.w, m.h);
    c.width = Math.max(1, Math.round(m.w * k));
    c.height = Math.max(1, Math.round(m.h * k));
    c.getContext("2d").drawImage(m.el, 0, 0, c.width, c.height);
  }, [m]);
  return <canvas ref={ref} aria-label={m.name} className="h-14 rounded-md border border-[var(--line)]" />;
}
