"use client";

// Excel to PDF, HTML, XML and SQL, and old spreadsheets to XLSX. All in the browser.
import { useState } from "react";
import { ActionBar, CopyButton, ErrorNote, Field, Panel, ResultCard, Segmented, useJob } from "../../kit.jsx";
import { ANY_ACCEPT, BookDrop, FileBar, SheetPicker, bookBlob, loadXlsx, safeName, sheetFromRows, useBook } from "./excel-tools.jsx";
import { Fold, SheetTable } from "./shared.jsx";
import { cellText, stem } from "@/lib/qubit/office.js";
import { toHtml, toMarkdown, toSql, toXml } from "@/lib/qubit/table-export.js";

/** The common screen: open a file, pick a sheet, look, make the new file. */
function Convert({ title, hint, button, make, note, whole, extra }) {
  const b = useBook(), job = useJob();
  const [pick, setPick] = useState("0"), [result, setResult] = useState(null), [said, setSaid] = useState("");
  const sheet = b.book?.sheets[Number(pick)] || b.book?.sheets[0];
  const go = () => job.run(async () => {
    const base = safeName(stem(b.book.file.name));
    const made = await make({ book: b.book, sheet, base: b.book.sheets.length > 1 && !whole ? `${base} - ${safeName(sheet.name)}` : base });
    setSaid(made.said || "");
    setResult([{ name: made.name, blob: made.blob }]);
  });
  return (
    <div className="grid gap-5">
      <BookDrop b={b} accept={ANY_ACCEPT} title={title} hint={hint} />
      {b.book && (
        <>
          <FileBar b={b} />
          <Fold>
            <div className="grid gap-3">
              <SheetPicker sheets={b.book.sheets} value={pick} onChange={(v) => { setPick(v); setResult(null); }} />
              <SheetTable rows={sheet.rows} label={`Preview of ${sheet.name}`} />
            </div>
          </Fold>
          {note && <p className="card p-5 text-sm">{note}</p>}
          {extra?.(sheet)}
          <ErrorNote>{job.error}</ErrorNote>
          <ActionBar onClick={go} busy={job.busy}>{button}</ActionBar>
          {said && <p role="status" className="text-sm">{said}</p>}
          {result && <ResultCard title="Your file is ready" files={result} onReset={() => setResult(null)} />}
        </>
      )}
    </div>
  );
}
const textFile = (text, type) => new Blob([text], { type: `${type};charset=utf-8` });

export function ExcelToHtml() {
  return <Convert title="Drop your Excel file here" hint="The sheet becomes a web page with a table." button="Make HTML" extra={(sheet) => {
    const html = toHtml(sheet.rows, sheet.name);
    return (
      <div className="grid gap-3">
        <div><CopyButton text={html} label="Copy HTML" /></div>
        <Fold what="HTML table"><iframe title="Your HTML table" sandbox="" srcDoc={toHtml(sheet.rows.slice(0, 101), sheet.name)} className="h-80 w-full rounded-lg border border-[var(--line)] bg-white" /></Fold>
      </div>
    );
  }} make={async ({ sheet, base }) => ({ name: `${base}.html`, blob: textFile(toHtml(sheet.rows, sheet.name), "text/html") })} />;
}
export function ExcelToMarkdown() {
  return <Convert title="Drop your Excel file here" hint="The sheet becomes a Markdown table. The first row is the heading." button="Make Markdown file" extra={(sheet) => {
    const md = toMarkdown(sheet.rows);
    return (
      <div className="grid gap-3">
        <div><CopyButton text={md} label="Copy Markdown" /></div>
        <Fold what="Markdown"><pre className="max-h-80 overflow-auto rounded-lg border border-[var(--line)] p-3 font-mono text-xs" tabIndex={0}>{md.split("\n").slice(0, 102).join("\n")}</pre></Fold>
      </div>
    );
  }} make={async ({ sheet, base }) => ({ name: `${base}.md`, blob: textFile(toMarkdown(sheet.rows), "text/markdown") })} />;
}
export function ExcelToXml() {
  return <Convert title="Drop your Excel file here" hint="The first row gives the names of the fields." button="Make XML" make={async ({ sheet, base }) => ({ name: `${base}.xml`, blob: textFile(toXml(sheet.rows), "application/xml") })} />;
}
export function ExcelToSql() {
  return <Convert title="Drop your Excel file here" hint="The first row gives the column names." button="Make SQL" make={async ({ sheet, base }) => ({ name: `${base}.sql`, blob: textFile(toSql(sheet.rows, sheet.name), "application/sql") })} />;
}
export function XlsToXlsx() {
  return (
    <Convert title="Drop your .xls or .ods file here" hint="Old Excel, OpenDocument or CSV files." button="Convert to XLSX" whole note="Values, sheets and formulas are carried over. Colours, borders and fonts are not."
      make={async ({ book, base }) => {
        const XLSX = await loadXlsx();
        let { wb } = book;
        if (!wb) { wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, sheetFromRows(XLSX, book.sheets[0].rows), book.sheets[0].name); }
        return { name: `${base}.xlsx`, blob: bookBlob(XLSX, wb) };
      }} />
  );
}

