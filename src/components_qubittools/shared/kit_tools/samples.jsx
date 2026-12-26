"use client";

// Sample and test files. Each one is written here, in the page, from the options the visitor sets: nothing is fetched
// and nothing is kept, so every download is built again from scratch.
import { useMemo, useState } from "react";
import { EDGE_MAKERS, MIME, SAMPLE_EDGE, SAMPLE_FORMATS, TEXT_MAKERS, archiveFiles, epubFiles, makeBmp, makeIco, makePdf, makeTone, odtFiles, sampleRows } from "@/lib/qubit-kits/samples.js";
import { toWav } from "@/lib/qubit-kits/media.js";
import { encodeMp3 } from "@/lib/qubit/mp3.js";
import { gifFile, gifMapper, gifPalette } from "@/lib/qubit/gif.js";
import { makeZip } from "@/lib/qubit/zip.js";
import { gzip, makeTar } from "@/lib/qubit/files.js";
import { writeBook } from "@/lib/qubit/xlsx-write.js";
import { exampleDocx } from "@/lib/qubit/word-templates.js";
import { exampleDeck } from "@/lib/qubit/pptx-templates.js";
import { formatBytes } from "@/lib/qubit/image-math.js";
import { ActionBar, CopyButton, ErrorNote, Field, Panel, ResultCard, Segmented, Slider, Toggle, useJob } from "../../kit.jsx";
import { loadScript, makeCanvas, toBlob } from "../../utils.js";
import { Facts } from "./facts.jsx";

const formatOf = (ext) => SAMPLE_FORMATS.find((f) => f.ext === ext);
const blobOf = (data, ext) => new Blob([data], { type: MIME[ext] || "application/octet-stream" });
const textBlob = (text, ext) => new Blob([text], { type: `${MIME[ext] || "text/plain"};charset=utf-8` });
const bytes = (s) => new TextEncoder().encode(s);
const asEntries = (files) => files.map((f) => ({ name: f.name, data: typeof f.data === "string" ? bytes(f.data) : f.data }));

/* ---------- the pictures, which need a canvas ---------- */
const COLOURS = ["#ef4444", "#f59e0b", "#eab308", "#22c55e", "#06b6d4", "#3b82f6", "#8b5cf6", "#ec4899"];
/** A test pattern: colour bars, a grey ramp, a grid and the size written across the middle. */
function patternCanvas(w, h, frame = 0) {
  const canvas = makeCanvas(w, h), c = canvas.getContext("2d");
  const barH = Math.max(1, Math.round(h * 0.45));
  COLOURS.forEach((colour, i) => { c.fillStyle = colour; c.fillRect(Math.round((i * w) / COLOURS.length), 0, Math.ceil(w / COLOURS.length), barH); });
  const ramp = c.createLinearGradient(0, 0, w, 0);
  ramp.addColorStop(0, "#000"); ramp.addColorStop(1, "#fff");
  c.fillStyle = ramp; c.fillRect(0, barH, w, Math.round(h * 0.15));
  c.fillStyle = "#0b1220"; c.fillRect(0, barH + Math.round(h * 0.15), w, h);
  c.strokeStyle = "rgba(255,255,255,0.22)"; c.lineWidth = 1;
  const step = Math.max(8, Math.round(Math.min(w, h) / 16));
  for (let x = step; x < w; x += step) { c.beginPath(); c.moveTo(x + 0.5, barH); c.lineTo(x + 0.5, h); c.stroke(); }
  for (let y = barH + step; y < h; y += step) { c.beginPath(); c.moveTo(0, y + 0.5); c.lineTo(w, y + 0.5); c.stroke(); }
  const size = Math.max(10, Math.round(Math.min(w, h) / 10));
  c.fillStyle = "#fff"; c.textAlign = "center"; c.textBaseline = "middle";
  c.font = `700 ${size}px system-ui, sans-serif`;
  c.fillText(`${w} × ${h}`, w / 2, h * 0.78);
  c.font = `${Math.round(size * 0.55)}px system-ui, sans-serif`;
  c.fillText("QubitTools sample", w / 2, h * 0.9);
  if (frame) { c.fillStyle = COLOURS[frame % COLOURS.length]; c.fillRect(Math.round(((frame * 37) % (w - step)) ), barH + Math.round(h * 0.18), step, step); }
  return canvas;
}
/** A soft gradient, which is what a photograph-like JPG wants. */
function photoCanvas(w, h) {
  const canvas = makeCanvas(w, h), c = canvas.getContext("2d");
  const sky = c.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, "#0b4f8a"); sky.addColorStop(0.55, "#f0a05a"); sky.addColorStop(1, "#2a1a2e");
  c.fillStyle = sky; c.fillRect(0, 0, w, h);
  const sun = c.createRadialGradient(w * 0.7, h * 0.46, 0, w * 0.7, h * 0.46, Math.min(w, h) * 0.35);
  sun.addColorStop(0, "rgba(255,246,214,0.95)"); sun.addColorStop(1, "rgba(255,246,214,0)");
  c.fillStyle = sun; c.fillRect(0, 0, w, h);
  c.fillStyle = "rgba(20,12,30,0.85)";
  c.beginPath(); c.moveTo(0, h);
  for (let x = 0; x <= w; x += Math.max(4, w / 60)) c.lineTo(x, h * (0.72 + 0.1 * Math.sin(x / (w / 7)) + 0.05 * Math.sin(x / (w / 23))));
  c.lineTo(w, h); c.closePath(); c.fill();
  c.fillStyle = "rgba(255,255,255,0.85)"; c.textAlign = "left"; c.textBaseline = "top";
  c.font = `600 ${Math.max(10, Math.round(h / 24))}px system-ui, sans-serif`;
  c.fillText(`Sample photo ${w} × ${h}`, Math.round(w * 0.04), Math.round(h * 0.04));
  return canvas;
}
const pictureCanvas = (ext, w, h, frame) => (ext === "jpg" ? photoCanvas(w, h) : patternCanvas(w, h, frame));

