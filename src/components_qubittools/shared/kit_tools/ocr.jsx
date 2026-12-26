"use client";

import { useRef, useState } from "react";
import { LAYOUTS, OCR_LANGS, OCR_PATHS } from "@/lib/qubit-kits/ocr.js";
import { trim } from "@/lib/qubit-kits/make.js";
import { ActionBar, CopyButton, Dropzone, ErrorNote, Field, Panel, Toggle, useJob } from "../../kit.jsx";
import { loadPdfJs, loadScript, makeCanvas, toBlob } from "../../utils.js";
import { Facts } from "./facts.jsx";
import { esc, printHtml, saveText } from "./output.js";

const langOf = (code) => OCR_LANGS.find((l) => l.code === code) || OCR_LANGS.find((l) => l.code === "eng");

/** The pages of a PDF as pictures, which is what the reader works on. */
async function pdfPages(file, onProgress, scale = 2) {
  const pdfjs = await loadPdfJs();
  const doc = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
  const out = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const view = page.getViewport({ scale });
    const canvas = makeCanvas(Math.round(view.width), Math.round(view.height));
    await page.render({ canvasContext: canvas.getContext("2d"), viewport: view }).promise;
    out.push(canvas);
    onProgress?.((i / doc.numPages) * 0.4);
  }
  return out;
}

