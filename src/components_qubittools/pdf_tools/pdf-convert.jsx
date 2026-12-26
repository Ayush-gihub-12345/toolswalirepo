"use client";

// PDF to Word, Excel and PowerPoint, HTML to PDF, and the tools that lock, unlock and repair a PDF.
import { useMemo, useState } from "react";
import { baseName } from "@/lib/qubit/image-math.js";
import { pagesLabel } from "@/lib/qubit/ranges.js";
import { buildDocx, toCsv } from "@/lib/qubit/office.js";
import { blocksOf, linesOf, tableOf, asValue, wordsOf } from "@/lib/qubit/pdf-rows.js";
import { lockPdf } from "@/lib/qubit/pdf-lock.js";
import { mendPdf } from "@/lib/qubit/pdf-mend.js";
import { writeBook } from "@/lib/qubit/xlsx-write.js";
import { blocksToSlides, buildPptx } from "@/lib/qubit/pptx.js";
import { ActionBar, Dropzone, ErrorNote, Field, FileList, Panel, ResultCard, Segmented, Toggle, textareaCls, useJob } from "../kit.jsx";
import { asBlob, isPdf, loadPdfJs, loadPdfLib, readBytes, uid } from "../utils.js";
import { renderPage } from "./pdf-tools.jsx";

const PDF = "application/pdf", OOXML = "application/vnd.openxmlformats-officedocument";
const NO_TEXT = "There is no text in this PDF that can be read. It is probably a scan, which is a picture of a page.";

async function openDoc(file, password) {
  const pdfjs = await loadPdfJs();
  try { return await pdfjs.getDocument({ data: await readBytes(file), ...(password ? { password } : {}) }).promise; }
  catch (e) {
    if (e?.name === "PasswordException") throw Object.assign(new Error(password ? "That password does not open this PDF." : `${file.name} is locked with a password. Use Unlock PDF first.`), { locked: true });
    throw new Error(`${file.name} could not be read. Is it a valid PDF?`);
  }
}
/** The lines of every page. */
async function readLines(doc, progress) {
  const pages = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i), vp = page.getViewport({ scale: 1 });
    const { items } = await page.getTextContent();
    await page.getOperatorList().catch(() => null); // loads the fonts, whose real names tell what is bold
    const name = (id) => { try { return page.commonObjs.has(id) ? page.commonObjs.get(id)?.name || "" : ""; } catch { return ""; } };
    pages.push(linesOf(wordsOf(items, vp.height, name)));
    progress(i / doc.numPages);
    page.cleanup();
  }
  return pages;
}
/** Every page drawn on a new PDF. */
async function redraw(doc, progress) {
  const PDFLib = await loadPdfLib(), out = await PDFLib.PDFDocument.create();
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i), vp = page.getViewport({ scale: 1 });
    const jpg = await out.embedJpg(await readBytes(await renderPage(page, 2.2, 0.88)));
    out.addPage([vp.width, vp.height]).drawImage(jpg, { x: 0, y: 0, width: vp.width, height: vp.height });
    progress(i / doc.numPages);
    page.cleanup();
  }
  return out.save();
}
// One PDF picked, the choices, a button and the result: what these tools have in common.
function OnePdf({ title, children, button, run, note, ready = true }) {
  const job = useJob(), [file, setFile] = useState(null), [out, setOut] = useState(null);
  const go = () => job.run(async (progress) => setOut(await run(file.file, progress)));
  if (out) return <ResultCard files={[out]} note={out.note || note} onReset={() => { setOut(null); setFile(null); }} />;
  return (
    <div className="grid gap-5">
      {!file ? <Dropzone accept="application/pdf,.pdf" filter={isPdf} onFiles={(f) => { job.setError(""); setFile({ id: uid(), file: f[0] }); }} title={title} icon="book" /> : (
        <>
          <FileList items={[file]} onRemove={() => setFile(null)} />
          {children}
          <ActionBar onClick={go} busy={job.busy} disabled={!ready} progress={job.progress}>{button}</ActionBar>
        </>
      )}
      <ErrorNote>{job.error}</ErrorNote>
    </div>
  );
}

