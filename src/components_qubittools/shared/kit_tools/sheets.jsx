"use client";

import { useEffect, useMemo, useState } from "react";
import { DAYS, MONTHS, weeks } from "@/lib/qubit-kits/paper.js";
import { TEMPLATES, fieldsOf, fill } from "@/lib/qubit-kits/templates.js";
import { CopyButton, Field, Panel, Segmented, Toggle } from "../../kit.jsx";
import { savePng, saveText, esc, printHtml } from "./output.js";

const fitted = (svg) => svg.replace(/ width="[^"]*" height="[^"]*"/, ' style="width:100%;height:auto"');
const Sheet = ({ html }) => <div className="mx-auto w-full max-w-2xl overflow-x-auto rounded-xl border border-[var(--line)] bg-white p-4 text-[#111] shadow-sm" dangerouslySetInnerHTML={{ __html: html }} />;

export function Calendar({ p }) {
  const [start, setStart] = useState("0"), [notes, setNotes] = useState({}), [day, setDay] = useState("1");
  const html = p.month
    ? monthHtml(p.year, p.month, Number(start), notes, false)
    : `<h2 style="text-align:center;margin:0 0 4mm">${p.year}</h2><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6mm">${MONTHS.map((_, i) => monthHtml(p.year, i + 1, Number(start), {}, true)).join("")}</div>`;
  const days = p.month ? new Date(Date.UTC(p.year, p.month, 0)).getUTCDate() : 0;
  return (
    <div className="grid gap-4">
      <Segmented label="Week starts on" value={start} onChange={setStart} options={[{ value: "0", label: "Sunday first" }, { value: "1", label: "Monday first" }]} />
      {p.month > 0 && (
        <div className="grid gap-3 sm:grid-cols-[8rem_1fr]">
          <Field label="Day"><select className="input" value={day} onChange={(e) => setDay(e.target.value)}>{Array.from({ length: days }, (_, i) => <option key={i + 1}>{i + 1}</option>)}</select></Field>
          <Field label="Note for that day"><input className="input" maxLength={60} value={notes[day] || ""} onChange={(e) => setNotes({ ...notes, [day]: e.target.value })} /></Field>
        </div>
      )}
      <div><button type="button" className="btn btn-primary btn-lg" onClick={() => printHtml(html, { page: p.month ? "A4 landscape" : "A4", margin: "10mm" })}>Print or save as PDF</button></div>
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
