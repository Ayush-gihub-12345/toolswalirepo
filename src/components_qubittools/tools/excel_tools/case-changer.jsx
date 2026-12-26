"use client";

// Excel Text Case Changer: pick columns and rows, pick a case, see the new words, download. Nothing is uploaded.
import { useMemo, useState } from "react";
import Icon from "@/components/Icon";
import { Dropzone, ErrorNote, Field, Panel, Segmented, useJob } from "../../kit.jsx";
import { readBytes, saveBlob } from "../../utils.js";
import { ANY_ACCEPT, bookBlob, isSheetFile, loadXlsx, readSheets, sheetFromRows } from "./excel-tools.jsx";
import { Fold } from "./shared.jsx";
import { setCells } from "@/lib/qubit/xlsx-edit.js";
import { cellText, stem } from "@/lib/qubit/office.js";
import { CASES, caseChanges, withChanges } from "@/lib/qubit/case-change.js";

const SAMPLE = [
  ["Full name", "City", "Product", "Amount"],
  ["ravi KUMAR", "new delhi", "STEEL BOTTLE", 450],
  ["asha verma", "JABALPUR", "cotton bag", 120],
  ["MEERA O'NEIL", "pune", "Desk LAMP", 899],
  ["aman singh", "bhopal", "note book", 60],
];
const SHOW = 100;

