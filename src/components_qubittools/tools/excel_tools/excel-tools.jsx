"use client";

import Result from "../../Result.jsx";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Icon from "@/components/Icon";
import { ActionBar, CopyButton, Dropzone, ErrorNote, Field, FileList, Panel, ResultCard, Segmented, Toggle, moveItem, textareaCls, useJob } from "../../kit.jsx";
import { loadScript, readBytes, saveBlob, uid } from "../../utils.js";
import { formatBytes } from "@/lib/qubit/image-math.js";
import { makeZip } from "@/lib/qubit/zip.js";
import { splitSheet } from "@/lib/qubit/xlsx-split.js";
import { ExampleLink, Fold, SheetTable, exampleFile } from "./shared.jsx";
import {
  DELIMITERS, cellText, detectDelimiter, guessCell, objectsToRows, parseCsv, rowsToObjects, stackRows, stem, toCsv, uniqueSheetName,
} from "@/lib/qubit/office.js";

// The seven Excel tools. SheetJS (a self-hosted file in /vendor/qubit) is loaded only when one of them opens.
// Files are read and written in the browser; nothing is uploaded.

let xlLib = null;
export function loadXlsx() {
  xlLib ||= (async () => {
    if (!window.XLSX) await loadScript("/vendor/qubit/xlsx.full.min.js");
    return window.XLSX;
  })().catch((e) => { xlLib = null; throw e; });
  return xlLib;
}

const MAX_BYTES = 60 * 1024 * 1024;
const isCsv = (f) => /\.(csv|tsv|txt)$/i.test(f.name) || /^text\/(csv|plain|tab-separated-values)$/.test(f.type);
const isBook = (f) => /\.(xlsx|xlsm|xlsb|xls|ods)$/i.test(f.name);
export const isSheetFile = (f) => isBook(f) || isCsv(f);
const BOOK_ACCEPT = ".xlsx,.xlsm,.xlsb,.xls,.ods";
export const ANY_ACCEPT = `${BOOK_ACCEPT},.csv,.tsv,.txt`;
const XLSX_MIME = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

/** One file -> { sheets: [{ name, rows }], wb, XLSX }. Excel files go through SheetJS; CSV text is parsed here so accents survive. */
export async function readSheets(file) {
  if (file.size > MAX_BYTES) throw new Error(`"${file.name}" is larger than ${formatBytes(MAX_BYTES)}, which is too big to open in a browser tab.`);
  if (isCsv(file) && !isBook(file)) {
    const text = await file.text();
    return { sheets: [{ name: uniqueSheetName(stem(file.name)), rows: parseCsv(text, detectDelimiter(text)) }], wb: null, XLSX: null };
  }
  const XLSX = await loadXlsx();
  let wb;
  try {
    wb = XLSX.read(await readBytes(file), { type: "array", cellDates: true });
    if (!wb.SheetNames.length) throw new Error("empty");
  } catch {
    throw new Error(`"${file.name}" could not be read. Is it a valid Excel file? Password-protected files cannot be opened here.`);
  }
  const sheets = wb.SheetNames.map((name) => ({ name, rows: XLSX.utils.sheet_to_json(wb.Sheets[name], { header: 1, raw: true, defval: "", blankrows: false }) }));
  return { sheets, wb, XLSX };
}