// The PDF's built-in font has Latin letters only.
const latin = (s) => s.replace(/₹/g, "Rs ").replace(/[\s]+/g, " ").replace(/[^\x20-\x7e\xa0-\xff€‘’“”•–—…]/g, "?");

async function makePdf(rows, size) {
  const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
  const doc = await PDFDocument.create(), font = await doc.embedFont(StandardFonts.Helvetica), bold = await doc.embedFont(StandardFonts.HelveticaBold);
  let lost = 0;
  const text = rows.map((r) => r.map((v) => { const t = cellText(v), out = latin(t); if ((out.match(/\?/g) || []).length > (t.match(/\?/g) || []).length) lost++; return out; }));
  const cols = Math.max(1, ...text.map((r) => r.length));
  const [pw, ph] = [842, 595], margin = 28, fs = Number(size), line = fs + 7;
  // As wide as the longest text asks, then shrunk to fit the page.
  const want = Array.from({ length: cols }, (_, c) => Math.min(220, Math.max(30, ...text.slice(0, 200).map((r) => font.widthOfTextAtSize(r[c] || "", fs) + 8))));
  const shrink = Math.min(1, (pw - margin * 2) / want.reduce((a, b) => a + b, 0));
  const widths = want.map((w) => w * shrink);
  const fit = (s, f, w) => { let t = s.slice(0, 200); while (t && f.widthOfTextAtSize(t, fs) > w - 6) t = t.slice(0, -1); return t.length < s.length && t.length > 1 ? `${t.slice(0, -1)}…` : t; };
  let page, y;
  const draw = (r, f) => {
    let x = margin;
    widths.forEach((w, c) => {
      page.drawRectangle({ x, y: y - line, width: w, height: line, borderColor: rgb(0.75, 0.75, 0.75), borderWidth: 0.5 });
      page.drawText(fit(r[c] || "", f, w), { x: x + 3, y: y - line + 5, size: fs, font: f });
      x += w;
    });
    y -= line;
  };
  const newPage = () => { page = doc.addPage([pw, ph]); y = ph - margin; };
  newPage();
  text.forEach((r, i) => {
    if (y - line < margin) { newPage(); draw(text[0], bold); }
    draw(r, i ? font : bold);
  });
  return { bytes: await doc.save(), lost };
}

export function ExcelToPdf() {
  const [size, setSize] = useState("9");
  return (
    <div className="grid gap-5">
      <Panel title="Options"><Field label="Text size"><Segmented label="Text size" value={size} onChange={setSize} options={[{ value: "7", label: "Small" }, { value: "9", label: "Medium" }, { value: "11", label: "Large" }]} /></Field></Panel>
      <Convert title="Drop your Excel file here" hint="The sheet becomes a PDF table on landscape A4 pages." button="Make PDF" note="The PDF is a plain table: cell colours are not copied, and only English and other Latin letters can be written."
        make={async ({ sheet, base }) => {
          if (sheet.rows.length > 5000) throw new Error("This sheet has more than 5,000 rows, which is too many for one PDF.");
          const { bytes, lost } = await makePdf(sheet.rows, size);
          return { name: `${base}.pdf`, blob: new Blob([bytes], { type: "application/pdf" }), said: lost ? `${lost} cells have letters the PDF cannot write. They show as question marks.` : "" };
        }} />
    </div>
  );
}
