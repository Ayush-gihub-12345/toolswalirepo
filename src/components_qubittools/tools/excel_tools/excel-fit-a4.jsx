"use client";

// Excel Fit to A4 Page: every column on one page width when printing. The sheet's look is not touched for .xlsx.
import { useEffect, useState } from "react";
import { ActionBar, ErrorNote, Field, Panel, ResultCard, Segmented, Toggle, useJob } from "../../kit.jsx";
import { readBytes } from "../../utils.js";
import { ANY_ACCEPT, BookDrop, FileBar, SheetPicker, bookBlob, loadXlsx, safeName, sheetFromRows, useBook } from "./excel-tools.jsx";
import { Fold, SheetTable } from "./shared.jsx";
import { stem } from "@/lib/qubit/office.js";
import { fitScale, fitToPage, sheetWidth } from "@/lib/qubit/xlsx-print.js";

/** The file as .xlsx bytes. Older kinds are written anew first. */
async function asXlsx({ file, wb, sheets }) {
  if (/\.xls[xm]$/i.test(file.name)) return new Uint8Array(await readBytes(file));
  const XLSX = await loadXlsx();
  let book = wb;
  if (!book) { book = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(book, sheetFromRows(XLSX, sheets[0].rows), sheets[0].name); }
  return new Uint8Array(await bookBlob(XLSX, book).arrayBuffer());
}

export function ExcelFitA4() {
  const b = useBook(), job = useJob();
  const [pick, setPick] = useState("0"), [all, setAll] = useState(true), [result, setResult] = useState(null);
  const [opts, setOpts] = useState({ orientation: "landscape", margins: "narrow", repeat: true });
  const [width, setWidth] = useState(null);
  const sheet = b.book?.sheets[Number(pick)] || b.book?.sheets[0];
  const change = (p) => { setOpts((o) => ({ ...o, ...p })); setResult(null); };

  useEffect(() => {
    let on = true;
    setWidth(null);
    if (b.book && sheet) asXlsx(b.book).then((data) => sheetWidth(data, sheet.name)).then((w) => { if (on) setWidth(w); }, () => {});
    return () => { on = false; };
  }, [b.book, sheet]);
  const scale = width === null ? null : fitScale(width, opts);

  const go = () => job.run(async () => {
    const { file, sheets } = b.book, ext = /\.xlsm$/i.test(file.name) ? "xlsm" : "xlsx";
    const data = await fitToPage(await asXlsx(b.book), all ? sheets.map((s) => s.name) : [sheet.name], opts);
    setResult([{ name: `${safeName(stem(file.name))}-A4.${ext}`, blob: new Blob([data]) }]);
  });

  return (
    <div className="grid gap-5">
      <BookDrop b={b} accept={ANY_ACCEPT} title="Drop your Excel file here" hint="Every column will print on one A4 page width." />
      {b.book && (
        <>
          <FileBar b={b} />
          <Fold>
            <div className="grid gap-3">
              <SheetPicker sheets={b.book.sheets} value={pick} onChange={(v) => { setPick(v); setResult(null); }} />
              <SheetTable rows={sheet.rows} label={`Preview of ${sheet.name}`} />
            </div>
          </Fold>
          <Panel title="Page">
            <div className="grid gap-4">
              <Field label="Paper direction"><Segmented label="Paper direction" value={opts.orientation} onChange={(orientation) => change({ orientation })} options={[{ value: "landscape", label: "Landscape (wide)" }, { value: "portrait", label: "Portrait (tall)" }]} /></Field>
              <Field label="Margins"><Segmented label="Margins" value={opts.margins} onChange={(margins) => change({ margins })} options={[{ value: "narrow", label: "Narrow" }, { value: "normal", label: "Normal" }, { value: "none", label: "Very small" }]} /></Field>
              <Toggle checked={opts.repeat} onChange={(repeat) => change({ repeat })}>Print row 1 (the headings) on every page</Toggle>
              {b.book.sheets.length > 1 && <Toggle checked={all} onChange={(v) => { setAll(v); setResult(null); }}>Set every sheet</Toggle>}
            </div>
          </Panel>
          {scale !== null && (
            <p role="status" className="font-semibold">
              {sheet.name} will print at about {scale}% of its size.{scale < 60 ? " That is small to read. Try Landscape, smaller margins, or hide columns you do not need." : ""}
            </p>
          )}
          <ErrorNote>{job.error}</ErrorNote>
          <ActionBar onClick={go} busy={job.busy}>Fit to A4</ActionBar>
          {result && <ResultCard title="Your file is ready. Open it in Excel and press Ctrl+P." files={result} onReset={() => setResult(null)} />}
        </>
      )}
    </div>
  );
}