const autoWidths = (rows) => {
  const n = Math.max(0, ...rows.slice(0, 200).map((r) => r.length));
  return Array.from({ length: n }, (_, c) => ({ wch: Math.min(50, Math.max(8, ...rows.slice(0, 200).map((r) => cellText(r[c]).length + 2))) }));
};
export const sheetFromRows = (XLSX, rows) => {
  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws["!cols"] = autoWidths(rows);
  return ws;
};
export const bookBlob = (XLSX, wb) => new Blob([XLSX.write(wb, { bookType: "xlsx", type: "array", compression: true })], { type: XLSX_MIME });
const unique = (name, used) => {
  const dot = name.lastIndexOf(".");
  const [base, ext] = dot > 0 ? [name.slice(0, dot), name.slice(dot)] : [name, ""];
  let out = name;
  for (let n = 2; used.has(out.toLowerCase()); n++) out = `${base} (${n})${ext}`;
  used.add(out.toLowerCase());
  return out;
};
export const safeName = (s) => String(s).replace(/[\\/:*?"<>|\u0000-\u001f]+/g, "-").trim() || "sheet";
const bytesOf = (text, bom) => new TextEncoder().encode(bom ? `﻿${text}` : text);

/** Opens one file and keeps its sheets. */
export function useBook() {
  const { busy, error, setError, run } = useJob();
  const [book, setBook] = useState(null);
  const load = useCallback(async (file) => {
    const r = await run(() => readSheets(file));
    if (r) setBook({ file, ...r });
  }, [run]);
  return { book, load, reset: () => { setBook(null); setError(""); }, busy, error, setError };
}

export function BookDrop({ b, accept, title = "Drop your Excel file here", hint, children }) {
  if (b.book) return null;
  return (
    <div className="grid gap-3">
      <ErrorNote>{b.error}</ErrorNote>
      <Dropzone multiple={false} accept={accept} filter={accept === BOOK_ACCEPT ? isBook : isSheetFile} onFiles={(f) => b.load(f[0])} title={b.busy ? "Opening your file…" : title} hint={hint || "Excel (.xlsx, .xls, .xlsm, .xlsb) or OpenDocument (.ods)."} icon="grid" />
      <ExampleLink onClick={() => b.load(exampleFile())} />
      {children}
    </div>
  );
}

export function FileBar({ b }) {
  const { file, sheets } = b.book;
  const rows = sheets.reduce((n, s) => n + s.rows.length, 0);
  return (
    <div className="card flex flex-wrap items-center gap-3 p-3">
      <span aria-hidden className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-white" style={{ background: "var(--tool)" }}><Icon name="grid" size={20} /></span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{file.name}</p>
        <p className="text-muted text-xs">{formatBytes(file.size)} · {sheets.length} sheet{sheets.length === 1 ? "" : "s"} · {rows.toLocaleString()} row{rows === 1 ? "" : "s"}</p>
      </div>
      <button type="button" className="btn btn-ghost btn-sm" onClick={b.reset}>Remove file</button>
    </div>
  );
}

export function SheetPicker({ sheets, value, onChange, all }) {
  if (sheets.length < 2 && !all) return null;
  const options = [...sheets.map((s, i) => ({ value: String(i), label: s.name })), ...(all ? [{ value: "all", label: "All sheets (ZIP)" }] : [])];
  return (
    <Field label="Sheet">
      {options.length <= 8
        ? <Segmented label="Sheet" value={value} onChange={onChange} options={options} />
        : <select className="input" value={value} onChange={(e) => onChange(e.target.value)} aria-label="Sheet">{options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>}
    </Field>
  );
}

// ---- Excel to CSV ------------------------------------------------------------------------------------------------------

export function ExcelToCsv() {
  const b = useBook();
  const job = useJob();
  const [pick, setPick] = useState("0");
  const [delim, setDelim] = useState(",");
  const [bom, setBom] = useState(true);
  const [result, setResult] = useState(null);
  const go = () => job.run(async () => {
    const { file, sheets } = b.book;
    const base = safeName(stem(file.name));
    const csvOf = (s) => toCsv(s.rows, delim);
    const ext = delim === "\t" ? "tsv" : "csv";
    if (pick === "all" && sheets.length > 1) {
      const used = new Set();
      const zip = makeZip(sheets.map((s) => ({ name: unique(`${base} - ${safeName(s.name)}.${ext}`, used), data: bytesOf(csvOf(s), bom) })));
      setResult([{ name: `${base} csv files.zip`, blob: new Blob([zip], { type: "application/zip" }), extra: `${sheets.length} sheets` }]);
    } else {
      const s = sheets[Number(pick) || 0];
      setResult([{ name: sheets.length > 1 ? `${base} - ${safeName(s.name)}.${ext}` : `${base}.${ext}`, blob: new Blob([bytesOf(csvOf(s), bom)], { type: "text/csv" }), extra: `${s.rows.length.toLocaleString()} rows` }]);
    }
  });
  return (
    <div className="grid gap-5">
      <BookDrop b={b} accept={BOOK_ACCEPT} />
      {b.book && (
        <>
          <FileBar b={b} />
          <Fold><SheetTable rows={(b.book.sheets[Number(pick)] || b.book.sheets[0]).rows} /></Fold>
          <Panel title="Options">
            <div className="grid gap-4">
              <SheetPicker sheets={b.book.sheets} value={pick} onChange={(v) => { setPick(v); setResult(null); }} all />
              <Field label="Separator"><Segmented label="Separator" value={delim} onChange={(v) => { setDelim(v); setResult(null); }} options={DELIMITERS.slice(0, 3)} /></Field>
              <Toggle checked={bom} onChange={(v) => { setBom(v); setResult(null); }}>Keep accents and symbols correct when opened in Excel (UTF-8 with BOM)</Toggle>
            </div>
          </Panel>
          <ErrorNote>{job.error}</ErrorNote>
          <ActionBar onClick={go} busy={job.busy}>Convert to CSV</ActionBar>
          {result && <ResultCard title="Your CSV is ready" files={result} onReset={() => setResult(null)} />}
        </>
      )}
    </div>
  );
}

const EXAMPLE_CSV = [["sales.csv", "Item,City,Amount\nSteel bottle,Pune,450\nCotton bag,Bhopal,120\n"], ["staff.csv", "Name,Role\nAsha Verma,Manager\nRavi Kumar,Sales\n"]];
const EXAMPLE_JSON = JSON.stringify([{ name: "Asha", city: "Pune", amount: 450 }, { name: "Ravi", city: "Delhi", amount: 120 }], null, 2);

function RemoveAll({ onClick }) {
  return <div><button type="button" className="btn btn-ghost btn-sm" onClick={onClick}>Remove all files</button></div>;
}

/** The first sheet of one of the chosen files. */
function FilePreview({ items }) {
  const [at, setAt] = useState(0), [seen, setSeen] = useState({});
  const file = (items[at] || items[0]).file;
  useEffect(() => {
    let on = true;
    readSheets(file).then((r) => { if (on) setSeen({ file, rows: r.sheets[0].rows }); }, (e) => { if (on) setSeen({ file, error: e.message }); });
    return () => { on = false; };
  }, [file]);
  return (
    <Fold>
      {items.length > 1 && <select className="input" aria-label="File to look at" value={items[at] ? at : 0} onChange={(e) => setAt(Number(e.target.value))}>{items.map((x, i) => <option key={x.id} value={i}>{x.file.name}</option>)}</select>}
      {seen.file === file && (seen.error ? <ErrorNote>{seen.error}</ErrorNote> : <SheetTable rows={seen.rows} label={`Preview of ${file.name}`} />)}
    </Fold>
  );
}

// ---- CSV to Excel ------------------------------------------------------------------------------------------------------

export function CsvToExcel() {
  const job = useJob();
  const [items, setItems] = useState([]);
  const [delim, setDelim] = useState("auto");
  const [numbers, setNumbers] = useState(true);
  const [result, setResult] = useState(null);
  const add = (files) => { setItems((l) => [...l, ...files.map((file) => ({ id: uid(), file }))]); setResult(null); };
  const go = () => job.run(async () => {
    const XLSX = await loadXlsx();
    const wb = XLSX.utils.book_new();
    const names = [];
    for (const { file } of items) {
      const text = await file.text();
      const d = delim === "auto" ? detectDelimiter(text) : delim;
      let rows = parseCsv(text, d);
      if (numbers) rows = rows.map((r) => r.map(guessCell));
      const name = uniqueSheetName(stem(file.name), names);
      names.push(name);
      XLSX.utils.book_append_sheet(wb, sheetFromRows(XLSX, rows), name);
    }
    setResult([{ name: `${items.length === 1 ? safeName(stem(items[0].file.name)) : "workbook"}.xlsx`, blob: bookBlob(XLSX, wb), extra: `${items.length} sheet${items.length === 1 ? "" : "s"}` }]);
  });
  return (
    <div className="grid gap-5">
      <Dropzone accept=".csv,.tsv,.txt,text/csv,text/plain" filter={isCsv} onFiles={add} title="Drop your CSV files here" hint="One or more files. Each CSV becomes its own sheet. Commas, semicolons, tabs and pipes are all understood." icon="grid" compact={items.length > 0} />
      {!items.length && <ExampleLink onClick={() => add(EXAMPLE_CSV.map(([n, t]) => new File([t], n, { type: "text/csv" })))} />}
      {items.length > 0 && (
        <>
          <FileList items={items} onMove={(i, d) => { setItems((l) => moveItem(l, i, d)); setResult(null); }} onRemove={(i) => { setItems((l) => l.filter((_, k) => k !== i)); setResult(null); }} />
          <RemoveAll onClick={() => { setItems([]); setResult(null); }} />
          <FilePreview items={items} />
          <Panel title="Options">
            <div className="grid gap-4">
              <Field label="Separator"><Segmented label="Separator" value={delim} onChange={(v) => { setDelim(v); setResult(null); }} options={[{ value: "auto", label: "Detect" }, ...DELIMITERS]} /></Field>
              <Toggle checked={numbers} onChange={(v) => { setNumbers(v); setResult(null); }}>Turn numbers into real numbers (so Excel can add them up). Codes like 007 stay as text.</Toggle>
            </div>
          </Panel>
          <ErrorNote>{job.error}</ErrorNote>
          <ActionBar onClick={go} busy={job.busy}>Make Excel file</ActionBar>
        </>
      )}
      {result && <ResultCard title="Your Excel file is ready" files={result} onReset={() => { setResult(null); setItems([]); }} />}
    </div>
  );
}

// ---- Excel to JSON -----------------------------------------------------------------------------------------------------

const SHOW_CHARS = 300_000;

export function ExcelToJson() {
  const b = useBook();
  const [pick, setPick] = useState("0");
  const [header, setHeader] = useState(true);
  const [pretty, setPretty] = useState(true);
  const json = useMemo(() => {
    if (!b.book) return "";
    const rows = b.book.sheets[Number(pick) || 0].rows.map((r) => r.map((v) => (v instanceof Date ? cellText(v) : v)));
    const data = rowsToObjects(rows, header);
    return JSON.stringify(data, null, pretty ? 2 : 0);
  }, [b.book, pick, header, pretty]);
  const name = b.book ? `${safeName(stem(b.book.file.name))}${b.book.sheets.length > 1 ? ` - ${safeName(b.book.sheets[Number(pick) || 0].name)}` : ""}.json` : "data.json";
  return (
    <div className="grid gap-5">
      <BookDrop b={b} accept={BOOK_ACCEPT} />
      {b.book && (
        <>
          <FileBar b={b} />
          <Fold><SheetTable rows={(b.book.sheets[Number(pick)] || b.book.sheets[0]).rows} /></Fold>
          <Panel title="Options">
            <div className="grid gap-4">
              <SheetPicker sheets={b.book.sheets} value={pick} onChange={setPick} />
              <div className="flex flex-wrap gap-x-6 gap-y-2">
                <Toggle checked={header} onChange={setHeader}>First row has the column names</Toggle>
                <Toggle checked={pretty} onChange={setPretty}>Pretty print</Toggle>
              </div>
            </div>
          </Panel>
          <Result title="JSON">
            <textarea className={`${textareaCls} qt-bare`} style={{ minHeight: 320 }} readOnly value={json.length > SHOW_CHARS ? `${json.slice(0, SHOW_CHARS)}\n…` : json} aria-label="JSON" />
            <p className="text-muted text-sm">{json.length > SHOW_CHARS ? "Only the start is shown here because it is long. Copy and Download give you all of it." : "Empty cells become null."}</p>
          </Result>
          <div className="flex flex-wrap gap-2">
            <CopyButton text={json} label="Copy JSON" />
            <button type="button" className="btn btn-primary btn-sm" onClick={() => saveBlob(new Blob([json], { type: "application/json" }), name)}>Download .json</button>
          </div>
        </>
      )}
    </div>
  );
}

// ---- JSON to Excel -----------------------------------------------------------------------------------------------------

/** JSON text -> [{ name, rows }]. An array is one sheet; an object whose values are arrays is one sheet per key. */
function jsonSheets(text) {
  let data;
  try { data = JSON.parse(text); } catch { throw new Error("That is not valid JSON. Check for a missing comma, quote or bracket."); }
  if (Array.isArray(data)) return [{ name: "Sheet1", rows: objectsToRows(data) }];
  if (data && typeof data === "object") {
    const keys = Object.keys(data).filter((k) => Array.isArray(data[k]) && data[k].length);
    if (keys.length) { const used = []; return keys.map((k) => { const name = uniqueSheetName(k, used); used.push(name); return { name, rows: objectsToRows(data[k]) }; }); }
  }
  throw new Error("Use a JSON array, for example [{\"name\": \"Asha\", \"age\": 30}], or an object whose values are arrays.");
}

export function JsonToExcel() {
  const job = useJob();
  const [text, setText] = useState("");
  const [name, setName] = useState("data");
  const [result, setResult] = useState(null);
  const file = useRef(null);
  const preview = useMemo(() => { try { return text.trim() ? { sheets: jsonSheets(text) } : null; } catch (e) { return { error: e.message }; } }, [text]);
  const go = () => job.run(async () => {
    const XLSX = await loadXlsx();
    const wb = XLSX.utils.book_new();
    for (const s of jsonSheets(text)) XLSX.utils.book_append_sheet(wb, sheetFromRows(XLSX, s.rows), s.name);
    setResult([{ name: `${safeName(name)}.xlsx`, blob: bookBlob(XLSX, wb) }]);
  });
  return (
    <div className="grid gap-5">
      <Field label="Your JSON" hint="Paste an array of objects, or open a .json file.">
        <textarea className={textareaCls} style={{ minHeight: 280 }} value={text} onChange={(e) => { setText(e.target.value); setResult(null); }} placeholder={'[\n  { "name": "Asha", "city": "Pune" },\n  { "name": "Ravi", "city": "Delhi" }\n]'} aria-label="JSON" spellCheck={false} />
      </Field>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => file.current?.click()}>Open a .json file</button>
        <input ref={file} type="file" hidden accept=".json,application/json,text/plain" onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f && f.size < 20_000_000) { setText(await f.text()); setName(stem(f.name)); setResult(null); } }} />
        <button type="button" className="btn btn-ghost btn-sm" disabled={!text} onClick={() => { setText(""); setName("data"); setResult(null); }}>Remove</button>
        <button type="button" className="btn btn-soft btn-sm" data-example onClick={() => { setText(EXAMPLE_JSON); setName("example"); setResult(null); }}>Load example</button>
      </div>
      {preview?.error && <ErrorNote>{preview.error}</ErrorNote>}
      {preview?.sheets && (
        <p className="text-muted text-sm" role="status">
          {preview.sheets.map((s) => `${s.name}: ${(s.rows.length - 1).toLocaleString()} row${s.rows.length === 2 ? "" : "s"}, ${s.rows[0].length} column${s.rows[0].length === 1 ? "" : "s"}`).join(" · ")}
        </p>
      )}
      {preview?.sheets && <Fold><SheetTable rows={preview.sheets[0].rows} /></Fold>}
      <Field label="File name"><input className="input" value={name} onChange={(e) => setName(e.target.value)} aria-label="File name" /></Field>
      <ErrorNote>{job.error}</ErrorNote>
      <ActionBar onClick={go} busy={job.busy} disabled={!preview?.sheets}>Make Excel file</ActionBar>
      {result && <ResultCard title="Your Excel file is ready" files={result} onReset={() => setResult(null)} />}
    </div>
  );
}

