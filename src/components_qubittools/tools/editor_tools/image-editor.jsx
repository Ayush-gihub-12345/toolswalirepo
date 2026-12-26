"use client";

// Image editor: crop, turn, resize and colour a picture, and put text, drawings, shapes, blur and other pictures on it.
import { useEffect, useMemo, useRef, useState } from "react";
import Icon from "@/components/Icon";
import { formatBytes } from "@/lib/qubit/image-math.js";
import { Dropzone, ErrorNote, Segmented, useJob } from "../../kit.jsx";
import { isImage, saveBlob } from "../../utils.js";
import { FILTER_PRESETS, applyFilters } from "../../shared/more_tools/images/ImageFilters.jsx";
import Stage from "./Stage.jsx";
import { Chosen, STYLE, SignPad, StepBar, StyleBar, Tools, pictureOf, restyle } from "./parts.jsx";
import { boxOf, drawObject, fitTo, moveBy, newId, turnRight } from "./objects.js";
import { useSteps } from "./use-steps.js";

const TOOLS = [["select", "Select"], ["crop", "Crop"], ["text", "Text"], ["draw", "Draw"], ["mark", "Highlight"], ["blur", "Hide a part"], ["rect", "Box"], ["ellipse", "Circle"], ["line", "Line"], ["arrow", "Arrow"], ["tick", "Tick"], ["cross", "Cross"], ["picture", "Add picture"], ["sign", "Signature"]];
const SAY = { select: "Press anything you added to move, resize or change it.", crop: "Drag over the part to keep, then press Crop.", text: "Press the picture where the text should start.", draw: "Draw on the picture.", mark: "Drag to highlight.", blur: "Drag over a face, a number or anything that should not be readable.", rect: "Drag to draw a box.", ellipse: "Drag to draw a circle.", line: "Drag from one end to the other. Shift keeps it straight.", arrow: "Drag towards what the arrow should point at.", tick: "Press where the tick should go.", cross: "Press where the cross should go." };
const PLAIN = { gray: 0, sepia: 0, invert: false, brightness: 0, contrast: 0, saturation: 0, blur: 0, warmth: 0, sharpen: 0 };
const SLIDERS = [["brightness", "Brightness", -100, 100], ["contrast", "Contrast", -100, 100], ["saturation", "Colour", -100, 100], ["warmth", "Warmth", -100, 100], ["sharpen", "Sharpness", 0, 100], ["blur", "Soft blur", 0, 20]];
const RATIOS = [["", "Any shape"], ["1", "Square"], ["0.8", "4:5"], ["1.3333", "4:3"], ["1.7778", "16:9"], ["0.5625", "9:16"]];
const TYPES = [["image/jpeg", "JPG"], ["image/png", "PNG"], ["image/webp", "WebP"]];
const canvasOf = (w, h) => Object.assign(document.createElement("canvas"), { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) });
const plain = (a) => Object.keys(PLAIN).every((k) => a[k] === PLAIN[k]);
/** The picture with its colours changed, no larger than `most`. */
function coloured(base, adj, most = Infinity) {
  const k = Math.min(1, most / Math.max(base.width, base.height)); if (k === 1 && plain(adj)) return base;
  const c = canvasOf(base.width * k, base.height * k), g = c.getContext("2d", { willReadFrequently: true }); g.imageSmoothingQuality = "high"; g.drawImage(base, 0, 0, c.width, c.height);
  return plain(adj) ? c : applyFilters(c, { ...adj, blur: adj.blur * k * Math.max(1, Math.max(base.width, base.height) / 1400) });
}
const toFile = (c, type, q) => new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("The picture could not be saved. Try a smaller size."))), type, q));

export function ImageEditor() {
  const [pic, setPic] = useState(null), job = useJob();
  const open = ([f]) => job.run(async () => { const base = await pictureOf(f, 5000); setPic({ name: f.name.replace(/\.[^.]+$/, ""), base, type: TYPES.some(([t]) => t === f.type) ? f.type : "image/png" }); });
  if (pic) return <Editor key={pic.name} pic={pic} close={() => setPic(null)} />;
  return <div className="grid gap-4" data-editor><Dropzone multiple={false} accept="image/*" filter={isImage} icon="penSquare" title={job.busy ? "Opening your picture…" : "Drop your picture here"} hint="JPG, PNG, WebP, GIF, BMP or AVIF" onFiles={open} /><ErrorNote>{job.error}</ErrorNote></div>;
}

