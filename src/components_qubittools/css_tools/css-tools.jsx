"use client";

import { useMemo, useRef, useState } from "react";
import { CopyButton, Field, Panel, Segmented, Slider, Toggle, ErrorNote, textareaCls } from "../kit.jsx";
import {
  FLEX, POSITIONS, RADIAL_SHAPES, UNITS, beautifyCss, clampValue, convertAll, flexCss, gradientCss, gradientValue, minifyCss, radiusCss, radiusValue, shadowCss, shadowValue, trim,
} from "@/lib/qubit/css.js";

// CSS tools. Everything is worked out in this browser: nothing you type is sent or saved.

const opts = (list) => list.map((v) => ({ value: v, label: v }));
const Note = ({ children }) => <p className="text-muted text-xs">{children}</p>;

// A block of CSS with a copy button.
function Code({ text, label = "Copy CSS" }) {
  return (
    <div className="grid gap-2">
      <pre className="card overflow-x-auto whitespace-pre-wrap break-all p-3 font-mono text-sm leading-relaxed" tabIndex={0} aria-label="CSS code">{text}</pre>
      <div><CopyButton text={text} label={label} /></div>
    </div>
  );
}
const ColorInput = ({ value, onChange, label }) => (
  <input type="color" aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className="h-9 w-12 shrink-0 cursor-pointer rounded-md border border-[var(--line)] bg-transparent p-0.5" />
);
const NumberInput = ({ value, onChange, min, max, step = 1, label }) => (
  <input type="number" aria-label={label} className="input w-full" value={value} min={min} max={max} step={step} onChange={(e) => onChange(e.target.value === "" ? "" : Number(e.target.value))} />
);
const Stage = ({ children, style, className = "" }) => (
  <div className={`grid place-items-center overflow-hidden rounded-xl border border-[var(--line)] p-6 ${className}`} style={style}>{children}</div>
);

// ─── Gradient ───────────────────────────────────────────────────────────
const hsl = (h, s, l) => {
  s /= 100; l /= 100;
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return "#" + [f(0), f(8), f(4)].map((x) => Math.round(x * 255).toString(16).padStart(2, "0")).join("");
};
const GRAD_PRESETS = [
  { name: "Sunset", type: "linear", angle: 135, colors: ["#ff7e5f", "#feb47b"] },
  { name: "Ocean", type: "linear", angle: 160, colors: ["#2193b0", "#6dd5ed"] },
  { name: "Aurora", type: "linear", angle: 120, colors: ["#00c6ff", "#7b2ff7", "#f107a3"] },
  { name: "Spotlight", type: "radial", angle: 0, colors: ["#fff7ad", "#ffa9f9"] },
  { name: "Colour wheel", type: "conic", angle: 0, colors: ["#ff0000", "#ffff00", "#00ff00", "#00ffff", "#0000ff", "#ff00ff", "#ff0000"] },
];
const spread = (colors) => colors.map((c, i) => ({ color: c, pos: Math.round((i / (colors.length - 1)) * 100) }));