/* ---------- the formats that need a library or a browser feature ---------- */
async function makeGif(w, h, frames, delay = 12) {
  const list = Array.from({ length: frames }, (_, i) => patternCanvas(w, h, i + 1));
  const datas = list.map((c) => c.getContext("2d").getImageData(0, 0, w, h).data);
  const palette = gifPalette(datas, 128);
  const map = gifMapper(palette);
  return new Blob(gifFile(w, h, palette, datas.map((d) => map(d)), delay), { type: "image/gif" });
}
async function makePsd(w, h) {
  await loadScript("/vendor/qubit/ag-psd.js");
  if (!window.agPsd) throw new Error("The Photoshop writer could not be loaded. Check your connection and try again.");
  const layer = (draw) => { const canvas = makeCanvas(w, h); draw(canvas.getContext("2d")); return canvas; };
  const background = layer((c) => { c.fillStyle = "#101828"; c.fillRect(0, 0, w, h); });
  const shapes = layer((c) => { c.fillStyle = "#2563eb"; c.fillRect(Math.round(w * 0.08), Math.round(h * 0.12), Math.round(w * 0.38), Math.round(h * 0.5)); c.fillStyle = "#db2777"; c.beginPath(); c.arc(w * 0.68, h * 0.42, Math.min(w, h) * 0.2, 0, Math.PI * 2); c.fill(); });
  const words = layer((c) => { c.fillStyle = "#ffffff"; c.textAlign = "center"; c.font = `700 ${Math.max(12, Math.round(h / 12))}px system-ui, sans-serif`; c.fillText("Sample PSD", w / 2, Math.round(h * 0.85)); });
  const flat = layer((c) => { c.drawImage(background, 0, 0); c.drawImage(shapes, 0, 0); c.drawImage(words, 0, 0); });
  const data = window.agPsd.writePsd({
    width: w, height: h, canvas: flat,
    children: [{ name: "Background", canvas: background }, { name: "Shapes", canvas: shapes }, { name: "Words", canvas: words }],
  });
  return new Blob([data], { type: MIME.psd });
}
async function makeOds(rows) {
  if (!window.XLSX) await loadScript("/vendor/qubit/xlsx.full.min.js");
  const XLSX = window.XLSX;
  if (!XLSX) throw new Error("The spreadsheet writer could not be loaded. Check your connection and try again.");
  const sheet = XLSX.utils.aoa_to_sheet(rows);
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, sheet, "Orders");
  return new Blob([XLSX.write(book, { bookType: "ods", type: "array" })], { type: MIME.ods });
}
function sevenZip(files) {
  return new Promise((resolve, reject) => {
    const worker = new Worker("/vendor/qubit/7z-worker.js");
    const end = (fn, value) => { worker.terminate(); fn(value); };
    worker.onmessage = (e) => (e.data.ok ? end(resolve, e.data.out) : end(reject, new Error(e.data.error)));
    worker.onerror = () => end(reject, new Error("7-Zip could not be loaded. Check your connection and try again."));
    worker.postMessage({ op: "create", files, format: "7z" });
  });
}
/** A few seconds of moving colour, recorded off a canvas by the browser itself. */
function recordWebm(w, h, seconds, onProgress) {
  return new Promise((resolve, reject) => {
    if (typeof MediaRecorder !== "function") { reject(new Error("This browser cannot record video. Chrome, Edge and Firefox can.")); return; }
    const type = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"].find((t) => MediaRecorder.isTypeSupported(t));
    if (!type) { reject(new Error("This browser cannot write a WebM file. Try Chrome, Edge or Firefox.")); return; }
    const canvas = makeCanvas(w, h), c = canvas.getContext("2d");
    const stream = canvas.captureStream(25), parts = [];
    const recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 2_000_000 });
    recorder.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
    recorder.onerror = () => reject(new Error("The recording stopped before it finished."));
    recorder.onstop = () => resolve(new Blob(parts, { type: "video/webm" }));
    const started = performance.now();
    const draw = () => {
      const done = (performance.now() - started) / (seconds * 1000);
      if (done >= 1) { recorder.stop(); stream.getTracks().forEach((t) => t.stop()); return; }
      onProgress?.(done);
      const angle = done * Math.PI * 4;
      c.fillStyle = "#0b1220"; c.fillRect(0, 0, w, h);
      for (let i = 0; i < COLOURS.length; i++) {
        const t = angle + (i * Math.PI) / 4;
        c.fillStyle = COLOURS[i];
        c.beginPath();
        c.arc(w / 2 + Math.cos(t) * w * 0.3, h / 2 + Math.sin(t) * h * 0.3, Math.min(w, h) * 0.08, 0, Math.PI * 2);
        c.fill();
      }
      c.fillStyle = "#fff"; c.textAlign = "center"; c.textBaseline = "middle";
      c.font = `700 ${Math.max(12, Math.round(h / 12))}px system-ui, sans-serif`;
      c.fillText(`${w} × ${h} sample video`, w / 2, h / 2);
      requestAnimationFrame(draw);
    };
    recorder.start();
    requestAnimationFrame(draw);
  });
}

