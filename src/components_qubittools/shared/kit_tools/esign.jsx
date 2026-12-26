"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FORM_SPECS, PHOTO_SIZES, SIGN_TOOLS, kbRange, sizeOf } from "@/lib/qubit-kits/sign.js";
import { formatBytes } from "@/lib/qubit/image-math.js";
import { trim } from "@/lib/qubit-kits/make.js";
import { ActionBar, CopyButton, Dropzone, ErrorNote, Field, Panel, ResultCard, Segmented, Slider, Toggle, useJob } from "../../kit.jsx";
import { loadBitmap, loadPdfLib, makeCanvas, readBytes, saveBlob, toBlob } from "../../utils.js";
import { Facts, Num } from "./facts.jsx";
import { esc, printHtml, saveText } from "./output.js";

/* ---------- drawing a signature ---------- */
function Pad({ onChange, height = 200, colour = "#1d4ed8", width = 3 }) {
  const canvas = useRef(null), drawing = useRef(false), last = useRef(null), used = useRef(false);
  const clear = useCallback(() => { const c = canvas.current; if (!c) return; c.getContext("2d").clearRect(0, 0, c.width, c.height); used.current = false; onChange?.(null); }, [onChange]);
  useEffect(() => { const c = canvas.current; if (c) { c.width = c.clientWidth * 2; c.height = height * 2; } }, [height]);
  const at = (e) => { const r = canvas.current.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * canvas.current.width, ((e.clientY - r.top) / r.height) * canvas.current.height]; };
  const down = (e) => { e.preventDefault(); canvas.current.setPointerCapture(e.pointerId); drawing.current = true; last.current = at(e); used.current = true; };
  const move = (e) => {
    if (!drawing.current) return;
    const c = canvas.current.getContext("2d"), point = at(e);
    c.strokeStyle = colour; c.lineWidth = width * 2; c.lineCap = c.lineJoin = "round";
    c.beginPath(); c.moveTo(...last.current); c.lineTo(...point); c.stroke();
    last.current = point;
  };
  const up = () => { if (!drawing.current) return; drawing.current = false; if (used.current) onChange?.(canvas.current); };
  return (
    <div className="grid gap-2">
      <canvas ref={canvas} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} className="w-full cursor-crosshair touch-none rounded-xl border-2 border-dashed border-[var(--line-strong)] bg-white" style={{ height }} aria-label="Sign here with your finger, pen or mouse" />
      <div className="flex flex-wrap gap-2"><button type="button" className="btn btn-ghost btn-sm" onClick={clear}>Clear</button><span className="text-muted self-center text-xs">Sign with a finger, a pen or the mouse.</span></div>
    </div>
  );
}

