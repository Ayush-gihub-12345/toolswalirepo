"use client";

import { COLLAGE_LAYOUTS, COLLAGE_RATIOS, FREE_LAYOUTS, WALL, collageCells, coverTransform, layoutsFor } from "@/lib/qubit/media-ops.js";
import { Field, Segmented, Slider, Toggle } from "../kit.jsx";

// Drawing and controls shared by the photo collage maker and the video collage maker.
export const DEFAULT_STYLE = { ratio: 1, gap: 14, pad: 20, radius: 18, count: 4, bg: "#11131a", bg2: "#1e2230", filter: "none", shadow: false, text: "", size: 64, color: "#ffffff", pos: 0.9, font: "sans-serif" };
export const FILTERS = [
  { value: "none", label: "None", css: "none" },
  { value: "grayscale", label: "Black and white", css: "grayscale(1)" },
  { value: "sepia", label: "Sepia", css: "sepia(.7)" },
  { value: "vivid", label: "Vivid", css: "saturate(1.5)" },
  { value: "soft", label: "Soft", css: "brightness(1.1) contrast(.9)" },
];
export const newSlot = (p) => ({ p, z: 1, x: 0, y: 0, r: 0, f: 1, vol: 1 });
export const slotAt = (slots, i) => slots[i] || newSlot(i);
export const setSlotAt = (slots, i, patch) => { const next = slots.slice(); for (let k = next.length; k <= i; k++) next[k] = newSlot(k); next[i] = { ...next[i], ...patch }; return next; };
export const canvasFilter = typeof document !== "undefined" && typeof CanvasRenderingContext2D !== "undefined" && "filter" in CanvasRenderingContext2D.prototype;

// Pixel-level filters, so they work in browsers whose canvas has no ctx.filter and so they land in the saved file.
const cache = new WeakMap();
function filtered(img, f) {
  if (f === "none") return img;
  const made = cache.get(img) || {};
  cache.set(img, made);
  if (made[f]) return made[f];
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  const k = Math.min(1, 2000 / Math.max(iw, ih));
  const d = document.createElement("canvas");
  d.width = Math.max(1, Math.round(iw * k));
  d.height = Math.max(1, Math.round(ih * k));
  const g = d.getContext("2d");
  g.drawImage(img, 0, 0, d.width, d.height);
  const data = g.getImageData(0, 0, d.width, d.height);
  const px = data.data;
  for (let i = 0; i < px.length; i += 4) {
    let r = px[i], gr = px[i + 1], b = px[i + 2];
    const l = 0.2126 * r + 0.7152 * gr + 0.0722 * b;
    if (f === "grayscale") r = gr = b = l;
    else if (f === "sepia") [r, gr, b] = [r * 0.58 + gr * 0.54 + b * 0.13, r * 0.24 + gr * 0.78 + b * 0.12, r * 0.19 + gr * 0.37 + b * 0.39];
    else if (f === "vivid") { r = l + (r - l) * 1.5; gr = l + (gr - l) * 1.5; b = l + (b - l) * 1.5; }
    else { r = (r * 1.1 - 127) * 0.9 + 127; gr = (gr * 1.1 - 127) * 0.9 + 127; b = (b * 1.1 - 127) * 0.9 + 127; }
    px[i] = r; px[i + 1] = gr; px[i + 2] = b;
  }
  g.putImageData(data, 0, 0);
  made[f] = d;
  return d;
}