/* ---------- one file, from the options on the page ---------- */
const SHEET_ROWS = (n) => { const list = sampleRows(n); return [Object.keys(list[0]), ...list.map((o) => Object.values(o))]; };

/** Builds one sample file. Gives back { name, blob }. */
export async function buildSample(ext, o = {}, onProgress) {
  const f = formatOf(ext);
  if (!f) throw new Error("That format is not one of the samples.");
  const opt = { rows: 25, pages: 3, width: 1280, height: 720, seconds: 5, sound: "tone", quality: 0.82, frames: 12, chapters: 3, kbps: 192, rate: 44100, ...o };
  const name = (suffix = ext) => `sample.${suffix}`;
  switch (f.how) {
    case "pdf": return { name: name(), blob: blobOf(makePdf({ pages: opt.pages }), "pdf") };
    case "docx": return { name: name(), blob: blobOf(await exampleDocx(), "docx") };
    case "xlsx": return { name: name(), blob: blobOf(writeBook([{ name: "Orders", widths: [12, 12, 20, 14, 16, 10, 10, 12, 8], rows: SHEET_ROWS(opt.rows) }]), "xlsx") };
    case "ods": return { name: name(), blob: await makeOds(SHEET_ROWS(opt.rows)) };
    case "pptx": return { name: name(), blob: blobOf(await exampleDeck(), "pptx") };
    case "odt": return { name: name(), blob: blobOf(makeZip(asEntries(odtFiles())), "odt") };
    case "epub": return { name: name(), blob: blobOf(makeZip(asEntries(epubFiles(opt.chapters))), "epub") };
    case "bmp": return { name: name(), blob: blobOf(makeBmp(opt.width, opt.height), "bmp") };
    case "ico": return { name: name(), blob: blobOf(makeIco([16, 32, 48]), "ico") };
    case "canvas": return { name: name(), blob: await toBlob(pictureCanvas(ext, opt.width, opt.height), MIME[ext], ext === "png" ? undefined : opt.quality) };
    case "gif": return { name: name(), blob: await makeGif(Math.min(600, opt.width), Math.min(600, opt.height), opt.frames) };
    case "psd": return { name: name(), blob: await makePsd(opt.width, opt.height) };
    case "wav": return { name: name(), blob: blobOf(toWav([makeTone(opt.seconds, opt.rate, opt.sound)], opt.rate), "wav") };
    case "mp3": return { name: name(), blob: await encodeMp3([makeTone(opt.seconds, opt.rate, opt.sound)], opt.rate, opt.kbps, onProgress) };
    case "video": return { name: name(), blob: await recordWebm(opt.width, opt.height, opt.seconds, onProgress) };
    case "zip": return { name: name(), blob: blobOf(makeZip(asEntries(archiveFiles())), "zip") };
    case "tar": return { name: name(), blob: blobOf(makeTar(asEntries(archiveFiles())), "tar") };
    case "gz": return { name: "sample.txt.gz", blob: blobOf(await gzip(bytes(TEXT_MAKERS.txt({ rows: opt.rows }))), "gz") };
    case "sevenzip": return { name: name("7z"), blob: blobOf(await sevenZip(asEntries(archiveFiles())), "7z") };
    default: {
      const maker = TEXT_MAKERS[f.how];
      if (!maker) throw new Error("That format has no maker yet.");
      return { name: name(), text: maker(opt), blob: textBlob(maker(opt), ext) };
    }
  }
}