/** Only the inked part of the canvas, with the background taken away. */
function trimmed(canvas, colour) {
  const ctx = canvas.getContext("2d"), { width, height } = canvas;
  const data = ctx.getImageData(0, 0, width, height).data;
  let x0 = width, y0 = height, x1 = 0, y1 = 0, found = false;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    if (data[(y * width + x) * 4 + 3] > 12) { found = true; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  if (!found) return null;
  const pad = 8;
  x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(width - 1, x1 + pad); y1 = Math.min(height - 1, y1 + pad);
  const out = makeCanvas(x1 - x0 + 1, y1 - y0 + 1);
  const g = out.getContext("2d");
  g.drawImage(canvas, x0, y0, out.width, out.height, 0, 0, out.width, out.height);
  if (colour) { g.globalCompositeOperation = "source-in"; g.fillStyle = colour; g.fillRect(0, 0, out.width, out.height); }
  return out;
}

/* ---------- resizing a photo or signature for a form ---------- */
async function fitToKb(canvas, maxKb, type = "image/jpeg") {
  let low = 0.3, high = 0.95, best = await toBlob(canvas, type, high);
  if (best.size <= maxKb * 1024) return best;
  for (let i = 0; i < 8; i++) {
    const mid = (low + high) / 2;
    const blob = await toBlob(canvas, type, mid);
    if (blob.size <= maxKb * 1024) { best = blob; low = mid; } else high = mid;
  }
  return best.size <= maxKb * 1024 ? best : await toBlob(canvas, type, 0.3);
}

export function FormPhoto({ p }) {
  const spec = FORM_SPECS.find((f) => f.id === p.form);
  const isPhoto = p.kind === "photo";
  const target = sizeOf(isPhoto ? spec.photoPx : spec.signPx);
  const kb = kbRange(isPhoto ? spec.photoKb : spec.signKb);
  const [file, setFile] = useState(null);
  const [width, setWidth] = useState(String(target.w));
  const [height, setHeight] = useState(String(target.h));
  const [maxKb, setMaxKb] = useState(String(kb.high));
  const [white, setWhite] = useState(!isPhoto);
  const [result, setResult] = useState(null);
  const { busy, error, setError, run } = useJob();

  const make = () => run(async () => {
    const bitmap = await loadBitmap(file);
    const w = Math.max(10, Number(width) || target.w), h = Math.max(10, Number(height) || target.h);
    const canvas = makeCanvas(w, h);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);
    const scale = Math.max(w / (bitmap.naturalWidth || bitmap.width), h / (bitmap.naturalHeight || bitmap.height));
    const dw = (bitmap.naturalWidth || bitmap.width) * scale, dh = (bitmap.naturalHeight || bitmap.height) * scale;
    ctx.drawImage(bitmap, (w - dw) / 2, (h - dh) / 2, dw, dh);
    if (white) {
      // A signature on paper: make the paper white and the ink dark.
      const img = ctx.getImageData(0, 0, w, h), d = img.data;
      for (let i = 0; i < d.length; i += 4) {
        const grey = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        const v = grey > 150 ? 255 : grey < 100 ? 20 : grey;
        d[i] = d[i + 1] = d[i + 2] = v;
      }
      ctx.putImageData(img, 0, 0);
    }
    const blob = await fitToKb(canvas, Number(maxKb) || kb.high);
    setResult({ blob, name: `${spec.id}-${p.kind}.jpg`, extra: `${w} × ${h} px` });
    if (blob.size > (Number(maxKb) || kb.high) * 1024) setError(`The smallest this picture would go is ${formatBytes(blob.size)}. Try fewer pixels, or a simpler background.`);
  });

  return (
    <div className="grid gap-5">
      <Panel title={`What ${spec.name} usually asks for`} out>
        <Facts rows={[["Size in pixels", isPhoto ? spec.photoPx : spec.signPx], ["File size", `${isPhoto ? spec.photoKb : spec.signKb} KB`], ["Format", "JPEG"], ["Where", spec.where]]} />
        <p className="text-muted mt-3 text-sm">These are the sizes usually asked for. Always check the current notice or portal page, because they do change.</p>
      </Panel>
      <Dropzone multiple={false} accept="image/*" onFiles={([f]) => { setFile(f); setResult(null); setError(""); }} title={isPhoto ? "Drop your photograph" : "Drop a picture of your signature"} hint={isPhoto ? "A plain background works best." : "Sign on white paper in black or blue ink and photograph it."} icon="penSquare" />
      {file && (
        <Panel title="Size it">
          <div className="grid gap-3 sm:grid-cols-3">
            <Num label="Width (px)" value={width} onChange={setWidth} />
            <Num label="Height (px)" value={height} onChange={setHeight} />
            <Num label="Largest file size (KB)" value={maxKb} onChange={setMaxKb} />
          </div>
          <div className="mt-3"><Toggle checked={white} onChange={setWhite}>Clean up the background to plain white</Toggle></div>
        </Panel>
      )}
      {file && <ActionBar onClick={make} busy={busy}>Make the file</ActionBar>}
      <ErrorNote>{error}</ErrorNote>
      {result && <ResultCard files={[result]} note={`${formatBytes(result.blob.size)}, within the ${maxKb} KB limit.`} onReset={() => { setResult(null); setFile(null); }} />}
    </div>
  );
}

