"use client";

import { useState } from "react";
import { PSD_TOOLS } from "@/lib/qubit-kits/picture.js";
import { makeZip } from "@/lib/qubit/zip.js";
import { formatBytes } from "@/lib/qubit/image-math.js";
import { trim } from "@/lib/qubit-kits/make.js";
import { ActionBar, CopyButton, Dropzone, ErrorNote, Field, Panel, ResultCard, Slider, useJob } from "../../kit.jsx";
import { loadPdfLib, loadScript, makeCanvas, saveBlob, toBlob } from "../../utils.js";
import { Facts, Num } from "./facts.jsx";
import { printHtml, saveText } from "./output.js";

/** The Photoshop reader, loaded only when a PSD page is opened. */
async function psdReader() {
  await loadScript("/vendor/qubit/ag-psd.js");
  if (!window.agPsd) throw new Error("The Photoshop reader could not be loaded. Check your connection and try again.");
  return window.agPsd;
}
/** Every layer, flattened out of the groups they sit in. */
function flatLayers(node, out = [], depth = 0, path = "") {
  for (const child of node.children || []) {
    const where = path ? `${path} / ${child.name || "(no name)"}` : child.name || "(no name)";
    const isGroup = Array.isArray(child.children);
    out.push({ ...child, depth, path: where, isGroup });
    if (isGroup) flatLayers(child, out, depth + 1, where);
  }
  return out;
}
const canvasOf = (layer) => layer.canvas || (layer.imageData ? (() => { const c = makeCanvas(layer.imageData.width, layer.imageData.height); c.getContext("2d").putImageData(layer.imageData, 0, 0); return c; })() : null);
const safe = (s) => String(s || "layer").replace(/[\\/:*?"<>|]+/g, "_").slice(0, 60);

export default function Psd({ p }) {
  const tool = PSD_TOOLS.find((t) => t.id === p.tool) || PSD_TOOLS[0];
  const [file, setFile] = useState(null);
  const [psd, setPsd] = useState(null);
  const [preview, setPreview] = useState("");
  const [quality, setQuality] = useState(90);
  const [width, setWidth] = useState("");
  const [hidden, setHidden] = useState(() => new Set());
  const [result, setResult] = useState(null);
  const { busy, error, setError, progress, run } = useJob();

  const open = async ([f]) => {
    setFile(f); setPsd(null); setPreview(""); setResult(null); setError("");
    try {
      const agPsd = await psdReader();
      const data = await f.arrayBuffer();
      const read = agPsd.readPsd(data, { skipLayerImageData: tool.id === "psd-info" || tool.id === "psd-layer-list" || tool.id === "psd-text", useImageData: false });
      setPsd(read);
      setWidth(String(read.width));
      const flat = read.canvas || null;
      if (flat) setPreview(flat.toDataURL("image/png"));
    } catch (e) {
      setError(/not a PSD|Invalid/i.test(String(e.message)) ? "That does not look like a Photoshop file. PSD and PSB files are read here." : e.message || "That file could not be read.");
      setFile(null);
    }
  };

  /** The whole picture, flattened, as a canvas. */
  const flatten = () => {
    if (psd.canvas) return psd.canvas;
    const canvas = makeCanvas(psd.width, psd.height);
    const ctx = canvas.getContext("2d");
    for (const layer of flatLayers(psd)) {
      if (layer.isGroup || layer.hidden || hidden.has(layer.path)) continue;
      const art = canvasOf(layer);
      if (art) { ctx.globalAlpha = layer.opacity ?? 1; ctx.drawImage(art, layer.left || 0, layer.top || 0); }
    }
    ctx.globalAlpha = 1;
    return canvas;
  };
  const scaled = (canvas) => {
    const want = Number(width) || canvas.width;
    if (want === canvas.width) return canvas;
    const out = makeCanvas(want, Math.round((canvas.height * want) / canvas.width));
    out.getContext("2d").drawImage(canvas, 0, 0, out.width, out.height);
    return out;
  };
  const base = () => (file.name || "picture").replace(/\.[^.]+$/, "");

  const go = () => run(async (setProgress) => {
    const name = base();
    if (tool.id === "psd-layers") {
      const layers = flatLayers(psd).filter((l) => !l.isGroup && canvasOf(l));
      if (!layers.length) throw new Error("No layers with pixels were found. Shape and text layers are stored as instructions, not pixels, so they cannot be saved as PNGs.");
      const files = [];
      for (let i = 0; i < layers.length; i++) {
        const blob = await toBlob(canvasOf(layers[i]), "image/png");
        files.push({ name: `${String(i + 1).padStart(2, "0")} ${safe(layers[i].name)}.png`, data: new Uint8Array(await blob.arrayBuffer()) });
        setProgress((i + 1) / layers.length);
      }
      setResult([{ blob: new Blob([makeZip(files)], { type: "application/zip" }), name: `${name}-layers.zip`, extra: `${files.length} layers` }]);
      return;
    }
    if (tool.id === "psd-to-pdf") {
      const PDFLib = await loadPdfLib();
      const doc = await PDFLib.PDFDocument.create();
      const png = await toBlob(flatten(), "image/png");
      const image = await doc.embedPng(await png.arrayBuffer());
      const page = doc.addPage([psd.width, psd.height]);
      page.drawImage(image, { x: 0, y: 0, width: psd.width, height: psd.height });
      setResult([{ blob: new Blob([await doc.save()], { type: "application/pdf" }), name: `${name}.pdf` }]);
      return;
    }
    const type = tool.id === "psd-to-jpg" ? "image/jpeg" : tool.id === "psd-to-webp" ? "image/webp" : "image/png";
    let canvas = flatten();
    if (tool.id === "psd-thumbnail") { setWidth("400"); canvas = scaled(canvas); }
    else if (tool.id === "psd-resize") canvas = scaled(canvas);
    if (type === "image/jpeg") {
      // JPG has no see-through, so anything clear becomes white.
      const flat = makeCanvas(canvas.width, canvas.height);
      const ctx = flat.getContext("2d");
      ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, flat.width, flat.height);
      ctx.drawImage(canvas, 0, 0);
      canvas = flat;
    }
    const blob = await toBlob(canvas, type, quality / 100);
    setResult([{ blob, name: `${name}.${type === "image/jpeg" ? "jpg" : type === "image/webp" ? "webp" : "png"}`, extra: `${canvas.width} × ${canvas.height}` }]);
  });

  const layers = psd ? flatLayers(psd) : [];
  const texts = layers.filter((l) => l.text?.text);
  const colours = () => {
    const canvas = flatten(), ctx = canvas.getContext("2d");
    const step = Math.max(1, Math.floor(Math.min(canvas.width, canvas.height) / 60));
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data, count = new Map();
    for (let y = 0; y < canvas.height; y += step) for (let x = 0; x < canvas.width; x += step) {
      const i = (y * canvas.width + x) * 4;
      if (data[i + 3] < 20) continue;
      const key = `${data[i] >> 4},${data[i + 1] >> 4},${data[i + 2] >> 4}`;
      const hit = count.get(key) || { n: 0, r: 0, g: 0, b: 0 };
      count.set(key, { n: hit.n + 1, r: hit.r + data[i], g: hit.g + data[i + 1], b: hit.b + data[i + 2] });
    }
    return [...count.values()].sort((a, b) => b.n - a.n).slice(0, 12).map((c) => `#${[c.r, c.g, c.b].map((v) => Math.round(v / c.n).toString(16).padStart(2, "0")).join("")}`);
  };

  return (
    <div className="grid gap-5">
      <Dropzone multiple={false} accept=".psd,.psb,image/vnd.adobe.photoshop" onFiles={open} title="Drop a Photoshop file" hint="PSD and PSB files are read here in your browser." icon="image" />
      <ErrorNote>{error}</ErrorNote>

      {psd && (
        <>
          {preview && <div className="overflow-hidden rounded-2xl border border-[var(--line)] bg-[repeating-conic-gradient(#e5e7eb_0_25%,#fff_0_50%)] bg-[length:20px_20px] p-2"><img src={preview} alt="The flattened picture" className="mx-auto max-h-[60vh] w-auto" /></div>}

          {(tool.id === "psd-info" || tool.id === "psd-viewer") && (
            <Panel title="The file" out>
              <Facts rows={[
                ["Size", `${psd.width} × ${psd.height} pixels`],
                ["Colour mode", { 0: "Bitmap", 1: "Greyscale", 2: "Indexed", 3: "RGB", 4: "CMYK", 7: "Multichannel", 8: "Duotone", 9: "Lab" }[psd.colorMode] ?? String(psd.colorMode)],
                ["Bits for each channel", String(psd.bitsPerChannel || 8)],
                ["Channels", String(psd.channels || "—")],
                ["Layers and groups", String(layers.length)],
                ["Text layers", String(texts.length)],
                ["File size", formatBytes(file.size)],
                ["Print size at 300 dpi", `${trim(psd.width / 300, 2)} × ${trim(psd.height / 300, 2)} inches`],
              ]} />
            </Panel>
          )}

          {(tool.id === "psd-layer-list" || tool.id === "psd-viewer" || tool.id === "psd-layers") && (
            <Panel title={`${layers.length} layers`}>
              <ul className="grid max-h-80 gap-1 overflow-auto text-sm">
                {layers.map((l, i) => (
                  <li key={i} className="flex items-center gap-2 rounded-lg bg-[var(--surface-2)] px-3 py-1.5" style={{ marginLeft: l.depth * 14 }}>
                    <span aria-hidden>{l.isGroup ? "📁" : l.text?.text ? "T" : "▣"}</span>
                    <span className="min-w-0 flex-1 truncate font-semibold">{l.name || "(no name)"}</span>
                    <span className="text-muted shrink-0 text-xs tabular-nums">{l.isGroup ? "group" : `${(l.right || 0) - (l.left || 0)} × ${(l.bottom || 0) - (l.top || 0)}`}{l.hidden ? " · hidden" : ""}{l.opacity != null && l.opacity < 1 ? ` · ${Math.round(l.opacity * 100)}%` : ""}</span>
                  </li>
                ))}
              </ul>
              {tool.id === "psd-viewer" && <p className="text-muted mt-2 text-xs">Shape, text and adjustment layers are kept as instructions rather than pixels, so they show in this list but cannot be saved as PNGs.</p>}
            </Panel>
          )}

          {tool.id === "psd-text" && (
            <Panel title={`${texts.length} text layer${texts.length === 1 ? "" : "s"}`} out>
              {texts.length ? (
                <>
                  <ul className="grid gap-2">{texts.map((t, i) => <li key={i} className="rounded-lg bg-[var(--surface-2)] px-3 py-2 text-sm"><b className="block text-xs opacity-70">{t.name}</b>{t.text.text}</li>)}</ul>
                  <div className="mt-3 flex flex-wrap gap-2"><CopyButton text={texts.map((t) => t.text.text).join("\n\n")} label="Copy the text" /><button type="button" className="btn btn-soft btn-sm" onClick={() => saveText(texts.map((t) => `${t.name}\n${t.text.text}`).join("\n\n"), `${base()}-text.txt`)}>Download</button></div>
                </>
              ) : <p className="text-sm">This file has no text layers, or the text was flattened into pixels before it was saved.</p>}
            </Panel>
          )}

          {tool.id === "psd-colours" && (
            <Panel title="The colours in it" out>
              <ul className="flex flex-wrap gap-2">{colours().map((c) => <li key={c} className="grid justify-items-center gap-1"><span className="h-14 w-14 rounded-xl border border-[var(--line)]" style={{ background: c }} /><CopyButton text={c} label={c.toUpperCase()} /></li>)}</ul>
            </Panel>
          )}

          {/* Choosing which layers go into the flattened picture */}
          {/^(psd-to|psd-resize|psd-thumbnail)/.test(tool.id) && layers.some((l) => !l.isGroup) && (
            <Panel title="Layers to include">
              <ul className="grid max-h-60 gap-1 overflow-auto text-sm">
                {layers.filter((l) => !l.isGroup).map((l, i) => (
                  <li key={i}><label className="flex cursor-pointer items-center gap-2"><input type="checkbox" checked={!hidden.has(l.path) && !l.hidden} onChange={(e) => setHidden((old) => { const next = new Set(old); if (e.target.checked) next.delete(l.path); else next.add(l.path); return next; })} /><span className="truncate">{l.name || "(no name)"}</span></label></li>
                ))}
              </ul>
            </Panel>
          )}

          {(tool.id === "psd-to-jpg" || tool.id === "psd-to-webp") && <Field label="Quality"><Slider value={quality} onChange={setQuality} min={40} max={100} format={(v) => `${v}%`} /></Field>}
          {(tool.id === "psd-resize") && <div className="max-w-xs"><Num label="Width in pixels" value={width} onChange={setWidth} /></div>}

          {!/viewer|info|layer-list|text|colours/.test(tool.id) && <ActionBar onClick={go} busy={busy} progress={progress}>{tool.id === "psd-layers" ? "Save every layer" : "Make the file"}</ActionBar>}
          {tool.id === "psd-viewer" && preview && <div className="flex flex-wrap gap-2"><button type="button" className="btn btn-primary" onClick={async () => saveBlob(await toBlob(flatten(), "image/png"), `${base()}.png`)}>Save as PNG</button><button type="button" className="btn btn-soft" onClick={() => printHtml(`<img src="${preview}" style="width:100%">`)}>Print</button></div>}
        </>
      )}

      {result && <ResultCard files={result} onReset={() => { setResult(null); setFile(null); setPsd(null); setPreview(""); }} />}
      <p className="text-muted text-xs leading-relaxed">
        Read with ag-psd, which runs in your browser; the file is never uploaded. Layer effects, smart objects, masks and adjustment layers are not re-drawn, so a flattened picture here can differ from what Photoshop shows.
        Where a file holds a saved composite, that is what you see.
      </p>
    </div>
  );
}
