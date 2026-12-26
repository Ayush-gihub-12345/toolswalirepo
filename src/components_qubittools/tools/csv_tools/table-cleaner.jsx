"use client";

// CSV and Excel clean-up: pick columns, rows or single cells, choose a rule, look at what would change, then apply it.
// Nothing changes until "Apply" is pressed.
import { useEffect, useMemo, useRef, useState } from "react";
import Icon from "@/components/Icon";
import { detectDelimiter, parseCsv, stem, toCsv, cellText } from "@/lib/qubit/office.js";
import { DATE_FORMATS, KINDS, RULES, changeCells, clean, dateOrder, guessKind, standardRows } from "@/lib/qubit/table-clean.js";
import { Dropzone, ErrorNote, Field, Panel, Segmented, Toggle, textareaCls, useJob } from "../../kit.jsx";
import { copyText, saveBlob } from "../../utils.js";
import { ANY_ACCEPT, bookBlob, isSheetFile, loadXlsx, readSheets, sheetFromRows } from "../excel_tools/excel-tools.jsx";
import { Fold } from "../excel_tools/shared.jsx";
import { useSteps } from "../editor_tools/use-steps.js";

const SAMPLE = `Full name,Email,Phone,City,Joined,Amount,Paid
ravi KUMAR,Ravi.Kumar@Gmail.COM,98765-43210,jabalpur,12/3/2024,"₹1,20,000",y
"  asha   verma",ASHA@example.com ,+91 91234 56789,NEW DELHI,25-11-2023,4500,TRUE
MEERA O'NEIL,meera@Example.com,091234 00000,pune,2024-01-20,"2,300.50",No
aman singh,,99887 76655,Jaipur,7 Aug 2022,980,n
"van der berg, john",John@Example.com,0755 2551234,bhopal,3/4/2024,,yes
`;
const GROUPS = [...new Set(RULES.map((r) => r.group)), "Rows and columns"];
const FIND_IN = [["has", "contains"], ["is", "is exactly"], ["empty", "is empty"], ["filled", "is filled in"]];
const toTable = (rows, header) => {
  const width = Math.max(1, ...rows.map((r) => r.length)), full = rows.map((r) => (r.length === width ? r : [...r, ...Array(width - r.length).fill("")]));
  return header && full.length ? { head: full[0].map(cellText), rows: full.slice(1) } : { head: Array.from({ length: width }, (_, i) => `Column ${i + 1}`), rows: full };
};
const NONE = { cols: new Set(), rows: new Set(), cells: new Set() };
const flip = (set, k) => { const n = new Set(set); if (!n.delete(k)) n.add(k); return n; };

export function TableCleaner() {
  const [src, setSrc] = useState(null); // { name, sheets, wb, at, header }
  const [text, setText] = useState("");
  const job = useJob();
  const open = (name, sheets, wb = null) => {
    if (!sheets.some((s) => s.rows.length)) { job.setError("There is nothing in that file."); return; }
    setSrc({ name, sheets, wb, at: Math.max(0, sheets.findIndex((s) => s.rows.length)), header: true });
  };
  const openText = (t, name) => { job.setError(""); open(name, [{ name: "Sheet1", rows: parseCsv(t, detectDelimiter(t)) }]); };
  if (src) return <Sheet key={`${src.at}-${src.header}`} src={src} setSrc={setSrc} close={() => { setSrc(null); setText(""); }} />;
  return (
    <div className="grid gap-5" data-editor>
      <Dropzone multiple={false} accept={ANY_ACCEPT} filter={isSheetFile} icon="grid" title={job.busy ? "Opening your file…" : "Drop your CSV or Excel file here"} hint="CSV, TSV, XLSX, XLS or ODS"
        onFiles={([f]) => job.run(async () => { const b = await readSheets(f); open(f.name, b.sheets, b.wb); })} />
      <ErrorNote>{job.error}</ErrorNote>
      <Panel title="Or paste the rows">
        <textarea aria-label="Rows to clean up" className={textareaCls} style={{ minHeight: 130 }} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} placeholder={"name,city\nravi KUMAR,pune"} />
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className="btn btn-primary" disabled={!text.trim()} onClick={() => openText(text, "table.csv")}>Open these rows</button>
          <button type="button" className="btn btn-soft" onClick={() => openText(SAMPLE, "sample.csv")}>Load example</button>
        </div>
      </Panel>
    </div>
  );
}

