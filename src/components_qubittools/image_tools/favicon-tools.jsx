"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { FAVICON_SIZES, ICO_SIZES, buildIco, faviconHtml } from "@/lib/qubit/media-ops.js";
import { makeZip } from "@/lib/qubit/zip.js";
import { CopyButton, Dropzone, ErrorNote, Field, Panel, Segmented, Slider, Toggle } from "../kit.jsx";
import { isImage, loadBitmap, makeCanvas, saveBlob, sizeOf, toBlob } from "../utils.js";
import { Color, roundRect } from "./collage-core.jsx";

const FONTS = ["system-ui, sans-serif", "Georgia, serif", "'Courier New', monospace", "Impact, 'Arial Black', sans-serif", "'Brush Script MT', cursive"];
const SHAPES = [{ value: "square", label: "Square" }, { value: "rounded", label: "Rounded" }, { value: "circle", label: "Circle" }];
const MASTER = 512;

function shapePath(g, shape, size) {
  if (shape === "circle") { g.beginPath(); g.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2); g.closePath(); } else roundRect(g, 0, 0, size, size, shape === "rounded" ? size * 0.22 : 0);
}

// Draws the whole icon once at 512px; every smaller size is a scaled copy of it.
function drawMaster(o, bitmap) {
  const c = makeCanvas(MASTER, MASTER);
  const g = c.getContext("2d");
  g.save();
  shapePath(g, o.shape, MASTER);
  g.clip();
  if (o.bgOn) {
    if (o.gradient) { const gr = g.createLinearGradient(0, 0, MASTER, MASTER); gr.addColorStop(0, o.bg); gr.addColorStop(1, o.bg2); g.fillStyle = gr; } else g.fillStyle = o.bg;
    g.fillRect(0, 0, MASTER, MASTER);
  }
  const pad = (o.pad / 100) * MASTER;
  if (o.mode === "image") {
    if (bitmap) {
      const z = sizeOf(bitmap);
      const box = MASTER - pad * 2;
      const k = o.fit === "fill" ? Math.max(box / z.width, box / z.height) : Math.min(box / z.width, box / z.height);
      g.save();
      g.beginPath(); g.rect(pad, pad, box, box); g.clip();
      g.drawImage(bitmap, MASTER / 2 - (z.width * k) / 2, MASTER / 2 - (z.height * k) / 2, z.width * k, z.height * k);
      g.restore();
    }
  } else if (o.text) {
    const text = o.mode === "emoji" ? [...o.text][0] || "" : o.text.slice(0, 3);
    const box = MASTER - pad * 2;
    const fam = o.mode === "emoji" ? "'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif" : o.font;
    let px = box;
    g.font = `${o.bold && o.mode !== "emoji" ? "700 " : ""}${px}px ${fam}`;
    const w = g.measureText(text).width;
    if (w > box) px = (px * box) / w;
    g.font = `${o.bold && o.mode !== "emoji" ? "700 " : ""}${px * (o.mode === "emoji" ? 0.86 : 0.9)}px ${fam}`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = o.fg;
    g.fillText(text, MASTER / 2, MASTER / 2 + px * 0.04);
  }
  g.restore();
  if (o.border > 0) {
    const w = (o.border / 100) * MASTER;
    g.save();
    shapePath(g, o.shape, MASTER);
    g.clip();
    g.lineWidth = w * 2;
    g.strokeStyle = o.borderColor;
    shapePath(g, o.shape, MASTER);
    g.stroke();
    g.restore();
  }
  return c;
}
function scaled(master, size) {
  let src = master;
  let w = MASTER;
  // Halve step by step so small sizes stay sharp rather than jagged.
  while (w / 2 >= size && w / 2 > size) {
    const h = makeCanvas(w / 2, w / 2);
    const g = h.getContext("2d");
    g.imageSmoothingQuality = "high";
    g.drawImage(src, 0, 0, w / 2, w / 2);
    src = h; w /= 2;
  }
  const c = makeCanvas(size, size);
  const g = c.getContext("2d");
  g.imageSmoothingQuality = "high";
  g.drawImage(src, 0, 0, size, size);
  return c;
}
const pngBytes = async (c) => new Uint8Array(await (await toBlob(c, "image/png")).arrayBuffer());