export function PdfToWord() {
  const [mode, setMode] = useState("text");
  return (
    <OnePdf title="Drop the PDF to turn into Word" button="Convert to Word" run={async (file, progress) => {
      const doc = await openDoc(file), base = baseName(file.name);
      let data;
      if (mode === "text") {
        const pages = await readLines(doc, progress);
        if (!pages.some((p) => p.length)) throw new Error(`${NO_TEXT} Choose "Pages as pictures" instead.`);
        data = buildDocx(blocksOf(pages), { title: base });
      } else data = await pictureDocx(doc, progress);
      return { blob: asBlob(data, `${OOXML}.wordprocessingml.document`), name: `${base}.docx`, extra: pagesLabel(doc.numPages), note: mode === "text" ? "Read it through once: columns and special fonts can shift." : undefined };
    }}>
      <Panel title="What do you need?">
        <Segmented label="Result" value={mode} onChange={setMode} options={[{ value: "text", label: "Text to edit" }, { value: "look", label: "Pages as pictures" }]} />
        <p className="text-muted mt-3 text-sm">{mode === "text" ? "Headings, paragraphs, lists and tables that you can change." : "Looks exactly like the PDF, but the words cannot be changed."}</p>
      </Panel>
    </OnePdf>
  );
}
async function pictureDocx(doc, progress) {
  const { pagesDocx } = await import("@/lib/qubit/pictures-docx.js"), shots = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i), vp = page.getViewport({ scale: 1 });
    shots.push({ data: await readBytes(await renderPage(page, 2, 0.86)), width: vp.width, height: vp.height });
    progress(i / doc.numPages);
    page.cleanup();
  }
  return pagesDocx(shots);
}

export function PdfToExcel() {
  const [mode, setMode] = useState("pages"), [numbers, setNumbers] = useState(true);
  return (
    <OnePdf title="Drop the PDF with the tables" button={mode === "csv" ? "Convert to CSV" : "Convert to Excel"} note="Compare the totals with the PDF before you use them." run={async (file, progress) => {
      const doc = await openDoc(file), base = baseName(file.name), pages = await readLines(doc, progress);
      if (!pages.some((p) => p.length)) throw new Error(NO_TEXT);
      const tables = pages.map(tableOf), all = tables.flat(), rows = `${all.length} rows`;
      if (mode === "csv") return { blob: new Blob(["\ufeff", toCsv(all)], { type: "text/csv" }), name: `${base}.csv`, extra: rows };
      const sheet = (name, t) => {
        const cols = Math.max(1, ...t.map((r) => r.length)), body = numbers ? t.map((r) => r.map(asValue)) : t;
        return { name, rows: body, widths: Array.from({ length: cols }, (_, c) => Math.min(60, Math.max(10, ...t.map((r) => (r.length > 1 ? String(r[c] || "").length + 2 : 0))))) };
      };
      const sheets = mode === "one" ? [sheet("All pages", all)] : tables.map((t, i) => sheet(`Page ${i + 1}`, t)).filter((s) => s.rows.length);
      return { blob: asBlob(writeBook(sheets), `${OOXML}.spreadsheetml.sheet`), name: `${base}.xlsx`, extra: rows };
    }}>
      <Panel title="Result">
        <div className="grid gap-4">
          <Segmented label="Result" value={mode} onChange={setMode} options={[{ value: "pages", label: "A sheet for each page" }, { value: "one", label: "All on one sheet" }, { value: "csv", label: "CSV" }]} />
          {mode !== "csv" && <Toggle checked={numbers} onChange={setNumbers}>Turn amounts into numbers you can add up</Toggle>}
        </div>
      </Panel>
    </OnePdf>
  );
}

