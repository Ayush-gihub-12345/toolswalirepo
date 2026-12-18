"use client";

import { useEffect, useMemo, useState } from "react";
import { CopyButton, ErrorNote, Field, Panel, Segmented, textareaCls } from "../kit.jsx";
import { describeCron, fillTemplates, nextRuns, parseCron, parseTable, templateFields } from "@/lib/qubit/automation.js";
import { saveBlob } from "../utils.js";

// Two automation helpers. What you paste stays in this browser.

const PRESETS = [["Every minute", "* * * * *"], ["Every 5 minutes", "*/5 * * * *"], ["Every hour", "0 * * * *"], ["Every day at 9", "0 9 * * *"], ["Weekdays at 9", "0 9 * * 1-5"], ["Every Sunday", "0 0 * * 0"], ["1st of the month", "0 0 1 * *"], ["Every year", "0 0 1 1 *"]];
const LABELS = ["Minute", "Hour", "Day of month", "Month", "Day of week"];
const HINTS = ["0-59", "0-23", "1-31", "1-12 or JAN-DEC", "0-6 or SUN-SAT"];

export function CronBuilder() {
  const [expr, setExpr] = useState("0 9 * * 1-5");
  const [zone, setZone] = useState("local");
  const [now, setNow] = useState(null);
  useEffect(() => { setNow(new Date()); const t = setInterval(() => setNow(new Date()), 60000); return () => clearInterval(t); }, []);
  const cron = useMemo(() => parseCron(expr), [expr]);
  const ok = cron.fields;
  const runs = useMemo(() => (ok && now ? nextRuns(cron, now, 6, zone === "utc") : []), [cron, ok, now, zone]);
  const parts = expr.trim().split(/\s+/);
  const editable = parts.length === 5;
  const setPart = (i, v) => { const p = editable ? [...parts] : ["*", "*", "*", "*", "*"]; p[i] = v.replace(/\s/g, "") || "*"; setExpr(p.join(" ")); };
  const fmt = (d) => d.toLocaleString(undefined, { weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: zone === "utc" ? "UTC" : undefined, timeZoneName: "short" });
  return (
    <div className="grid gap-5">
      <Field label="Cron expression" hint="Five fields: minute, hour, day of month, month, day of week. * means every value, */15 every 15th, 1-5 a range, 1,15 a list. @daily and @hourly work too.">
        <input className="input w-full font-mono text-lg" value={expr} onChange={(e) => setExpr(e.target.value)} spellCheck={false} autoComplete="off" aria-invalid={!!cron.error} />
      </Field>
      <div className="flex flex-wrap gap-2">{PRESETS.map(([l, v]) => <button key={v} type="button" className="pill" data-active={expr.trim() === v} onClick={() => setExpr(v)}>{l}</button>)}</div>
      <Panel title="Or fill in each field">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {LABELS.map((l, i) => (
            <Field key={l} label={l} hint={HINTS[i]}><input className="input w-full font-mono" value={editable ? parts[i] : ""} placeholder="*" onChange={(e) => setPart(i, e.target.value)} spellCheck={false} autoComplete="off" /></Field>
          ))}
        </div>
      </Panel>
      <ErrorNote>{cron.error}</ErrorNote>
      {ok && (
        <>
          <section className="card p-5" aria-live="polite">
            <p className="text-muted text-xs font-semibold uppercase tracking-wide">In plain English</p>
            <p className="mt-1 text-2xl font-extrabold leading-snug" style={{ color: "var(--tool)" }}>{describeCron(cron)}</p>
            <div className="mt-3"><CopyButton text={cron.text} label="Copy expression" /></div>
          </section>
          <Panel title="Next runs">
            <div className="mb-3"><Segmented label="Time zone" value={zone} onChange={setZone} options={[{ value: "local", label: "Your time zone" }, { value: "utc", label: "UTC" }]} /></div>
            {!now ? <p className="text-muted text-sm">Working it out…</p> : runs.length ? (
              <ol className="grid gap-1 text-sm tabular-nums">{runs.map((d, i) => <li key={i} className="flex gap-3"><span className="text-muted w-5 text-right">{i + 1}.</span><span>{fmt(d)}</span></li>)}</ol>
            ) : <p className="text-sm" style={{ color: "#b45309" }}>This never runs, for example because the day does not exist in that month (31 February).</p>}
            <p className="text-muted mt-3 text-xs">Standard cron rule: if both day of month and day of week are set, a run happens when either one matches. Cron services differ in small ways (seconds, years, named days), so check yours.</p>
          </Panel>
        </>
      )}
    </div>
  );
}

