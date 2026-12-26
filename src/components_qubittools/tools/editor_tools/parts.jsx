"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "@/components/Icon";
import { isStroke } from "./objects.js";

const COLORS = ["#111111", "#d92d20", "#1d4ed8", "#15803d", "#ea580c", "#7c3aed", "#ffffff"];
const MARKS = ["#fde047", "#86efac", "#93c5fd", "#f9a8d4"];
export const STYLE = { color: "#111111", mark: "#fde047", cover: "#ffffff", fill: "", size: 2, opacity: 1, fs: 16, font: "sans", bold: false, italic: false };

export function Tools({ tools, tool, onTool }) {
  return <div className="ed-tools" role="toolbar" aria-label="Tools">{tools.map(([id, label]) => <button key={id} type="button" className="pill" aria-pressed={tool === id} data-active={tool === id} onClick={() => onTool(id)}>{label}</button>)}</div>;
}

function Colors({ label, list, value, onChange, none }) {
  return (
    <div className="ed-colors" role="group" aria-label={label}><span>{label}</span>
      {none && <button type="button" className="ed-none" aria-label="None" title="None" aria-pressed={!value} onClick={() => onChange("")} />}
      {list.map((c) => <button key={c} type="button" aria-label={c} title={c} aria-pressed={value === c} style={{ background: c }} onClick={() => onChange(c)} />)}
      <input type="color" aria-label={`${label}: any colour`} value={value || "#ffffff"} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
const Range = ({ label, value, min, max, step = 1, onChange, show = (v) => v }) => <label className="ed-range"><span>{label}</span><input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} /><output>{show(value)}</output></label>;

/** The settings that matter for the tool in hand, or for the object that is selected. `big`: how large sizes can get. */
export function StyleBar({ tool, chosen, style, onStyle, big = 1 }) {
  const kind = chosen?.type || tool, v = chosen ? { ...style, ...chosen, ...(chosen.type === "mark" ? { mark: chosen.color } : chosen.type === "cover" ? { cover: chosen.color } : {}) } : style;
  if (["select", "words", "crop", "image", "blur"].includes(kind)) return null;
  const set = (p) => onStyle(p);
  return (
    <div className="ed-style">
      {kind === "text" && (
        <>
          <select className="input !w-auto" aria-label="Font" value={v.font} onChange={(e) => set({ font: e.target.value })}><option value="sans">Helvetica</option><option value="serif">Times</option><option value="mono">Courier</option></select>
          <label className="ed-num"><span>Size</span><input className="input" type="number" min="4" max={Math.round(400 * big)} value={Math.round(v.fs)} onChange={(e) => Number(e.target.value) >= 4 && set({ fs: Number(e.target.value) })} /></label>
          <button type="button" className="pill" aria-pressed={v.bold} data-active={v.bold} onClick={() => set({ bold: !v.bold })}><b>Bold</b></button>
          <button type="button" className="pill" aria-pressed={v.italic} data-active={v.italic} onClick={() => set({ italic: !v.italic })}><i>Italic</i></button>
        </>
      )}
      {kind === "mark" ? <Colors label="Colour" list={MARKS} value={v.mark} onChange={(mark) => set({ mark })} />
        : kind === "cover" ? <Colors label="Colour" list={["#ffffff", "#111111"]} value={v.cover} onChange={(cover) => set({ cover })} />
          : <Colors label="Colour" list={COLORS} value={v.color} onChange={(color) => set({ color })} />}
      {(kind === "rect" || kind === "ellipse") && <Colors label="Inside" list={["#ffffff", "#fde047", "#bfdbfe"]} value={v.fill} none onChange={(fill) => set({ fill })} />}
      {!["text", "cover", "tick", "cross"].includes(kind) && <Range label="Thickness" min={1} max={Math.round((kind === "mark" && chosen ? 60 : 24) * big)} value={Math.round(v.size)} onChange={(size) => set({ size })} />}
      {!["cover", "mark"].includes(kind) && <Range label="Strength" min={0.1} max={1} step={0.05} value={v.opacity ?? 1} show={(x) => `${Math.round(x * 100)}%`} onChange={(opacity) => set({ opacity })} />}
    </div>
  );
}
/** A change of style, for the next object and for the selected one. */
export function restyle(o, p) {
  const { mark, cover, ...rest } = p, own = {};
  if (o.type === "mark" && mark) own.color = mark; if (o.type === "cover" && cover) own.color = cover;
  for (const k of Object.keys(rest)) if (k in o && !(k === "color" && (o.type === "mark" || o.type === "cover"))) own[k] = rest[k];
  return Object.keys(own).length ? { ...o, ...own } : o;
}

export function Chosen({ chosen, objs, onChange, onSel }) {
  if (!chosen) return null;
  const to = (list) => onChange(list), rest = objs.filter((o) => o.id !== chosen.id);
  const copy = () => { const id = `${chosen.id}-${objs.length}-${Date.now() % 1e6}`, o = isStroke(chosen) ? { ...chosen, id, pts: chosen.pts.map(([x, y]) => [x + 12, y + 12]) } : { ...chosen, id, x: chosen.x + 12, y: chosen.y + 12, hide: undefined }; to([...objs, o]); onSel(id); };
  return (
    <div className="ed-chosen">
      <button type="button" className="btn btn-soft btn-sm" onClick={copy}>Copy it</button>
      <button type="button" className="btn btn-soft btn-sm" onClick={() => to([...rest, chosen])}>To the front</button>
      <button type="button" className="btn btn-soft btn-sm" onClick={() => to([chosen, ...rest])}>To the back</button>
      <button type="button" className="btn btn-soft btn-sm" onClick={() => { to(rest); onSel(null); }}>Delete</button>
    </div>
  );
}

/** Undo, redo and zoom. */
export function StepBar({ steps, zoom, setZoom, children }) {
  useEffect(() => {
    const key = (e) => {
      if (!(e.ctrlKey || e.metaKey) || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && e.target.type !== "range") return;
      const k = e.key.toLowerCase();
      if (k === "z") { e.preventDefault(); (e.shiftKey ? steps.redo : steps.undo)(); } if (k === "y") { e.preventDefault(); steps.redo(); }
    };
    window.addEventListener("keydown", key); return () => window.removeEventListener("keydown", key);
  }, [steps.undo, steps.redo]);
  return (
    <div className="ed-steps">
      <button type="button" className="btn btn-ghost btn-sm" disabled={!steps.canUndo} onClick={steps.undo}>Undo</button>
      <button type="button" className="btn btn-ghost btn-sm" disabled={!steps.canRedo} onClick={steps.redo}>Redo</button>
      <span className="ed-zoom"><button type="button" className="btn-icon" aria-label="Smaller" disabled={zoom <= 0.5} onClick={() => setZoom(Math.max(0.5, zoom - 0.25))}><Icon name="chevronDown" size={16} /></button><output aria-label="Zoom">{Math.round(zoom * 100)}%</output><button type="button" className="btn-icon" aria-label="Larger" disabled={zoom >= 3} onClick={() => setZoom(Math.min(3, zoom + 0.25))}><Icon name="chevronUp" size={16} /></button></span>
      {children}
    </div>
  );
}

/** A box to write a signature in with a finger, pen or mouse. onDone(canvas) gets it cut to size on a clear ground. */
export function SignPad({ onDone, onClose }) {
  const box = useRef(null), c = useRef(null), last = useRef(null), [ink, setInk] = useState("#111111"), [any, setAny] = useState(false);
  useEffect(() => { box.current.showModal(); }, []);
  const at = (e) => { const r = c.current.getBoundingClientRect(); return [(e.clientX - r.left) * c.current.width / r.width, (e.clientY - r.top) * c.current.height / r.height]; };
  const line = (e) => {
    if (!last.current) return;
    const g = c.current.getContext("2d"); g.strokeStyle = ink; g.lineWidth = 6; g.lineCap = "round"; g.lineJoin = "round";
    for (const p of (e.nativeEvent.getCoalescedEvents?.() || [e]).map(at)) { g.beginPath(); g.moveTo(...last.current); g.lineTo(...p); g.stroke(); last.current = p; }
    setAny(true);
  };
  const done = () => {
    const { width: w, height: h } = c.current, d = c.current.getContext("2d").getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = 0, y1 = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const out = document.createElement("canvas"); out.width = x1 - x0 + 9; out.height = y1 - y0 + 9; out.getContext("2d").drawImage(c.current, 4 - x0, 4 - y0); onDone(out);
  };
  return (
    <dialog ref={box} className="ed-dialog" aria-labelledby="ed-sign" onClose={onClose}>
      <h2 id="ed-sign">Write your signature</h2>
      <canvas ref={c} width={1000} height={400} aria-label="Signature area" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); last.current = at(e); }} onPointerMove={line} onPointerUp={() => { last.current = null; }} onPointerCancel={() => { last.current = null; }} />
      <div className="flex flex-wrap items-center gap-2">
        {[["#111111", "Black"], ["#1d3fbb", "Blue"]].map(([v, l]) => <button key={v} type="button" className="pill" aria-pressed={ink === v} data-active={ink === v} onClick={() => setInk(v)}>{l} ink</button>)}
        <button type="button" className="btn btn-ghost btn-sm" disabled={!any} onClick={() => { c.current.getContext("2d").clearRect(0, 0, 1000, 400); setAny(false); }}>Start again</button>
        <span className="flex-1" />
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => box.current.close()}>Cancel</button>
        <button type="button" className="btn btn-primary btn-sm" disabled={!any} onClick={() => { done(); box.current.close(); }}>Use it</button>
      </div>
    </dialog>
  );
}

/** A picture file as a canvas no larger than needed, so a photo from a phone does not make the saved file huge. */
export async function pictureOf(file, most = 2000) {
  let img;
  try { img = await createImageBitmap(file); } catch { throw new Error(`${file.name} could not be opened as a picture.`); }
  const k = Math.min(1, most / Math.max(img.width, img.height)), c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k)); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); img.close?.();
  return c;
}