function Sheet({ src, setSrc, close }) {
  const steps = useSteps(useMemo(() => toTable(src.sheets[src.at].rows, src.header), [src])), { head, rows } = steps.now;
  const [sel, setSel] = useState(NONE), [cross, setCross] = useState(false), last = useRef(null);
  const [group, setGroup] = useState("Case"), [rule, setRule] = useState(null), [headToo, setHeadToo] = useState(false);
  const [o, setO] = useState({ code: "", format: "ymd", order: "", find: "", to: "", exact: false, text: "" });
  const [kinds, setKinds] = useState(null); // set while "Make everything standard" is being looked at
  const [limit, setLimit] = useState(100), [onlyChanged, setOnlyChanged] = useState(false), [edit, setEdit] = useState(null), [said, setSaid] = useState("");
  const [where, setWhere] = useState({ col: 0, how: "has", text: "" });
  const opt = (p) => setO((x) => ({ ...x, ...p }));

  const nSel = sel.cols.size + sel.rows.size + sel.cells.size, both = sel.cols.size > 0 && sel.rows.size > 0;
  const hit = useMemo(() => (r, c) => sel.cells.has(`${r}:${c}`) || (cross && both ? sel.cols.has(c) && sel.rows.has(r) : sel.cols.has(c) || sel.rows.has(r)), [sel, cross, both]);
  const count = useMemo(() => { let n = 0; if (nSel) rows.forEach((row, r) => row.forEach((_, c) => { if (hit(r, c)) n++; })); return n; }, [rows, hit, nSel]);

  // What the chosen rule (or the standard forms) would do. Shown in the table, and only kept once it is applied.
  const draft = useMemo(() => {
    if (kinds) return { ...standardRows(rows, kinds, { code: o.code, format: o.format, order: o.order }), head };
    if (!rule || !nSel) return null;
    const orders = {};
    const made = changeCells(rows, hit, (v, r, c) => clean(v, rule, { ...o, order: rule === "date" ? o.order || (orders[c] ||= dateOrder(rows.map((x) => x[c]))) : "" }));
    return { ...made, head: headToo ? head.map((h, c) => (sel.cols.has(c) ? cellText(clean(h, rule, o)) : h)) : head };
  }, [rows, head, kinds, rule, hit, nSel, o, headToo, sel.cols]);
  const nChanged = draft ? draft.changed.size + draft.head.filter((h, i) => h !== head[i]).length : 0;

  const stop = () => { setRule(null); setKinds(null); setOnlyChanged(false); };
  const change = (next, words) => { steps.set(next); setSaid(words); stop(); };
  const apply = () => change({ head: draft.head, rows: draft.rows }, `Changed ${nChanged.toLocaleString()} ${nChanged === 1 ? "cell" : "cells"}.`);
  const structure = (next, words) => { change(next, words); setSel(NONE); last.current = null; };
  const pick = (next) => { setSel(next); setSaid(""); setKinds(null); };
  const pickCell = (r, c, e) => {
    const k = `${r}:${c}`;
    if (e.shiftKey && last.current) {
      const [r0, c0] = last.current, cells = new Set(sel.cells);
      for (let i = Math.min(r, r0); i <= Math.max(r, r0); i++) for (let j = Math.min(c, c0); j <= Math.max(c, c0); j++) cells.add(`${i}:${j}`);
      pick({ ...sel, cells }); return;
    }
    last.current = [r, c]; pick({ ...sel, cells: flip(sel.cells, k) });
  };
  const pickRow = (r, e) => {
    const set = new Set(sel.rows);
    if (e.shiftKey && last.current) for (let i = Math.min(r, last.current[0]); i <= Math.max(r, last.current[0]); i++) set.add(i); else if (!set.delete(r)) set.add(r);
    last.current = [r, 0]; pick({ ...sel, rows: set });
  };
  const pickWhere = () => {
    const t = where.text.trim().toLowerCase(), test = { has: (s) => t && s.includes(t), is: (s) => s === t, empty: (s) => !s, filled: (s) => !!s }[where.how];
    const found = new Set(); rows.forEach((row, r) => { if (test(cellText(row[where.col]).trim().toLowerCase())) found.add(r); });
    pick({ ...sel, rows: found, cells: new Set() }); setSaid(`${found.size.toLocaleString()} ${found.size === 1 ? "row" : "rows"} selected.`);
  };
  const saveCell = (v) => {
    const [r, c] = edit; setEdit(null);
    if (r < 0) { if (v !== head[c]) steps.set({ rows, head: head.map((h, i) => (i === c ? v : h)) }); } else if (v !== cellText(rows[r][c])) steps.set({ head, rows: rows.map((x, i) => (i === r ? x.map((y, j) => (j === c ? v : y)) : x)) });
  };

  const removeRepeats = () => { const seen = new Set(), cols = sel.cols.size ? [...sel.cols] : head.map((_, i) => i); const kept = rows.filter((r) => { const k = cols.map((c) => cellText(r[c]).trim().toLowerCase()).join("\u0001"); return !seen.has(k) && seen.add(k); }); structure({ head, rows: kept }, `Removed ${rows.length - kept.length} repeated rows.`); };
  const removeBlank = () => { const kept = rows.filter((r) => r.some((v) => cellText(v).trim())); structure({ head, rows: kept }, `Removed ${rows.length - kept.length} empty rows.`); };
  const dropCols = () => structure({ head: head.filter((_, c) => !sel.cols.has(c)), rows: rows.map((r) => r.filter((_, c) => !sel.cols.has(c))) }, "Columns deleted.");
  const dropRows = () => structure({ head, rows: rows.filter((_, r) => !sel.rows.has(r)) }, "Rows deleted.");
  const splitName = () => { const c = [...sel.cols][0], cut = (v) => { const p = cellText(v).trim().split(/\s+/); return p.length > 1 ? [p.slice(0, -1).join(" "), p.at(-1)] : [p[0], ""]; }; structure({ head: head.flatMap((h, i) => (i === c ? ["First name", "Last name"] : [h])), rows: rows.map((r) => r.flatMap((v, i) => (i === c ? cut(v) : [v]))) }, "Split into first and last name."); };
  const joinCols = () => { const cols = [...sel.cols].sort((a, b) => a - b), at = cols[0], rest = new Set(cols.slice(1)); structure({ head: head.map((h, i) => (i === at ? cols.map((c) => head[c]).join(" ") : h)).filter((_, i) => !rest.has(i)), rows: rows.map((r) => r.map((v, i) => (i === at ? cols.map((c) => cellText(r[c]).trim()).filter(Boolean).join(" ") : v)).filter((_, i) => !rest.has(i))) }, "Columns joined."); };
  const sort = (dir) => { const c = [...sel.cols][0]; const key = (v) => cellText(v).trim(); structure({ head, rows: [...rows].sort((a, b) => (!key(a[c]) - !key(b[c])) || dir * key(a[c]).localeCompare(key(b[c]), undefined, { numeric: true, sensitivity: "base" })) }, "Sorted."); };

  const table = draft || { rows, head, changed: new Set() }, r = RULES.find((x) => x.id === rule);
  const lines = useMemo(() => { const all = rows.map((_, i) => i); return draft && onlyChanged ? all.filter((i) => draft.rows[i] !== rows[i]) : all; }, [rows, draft, onlyChanged]);
  const wants = (n) => (kinds ? { code: kinds.includes("phone"), date: kinds.includes("date") }[n] : r?.needs === n);

  const out = () => (src.header ? [head, ...rows] : rows), base = `${stem(src.name)}-clean`;
  const [saveErr, setSaveErr] = useState(""), [copied, setCopied] = useState(false);
  const saveExcel = async () => {
    setSaveErr("");
    try {
      const X = await loadXlsx(), wb = X.utils.book_new();
      // The other sheets of the file go along as they were.
      src.sheets.forEach((s, i) => X.utils.book_append_sheet(wb, i === src.at ? sheetFromRows(X, out()) : src.wb?.Sheets[s.name] || sheetFromRows(X, s.rows), s.name.slice(0, 31)));
      saveBlob(bookBlob(X, wb), `${base}.xlsx`);
    } catch (e) { setSaveErr(e.message); }
  };

  return (
    <div className="grid gap-5" data-editor="open">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <p className="min-w-0 flex-1 basis-full truncate sm:basis-0"><b>{src.name}</b> <span className="text-muted">{rows.length.toLocaleString()} rows, {head.length} columns</span></p>
        {src.sheets.length > 1 && <select className="input !w-auto" aria-label="Sheet" value={src.at} onChange={(e) => setSrc({ ...src, at: Number(e.target.value) })}>{src.sheets.map((s, i) => <option key={s.name} value={i}>{s.name}</option>)}</select>}
        <Toggle checked={src.header} onChange={(header) => setSrc({ ...src, header })}>First row holds the column names</Toggle>
        <button type="button" className="btn btn-ghost btn-sm" onClick={close}>Remove file</button>
      </div>

      <section className="tc-box" aria-labelledby="tc-1">
        <h2 id="tc-1">Choose what to change</h2>
        <p className="text-muted text-sm">Press a column name, a row number or any cell in the table. Hold Shift for a range.</p>
        <div className="tc-line">
          <button type="button" className="btn btn-soft btn-sm" onClick={() => pick({ ...NONE, cols: new Set(head.map((_, i) => i)) })}>Select all</button>
          <button type="button" className="btn btn-ghost btn-sm" disabled={!nSel} onClick={() => { pick(NONE); setRule(null); }}>Clear selection</button>
          <span className="font-semibold" role="status">{nSel ? `${count.toLocaleString()} ${count === 1 ? "cell" : "cells"} selected` : "Nothing selected"}</span>
          {both && <Toggle checked={cross} onChange={setCross}>Only where the rows and columns meet</Toggle>}
        </div>
        <form className="tc-line" onSubmit={(e) => { e.preventDefault(); pickWhere(); }}>
          <span>Select rows where</span>
          <select className="input !w-auto max-w-44" aria-label="Column to look in" value={where.col} onChange={(e) => setWhere({ ...where, col: Number(e.target.value) })}>{head.map((h, i) => <option key={i} value={i}>{h || `Column ${i + 1}`}</option>)}</select>
          <select className="input !w-auto" aria-label="How to match" value={where.how} onChange={(e) => setWhere({ ...where, how: e.target.value })}>{FIND_IN.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
          {/has|is/.test(where.how) && <input className="input !w-40" aria-label="Text to look for" value={where.text} onChange={(e) => setWhere({ ...where, text: e.target.value })} />}
          <button type="submit" className="btn btn-soft btn-sm">Select rows</button>
        </form>
      </section>

      <section className="tc-box" aria-labelledby="tc-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="tc-2">Choose a rule</h2>
          <button type="button" className="btn btn-primary btn-sm" aria-pressed={!!kinds} onClick={() => { setRule(null); setSaid(""); setKinds(kinds ? null : head.map((h, c) => guessKind(h, rows.map((x) => x[c])))); }}>Make everything standard</button>
        </div>
        {kinds ? (
          <>
            <p className="text-muted text-sm">This is how each column was understood. Change any that are wrong, look at the table, then apply.</p>
            <div className="tc-kinds">{head.map((h, c) => <label key={c}><span>{h || `Column ${c + 1}`}</span><select className="input" value={kinds[c]} onChange={(e) => setKinds(kinds.map((k, i) => (i === c ? e.target.value : k)))}>{KINDS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>)}</div>
          </>
        ) : (
          <>
            <Segmented label="Kind of rule" value={group} onChange={(g) => { setGroup(g); setRule(null); }} options={GROUPS.map((g) => ({ value: g, label: g }))} />
            {group === "Rows and columns" ? (
              <div className="tc-rules">
                <button type="button" onClick={removeRepeats}><b>Remove repeated rows</b><span>{sel.cols.size ? "Same values in the selected columns" : "Rows that are the same all through"}</span></button>
                <button type="button" onClick={removeBlank}><b>Remove empty rows</b><span>Rows with nothing in them</span></button>
                <button type="button" disabled={!sel.rows.size} onClick={dropRows}><b>Delete selected rows</b><span>Select row numbers first</span></button>
                <button type="button" disabled={!sel.cols.size || sel.cols.size === head.length} onClick={dropCols}><b>Delete selected columns</b><span>Select column names first</span></button>
                <button type="button" disabled={sel.cols.size !== 1} onClick={splitName}><b>Split full name</b><span>One column into first and last</span></button>
                <button type="button" disabled={sel.cols.size < 2} onClick={joinCols}><b>Join columns</b><span>Two or more, with a space</span></button>
                <button type="button" disabled={sel.cols.size !== 1} onClick={() => sort(1)}><b>Sort A to Z</b><span>By one selected column</span></button>
                <button type="button" disabled={sel.cols.size !== 1} onClick={() => sort(-1)}><b>Sort Z to A</b><span>By one selected column</span></button>
              </div>
            ) : (
              <div className="tc-rules">{RULES.filter((x) => x.group === group).map((x) => <button key={x.id} type="button" aria-pressed={rule === x.id} onClick={() => { setSaid(nSel ? "" : "Choose a column, row or cell first."); setRule(rule === x.id ? null : x.id); }}><b>{x.label}</b>{x.eg && <span>{x.eg}</span>}</button>)}</div>
            )}
          </>
        )}
        {(wants("code") || wants("date") || wants("replace") || wants("text")) && (
          <div className="tc-line items-end">
            {wants("code") && <Field label="Country code to add"><input className="input !w-32" inputMode="tel" placeholder="+91" value={o.code} onChange={(e) => opt({ code: e.target.value })} /></Field>}
            {wants("date") && <><Field label="Write dates as"><select className="input" value={o.format} onChange={(e) => opt({ format: e.target.value })}>{DATE_FORMATS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></Field><Field label="Read 03/04/2024 as"><select className="input" value={o.order} onChange={(e) => opt({ order: e.target.value })}><option value="">Work it out from the column</option><option value="dmy">3 April</option><option value="mdy">March 4</option></select></Field></>}
            {wants("replace") && <><Field label="Find"><input className="input" value={o.find} onChange={(e) => opt({ find: e.target.value })} /></Field><Field label="Replace with"><input className="input" value={o.to} onChange={(e) => opt({ to: e.target.value })} /></Field><Toggle checked={o.exact} onChange={(exact) => opt({ exact })}>Match capitals</Toggle></>}
            {wants("text") && <Field label="Text"><input className="input" value={o.text} onChange={(e) => opt({ text: e.target.value })} /></Field>}
          </div>
        )}
        {rule && sel.cols.size > 0 && <Toggle checked={headToo} onChange={setHeadToo}>Change the column names too</Toggle>}
      </section>

      <div className="tc-bar" data-on={draft ? "" : undefined}>
        <span role="status" className="flex-1 font-semibold">{draft ? (nChanged ? `${nChanged.toLocaleString()} ${nChanged === 1 ? "cell" : "cells"} will change` : "Nothing would change here") : said || "Choose a rule to see what it would change"}</span>
        {draft ? (
          <>
            {nChanged > 0 && <Toggle checked={onlyChanged} onChange={setOnlyChanged}>Only rows that change</Toggle>}
            <button type="button" className="btn btn-ghost btn-sm" onClick={stop}>Cancel</button>
            <button type="button" className="btn btn-primary btn-sm" disabled={!nChanged} onClick={apply}>Apply</button>
          </>
        ) : (
          <>
            <button type="button" className="btn btn-ghost btn-sm" disabled={!steps.canUndo} onClick={() => { steps.undo(); setSel(NONE); setSaid("Undone."); }}>Undo</button>
            <button type="button" className="btn btn-ghost btn-sm" disabled={!steps.canRedo} onClick={() => { steps.redo(); setSel(NONE); setSaid("Done again."); }}>Redo</button>
          </>
        )}
      </div>

      <Fold>
      <div className="tc-wrap" tabIndex={0} role="region" aria-label="Your table">
        <table className="tc-table">
          <thead><tr>
            <th className="tc-n"><span className="sr-only">Row</span></th>
            {table.head.map((h, c) => (
              <th key={c} data-sel={sel.cols.has(c) || undefined} aria-label={h || `Column ${c + 1}`}>
                {edit?.[0] === -1 && edit[1] === c ? <CellInput value={head[c]} done={saveCell} stop={() => setEdit(null)} label={`Name of column ${c + 1}`} />
                  : <button type="button" aria-pressed={sel.cols.has(c)} onClick={() => pick({ ...sel, cols: flip(sel.cols, c) })} onDoubleClick={() => !draft && setEdit([-1, c])}>{h !== head[c] && <s>{head[c]}</s>}{h || `Column ${c + 1}`}</button>}
              </th>
            ))}
          </tr></thead>
          <tbody>
            {lines.slice(0, limit).map((i) => (
              <tr key={i}>
                <th scope="row" className="tc-n" data-sel={sel.rows.has(i) || undefined}><button type="button" aria-pressed={sel.rows.has(i)} aria-label={`Select row ${i + 1}`} onClick={(e) => pickRow(i, e)}>{i + 1}</button></th>
                {table.rows[i].map((v, c) => {
                  const now = cellText(v), was = table.changed.has(`${i}:${c}`), editing = edit?.[0] === i && edit[1] === c;
                  return (
                    <td key={c} data-sel={(nSel > 0 && !kinds && hit(i, c)) || undefined} data-new={was || undefined} onClick={(e) => !editing && pickCell(i, c, e)} onDoubleClick={() => { if (!draft) { window.getSelection()?.removeAllRanges(); setEdit([i, c]); } }}>
                      {editing ? <CellInput value={cellText(rows[i][c])} done={saveCell} stop={() => setEdit(null)} label={`Row ${i + 1}, ${head[c]}`} />
                        : was ? <><s>{cellText(rows[i][c]) || "empty"}</s><ins>{now || "empty"}</ins></> : now}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      </Fold>
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <p className="text-muted">Double-click a cell or a column name to type in it.</p>
        {lines.length > limit && <button type="button" className="btn btn-soft btn-sm" onClick={() => setLimit(limit + 300)}>Show more ({(lines.length - limit).toLocaleString()} rows below)</button>}
      </div>

      <div className="tc-save">
        <button type="button" className="btn btn-primary" onClick={() => saveBlob(new Blob(["\ufeff", toCsv(out().map((x) => x.map(cellText)))], { type: "text/csv;charset=utf-8" }), `${base}.csv`)}><Icon name="download" size={17} /> Download CSV</button>
        <button type="button" className="btn btn-primary" onClick={saveExcel}><Icon name="download" size={17} /> Download Excel</button>
        <button type="button" className="btn btn-soft" onClick={async () => { if (await copyText(toCsv(out().map((x) => x.map(cellText)), "\t"))) { setCopied(true); setTimeout(() => setCopied(false), 1600); } }}>{copied ? "Copied" : "Copy for a spreadsheet"}</button>
        {draft && nChanged > 0 && <span className="text-muted text-sm">The change above is not in the file until you apply it.</span>}
      </div>
      <ErrorNote>{saveErr}</ErrorNote>
    </div>
  );
}

function CellInput({ value, done, stop, label }) {
  const [v, setV] = useState(value), box = useRef(null), over = useRef(false);
  useEffect(() => { box.current?.select(); }, []);
  const finish = (fn) => { if (!over.current) { over.current = true; fn(); } };
  return <input ref={box} autoFocus aria-label={label} className="tc-edit" value={v} onChange={(e) => setV(e.target.value)} onBlur={() => finish(() => done(v))} onClick={(e) => e.stopPropagation()} onKeyDown={(e) => { if (e.key === "Enter") finish(() => done(v)); if (e.key === "Escape") finish(stop); }} />;
}