export function CaseChanger() {
  const job = useJob();
  const [file, setFile] = useState(null); // { name, wb, XLSX }
  const [at, setAt] = useState(0);
  const [cols, setCols] = useState(new Set());
  const [rows, setRows] = useState({ all: true, from: "2", to: "" });
  const [mode, setMode] = useState("upper");

  const start = (name, wb, XLSX, source = null) => {
    const first = wb.SheetNames.findIndex((n) => wb.Sheets[n]["!ref"]);
    if (first < 0) throw new Error("There is nothing in that file.");
    setFile({ name, wb, XLSX, source }); setAt(first); setCols(new Set()); setRows({ all: true, from: "2", to: "" });
  };
  const open = (f) => job.run(async () => {
    const XLSX = await loadXlsx(), read = await readSheets(f);
    let { wb } = read;
    if (!wb) { wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, sheetFromRows(XLSX, read.sheets[0].rows), read.sheets[0].name); }
    start(f.name, wb, XLSX, /\.xls[xm]$/i.test(f.name) ? f : null);
  });
  const example = () => job.run(async () => {
    const XLSX = await loadXlsx(), wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, sheetFromRows(XLSX, SAMPLE), "Customers");
    start("example.xlsx", wb, XLSX);
  });

  const view = useMemo(() => {
    if (!file) return null;
    const { wb, XLSX } = file, name = wb.SheetNames[at], sheet = wb.Sheets[name], enc = XLSX.utils.encode_cell;
    const end = sheet["!ref"] ? XLSX.utils.decode_range(sheet["!ref"]).e : { r: 0, c: 0 };
    const head = Array.from({ length: end.c + 1 }, (_, c) => cellText(sheet[enc({ r: 0, c })]?.v) || XLSX.utils.encode_col(c));
    return { name, sheet, enc, head, last: end.r + 1 };
  }, [file, at]);

  const from = rows.all ? 2 : Math.max(2, Number(rows.from) || 2), to = view ? (rows.all ? view.last : Math.min(view.last, Number(rows.to) || view.last)) : 0;
  const changes = useMemo(() => (view ? caseChanges(view.sheet, view.enc, { cols, from, to, mode }) : new Map()), [view, cols, from, to, mode]);

  if (!file) {
    return (
      <div className="grid gap-4">
        <Dropzone multiple={false} accept={ANY_ACCEPT} filter={isSheetFile} icon="grid" title={job.busy ? "Opening your file…" : "Drop your Excel file here"} hint="XLSX, XLS, ODS or CSV. It stays on your device." onFiles={([f]) => open(f)} />
        <ErrorNote>{job.error}</ErrorNote>
        <div><button type="button" className="btn btn-soft" onClick={example}>Load example</button></div>
      </div>
    );
  }

  const flip = (c) => setCols((s) => { const n = new Set(s); if (!n.delete(c)) n.add(c); return n; });
  const download = () => job.run(async () => {
    const { wb, XLSX, source } = file;
    // An .xlsx file is changed cell by cell, so its colours and borders stay.
    if (source) {
      const data = await setCells(new Uint8Array(await readBytes(source)), view.name, changes);
      saveBlob(new Blob([data]), `${stem(file.name)}-${mode}.${/\.xlsm$/i.test(file.name) ? "xlsm" : "xlsx"}`);
      return;
    }
    const out = { ...wb, Sheets: { ...wb.Sheets, [view.name]: withChanges(view.sheet, view.enc, changes) } };
    saveBlob(bookBlob(XLSX, out), `${stem(file.name)}-${mode}.xlsx`);
  });

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center gap-3">
        <p className="min-w-0 flex-1 truncate"><b>{file.name}</b> <span className="text-muted">{Math.max(0, view.last - 1).toLocaleString()} rows, {view.head.length} columns</span></p>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setFile(null)}>Remove file</button>
      </div>
      <Panel title="1. Choose columns and rows">
        <div className="grid gap-4">
          {file.wb.SheetNames.length > 1 && (
            <Field label="Sheet"><select className="input" value={at} onChange={(e) => { setAt(Number(e.target.value)); setCols(new Set()); }}>{file.wb.SheetNames.map((n, i) => <option key={n} value={i}>{n}</option>)}</select></Field>
          )}
          <div className="flex flex-wrap gap-2" role="group" aria-label="Columns">
            {view.head.map((h, c) => <button key={c} type="button" aria-pressed={cols.has(c)} className={`btn btn-sm ${cols.has(c) ? "btn-primary" : "btn-soft"}`} onClick={() => flip(c)}>{h}</button>)}
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setCols(new Set(cols.size === view.head.length ? [] : view.head.map((_, c) => c)))}>{cols.size === view.head.length ? "Clear" : "All columns"}</button>
          </div>
          <Segmented label="Rows" value={rows.all ? "all" : "some"} onChange={(v) => setRows({ ...rows, all: v === "all" })} options={[{ value: "all", label: "All rows" }, { value: "some", label: "Only some rows" }]} />
          {!rows.all && (
            <div className="flex flex-wrap gap-3">
              <Field label="From row"><input className="input !w-28" type="number" min="2" max={view.last} value={rows.from} onChange={(e) => setRows({ ...rows, from: e.target.value })} /></Field>
              <Field label="To row"><input className="input !w-28" type="number" min="2" max={view.last} value={rows.to} placeholder={String(view.last)} onChange={(e) => setRows({ ...rows, to: e.target.value })} /></Field>
            </div>
          )}
        </div>
      </Panel>
      <Panel title="2. Choose the case">
        <Segmented label="Case" value={mode} onChange={setMode} options={CASES.map((c) => ({ value: c.id, label: c.label }))} />
      </Panel>
      <p role="status" className="font-semibold">{!cols.size ? "Choose a column to see the change." : `${changes.size.toLocaleString()} ${changes.size === 1 ? "cell" : "cells"} will change.`}</p>
      <Fold>
      <div className="card max-h-[28rem] overflow-auto" tabIndex={0} role="region" aria-label="Preview">
        <table className="w-full text-sm">
          <thead><tr>
            <th className="border-b border-[var(--line)] px-2 py-1 text-end text-xs text-[var(--muted)]">1</th>
            {view.head.map((h, c) => <th key={c} className="border-b border-s border-[var(--line)] px-3 py-1 text-start">{h}</th>)}
          </tr></thead>
          <tbody>
            {Array.from({ length: Math.min(SHOW, view.last - 1) }, (_, i) => i + 1).map((r) => (
              <tr key={r}>
                <td className="border-b border-[var(--line)] px-2 py-1 text-end text-xs text-[var(--muted)] tabular-nums">{r + 1}</td>
                {view.head.map((_, c) => {
                  const next = changes.get(`${r}:${c}`), cell = view.sheet[view.enc({ r, c })];
                  return <td key={c} className={`max-w-[22rem] truncate border-b border-s border-[var(--line)] px-3 py-1 ${next !== undefined ? "font-semibold" : ""}`} style={next !== undefined ? { background: "color-mix(in srgb, var(--tool) 16%, transparent)" } : undefined}>{next ?? cell?.w ?? cellText(cell?.v)}</td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      </Fold>
      {view.last - 1 > SHOW && <p className="text-muted text-sm">The preview shows the first {SHOW} rows. The download has every row.</p>}
      <ErrorNote>{job.error}</ErrorNote>
      <div><button type="button" className="btn btn-primary" disabled={!changes.size || job.busy} onClick={download}><Icon name="download" size={17} /> Download Excel</button></div>
    </div>
  );
}