export function PdfToPowerpoint() {
  const [mode, setMode] = useState("look");
  return (
    <OnePdf title="Drop the PDF to turn into slides" button="Convert to PowerPoint" run={async (file, progress) => {
      const doc = await openDoc(file), base = baseName(file.name);
      let slides = [];
      if (doc.numPages > 300) throw new Error("This works for up to 300 pages. Split the PDF first.");
      if (mode === "look") for (let i = 1; i <= doc.numPages; i++) {
        const page = await doc.getPage(i), vp = page.getViewport({ scale: 1 });
        slides.push({ image: { data: await readBytes(await renderPage(page, 2, 0.86)), ext: "jpeg", width: vp.width, height: vp.height } });
        progress(i / doc.numPages);
        page.cleanup();
      } else {
        const pages = await readLines(doc, progress);
        if (!pages.some((p) => p.length)) throw new Error(NO_TEXT);
        slides = blocksToSlides(blocksOf(pages));
      }
      return { blob: asBlob(buildPptx(slides, { title: base }), `${OOXML}.presentationml.presentation`), name: `${base}.pptx`, extra: `${slides.length} ${slides.length === 1 ? "slide" : "slides"}` };
    }}>
      <Panel title="What do you need?"><Segmented label="Result" value={mode} onChange={setMode} options={[{ value: "look", label: "Same look" }, { value: "text", label: "Text to edit" }]} /></Panel>
    </OnePdf>
  );
}

const PAPER = { a4: "A4", letter: "letter", legal: "legal" };
export function HtmlToPdf() {
  const [code, setCode] = useState(""), [size, setSize] = useState("a4"), [turn, setTurn] = useState("portrait"), [margin, setMargin] = useState(12), [note, setNote] = useState(""), [frame, setFrame] = useState(null);
  // The page is shown in a box where its scripts do not run.
  const html = useMemo(() => (code.trim() ? `${/<!doctype|<html/i.test(code) ? "" : '<!doctype html><meta charset="utf-8"><style>body{font:16px/1.6 system-ui,sans-serif}</style>'}${code}<style>@page{size:${PAPER[size]} ${turn};margin:${margin}mm}</style>` : ""), [code, size, turn, margin]);
  const save = () => {
    try { frame.contentWindow.focus(); frame.contentWindow.print(); setNote("In the print window, choose “Save as PDF” as the printer, then Save."); }
    catch { setNote("Your browser did not open the print window. Try another browser."); }
  };
  return (
    <div className="grid gap-5">
      <Dropzone accept=".html,.htm,text/html" filter={(f) => /\.html?$/i.test(f.name)} onFiles={async (f) => { setCode(await f[0].text()); setNote(""); }} title="Drop an HTML file" icon="code" />
      <Field label="Or paste HTML"><textarea className={textareaCls} value={code} onChange={(e) => { setCode(e.target.value); setNote(""); }} placeholder="<h1>Hello</h1>" spellCheck={false} /></Field>
      <Panel title="Paper">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Size"><Segmented label="Size" value={size} onChange={setSize} options={[{ value: "a4", label: "A4" }, { value: "letter", label: "Letter" }, { value: "legal", label: "Legal" }]} /></Field>
          <Field label="Direction"><Segmented label="Direction" value={turn} onChange={setTurn} options={[{ value: "portrait", label: "Upright" }, { value: "landscape", label: "Sideways" }]} /></Field>
          <Field label="Margin"><Segmented label="Margin" value={margin} onChange={setMargin} options={[{ value: 0, label: "None" }, { value: 12, label: "Normal" }, { value: 25, label: "Wide" }]} /></Field>
        </div>
      </Panel>
      {html && <Panel title="Preview"><iframe ref={setFrame} title="Preview of the page" sandbox="allow-same-origin allow-modals" srcDoc={html} className="h-[28rem] w-full rounded-lg border border-[var(--line)] bg-white" /></Panel>}
      <ActionBar onClick={save} disabled={!html}>Save as PDF</ActionBar>
      {note && <p role="status" className="text-sm">{note}</p>}
    </div>
  );
}

