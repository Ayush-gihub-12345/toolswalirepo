"use client";

import Result from "../../Result.jsx";
import { useMemo, useState } from "react";
import { CASE_MODES, convertCase, formatMinutes, lineOps, textStats } from "@/lib/qubit/text-ops.js";
import { CopyButton, Field, Panel, Segmented, Toggle, textareaCls } from "../../kit.jsx";
import { saveBlob } from "../../utils.js";

function Stat({ label, value }) {
  return (
    <div data-stat className="card px-4 py-3 text-center">
      <p className="text-2xl font-extrabold tabular-nums" style={{ color: "var(--tool)" }}>{value}</p>
      <p className="text-muted text-xs font-medium">{label}</p>
    </div>
  );
}

export function WordCounter() {
  const [text, setText] = useState("");
  const s = useMemo(() => textStats(text), [text]);
  const top = useMemo(() => {
    const counts = new Map();
    for (const w of text.toLowerCase().match(/[\p{L}\p{N}']{3,}/gu) || []) counts.set(w, (counts.get(w) || 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 8);
  }, [text]);
  return (
    <div className="grid gap-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        <Stat label="Words" value={s.words.toLocaleString()} />
        <Stat label="Characters" value={s.characters.toLocaleString()} />
        <Stat label="No spaces" value={s.charactersNoSpaces.toLocaleString()} />
        <Stat label="Sentences" value={s.sentences.toLocaleString()} />
        <Stat label="Paragraphs" value={s.paragraphs.toLocaleString()} />
        <Stat label="Reading time" value={formatMinutes(s.readingMinutes)} />
      </div>
      <textarea className={textareaCls} style={{ minHeight: 320 }} value={text} onChange={(e) => setText(e.target.value)} placeholder="Type or paste your text here…" aria-label="Text to count" />
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setText("")} disabled={!text}>Clear</button>
        <span className="text-muted text-sm">Speaking time: {formatMinutes(s.speakingMinutes)}</span>
      </div>
      {top.length > 0 && (
        <Panel title="Most used words" out>
          <ul className="flex flex-wrap gap-2">{top.map(([w, n]) => <li key={w} className="badge badge-brand !h-8 !px-3 text-sm">{w} <b className="ml-1">{n}</b></li>)}</ul>
        </Panel>
      )}
    </div>
  );
}

export function CaseConverter() {
  const [text, setText] = useState("");
  const [mode, setMode] = useState("title");
  const out = useMemo(() => convertCase(text, mode), [text, mode]);
  return (
    <div className="grid gap-5">
      <Segmented label="Case style" value={mode} onChange={setMode} options={CASE_MODES.map((m) => ({ value: m.id, label: m.label }))} />
      <div className="grid gap-4">
        <Field label="Your text"><textarea className={textareaCls} value={text} onChange={(e) => setText(e.target.value)} placeholder="Type or paste text…" /></Field>
        <Result actions={<CopyButton text={out} label="Copy result" />}><textarea aria-label="Result" className={`${textareaCls} qt-bare`} value={out} readOnly placeholder="The converted text appears here" /></Result>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setText(out)} disabled={!text}>Use result as input</button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setText("")} disabled={!text}>Clear</button>
      </div>
    </div>
  );
}

export function LineTools() {
  const [text, setText] = useState("");
  const [sort, setSort] = useState("none");
  const [dedupe, setDedupe] = useState(true);
  const [trim, setTrim] = useState(true);
  const [removeEmpty, setRemoveEmpty] = useState(true);
  const [reverse, setReverse] = useState(false);
  const [ignoreCase, setIgnoreCase] = useState(false);
  const r = useMemo(() => lineOps(text, { sort, dedupe, trim, removeEmpty, reverse, ignoreCase }), [text, sort, dedupe, trim, removeEmpty, reverse, ignoreCase]);
  return (
    <div className="grid gap-5">
      <Panel title="Options">
        <div className="grid gap-4">
          <Field label="Sort"><Segmented label="Sort" value={sort} onChange={setSort} options={[{ value: "none", label: "Keep order" }, { value: "az", label: "A → Z" }, { value: "za", label: "Z → A" }, { value: "short", label: "Shortest first" }, { value: "long", label: "Longest first" }]} /></Field>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <Toggle checked={dedupe} onChange={setDedupe}>Remove duplicate lines</Toggle>
            <Toggle checked={ignoreCase} onChange={setIgnoreCase}>Ignore upper/lower case</Toggle>
            <Toggle checked={trim} onChange={setTrim}>Trim spaces</Toggle>
            <Toggle checked={removeEmpty} onChange={setRemoveEmpty}>Remove empty lines</Toggle>
            <Toggle checked={reverse} onChange={setReverse}>Reverse order</Toggle>
          </div>
        </div>
      </Panel>
      <div className="grid gap-4">
        <Field label="Your lines"><textarea className={textareaCls} value={text} onChange={(e) => setText(e.target.value)} placeholder="One item per line…" /></Field>
        <Result title={text ? `Result: ${r.after} of ${r.before} lines` : "Result"} actions={<div className="flex flex-wrap gap-2"><CopyButton text={text ? r.text : ""} label="Copy result" /><button type="button" className="btn btn-soft btn-sm" disabled={!text} onClick={() => saveBlob(new Blob([r.text], { type: "text/plain" }), "lines.txt")}>Download .txt</button></div>}><textarea aria-label="Result" className={`${textareaCls} qt-bare`} value={text ? r.text : ""} readOnly /></Result>
      </div>
    </div>
  );
}
