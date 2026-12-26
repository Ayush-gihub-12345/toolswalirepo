"use client";

// Excel Editor. Typing in cells keeps the file's colours and borders. Adding or deleting rows or columns writes the
// sheet anew, which loses them, and the screen says so first.
import { useMemo, useState } from "react";
import Icon from "@/components/Icon";
import { ErrorNote, Field, Toggle, useJob } from "../../kit.jsx";
import { readBytes, saveBlob } from "../../utils.js";
import { useSteps } from "../editor_tools/use-steps.js";
import { ANY_ACCEPT, BookDrop, FileBar, bookBlob, loadXlsx, sheetFromRows, useBook } from "./excel-tools.jsx";
import { Fold } from "./shared.jsx";
import { cellText, stem, toCsv } from "@/lib/qubit/office.js";
import { setCells } from "@/lib/qubit/xlsx-edit.js";

export function ExcelEditor() {
  const b = useBook();
  const [at, setAt] = useState(0);
  return (
    <div className="grid gap-5" data-editor={b.book ? "open" : undefined}>
      <BookDrop b={b} accept={ANY_ACCEPT} title="Drop a spreadsheet to edit" hint="Excel, OpenDocument or CSV. It stays on your device." />
      {b.book && (
        <>
          <FileBar b={b} />
          {b.book.sheets.length > 1 && (
            <div className="flex flex-wrap gap-2" role="group" aria-label="Sheets">
              {b.book.sheets.map((s, i) => <button key={s.name} type="button" className={`btn btn-sm ${i === at ? "btn-primary" : "btn-soft"}`} aria-pressed={i === at} onClick={() => setAt(i)}>{s.name}</button>)}
            </div>
          )}
          <p className="text-muted text-sm">Changes are kept for one sheet at a time. Download before you open another sheet.</p>
          <Grid key={`${b.book.file.name}-${at}`} book={b.book} at={Math.min(at, b.book.sheets.length - 1)} />
        </>
      )}
    </div>
  );
}

const typed = (s) => (/^-?(0|[1-9]\d{0,14})(\.\d+)?$/.test(s) ? Number(s) : s);
const SHOW = 100;

/** The sheet cell by cell from A1, empty rows included, so that positions match the file. */
function cellsOf(book, at) {
  const sheet = book.wb?.Sheets[book.sheets[at].name];
  if (!sheet) return book.sheets[at].rows;
  if (!sheet["!ref"]) return [[""]];
  const { utils } = book.XLSX, end = utils.decode_range(sheet["!ref"]).e;
  return Array.from({ length: end.r + 1 }, (_, r) => Array.from({ length: end.c + 1 }, (_, c) => sheet[utils.encode_cell({ r, c })]?.v ?? ""));
}