/* ---------- the screens ---------- */
const SIZES = [["320×240", 320, 240], ["640×480", 640, 480], ["1280×720", 1280, 720], ["1920×1080", 1920, 1080], ["3840×2160", 3840, 2160]];
const SOUNDS = [{ value: "tone", label: "A steady tone" }, { value: "sweep", label: "A rising sweep" }, { value: "noise", label: "Quiet noise" }];
// Which options each kind of maker takes.
const CONTROLS = {
  pdf: ["pages"], docx: [], xlsx: ["rows"], ods: ["rows"], pptx: [], odt: [], epub: ["chapters"],
  canvas: ["size", "quality"], bmp: ["size"], ico: [], svg: ["size"], gif: ["size", "frames"], psd: ["size"],
  wav: ["seconds", "sound"], mp3: ["seconds", "sound", "kbps"], video: ["size", "seconds"],
  zip: [], tar: [], gz: ["rows"], sevenzip: [],
};
const ROW_LABEL = { ply: "Points", gpx: "Track points", log: "Lines", xlsx: "Rows", ods: "Rows", gz: "Paragraphs", txt: "Paragraphs", md: "Paragraphs", html: "Paragraphs", rtf: "Paragraphs" };
const controlsFor = (f) => (CONTROLS[f.how] ?? ["rows"]).filter((c) => !(c === "quality" && f.ext === "png"));
const setBoth = (set, w, h) => { set("width")(w); set("height")(h); };
const DEFAULTS = { rows: 25, pages: 3, width: 1280, height: 720, seconds: 5, sound: "tone", quality: 0.82, frames: 12, chapters: 3, kbps: 192, rate: 44100 };

