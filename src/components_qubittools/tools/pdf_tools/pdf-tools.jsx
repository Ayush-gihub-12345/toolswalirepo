"use client";

import { useEffect, useState } from "react";
import Icon from "@/components/Icon";
import { parseRanges, pagesLabel, formatRanges, toggleIndex } from "@/lib/qubit/ranges.js";
import { makeZip } from "@/lib/qubit/zip.js";
import { baseName, formatBytes } from "@/lib/qubit/image-math.js";
import FileGrid, { PagePanel } from "./file-grid.jsx";
import {
  ActionBar, Dropzone, ErrorNote, Field, FileList, Panel, ResultCard, Segmented, Slider, Toggle, moveItem, useJob,
} from "../../kit.jsx";
import {
  asBlob, isImage, isPdf, loadBitmap, loadPdfJs, loadPdfLib, makeCanvas, openPdf, readBytes, saveBlob, sizeOf, toBlob, uid,
} from "../../utils.js";

const PDF = "application/pdf";

/**
 * The first page of a PDF, drawn small, so a list of files shows what is in them and not just their names. The page is
 * drawn on white, because a PDF page has no background of its own and would otherwise come out see-through.
 */
export async function firstPage(file, width = 280) {
  const js = await loadPdfJs();
  const bytes = await readBytes(file);
  const pdf = await js.getDocument({ data: bytes.slice() }).promise;
  try {
    const page = await pdf.getPage(1);
    const view = page.getViewport({ scale: width / page.getViewport({ scale: 1 }).width });
    const canvas = makeCanvas(Math.max(1, Math.round(view.width)), Math.max(1, Math.round(view.height)));
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport: view }).promise;
    return canvas.toDataURL("image/png");
  } finally {
    pdf.destroy?.();
  }
}

/**
 * Every page of a PDF, drawn small, for looking through a file before it is merged. The pages are handed over one at a
 * time through `onPage`, so the first appears straight away instead of after the last.
 */
export async function eachPage(file, onPage, width = 640) {
  const js = await loadPdfJs();
  const bytes = await readBytes(file);
  const pdf = await js.getDocument({ data: bytes.slice() }).promise;
  try {
    for (let n = 1; n <= pdf.numPages; n += 1) {
      const page = await pdf.getPage(n);
      const view = page.getViewport({ scale: width / page.getViewport({ scale: 1 }).width });
      const canvas = makeCanvas(Math.max(1, Math.round(view.width)), Math.max(1, Math.round(view.height)));
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport: view }).promise;
      if (onPage(canvas.toDataURL("image/png"), n, pdf.numPages) === false) return; // the panel was closed
    }
  } finally {
    pdf.destroy?.();
  }
}

/** Fills in each file's picture once the list is already on screen, so nothing waits for them. */
function withPages(list, setItems) {
  for (const it of list) {
    firstPage(it.file).then(
      (thumb) => setItems((l) => l.map((x) => (x.id === it.id ? { ...x, thumb } : x))),
      () => {}, // a file that cannot be drawn keeps its icon
    );
  }
}

// One PDF in, with its page count. Returns [pdf, pick, clear] and reports problems through the job.
function usePdf(job) {
  const [pdf, setPdf] = useState(null);
  const pick = (files) => job.run(async () => {
    const PDFLib = await loadPdfLib();
    const d = await openPdf(PDFLib, files[0]);
    setPdf({ id: uid(), file: files[0], pages: d.getPageCount(), extra: pagesLabel(d.getPageCount()) });
  });
  return [pdf, pick, () => setPdf(null)];
}

function PdfPicker({ onFiles, multiple = false, title }) {
  return <Dropzone accept="application/pdf,.pdf" multiple={multiple} filter={isPdf} onFiles={onFiles} title={title} icon="book" />;
}

const PagesInput = ({ value, onChange, pages, placeholder = "1-3, 5, 8-" }) => (
  <Field label="Pages" hint={`This PDF has ${pagesLabel(pages)}. Use commas and dashes, for example ${placeholder}`}>
    <input className="input" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} inputMode="text" />
  </Field>
);