export function roundRect(g, x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

// media: [{ w, h, el, kind: "image" | "video" | "demo", ready?(), render?(time) }]. The canvas is 1000 units wide.
// Returns the tiles it drew, so clicks can be matched to them.
export function paintCollage(g, scale, { s, media, slots, layout, cam, seed, sel, guides, time = 0 }) {
  const W = 1000;
  const H = 1000 / s.ratio;
  g.setTransform(scale, 0, 0, scale, 0, 0);
  const grad = g.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, s.bg);
  grad.addColorStop(1, s.bg2);
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);
  const cells = collageCells(layout, W, H, { pad: s.pad, gap: s.gap, count: s.count, seed, cam });
  const css = (FILTERS.find((x) => x.value === s.filter) || FILTERS[0]).css;
  cells.forEach((c, i) => {
    if (!media.length) return;
    const sl = c.wall !== undefined ? newSlot(c.wall) : slotAt(slots, i);
    const m = media[sl.p % media.length];
    if (m.ready && !m.ready()) return;
    g.save();
    g.translate(c.x + c.w / 2, c.y + c.h / 2);
    g.rotate(c.a);
    let x = -c.w / 2, y = -c.h / 2, w = c.w, h = c.h;
    if (s.shadow || c.polaroid) {
      g.shadowColor = "#0006"; g.shadowBlur = 16 * scale; g.shadowOffsetY = 6 * scale;
      g.fillStyle = "#fff";
      roundRect(g, x, y, w, h, c.polaroid ? Math.min(s.radius, 12) : s.radius);
      g.fill();
      g.shadowColor = "transparent"; g.shadowBlur = 0; g.shadowOffsetY = 0;
    }
    if (c.polaroid) { const b = w * 0.06; x += b; y += b; w -= b * 2; h -= b * 4; }
    roundRect(g, x, y, w, h, c.polaroid ? 4 : s.radius);
    g.save();
    g.clip();
    const t = coverTransform(m.w, m.h, w, h, { z: sl.z, x: sl.x, y: sl.y, turned: sl.r % 2 !== 0 });
    g.translate(x + w / 2 + t.shiftX, y + h / 2 + t.shiftY);
    g.scale(sl.f, 1);
    g.rotate((sl.r * Math.PI) / 2);
    let src = m.kind === "demo" ? m.render(time) : m.el;
    if (s.filter !== "none") {
      if (m.kind === "video") { if (canvasFilter) g.filter = css; } else src = filtered(src, s.filter);
    }
    g.drawImage(src, (-m.w * t.k) / 2, (-m.h * t.k) / 2, m.w * t.k, m.h * t.k);
    g.filter = "none";
    g.restore();
    if (guides && i === sel && c.wall === undefined) {
      roundRect(g, x, y, w, h, c.polaroid ? 4 : s.radius);
      g.strokeStyle = "#8a85ff"; g.lineWidth = 7; g.stroke();
    }
    g.restore();
  });
  if (s.text) {
    g.font = `700 ${s.size}px ${s.font}`;
    g.textAlign = "center"; g.textBaseline = "middle";
    g.shadowColor = "#000a"; g.shadowBlur = 12 * scale;
    g.fillStyle = s.color;
    g.fillText(s.text, W / 2, H * s.pos, W - 40);
    g.shadowColor = "transparent"; g.shadowBlur = 0;
  }
  return cells;
}

// The tile under a point (1000-unit coordinates), top one first. Tiles may be turned.
export function hitCell(cells, p) {
  for (let i = cells.length - 1; i >= 0; i--) {
    const c = cells[i];
    const dx = p.x - c.x - c.w / 2;
    const dy = p.y - c.y - c.h / 2;
    const cos = Math.cos(c.a);
    const sin = Math.sin(c.a);
    if (Math.abs(dx * cos + dy * sin) <= c.w / 2 && Math.abs(dy * cos - dx * sin) <= c.h / 2) return i;
  }
  return -1;
}

export function Color({ value, onChange, label }) {
  return <input type="color" aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className="h-9 w-12 shrink-0 cursor-pointer rounded-md border border-[var(--line)] bg-transparent p-0.5" />;
}
export function Section({ title, children, open = true }) {
  return (
    <details open={open} className="card group p-0">
      <summary className="cursor-pointer select-none px-4 py-3 text-sm font-bold uppercase tracking-wide text-[var(--muted)]">{title}</summary>
      <div className="grid gap-3 px-4 pb-4">{children}</div>
    </details>
  );
}
const Row = ({ label, children }) => <div className="flex items-center justify-between gap-3 text-sm"><span className="font-semibold">{label}</span>{children}</div>;

export function LayoutPicker({ count, layout, onPick, wall = false }) {
  const names = [...layoutsFor(count), ...(count >= 5 ? FREE_LAYOUTS : count >= 2 ? FREE_LAYOUTS : ["Bento"]), ...(wall ? [WALL] : [])];
  const list = [...new Set(names)];
  const art = (name) => {
    const rects = COLLAGE_LAYOUTS[name] || [[0, 0, 7, 5], [7, 0, 5, 7], [0, 5, 4, 7], [4, 5, 3, 7], [7, 7, 5, 5]];
    return rects.map(([x, y, w, h], i) => <rect key={i} x={x + 0.3} y={y + 0.3} width={Math.max(0, w - 0.6)} height={Math.max(0, h - 0.6)} rx={0.6} />);
  };
  return (
    <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-label="Layouts">
      {list.map((name) => (
        <button key={name} type="button" role="radio" aria-checked={name === layout} title={name} onClick={() => onPick(name)} className={`rounded-lg border p-1.5 text-[10px] leading-tight ${name === layout ? "border-[var(--tool)] bg-[color-mix(in_srgb,var(--tool)_14%,transparent)]" : "border-[var(--line)] bg-[var(--surface)]"}`}>
          <svg viewBox="0 0 12 12" className="block aspect-square w-full opacity-80" fill="currentColor" aria-hidden>{art(name)}</svg>
          {COLLAGE_LAYOUTS[name] ? "" : name}
        </button>
      ))}
    </div>
  );
}