/** The option boxes a format needs, and nothing else. */
function Options({ f, opt, set }) {
  const list = controlsFor(f);
  if (!list.length) return null;
  const rowLabel = ROW_LABEL[f.how] || "Rows";
  return (
    <Panel title="Options">
      <div className="grid gap-4">
        {list.includes("rows") && <Field label={rowLabel} hint="More rows make a larger file."><Slider value={opt.rows} onChange={set("rows")} min={1} max={f.how === "xlsx" || f.how === "ods" ? 2000 : 500} /></Field>}
        {list.includes("pages") && <Field label="Pages"><Slider value={opt.pages} onChange={set("pages")} min={1} max={50} /></Field>}
        {list.includes("chapters") && <Field label="Chapters"><Slider value={opt.chapters} onChange={set("chapters")} min={1} max={20} /></Field>}
        {list.includes("size") && (
          <Field label="Size in pixels" hint={f.how === "gif" ? "A GIF is kept to 600 pixels, which keeps it quick to build." : undefined}>
            <Segmented label="Size in pixels" value={`${opt.width}×${opt.height}`} options={SIZES.map(([label]) => ({ value: label, label }))} onChange={(v) => { const [, w, h] = SIZES.find(([label]) => label === v); setBoth(set, w, h); }} />
          </Field>
        )}
        {list.includes("quality") && <Field label="Quality"><Slider value={opt.quality} onChange={set("quality")} min={0.3} max={1} step={0.01} format={(v) => `${Math.round(v * 100)}%`} /></Field>}
        {list.includes("frames") && <Field label="Frames"><Slider value={opt.frames} onChange={set("frames")} min={2} max={30} /></Field>}
        {list.includes("seconds") && <Field label="Length"><Slider value={opt.seconds} onChange={set("seconds")} min={1} max={f.how === "video" ? 20 : 60} format={(v) => `${v}s`} /></Field>}
        {list.includes("sound") && <Field label="What it sounds like"><Segmented label="What it sounds like" value={opt.sound} options={SOUNDS} onChange={set("sound")} /></Field>}
        {list.includes("kbps") && <Field label="Bitrate"><Segmented label="Bitrate" value={opt.kbps} options={[128, 192, 320].map((v) => ({ value: v, label: `${v} kbps` }))} onChange={set("kbps")} /></Field>}
      </div>
    </Panel>
  );
}

/** One sample file of one format. */
export function SampleFile({ p }) {
  const f = formatOf(p.ext);
  const { busy, error, progress, run } = useJob();
  const [opt, setOpt] = useState(DEFAULTS);
  const [out, setOut] = useState(null);
  const set = (k) => (v) => { setOpt((o) => ({ ...o, [k]: v })); setOut(null); };
  const EXT = f ? f.ext.toUpperCase() : "";
  const preview = out?.text ? out.text.slice(0, 1200) : "";
  const build = () => run(async (onProgress) => {
    const made = await buildSample(f.ext, opt, onProgress);
    setOut(made);
  });
  if (!f) return <ErrorNote>That format is not one of the samples.</ErrorNote>;
  return (
    <div className="grid gap-5">
      <Panel title={`What is in the ${EXT} file`}>
        <Facts rows={[["Format", f.name], ["Extension", `.${f.ext}`], ["Kind", f.group], ["Media type", MIME[f.ext] || "—"], ["What it holds", f.holds]]} />
      </Panel>
      <Options f={f} opt={opt} set={set} />
      <ErrorNote>{error}</ErrorNote>
      <ActionBar onClick={build} busy={busy} progress={progress}>{`Build the ${EXT} file`}</ActionBar>
      {out && <ResultCard files={[{ name: out.name, blob: out.blob }]} note={`${f.name}, built from the options above.`} onReset={() => setOut(null)} />}
      {preview && (
        <Panel title="What it says inside">
          <pre className="max-h-80 overflow-auto rounded-xl bg-[var(--surface-2)] p-3 font-mono text-xs leading-relaxed whitespace-pre-wrap">{preview}{out.text.length > preview.length ? "\n…" : ""}</pre>
          <div className="mt-2"><CopyButton text={out.text} label="Copy the text" /></div>
        </Panel>
      )}
    </div>
  );
}