export function GradientGenerator() {
  const nextId = useRef(10);
  const withIds = (stops) => stops.map((s) => ({ ...s, alpha: 1, id: nextId.current++ }));
  const [type, setType] = useState("linear");
  const [angle, setAngle] = useState(135);
  const [shape, setShape] = useState("circle");
  const [position, setPosition] = useState("center");
  const [repeating, setRepeating] = useState(false);
  const [stops, setStops] = useState(() => [{ id: 1, color: "#ff7e5f", pos: 0, alpha: 1 }, { id: 2, color: "#feb47b", pos: 100, alpha: 1 }]);
  const cfg = { type, angle, shape, position, repeating, stops };
  const setStop = (id, patch) => setStops((l) => l.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  const apply = (p) => { setType(p.type); setAngle(p.angle); setStops(withIds(spread(p.colors))); };
  const random = () => {
    const h = Math.floor(Math.random() * 360);
    const n = 2 + Math.floor(Math.random() * 2);
    apply({ type, angle: Math.floor(Math.random() * 360), colors: Array.from({ length: n }, (_, i) => hsl((h + i * (40 + Math.random() * 60)) % 360, 75, 55)) });
  };
  return (
    <div className="grid gap-4">
      <Stage style={{ background: gradientValue(cfg), minHeight: 220 }} className="min-h-[220px]"><span className="sr-only">Gradient preview</span></Stage>
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Gradient">
          <div className="grid gap-4">
            <Segmented label="Gradient type" value={type} onChange={setType} options={[{ value: "linear", label: "Linear" }, { value: "radial", label: "Radial" }, { value: "conic", label: "Conic" }]} />
            {type !== "radial" && <Field label="Angle"><Slider value={angle} onChange={setAngle} min={0} max={360} format={(v) => `${v}°`} /></Field>}
            {type === "radial" && <Field label="Shape"><Segmented label="Radial shape" value={shape} onChange={setShape} options={opts(RADIAL_SHAPES)} /></Field>}
            {type !== "linear" && (
              <Field label="Centre">
                <select className="input" value={position} onChange={(e) => setPosition(e.target.value)}>{POSITIONS.map((p) => <option key={p}>{p}</option>)}</select>
              </Field>
            )}
            <Toggle checked={repeating} onChange={setRepeating}>Repeat the pattern (stops should end before 100%)</Toggle>
            <div className="flex flex-wrap gap-2">
              {GRAD_PRESETS.map((p) => <button key={p.name} type="button" className="pill" onClick={() => apply(p)}>{p.name}</button>)}
              <button type="button" className="pill" onClick={random}>Random</button>
            </div>
          </div>
        </Panel>
        <Panel title="Colour stops">
          <div className="grid gap-3">
            {stops.map((s, i) => (
              <div key={s.id} className="flex items-center gap-3">
                <ColorInput label={`Colour ${i + 1}`} value={s.color} onChange={(c) => setStop(s.id, { color: c })} />
                <div className="min-w-0 flex-1"><Slider value={s.pos} onChange={(v) => setStop(s.id, { pos: v })} min={0} max={100} format={(v) => `${v}%`} /></div>
                <button type="button" className="btn btn-ghost btn-sm" disabled={stops.length <= 2} onClick={() => setStops((l) => l.filter((x) => x.id !== s.id))} aria-label={`Remove colour ${i + 1}`}>Remove</button>
              </div>
            ))}
            <div><button type="button" className="btn btn-soft btn-sm" disabled={stops.length >= 8} onClick={() => setStops((l) => [...l, { id: nextId.current++, color: "#ffffff", pos: 50, alpha: 1 }])}>Add a colour</button></div>
          </div>
        </Panel>
      </div>
      <Panel title="CSS"><Code text={gradientCss(cfg)} /></Panel>
    </div>
  );
}

// ─── Box shadow ─────────────────────────────────────────────────────────
const SHADOW_PRESETS = [
  { name: "Soft", layers: [{ x: 0, y: 4, blur: 16, spread: 0, color: "#000000", alpha: 0.12 }] },
  { name: "Layered", layers: [{ x: 0, y: 1, blur: 2, spread: 0, color: "#000000", alpha: 0.12 }, { x: 0, y: 4, blur: 8, spread: 0, color: "#000000", alpha: 0.12 }, { x: 0, y: 16, blur: 32, spread: 0, color: "#000000", alpha: 0.12 }] },
  { name: "Hard", layers: [{ x: 6, y: 6, blur: 0, spread: 0, color: "#111827", alpha: 1 }] },
  { name: "Glow", layers: [{ x: 0, y: 0, blur: 24, spread: 4, color: "#6366f1", alpha: 0.6 }] },
  { name: "Inset", layers: [{ x: 0, y: 2, blur: 8, spread: 0, color: "#000000", alpha: 0.25, inset: true }] },
];
const newLayer = () => ({ x: 0, y: 8, blur: 24, spread: 0, color: "#000000", alpha: 0.2, inset: false, on: true });

export function BoxShadowGenerator() {
  const [layers, setLayers] = useState(() => [{ ...newLayer(), blur: 16, y: 4, alpha: 0.2 }]);
  const [sel, setSel] = useState(0);
  const [boxColor, setBoxColor] = useState("#ffffff");
  const [bg, setBg] = useState("#eef2f7");
  const [radius, setRadius] = useState(16);
  const i = Math.min(sel, layers.length - 1);
  const cur = layers[i];
  const set = (patch) => setLayers((l) => l.map((x, k) => (k === i ? { ...x, ...patch } : x)));
  return (
    <div className="grid gap-4">
      <Stage style={{ background: bg, minHeight: 260 }}>
        <div style={{ width: 180, height: 180, background: boxColor, borderRadius: radius, boxShadow: shadowValue(layers) }} role="img" aria-label="Box with the shadow applied" />
      </Stage>
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Shadow layers">
          <div className="grid gap-4">
            <div className="flex flex-wrap gap-2">
              {layers.map((l, k) => <button key={k} type="button" role="radio" aria-checked={k === i} data-active={k === i} className="pill" onClick={() => setSel(k)}>{`Layer ${k + 1}${l.on === false ? " (off)" : ""}`}</button>)}
              <button type="button" className="pill" disabled={layers.length >= 5} onClick={() => { setLayers((l) => [...l, newLayer()]); setSel(layers.length); }}>Add layer</button>
            </div>
            <div className="grid gap-3">
              <Field label="Horizontal offset"><Slider value={cur.x} onChange={(v) => set({ x: v })} min={-60} max={60} format={(v) => `${v}px`} /></Field>
              <Field label="Vertical offset"><Slider value={cur.y} onChange={(v) => set({ y: v })} min={-60} max={60} format={(v) => `${v}px`} /></Field>
              <Field label="Blur"><Slider value={cur.blur} onChange={(v) => set({ blur: v })} min={0} max={100} format={(v) => `${v}px`} /></Field>
              <Field label="Spread"><Slider value={cur.spread} onChange={(v) => set({ spread: v })} min={-40} max={60} format={(v) => `${v}px`} /></Field>
              <Field label="Opacity"><Slider value={cur.alpha} onChange={(v) => set({ alpha: v })} min={0} max={1} step={0.01} format={(v) => `${Math.round(v * 100)}%`} /></Field>
              <div className="flex flex-wrap items-center gap-4">
                <label className="flex items-center gap-2 text-sm font-semibold">Shadow colour <ColorInput label="Shadow colour" value={cur.color} onChange={(c) => set({ color: c })} /></label>
                <Toggle checked={!!cur.inset} onChange={(v) => set({ inset: v })}>Inset</Toggle>
                <Toggle checked={cur.on !== false} onChange={(v) => set({ on: v })}>On</Toggle>
                <button type="button" className="btn btn-ghost btn-sm" disabled={layers.length <= 1} onClick={() => { setLayers((l) => l.filter((_, k) => k !== i)); setSel(0); }}>Remove layer</button>
              </div>
            </div>
          </div>
        </Panel>
        <Panel title="Preview and presets">
          <div className="grid gap-4">
            <div className="flex flex-wrap items-center gap-4">
              <label className="flex items-center gap-2 text-sm font-semibold">Box <ColorInput label="Box colour" value={boxColor} onChange={setBoxColor} /></label>
              <label className="flex items-center gap-2 text-sm font-semibold">Background <ColorInput label="Background colour" value={bg} onChange={setBg} /></label>
            </div>
            <Field label="Box corner radius"><Slider value={radius} onChange={setRadius} min={0} max={90} format={(v) => `${v}px`} /></Field>
            <div className="flex flex-wrap gap-2">
              {SHADOW_PRESETS.map((p) => <button key={p.name} type="button" className="pill" onClick={() => { setLayers(p.layers.map((l) => ({ inset: false, on: true, ...l }))); setSel(0); }}>{p.name}</button>)}
            </div>
          </div>
        </Panel>
      </div>
      <Panel title="CSS"><Code text={shadowCss(layers)} /></Panel>
    </div>
  );
}

// ─── Border radius ──────────────────────────────────────────────────────
const CORNERS = ["Top left", "Top right", "Bottom right", "Bottom left"];

export function BorderRadiusGenerator() {
  const [mode, setMode] = useState("simple");
  const [unit, setUnit] = useState("px");
  const [h, setH] = useState([24, 24, 24, 24]);
  const [v, setV] = useState([24, 24, 24, 24]);
  const max = unit === "%" ? 100 : 200;
  const cfg = mode === "blob" ? { h, v, unit: "%" } : { h, v: h, unit };
  const shown = mode === "blob" ? "%" : unit;
  const setAt = (arr, set, k, val) => set(arr.map((x, n) => (n === k ? val : x)));
  const fmt = (x) => `${x}${shown}`;
  const changeMode = (m) => {
    setMode(m);
    if (m === "blob") { setH((a) => a.map((x) => Math.min(100, x))); setV((a) => a.map((x) => Math.min(100, x))); }
  };
  const blobPreset = () => { const r = () => 30 + Math.floor(Math.random() * 41); setH([r(), r(), r(), r()]); setV([r(), r(), r(), r()]); };
  return (
    <div className="grid gap-4">
      <Stage style={{ minHeight: 280 }}>
        <div style={{ width: 200, height: 200, borderRadius: radiusValue(cfg), background: "linear-gradient(135deg, var(--tool), #f472b6)" }} role="img" aria-label="Shape with the border radius applied" />
      </Stage>
      <Panel title="Corners">
        <div className="grid gap-4">
          <Segmented label="Mode" value={mode} onChange={changeMode} options={[{ value: "simple", label: "All corners" }, { value: "corners", label: "Each corner" }, { value: "blob", label: "Blob (8 values)" }]} />
          {mode !== "blob" && <Segmented label="Unit" value={unit} onChange={(u) => { setUnit(u); if (u === "%") setH((a) => a.map((x) => Math.min(100, x))); }} options={[{ value: "px", label: "px" }, { value: "%", label: "%" }]} />}
          {mode === "simple" && <Field label="Radius"><Slider value={h[0]} onChange={(val) => setH([val, val, val, val])} min={0} max={max} format={fmt} /></Field>}
          {mode === "corners" && <div className="grid gap-3 sm:grid-cols-2">{CORNERS.map((c, k) => <Field key={c} label={c}><Slider value={h[k]} onChange={(val) => setAt(h, setH, k, val)} min={0} max={max} format={fmt} /></Field>)}</div>}
          {mode === "blob" && (
            <div className="grid gap-3 sm:grid-cols-2">
              {CORNERS.map((c, k) => <Field key={`h${c}`} label={`${c}, across`}><Slider value={h[k]} onChange={(val) => setAt(h, setH, k, val)} min={0} max={100} format={fmt} /></Field>)}
              {CORNERS.map((c, k) => <Field key={`v${c}`} label={`${c}, down`}><Slider value={v[k]} onChange={(val) => setAt(v, setV, k, val)} min={0} max={100} format={fmt} /></Field>)}
              <div><button type="button" className="btn btn-soft btn-sm" onClick={blobPreset}>Random blob</button></div>
            </div>
          )}
        </div>
      </Panel>
      <Panel title="CSS"><Code text={radiusCss(cfg)} /></Panel>
    </div>
  );
}

// ─── Fluid type with clamp() ────────────────────────────────────────────
const WIDTHS = [320, 480, 768, 1024, 1280, 1440, 1920];

export function ClampGenerator() {
  const [minPx, setMinPx] = useState(16);
  const [maxPx, setMaxPx] = useState(32);
  const [minVw, setMinVw] = useState(320);
  const [maxVw, setMaxVw] = useState(1280);
  const [rootPx, setRootPx] = useState(16);
  const [prop, setProp] = useState("font-size");
  const [view, setView] = useState(768);
  const r = useMemo(() => clampValue({ minPx, maxPx, minVw, maxVw, rootPx }), [minPx, maxPx, minVw, maxVw, rootPx]);
  return (
    <div className="grid gap-4">
      <Panel title="Sizes and screens">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Smallest size (px)"><NumberInput label="Smallest size in pixels" value={minPx} onChange={setMinPx} min={0} step={1} /></Field>
          <Field label="Largest size (px)"><NumberInput label="Largest size in pixels" value={maxPx} onChange={setMaxPx} min={0} step={1} /></Field>
          <Field label="Smallest screen width (px)" hint="The size stays at its smallest up to here."><NumberInput label="Smallest screen width" value={minVw} onChange={setMinVw} min={0} step={10} /></Field>
          <Field label="Largest screen width (px)" hint="The size stops growing from here."><NumberInput label="Largest screen width" value={maxVw} onChange={setMaxVw} min={0} step={10} /></Field>
          <Field label="Root font size (px)" hint="Browsers use 16px unless the reader changes it."><NumberInput label="Root font size" value={rootPx} onChange={setRootPx} min={1} step={1} /></Field>
          <Field label="CSS property">
            <Segmented label="CSS property" value={prop} onChange={setProp} options={opts(["font-size", "padding", "margin", "gap", "width"])} />
          </Field>
        </div>
      </Panel>
      {r.error ? <ErrorNote>{r.error}</ErrorNote> : (
        <>
          <Panel title="CSS"><Code text={`${prop}: ${r.css};`} /></Panel>
          <div className="grid gap-4 lg:grid-cols-2">
            <Panel title="Try a screen width">
              <div className="grid gap-3">
                <Slider value={view} onChange={setView} min={200} max={2000} step={10} format={(x) => `${x}px`} />
                <p className="text-sm">At this width the size is <strong>{trim(r.at(view), 2)}px</strong> ({trim(r.at(view) / rootPx, 3)}rem).</p>
                <div className="card overflow-hidden p-4"><span style={{ fontSize: `${Math.min(r.at(view), 96)}px`, lineHeight: 1.15 }} className="block break-words font-bold">Fluid type</span></div>
              </div>
            </Panel>
            <Panel title="Size at common widths">
              <table className="w-full text-sm">
                <thead><tr className="text-left"><th className="py-1 pr-4 font-semibold">Screen</th><th className="py-1 font-semibold">Size</th></tr></thead>
                <tbody>{WIDTHS.map((w) => <tr key={w} className="border-t border-[var(--line)]"><td className="py-1 pr-4 tabular-nums">{w}px</td><td className="py-1 tabular-nums">{trim(r.at(w), 2)}px</td></tr>)}</tbody>
              </table>
            </Panel>
          </div>
        </>
      )}
    </div>
  );
}

// ─── Unit converter ─────────────────────────────────────────────────────
export function CssUnitConverter() {
  const [value, setValue] = useState(24);
  const [from, setFrom] = useState("px");
  const [root, setRoot] = useState(16);
  const [parent, setParent] = useState(16);
  const [vw, setVw] = useState(1440);
  const [vh, setVh] = useState(900);
  const ok = [value, root, parent, vw, vh].every((n) => n !== "" && Number.isFinite(Number(n))) && root > 0 && parent > 0;
  const all = useMemo(() => (ok ? convertAll(Number(value), from, { root: Number(root), parent: Number(parent), vw: Number(vw), vh: Number(vh) }) : null), [ok, value, from, root, parent, vw, vh]);
  return (
    <div className="grid gap-4">
      <Panel title="Convert">
        <div className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
            <Field label="Value"><NumberInput label="Value" value={value} onChange={setValue} step="any" /></Field>
            <Field label="From">
              <select className="input" value={from} onChange={(e) => setFrom(e.target.value)} aria-label="Unit to convert from">{UNITS.map((u) => <option key={u}>{u}</option>)}</select>
            </Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-4">
            <Field label="Root font size (px)"><NumberInput label="Root font size" value={root} onChange={setRoot} min={1} /></Field>
            <Field label="Parent font size (px)" hint="For em and %"><NumberInput label="Parent font size" value={parent} onChange={setParent} min={1} /></Field>
            <Field label="Screen width (px)" hint="For vw"><NumberInput label="Screen width" value={vw} onChange={setVw} min={1} /></Field>
            <Field label="Screen height (px)" hint="For vh"><NumberInput label="Screen height" value={vh} onChange={setVh} min={1} /></Field>
          </div>
        </div>
      </Panel>
      <Panel title="Results">
        {!all ? <ErrorNote>Enter a number, and font sizes above zero.</ErrorNote> : (
          <ul className="grid gap-2 sm:grid-cols-2">
            {UNITS.map((u) => {
              const text = `${trim(all[u], 4)}${u}`;
              return (
                <li key={u} className="card flex items-center justify-between gap-3 p-3">
                  <span className="font-mono text-sm" data-testid={`unit-${u}`}>{text}</span>
                  <CopyButton text={text} label="Copy" />
                </li>
              );
            })}
          </ul>
        )}
      </Panel>
    </div>
  );
}

// ─── Minify and beautify ────────────────────────────────────────────────
const SAMPLE = `/* Card */
.card , .panel > .card {
  color : #111 ;
  padding: 16px 24px;
  background: url( "img/bg.png" ) ;
}
.card:hover { box-shadow: 0 4px 12px rgba(0, 0, 0, .2); }
@media (min-width: 600px) { .card { padding: calc(1rem + 2px); } }
`;
const bytes = (s) => new TextEncoder().encode(s).length;

export function CssMinifier() {
  const [src, setSrc] = useState(SAMPLE);
  const [mode, setMode] = useState("minify");
  const [indent, setIndent] = useState("2");
  const out = useMemo(() => (mode === "minify" ? minifyCss(src) : beautifyCss(src, indent === "tab" ? "tab" : Number(indent))), [src, mode, indent]);
  const before = bytes(src), after = bytes(out);
  return (
    <div className="grid gap-4">
      <Panel title="Your CSS">
        <div className="grid gap-3">
          <textarea className={textareaCls} value={src} onChange={(e) => setSrc(e.target.value)} spellCheck={false} aria-label="CSS to process" placeholder="Paste CSS here" />
          <div className="flex flex-wrap items-center gap-3">
            <Segmented label="Action" value={mode} onChange={setMode} options={[{ value: "minify", label: "Minify" }, { value: "beautify", label: "Beautify" }]} />
            {mode === "beautify" && <Segmented label="Indent" value={indent} onChange={setIndent} options={[{ value: "2", label: "2 spaces" }, { value: "4", label: "4 spaces" }, { value: "tab", label: "Tab" }]} />}
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setSrc(SAMPLE)}>Use the sample</button>
            <button type="button" className="btn btn-ghost btn-sm" disabled={!src} onClick={() => setSrc("")}>Clear</button>
          </div>
        </div>
      </Panel>
      <Panel title={mode === "minify" ? "Minified CSS" : "Beautified CSS"}>
        <div className="grid gap-3">
          <textarea className={textareaCls} value={out} readOnly aria-label="Result" />
          <div className="flex flex-wrap items-center gap-3">
            <CopyButton text={out} label="Copy result" />
            <span className="text-muted text-sm" role="status">{before} bytes → {after} bytes{mode === "minify" && before > 0 ? ` (${Math.max(0, Math.round((1 - after / before) * 100))}% smaller)` : ""}</span>
          </div>
          <Note>Comments, extra spaces and the last semicolon of each rule are removed. Strings and url() contents are left exactly as they are.</Note>
        </div>
      </Panel>
    </div>
  );
}