function Editor({ pic, close }) {
  const steps = useSteps({ base: pic.base, adj: PLAIN, objs: [] }, 25), { base, adj, objs } = steps.now, w = base.width, h = base.height, big = Math.max(1, Math.max(w, h) / 900), job = useJob();
  const [tool, setTool] = useState("select"), [style, setStyle] = useState({ ...STYLE, color: "#d92d20", fs: Math.round(26 * big), size: Math.round(4 * big) });
  const [sel, setSel] = useState(null), [zoom, setZoom] = useState(1), [crop, setCrop] = useState(null), [tab, setTab] = useState("look"), [signing, setSigning] = useState(false);
  const [size, setSize] = useState({ w: "", h: "" }), [type, setType] = useState(pic.type), [quality, setQuality] = useState(90), [made, setMade] = useState(null), file = useRef(null), sliding = useRef(false);
  const [soft, setSoft] = useState(adj); // the colours as shown: a step behind the slider, so dragging stays smooth
  useEffect(() => { const t = setTimeout(() => setSoft(adj), 60); return () => clearTimeout(t); }, [adj]);
  const bg = useMemo(() => coloured(base, soft, 1600), [base, soft]), chosen = objs.find((o) => o.id === sel);
  useEffect(() => { setSize({ w: String(w), h: String(h) }); setCrop(null); }, [base, w, h]);

  const setObjs = (l) => steps.set((s) => ({ ...s, objs: l }));
  const setAdj = (p, step = true) => (step ? steps.set : steps.swap)((s) => ({ ...s, adj: { ...s.adj, ...p } }));
  // One drag of a slider is one step to undo.
  const slide = (k) => (e) => { setAdj({ [k]: Number(e.target.value) }, !sliding.current); sliding.current = true; };
  const redraw = (nw, nh, paint, map) => { const c = canvasOf(nw, nh), g = c.getContext("2d"); g.imageSmoothingQuality = "high"; paint(g, c); steps.set((s) => ({ ...s, base: c, objs: s.objs.map(map) })); setSel(null); };
  const turn = () => redraw(h, w, (g) => { g.translate(h, 0); g.rotate(Math.PI / 2); g.drawImage(base, 0, 0); }, (o) => turnRight(o, h));
  const mirror = (across) => redraw(w, h, (g) => { g.translate(across ? w : 0, across ? 0 : h); g.scale(across ? -1 : 1, across ? 1 : -1); g.drawImage(base, 0, 0); }, (o) => { const b = boxOf(o); return across ? moveBy(o, w - 2 * b.x - b.w, 0) : moveBy(o, 0, h - 2 * b.y - b.h); });
  const cut = () => { const c = { x: Math.round(crop.x), y: Math.round(crop.y), w: Math.round(crop.w), h: Math.round(crop.h) }; redraw(c.w, c.h, (g) => g.drawImage(base, -c.x, -c.y), (o) => moveBy(o, -c.x, -c.y)); setTool("select"); };
  const frame = (r) => { if (!r) { setCrop(null); return; } const cw = Math.min(w, h * r), ch = cw / r; setCrop({ x: (w - cw) / 2, y: (h - ch) / 2, w: cw, h: ch }); };
  const nw = Math.round(Number(size.w)), nh = Math.round(Number(size.h)), fits = nw >= 1 && nh >= 1 && nw <= 8000 && nh <= 8000;
  const resize = () => redraw(nw, nh, (g, c) => g.drawImage(base, 0, 0, c.width, c.height), (o) => { const b = boxOf(o), kx = nw / w, ky = nh / h, n = fitTo(o, b, { x: b.x * kx, y: b.y * ky, w: b.w * kx, h: b.h * ky }); return o.pts ? { ...n, size: o.size * Math.min(kx, ky) } : n; });
  const pickTool = (t) => { if (t === "sign") setSigning(true); else if (t === "picture") file.current.click(); else { setTool(t); setSel(null); setCrop(null); } };
  const place = (img, share) => { const k = Math.min(w * share / img.width, h * share / img.height), o = { id: newId(), type: "image", img, w: img.width * k, h: img.height * k, opacity: 1 }; o.x = (w - o.w) / 2; o.y = (h - o.h) / 2; setObjs([...objs, o]); setSel(o.id); setTool("select"); };
  const onStyle = (p) => { setStyle((s) => ({ ...s, ...p })); if (chosen) { const o = restyle(chosen, p); if (o !== chosen) setObjs(objs.map((x) => (x.id === o.id ? o : x))); } };

  const render = async () => {
    const under = coloured(base, adj), c = canvasOf(w, h), g = c.getContext("2d");
    if (type === "image/jpeg") { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); }
    g.drawImage(under, 0, 0); for (const o of objs) drawObject(g, o, 1, under, w);
    return toFile(c, type, quality / 100);
  };
  useEffect(() => { setMade(null); if (tab !== "save") return undefined; let live = true; const t = setTimeout(() => { render().then((b) => live && setMade(b)).catch((e) => live && job.setError(e.message)); }, 300); return () => { live = false; clearTimeout(t); }; }, [tab, steps.now, type, quality]); // eslint-disable-line react-hooks/exhaustive-deps
  const save = () => job.run(async () => { const b = await render(); saveBlob(b, `${pic.name}-edited.${{ "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }[b.type]}`); });
  const jump = (fn) => () => { setSel(null); fn(); };

  return (
    <div className="ed" data-editor="open">
      <div className="ed-top"><p className="min-w-0 flex-1 truncate"><b>{pic.name}</b> <span className="text-muted">{w} × {h} pixels</span></p><button type="button" className="btn btn-ghost btn-sm" onClick={close}>Open another picture</button><button type="button" className="btn btn-primary btn-sm" disabled={job.busy} onClick={save}><Icon name="download" size={16} /> {job.busy ? "Saving…" : "Download"}</button></div>
      <ErrorNote>{job.error}</ErrorNote>
      <div className="ed-bar">
        <Tools tools={TOOLS} tool={tool} onTool={pickTool} />
        <StyleBar tool={tool} chosen={chosen} style={style} onStyle={onStyle} big={big} />
        {tool === "crop" && <div className="ed-style">{RATIOS.map(([v, l]) => <button key={v} type="button" className="pill" onClick={() => frame(Number(v))}>{l}</button>)}<button type="button" className="btn btn-primary btn-sm" disabled={!crop || crop.w < 2 || crop.h < 2} onClick={cut}>Crop{crop ? ` to ${Math.round(crop.w)} × ${Math.round(crop.h)}` : ""}</button></div>}
        <div className="ed-line"><p role="status" className="text-muted text-sm">{SAY[tool]}</p><StepBar steps={{ ...steps, undo: jump(steps.undo), redo: jump(steps.redo) }} zoom={zoom} setZoom={setZoom} /></div>
      </div>
      <Chosen chosen={chosen} objs={objs} onChange={setObjs} onSel={setSel} />
      <Stage bg={bg} w={w} h={h} objs={objs} onChange={setObjs} tool={tool} onTool={setTool} style={style} sel={sel} onSel={setSel} crop={tool === "crop" ? crop : null} onCrop={setCrop} zoom={zoom} label="Your picture" />
      <div className="tc-box">
        <Segmented label="Change the whole picture" value={tab} onChange={setTab} options={[{ value: "look", label: "Colours" }, { value: "turn", label: "Turn and size" }, { value: "save", label: "File type" }]} />
        {tab === "look" && (
          <>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Looks">{Object.entries(FILTER_PRESETS).map(([k, { label, ...v }]) => <button key={k} type="button" className="btn btn-soft btn-sm" onClick={() => setAdj({ ...PLAIN, ...v })}>{label}</button>)}</div>
            <div className="ed-sliders">{SLIDERS.map(([k, l, min, max]) => <label key={k} className="ed-range"><span>{l}</span><input type="range" min={min} max={max} value={adj[k]} onChange={slide(k)} onPointerDown={() => { sliding.current = false; }} onKeyUp={() => { sliding.current = false; }} /><output>{adj[k]}</output></label>)}</div>
          </>
        )}
        {tab === "turn" && (
          <>
            <div className="flex flex-wrap gap-2"><button type="button" className="btn btn-soft btn-sm" onClick={turn}>Turn right</button><button type="button" className="btn btn-soft btn-sm" onClick={() => mirror(true)}>Flip left to right</button><button type="button" className="btn btn-soft btn-sm" onClick={() => mirror(false)}>Flip upside down</button></div>
            <form className="flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); if (fits) resize(); }}>
              <label className="ed-num"><span>Width</span><input className="input" type="number" min="1" max="8000" value={size.w} onChange={(e) => setSize({ w: e.target.value, h: Number(e.target.value) > 0 ? String(Math.max(1, Math.round(e.target.value * h / w))) : size.h })} /></label>
              <label className="ed-num"><span>Height</span><input className="input" type="number" min="1" max="8000" value={size.h} onChange={(e) => setSize({ h: e.target.value, w: Number(e.target.value) > 0 ? String(Math.max(1, Math.round(e.target.value * w / h))) : size.w })} /></label>
              <button type="submit" className="btn btn-soft" disabled={!fits || (nw === w && nh === h)}>Resize</button>
            </form>
          </>
        )}
        {tab === "save" && (
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <Segmented label="File type" value={type} onChange={setType} options={TYPES.map(([value, label]) => ({ value, label }))} />
            {type !== "image/png" && <label className="ed-range"><span>Quality</span><input type="range" min="30" max="100" value={quality} onChange={(e) => setQuality(Number(e.target.value))} /><output>{quality}</output></label>}
            <span className="text-muted text-sm" role="status">{made ? `The file will be ${formatBytes(made.size)}` : "Working out the size…"}</span>
          </div>
        )}
      </div>
      <input ref={file} type="file" hidden accept="image/*" aria-label="Picture to add" onChange={(e) => { const f = e.target.files[0]; e.target.value = ""; if (f) job.run(async () => place(await pictureOf(f), 0.4)); }} />
      {signing && <SignPad onClose={() => setSigning(false)} onDone={(c) => place(c, 0.35)} />}
    </div>
  );
}