const SAMPLE_TEMPLATE = "Hi {{name}},\n\nYour order {{order}} will reach {{city}} on {{date}}.\n\nThanks,\nTeam";
const SAMPLE_DATA = "name,order,city,date\nAsha,#1001,Pune,18 Dec\nRavi,#1002,Hyderabad,19 Dec\nMeera,#1003,Jabalpur,20 Dec";
const JOIN = { blank: "\n\n", line: "\n\n----------\n\n", one: "\n" };

export function TemplateFiller() {
  const [template, setTemplate] = useState(SAMPLE_TEMPLATE);
  const [data, setData] = useState(SAMPLE_DATA);
  const [join, setJoin] = useState("line");
  const table = useMemo(() => parseTable(data), [data]);
  const fields = useMemo(() => templateFields(template), [template]);
  const outputs = useMemo(() => fillTemplates(template, table), [template, table]);
  const have = new Set(table.headers.map((h) => h.toLowerCase()));
  const all = outputs.map((o) => o.text).join(JOIN[join]);
  const missing = fields.filter((f) => !have.has(f.toLowerCase()));
  return (
    <div className="grid gap-5">
      <div className="grid gap-4 lg:grid-cols-2">
        <Field label="Template" hint="Put a column name between double curly brackets, like {{name}}."><textarea className={textareaCls} style={{ minHeight: 220 }} value={template} onChange={(e) => setTemplate(e.target.value)} spellCheck={false} /></Field>
        <Field label="Data" hint="Paste from a spreadsheet, or type CSV. The first row holds the column names."><textarea className={textareaCls} style={{ minHeight: 220 }} value={data} onChange={(e) => setData(e.target.value)} spellCheck={false} /></Field>
      </div>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="text-muted">Fields in your template:</span>
        {fields.length ? fields.map((f) => <span key={f} className="rounded-full border px-2.5 py-0.5 font-mono text-xs" style={have.has(f.toLowerCase()) ? { borderColor: "var(--border)" } : { borderColor: "#b45309", color: "#b45309" }}>{f}{have.has(f.toLowerCase()) ? "" : " (no column)"}</span>) : <span className="text-muted">none yet</span>}
      </div>
      <ErrorNote>{missing.length ? `No column called ${missing.join(", ")}. Those placeholders stay as they are.` : ""}</ErrorNote>
      {outputs.length === 0 ? <p className="text-muted card p-5 text-sm">Add data rows below the column names to fill the template.</p> : (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <p className="font-semibold">{outputs.length} {outputs.length === 1 ? "message" : "messages"}</p>
            <Segmented label="Separator for Copy all" value={join} onChange={setJoin} options={[{ value: "line", label: "Dashed line" }, { value: "blank", label: "Blank line" }, { value: "one", label: "New line" }]} />
            <CopyButton text={all} label="Copy all" />
            <button type="button" className="btn btn-soft btn-sm" onClick={() => saveBlob(new Blob([all], { type: "text/plain;charset=utf-8" }), "messages.txt")}>Download .txt</button>
          </div>
          <ul className="grid gap-3 lg:grid-cols-2">
            {outputs.slice(0, 50).map((o, i) => (
              <li key={i} className="card p-4">
                <div className="mb-2 flex items-center justify-between"><span className="text-muted text-xs font-semibold uppercase">Row {i + 1}</span><CopyButton text={o.text} label="Copy" /></div>
                <p className="whitespace-pre-wrap break-words text-sm">{o.text}</p>
              </li>
            ))}
          </ul>
          {outputs.length > 50 && <p className="text-muted text-sm">Showing the first 50. Copy all and Download include all {outputs.length}.</p>}
        </>
      )}
    </div>
  );
}
