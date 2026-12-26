"use client";

// Power Query and pivot style tools. Every one opens files, shows the new table as you choose, and downloads it.
import { useMemo, useState } from "react";
import { Dropzone, ErrorNote, Field, FileList, Panel, ResultCard, Segmented, Toggle, useJob } from "../../kit.jsx";
import { uid } from "../../utils.js";
import { ANY_ACCEPT, bookBlob, isSheetFile, loadXlsx, readSheets, safeName, sheetFromRows } from "./excel-tools.jsx";
import { ExampleLink, Fold, SheetTable } from "./shared.jsx";
import { cellText, guessCell, stem, toCsv } from "@/lib/qubit/office.js";
import { OPS, TESTS, append, filterRows, groupBy, mergeTables, pivot, removeDuplicates, unpivot } from "@/lib/qubit/power-query.js";

const SALES = [["Month", "City", "Item", "Amount"], ["Jan", "Pune", "Bottle", 450], ["Jan", "Delhi", "Bag", 120], ["Jan", "Pune", "Bag", 240], ["Feb", "Pune", "Bottle", 900], ["Feb", "Delhi", "Lamp", 899], ["Feb", "Delhi", "Bag", 120]];
const SAMPLES = {
  sales: [["sales.csv", SALES]],
  append: [["january.csv", SALES.slice(0, 4)], ["february.csv", [SALES[0], ...SALES.slice(4)]]],
  merge: [["sales.csv", SALES], ["prices.csv", [["Item", "Supplier", "Cost"], ["Bottle", "Acme", 300], ["Bag", "Jute Co", 70], ["Lamp", "Bright", 600]]]],
  wide: [["by-month.csv", [["Product", "City", "Jan", "Feb", "Mar"], ["Bottle", "Pune", 450, 900, 450], ["Bag", "Delhi", 120, 120, 240]]]],
};

/** The files the visitor gave, each read into its sheets, with numbers as numbers. */
function useTables() {
  const job = useJob();
  const [items, setItems] = useState([]);
  const add = (files) => job.run(async () => {
    const read = [];
    for (const file of files) {
      const { sheets } = await readSheets(file);
      for (const s of sheets) if (s.rows.length) read.push({ id: uid(), file, label: sheets.length > 1 ? `${file.name} / ${s.name}` : file.name, rows: s.rows.map((r) => r.map(guessCell)) });
    }
    setItems((l) => [...l, ...read]);
  });
  const example = (kind) => { setItems([]); add(SAMPLES[kind].map(([name, rows]) => new File([toCsv(rows)], name, { type: "text/csv" }))); };
  return { items, setItems, add, example, job };
}

function Files({ t, sample, title, many }) {
  const { items, setItems, add, example, job } = t;
  return (
    <>
      {(many || !items.length) && <Dropzone accept={ANY_ACCEPT} multiple={many} filter={isSheetFile} onFiles={add} icon="grid" title={job.busy ? "Opening…" : title} hint="Excel, OpenDocument or CSV. Every sheet is read." compact={items.length > 0} />}
      <ErrorNote>{job.error}</ErrorNote>
      {!items.length && <ExampleLink onClick={() => example(sample)} />}
      {items.length > 0 && (
        <>
          <FileList items={items.map((x) => ({ id: x.id, file: { name: x.label, size: x.file.size, type: x.file.type } }))} onRemove={(i) => setItems((l) => l.filter((_, k) => k !== i))} />
          <div><button type="button" className="btn btn-ghost btn-sm" onClick={() => setItems([])}>Remove all files</button></div>
        </>
      )}
    </>
  );
}

function Out({ rows, name }) {
  const job = useJob();
  const [result, setResult] = useState(null);
  const make = (kind) => job.run(async () => {
    if (kind === "csv") { setResult({ rows, files: [{ name: `${name}.csv`, blob: new Blob(["\ufeff", toCsv(rows.map((r) => r.map(cellText)))], { type: "text/csv;charset=utf-8" }) }] }); return; }
    const XLSX = await loadXlsx(), wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, sheetFromRows(XLSX, rows), "Result");
    setResult({ rows, files: [{ name: `${name}.xlsx`, blob: bookBlob(XLSX, wb) }] });
  });
  return (
    <div className="grid gap-4">
      <p role="status" className="font-semibold">Result: {(rows.length - 1).toLocaleString()} rows, {rows[0].length} columns</p>
      <Fold what="result"><SheetTable rows={rows} label="Result" /></Fold>
      <ErrorNote>{job.error}</ErrorNote>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-primary" disabled={job.busy} onClick={() => make("xlsx")}>Make Excel file</button>
        <button type="button" className="btn btn-soft" disabled={job.busy} onClick={() => make("csv")}>Make CSV file</button>
      </div>
      {/* A file made before the last change is not offered. */}
      {result?.rows === rows && <ResultCard title="Your file is ready" files={result.files} onReset={() => setResult(null)} />}
    </div>
  );
}