export default function Ocr({ p }) {
  const lang = langOf(p.lang);
  const [file, setFile] = useState(null);
  const [text, setText] = useState("");
  const [rows, setRows] = useState(null);
  const [stats, setStats] = useState(null);
  const [layout, setLayout] = useState(String(p.psm || 3));
  const [second, setSecond] = useState(lang.code === "eng" ? "" : "eng");
  const [note, setNote] = useState("");
  const { busy, error, setError, progress, run } = useJob();
  const worker = useRef(null);

  const isPdf = p.mode === "pdf";
  const take = ([f]) => { setFile(f); setText(""); setRows(null); setStats(null); setError(""); };

  const read = () => run(async (setProgress) => {
    setNote("Loading the reader…");
    await loadScript(OCR_PATHS.script);
    const Tesseract = window.Tesseract;
    if (!Tesseract) throw new Error("The reader could not be loaded. Check your connection and try again.");
    const langs = [lang.code, second].filter(Boolean).join("+");
    setNote(`Fetching the ${lang.name} data (this happens once)…`);
    if (!worker.current) {
      worker.current = await Tesseract.createWorker(langs, 1, {
        workerPath: OCR_PATHS.worker,
        corePath: OCR_PATHS.core,
        langPath: OCR_PATHS.langs,
        logger: (m) => { if (m.status === "recognizing text") setProgress(0.4 + m.progress * 0.6); else if (m.status) setNote(`${m.status[0].toUpperCase()}${m.status.slice(1)}…`); },
      });
    }
    await worker.current.setParameters({ tessedit_pageseg_mode: String(layout) });
    const started = performance.now();
    let pages = [file];
    if (isPdf) { setNote("Turning the PDF pages into pictures…"); pages = await pdfPages(file, setProgress); }
    const parts = [], tables = [];
    for (let i = 0; i < pages.length; i++) {
      setNote(`Reading ${pages.length > 1 ? `page ${i + 1} of ${pages.length}` : "the picture"}…`);
      const source = pages[i] instanceof HTMLCanvasElement ? await toBlob(pages[i]) : pages[i];
      const { data } = await worker.current.recognize(source);
      parts.push(data.text.trim());
      if (p.mode === "table") {
        for (const line of data.lines || []) {
          const words = (line.words || []).filter((w) => w.text.trim());
          if (!words.length) continue;
          const cells = [];
          let current = words[0].text, lastRight = words[0].bbox.x1;
          for (const w of words.slice(1)) {
            if (w.bbox.x0 - lastRight > (line.bbox.y1 - line.bbox.y0) * 1.2) { cells.push(current); current = w.text; }
            else current += ` ${w.text}`;
            lastRight = w.bbox.x1;
          }
          cells.push(current);
          tables.push(cells);
        }
      }
      setProgress(0.4 + ((i + 1) / pages.length) * 0.6);
    }
    const all = parts.join("\n\n");
    setText(all);
    if (p.mode === "table") setRows(tables);
    setStats({ seconds: (performance.now() - started) / 1000, pages: pages.length, words: all.split(/\s+/).filter(Boolean).length, characters: all.length });
    setNote("");
  });

  const saveWord = () => saveText(`<html xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"></head><body style="font-family:Calibri,sans-serif"${lang.rtl ? ' dir="rtl"' : ""}>${text.split(/\n{2,}/).map((para) => `<p>${esc(para).replace(/\n/g, "<br>")}</p>`).join("")}</body></html>`, `${(file?.name || "text").replace(/\.[^.]+$/, "")}.doc`, "application/msword");
  const saveCsv = () => saveText((rows || []).map((r) => r.map((c) => (/[",\n]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c)).join(",")).join("\n"), `${(file?.name || "table").replace(/\.[^.]+$/, "")}.csv`, "text/csv");

  return (
    <div className="grid gap-5">
      <Dropzone multiple={false} accept={isPdf ? "application/pdf,.pdf" : "image/*"} onFiles={take} title={isPdf ? "Drop a scanned PDF" : "Drop a picture of the text"} hint={`${lang.name} text is read here in your browser.`} icon="eye" />
      {file && (
        <Panel title="How the text is laid out">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Layout"><select className="input" value={layout} onChange={(e) => setLayout(e.target.value)}>{LAYOUTS.map((l) => <option key={l.psm} value={l.psm}>{l.name}</option>)}</select></Field>
            {lang.code !== "eng" && <div className="self-end"><Toggle checked={!!second} onChange={(on) => setSecond(on ? "eng" : "")}>Also read English in the same picture</Toggle></div>}
          </div>
          <p className="text-muted mt-3 text-sm">{LAYOUTS.find((l) => String(l.psm) === layout)?.when}</p>
        </Panel>
      )}
      {file && <ActionBar onClick={read} busy={busy} progress={progress}>Read the {lang.name} text</ActionBar>}
      {busy && note && <p className="text-muted text-sm" role="status">{note}</p>}
      <ErrorNote>{error}</ErrorNote>
      {text && (
        <>
          <Panel title="The text" out>
            <textarea className="input min-h-[260px] w-full font-mono text-sm" value={text} onChange={(e) => setText(e.target.value)} dir={lang.rtl ? "rtl" : "ltr"} spellCheck={false} />
            <div className="mt-3 flex flex-wrap gap-2">
              <CopyButton text={text} label="Copy the text" />
              <button type="button" className="btn btn-primary btn-sm" onClick={() => saveText(text, `${file.name.replace(/\.[^.]+$/, "")}.txt`)}>Download .txt</button>
              <button type="button" className="btn btn-soft btn-sm" onClick={saveWord}>Download for Word</button>
              {rows?.length > 0 && <button type="button" className="btn btn-soft btn-sm" onClick={saveCsv}>Download the table as CSV</button>}
              <button type="button" className="btn btn-soft btn-sm" onClick={() => printHtml(`<div${lang.rtl ? ' dir="rtl"' : ""} style="white-space:pre-wrap;font:11pt/1.5 sans-serif">${esc(text)}</div>`, { margin: "18mm" })}>Print</button>
            </div>
          </Panel>
          {rows?.length > 0 && (
            <Panel title={`${rows.length} rows found`}>
              <div className="max-h-80 overflow-auto"><table className="w-full text-sm">{rows.slice(0, 200).map((r, i) => <tbody key={i}><tr className="border-t border-[var(--line)]">{r.map((c, j) => <td key={j} className="py-1 pr-3 align-top">{c}</td>)}</tr></tbody>)}</table></div>
            </Panel>
          )}
          {stats && <Facts rows={[["Pages read", String(stats.pages)], ["Words", stats.words.toLocaleString("en-US")], ["Characters", stats.characters.toLocaleString("en-US")], ["Took", `${trim(stats.seconds, 1)} seconds`]]} />}
        </>
      )}
      <p className="text-muted text-xs leading-relaxed">
        Your file is read in your browser and never uploaded. The reader itself is served from this site; the trained data for {lang.name}, which is several megabytes, is fetched once from the Tesseract project and then cached by your browser.
        A clean, straight scan of at least 300 dpi reads far better than a photograph taken at an angle.
      </p>
    </div>
  );
}
