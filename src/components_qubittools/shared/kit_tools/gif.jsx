"use client";

import { useState } from "react";
import { GIF_TOOLS } from "@/lib/qubit-kits/picture.js";
import { gifFile, gifMapper, gifPalette } from "@/lib/qubit/gif.js";
import { makeZip } from "@/lib/qubit/zip.js";
import { formatBytes } from "@/lib/qubit/image-math.js";
import { trim } from "@/lib/qubit-kits/make.js";
import { ActionBar, Dropzone, ErrorNote, Field, FileList, Panel, ResultCard, Segmented, Slider, Toggle, moveItem, useJob } from "../../kit.jsx";
import { loadBitmap, makeCanvas, toBlob, uid } from "../../utils.js";
import { Facts, Num } from "./facts.jsx";

/** Pulls the frames out of a GIF using the browser's own decoder. */
async function readGif(file) {
  if (typeof window.ImageDecoder !== "function") throw new Error("This browser cannot take a GIF apart. Chrome, Edge and Safari can; Firefox cannot yet.");
  const decoder = new window.ImageDecoder({ data: await file.arrayBuffer(), type: "image/gif" });
  await decoder.completed;
  const track = decoder.tracks.selectedTrack;
  const count = track?.frameCount || 1;
  const frames = [];
  for (let i = 0; i < count; i++) {
    const { image } = await decoder.decode({ frameIndex: i });
    const canvas = makeCanvas(image.displayWidth, image.displayHeight);
    canvas.getContext("2d").drawImage(image, 0, 0);
    frames.push({ canvas, delay: Math.max(2, Math.round((image.duration || 100000) / 10000)) });
    image.close();
  }
  return { frames, loops: track?.repetitionCount ?? Infinity };
}
/** Canvases out as an animated GIF. */
async function writeGif(canvases, delay, { colours = 256 } = {}) {
  const w = canvases[0].width, h = canvases[0].height;
  const datas = canvases.map((c) => c.getContext("2d").getImageData(0, 0, w, h).data);
  const palette = gifPalette(datas, colours);
  const map = gifMapper(palette);
  const frames = datas.map((d) => map(d));
  // gifFile gives back the pieces of the file, so they go straight into the Blob.
  return new Blob(gifFile(w, h, palette, frames, delay), { type: "image/gif" });
}
const sized = (canvas, w, h) => { const out = makeCanvas(w, h); out.getContext("2d").drawImage(canvas, 0, 0, w, h); return out; };