// ─── Flexbox ────────────────────────────────────────────────────────────
const ITEM_SIZES = [[56, 56], [72, 88], [48, 40], [80, 64], [56, 96], [64, 48], [88, 56], [48, 72]];

export function FlexboxPlayground() {
  const [direction, setDirection] = useState("row");
  const [wrap, setWrap] = useState("nowrap");
  const [justify, setJustify] = useState("flex-start");
  const [align, setAlign] = useState("stretch");
  const [alignContent, setAlignContent] = useState("stretch");
  const [gap, setGap] = useState(8);
  const [count, setCount] = useState(4);
  const cfg = { direction, wrap, justify, align, alignContent, gap };
  const css = `.container {\n${flexCss(cfg).split("\n").map((l) => `  ${l}`).join("\n")}\n}`;
  return (
    <div className="grid gap-4">
      <div className="card overflow-hidden p-3">
        <div style={{ display: "flex", flexDirection: direction, flexWrap: wrap, justifyContent: justify, alignItems: align, alignContent, gap, height: 300, background: "var(--bg-soft, rgba(127,127,127,.08))", borderRadius: 8, padding: 8 }} role="img" aria-label="Flexbox preview">
          {Array.from({ length: count }, (_, k) => {
            const [w, h] = ITEM_SIZES[k % ITEM_SIZES.length];
            const stretch = align === "stretch";
            const col = direction.startsWith("column");
            return (
              <div key={k} className="grid place-items-center rounded-md text-sm font-bold text-white" style={{ background: "var(--tool)", width: w, height: stretch && !col ? undefined : h, minHeight: stretch && !col ? 40 : undefined, minWidth: col && stretch ? 48 : undefined }}>{k + 1}</div>
            );
          })}
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Container">
          <div className="grid gap-4">
            <Field label="flex-direction"><Segmented label="flex-direction" value={direction} onChange={setDirection} options={opts(FLEX.direction)} /></Field>
            <Field label="flex-wrap"><Segmented label="flex-wrap" value={wrap} onChange={setWrap} options={opts(FLEX.wrap)} /></Field>
            <Field label="justify-content"><Segmented label="justify-content" value={justify} onChange={setJustify} options={opts(FLEX.justify)} /></Field>
            <Field label="align-items"><Segmented label="align-items" value={align} onChange={setAlign} options={opts(FLEX.align)} /></Field>
            {wrap !== "nowrap" && <Field label="align-content" hint="Only has an effect when items wrap onto more than one line."><Segmented label="align-content" value={alignContent} onChange={setAlignContent} options={opts(FLEX.alignContent)} /></Field>}
            <Field label="gap"><Slider value={gap} onChange={setGap} min={0} max={48} format={(x) => `${x}px`} /></Field>
            <Field label="Number of items"><Slider value={count} onChange={setCount} min={1} max={8} /></Field>
          </div>
        </Panel>
        <Panel title="CSS"><Code text={css} /></Panel>
      </div>
    </div>
  );
}
