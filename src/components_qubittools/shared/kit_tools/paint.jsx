"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { contrast, mandala, schemes, toCmyk, toHsl, toRgb } from "@/lib/qubit-kits/art.js";
import { CopyButton, Field, Panel, Segmented, Slider, Toggle } from "../../kit.jsx";
import { saveBlob, toBlob } from "../../utils.js";
import { Facts } from "./facts.jsx";
import { printHtml, savePng, saveText } from "./output.js";

const SWATCHES = ["#111111", "#ffffff", "#ef4444", "#f97316", "#facc15", "#22c55e", "#06b6d4", "#3b82f6", "#8b5cf6", "#ec4899", "#92400e", "#9ca3af"];
const Swatches = ({ value, onChange }) => (
  <div className="flex flex-wrap items-center gap-1.5">
    {SWATCHES.map((c) => <button key={c} type="button" aria-label={`Colour ${c}`} aria-pressed={value === c} onClick={() => onChange(c)} className={`h-8 w-8 rounded-full border border-[var(--line-strong)] ${value === c ? "ring-2 ring-[var(--tool)] ring-offset-2" : ""}`} style={{ background: c }} />)}
    <input type="color" aria-label="Any colour" value={value} onChange={(e) => onChange(e.target.value)} className="h-8 w-12 cursor-pointer rounded" />
  </div>
);

/** Fill the area of one colour under a point. */
function flood(ctx, x, y, colour) {
  const { width, height } = ctx.canvas, img = ctx.getImageData(0, 0, width, height), d = img.data, start = (y * width + x) * 4, from = d.slice(start, start + 4), to = [...toRgb(colour), 255];
  const same = (i) => Math.abs(d[i] - from[0]) + Math.abs(d[i + 1] - from[1]) + Math.abs(d[i + 2] - from[2]) + Math.abs(d[i + 3] - from[3]) < 48;
  if (to.every((v, i) => Math.abs(v - from[i]) < 4)) return;
  const seen = new Uint8Array(width * height), stack = [y * width + x];
  while (stack.length) {
    const at = stack.pop();
    if (seen[at] || !same(at * 4)) continue;
    seen[at] = 1; d.set(to, at * 4);
    const col = at % width;
    if (col > 0) stack.push(at - 1);
    if (col < width - 1) stack.push(at + 1);
    if (at >= width) stack.push(at - width);
    if (at < width * (height - 1)) stack.push(at + width);
  }
  ctx.putImageData(img, 0, 0);
}