// ---- Excel viewer ------------------------------------------------------------------------------------------------------

const SHOW_ROWS = 500;
const colName = (i) => { let s = ""; for (let n = i + 1; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s; return s; };

export function ExcelViewer() {
  const b = useBook();
  const [pick, setPick] = useState(0);
  const [q, setQ] = useState("");
  const sheet = b.book?.sheets[pick];
  const view = useMemo(() => {
    if (!sheet) return { rows: [], total: 0, cols: 0 };
    const needle = q.trim().toLowerCase();
    const all = sheet.rows.map((r, i) => ({ r, n: i + 1 }));
    const hit = needle ? all.filter(({ r }) => r.some((v) => cellText(v).toLowerCase().includes(needle))) : all;
    return { rows: hit.slice(0, SHOW_ROWS), total: hit.length, cols: Math.max(0, ...sheet.rows.map((r) => r.length)) };
  }, [sheet, q]);
  return (
    <div className="grid gap-5">
      <BookDrop b={b} accept={ANY_ACCEPT} title="Drop a spreadsheet to look inside" hint="Excel, OpenDocument or CSV." />
      {b.book && (
        <>
          <FileBar b={b} />
          <div className="flex flex-wrap items-end gap-3">
            {b.book.sheets.length > 1 && (
              <div role="tablist" aria-label="Sheets" className="flex flex-wrap gap-2">
                {b.book.sheets.map((s, i) => (
                  <button key={s.name} type="button" role="tab" aria-selected={pick === i} data-active={pick === i} className="pill" onClick={() => { setPick(i); setQ(""); }}>{s.name}</button>
                ))}
              </div>
            )}
            <div className="ms-auto min-w-[14rem] flex-1 sm:max-w-xs">
              <input type="search" className="input w-full" placeholder="Find in this sheet" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Find in this sheet" />
            </div>
          </div>
          <p className="text-muted text-sm" role="status">
            {q.trim() ? `${view.total.toLocaleString()} matching row${view.total === 1 ? "" : "s"}` : `${view.total.toLocaleString()} row${view.total === 1 ? "" : "s"}, ${view.cols} column${view.cols === 1 ? "" : "s"}`}
            {view.total > SHOW_ROWS ? ` · showing the first ${SHOW_ROWS}` : ""}
          </p>
          <Fold>
          {view.rows.length ? (
            <div className="card max-h-[70vh] overflow-auto">
              <table className="w-full border-collapse text-sm">
                <thead className="sticky top-0 z-10 bg-[var(--surface-3)]">
                  <tr>
                    <th className="border-b border-[var(--line)] px-2 py-1.5 text-end text-xs font-semibold text-[var(--muted)]">#</th>
                    {Array.from({ length: view.cols }, (_, c) => <th key={c} className="border-b border-s border-[var(--line)] px-3 py-1.5 text-start text-xs font-semibold text-[var(--muted)]">{colName(c)}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {view.rows.map(({ r, n }) => (
                    <tr key={n} className="odd:bg-[var(--surface-2)]">
                      <td className="border-b border-[var(--line)] px-2 py-1 text-end text-xs text-[var(--muted)] tabular-nums">{n}</td>
                      {Array.from({ length: view.cols }, (_, c) => (
                        <td key={c} className={`max-w-[22rem] truncate border-b border-s border-[var(--line)] px-3 py-1 ${typeof r[c] === "number" ? "text-end tabular-nums" : ""}`} title={cellText(r[c])}>{cellText(r[c])}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <p className="text-muted card p-5 text-sm">{q.trim() ? "No rows match that." : "This sheet is empty."}</p>}
          </Fold>
        </>
      )}
    </div>
  );
}

// ---- Merge Excel files -------------------------------------------------------------------------------------------------

export function MergeExcel() {
  const job = useJob();
  const [items, setItems] = useState([]);
  const [mode, setMode] = useState("sheets");
  const [header, setHeader] = useState(true);
  const [source, setSource] = useState(false);
  const [result, setResult] = useState(null);
  const touch = () => setResult(null);
  const go = () => job.run(async () => {
    const XLSX = await loadXlsx();
    const books = [];
    for (const { file } of items) books.push({ file, ...(await readSheets(file)) });
    const out = XLSX.utils.book_new();
    let note;
    if (mode === "sheets") {
      const names = [];
      let count = 0;
      for (const { file, sheets, wb } of books) {
        for (const s of sheets) {
          const label = books.length > 1 ? (sheets.length > 1 ? `${stem(file.name)} - ${s.name}` : stem(file.name)) : s.name;
          const name = uniqueSheetName(label.length > 31 && sheets.length > 1 ? `${stem(file.name).slice(0, 12)} - ${s.name}` : label, names);
          names.push(name);
          XLSX.utils.book_append_sheet(out, wb ? wb.Sheets[s.name] : sheetFromRows(XLSX, s.rows), name);
          count++;
        }
      }
      note = `${count} sheet${count === 1 ? "" : "s"} from ${books.length} file${books.length === 1 ? "" : "s"}`;
    } else {
      const tables = books.flatMap(({ file, sheets }) => sheets.map((s) => (source ? s.rows.map((r, i) => (i === 0 && header ? [...r, "Source"] : [...r, `${stem(file.name)}${sheets.length > 1 ? ` / ${s.name}` : ""}`])) : s.rows)));
      const rows = stackRows(tables, header);
      XLSX.utils.book_append_sheet(out, sheetFromRows(XLSX, rows), "Merged");
      note = `${Math.max(0, rows.length - (header ? 1 : 0)).toLocaleString()} data rows in one sheet`;
    }
    setResult([{ name: "merged.xlsx", blob: bookBlob(XLSX, out), extra: note }]);
  });
  return (
    <div className="grid gap-5">
      <Dropzone accept={ANY_ACCEPT} filter={isSheetFile} onFiles={(f) => { setItems((l) => [...l, ...f.map((file) => ({ id: uid(), file }))]); touch(); }} title="Drop the files you want to combine" hint="Two or more Excel or CSV files." icon="grid" compact={items.length > 0} />
      {!items.length && <ExampleLink onClick={() => { setItems(["shop-a.xlsx", "shop-b.xlsx"].map((n) => ({ id: uid(), file: exampleFile(n) }))); touch(); }} />}
      {items.length > 0 && (
        <>
          <FileList items={items} onMove={(i, d) => { setItems((l) => moveItem(l, i, d)); touch(); }} onRemove={(i) => { setItems((l) => l.filter((_, k) => k !== i)); touch(); }} />
          <RemoveAll onClick={() => { setItems([]); touch(); }} />
          <FilePreview items={items} />
          <Panel title="How to combine">
            <div className="grid gap-4">
              <Segmented label="How to combine" value={mode} onChange={(v) => { setMode(v); touch(); }} options={[{ value: "sheets", label: "Every sheet in one workbook" }, { value: "stack", label: "Stack all rows in one sheet" }]} />
              {mode === "stack" && (
                <div className="flex flex-wrap gap-x-6 gap-y-2">
                  <Toggle checked={header} onChange={(v) => { setHeader(v); touch(); }}>First row is a header (keep it once)</Toggle>
                  <Toggle checked={source} onChange={(v) => { setSource(v); touch(); }}>Add a Source column with the file name</Toggle>
                </div>
              )}
              <p className="text-muted text-xs">{mode === "sheets" ? "Sheets keep their formatting. Sheets with the same name are numbered." : "Only the values are copied. Use this when the files share the same columns."}</p>
            </div>
          </Panel>
          <ErrorNote>{job.error}</ErrorNote>
          <ActionBar onClick={go} busy={job.busy} disabled={items.length < 2}>{items.length < 2 ? "Add one more file" : "Merge files"}</ActionBar>
        </>
      )}
      {result && <ResultCard title="Your merged file is ready" files={result} onReset={() => { setResult(null); setItems([]); }} />}
    </div>
  );
}

// ---- Split Excel by sheet ----------------------------------------------------------------------------------------------

export function SplitExcel() {
  const b = useBook();
  const job = useJob();
  const [chosen, setChosen] = useState(null);
  const [result, setResult] = useState(null);
  const [look, setLook] = useState("0");
  const sheets = b.book?.sheets || [];
  const on = chosen || new Set(sheets.map((_, i) => i));
  const toggle = (i) => { const n = new Set(on); n.has(i) ? n.delete(i) : n.add(i); setChosen(n); setResult(null); };
  // .xlsx and .xlsm are split part by part, so colours, borders and the rest stay. Older kinds are written anew.
  const ext = /\.xlsm$/i.test(b.book?.file.name || "") ? "xlsm" : "xlsx", exact = /\.xls[xm]$/i.test(b.book?.file.name || "");
  const shown = sheets[Number(look)] || sheets[0];
  const go = () => job.run(async () => {
    const { file, wb } = b.book;
    const base = safeName(stem(file.name));
    const source = exact ? await readBytes(file) : null, XLSX = exact ? null : await loadXlsx();
    const used = new Set();
    const files = [];
    let frozen = 0;
    for (const [i, s] of sheets.entries()) {
      if (!on.has(i)) continue;
      let data;
      if (exact) { const r = await splitSheet(new Uint8Array(source), s.name); data = r.data; frozen += r.frozen; }
      else {
        const nb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(nb, wb.Sheets[s.name], uniqueSheetName(s.name));
        data = new Uint8Array(XLSX.write(nb, { bookType: "xlsx", type: "array", compression: true }));
      }
      files.push({ name: unique(`${base} - ${safeName(s.name)}.${ext}`, used), data });
    }
    const extra = frozen ? `${frozen} formula${frozen === 1 ? "" : "s"} reading another sheet kept as values` : "";
    if (files.length === 1) setResult([{ name: files[0].name, blob: new Blob([files[0].data], { type: XLSX_MIME }), extra }]);
    else setResult([{ name: `${base} sheets.zip`, blob: new Blob([makeZip(files)], { type: "application/zip" }), extra: [`${files.length} files`, extra].filter(Boolean).join(", ") }]);
  });
  return (
    <div className="grid gap-5">
      <BookDrop b={b} accept={BOOK_ACCEPT} title="Drop a workbook to split" hint="Every sheet becomes its own Excel file." />
      {b.book && (
        <>
          <FileBar b={b} />
          {!exact && <p className="card p-5 text-sm">This kind of file is written anew, so colours and borders are lost. To keep them, save it as .xlsx in Excel first.</p>}
          {shown && (
            <Fold>
              <div className="grid gap-3">
                <SheetPicker sheets={sheets} value={look} onChange={setLook} />
                <SheetTable rows={shown.rows} label={`Preview of ${shown.name}`} />
                <p className="text-muted text-xs">The preview shows the contents. Colours and borders are in the downloaded file.</p>
              </div>
            </Fold>
          )}
          {sheets.length < 2 ? <p className="card p-5 text-sm">This workbook has only one sheet, so there is nothing to split.</p> : (
            <>
              <Panel title="Sheets to save">
                <ul className="grid gap-2 sm:grid-cols-2">
                  {sheets.map((s, i) => (
                    <li key={s.name}><Toggle checked={on.has(i)} onChange={() => toggle(i)}>{s.name} <span className="text-muted text-xs">({s.rows.length.toLocaleString()} rows)</span></Toggle></li>
                  ))}
                </ul>
              </Panel>
              <ErrorNote>{job.error}</ErrorNote>
              <ActionBar onClick={go} busy={job.busy} disabled={!on.size}>Split into {on.size} file{on.size === 1 ? "" : "s"}</ActionBar>
            </>
          )}
          {result && <ResultCard title="Your files are ready" files={result} onReset={() => setResult(null)} />}
        </>
      )}
    </div>
  );
}