export function PhotoSize({ p }) {
  const spec = PHOTO_SIZES.find((x) => x.name === p.name);
  const [mw, mh] = spec.mm.split("x").map(Number);
  const [pw, ph] = spec.px.split("x").map(Number);
  const [file, setFile] = useState(null);
  const [dpi, setDpi] = useState("300");
  const [sheet, setSheet] = useState(true);
  const [result, setResult] = useState(null);
  const { busy, error, run } = useJob();
  const w = Math.round((mw / 25.4) * (Number(dpi) || 300)), h = Math.round((mh / 25.4) * (Number(dpi) || 300));

  const make = () => run(async () => {
    const bitmap = await loadBitmap(file);
    const one = makeCanvas(w, h);
    const ctx = one.getContext("2d");
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, w, h);
    const scale = Math.max(w / (bitmap.naturalWidth || bitmap.width), h / (bitmap.naturalHeight || bitmap.height));
    const dw = (bitmap.naturalWidth || bitmap.width) * scale, dh = (bitmap.naturalHeight || bitmap.height) * scale;
    ctx.drawImage(bitmap, (w - dw) / 2, (h - dh) / 2, dw, dh);
    const files = [{ blob: await toBlob(one, "image/jpeg", 0.92), name: `${p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.jpg`, extra: `${mw} × ${mh} mm` }];
    if (sheet) {
      // A 6 × 4 inch sheet filled with copies, which any print shop will print.
      const sw = Math.round(6 * (Number(dpi) || 300)), sh = Math.round(4 * (Number(dpi) || 300));
      const page = makeCanvas(sw, sh);
      const g = page.getContext("2d");
      g.fillStyle = "#ffffff"; g.fillRect(0, 0, sw, sh);
      const gap = Math.round(0.08 * (Number(dpi) || 300));
      const cols = Math.floor((sw + gap) / (w + gap)), rowsN = Math.floor((sh + gap) / (h + gap));
      for (let r = 0; r < rowsN; r++) for (let c = 0; c < cols; c++) {
        const x = c * (w + gap) + gap / 2, y = r * (h + gap) + gap / 2;
        g.drawImage(one, x, y, w, h);
        g.strokeStyle = "#d1d5db"; g.lineWidth = 1; g.strokeRect(x, y, w, h);
      }
      files.push({ blob: await toBlob(page, "image/jpeg", 0.92), name: "print-sheet-6x4.jpg", extra: `${cols * rowsN} copies on a 6 × 4 inch print` });
    }
    setResult(files);
  });

  return (
    <div className="grid gap-5">
      <Panel title={spec.name} out><Facts rows={[["Size in millimetres", `${mw} × ${mh} mm`], ["In inches", `${trim(mw / 25.4, 2)} × ${trim(mh / 25.4, 2)} in`], ["Pixels at 300 dpi", `${pw} × ${ph}`], ["Pixels at your dpi", `${w} × ${h}`], ["Head height", spec.head]]} /></Panel>
      <Dropzone multiple={false} accept="image/*" onFiles={([f]) => { setFile(f); setResult(null); }} title="Drop your photograph" hint="Face the camera straight on, with even light and a plain background." icon="user" />
      {file && (
        <Panel title="Print settings">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Resolution (dpi)"><select className="input" value={dpi} onChange={(e) => setDpi(e.target.value)}>{["200", "300", "600"].map((d) => <option key={d}>{d}</option>)}</select></Field>
            <div className="self-end"><Toggle checked={sheet} onChange={setSheet}>Also make a 6 × 4 inch sheet of copies</Toggle></div>
          </div>
        </Panel>
      )}
      {file && <ActionBar onClick={make} busy={busy}>Make the photograph</ActionBar>}
      <ErrorNote>{error}</ErrorNote>
      {result && <ResultCard files={result} note="Print the sheet at 100%, with no scaling, on photo paper." onReset={() => { setResult(null); setFile(null); }} />}
      <p className="text-muted text-xs">Rules differ between countries and offices: check the head height and background colour your form asks for before you print a sheet.</p>
    </div>
  );
}