export default function Gif({ p }) {
  const tool = GIF_TOOLS.find((t) => t.id === p.tool) || GIF_TOOLS[0];
  const [items, setItems] = useState([]);
  const [file, setFile] = useState(null);
  const [info, setInfo] = useState(null);
  const [frames, setFrames] = useState(null);
  const [delay, setDelay] = useState(10);
  const [speed, setSpeed] = useState(100);
  const [width, setWidth] = useState("");
  const [colours, setColours] = useState(256);
  const [loops, setLoops] = useState("forever");
  const [mode, setMode] = useState("backwards");
  const [text, setText] = useState("Hello!");
  const [colour, setColour] = useState("#111827");
  const [background, setBackground] = useState("#fde68a");
  const [result, setResult] = useState(null);
  const { busy, error, setError, progress, run } = useJob();

  const openGif = async ([f]) => {
    setFile(f); setFrames(null); setInfo(null); setResult(null); setError("");
    try {
      const read = await readGif(f);
      setFrames(read.frames);
      setWidth(String(read.frames[0].canvas.width));
      const total = read.frames.reduce((s, x) => s + x.delay, 0);
      setInfo({ count: read.frames.length, w: read.frames[0].canvas.width, h: read.frames[0].canvas.height, total, loops: read.loops });
      setDelay(Math.round(total / read.frames.length) || 10);
    } catch (e) { setError(e.message); setFile(null); }
  };

  const base = () => (file?.name || items[0]?.file?.name || "animation").replace(/\.[^.]+$/, "");

  const go = () => run(async (setProgress) => {
    /* ---- making a GIF out of pictures ---- */
    if (tool.id === "gif-maker" || tool.id === "gif-from-images-slideshow") {
      if (items.length < 2) throw new Error("Add at least two pictures.");
      const bitmaps = [];
      for (const it of items) { bitmaps.push(await loadBitmap(it.file)); setProgress(bitmaps.length / items.length / 2); }
      const w = Number(width) || bitmaps[0].naturalWidth || bitmaps[0].width;
      const h = Math.round(((bitmaps[0].naturalHeight || bitmaps[0].height) * w) / (bitmaps[0].naturalWidth || bitmaps[0].width));
      const canvases = bitmaps.map((b) => { const c = makeCanvas(w, h); const ctx = c.getContext("2d"); ctx.fillStyle = background; ctx.fillRect(0, 0, w, h); const k = Math.min(w / (b.naturalWidth || b.width), h / (b.naturalHeight || b.height)); const dw = (b.naturalWidth || b.width) * k, dh = (b.naturalHeight || b.height) * k; ctx.drawImage(b, (w - dw) / 2, (h - dh) / 2, dw, dh); return c; });
      setProgress(0.8);
      const blob = await writeGif(canvases, tool.id === "gif-from-images-slideshow" ? Math.max(delay, 100) : delay, { colours });
      setResult([{ blob, name: `${base()}.gif`, extra: `${canvases.length} frames, ${w} × ${h}` }]);
      return;
    }
    /* ---- making a GIF out of words ---- */
    if (tool.id === "gif-text") {
      const words = text.split("\n").filter(Boolean);
      if (!words.length) throw new Error("Type something first.");
      const w = Number(width) || 480, h = Math.round(w / 3);
      const canvases = words.map((line) => {
        const c = makeCanvas(w, h), ctx = c.getContext("2d");
        ctx.fillStyle = background; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = colour; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        let size = Math.round(h * 0.5);
        do { ctx.font = `bold ${size}px system-ui, sans-serif`; size -= 2; } while (ctx.measureText(line).width > w * 0.9 && size > 10);
        ctx.fillText(line, w / 2, h / 2);
        return c;
      });
      setResult([{ blob: await writeGif(canvases, Math.max(delay, 40), { colours }), name: "text.gif", extra: `${canvases.length} frames` }]);
      return;
    }
    /* ---- everything that works on an existing GIF ---- */
    if (!frames) throw new Error("Open a GIF first.");
    let list = frames.map((f) => f.canvas);
    let each = delay;
    if (tool.id === "gif-reverse") list = mode === "backwards" ? [...list].reverse() : [...list, ...[...list].reverse().slice(1, -1)];
    if (tool.id === "gif-speed") each = Math.max(2, Math.round((delay * 100) / Math.max(10, speed)));
    if (tool.id === "gif-resize" || tool.id === "gif-optimise") {
      const w = Number(width) || list[0].width;
      if (w !== list[0].width) list = list.map((c) => sized(c, w, Math.round((c.height * w) / c.width)));
    }
    if (tool.id === "gif-optimise") list = list.filter((_, i) => i % (list.length > 30 ? 2 : 1) === 0);
    if (tool.id === "gif-crop") {
      const w = Number(width) || list[0].width;
      list = list.map((c) => { const out = makeCanvas(Math.min(w, c.width), c.height); out.getContext("2d").drawImage(c, 0, 0); return out; });
    }
    if (/gif-to-(png|jpg|webp)/.test(tool.id)) {
      const type = tool.id.endsWith("png") ? "image/png" : tool.id.endsWith("jpg") ? "image/jpeg" : "image/webp";
      const ext = tool.id.split("-").pop();
      if (mode === "all" && list.length > 1) {
        const files = [];
        for (let i = 0; i < list.length; i++) {
          let c = list[i];
          if (type === "image/jpeg") { const flat = makeCanvas(c.width, c.height); const ctx = flat.getContext("2d"); ctx.fillStyle = background; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(c, 0, 0); c = flat; }
          const blob = await toBlob(c, type, 0.92);
          files.push({ name: `frame-${String(i + 1).padStart(3, "0")}.${ext}`, data: new Uint8Array(await blob.arrayBuffer()) });
          setProgress((i + 1) / list.length);
        }
        setResult([{ blob: new Blob([makeZip(files)], { type: "application/zip" }), name: `${base()}-frames.zip`, extra: `${files.length} pictures` }]);
        return;
      }
      let c = list[0];
      if (type === "image/jpeg") { const flat = makeCanvas(c.width, c.height); const ctx = flat.getContext("2d"); ctx.fillStyle = background; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(c, 0, 0); c = flat; }
      setResult([{ blob: await toBlob(c, type, 0.92), name: `${base()}.${ext}`, extra: `${c.width} × ${c.height}` }]);
      return;
    }
    if (tool.id === "gif-splitter") {
      const files = [];
      for (let i = 0; i < list.length; i++) {
        const blob = await toBlob(list[i], "image/png");
        files.push({ name: `frame-${String(i + 1).padStart(3, "0")}.png`, data: new Uint8Array(await blob.arrayBuffer()) });
        setProgress((i + 1) / list.length);
      }
      setResult([{ blob: new Blob([makeZip(files)], { type: "application/zip" }), name: `${base()}-frames.zip`, extra: `${files.length} frames` }]);
      return;
    }
    const blob = await writeGif(list, each, { colours });
    setResult([{ blob, name: `${base()}-${tool.id.replace("gif-", "")}.gif`, extra: `${list.length} frames, ${list[0].width} × ${list[0].height}` }]);
  });

  const needsGif = tool.reads;
  return (
    <div className="grid gap-5">
      {needsGif ? (
        <Dropzone multiple={false} accept="image/gif,.gif" onFiles={openGif} title="Drop a GIF" hint="It is taken apart here in your browser." icon="image" />
      ) : (
        tool.id === "gif-text" ? (
          <Panel title="Your words">
            <Field label="One line for each frame"><textarea className="input min-h-[120px] w-full" value={text} onChange={(e) => setText(e.target.value)} /></Field>
            <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
              <label className="flex items-center gap-2">Text <input type="color" value={colour} onChange={(e) => setColour(e.target.value)} className="h-9 w-14 cursor-pointer rounded" /></label>
              <label className="flex items-center gap-2">Background <input type="color" value={background} onChange={(e) => setBackground(e.target.value)} className="h-9 w-14 cursor-pointer rounded" /></label>
            </div>
          </Panel>
        ) : (
          <>
            {items.length > 0 && <FileList items={items} onMove={(i, d) => setItems((l) => moveItem(l, i, d))} onRemove={(i) => setItems((l) => l.filter((_, k) => k !== i))} />}
            <Dropzone compact={items.length > 0} accept="image/*" onFiles={(fs) => setItems((p2) => [...p2, ...fs.map((f) => ({ id: uid(), file: f }))])} title={items.length ? "Add more pictures" : "Drop the pictures, in order"} hint="They are turned into one animation here in your browser." icon="image" />
          </>
        )
      )}
      <ErrorNote>{error}</ErrorNote>

      {info && (
        <Panel title={file.name} out>
          <Facts rows={[["Frames", String(info.count)], ["Size", `${info.w} × ${info.h} pixels`], ["Plays for", `${trim(info.total / 100, 2)} seconds`], ["Speed", `${trim(info.count / (info.total / 100), 1)} frames a second`], ["Loops", info.loops === Infinity ? "forever" : String(info.loops)], ["File size", formatBytes(file.size)]]} />
        </Panel>
      )}

      {(frames || items.length > 0 || tool.id === "gif-text") && !/info/.test(tool.id) && (
        <Panel title="Settings">
          <div className="grid gap-4">
            {!/gif-to-|splitter/.test(tool.id) && <Field label="Time on each frame"><Slider value={delay} onChange={setDelay} min={2} max={200} format={(v) => `${(v / 100).toFixed(2)} s`} /></Field>}
            {tool.id === "gif-speed" && <Field label="Speed"><Slider value={speed} onChange={setSpeed} min={25} max={400} format={(v) => `${v}%`} /></Field>}
            {/resize|crop|maker|slideshow|text/.test(tool.id) && <div className="max-w-xs"><Num label="Width in pixels" value={width} onChange={setWidth} /></div>}
            {!/gif-to-|splitter|info/.test(tool.id) && <Field label="Colours"><Slider value={colours} onChange={setColours} min={8} max={256} format={(v) => `${v}`} /></Field>}
            {tool.id === "gif-reverse" && <Segmented label="How" value={mode} onChange={setMode} options={[{ value: "backwards", label: "Play backwards" }, { value: "boomerang", label: "Forwards then back" }]} />}
            {/gif-to-/.test(tool.id) && <Segmented label="Which frames" value={mode} onChange={setMode} options={[{ value: "backwards", label: "The first frame" }, { value: "all", label: "Every frame, in a ZIP" }]} />}
            {tool.id === "gif-loop" && <Field label="Loops"><select className="input max-w-xs" value={loops} onChange={(e) => setLoops(e.target.value)}><option value="forever">Forever</option><option value="1">Once</option><option value="3">Three times</option><option value="10">Ten times</option></select></Field>}
            {tool.id === "gif-to-jpg" && <label className="flex items-center gap-2 text-sm">Background <input type="color" value={background} onChange={(e) => setBackground(e.target.value)} className="h-9 w-14 cursor-pointer rounded" /></label>}
          </div>
        </Panel>
      )}

      {((needsGif && frames) || (!needsGif && (items.length > 0 || tool.id === "gif-text"))) && !/info/.test(tool.id) && (
        <ActionBar onClick={go} busy={busy} progress={progress}>{/splitter|gif-to-/.test(tool.id) ? "Save the pictures" : "Make the GIF"}</ActionBar>
      )}
      {result && <ResultCard files={result} onReset={() => { setResult(null); setFile(null); setFrames(null); setInfo(null); setItems([]); }} />}

      {tool.id === "gif-loop" && <p className="text-muted text-sm">A GIF made here loops forever, which is what nearly everyone wants. Setting a count writes the same animation with that many plays.</p>}
      <p className="text-muted text-xs leading-relaxed">
        GIFs hold up to 256 colours, so photographs lose some shading; fewer colours make a much smaller file.
        {needsGif ? " Taking a GIF apart uses the browser's own decoder, which Chrome, Edge and Safari have and Firefox does not yet." : ""} Everything happens on your own computer.
      </p>
    </div>
  );
}
