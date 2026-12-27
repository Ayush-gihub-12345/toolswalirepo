"use client";

import { useEffect, useMemo, useState } from "react";
import { DAYS, MONTHS, weeks } from "@/lib/qubit-kits/paper.js";
import { TEMPLATES, fieldsOf, fill } from "@/lib/qubit-kits/templates.js";
import { CopyButton, Field, Panel, Segmented, Toggle } from "../../kit.jsx";
import { savePng, saveText, esc, printHtml } from "./output.js";

const fitted = (svg) => svg.replace(/ width="[^"]*" height="[^"]*"/, ' style="width:100%;height:auto"');
const Sheet = ({ html }) => <div className="mx-auto w-full max-w-2xl overflow-x-auto rounded-xl border border-[var(--line)] bg-white p-4 text-[#111] shadow-sm" dangerouslySetInnerHTML={{ __html: html }} />;

function monthHtml(year, month, start, notes, small) {
  const names = Array.from({ length: 7 }, (_, i) => DAYS[(i + start) % 7].slice(0, small ? 1 : 3)), cell = small ? "padding:1px;text-align:center;font-size:8pt" : "border:1px solid #94a3b8;height:22mm;vertical-align:top;padding:2px 4px";
  return `<table style="width:100%;border-collapse:collapse;table-layout:fixed"><caption style="font-weight:700;font-size:${small ? "11pt" : "20pt"};padding:4px">${MONTHS[month - 1]} ${year}</caption><thead><tr>${names.map((n) => `<th style="font-size:${small ? "8pt" : "11pt"}">${n}</th>`).join("")}</tr></thead><tbody>${weeks(year, month, start).map((w) => `<tr>${w.map((d) => `<td style="${cell}">${d || ""}${!small && d && notes[d] ? `<div style="font-size:8pt;word-wrap:break-word">${esc(notes[d])}</div>` : ""}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
}

/** One printable calendar: pick the year and the month, write on the days, print it. This replaces the 481 pages that
    held a year and a month each -- the same sheet, with the two numbers chosen here instead of in the address. */
export function CalendarMaker() {
  const now = new Date();
  const [year, setYear] = useState(String(now.getFullYear()));
  const [month, setMonth] = useState(String(now.getMonth() + 1));
  const [start, setStart] = useState("0");
  const [notes, setNotes] = useState({});
  const [day, setDay] = useState("1");
  const y = Number(year) || now.getFullYear(), m = Number(month);
  const html = m
    ? monthHtml(y, m, Number(start), notes, false)
    : `<h2 style="text-align:center;margin:0 0 4mm">${y}</h2><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6mm">${MONTHS.map((_, i) => monthHtml(y, i + 1, Number(start), {}, true)).join("")}</div>`;
  const days = m ? new Date(Date.UTC(y, m, 0)).getUTCDate() : 0;
  return (
    <div className="grid gap-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Year"><input className="input" type="number" min="1900" max="2200" value={year} onChange={(e) => setYear(e.target.value)} /></Field>
        <Field label="Month">
          <select className="input" value={month} onChange={(e) => { setMonth(e.target.value); setNotes({}); setDay("1"); }}>
            <option value="0">All twelve, one page</option>
            {MONTHS.map((n, i) => <option key={n} value={i + 1}>{n}</option>)}
          </select>
        </Field>
      </div>
      <Segmented label="Week starts on" value={start} onChange={setStart} options={[{ value: "0", label: "Sunday first" }, { value: "1", label: "Monday first" }]} />
      {m > 0 && (
        <div className="grid gap-3 sm:grid-cols-[8rem_1fr]">
          <Field label="Day"><select className="input" value={day} onChange={(e) => setDay(e.target.value)}>{Array.from({ length: days }, (_, i) => <option key={i + 1}>{i + 1}</option>)}</select></Field>
          <Field label="Note for that day"><input className="input" maxLength={60} value={notes[day] || ""} onChange={(e) => setNotes({ ...notes, [day]: e.target.value })} /></Field>
        </div>
      )}
      <div><button type="button" className="btn btn-primary btn-lg" onClick={() => printHtml(html, { page: m ? "A4 landscape" : "A4", margin: "10mm" })}>Print or save as PDF</button></div>
      <Sheet html={html} />
    </div>
  );
}

export function Template({ p, id }) {
  const t = TEMPLATES.find((x) => x.name === p.name), fields = useMemo(() => fieldsOf(t.body), [t]);
  const [values, setValues] = useState({});
  const text = fill(t.body, values);
  const html = `<div style="white-space:pre-wrap;font:12pt/1.6 Georgia,serif">${esc(text)}</div>`;
  return (
    <div className="grid gap-5 lg:grid-cols-[18rem_1fr]">
      <Panel title="Fill in">
        <div className="grid gap-3">{fields.map((f) => <Field key={f} label={f}><input className="input" value={values[f] || ""} onChange={(e) => setValues({ ...values, [f]: e.target.value })} /></Field>)}</div>
      </Panel>
      <div className="grid content-start gap-3">
        <div className="flex flex-wrap gap-2">
          <CopyButton text={text} label="Copy text" />
          <button type="button" className="btn btn-primary btn-sm" onClick={() => saveText(`<html><head><meta charset="utf-8"></head><body>${html}</body></html>`, `${id}.doc`, "application/msword")}>Download for Word</button>
          <button type="button" className="btn btn-soft btn-sm" onClick={() => saveText(text, `${id}.txt`)}>Download text</button>
          <button type="button" className="btn btn-soft btn-sm" onClick={() => printHtml(html, { margin: "20mm" })}>Print or PDF</button>
        </div>
        <Sheet html={html} />
      </div>
    </div>
  );
}