export function StyleControls({ s, set, freeCount }) {
  return (
    <>
      <Field label="Shape"><select className="input w-full" value={s.ratio} onChange={(e) => set({ ratio: Number(e.target.value) })}>{COLLAGE_RATIOS.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}</select></Field>
      <Row label="Gap"><Slider value={s.gap} onChange={(v) => set({ gap: v })} min={0} max={50} /></Row>
      <Row label="Margin"><Slider value={s.pad} onChange={(v) => set({ pad: v })} min={0} max={100} /></Row>
      <Row label="Corners"><Slider value={s.radius} onChange={(v) => set({ radius: v })} min={0} max={80} /></Row>
      {freeCount && <Row label="Tiles"><Slider value={s.count} onChange={(v) => set({ count: v })} min={1} max={freeCount} /></Row>}
      <Row label="Background"><span className="flex gap-2"><Color label="Background colour" value={s.bg} onChange={(v) => set({ bg: v })} /><Color label="Second background colour" value={s.bg2} onChange={(v) => set({ bg2: v })} /></span></Row>
      <Field label="Colour effect"><select className="input w-full" value={s.filter} onChange={(e) => set({ filter: e.target.value })}>{FILTERS.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}</select></Field>
      <Toggle checked={s.shadow} onChange={(v) => set({ shadow: v })}>Shadow under each tile</Toggle>
    </>
  );
}

export function TextControls({ s, set }) {
  return (
    <>
      <Field label="Words on the collage"><input className="input w-full" value={s.text} onChange={(e) => set({ text: e.target.value })} placeholder="Our trip 2026" /></Field>
      <Row label="Size"><Slider value={s.size} onChange={(v) => set({ size: v })} min={24} max={160} /></Row>
      <Row label="Colour"><Color label="Text colour" value={s.color} onChange={(v) => set({ color: v })} /></Row>
      <Segmented label="Position" value={s.pos} onChange={(v) => set({ pos: v })} options={[{ value: 0.1, label: "Top" }, { value: 0.5, label: "Middle" }, { value: 0.9, label: "Bottom" }]} />
      <Field label="Font"><select className="input w-full" value={s.font} onChange={(e) => set({ font: e.target.value })}>{["sans-serif", "serif", "cursive", "monospace"].map((f) => <option key={f} value={f}>{f}</option>)}</select></Field>
    </>
  );
}

export function TileEditor({ slot, onChange, onSwap, onReplace, swapping, video }) {
  if (!slot) return <p className="text-muted text-sm">{swapping ? "Now click the tile to swap with." : "Click a tile on the collage to edit it. Drag inside it to move the picture, and scroll or use the slider to zoom."}</p>;
  return (
    <>
      {swapping && <p className="text-sm font-semibold">Now click the tile to swap with.</p>}
      <Row label="Zoom"><Slider value={slot.z} onChange={(v) => onChange({ z: v })} min={1} max={3} step={0.01} format={(v) => `${v.toFixed(2)}×`} /></Row>
      {video && <Row label="Volume"><Slider value={slot.vol} onChange={(v) => onChange({ vol: v })} min={0} max={1} step={0.05} format={(v) => `${Math.round(v * 100)}%`} /></Row>}
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-soft btn-sm" onClick={() => onChange({ r: (slot.r + 1) % 4 })}>Rotate</button>
        <button type="button" className="btn btn-soft btn-sm" onClick={() => onChange({ f: -slot.f })}>Flip</button>
        <button type="button" className="btn btn-soft btn-sm" onClick={onSwap}>Swap</button>
        <button type="button" className="btn btn-soft btn-sm" onClick={onReplace}>Replace</button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => onChange({ z: 1, x: 0, y: 0, r: 0, f: 1, vol: 1 })}>Reset</button>
      </div>
    </>
  );
}