/* ---------- a pack of files, zipped together ---------- */
const PACK_GROUPS = { documents: ["Documents", "Spreadsheets", "Slides"], pictures: ["Images"], sound: ["Audio", "Video"], data: ["Data", "Code"], archives: ["Archives"], models: ["Maps", "CAD and 3D"], other: ["Other"] };
const packFormats = (pack) => (pack === "all" ? SAMPLE_FORMATS : SAMPLE_FORMATS.filter((f) => (PACK_GROUPS[pack] || []).includes(f.group)));

/** Several formats at once, each built in turn and put in a ZIP. */
export function SamplePack({ p }) {
  const list = useMemo(() => packFormats(p.pack), [p.pack]);
  const { busy, error, progress, run } = useJob();
  const [picked, setPicked] = useState(() => new Set(list.map((f) => f.ext)));
  const [out, setOut] = useState(null);
  const [skipped, setSkipped] = useState([]);
  const toggle = (ext) => { setPicked((old) => { const next = new Set(old); if (next.has(ext)) next.delete(ext); else next.add(ext); return next; }); setOut(null); };
  const chosen = list.filter((f) => picked.has(f.ext));
  const build = () => run(async (onProgress) => {
    const files = [], missed = [];
    for (let i = 0; i < chosen.length; i++) {
      onProgress(i / chosen.length);
      try {
        const made = await buildSample(chosen[i].ext, DEFAULTS);
        files.push({ name: made.name, data: new Uint8Array(await made.blob.arrayBuffer()) });
      } catch (e) { missed.push(`${chosen[i].ext.toUpperCase()} (${(e && e.message) || "could not be built"})`); }
    }
    if (!files.length) throw new Error("None of these formats could be built in this browser.");
    setSkipped(missed);
    setOut({ name: p.pack === "all" ? "sample-files.zip" : `sample-${p.pack}.zip`, blob: new Blob([makeZip(files)], { type: MIME.zip }) });
  });
  return (
    <div className="grid gap-5">
      <Panel title="What goes in the ZIP">
        <div className="grid gap-2 sm:grid-cols-2">
          {list.map((f) => <Toggle key={f.ext} checked={picked.has(f.ext)} onChange={() => toggle(f.ext)}>{`${f.ext.toUpperCase()} — ${f.name}`}</Toggle>)}
        </div>
        <p className="text-muted mt-3 text-sm">{chosen.length} of {list.length} formats chosen.</p>
      </Panel>
      <ErrorNote>{error}</ErrorNote>
      <ActionBar onClick={build} busy={busy} progress={progress} disabled={!chosen.length}>Build the ZIP</ActionBar>
      {out && <ResultCard files={[out]} note={`${chosen.length - skipped.length} files inside.${skipped.length ? ` Left out: ${skipped.join(", ")}.` : ""}`} onReset={() => setOut(null)} />}
    </div>
  );
}

/* ---------- the awkward ones ---------- */
/** A file made to be difficult: empty, enormous, oddly named or badly encoded. */
export function SampleEdge({ p }) {
  const edge = SAMPLE_EDGE.find((e) => e.id === p.edge);
  const { busy, error, run } = useJob();
  const [out, setOut] = useState(null);
  const build = () => run(async () => {
    const made = EDGE_MAKERS[edge.how]();
    setOut({ name: made.name, blob: new Blob([made.data], { type: "text/plain;charset=utf-8" }), text: made.data.length < 4000 ? made.data : "" });
  });
  if (!edge) return <ErrorNote>That test file is not one of the samples.</ErrorNote>;
  return (
    <div className="grid gap-5">
      <Panel title="What makes this file awkward">
        <p className="text-sm leading-relaxed">{edge.holds}.</p>
      </Panel>
      <ErrorNote>{error}</ErrorNote>
      <ActionBar onClick={build} busy={busy}>Build the file</ActionBar>
      {out && <ResultCard files={[{ name: out.name, blob: out.blob }]} note={`Saved as “${out.name}”.`} onReset={() => setOut(null)} />}
      {out?.text && (
        <Panel title="What it says inside">
          <pre className="max-h-80 overflow-auto rounded-xl bg-[var(--surface-2)] p-3 font-mono text-xs leading-relaxed whitespace-pre-wrap">{out.text.replace(/\u0000/g, "␀")}</pre>
        </Panel>
      )}
    </div>
  );
}