const MODES = ["brush", "eraser", "line", "rectangle", "ellipse", "fill", "text"];
export function Paint({ p, id }) {
  const canvas = useRef(null), drag = useRef(null), past = useRef([]), future = useRef([]);
  const [tool, setTool] = useState("brush"), [colour, setColour] = useState("#111111"), [size, setSize] = useState(8), [solid, setSolid] = useState(false), [text, setText] = useState("Hello"), [steps, setSteps] = useState(0);
  const ctx = useCallback(() => canvas.current.getContext("2d", { willReadFrequently: true }), []);
  const blank = useCallback(() => { const c = ctx(); c.clearRect(0, 0, p.w, p.h); if (!p.clear) { c.fillStyle = "#ffffff"; c.fillRect(0, 0, p.w, p.h); } }, [ctx, p]);
  useEffect(() => { blank(); past.current = []; future.current = []; setSteps(0); }, [blank]);
  const keep = () => { past.current = [...past.current.slice(-19), ctx().getImageData(0, 0, p.w, p.h)]; future.current = []; setSteps((n) => n + 1); };
  const step = (from, to) => { const img = from.current.pop(); if (!img) return; to.current.push(ctx().getImageData(0, 0, p.w, p.h)); ctx().putImageData(img, 0, 0); setSteps((n) => n + 1); };
  void steps;
  const at = (e) => { const r = canvas.current.getBoundingClientRect(); return [Math.floor(Math.min(p.w - 1, Math.max(0, ((e.clientX - r.left) * p.w) / r.width))), Math.floor(Math.min(p.h - 1, Math.max(0, ((e.clientY - r.top) * p.h) / r.height)))]; };
  const pen = (c) => { c.lineCap = c.lineJoin = "round"; c.lineWidth = size; c.strokeStyle = c.fillStyle = colour; c.globalCompositeOperation = "source-over"; if (tool === "eraser") { if (p.clear) c.globalCompositeOperation = "destination-out"; else c.strokeStyle = c.fillStyle = "#ffffff"; } };
  const segment = (a, b) => { const c = ctx(); pen(c); c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); c.globalCompositeOperation = "source-over"; };
  const down = (e) => {
    e.preventDefault(); canvas.current.setPointerCapture(e.pointerId);
    const point = at(e); keep();
    if (tool === "fill") { flood(ctx(), point[0], point[1], colour); return; }
    if (tool === "text") { const c = ctx(); pen(c); c.font = `${size * 4}px system-ui, sans-serif`; c.textBaseline = "middle"; c.fillText(text, ...point); return; }
    drag.current = { from: point, last: point, base: ctx().getImageData(0, 0, p.w, p.h) };
    if (tool === "brush" || tool === "eraser") segment(point, [point[0] + 0.01, point[1]]);
  };
  const move = (e) => {
    const d = drag.current; if (!d) return;
    const point = at(e);
    if (tool === "brush" || tool === "eraser") { segment(d.last, point); d.last = point; return; }
    const c = ctx(), [x, y] = d.from; c.putImageData(d.base, 0, 0); pen(c); c.beginPath();
    if (tool === "line") { c.moveTo(x, y); c.lineTo(...point); }
    else if (tool === "rectangle") c.rect(Math.min(x, point[0]), Math.min(y, point[1]), Math.abs(point[0] - x), Math.abs(point[1] - y));
    else c.ellipse((x + point[0]) / 2, (y + point[1]) / 2, Math.abs(point[0] - x) / 2, Math.abs(point[1] - y) / 2, 0, 0, Math.PI * 2);
    if (solid && tool !== "line") c.fill(); else c.stroke();
  };
  const open = (e) => {
    const file = e.target.files[0]; e.target.value = "";
    if (!file) return;
    createImageBitmap(file).then((img) => { keep(); const k = Math.min(p.w / img.width, p.h / img.height); ctx().drawImage(img, (p.w - img.width * k) / 2, (p.h - img.height * k) / 2, img.width * k, img.height * k); });
  };
  return (
    <div className="grid gap-4">
      <Segmented label="Tool" value={tool} onChange={setTool} options={MODES.map((m) => ({ value: m, label: m[0].toUpperCase() + m.slice(1) }))} />
      <Swatches value={colour} onChange={setColour} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Size"><Slider value={size} onChange={setSize} min={1} max={80} /></Field>
        {tool === "text" ? <Field label="Text, then tap the picture"><input className="input" value={text} onChange={(e) => setText(e.target.value)} /></Field> : <div className="self-end"><Toggle checked={solid} onChange={setSolid}>Filled shapes</Toggle></div>}
      </div>
      <div className="overflow-hidden rounded-2xl border border-[var(--line)]" style={p.clear ? { background: "repeating-conic-gradient(#e5e7eb 0 25%, #fff 0 50%) 0 0 / 20px 20px" } : { background: "#fff" }}>
        <canvas ref={canvas} width={p.w} height={p.h} className="block h-auto w-full cursor-crosshair touch-none" style={{ maxHeight: "75vh", objectFit: "contain", margin: "auto", width: "auto", maxWidth: "100%" }} onPointerDown={down} onPointerMove={move} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }} aria-label="Painting area" />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className="btn btn-primary" onClick={async () => saveBlob(await toBlob(canvas.current), `${id}.png`)}>Save PNG</button>
        <button type="button" className="btn btn-soft" disabled={!past.current.length} onClick={() => step(past, future)}>Undo</button>
        <button type="button" className="btn btn-soft" disabled={!future.current.length} onClick={() => step(future, past)}>Redo</button>
        <label className="btn btn-soft cursor-pointer">Open picture<input type="file" accept="image/*" hidden onChange={open} /></label>
        <button type="button" className="btn btn-ghost" onClick={() => { keep(); blank(); }}>Clear</button>
      </div>
    </div>
  );
}