/* ---------- signing a PDF ---------- */
const PLACES = [["bottom-right", "Bottom right"], ["bottom-left", "Bottom left"], ["bottom-centre", "Bottom centre"], ["top-right", "Top right"], ["top-left", "Top left"]];
export function Sign({ p }) {
  const tool = SIGN_TOOLS.find((t) => t.id === p.tool);
  const [file, setFile] = useState(null);
  const [pages, setPages] = useState(0);
  const [mark, setMark] = useState(null);
  const [mode, setMode] = useState("draw");
  const [typed, setTyped] = useState("");
  const [colour, setColour] = useState("#1d4ed8");
  const [place, setPlace] = useState("bottom-right");
  const [page, setPage] = useState("last");
  const [size, setSize] = useState(35);
  const [dated, setDated] = useState(true);
  const [fields, setFields] = useState(null);
  const [result, setResult] = useState(null);
  const { busy, error, setError, run } = useJob();

  const needsPdf = !/signature-maker|signature-from-photo|initials-maker|company-stamp|request-signature|witness-block/.test(p.tool);

  const take = async ([f]) => {
    setResult(null); setError(""); setFile(f); setFields(null);
    if (!needsPdf) return;
    try {
      const PDFLib = await loadPdfLib();
      const doc = await PDFLib.PDFDocument.load(await readBytes(f), { ignoreEncryption: true });
      setPages(doc.getPageCount());
      if (p.tool === "check-signature-fields") {
        const form = doc.getForm();
        setFields(form.getFields().map((x) => ({ name: x.getName(), kind: x.constructor.name.replace("PDF", "") })));
      }
    } catch { setError("That PDF could not be opened. If it is password-protected, unlock it first."); setFile(null); }
  };

  /** The signature as a picture, whichever way it was made. */
  const inkCanvas = useCallback(async () => {
    if (mode === "draw") return mark ? trimmed(mark, colour) : null;
    const text = typed.trim() || "Your name";
    const canvas = makeCanvas(1200, 300);
    const ctx = canvas.getContext("2d");
    ctx.font = `italic 150px ${p.tool === "initials-maker" ? "Georgia, serif" : "'Segoe Script', 'Brush Script MT', cursive"}`;
    ctx.fillStyle = colour;
    ctx.textBaseline = "middle";
    ctx.fillText(p.tool === "initials-maker" ? text.slice(0, 4).toUpperCase() : text, 20, 150);
    return trimmed(canvas, null);
  }, [mode, mark, typed, colour, p.tool]);

  const apply = () => run(async () => {
    const ink = await inkCanvas();
    if (!ink && !/date-stamp|witness-block|flatten-signature|check-signature-fields|fill-and-sign/.test(p.tool)) throw new Error("Draw or type your signature first.");
    const PDFLib = await loadPdfLib();
    const doc = await PDFLib.PDFDocument.load(await readBytes(file), { ignoreEncryption: true });
    const font = await doc.embedFont(PDFLib.StandardFonts.Helvetica);
    const list = doc.getPages();
    const which = p.tool === "sign-every-page" ? list.map((_, i) => i) : page === "last" ? [list.length - 1] : page === "first" ? [0] : [Math.min(list.length - 1, Math.max(0, Number(page) - 1))];
    const image = ink ? await doc.embedPng(await (await toBlob(ink, "image/png")).arrayBuffer()) : null;
    for (const i of which) {
      const pg = list[i];
      const { width, height } = pg.getSize();
      const w = (size / 100) * width * 0.5;
      const h = image ? (w * image.height) / image.width : 0;
      const margin = 36;
      const x = place.includes("left") ? margin : place.includes("centre") ? (width - w) / 2 : width - w - margin;
      const y = place.startsWith("top") ? height - h - margin - 14 : margin + 14;
      if (image) pg.drawImage(image, { x, y, width: w, height: h });
      if (dated || p.tool === "date-stamp") pg.drawText(new Date().toLocaleDateString(), { x, y: y - 14, size: 9, font, color: PDFLib.rgb(0.25, 0.25, 0.25) });
      if (p.tool === "witness-block") {
        const lineY = margin + 90;
        pg.drawText("Witness name: ______________________    Signature: ______________________    Date: ____________", { x: margin, y: lineY, size: 9, font, color: PDFLib.rgb(0.1, 0.1, 0.1) });
      }
    }
    if (p.tool === "flatten-signature") doc.getForm().flatten();
    const bytes = await doc.save();
    setResult([{ blob: new Blob([bytes], { type: "application/pdf" }), name: file.name.replace(/\.pdf$/i, "") + "-signed.pdf" }]);
  });

  const saveInk = () => run(async () => {
    const ink = await inkCanvas();
    if (!ink) throw new Error("Draw or type your signature first.");
    saveBlob(await toBlob(ink, "image/png"), "signature.png");
  });

  /* Pages that make a picture or a sheet rather than changing a PDF. */
  if (!needsPdf) {
    if (p.tool === "request-signature" || p.tool === "witness-block") {
      const html = p.tool === "request-signature"
        ? `<h2 style="font:bold 16pt sans-serif">Please sign where marked</h2><p style="font:11pt sans-serif">Document: ${esc(typed || "____________________")}</p><p style="font:11pt sans-serif">Pages needing a signature: ____________</p><table style="width:100%;border-collapse:collapse;font:10pt sans-serif;margin-top:8mm">${["Who", "What to sign", "Signature", "Date"].map(() => "").join("")}<tr>${["Who", "What to sign", "Signature", "Date"].map((h) => `<th style="border:1px solid #666;padding:6px;text-align:left">${h}</th>`).join("")}</tr>${Array.from({ length: 6 }, () => `<tr>${Array.from({ length: 4 }, () => '<td style="border:1px solid #666;height:14mm"></td>').join("")}</tr>`).join("")}</table>`
        : `<div style="font:11pt/2 sans-serif">Signed: ______________________<br>Name: ______________________<br>Date: ____________<br><br>Witness signature: ______________________<br>Witness name: ______________________<br>Witness address: ______________________<br>Date: ____________</div>`;
      return (
        <div className="grid gap-5">
          {p.tool === "request-signature" && <Field label="Document name"><input className="input" value={typed} onChange={(e) => setTyped(e.target.value)} /></Field>}
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-primary" onClick={() => printHtml(html, { margin: "18mm" })}>Print or save as PDF</button>
            <button type="button" className="btn btn-soft" onClick={() => saveText(`<html><head><meta charset="utf-8"></head><body>${html}</body></html>`, `${p.tool}.doc`, "application/msword")}>Download for Word</button>
          </div>
          <div className="mx-auto w-full max-w-2xl rounded-xl border border-[var(--line)] bg-white p-5 text-[#111]" dangerouslySetInnerHTML={{ __html: html }} />
          <p className="text-muted text-xs">{tool.about}</p>
        </div>
      );
    }
    if (p.tool === "company-stamp") {
      const [name, town] = (typed || "Your Company|Your Town").split("|");
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="300" height="300"><circle cx="150" cy="150" r="140" fill="none" stroke="${colour}" stroke-width="6"/><circle cx="150" cy="150" r="118" fill="none" stroke="${colour}" stroke-width="2"/><defs><path id="t" d="M150,36 a114,114 0 1,1 -0.1,0"/><path id="b" d="M40,150 a110,110 0 0,0 220,0"/></defs><text font-family="sans-serif" font-size="26" font-weight="700" fill="${colour}" letter-spacing="2"><textPath href="#t" startOffset="50%" text-anchor="middle">${esc(name)}</textPath></text><text font-family="sans-serif" font-size="20" fill="${colour}"><textPath href="#b" startOffset="50%" text-anchor="middle">${esc(town || "")}</textPath></text><text x="150" y="160" text-anchor="middle" font-family="sans-serif" font-size="22" fill="${colour}">${esc(new Date().getFullYear())}</text></svg>`;
      return (
        <div className="grid gap-5">
          <Field label="Company name and town, separated by a bar"><input className="input" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Your Company|Your Town" /></Field>
          <div className="flex items-center gap-3"><Field label="Colour"><input type="color" value={colour} onChange={(e) => setColour(e.target.value)} className="h-10 w-16 cursor-pointer rounded" /></Field></div>
          <div className="mx-auto rounded-xl border border-[var(--line)] bg-white p-4" dangerouslySetInnerHTML={{ __html: svg }} />
          <div className="flex flex-wrap gap-2"><button type="button" className="btn btn-primary" onClick={() => saveText(svg, "stamp.svg", "image/svg+xml")}>Download SVG</button><CopyButton text={svg} label="Copy SVG" /></div>
          <p className="text-muted text-xs">A stamp like this is a graphic, not a legal seal. Where a registered seal is required, it must come from the authority that issues it.</p>
        </div>
      );
    }
    // Signature maker and signature from a photo
    return (
      <div className="grid gap-5">
        {p.tool === "signature-from-photo" ? (
          <Dropzone multiple={false} accept="image/*" onFiles={async ([f]) => {
            const bitmap = await loadBitmap(f);
            const canvas = makeCanvas(bitmap.naturalWidth || bitmap.width, bitmap.naturalHeight || bitmap.height);
            const ctx = canvas.getContext("2d");
            ctx.drawImage(bitmap, 0, 0);
            const img = ctx.getImageData(0, 0, canvas.width, canvas.height), d = img.data;
            for (let i = 0; i < d.length; i += 4) {
              const grey = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
              d[i + 3] = grey < 140 ? 255 : 0; // keep the ink, drop the paper
              d[i] = d[i + 1] = d[i + 2] = 20;
            }
            ctx.putImageData(img, 0, 0);
            setMark(canvas);
          }} title="Drop a photograph of your signature" hint="Sign on white paper in dark ink, then photograph it straight on in good light." icon="penSquare" />
        ) : (
          <>
            <Segmented label="How" value={mode} onChange={setMode} options={[{ value: "draw", label: "Draw it" }, { value: "type", label: "Type it" }]} />
            {mode === "draw" ? <Pad onChange={setMark} colour={colour} /> : <Field label={p.tool === "initials-maker" ? "Your initials" : "Your name"}><input className="input text-2xl" value={typed} onChange={(e) => setTyped(e.target.value)} /></Field>}
          </>
        )}
        <Field label="Ink colour"><input type="color" value={colour} onChange={(e) => setColour(e.target.value)} className="h-10 w-16 cursor-pointer rounded" /></Field>
        <ActionBar onClick={saveInk} busy={busy}>Save as a see-through PNG</ActionBar>
        <ErrorNote>{error}</ErrorNote>
        <p className="text-muted text-xs">The background is removed, so the signature can be dropped onto a document without a white box round it. Keep the file somewhere safe: a signature picture can be reused by anyone who has it.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-5">
      <Dropzone multiple={false} accept="application/pdf,.pdf" onFiles={take} title="Drop the PDF" hint={`${tool.about} It is changed here in your browser.`} icon="penSquare" />
      {file && pages > 0 && <p className="text-muted text-sm">{file.name} — {pages} page{pages === 1 ? "" : "s"}</p>}
      {fields && <Panel title={`${fields.length} form field${fields.length === 1 ? "" : "s"}`} out>{fields.length ? <Facts rows={fields.map((f) => [f.name, f.kind])} /> : <p className="text-sm">This PDF has no form fields, so anything you add is drawn straight onto the page.</p>}</Panel>}
      {file && p.tool !== "check-signature-fields" && (
        <>
          {!/date-stamp|flatten-signature/.test(p.tool) && (
            <Panel title="Your signature">
              <Segmented label="How" value={mode} onChange={setMode} options={[{ value: "draw", label: "Draw it" }, { value: "type", label: "Type it" }]} />
              <div className="mt-3">{mode === "draw" ? <Pad onChange={setMark} colour={colour} /> : <Field label="Your name"><input className="input text-2xl" value={typed} onChange={(e) => setTyped(e.target.value)} /></Field>}</div>
            </Panel>
          )}
          <Panel title="Where it goes">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Position"><select className="input" value={place} onChange={(e) => setPlace(e.target.value)}>{PLACES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></Field>
              {p.tool !== "sign-every-page" && <Field label="Page"><select className="input" value={page} onChange={(e) => setPage(e.target.value)}><option value="last">The last page</option><option value="first">The first page</option>{Array.from({ length: pages }, (_, i) => <option key={i} value={i + 1}>Page {i + 1}</option>)}</select></Field>}
              <Field label="Size"><Slider value={size} onChange={setSize} min={10} max={80} format={(v) => `${v}%`} /></Field>
              <div className="self-end"><Toggle checked={dated} onChange={setDated}>Add today&apos;s date under it</Toggle></div>
            </div>
          </Panel>
          <ActionBar onClick={apply} busy={busy}>{p.tool === "sign-every-page" ? "Sign every page" : "Sign the PDF"}</ActionBar>
        </>
      )}
      <ErrorNote>{error}</ErrorNote>
      {result && <ResultCard files={result} note="The signature is drawn onto the page, so it cannot be moved or deleted by a reader." onReset={() => { setResult(null); setFile(null); }} />}
      <p className="text-muted text-xs leading-relaxed">This draws your signature onto the page. It is not a cryptographic digital signature, so it does not prove who signed or that the file has not changed since. Where the law or a bank asks for a qualified electronic signature, use a certified provider.</p>
    </div>
  );
}