// A grid of small page pictures. A page you press is marked (`selected` holds zero-based indexes) and pressing it again
// unmarks it. Pictures are drawn one by one in the browser, so a long PDF fills in a few seconds; at most MAX_THUMBS
// get a picture and the rest stay as numbered tiles you can still press.
const MAX_THUMBS = 200;
function PagePreview({ file, pages, selected, onToggle, mark = "Remove" }) {
  const [shots, setShots] = useState([]);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let dead = false;
    const urls = [];
    setShots([]);
    setFailed(false);
    (async () => {
      try {
        const doc = await openWithPdfJs(file);
        for (let i = 1; i <= Math.min(doc.numPages, MAX_THUMBS) && !dead; i++) {
          const page = await doc.getPage(i);
          const blob = await renderPage(page, Math.min(1, 170 / page.getViewport({ scale: 1 }).width), 0.7);
          if (dead) break;
          const url = URL.createObjectURL(blob);
          urls.push(url);
          setShots((all) => [...all, url]);
        }
      } catch { if (!dead) setFailed(true); }
    })();
    return () => { dead = true; urls.forEach((u) => URL.revokeObjectURL(u)); };
  }, [file]);
  const on = new Set(selected);
  return (
    <div>
      {failed && <p className="text-muted mb-3 text-sm">The preview could not be drawn for this file. You can still type the pages above.</p>}
      <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6" aria-label="Pages">
        {Array.from({ length: pages }, (_, i) => (
          <li key={i}>
            <button type="button" onClick={() => onToggle(i)} aria-pressed={on.has(i)} aria-label={`${on.has(i) ? "Keep" : mark} page ${i + 1}`}
              className={`group relative block w-full overflow-hidden rounded-xl border-2 bg-white text-start transition ${on.has(i) ? "border-red-500" : "border-[var(--line)] hover:border-[var(--line-strong)]"}`}>
              {shots[i] ? <img src={shots[i]} alt="" className={`aspect-[3/4] w-full object-contain ${on.has(i) ? "opacity-40" : ""}`} /> : <span aria-hidden className="grid aspect-[3/4] w-full place-items-center bg-[var(--surface-2)] text-sm text-[var(--muted)]">{i < MAX_THUMBS && !failed ? "…" : ""}</span>}
              {on.has(i) && <span aria-hidden className="absolute inset-0 grid place-items-center text-red-600"><Icon name="x" size={36} strokeWidth={2.6} /></span>}
              <span className={`absolute bottom-1 start-1 rounded-md px-1.5 text-xs font-bold ${on.has(i) ? "bg-red-600 text-white" : "bg-black/65 text-white"}`}>{i + 1}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ---------- Merge ----------
export function MergePdf() {
  const job = useJob();
  const [items, setItems] = useState([]);
  const [covers, setCovers] = useState(true);
  const [out, setOut] = useState(null);
  const [seeOut, setSeeOut] = useState(false); // looking through what came out
  const add = (files) => job.run(async () => {
    const PDFLib = await loadPdfLib();
    const next = [];
    for (const f of files) {
      try { const d = await openPdf(PDFLib, f); next.push({ id: uid(), file: f, extra: pagesLabel(d.getPageCount()) }); }
      catch (e) { job.setError(e.message); }
    }
    setItems((p) => [...p, ...next]);
    withPages(next, setItems);
  });
  const merge = () => job.run(async (progress) => {
    const PDFLib = await loadPdfLib();
    const doc = await PDFLib.PDFDocument.create();
    let n = 0;
    for (const it of items) {
      const src = await openPdf(PDFLib, it.file);
      (await doc.copyPages(src, src.getPageIndices())).forEach((p) => doc.addPage(p));
      progress(++n / items.length);
    }
    const bytes = await doc.save();
    setOut([{ blob: asBlob(bytes, PDF), name: "merged.pdf", extra: pagesLabel(doc.getPageCount()) }]);
  });
  // Going back keeps the files that were chosen, so a forgotten one can be added without picking them all again.
  if (out) {
    return (
      <>
        <ResultCard files={out} note={`${items.length} PDFs combined.`}
          onPreview={() => setSeeOut(true)}
          onBack={() => { setSeeOut(false); setOut(null); }} backLabel="Back to my PDFs"
          onReset={() => { setSeeOut(false); setOut(null); setItems([]); }} />
        {seeOut && <PagePanel file={out[0].blob} name={out[0].name} eachPage={eachPage} onClose={() => setSeeOut(false)} />}
      </>
    );
  }
  return (
    <div className="grid gap-5">
      {!items.length ? <PdfPicker multiple onFiles={add} title="Drop the PDFs to merge" /> : (
        <>
          <FileGrid items={items} setItems={setItems} covers={covers} setCovers={setCovers}
            onRemove={(i) => setItems((l) => l.filter((_, k) => k !== i))} onClear={() => setItems([])} eachPage={eachPage} onFiles={add} />
          <Dropzone compact accept="application/pdf,.pdf" filter={isPdf} onFiles={add} title="Add more PDFs" />
          <div className="qt-stick">
            <ActionBar onClick={merge} busy={job.busy} progress={job.progress} disabled={items.length < 2}>Merge {items.length} PDFs</ActionBar>
          </div>
        </>
      )}
      <ErrorNote>{job.error}</ErrorNote>
    </div>
  );
}

// ---------- Split ----------
export function SplitPdf() {
  const job = useJob();
  const [pdf, pick, clear] = usePdf(job);
  const [mode, setMode] = useState("pick");
  const [ranges, setRanges] = useState("");
  const [every, setEvery] = useState(1);
  const [out, setOut] = useState(null);
  const go = () => job.run(async (progress) => {
    const PDFLib = await loadPdfLib();
    const src = await openPdf(PDFLib, pdf.file);
    const total = src.getPageCount();
    const base = baseName(pdf.file.name);
    const slice = async (idx) => { const d = await PDFLib.PDFDocument.create(); (await d.copyPages(src, idx)).forEach((p) => d.addPage(p)); return d.save(); };
    if (mode === "pick") {
      const idx = parseRanges(ranges, total);
      setOut([{ blob: asBlob(await slice(idx), PDF), name: `${base}-pages.pdf`, extra: pagesLabel(idx.length) }]);
      return;
    }
    const step = mode === "each" ? 1 : Math.max(1, Math.floor(every));
    const files = [];
    for (let s = 0, k = 1; s < total; s += step, k++) {
      const idx = Array.from({ length: Math.min(step, total - s) }, (_, i) => s + i);
      files.push({ name: `${base}-${String(k).padStart(3, "0")}.pdf`, data: await slice(idx) });
      progress(Math.min(1, (s + step) / total));
    }
    setOut([{ blob: asBlob(makeZip(files), "application/zip"), name: `${base}-split.zip`, extra: `${files.length} PDFs inside` }]);
  });
  if (out) return <ResultCard files={out} onReset={() => { setOut(null); clear(); }} />;
  return (
    <div className="grid gap-5">
      {!pdf ? <PdfPicker onFiles={pick} title="Drop the PDF to split" /> : (
        <>
          <FileList items={[pdf]} onRemove={clear} />
          <Panel title="How to split">
            <div className="grid gap-4">
              <Segmented label="Split mode" value={mode} onChange={setMode} options={[{ value: "pick", label: "Pick pages" }, { value: "each", label: "Every page" }, { value: "every", label: "Every N pages" }]} />
              {mode === "pick" && <PagesInput value={ranges} onChange={setRanges} pages={pdf.pages} />}
              {mode === "each" && <p className="text-muted text-sm">Each page becomes its own PDF. You get them together in one ZIP.</p>}
              {mode === "every" && <Field label="Pages per file"><input type="number" min={1} max={pdf.pages} className="input max-w-[10rem]" value={every} onChange={(e) => setEvery(e.target.value)} /></Field>}
            </div>
          </Panel>
          <ActionBar onClick={go} busy={job.busy} progress={job.progress}>Split PDF</ActionBar>
        </>
      )}
      <ErrorNote>{job.error}</ErrorNote>
    </div>
  );
}

// ---------- Rotate ----------
export function RotatePdf() {
  const job = useJob();
  const [pdf, pick, clear] = usePdf(job);
  const [angle, setAngle] = useState(90);
  const [scope, setScope] = useState("all");
  const [ranges, setRanges] = useState("");
  const [out, setOut] = useState(null);
  const go = () => job.run(async () => {
    const PDFLib = await loadPdfLib();
    const doc = await openPdf(PDFLib, pdf.file);
    const idx = scope === "all" ? doc.getPageIndices() : parseRanges(ranges, doc.getPageCount());
    for (const i of idx) {
      const p = doc.getPage(i);
      p.setRotation(PDFLib.degrees((((p.getRotation().angle + angle) % 360) + 360) % 360));
    }
    setOut([{ blob: asBlob(await doc.save(), PDF), name: `${baseName(pdf.file.name)}-rotated.pdf`, extra: `${pagesLabel(idx.length)} rotated` }]);
  });
  if (out) return <ResultCard files={out} onReset={() => { setOut(null); clear(); }} />;
  return (
    <div className="grid gap-5">
      {!pdf ? <PdfPicker onFiles={pick} title="Drop the PDF to rotate" /> : (
        <>
          <FileList items={[pdf]} onRemove={clear} />
          <Panel title="Rotation">
            <div className="grid gap-4">
              <Segmented label="Angle" value={angle} onChange={setAngle} options={[{ value: 90, label: "90° right" }, { value: 180, label: "180°" }, { value: 270, label: "90° left" }]} />
              <Segmented label="Pages" value={scope} onChange={setScope} options={[{ value: "all", label: "All pages" }, { value: "some", label: "Some pages" }]} />
              {scope === "some" && <PagesInput value={ranges} onChange={setRanges} pages={pdf.pages} />}
            </div>
          </Panel>
          <ActionBar onClick={go} busy={job.busy}>Rotate PDF</ActionBar>
        </>
      )}
      <ErrorNote>{job.error}</ErrorNote>
    </div>
  );
}

// ---------- Remove pages ----------
export function RemovePages() {
  const job = useJob();
  const [pdf, pick, clear] = usePdf(job);
  const [ranges, setRanges] = useState("");
  const [out, setOut] = useState(null);
  // What the box says, as page indexes; a half-typed or wrong entry marks nothing on the preview.
  let marked = [];
  try { marked = pdf && ranges.trim() ? parseRanges(ranges, pdf.pages) : []; } catch { marked = []; }
  const go = () => job.run(async () => {
    const PDFLib = await loadPdfLib();
    const doc = await openPdf(PDFLib, pdf.file);
    const drop = parseRanges(ranges, doc.getPageCount());
    if (drop.length >= doc.getPageCount()) throw new Error("That would remove every page. Leave at least one.");
    [...drop].sort((a, b) => b - a).forEach((i) => doc.removePage(i));
    setOut([{ blob: asBlob(await doc.save(), PDF), name: `${baseName(pdf.file.name)}-edited.pdf`, extra: `${pagesLabel(doc.getPageCount())} left` }]);
  });
  if (out) return <ResultCard files={out} note="The pages you chose are gone." onReset={() => { setOut(null); clear(); }} />;
  return (
    <div className="grid gap-5">
      {!pdf ? <PdfPicker onFiles={pick} title="Drop the PDF to edit" /> : (
        <>
          <FileList items={[pdf]} onRemove={clear} />
          <Panel title="Pages to remove"><PagesInput value={ranges} onChange={setRanges} pages={pdf.pages} placeholder="2, 4-6" /></Panel>
          <Panel title={`Preview: press a page to remove it${marked.length ? ` (${marked.length} of ${pdf.pages} marked)` : ""}`}>
            <PagePreview file={pdf.file} pages={pdf.pages} selected={marked} onToggle={(i) => setRanges(formatRanges(toggleIndex(marked, i)))} />
          </Panel>
          <ActionBar onClick={go} busy={job.busy}>Remove pages</ActionBar>
        </>
      )}
      <ErrorNote>{job.error}</ErrorNote>
    </div>
  );
}

// ---------- Page numbers ----------
const POSITIONS = [
  { value: "bl", label: "Bottom left" }, { value: "bc", label: "Bottom centre" }, { value: "br", label: "Bottom right" },
  { value: "tl", label: "Top left" }, { value: "tc", label: "Top centre" }, { value: "tr", label: "Top right" },
];
export function NumberPages() {
  const job = useJob();
  const [pdf, pick, clear] = usePdf(job);
  const [pos, setPos] = useState("bc");
  const [fmt, setFmt] = useState("{n}");
  const [start, setStart] = useState(1);
  const [size, setSize] = useState(11);
  const [skipFirst, setSkipFirst] = useState(false);
  const [out, setOut] = useState(null);
  const go = () => job.run(async () => {
    const PDFLib = await loadPdfLib();
    const doc = await openPdf(PDFLib, pdf.file);
    const font = await doc.embedFont(PDFLib.StandardFonts.Helvetica);
    const total = doc.getPageCount();
    const first = Number.isFinite(Number(start)) ? Math.floor(Number(start)) : 1;
    doc.getPages().forEach((page, i) => {
      if (skipFirst && i === 0) return;
      const n = first + i - (skipFirst ? 1 : 0);
      const label = fmt.replace("{n}", n).replace("{total}", total - (skipFirst ? 1 : 0) + first - 1);
      const { width, height } = page.getSize();
      const w = font.widthOfTextAtSize(label, size);
      const m = 28;
      const x = pos[1] === "l" ? m : pos[1] === "r" ? width - w - m : (width - w) / 2;
      const y = pos[0] === "b" ? m : height - m - size;
      page.drawText(label, { x, y, size, font, color: PDFLib.rgb(0.2, 0.2, 0.2) });
    });
    setOut([{ blob: asBlob(await doc.save(), PDF), name: `${baseName(pdf.file.name)}-numbered.pdf`, extra: pagesLabel(total) }]);
  });
  if (out) return <ResultCard files={out} onReset={() => { setOut(null); clear(); }} />;
  return (
    <div className="grid gap-5">
      {!pdf ? <PdfPicker onFiles={pick} title="Drop the PDF to number" /> : (
        <>
          <FileList items={[pdf]} onRemove={clear} />
          <Panel title="Numbering">
            <div className="grid gap-4">
              <Field label="Position"><Segmented label="Position" value={pos} onChange={setPos} options={POSITIONS} /></Field>
              <Field label="Style"><Segmented label="Style" value={fmt} onChange={setFmt} options={[{ value: "{n}", label: "1" }, { value: "Page {n}", label: "Page 1" }, { value: "{n} / {total}", label: "1 / 10" }, { value: "Page {n} of {total}", label: "Page 1 of 10" }]} /></Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Start at"><input type="number" className="input" value={start} onChange={(e) => setStart(e.target.value)} /></Field>
                <Field label="Size"><Slider min={8} max={28} value={size} onChange={setSize} format={(v) => `${v} pt`} /></Field>
              </div>
              <Toggle checked={skipFirst} onChange={setSkipFirst}>Do not number the first page (cover)</Toggle>
            </div>
          </Panel>
          <ActionBar onClick={go} busy={job.busy}>Add page numbers</ActionBar>
        </>
      )}
      <ErrorNote>{job.error}</ErrorNote>
    </div>
  );
}

// ---------- Watermark ----------
const COLORS = [{ value: "#6b7280", label: "Grey" }, { value: "#dc2626", label: "Red" }, { value: "#2563eb", label: "Blue" }, { value: "#111827", label: "Black" }];
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
export function WatermarkPdf() {
  const job = useJob();
  const [pdf, pick, clear] = usePdf(job);
  const [text, setText] = useState("CONFIDENTIAL");
  const [size, setSize] = useState(60);
  const [opacity, setOpacity] = useState(25);
  const [angle, setAngle] = useState(45);
  const [color, setColor] = useState("#6b7280");
  const [out, setOut] = useState(null);
  const go = () => job.run(async () => {
    if (!text.trim()) throw new Error("Type the watermark text first");
    const PDFLib = await loadPdfLib();
    const doc = await openPdf(PDFLib, pdf.file);
    const font = await doc.embedFont(PDFLib.StandardFonts.HelveticaBold);
    const [r, g, b] = hex(color);
    const rad = (angle * Math.PI) / 180;
    let w;
    try { w = font.widthOfTextAtSize(text, size); } catch { throw new Error("The watermark can use letters, numbers and common symbols (A–Z, 0–9). Remove special characters."); }
    const h = size * 0.7;
    for (const page of doc.getPages()) {
      const { width, height } = page.getSize();
      const x = width / 2 - ((w / 2) * Math.cos(rad) - (h / 2) * Math.sin(rad));
      const y = height / 2 - ((w / 2) * Math.sin(rad) + (h / 2) * Math.cos(rad));
      page.drawText(text, { x, y, size, font, color: PDFLib.rgb(r, g, b), opacity: opacity / 100, rotate: PDFLib.degrees(angle) });
    }
    setOut([{ blob: asBlob(await doc.save(), PDF), name: `${baseName(pdf.file.name)}-watermarked.pdf`, extra: pagesLabel(doc.getPageCount()) }]);
  });
  if (out) return <ResultCard files={out} onReset={() => { setOut(null); clear(); }} />;
  return (
    <div className="grid gap-5">
      {!pdf ? <PdfPicker onFiles={pick} title="Drop the PDF to watermark" /> : (
        <>
          <FileList items={[pdf]} onRemove={clear} />
          <Panel title="Watermark">
            <div className="grid gap-4">
              <Field label="Text"><input className="input" value={text} maxLength={60} onChange={(e) => setText(e.target.value)} /></Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Size"><Slider min={20} max={140} value={size} onChange={setSize} format={(v) => `${v} pt`} /></Field>
                <Field label="Strength"><Slider min={5} max={100} value={opacity} onChange={setOpacity} format={(v) => `${v}%`} /></Field>
              </div>
              <Field label="Direction"><Segmented label="Direction" value={angle} onChange={setAngle} options={[{ value: 45, label: "Diagonal" }, { value: 0, label: "Straight" }, { value: -45, label: "Diagonal down" }]} /></Field>
              <Field label="Colour"><Segmented label="Colour" value={color} onChange={setColor} options={COLORS} /></Field>
            </div>
          </Panel>
          <ActionBar onClick={go} busy={job.busy}>Add watermark</ActionBar>
        </>
      )}
      <ErrorNote>{job.error}</ErrorNote>
    </div>
  );
}

// ---------- Images to PDF ----------
const PAGE_SIZES = { a4: [595.28, 841.89], letter: [612, 792] };
export function ImagesToPdf() {
  const job = useJob();
  const [items, setItems] = useState([]);
  const [size, setSize] = useState("fit");
  const [margin, setMargin] = useState(0);
  const [out, setOut] = useState(null);
  useEffect(() => () => items.forEach((it) => URL.revokeObjectURL(it.thumb)), []); // eslint-disable-line react-hooks/exhaustive-deps
  const add = (files) => setItems((p) => [...p, ...files.map((f) => ({ id: uid(), file: f, thumb: URL.createObjectURL(f) }))]);
  const go = () => job.run(async (progress) => {
    const PDFLib = await loadPdfLib();
    const doc = await PDFLib.PDFDocument.create();
    let n = 0;
    for (const it of items) {
      const bmp = await loadBitmap(it.file);
      const { width: iw, height: ih } = sizeOf(bmp);
      const c = makeCanvas(iw, ih);
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, iw, ih);
      ctx.drawImage(bmp, 0, 0);
      const img = await doc.embedJpg(await readBytes(await toBlob(c, "image/jpeg", 0.92)));
      let pw, ph;
      if (size === "fit") { pw = iw + margin * 2; ph = ih + margin * 2; }
      else { const [a, b] = PAGE_SIZES[size]; [pw, ph] = iw > ih ? [b, a] : [a, b]; }
      const page = doc.addPage([pw, ph]);
      const k = Math.min((pw - margin * 2) / iw, (ph - margin * 2) / ih);
      const dw = iw * k, dh = ih * k;
      page.drawImage(img, { x: (pw - dw) / 2, y: (ph - dh) / 2, width: dw, height: dh });
      progress(++n / items.length);
    }
    setOut([{ blob: asBlob(await doc.save(), PDF), name: "images.pdf", extra: pagesLabel(items.length) }]);
  });
  if (out) return <ResultCard files={out} onReset={() => { setOut(null); setItems([]); }} />;
  return (
    <div className="grid gap-5">
      {!items.length ? <Dropzone accept="image/*" filter={isImage} onFiles={add} title="Drop pictures to turn into a PDF" hint="JPG, PNG, WebP and more. Each picture becomes a page." icon="palette" /> : (
        <>
          <FileList thumbs items={items} onMove={(i, d) => setItems((l) => moveItem(l, i, d))} onRemove={(i) => setItems((l) => l.filter((_, k) => k !== i))} />
          <Dropzone compact accept="image/*" filter={isImage} onFiles={add} title="Add more pictures" />
          <Panel title="Page">
            <div className="grid gap-4">
              <Field label="Page size"><Segmented label="Page size" value={size} onChange={setSize} options={[{ value: "fit", label: "Same as picture" }, { value: "a4", label: "A4" }, { value: "letter", label: "US Letter" }]} /></Field>
              <Field label="Margin"><Segmented label="Margin" value={margin} onChange={setMargin} options={[{ value: 0, label: "None" }, { value: 18, label: "Small" }, { value: 40, label: "Big" }]} /></Field>
            </div>
          </Panel>
          <ActionBar onClick={go} busy={job.busy} progress={job.progress}>Create PDF</ActionBar>
        </>
      )}
      <ErrorNote>{job.error}</ErrorNote>
    </div>
  );
}

// ---------- PDF to JPG ----------
async function renderPage(page, scale, quality) {
  let vp = page.getViewport({ scale });
  const max = 16_000_000; // keep the canvas inside what phones allow
  if (vp.width * vp.height > max) vp = page.getViewport({ scale: scale * Math.sqrt(max / (vp.width * vp.height)) });
  const c = makeCanvas(Math.ceil(vp.width), Math.ceil(vp.height));
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, c.width, c.height);
  await page.render({ canvasContext: ctx, viewport: vp }).promise;
  return toBlob(c, "image/jpeg", quality);
}
async function openWithPdfJs(file) {
  const pdfjs = await loadPdfJs();
  try { return await pdfjs.getDocument({ data: await readBytes(file) }).promise; }
  catch (e) {
    if (e && e.name === "PasswordException") throw new Error(`${file.name} is password-protected. Unlock it first, then try again.`);
    throw new Error(`${file.name} could not be read. Is it a valid PDF?`);
  }
}
export function PdfToJpg() {
  const job = useJob();
  const [pdf, pick, clear] = usePdf(job);
  const [scale, setScale] = useState(2);
  const [quality, setQuality] = useState(0.85);
  const [out, setOut] = useState(null);
  const [pages, setPages] = useState([]);
  const go = () => job.run(async (progress) => {
    const doc = await openWithPdfJs(pdf.file);
    const base = baseName(pdf.file.name);
    const shots = [];
    for (let i = 1; i <= doc.numPages; i++) {
      const blob = await renderPage(await doc.getPage(i), scale, quality);
      shots.push({ name: `${base}-page-${String(i).padStart(2, "0")}.jpg`, blob, url: URL.createObjectURL(blob) });
      progress(i / doc.numPages);
    }
    setPages(shots);
    if (shots.length === 1) setOut([{ blob: shots[0].blob, name: shots[0].name, preview: shots[0].url }]);
    else {
      const files = [];
      for (const s of shots) files.push({ name: s.name, data: await readBytes(s.blob) });
      setOut([{ blob: asBlob(makeZip(files), "application/zip"), name: `${base}-images.zip`, extra: `${shots.length} pictures` }]);
    }
  });
  const reset = () => { pages.forEach((p) => URL.revokeObjectURL(p.url)); setPages([]); setOut(null); clear(); };
  if (out) return (
    <div className="grid gap-5">
      <ResultCard files={out} note={pages.length > 1 ? "All pages are in the ZIP. You can also save single pages below." : undefined} onReset={reset} />
      {pages.length > 1 && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {pages.map((p) => (
            <li key={p.name} className="card overflow-hidden">
              <img src={p.url} alt={p.name} className="aspect-[3/4] w-full bg-white object-contain" />
              <button type="button" className="btn btn-soft btn-sm w-full !rounded-none" onClick={() => saveBlob(p.blob, p.name)}>Save {p.name.match(/(\d+)\.jpg$/)[1]}</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
  return (
    <div className="grid gap-5">
      {!pdf ? <PdfPicker onFiles={pick} title="Drop the PDF to turn into pictures" /> : (
        <>
          <FileList items={[pdf]} onRemove={clear} />
          <Panel title="Picture quality">
            <div className="grid gap-4">
              <Field label="Sharpness"><Segmented label="Sharpness" value={scale} onChange={setScale} options={[{ value: 1, label: "Normal" }, { value: 2, label: "High" }, { value: 3, label: "Very high" }]} /></Field>
              <Field label="JPG quality"><Slider min={0.4} max={1} step={0.05} value={quality} onChange={setQuality} format={(v) => `${Math.round(v * 100)}%`} /></Field>
            </div>
          </Panel>
          <ActionBar onClick={go} busy={job.busy} progress={job.progress}>Convert to JPG</ActionBar>
        </>
      )}
      <ErrorNote>{job.error}</ErrorNote>
    </div>
  );
}

// ---------- Compress ----------
const LEVELS = {
  light: { label: "Light", about: "Keeps text sharp and selectable. Small savings." },
  recommended: { label: "Recommended", about: "Good quality, much smaller. Pages become pictures, so text can no longer be selected.", scale: 1.5, quality: 0.6 },
  extreme: { label: "Smallest", about: "Smallest file, lower quality. Pages become pictures.", scale: 1.1, quality: 0.45 },
};
export function CompressPdf() {
  const job = useJob();
  const [pdf, pick, clear] = usePdf(job);
  const [level, setLevel] = useState("recommended");
  const [out, setOut] = useState(null);
  const [none, setNone] = useState(false);
  const go = () => job.run(async (progress) => {
    setNone(false);
    const PDFLib = await loadPdfLib();
    let bytes;
    if (level === "light") {
      const doc = await openPdf(PDFLib, pdf.file);
      doc.setProducer("QubitTools");
      bytes = await doc.save({ useObjectStreams: true });
    } else {
      const { scale, quality } = LEVELS[level];
      const src = await openWithPdfJs(pdf.file);
      const doc = await PDFLib.PDFDocument.create();
      for (let i = 1; i <= src.numPages; i++) {
        const page = await src.getPage(i);
        const base = page.getViewport({ scale: 1 });
        const img = await doc.embedJpg(await readBytes(await renderPage(page, scale, quality)));
        doc.addPage([base.width, base.height]).drawImage(img, { x: 0, y: 0, width: base.width, height: base.height });
        progress(i / src.numPages);
      }
      bytes = await doc.save();
    }
    if (bytes.length >= pdf.file.size) { setNone(true); return; }
    const saved = Math.round((1 - bytes.length / pdf.file.size) * 100);
    setOut([{ blob: asBlob(bytes, PDF), name: `${baseName(pdf.file.name)}-compressed.pdf`, extra: `${formatBytes(pdf.file.size)} → ${formatBytes(bytes.length)} (${saved}% smaller)` }]);
  });
  if (out) return <ResultCard files={out} onReset={() => { setOut(null); clear(); }} />;
  return (
    <div className="grid gap-5">
      {!pdf ? <PdfPicker onFiles={pick} title="Drop the PDF to compress" /> : (
        <>
          <FileList items={[pdf]} onRemove={clear} />
          <Panel title="Compression level">
            <div className="grid gap-3">
              <Segmented label="Compression level" value={level} onChange={setLevel} options={Object.entries(LEVELS).map(([value, l]) => ({ value, label: l.label }))} />
              <p className="text-muted text-sm">{LEVELS[level].about}</p>
            </div>
          </Panel>
          {none && <p role="status" className="rounded-xl border border-[var(--line-strong)] bg-[var(--surface-2)] px-4 py-3 text-sm">This level could not make the file any smaller. Try &ldquo;Smallest&rdquo;, or keep the original: it is already compact.</p>}
          <ActionBar onClick={go} busy={job.busy} progress={job.progress}>Compress PDF</ActionBar>
        </>
      )}
      <ErrorNote>{job.error}</ErrorNote>
    </div>
  );
}