export function Pixel({ p, id }) {
  const [cells, setCells] = useState(() => Array(p.n * p.n).fill("")), [colour, setColour] = useState("#111111"), [erase, setErase] = useState(false), painting = useRef(false);
  const put = (i) => setCells((c) => { const next = erase ? "" : colour; if (c[i] === next) return c; const copy = c.slice(); copy[i] = next; return copy; });
  const svg = () => `<svg xmlns="http://www.w3.org/2000/svg" width="${p.n}" height="${p.n}" viewBox="0 0 ${p.n} ${p.n}" shape-rendering="crispEdges">${cells.map((c, i) => (c ? `<rect x="${i % p.n}" y="${Math.floor(i / p.n)}" width="1" height="1" fill="${c}"/>` : "")).join("")}</svg>`;
  const png = () => { const k = Math.ceil(512 / p.n), c = document.createElement("canvas"); c.width = c.height = p.n * k; const g = c.getContext("2d"); cells.forEach((v, i) => { if (v) { g.fillStyle = v; g.fillRect((i % p.n) * k, Math.floor(i / p.n) * k, k, k); } }); toBlob(c).then((b) => saveBlob(b, `${id}.png`)); };
  return (
    <div className="grid gap-4">
      <Swatches value={colour} onChange={(c) => { setColour(c); setErase(false); }} />
      <Toggle checked={erase} onChange={setErase}>Eraser</Toggle>
      <div className="mx-auto grid w-full max-w-[560px] touch-none select-none border border-[var(--line)] bg-white" style={{ gridTemplateColumns: `repeat(${p.n}, 1fr)` }}
        onPointerUp={() => { painting.current = false; }} onPointerLeave={() => { painting.current = false; }}
        onPointerMove={(e) => { if (!painting.current) return; const i = document.elementFromPoint(e.clientX, e.clientY)?.dataset.i; if (i !== undefined) put(Number(i)); }}>
        {cells.map((c, i) => <button key={i} type="button" data-i={i} aria-label={`Row ${Math.floor(i / p.n) + 1}, column ${(i % p.n) + 1}`} className="aspect-square border border-[#e5e7eb]" style={{ background: c || "transparent" }} onPointerDown={(e) => { e.preventDefault(); e.currentTarget.releasePointerCapture?.(e.pointerId); painting.current = true; put(i); }} />)}
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-primary" onClick={png}>Save PNG</button>
        <button type="button" className="btn btn-soft" onClick={() => saveText(svg(), `${id}.svg`, "image/svg+xml")}>Save SVG</button>
        <button type="button" className="btn btn-ghost" onClick={() => setCells(Array(p.n * p.n).fill(""))}>Clear</button>
      </div>
    </div>
  );
}

export function Mandala({ p, id }) {
  const paths = useMemo(() => mandala(p.n, p.style), [p]);
  const [fills, setFills] = useState({}), [colour, setColour] = useState("#3b82f6");
  const svg = (filled) => `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000" viewBox="-210 -210 420 420"><rect x="-210" y="-210" width="420" height="420" fill="#fff"/>${paths.map((d, i) => `<path d="${d}" fill="${(filled && fills[i]) || "#fff"}" stroke="#111" stroke-width="1.2"/>`).join("")}</svg>`;
  return (
    <div className="grid gap-4">
      <Swatches value={colour} onChange={setColour} />
      <svg viewBox="-210 -210 420 420" className="mx-auto w-full max-w-[600px] rounded-2xl border border-[var(--line)] bg-white" role="img" aria-label="Mandala to colour">
        {paths.map((d, i) => <path key={i} d={d} fill={fills[i] || "#ffffff"} stroke="#111" strokeWidth="1.2" className="cursor-pointer" onClick={() => setFills((f) => ({ ...f, [i]: colour }))} />)}
      </svg>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-primary" onClick={() => printHtml(svg(false).replace('width="1000" height="1000"', 'style="width:100%;height:auto"'))}>Print blank</button>
        <button type="button" className="btn btn-soft" onClick={() => savePng(svg(true), `${id}.png`, 2000)}>Save my colouring</button>
        <button type="button" className="btn btn-soft" onClick={() => saveText(svg(false), `${id}.svg`, "image/svg+xml")}>Download SVG</button>
        <button type="button" className="btn btn-ghost" onClick={() => setFills({})}>Clear colours</button>
      </div>
    </div>
  );
}

export function Colour({ p }) {
  const hex = p.hex.toLowerCase(), rgb = toRgb(hex), [h, s, l] = toHsl(hex), cmyk = toCmyk(hex), white = contrast(hex, "#ffffff"), black = contrast(hex, "#000000");
  const codes = [["HEX", hex.toUpperCase()], ["RGB", `rgb(${rgb.join(", ")})`], ["HSL", `hsl(${h}, ${s}%, ${l}%)`], ["CMYK", `cmyk(${cmyk.map((v) => `${v}%`).join(", ")})`]];
  return (
    <div className="grid gap-5">
      <div className="grid h-36 place-items-center rounded-2xl border border-[var(--line)] text-2xl font-bold" style={{ background: hex, color: white > black ? "#fff" : "#000" }}>{hex.toUpperCase()}</div>
      <ul className="grid gap-2 sm:grid-cols-2">{codes.map(([k, v]) => <li key={k} className="card flex items-center justify-between gap-3 p-3 text-sm"><span><b>{k}</b> <code>{v}</code></span><CopyButton text={v} /></li>)}</ul>
      <Facts rows={[["Contrast with white", `${white.toFixed(2)} : 1`], ["Contrast with black", `${black.toFixed(2)} : 1`], ["Better text colour", white > black ? "White" : "Black"]]} />
      {Object.entries(schemes(hex)).map(([name, list]) => (
        <Panel key={name} title={name}>
          <ul className="flex flex-wrap gap-2">{list.map((c, i) => <li key={i} className="grid justify-items-center gap-1"><span className="h-14 w-14 rounded-xl border border-[var(--line)]" style={{ background: c }} /><CopyButton text={c} label={c.toUpperCase()} /></li>)}</ul>
        </Panel>
      ))}
    </div>
  );
}