export function FaviconGenerator() {
  const [o, setO] = useState({ mode: "text", text: "Q", font: FONTS[0], bold: true, fg: "#ffffff", bgOn: true, bg: "#4b45d6", bg2: "#8a85ff", gradient: true, shape: "rounded", pad: 12, border: 0, borderColor: "#ffffff", fit: "fit" });
  const [bitmap, setBitmap] = useState(null);
  const [base, setBase] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [sizesOn, setSizesOn] = useState(() => Object.fromEntries(FAVICON_SIZES.map((s) => [s.size, true])));
  const prev = useRef(null);
  const set = (p) => setO((x) => ({ ...x, ...p }));
  const key = JSON.stringify(o);
  const master = useMemo(() => (typeof document === "undefined" ? null : drawMaster(o, bitmap)), [key, bitmap]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const c = prev.current;
    if (!c || !master) return;
    c.width = 192; c.height = 192;
    const g = c.getContext("2d");
    g.clearRect(0, 0, 192, 192);
    g.drawImage(scaled(master, 192), 0, 0);
  }, [master]);

  const chosen = FAVICON_SIZES.filter((s) => sizesOn[s.size]);
  const html = faviconHtml(base);
  const pick = async (files) => {
    try { setBitmap(await loadBitmap(files[0])); setErr(""); } catch (e) { setErr(e.message); }
  };
  const makeIco = async () => buildIco(await Promise.all(ICO_SIZES.map(async (size) => ({ size, bytes: await pngBytes(scaled(master, size)) }))));

  const run = async (fn) => { setBusy(true); setErr(""); try { await fn(); } catch (e) { setErr(e.message || "Something went wrong."); } finally { setBusy(false); } };
  const downloadZip = () => run(async () => {
    const files = [];
    for (const s of chosen) files.push({ name: s.name, data: await pngBytes(scaled(master, s.size)) });
    files.push({ name: "favicon.ico", data: await makeIco() });
    files.push({ name: "head-tags.html", data: new TextEncoder().encode(`${html}\n`) });
    saveBlob(new Blob([makeZip(files)], { type: "application/zip" }), "favicons.zip");
  });
  const downloadOne = (s) => run(async () => saveBlob(await toBlob(scaled(master, s.size), "image/png"), s.name));
  const downloadIco = () => run(async () => saveBlob(new Blob([await makeIco()], { type: "image/x-icon" }), "favicon.ico"));
  const noContent = o.mode === "image" ? !bitmap : !o.text;

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
      <div className="grid content-start gap-4">
        <Segmented label="Made from" value={o.mode} onChange={(m) => set({ mode: m, text: m === "emoji" ? "🚀" : m === "text" ? "Q" : o.text })} options={[{ value: "text", label: "Letters" }, { value: "emoji", label: "Emoji" }, { value: "image", label: "Picture" }]} />
        {o.mode === "image" ? (
          <>
            <Dropzone compact multiple={false} accept="image/*" filter={isImage} onFiles={pick} title={bitmap ? "Choose another picture" : "Drop a picture here"} />
            <Segmented label="Picture fit" value={o.fit} onChange={(v) => set({ fit: v })} options={[{ value: "fit", label: "Fit inside" }, { value: "fill", label: "Fill the square" }]} />
          </>
        ) : (
          <>
            <Field label={o.mode === "emoji" ? "Emoji" : "Up to 3 letters"}><input className="input w-full text-lg" value={o.text} maxLength={o.mode === "emoji" ? 8 : 3} onChange={(e) => set({ text: e.target.value })} /></Field>
            {o.mode === "text" && (
              <>
                <Field label="Font"><select className="input w-full" value={o.font} onChange={(e) => set({ font: e.target.value })}>{FONTS.map((f) => <option key={f} value={f}>{f.split(",")[0].replace(/'/g, "")}</option>)}</select></Field>
                <div className="flex items-center gap-3"><span className="text-sm font-semibold">Letter colour</span><Color label="Letter colour" value={o.fg} onChange={(v) => set({ fg: v })} /><Toggle checked={o.bold} onChange={(v) => set({ bold: v })}>Bold</Toggle></div>
              </>
            )}
          </>
        )}
        <Segmented label="Shape" value={o.shape} onChange={(v) => set({ shape: v })} options={SHAPES} />
        <Toggle checked={o.bgOn} onChange={(v) => set({ bgOn: v })}>Coloured background</Toggle>
        {o.bgOn && (
          <div className="flex flex-wrap items-center gap-3">
            <Color label="Background colour" value={o.bg} onChange={(v) => set({ bg: v })} />
            {o.gradient && <Color label="Second background colour" value={o.bg2} onChange={(v) => set({ bg2: v })} />}
            <Toggle checked={o.gradient} onChange={(v) => set({ gradient: v })}>Gradient</Toggle>
          </div>
        )}
        <Field label="Space around the artwork"><Slider value={o.pad} onChange={(v) => set({ pad: v })} min={0} max={35} format={(v) => `${v}%`} /></Field>
        <Field label="Border"><Slider value={o.border} onChange={(v) => set({ border: v })} min={0} max={12} format={(v) => (v ? `${v}%` : "None")} /></Field>
        {o.border > 0 && <div className="flex items-center gap-3"><span className="text-sm font-semibold">Border colour</span><Color label="Border colour" value={o.borderColor} onChange={(v) => set({ borderColor: v })} /></div>}
      </div>

      <div className="grid content-start gap-4">
        <Panel title="Preview">
          <div className="flex flex-wrap items-end gap-6">
            <canvas ref={prev} aria-label="Favicon preview" className="h-32 w-32 rounded-xl border border-[var(--line)]" style={{ background: "repeating-conic-gradient(#8881 0% 25%, transparent 0% 50%) 0 0/16px 16px" }} />
            <div className="grid gap-2">
              <TabMock master={master} title="your-site.com" dark={false} />
              <TabMock master={master} title="your-site.com" dark />
            </div>
          </div>
          {noContent && <p className="text-muted mt-3 text-sm">{o.mode === "image" ? "Drop a picture to see it here." : "Type something to see it here."}</p>}
        </Panel>
        <ErrorNote>{err}</ErrorNote>
        <Panel title="Sizes to save">
          <ul className="grid gap-2 sm:grid-cols-2">
            {FAVICON_SIZES.map((s) => (
              <li key={s.size} className="flex items-center justify-between gap-2 rounded-lg border border-[var(--line)] px-3 py-2 text-sm">
                <Toggle checked={!!sizesOn[s.size]} onChange={(v) => setSizesOn((p) => ({ ...p, [s.size]: v }))}>{s.size}×{s.size} <span className="text-muted">· {s.label}</span></Toggle>
                <button type="button" className="btn btn-ghost btn-sm" disabled={busy || noContent} onClick={() => downloadOne(s)} aria-label={`Download ${s.name}`}>PNG</button>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className="btn btn-primary btn-lg" disabled={busy || noContent || !chosen.length} onClick={downloadZip}>{busy ? "Working…" : "Download all (ZIP)"}</button>
            <button type="button" className="btn btn-soft btn-lg" disabled={busy || noContent} onClick={downloadIco}>favicon.ico (16, 32, 48)</button>
          </div>
          <p className="text-muted mt-2 text-xs">The ZIP holds the ticked sizes, favicon.ico and the tags to paste into your page.</p>
        </Panel>
        <Panel title="Tags for your page">
          <Field label="Folder where you will put the files" hint="Leave empty if they sit in the site's top folder."><input className="input w-full font-mono text-sm" value={base} onChange={(e) => setBase(e.target.value)} placeholder="/icons" spellCheck={false} /></Field>
          <pre className="bg-[var(--surface-2)] mt-3 overflow-auto rounded-lg p-3 font-mono text-xs">{html}</pre>
          <div className="mt-3"><CopyButton text={html} label="Copy tags" /></div>
        </Panel>
      </div>
    </div>
  );
}

function TabMock({ master, title, dark }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current;
    if (!c || !master) return;
    c.width = 32; c.height = 32;
    const g = c.getContext("2d");
    g.clearRect(0, 0, 32, 32);
    g.drawImage(scaled(master, 16), 8, 8);
  }, [master]);
  return (
    <div className="flex w-56 items-center gap-2 rounded-t-lg px-2 py-1 text-xs" style={{ background: dark ? "#2b2d36" : "#e8eaf0", color: dark ? "#e8eaf0" : "#1e2230" }}>
      <canvas ref={ref} className="h-4 w-4" aria-hidden />
      <span className="truncate">{title}</span>
    </div>
  );
}