const names = (rows) => Array.from({ length: Math.max(0, ...rows.map((r) => r.length)) }, (_, i) => cellText(rows[0]?.[i]) || `Column ${i + 1}`);
function Column({ label, rows, value, onChange, none }) {
  return (
    <Field label={label}>
      <select className="input" aria-label={label} value={value} onChange={(e) => onChange(Number(e.target.value))}>
        {none && <option value={-1}>{none}</option>}
        {names(rows).map((n, i) => <option key={i} value={i}>{n}</option>)}
      </select>
    </Field>
  );
}
function Ticks({ rows, chosen, onChange }) {
  return <div className="flex flex-wrap gap-x-5 gap-y-2">{names(rows).map((n, i) => <Toggle key={i} checked={chosen.has(i)} onChange={() => { const next = new Set(chosen); if (!next.delete(i)) next.add(i); onChange(next); }}>{n}</Toggle>)}</div>;
}
const pick = (n, fallback, width) => (n !== null && n < width ? n : Math.min(fallback, width - 1));

/** One table in, one table out. */
function One({ sample = "sales", title = "Drop your Excel file here", name, options, children }) {
  const t = useTables(), [at, setAt] = useState(0);
  const item = t.items[at] || t.items[0];
  return (
    <div className="grid gap-5">
      <Files t={t} sample={sample} title={title} />
      {item && (
        <>
          {t.items.length > 1 && <Field label="Table"><select className="input" aria-label="Table" value={t.items[at] ? at : 0} onChange={(e) => setAt(Number(e.target.value))}>{t.items.map((x, i) => <option key={x.id} value={i}>{x.label}</option>)}</select></Field>}
          <Fold><SheetTable rows={item.rows} /></Fold>
          <Step key={item.id} rows={item.rows} name={`${safeName(stem(item.file.name))}-${name}`} options={options}>{children}</Step>
        </>
      )}
    </div>
  );
}
function Step({ rows, name, options, children }) {
  const [o, setO] = useState(options);
  const width = names(rows).length, set = (p) => setO((x) => ({ ...x, ...p }));
  const { panel, out } = children({ rows, o, set, width });
  return (
    <>
      <Panel title="Choose"><div className="grid gap-4">{panel}</div></Panel>
      <Out rows={out} name={name} />
    </>
  );
}

