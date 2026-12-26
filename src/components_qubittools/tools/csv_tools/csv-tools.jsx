"use client";

import { useMemo, useRef, useState } from "react";
import Icon from "@/components/Icon";
import {
  FILTER_OPS, SEPARATORS, SQL_DIALECTS, csvToJsonText, csvToSqlText, csvToXmlText, csvToYamlText, filterRows, jsonToCsvText, opNeedsValue,
  parseSqlInserts, readTable, removeDuplicates, removeEmpty, sortRows, sqlToCsvText, tableToCsv, validateCsv, xmlToCsvText, yamlToCsvText,
} from "@/lib/qubit/csv-tools.js";
import { CopyButton, ErrorNote, Field, Panel, Segmented, Toggle, textareaCls } from "../../kit.jsx";
import Result from "../../Result.jsx";
import { saveBlob } from "../../utils.js";

// All of these tools read and write CSV text in this browser. Nothing is uploaded.

const SAMPLE_CSV = 'name,city,age,joined\nAsha Verma,Jabalpur,30,2024-03-12\nRavi Kumar,"Pune, MH",25,2023-11-02\nMeera Shah,Delhi,,2024-01-20\nAman Singh,Jaipur,41,2022-07-08\nRavi Kumar,"Pune, MH",25,2023-11-02\n,,,\n';
const SAMPLE_MESSY = 'name ; city ;age\n  Asha Verma ;Jabalpur; 30\n"Ravi Kumar";"Pune, MH";25\n;;\nAman;Jaipur;41\n';
const SAMPLE_GAPS = 'name,city,age,notes\nAsha,Jabalpur,30,\n,,,\nRavi,Pune,25,\n  , ,  ,\nAman,Jaipur,41,\n';
const SAMPLE_BAD = 'id,name,note,id\n1,Asha,"likes ""chai"""\n2,Ravi,ok,2,extra\n3,"Meera,unfinished\n4,Aman,fine,4\n';
const SAMPLE_JSON = '[\n  {"name": "Asha Verma", "city": "Jabalpur", "age": 30, "skills": ["aws", "docker"]},\n  {"name": "Ravi Kumar", "city": "Pune", "age": 25, "address": {"pin": "411001"}}\n]';
const SAMPLE_XML = '<?xml version="1.0"?>\n<people>\n  <person id="1"><name>Asha Verma</name><city>Jabalpur</city></person>\n  <person id="2"><name>Ravi Kumar</name><city>Pune</city></person>\n</people>';
const SAMPLE_YAML = "- name: Asha Verma\n  city: Jabalpur\n  age: 30\n- name: Ravi Kumar\n  city: Pune\n  age: 25\n";
const SAMPLE_SQL = "CREATE TABLE people (id INT, name VARCHAR(40), city VARCHAR(40));\nINSERT INTO people (id, name, city) VALUES\n  (1, 'Asha Verma', 'Jabalpur'),\n  (2, 'Ravi Kumar', 'Pune, MH'),\n  (3, 'Meera O''Neil', NULL);\n";

const errText = (e) => String((e && e.message) || e);

// ───────────── shared pieces ─────────────
function SourceBox({ label, value, onChange, sample, accept = ".csv,.tsv,.txt,text/*", minHeight = 240, placeholder, hint, extra }) {
  const open = useRef(null);
  const onFile = async (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = "";
    if (f) onChange(await f.text());
  };
  return (
    <div className="grid content-start gap-2">
      <Field label={label} hint={hint}>
        <textarea className={textareaCls} style={{ minHeight }} value={value} onChange={(e) => onChange(e.target.value)} spellCheck={false} placeholder={placeholder} />
      </Field>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-soft btn-sm" onClick={() => onChange(sample)}>Try an example</button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => open.current && open.current.click()}>Open a file</button>
        <button type="button" className="btn btn-ghost btn-sm" disabled={!value} onClick={() => onChange("")}>Clear</button>
        {extra}
        <input ref={open} type="file" hidden accept={accept} onChange={onFile} />
      </div>
    </div>
  );
}

function SepSelect({ label = "Separator", value, onChange, auto = false, same = false }) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="font-semibold">{label}</span>
      <select className="input" value={value} onChange={(e) => onChange(e.target.value)} aria-label={label}>
        {auto && <option value="auto">Find it for me</option>}
        {same && <option value="same">Same as the input</option>}
        {SEPARATORS.map((s) => <option key={s.label} value={s.value}>{s.label}</option>)}
      </select>
    </label>
  );
}

const LINE_ENDINGS = [{ value: "lf", label: "LF (Mac, Linux)" }, { value: "crlf", label: "CRLF (Windows)" }];

function OutputBox({ label = "Result", text, fileName, mime = "text/plain", minHeight = 240 }) {
  const [bom, setBom] = useState(true);
  const isCsv = mime === "text/csv";
  return (
    <Result title={label} actions={<span className="flex flex-wrap items-center gap-2">
        <CopyButton text={text} label="Copy result" />
        <button type="button" className="btn btn-soft btn-sm" disabled={!text} onClick={() => saveBlob(new Blob([isCsv && bom ? "\ufeff" : "", text], { type: `${mime};charset=utf-8` }), fileName)}>
          <Icon name="download" size={15} /> Download {fileName}
        </button>
      </span>}>
      <textarea aria-label={label} className={`${textareaCls} qt-bare`} style={{ minHeight }} value={text} readOnly spellCheck={false} />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
        {isCsv && <Toggle checked={bom} onChange={setBom}>Add a marker so Excel shows accents and other scripts correctly</Toggle>}
        {text && <span className="text-muted">{text.length.toLocaleString()} characters</span>}
      </div>
    </Result>
  );
}