function Grid({ book, at }) {
  const job = useJob();
  const start = useMemo(() => {
    const rows = cellsOf(book, at), width = Math.max(1, ...rows.map((r) => r.length));
    return { reshaped: false, rows: (rows.length ? rows : [[]]).map((r) => Array.from({ length: width }, (_, c) => r[c] ?? "")) };
  }, [book, at]);
  const steps = useSteps(start), { rows, reshaped } = steps.now;
  const [limit, setLimit] = useState(SHOW), [sure, setSure] = useState(false), [spot, setSpot] = useState([0, 0]);
  const width = rows[0].length, exact = /\.xls[xm]$/i.test(book.file.name), name = book.sheets[at].name;
  const changes = useMemo(() => {
    const out = new Map();
    if (!reshaped) rows.forEach((r, i) => r.forEach((v, c) => { if (v !== start.rows[i][c]) out.set(`${i}:${c}`, v); }));
    return out;
  }, [rows, reshaped, start]);

  const set = (r, c, text) => {
    if (text === cellText(rows[r][c])) return;
    steps.set({ reshaped, rows: rows.map((x, i) => (i === r ? x.map((v, j) => (j === c ? typed(text) : v)) : x)) });
  };
  const shape = (next) => { steps.set({ reshaped: true, rows: next }); setSpot([0, 0]); };
  const blank = () => Array(width).fill("");
  const [r, c] = [Math.min(spot[0], rows.length - 1), Math.min(spot[1], width - 1)];
  const locked = exact && !sure && !reshaped;

  const download = () => job.run(async () => {
    const XLSX = await loadXlsx(), ext = /\.xlsm$/i.test(book.file.name) ? "xlsm" : "xlsx";
    let data;
    if (exact && !reshaped) data = await setCells(new Uint8Array(await readBytes(book.file)), name, changes);
    if (data) { saveBlob(new Blob([data]), `${stem(book.file.name)}-edited.${ext}`); return; }
    const sheets = Object.fromEntries(book.sheets.map((s, i) => [s.name, i === at ? sheetFromRows(XLSX, rows) : book.wb?.Sheets[s.name] || sheetFromRows(XLSX, s.rows)]));
    saveBlob(bookBlob(XLSX, { SheetNames: book.sheets.map((s) => s.name), Sheets: sheets }), `${stem(book.file.name)}-edited.xlsx`);
  });

  return (
    <div className="grid min-w-0 gap-4">
      {exact && (
        <Field label="Rows and columns">
          {reshaped ? <p className="text-sm">The sheet will be written with its values only: colours, borders and formulas in it are lost.</p>
            : <Toggle checked={sure} onChange={setSure}>Let me add or delete rows and columns. This sheet then loses its colours, borders and formulas.</Toggle>}
        </Field>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-soft btn-sm" disabled={locked} onClick={() => shape([...rows.slice(0, r + 1), blank(), ...rows.slice(r + 1)])}>Add row below {r + 1}</button>
        <button type="button" className="btn btn-soft btn-sm" disabled={locked || rows.length < 2} onClick={() => shape(rows.filter((_, i) => i !== r))}>Delete row {r + 1}</button>
        <button type="button" className="btn btn-soft btn-sm" disabled={locked} onClick={() => shape(rows.map((x) => [...x.slice(0, c + 1), "", ...x.slice(c + 1)]))}>Add column after {c + 1}</button>
        <button type="button" className="btn btn-soft btn-sm" disabled={locked || width < 2} onClick={() => shape(rows.map((x) => x.filter((_, j) => j !== c)))}>Delete column {c + 1}</button>
        <button type="button" className="btn btn-ghost btn-sm" disabled={!steps.canUndo} onClick={steps.undo}>Undo</button>
        <button type="button" className="btn btn-ghost btn-sm" disabled={!steps.canRedo} onClick={steps.redo}>Redo</button>
      </div>
      <Fold what="table">
        <div className="max-h-[60vh] overflow-auto rounded-lg border border-[var(--line)]" role="region" aria-label="Your sheet">
          <table className="text-sm">
            <tbody>
              {rows.slice(0, limit).map((row, i) => (
                <tr key={i}>
                  <th scope="row" className="border-b border-[var(--line)] px-2 text-end text-xs text-[var(--muted)]">{i + 1}</th>
                  {row.map((v, j) => (
                    <td key={j} className="border-b border-s border-[var(--line)] p-0">
                      <input aria-label={`Row ${i + 1}, column ${j + 1}`} className="w-40 bg-transparent px-2 py-1" defaultValue={cellText(v)} key={cellText(v)}
                        onFocus={() => setSpot([i, j])} onBlur={(e) => set(i, j, e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rows.length > limit && <div><button type="button" className="btn btn-soft btn-sm" onClick={() => setLimit(limit + 200)}>Show more ({(rows.length - limit).toLocaleString()} rows below)</button></div>}
      </Fold>
      <ErrorNote>{job.error}</ErrorNote>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className="btn btn-primary" disabled={job.busy} onClick={download}><Icon name="download" size={17} /> Download Excel</button>
        <button type="button" className="btn btn-soft" onClick={() => saveBlob(new Blob(["\ufeff", toCsv(rows.map((x) => x.map(cellText)))], { type: "text/csv;charset=utf-8" }), `${stem(book.file.name)}-edited.csv`)}>Download CSV</button>
        <span role="status" className="text-muted text-sm">{reshaped ? "Rows or columns changed" : `${changes.size} ${changes.size === 1 ? "cell" : "cells"} changed`}</span>
      </div>
    </div>
  );
}