export function ProtectPdf() {
  const [a, setA] = useState(""), [b, setB] = useState(""), [show, setShow] = useState(false);
  const wrong = b && a !== b ? "The two passwords are not the same." : "";
  return (
    <OnePdf title="Drop the PDF to lock" button="Protect PDF" ready={Boolean(a) && a === b} note="Keep the password somewhere safe. Without it nobody can open this file." run={async (file, progress) => {
      const PDFLib = await loadPdfLib(); progress(0.2);
      let data;
      try { data = await lockPdf(PDFLib, await readBytes(file), a); }
      catch (e) { throw new Error(/encrypt/i.test(e?.message) ? `${file.name} already has a password. Unlock it first.` : `${file.name} could not be read. Is it a valid PDF?`); }
      return { blob: asBlob(data, PDF), name: `${baseName(file.name)}-protected.pdf` };
    }}>
      <Panel title="Password">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Password"><input className="input" type={show ? "text" : "password"} autoComplete="new-password" value={a} onChange={(e) => setA(e.target.value)} /></Field>
          <Field label="Type it again"><input className="input" type={show ? "text" : "password"} autoComplete="new-password" value={b} onChange={(e) => setB(e.target.value)} /></Field>
        </div>
        <div className="mt-4"><Toggle checked={show} onChange={setShow}>Show the password</Toggle></div>
        {wrong && <p className="mt-3 text-sm font-medium" role="alert">{wrong}</p>}
      </Panel>
    </OnePdf>
  );
}

export function UnlockPdf() {
  const [pw, setPw] = useState("");
  return (
    <OnePdf title="Drop the locked PDF" button="Unlock PDF" ready={Boolean(pw)} note="This copy opens without a password. Its pages are pictures, so the text cannot be selected." run={async (file, progress) => {
      const open = await openDoc(file).catch((e) => { if (!e.locked) throw e; return null; });
      if (open) throw new Error("This PDF opens without a password already.");
      return { blob: asBlob(await redraw(await openDoc(file, pw), progress), PDF), name: `${baseName(file.name)}-unlocked.pdf` };
    }}>
      <Panel title="Password of this PDF"><input className="input" type="password" autoComplete="off" aria-label="Password of this PDF" value={pw} onChange={(e) => setPw(e.target.value)} /></Panel>
    </OnePdf>
  );
}

export function RepairPdf() {
  return (
    <OnePdf title="Drop the PDF that will not open" button="Repair PDF" run={async (file, progress) => {
      const PDFLib = await loadPdfLib(), name = `${baseName(file.name)}-repaired.pdf`;
      const bytes = await readBytes(file);
      // First as it is, then with only its whole parts and a new list of them.
      for (const get of [() => bytes, () => mendPdf(bytes)]) {
        try {
          const doc = await PDFLib.PDFDocument.load(get(), { throwOnInvalidObject: false }), n = doc.getPageCount();
          if (!n) continue;
          const data = await doc.save(), check = await openDoc(new File([data], file.name));
          for (let i = 1; i <= check.numPages; i++) { await (await check.getPage(i)).getOperatorList(); progress((i / n) * 0.9); }
          return { blob: asBlob(data, PDF), name, extra: pagesLabel(n), note: "The file has a new list of its parts. Check that every page is there." };
        } catch (e) { if (/encrypt/i.test(e?.message)) throw new Error("This PDF has a password. Unlock it first."); }
      }
      const doc = await openDoc(file).catch((e) => { throw e.locked ? e : new Error("Too much of this file is missing to save it. Try to download or copy it again."); });
      return { blob: asBlob(await redraw(doc, progress), PDF), name, extra: pagesLabel(doc.numPages), note: "The pages that could be read are saved as pictures." };
    }} />
  );
}