const Stat = ({ k, v }) => (
  <div className="card p-3"><dt className="text-muted text-xs">{k}</dt><dd className="text-lg font-bold tabular-nums">{v}</dd></div>
);
const Note = ({ children }) => <p className="text-muted text-sm">{children}</p>;

/** The input side shared by the table tools: text, separator, header row, and the output separator. */
function useTable() {
  const [text, setText] = useState("");
  const [sep, setSep] = useState("auto");
  const [header, setHeader] = useState(true);
  const [outSep, setOutSep] = useState("same");
  const parsed = useMemo(() => {
    try { return { table: readTable(text, { delimiter: sep, header }), err: "" }; } catch (e) { return { table: null, err: errText(e) }; }
  }, [text, sep, header]);
  const table = parsed.table && parsed.table.header.length ? parsed.table : null;
  const outDelimiter = outSep === "same" ? (table ? table.delimiter : ",") : outSep;
  return { text, setText, sep, setSep, header, setHeader, outSep, setOutSep, table, err: parsed.err, outDelimiter };
}

function TableOptions({ s, children, output = true }) {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
      <SepSelect label="Input separator" value={s.sep} onChange={s.setSep} auto />
      <Toggle checked={s.header} onChange={s.setHeader}>First row holds the column names</Toggle>
      {children}
      {output && <SepSelect label="Output separator" value={s.outSep} onChange={s.setOutSep} same />}
    </div>
  );
}

