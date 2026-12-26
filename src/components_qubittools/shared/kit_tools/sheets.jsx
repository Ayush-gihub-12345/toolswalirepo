"use client";

import { useEffect, useMemo, useState } from "react";
import { DAYS, MONTHS, SIZES, paperSvg, sheetOf, weeks } from "@/lib/qubit-kits/paper.js";
import { TEMPLATES, fieldsOf, fill } from "@/lib/qubit-kits/templates.js";
import { CopyButton, Field, Panel, Segmented, Toggle } from "../../kit.jsx";
import { savePng, saveText, esc, printHtml } from "./output.js";

const fitted = (svg) => svg.replace(/ width="[^"]*" height="[^"]*"/, ' style="width:100%;height:auto"');
const Sheet = ({ html }) => <div className="mx-auto w-full max-w-2xl overflow-x-auto rounded-xl border border-[var(--line)] bg-white p-4 text-[#111] shadow-sm" dangerouslySetInnerHTML={{ __html: html }} />;

export function Paper({ p, id }) {
  const svg = useMemo(() => paperSvg(p.kind, p.gap, p.size), [p]);
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-primary btn-lg" onClick={() => printHtml(svg, { page: `${SIZES[p.size][0]}mm ${SIZES[p.size][1]}mm`, margin: "0" })}>Print or save as PDF</button>
        <button type="button" className="btn btn-soft" onClick={() => saveText(svg, `${id}.svg`, "image/svg+xml")}>Download SVG</button>
        <button type="button" className="btn btn-soft" onClick={() => savePng(svg, `${id}.png`, 2480)}>Download PNG</button>
      </div>
      <p className="text-muted text-sm">For true sizes, print at 100% (not “fit to page”) on {p.size} paper.</p>
      <Sheet html={fitted(svg)} />
    </div>
  );
}

const SHEET_CSS = "h2{margin:0 0 4mm;font-size:16pt}.who{display:flex;justify-content:space-between;margin-bottom:6mm}ol{columns:2;column-gap:12mm;font-size:14pt;padding-left:8mm}li{margin-bottom:8mm;break-inside:avoid}ol.key li{margin-bottom:2mm;font-size:11pt}";
export function Worksheet({ p, id }) {
  const [seed, setSeed] = useState(1), [count, setCount] = useState("30"), [key, setKey] = useState(true);
  useEffect(() => { setSeed(Math.floor(Math.random() * 1e6) + 1); }, [id]);
  const list = sheetOf(p, seed, Number(count));
  const title = id.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase());
  const questions = `<h2>${esc(title)}</h2><div class="who"><span>Name: ____________________</span><span>Date: __________</span><span>Score: ____ / ${list.length}</span></div><ol>${list.map(([q]) => `<li>${esc(q)} ________</li>`).join("")}</ol>`;
  const answers = `<h2>Answer key (sheet ${seed})</h2><ol class="key">${list.map(([q, a]) => `<li>${esc(q)} <b>${esc(a)}</b></li>`).join("")}</ol>`;
  return (
    <div className="grid gap-4">
      <Segmented label="Number of questions" value={count} onChange={setCount} options={["10", "20", "30", "40", "60"].map((v) => ({ value: v, label: `${v} questions` }))} />
      <Toggle checked={key} onChange={setKey}>Print the answer key on its own page</Toggle>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-primary btn-lg" onClick={() => printHtml(`<div class="page">${questions}</div>${key ? `<div class="page">${answers}</div>` : ""}`, { css: SHEET_CSS })}>Print or save as PDF</button>
        <button type="button" className="btn btn-soft" onClick={() => setSeed(Math.floor(Math.random() * 1e6) + 1)}>New questions</button>
      </div>
      <Sheet html={`<style>.ws ol{columns:2;list-style:decimal;padding-left:2rem}.ws li{margin-bottom:.8rem}.ws .who{display:flex;flex-wrap:wrap;gap:1rem;margin-bottom:1rem}.ws h2{font-weight:700;margin-bottom:.5rem}</style><div class="ws">${questions}</div>`} />
      <details className="card p-4"><summary className="cursor-pointer font-semibold">Show the answers</summary><ol className="mt-3 grid list-decimal gap-1 pl-6 text-sm sm:grid-cols-2">{list.map(([q, a], i) => <li key={i}>{q} <b>{a}</b></li>)}</ol></details>
    </div>
  );
}

export function Tracing({ p }) {
  const [copies, setCopies] = useState("6");
  const row = (solid) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 34" style="width:100%;height:auto">${[4, 17, 30].map((y, i) => `<line x1="0" x2="180" y1="${y}" y2="${y}" stroke="${i === 1 ? "#9ab4d6" : "#475569"}" stroke-width="0.3"${i === 1 ? ' stroke-dasharray="2 2"' : ""}/>`).join("")}${Array.from({ length: 6 }, (_, i) => `<text x="${15 + i * 30}" y="28" text-anchor="middle" font-size="30" font-family="sans-serif" fill="${solid && i === 0 ? "#111" : "none"}" stroke="#64748b" stroke-width="0.35" stroke-dasharray="${solid && i === 0 ? "0" : "1.2 1"}">${esc(p.text)}</text>`).join("")}</svg>`;
  const page = `<div style="display:grid;gap:6mm">${Array.from({ length: Number(copies) }, (_, i) => row(i === 0 || i % 2 === 0)).join("")}</div>`;
  return (
    <div className="grid gap-4">
      <Segmented label="Rows" value={copies} onChange={setCopies} options={["4", "6", "8"].map((v) => ({ value: v, label: `${v} rows` }))} />
      <div><button type="button" className="btn btn-primary btn-lg" onClick={() => printHtml(page)}>Print or save as PDF</button></div>
      <Sheet html={page} />
    </div>
  );
}

function monthHtml(year, month, start, notes, small) {
  const names = Array.from({ length: 7 }, (_, i) => DAYS[(i + start) % 7].slice(0, small ? 1 : 3)), cell = small ? "padding:1px;text-align:center;font-size:8pt" : "border:1px solid #94a3b8;height:22mm;vertical-align:top;padding:2px 4px";
  return `<table style="width:100%;border-collapse:collapse;table-layout:fixed"><caption style="font-weight:700;font-size:${small ? "11pt" : "20pt"};padding:4px">${MONTHS[month - 1]} ${year}</caption><thead><tr>${names.map((n) => `<th style="font-size:${small ? "8pt" : "11pt"}">${n}</th>`).join("")}</tr></thead><tbody>${weeks(year, month, start).map((w) => `<tr>${w.map((d) => `<td style="${cell}">${d || ""}${!small && d && notes[d] ? `<div style="font-size:8pt;word-wrap:break-word">${esc(notes[d])}</div>` : ""}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
}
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