export function ExcelPivot() {
  return (
    <One name="pivot" options={{ down: null, across: null, value: null, op: "sum" }}>
      {({ rows, o, set, width }) => {
        const down = pick(o.down, 1, width), across = o.across === -1 ? -1 : pick(o.across, 2, width), value = pick(o.value, width - 1, width);
        return {
          panel: (<>
            <Column label="Rows (down the side)" rows={rows} value={down} onChange={(v) => set({ down: v })} />
            <Column label="Columns (along the top)" rows={rows} value={across} onChange={(v) => set({ across: v })} none="(none)" />
            <Column label="Values" rows={rows} value={value} onChange={(v) => set({ value: v })} />
            <Segmented label="Work out" value={o.op} onChange={(op) => set({ op })} options={OPS.map(([v, l]) => ({ value: v, label: l }))} />
          </>),
          out: pivot(rows, down, across, value, o.op),
        };
      }}
    </One>
  );
}
export function ExcelGroupBy() {
  return (
    <One name="grouped" options={{ by: null, value: null, op: "sum" }}>
      {({ rows, o, set, width }) => {
        const by = pick(o.by, 1, width), value = pick(o.value, width - 1, width);
        return {
          panel: (<>
            <Column label="Group by" rows={rows} value={by} onChange={(v) => set({ by: v })} />
            <Column label="Values" rows={rows} value={value} onChange={(v) => set({ value: v })} />
            <Segmented label="Work out" value={o.op} onChange={(op) => set({ op })} options={OPS.map(([v, l]) => ({ value: v, label: l }))} />
          </>),
          out: groupBy(rows, by, value, o.op),
        };
      }}
    </One>
  );
}
export function ExcelUnpivot() {
  return (
    <One sample="wide" name="unpivoted" options={{ keep: new Set([0, 1]) }}>
      {({ rows, o, set, width }) => ({
        panel: (<><p className="text-sm">Tick the columns to keep. All the others become rows.</p><Ticks rows={rows} chosen={o.keep} onChange={(keep) => set({ keep })} /></>),
        out: unpivot(rows, [...o.keep].filter((i) => i < width).sort((a, b) => a - b)),
      })}
    </One>
  );
}
export function ExcelFilterClean() {
  return (
    <One name="filtered" options={{ col: null, how: "contains", text: "", dedupe: false, hidden: new Set() }}>
      {({ rows, o, set, width }) => {
        const col = pick(o.col, 1, width), needsText = !["filled", "empty"].includes(o.how);
        let out = !needsText || o.text.trim() ? filterRows(rows, col, o.how, o.text) : rows;
        const shown = names(rows).map((_, i) => i).filter((i) => !o.hidden.has(i));
        out = out.map((r) => shown.map((i) => r[i] ?? ""));
        if (o.dedupe) out = removeDuplicates(out);
        return {
          panel: (<>
            <Column label="Keep rows where" rows={rows} value={col} onChange={(v) => set({ col: v })} />
            <Field label="Test"><select className="input" aria-label="Test" value={o.how} onChange={(e) => set({ how: e.target.value })}>{TESTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></Field>
            {needsText && <Field label="Text or number"><input className="input" aria-label="Text or number" value={o.text} onChange={(e) => set({ text: e.target.value })} /></Field>}
            <Toggle checked={o.dedupe} onChange={(dedupe) => set({ dedupe })}>Remove repeated rows</Toggle>
            <p className="text-sm">Columns to leave out:</p>
            <Ticks rows={rows} chosen={o.hidden} onChange={(hidden) => { if (hidden.size < width) set({ hidden }); }} />
          </>),
          out,
        };
      }}
    </One>
  );
}

export function ExcelAppend() {
  const t = useTables();
  const out = useMemo(() => (t.items.length > 1 ? append(t.items.map((x) => x.rows)) : null), [t.items]);
  return (
    <div className="grid gap-5">
      <Files t={t} sample="append" title="Drop the files to stack" many />
      {t.items.length === 1 && <p className="card p-5 text-sm">Add one more file or a file with more sheets.</p>}
      {out && <Out rows={out} name="appended" />}
    </div>
  );
}

export function ExcelMergeTables() {
  const t = useTables(), [a, b] = t.items;
  const [o, setO] = useState({ left: null, right: null, only: false });
  const lw = a ? names(a.rows).length : 1, rw = b ? names(b.rows).length : 1;
  // Start with the first column name the two tables share.
  const shared = a && b ? names(a.rows).findIndex((n) => names(b.rows).some((m) => m.toLowerCase() === n.toLowerCase())) : -1;
  const left = pick(o.left, Math.max(0, shared), lw);
  const right = pick(o.right, Math.max(0, b ? names(b.rows).findIndex((m) => m.toLowerCase() === names(a.rows)[left].toLowerCase()) : 0), rw);
  return (
    <div className="grid gap-5">
      <Files t={t} sample="merge" title="Drop the two tables to merge" many />
      {a && !b && <p className="card p-5 text-sm">Add the second table: the one to look things up in.</p>}
      {a && b && (
        <>
          <Fold><div className="grid gap-3"><p className="text-sm font-semibold">First: {a.label}</p><SheetTable rows={a.rows} label="First table" /><p className="text-sm font-semibold">Second: {b.label}</p><SheetTable rows={b.rows} label="Second table" /></div></Fold>
          <Panel title="Match rows">
            <div className="grid gap-4">
              <Column label="Column in the first table" rows={a.rows} value={left} onChange={(v) => setO({ ...o, left: v })} />
              <Column label="Same thing in the second table" rows={b.rows} value={right} onChange={(v) => setO({ ...o, right: v })} />
              <Toggle checked={o.only} onChange={(only) => setO({ ...o, only })}>Keep only the rows that match</Toggle>
            </div>
          </Panel>
          <Out rows={mergeTables(a.rows, b.rows, left, right, o.only)} name="merged-tables" />
        </>
      )}
    </div>
  );
}