// ───────────── 1. Viewer ─────────────
export function CsvViewer() {
  const s = useTable();
  const [q, setQ] = useState("");
  const [sortCol, setSortCol] = useState(null);
  const [dir, setDir] = useState("asc");
  const [limit, setLimit] = useState(200);
  const t = s.table;
  const rows = useMemo(() => {
    if (!t) return [];
    let list = t.rows.map((r, i) => Object.assign([...r], { __n: i + 1 }));
    const needle = q.trim().toLowerCase();
    if (needle) list = list.filter((r) => r.some((c) => String(c).toLowerCase().includes(needle)));
    if (sortCol !== null && sortCol < t.width) list = sortRows(list, sortCol, dir);
    return list;
  }, [t, q, sortCol, dir]);
  const clickHead = (c) => {
    if (sortCol !== c) { setSortCol(c); setDir("asc"); } else if (dir === "asc") setDir("desc"); else setSortCol(null);
  };
  return (
    <div className="grid gap-5">
      <Panel title="Your CSV">
        <div className="grid gap-4">
          <SourceBox label="Paste CSV, or open a file" value={s.text} onChange={(v) => { s.setText(v); setLimit(200); }} sample={SAMPLE_CSV} minHeight={150} />
          <TableOptions s={s} output={false} />
        </div>
      </Panel>
      <ErrorNote>{s.err}</ErrorNote>
      {t && (
        <Panel title="Table">
          <div className="grid gap-3">
            <dl className="grid gap-2 sm:grid-cols-4">
              <Stat k="Rows" v={t.rows.length.toLocaleString()} />
              <Stat k="Columns" v={t.width} />
              <Stat k="Separator" v={(SEPARATORS.find((x) => x.value === t.delimiter) || SEPARATORS[0]).label} />
              <Stat k="Showing" v={`${Math.min(limit, rows.length).toLocaleString()} of ${rows.length.toLocaleString()}`} />
            </dl>
            <div className="flex flex-wrap items-center gap-3">
              <input type="search" className="input w-full sm:w-72" placeholder="Search every cell" value={q} onChange={(e) => { setQ(e.target.value); setLimit(200); }} aria-label="Search every cell" />
              <span className="text-muted text-xs">Click a column name to sort. Numbers sort as numbers.</span>
            </div>
            <div className="max-h-[560px] overflow-auto rounded-xl border border-[var(--line)]">
              <table className="w-full border-collapse text-sm">
                <thead className="sticky top-0 bg-[var(--surface-2)]">
                  <tr>
                    <th className="text-muted px-3 py-2 text-right text-xs font-semibold">#</th>
                    {t.header.map((h, c) => (
                      <th key={c} className="whitespace-nowrap px-3 py-2 text-left font-semibold">
                        <button type="button" className="inline-flex items-center gap-1 font-semibold" onClick={() => clickHead(c)} aria-label={`Sort by ${h}`}>
                          {h}<span aria-hidden className="text-muted text-xs">{sortCol === c ? (dir === "asc" ? "▲" : "▼") : ""}</span>
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.slice(0, limit).map((r) => (
                    <tr key={r.__n} className="border-t border-[var(--line)]">
                      <td className="text-muted px-3 py-1.5 text-right text-xs tabular-nums">{r.__n}</td>
                      {t.header.map((_, c) => <td key={c} className="max-w-[280px] truncate px-3 py-1.5" title={r[c]}>{r[c]}</td>)}
                    </tr>
                  ))}
                  {!rows.length && <tr><td colSpan={t.width + 1} className="text-muted px-3 py-6 text-center">No row matches your search.</td></tr>}
                </tbody>
              </table>
            </div>
            {rows.length > limit && <button type="button" className="btn btn-soft btn-sm justify-self-start" onClick={() => setLimit(limit + 500)}>Show 500 more rows</button>}
          </div>
        </Panel>
      )}
    </div>
  );
}

// ───────────── 2. Formatter ─────────────
export function CsvFormatter() {
  const s = useTable();
  const [quoting, setQuoting] = useState("minimal");
  const [eol, setEol] = useState("lf");
  const [trim, setTrim] = useState(true);
  const [dropEmpty, setDropEmpty] = useState(true);
  const out = useMemo(() => {
    const t = s.table;
    if (!t) return "";
    let rows = t.rows.map((r) => (trim ? r.map((c) => String(c).trim()) : r));
    if (dropEmpty) rows = removeEmpty({ header: t.header, rows }).rows;
    return tableToCsv(trim ? t.header.map((c) => c.trim()) : t.header, rows, { delimiter: s.outDelimiter, lineEnding: eol, quoting, withHeader: s.header });
  }, [s.table, s.outDelimiter, s.header, quoting, eol, trim, dropEmpty]);
  return (
    <div className="grid gap-5">
      <Panel title="Options">
        <div className="grid gap-4">
          <TableOptions s={s} />
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <Segmented label="Quotes" value={quoting} onChange={setQuoting} options={[{ value: "minimal", label: "Only when needed" }, { value: "text", label: "Quote text, not numbers" }, { value: "all", label: "Quote everything" }]} />
            <Segmented label="Line ending" value={eol} onChange={setEol} options={LINE_ENDINGS} />
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Toggle checked={trim} onChange={setTrim}>Trim spaces around values</Toggle>
            <Toggle checked={dropEmpty} onChange={setDropEmpty}>Remove blank rows</Toggle>
          </div>
        </div>
      </Panel>
      <div className="qt-flow">
        <SourceBox label="Your CSV" value={s.text} onChange={s.setText} sample={SAMPLE_MESSY} />
        <OutputBox label="Tidy CSV" text={out} fileName="formatted.csv" mime="text/csv" />
      </div>
      <ErrorNote>{s.err}</ErrorNote>
      <Note>Separators, quotes and line endings are rewritten to one style. Values that contain the separator, a quote or a line break always stay quoted so nothing breaks.</Note>
    </div>
  );
}

// ───────────── 3. Validator ─────────────
export function CsvValidator() {
  const [text, setText] = useState("");
  const [sep, setSep] = useState("auto");
  const res = useMemo(() => (text.trim() ? validateCsv(text, { delimiter: sep }) : null), [text, sep]);
  return (
    <div className="grid gap-5">
      <Panel title="Your CSV">
        <div className="grid gap-4">
          <SourceBox label="Paste CSV, or open a file" value={text} onChange={setText} sample={SAMPLE_BAD} minHeight={200} />
          <SepSelect label="Separator" value={sep} onChange={setSep} auto />
        </div>
      </Panel>
      {res && (
        <Panel title="Report">
          <div className="grid gap-4">
            <p className="text-base font-semibold" role="status" aria-live="polite" style={{ color: res.ok ? "#16a34a" : "#e5484d" }}>
              {res.ok ? (res.warnings ? "This CSV is readable, with a few things worth tidying." : "This CSV is valid. Every row has the same number of values.") : `Found ${res.errors} problem${res.errors === 1 ? "" : "s"} that can break the file in other programs.`}
            </p>
            <dl className="grid gap-2 sm:grid-cols-4">
              <Stat k="Rows (with header)" v={res.records} />
              <Stat k="Columns" v={res.columns} />
              <Stat k="Errors" v={res.errors} />
              <Stat k="Warnings" v={res.warnings} />
            </dl>
            {res.issues.length > 0 && (
              <ul className="grid gap-2">
                {res.issues.slice(0, 200).map((x, k) => (
                  <li key={k} className="flex items-start gap-3 rounded-xl bg-[var(--surface-2)] px-3 py-2 text-sm">
                    <span className="badge shrink-0" style={{ color: x.severity === "error" ? "#e5484d" : "#d97706" }}>{x.severity === "error" ? "Error" : "Warning"}</span>
                    <span>{x.message}</span>
                  </li>
                ))}
                {res.issues.length > 200 && <li className="text-muted text-sm">And {res.issues.length - 200} more.</li>}
              </ul>
            )}
            <Note>Separator found: {(SEPARATORS.find((x) => x.value === res.delimiter) || SEPARATORS[0]).label.toLowerCase()}. The first row is taken as the header, and every other row should have the same number of values.</Note>
          </div>
        </Panel>
      )}
    </div>
  );
}

// ───────────── 4. Editor ─────────────
const blankSheet = () => ({ header: ["Column 1", "Column 2", "Column 3"], rows: [["", "", ""], ["", "", ""], ["", "", ""]] });

export function CsvEditor() {
  const [text, setText] = useState("");
  const [sep, setSep] = useState("auto");
  const [data, setData] = useState(null);
  const [outSep, setOutSep] = useState(",");
  const [hist, setHist] = useState([]);
  const [limit, setLimit] = useState(200);
  const [find, setFind] = useState("");
  const [repl, setRepl] = useState("");
  const [msg, setMsg] = useState("");
  const [sortBy, setSortBy] = useState(0);
  const [err, setErr] = useState("");

  const load = () => {
    try {
      const t = readTable(text, { delimiter: sep, header: true });
      if (!t.header.length) { setErr("Paste a CSV first, or start a blank sheet."); return; }
      setErr(""); setHist([]); setLimit(200); setOutSep(t.delimiter); setData({ header: t.header, rows: t.rows });
    } catch (e) { setErr(errText(e)); }
  };
  const push = (prev) => setHist((h) => [...h.slice(-29), prev]);
  const change = (next) => { push(data); setData(next); };
  const snapshot = () => setHist((h) => (h[h.length - 1] === data ? h : [...h.slice(-29), data]));
  const undo = () => { if (hist.length) { setData(hist[hist.length - 1]); setHist(hist.slice(0, -1)); } };
  const width = data ? data.header.length : 0;

  const csv = useMemo(() => (data ? tableToCsv(data.header, data.rows, { delimiter: outSep }) : ""), [data, outSep]);
  const editCell = (r, c, v) => setData((d) => ({ ...d, rows: d.rows.map((row, i) => (i === r ? row.map((x, j) => (j === c ? v : x)) : row)) }));
  const rename = (c, v) => setData((d) => ({ ...d, header: d.header.map((h, j) => (j === c ? v : h)) }));
  const replaceAll = () => {
    if (!find) return;
    let n = 0;
    const lc = find.toLowerCase();
    const sub = (v) => { const s = String(v); if (!s.toLowerCase().includes(lc)) return v; n += s.toLowerCase().split(lc).length - 1; return s.split(new RegExp(find.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi")).join(repl); };
    change({ ...data, rows: data.rows.map((r) => r.map(sub)) });
    setMsg(`Replaced ${n} value${n === 1 ? "" : "s"}.`);
  };

  if (!data) {
    return (
      <div className="grid gap-5">
        <Panel title="Open a CSV">
          <div className="grid gap-4">
            <SourceBox label="Paste CSV, or open a file" value={text} onChange={setText} sample={SAMPLE_CSV} minHeight={180} />
            <SepSelect label="Separator" value={sep} onChange={setSep} auto />
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn btn-primary" disabled={!text.trim()} onClick={load}>Edit this CSV</button>
              <button type="button" className="btn btn-soft" onClick={() => { setErr(""); setHist([]); setData(blankSheet()); }}>Start a blank sheet</button>
            </div>
            <ErrorNote>{err}</ErrorNote>
          </div>
        </Panel>
      </div>
    );
  }
  return (
    <div className="grid gap-5">
      <Panel title="Tools">
        <div className="grid gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className="btn btn-soft btn-sm" onClick={() => change({ ...data, rows: [...data.rows, Array(width).fill("")] })}><Icon name="plus" size={14} /> Add row</button>
            <button type="button" className="btn btn-soft btn-sm" onClick={() => change({ header: [...data.header, `Column ${width + 1}`], rows: data.rows.map((r) => [...r, ""]) })}><Icon name="plus" size={14} /> Add column</button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => change({ header: data.header.map((h) => h.trim()), rows: data.rows.map((r) => r.map((c) => String(c).trim())) })}>Trim spaces</button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => change({ ...data, rows: removeEmpty(data).rows })}>Remove blank rows</button>
            <button type="button" className="btn btn-ghost btn-sm" disabled={!hist.length} onClick={undo}>Undo</button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setData(null); setHist([]); }}>Open another file</button>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="font-semibold">Sort by</span>
            <select className="input" value={Math.min(sortBy, width - 1)} onChange={(e) => setSortBy(Number(e.target.value))} aria-label="Sort by column">{data.header.map((h, i) => <option key={i} value={i}>{h || `Column ${i + 1}`}</option>)}</select>
            <button type="button" className="btn btn-soft btn-sm" onClick={() => change({ ...data, rows: sortRows(data.rows, Math.min(sortBy, width - 1), "asc") })}>A → Z</button>
            <button type="button" className="btn btn-soft btn-sm" onClick={() => change({ ...data, rows: sortRows(data.rows, Math.min(sortBy, width - 1), "desc") })}>Z → A</button>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <input className="input w-40" placeholder="Find" value={find} onChange={(e) => { setFind(e.target.value); setMsg(""); }} aria-label="Find" />
            <input className="input w-40" placeholder="Replace with" value={repl} onChange={(e) => setRepl(e.target.value)} aria-label="Replace with" />
            <button type="button" className="btn btn-soft btn-sm" disabled={!find} onClick={replaceAll}>Replace all</button>
            {msg && <span className="text-muted" role="status">{msg}</span>}
          </div>
        </div>
      </Panel>
      <Panel title={`Sheet · ${data.rows.length.toLocaleString()} rows × ${width} columns`}>
        <div className="max-h-[600px] overflow-auto rounded-xl border border-[var(--line)]">
          <table className="border-collapse text-sm">
            <thead className="sticky top-0 z-[1] bg-[var(--surface-2)]">
              <tr>
                <th className="text-muted px-2 py-1 text-xs">#</th>
                {data.header.map((h, c) => (
                  <th key={c} className="min-w-[9rem] px-1 py-1 text-left">
                    <div className="flex items-center gap-1">
                      <input className="input w-full font-semibold" value={h} onFocus={snapshot} onChange={(e) => rename(c, e.target.value)} aria-label={`Name of column ${c + 1}`} />
                      <button type="button" className="btn btn-ghost btn-sm" title="Delete this column" aria-label={`Delete column ${h || c + 1}`} disabled={width <= 1} onClick={() => change({ header: data.header.filter((_, j) => j !== c), rows: data.rows.map((r) => r.filter((_, j) => j !== c)) })}><Icon name="x" size={14} /></button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.rows.slice(0, limit).map((r, i) => (
                <tr key={i} className="border-t border-[var(--line)]">
                  <td className="px-1 py-0.5 text-right">
                    <button type="button" className="btn btn-ghost btn-sm" title="Delete this row" aria-label={`Delete row ${i + 1}`} onClick={() => change({ ...data, rows: data.rows.filter((_, j) => j !== i) })}><Icon name="x" size={14} /></button>
                  </td>
                  {r.map((v, c) => (
                    <td key={c} className="px-1 py-0.5"><input className="input w-full" value={v} onFocus={snapshot} onChange={(e) => editCell(i, c, e.target.value)} aria-label={`Row ${i + 1}, ${data.header[c] || `column ${c + 1}`}`} /></td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {data.rows.length > limit && <button type="button" className="btn btn-soft btn-sm mt-3" onClick={() => setLimit(limit + 500)}>Show 500 more rows ({(data.rows.length - limit).toLocaleString()} hidden)</button>}
      </Panel>
      <Panel title="Save">
        <div className="grid gap-3">
          <SepSelect label="Separator" value={outSep} onChange={setOutSep} />
          <OutputBox label="CSV" text={csv} fileName="edited.csv" mime="text/csv" minHeight={160} />
        </div>
      </Panel>
    </div>
  );
}

// ───────────── 5. Duplicate remover ─────────────
export function CsvDuplicates() {
  const s = useTable();
  const [cols, setCols] = useState([]); // empty = compare the whole row
  const [trim, setTrim] = useState(true);
  const [ignoreCase, setIgnoreCase] = useState(false);
  const [keep, setKeep] = useState("first");
  const res = useMemo(() => {
    const t = s.table;
    if (!t) return null;
    const use = cols.filter((c) => c < t.width);
    const r = removeDuplicates(t, { cols: use, trim, ignoreCase, keep });
    return { ...r, csv: tableToCsv(t.header, r.rows, { delimiter: s.outDelimiter, withHeader: s.header }) };
  }, [s.table, s.outDelimiter, s.header, cols, trim, ignoreCase, keep]);
  const t = s.table;
  return (
    <div className="grid gap-5">
      <Panel title="Options">
        <div className="grid gap-4">
          <TableOptions s={s} />
          {t && (
            <div className="grid gap-2">
              <span className="text-sm font-semibold">Compare these columns <span className="text-muted font-normal">(none ticked = the whole row)</span></span>
              <div className="flex flex-wrap gap-x-4 gap-y-2">
                {t.header.map((h, c) => <Toggle key={c} checked={cols.includes(c)} onChange={(on) => setCols(on ? [...cols, c] : cols.filter((x) => x !== c))}>{h}</Toggle>)}
              </div>
            </div>
          )}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <Segmented label="Keep" value={keep} onChange={setKeep} options={[{ value: "first", label: "First copy" }, { value: "last", label: "Last copy" }]} />
            <Toggle checked={trim} onChange={setTrim}>Ignore spaces around values</Toggle>
            <Toggle checked={ignoreCase} onChange={setIgnoreCase}>Ignore upper and lower case</Toggle>
          </div>
        </div>
      </Panel>
      <div className="qt-flow">
        <SourceBox label="Your CSV" value={s.text} onChange={s.setText} sample={SAMPLE_CSV} />
        <OutputBox label="CSV without duplicates" text={res ? res.csv : ""} fileName="no-duplicates.csv" mime="text/csv" />
      </div>
      <ErrorNote>{s.err}</ErrorNote>
      {res && <p className="text-sm font-semibold" role="status">{res.removed ? `Removed ${res.removed.toLocaleString()} duplicate row${res.removed === 1 ? "" : "s"}. ${res.rows.length.toLocaleString()} of ${res.total.toLocaleString()} rows remain.` : "No duplicate rows found."}</p>}
    </div>
  );
}

// ───────────── 6. Empty row remover ─────────────
export function CsvEmptyRows() {
  const s = useTable();
  const [rows, setRows] = useState(true);
  const [columns, setColumns] = useState(false);
  const res = useMemo(() => {
    const t = s.table;
    if (!t) return null;
    const r = removeEmpty(t, { rows, columns });
    return { ...r, csv: tableToCsv(r.header, r.rows, { delimiter: s.outDelimiter, withHeader: s.header }) };
  }, [s.table, s.outDelimiter, s.header, rows, columns]);
  return (
    <div className="grid gap-5">
      <Panel title="Options">
        <div className="grid gap-4">
          <TableOptions s={s} />
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Toggle checked={rows} onChange={setRows}>Remove rows with no values</Toggle>
            <Toggle checked={columns} onChange={setColumns}>Remove columns with no values</Toggle>
          </div>
        </div>
      </Panel>
      <div className="qt-flow">
        <SourceBox label="Your CSV" value={s.text} onChange={s.setText} sample={SAMPLE_GAPS} />
        <OutputBox label="Cleaned CSV" text={res ? res.csv : ""} fileName="no-empty-rows.csv" mime="text/csv" />
      </div>
      <ErrorNote>{s.err}</ErrorNote>
      {res && <p className="text-sm font-semibold" role="status">{res.removedRows || res.removedColumns ? `Removed ${res.removedRows} empty row${res.removedRows === 1 ? "" : "s"}${columns ? ` and ${res.removedColumns} empty column${res.removedColumns === 1 ? "" : "s"}` : ""}.` : "Nothing to remove: no row or column is completely empty."}</p>}
      <Note>A row counts as empty when every value in it is blank or only spaces.</Note>
    </div>
  );
}

// ───────────── 7. Filter ─────────────
export function CsvFilter() {
  const s = useTable();
  const [conds, setConds] = useState([{ col: 0, op: "contains", value: "" }]);
  const [match, setMatch] = useState("all");
  const [ignoreCase, setIgnoreCase] = useState(true);
  const [invert, setInvert] = useState(false);
  const res = useMemo(() => {
    const t = s.table;
    if (!t) return null;
    try {
      const r = filterRows(t, conds, { match, ignoreCase, invert });
      return { ...r, csv: tableToCsv(t.header, r.rows, { delimiter: s.outDelimiter, withHeader: s.header }), err: "" };
    } catch (e) { return { csv: "", err: errText(e), kept: 0, total: t.rows.length, active: 0 }; }
  }, [s.table, s.outDelimiter, s.header, conds, match, ignoreCase, invert]);
  const t = s.table;
  const upd = (i, patch) => setConds(conds.map((c, k) => (k === i ? { ...c, ...patch } : c)));
  return (
    <div className="grid gap-5">
      <Panel title="Your CSV">
        <div className="grid gap-4">
          <SourceBox label="Paste CSV, or open a file" value={s.text} onChange={s.setText} sample={SAMPLE_CSV} minHeight={150} />
          <TableOptions s={s} />
        </div>
      </Panel>
      {t && (
        <Panel title="Keep the rows where…">
          <div className="grid gap-3">
            {conds.map((c, i) => (
              <div key={i} className="flex flex-wrap items-center gap-2">
                <select className="input" value={Math.min(c.col, t.width - 1)} onChange={(e) => upd(i, { col: Number(e.target.value) })} aria-label="Column">{t.header.map((h, k) => <option key={k} value={k}>{h}</option>)}</select>
                <select className="input" value={c.op} onChange={(e) => upd(i, { op: e.target.value })} aria-label="Condition">{FILTER_OPS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
                {opNeedsValue(c.op) && <input className="input w-44" value={c.value} onChange={(e) => upd(i, { value: e.target.value })} placeholder="Value" aria-label="Value" />}
                <button type="button" className="btn btn-ghost btn-sm" aria-label="Remove this condition" disabled={conds.length === 1} onClick={() => setConds(conds.filter((_, k) => k !== i))}><Icon name="x" size={14} /></button>
              </div>
            ))}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <button type="button" className="btn btn-soft btn-sm" onClick={() => setConds([...conds, { col: 0, op: "contains", value: "" }])}><Icon name="plus" size={14} /> Add a condition</button>
              {conds.length > 1 && <Segmented label="Match" value={match} onChange={setMatch} options={[{ value: "all", label: "All conditions" }, { value: "any", label: "Any condition" }]} />}
              <Toggle checked={ignoreCase} onChange={setIgnoreCase}>Ignore upper and lower case</Toggle>
              <Toggle checked={invert} onChange={setInvert}>Remove these rows instead of keeping them</Toggle>
            </div>
          </div>
        </Panel>
      )}
      <ErrorNote>{s.err || (res && res.err)}</ErrorNote>
      {res && !res.err && (
        <Panel title="Result" out>
          <div className="grid gap-3">
            <p className="text-sm font-semibold" role="status">{res.active ? `${res.kept.toLocaleString()} of ${res.total.toLocaleString()} rows ${invert ? "remain" : "match"}.` : "Fill in a condition to filter. Until then every row is kept."}</p>
            <OutputBox label="Filtered CSV" text={res.csv} fileName="filtered.csv" mime="text/csv" minHeight={200} />
          </div>
        </Panel>
      )}
      <Note>Greater and less than compare numbers as numbers, so 9 is less than 10. Blank values never match a number comparison.</Note>
    </div>
  );
}

// ───────────── Converters ─────────────
function Converter({ inLabel, outLabel, input, setInput, sample, out, err, fileName, mime, options, note, accept, placeholder }) {
  return (
    <div className="grid gap-5">
      {options && <Panel title="Options">{options}</Panel>}
      <div className="qt-flow">
        <SourceBox label={inLabel} value={input} onChange={setInput} sample={sample} accept={accept} minHeight={340} placeholder={placeholder} />
        <OutputBox label={outLabel} text={out} fileName={fileName} mime={mime} minHeight={340} />
      </div>
      <ErrorNote>{err}</ErrorNote>
      {note && <Note>{note}</Note>}
    </div>
  );
}

function useRun(input, fn, deps) {
  return useMemo(() => {
    if (!input.trim()) return { out: "", err: "" };
    try { return { out: fn(input), err: "" }; } catch (e) { return { out: "", err: errText(e) }; }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [input, ...deps]);
}

const Row = ({ children }) => <div className="flex flex-wrap items-center gap-x-5 gap-y-3">{children}</div>;
const INDENTS = [{ value: 2, label: "2 spaces" }, { value: 4, label: "4 spaces" }, { value: 0, label: "Compact" }];

export function CsvToJson() {
  const [text, setText] = useState("");
  const [sep, setSep] = useState("auto");
  const [header, setHeader] = useState(true);
  const [convert, setConvert] = useState(true);
  const [shape, setShape] = useState("objects");
  const [indent, setIndent] = useState(2);
  const { out, err } = useRun(text, (t) => csvToJsonText(t, { delimiter: sep, header, convert, shape, indent }), [sep, header, convert, shape, indent]);
  return (
    <Converter
      inLabel="Your CSV" outLabel="JSON" input={text} setInput={setText} sample={SAMPLE_CSV.split("\n").slice(0, 5).join("\n")} out={out} err={err} fileName="data.json" mime="application/json"
      note="Each row becomes one JSON object, named by the header. Empty cells become empty text."
      options={(
        <div className="grid gap-4">
          <Row><SepSelect label="Separator" value={sep} onChange={setSep} auto /><Toggle checked={header} onChange={setHeader}>First row holds the column names</Toggle><Toggle checked={convert} onChange={setConvert}>Turn numbers and true/false into JSON values</Toggle></Row>
          <Row><Segmented label="Shape" value={shape} onChange={setShape} options={[{ value: "objects", label: "List of objects" }, { value: "arrays", label: "List of lists" }]} /><Segmented label="Indent" value={indent} onChange={setIndent} options={INDENTS} /></Row>
        </div>
      )}
    />
  );
}

export function JsonToCsv() {
  const [text, setText] = useState("");
  const [sep, setSep] = useState(",");
  const [flat, setFlat] = useState(true);
  const [eol, setEol] = useState("lf");
  const { out, err } = useRun(text, (t) => jsonToCsvText(t, { delimiter: sep, flat, lineEnding: eol }), [sep, flat, eol]);
  return (
    <Converter
      inLabel="Your JSON (a list of objects)" outLabel="CSV" input={text} setInput={setText} sample={SAMPLE_JSON} out={out} err={err} fileName="data.csv" mime="text/csv" accept=".json,.txt,application/json,text/*"
      note="Columns are gathered from every object, in the order they first appear. A missing field leaves an empty cell."
      options={<Row><SepSelect label="Separator" value={sep} onChange={setSep} /><Segmented label="Line ending" value={eol} onChange={setEol} options={LINE_ENDINGS} /><Toggle checked={flat} onChange={setFlat}>Spread nested objects into columns like address.pin</Toggle></Row>}
    />
  );
}

export function CsvToXml() {
  const [text, setText] = useState("");
  const [sep, setSep] = useState("auto");
  const [header, setHeader] = useState(true);
  const [root, setRoot] = useState("rows");
  const [row, setRow] = useState("row");
  const [indent, setIndent] = useState(2);
  const { out, err } = useRun(text, (t) => csvToXmlText(t, { delimiter: sep, header, root: root.trim() || "rows", row: row.trim() || "row", indent }), [sep, header, root, row, indent]);
  return (
    <Converter
      inLabel="Your CSV" outLabel="XML" input={text} setInput={setText} sample={SAMPLE_CSV.split("\n").slice(0, 5).join("\n")} out={out} err={err} fileName="data.xml" mime="application/xml"
      note="Column names that are not valid XML names are cleaned up: spaces become underscores, and a leading digit gets an underscore."
      options={(
        <div className="grid gap-4">
          <Row><SepSelect label="Separator" value={sep} onChange={setSep} auto /><Toggle checked={header} onChange={setHeader}>First row holds the column names</Toggle></Row>
          <Row>
            <label className="flex items-center gap-2 text-sm"><span className="font-semibold">Root element</span><input className="input w-32" value={root} onChange={(e) => setRoot(e.target.value)} /></label>
            <label className="flex items-center gap-2 text-sm"><span className="font-semibold">Row element</span><input className="input w-32" value={row} onChange={(e) => setRow(e.target.value)} /></label>
            <Segmented label="Indent" value={indent} onChange={setIndent} options={INDENTS} />
          </Row>
        </div>
      )}
    />
  );
}

export function XmlToCsv() {
  const [text, setText] = useState("");
  const [sep, setSep] = useState(",");
  const [flat, setFlat] = useState(true);
  const [eol, setEol] = useState("lf");
  const { out, err } = useRun(text, (t) => xmlToCsvText(t, { delimiter: sep, flat, lineEnding: eol }), [sep, flat, eol]);
  return (
    <Converter
      inLabel="Your XML" outLabel="CSV" input={text} setInput={setText} sample={SAMPLE_XML} out={out} err={err} fileName="data.csv" mime="text/csv" accept=".xml,.txt,application/xml,text/*"
      note="The repeating element (like each <person>) becomes a row. Its child elements become columns, and attributes get an @ in front, like @id."
      options={<Row><SepSelect label="Separator" value={sep} onChange={setSep} /><Segmented label="Line ending" value={eol} onChange={setEol} options={LINE_ENDINGS} /><Toggle checked={flat} onChange={setFlat}>Spread nested elements into columns like address.pin</Toggle></Row>}
    />
  );
}

export function CsvToYaml() {
  const [text, setText] = useState("");
  const [sep, setSep] = useState("auto");
  const [header, setHeader] = useState(true);
  const [convert, setConvert] = useState(true);
  const { out, err } = useRun(text, (t) => csvToYamlText(t, { delimiter: sep, header, convert }), [sep, header, convert]);
  return (
    <Converter
      inLabel="Your CSV" outLabel="YAML" input={text} setInput={setText} sample={SAMPLE_CSV.split("\n").slice(0, 5).join("\n")} out={out} err={err} fileName="data.yaml" mime="text/yaml"
      note="Each row becomes one item in a YAML list, named by the header."
      options={<Row><SepSelect label="Separator" value={sep} onChange={setSep} auto /><Toggle checked={header} onChange={setHeader}>First row holds the column names</Toggle><Toggle checked={convert} onChange={setConvert}>Write numbers and true/false as such, not as text</Toggle></Row>}
    />
  );
}

export function YamlToCsv() {
  const [text, setText] = useState("");
  const [sep, setSep] = useState(",");
  const [flat, setFlat] = useState(true);
  const [eol, setEol] = useState("lf");
  const { out, err } = useRun(text, (t) => yamlToCsvText(t, { delimiter: sep, flat, lineEnding: eol }), [sep, flat, eol]);
  return (
    <Converter
      inLabel="Your YAML (a list of items)" outLabel="CSV" input={text} setInput={setText} sample={SAMPLE_YAML} out={out} err={err} fileName="data.csv" mime="text/csv" accept=".yaml,.yml,.txt,text/*"
      note="Use a YAML list where each item has the same kind of fields. Columns are gathered from every item."
      options={<Row><SepSelect label="Separator" value={sep} onChange={setSep} /><Segmented label="Line ending" value={eol} onChange={setEol} options={LINE_ENDINGS} /><Toggle checked={flat} onChange={setFlat}>Spread nested fields into columns like address.pin</Toggle></Row>}
    />
  );
}

export function CsvToSql() {
  const [text, setText] = useState("");
  const [sep, setSep] = useState("auto");
  const [header, setHeader] = useState(true);
  const [table, setTable] = useState("my_table");
  const [dialect, setDialect] = useState("mysql");
  const [create, setCreate] = useState(true);
  const [batch, setBatch] = useState(100);
  const [nullEmpty, setNullEmpty] = useState(true);
  const { out, err } = useRun(text, (t) => csvToSqlText(t, { delimiter: sep, header, table, dialect, createTable: create, batch, nullEmpty }), [sep, header, table, dialect, create, batch, nullEmpty]);
  return (
    <Converter
      inLabel="Your CSV" outLabel="SQL" input={text} setInput={setText} sample={SAMPLE_CSV.split("\n").slice(0, 5).join("\n")} out={out} err={err} fileName={`${(table || "data").replace(/[^A-Za-z0-9_-]/g, "_")}.sql`} mime="application/sql"
      note="Column types are guessed from the values: whole numbers, decimals, or text. Values with leading zeros, like a PIN code, stay text. Check the types before you run it on a real database."
      options={(
        <div className="grid gap-4">
          <Row><SepSelect label="Separator" value={sep} onChange={setSep} auto /><Toggle checked={header} onChange={setHeader}>First row holds the column names</Toggle></Row>
          <Row>
            <label className="flex items-center gap-2 text-sm"><span className="font-semibold">Table name</span><input className="input w-40" value={table} onChange={(e) => setTable(e.target.value)} /></label>
            <label className="flex items-center gap-2 text-sm"><span className="font-semibold">Database</span><select className="input" value={dialect} onChange={(e) => setDialect(e.target.value)}>{SQL_DIALECTS.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}</select></label>
            <label className="flex items-center gap-2 text-sm"><span className="font-semibold">Rows per INSERT</span><input type="number" min={1} max={1000} className="input w-24" value={batch} onChange={(e) => setBatch(Number(e.target.value))} /></label>
          </Row>
          <Row><Toggle checked={create} onChange={setCreate}>Include CREATE TABLE</Toggle><Toggle checked={nullEmpty} onChange={setNullEmpty}>Write empty cells as NULL</Toggle></Row>
        </div>
      )}
    />
  );
}

export function SqlToCsv() {
  const [text, setText] = useState("");
  const [sep, setSep] = useState(",");
  const [eol, setEol] = useState("lf");
  const [table, setTable] = useState("");
  const [nullText, setNullText] = useState("");
  const tables = useMemo(() => { try { return parseSqlInserts(text).tables; } catch { return []; } }, [text]);
  const run = useRun(text, (t) => sqlToCsvText(t, { table, delimiter: sep, lineEnding: eol, nullText }), [table, sep, eol, nullText]);
  const res = run.out;
  return (
    <Converter
      inLabel="Your SQL (INSERT statements)" outLabel="CSV" input={text} setInput={setText} sample={SAMPLE_SQL} out={res ? res.csv : ""} err={run.err} fileName={`${res ? res.table : "data"}.csv`} mime="text/csv" accept=".sql,.txt,text/*"
      note="Reads INSERT INTO ... VALUES statements, including several rows in one statement. Column names come from the INSERT, or from CREATE TABLE when the INSERT has none. Other statements are skipped."
      options={(
        <Row>
          <SepSelect label="Separator" value={sep} onChange={setSep} />
          <Segmented label="Line ending" value={eol} onChange={setEol} options={LINE_ENDINGS} />
          <label className="flex items-center gap-2 text-sm"><span className="font-semibold">Write NULL as</span><input className="input w-28" value={nullText} onChange={(e) => setNullText(e.target.value)} placeholder="(blank)" /></label>
          {tables.length > 1 && (
            <label className="flex items-center gap-2 text-sm"><span className="font-semibold">Table</span>
              <select className="input" value={table || tables[0].name} onChange={(e) => setTable(e.target.value)}>{tables.map((x) => <option key={x.name} value={x.name}>{x.name} ({x.rows.length})</option>)}</select>
            </label>
          )}
        </Row>
      )}
    />
  );
}
