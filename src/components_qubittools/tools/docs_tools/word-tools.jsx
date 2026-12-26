"use client";

import Result from "../../Result.jsx";
import { useCallback, useMemo, useRef, useState } from "react";
import Icon from "@/components/Icon";
import { ActionBar, CopyButton, Dropzone, ErrorNote, Field, Panel, ResultCard, Segmented, Toggle, textareaCls } from "../../kit.jsx";
import { loadScript, saveBlob } from "../../utils.js";
import { formatBytes } from "@/lib/qubit/image-math.js";
import { DOCX_FONTS, buildDocx, stem, textToBlocks } from "@/lib/qubit/office.js";
import { formatMinutes, textStats } from "@/lib/qubit/text-ops.js";
import { tidyMarkdown, wrapHtmlPage } from "@/lib/qubit/markdown.js";
import { exampleDocx } from "@/lib/qubit/word-templates.js";
import { Fold } from "../excel_tools/shared.jsx";
import { Done, Working, useTimed } from "../word_tools/fx.jsx";

// The six Word tools. mammoth (reads .docx), Turndown and DOMPurify are self-hosted files in /vendor/qubit, loaded only when needed.
// Documents are read and written in the browser; nothing is uploaded. Anything shown on the page has been through DOMPurify first.

let mmLib = null;
export function loadMammoth() {
  mmLib ||= (async () => {
    if (!window.mammoth) await loadScript("/vendor/qubit/mammoth.browser.min.js");
    if (!window.DOMPurify) await loadScript("/vendor/qubit/purify.min.js");
    return { mammoth: window.mammoth, purify: window.DOMPurify };
  })().catch((e) => { mmLib = null; throw e; });
  return mmLib;
}
let tdLib = null;
export function loadTurndown() {
  tdLib ||= (async () => {
    if (!window.TurndownService) await loadScript("/vendor/qubit/turndown.umd.js");
    if (!window.turndownPluginGfm) await loadScript("/vendor/qubit/turndown-plugin-gfm.js");
    return { Turndown: window.TurndownService, gfm: window.turndownPluginGfm };
  })().catch((e) => { tdLib = null; throw e; });
  return tdLib;
}

const MAX_BYTES = 40 * 1024 * 1024;
export const isDocx = (f) => /\.docx$/i.test(f.name) || f.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
export const DOCX_MIME = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
export const safeName = (s) => String(s).replace(/[\\/:*?"<>|\u0000-\u001f]+/g, "-").trim() || "document";
const clean = (purify, html, extra = {}) => purify.sanitize(html, { USE_PROFILES: { html: true }, ...extra });

/** Reads a .docx and turns it into whatever `convert(libs, arrayBuffer)` returns. Old .doc files are explained, not guessed at. */
export const exampleDocFile = async (name = "example.docx", text) => new File([await exampleDocx(text)], name);

export function useDocx(convert) {
  const { busy, error, took, run, reset: forget } = useTimed();
  const [doc, setDoc] = useState(null);
  const load = useCallback(async (file) => {
    const r = await run("Reading your file…", async () => {
      if (/\.doc$/i.test(file.name)) throw new Error("This is an old .doc file. Open it in Word and choose Save As > Word Document (.docx), then try again.");
      if (file.size > MAX_BYTES) throw new Error(`"${file.name}" is larger than ${formatBytes(MAX_BYTES)}, which is too big to open in a browser tab.`);
      const libs = await loadMammoth();
      const buf = await file.arrayBuffer();
      try { return await convert(libs, buf); }
      catch (e) {
        if (e && e.userMessage) throw e;
        throw new Error(`"${file.name}" could not be read. Is it a valid .docx file? Password-protected files cannot be opened here.`);
      }
    });
    if (r) setDoc({ file, ...r });
  }, [run, convert]);
  return { doc, load, reset: () => { setDoc(null); forget(); }, busy: !!busy, error, took };
}

// `example` lets a tool offer an example of its own: the page tools need one with page breaks in it.
export function DocDrop({ d, title = "Drop your Word file here", hint = "A .docx file.", example }) {
  if (d.doc) return null;
  return (
    <div className="grid gap-3">
      <ErrorNote>{d.error}</ErrorNote>
      <Dropzone multiple={false} accept=".docx,.doc" filter={(f) => isDocx(f) || /\.doc$/i.test(f.name)} onFiles={(f) => d.load(f[0])} title={d.busy ? "Opening your document…" : title} hint={hint} icon="newspaper" />
      {d.busy && <Working label="Uploading and reading your file…" bar />}
      <div><button type="button" className="btn btn-soft" data-example onClick={async () => d.load(example ? await example() : await exampleDocFile())}>Load example</button></div>
    </div>
  );
}

export function DocBar({ d, extra }) {
  return (
    <>
    <div className="card flex flex-wrap items-center gap-3 p-3">
      <span aria-hidden className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-white" style={{ background: "var(--tool)" }}><Icon name="newspaper" size={20} /></span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{d.doc.file.name}</p>
        <p className="text-muted text-xs">{formatBytes(d.doc.file.size)}{extra ? ` · ${extra}` : ""}</p>
      </div>
      <button type="button" className="btn btn-ghost btn-sm" onClick={d.reset}>Remove file</button>
    </div>
    {d.took !== null && <Done ms={d.took} label="File ready" />}
    </>
  );
}

const PREVIEW_CSS = `.doc-preview{line-height:1.7;overflow-wrap:anywhere}.doc-preview>*:first-child{margin-top:0}
.doc-preview h1,.doc-preview h2,.doc-preview h3,.doc-preview h4,.doc-preview h5,.doc-preview h6{font-weight:800;line-height:1.25;margin:1.3em 0 .5em}
.doc-preview h1{font-size:1.8em}.doc-preview h2{font-size:1.45em}.doc-preview h3{font-size:1.2em}
.doc-preview p,.doc-preview ul,.doc-preview ol,.doc-preview table,.doc-preview blockquote{margin:0 0 1em}
.doc-preview ul{list-style:disc;padding-inline-start:1.6em}.doc-preview ol{list-style:decimal;padding-inline-start:1.6em}
.doc-preview table{border-collapse:collapse;display:block;overflow:auto}.doc-preview th,.doc-preview td{border:1px solid var(--line,#d0d7de);padding:.4em .8em;vertical-align:top}
.doc-preview img{max-width:100%;height:auto}.doc-preview a{color:var(--tool);text-decoration:underline}.doc-preview blockquote{border-inline-start:4px solid var(--line,#d0d7de);padding:0 1em;color:var(--muted,#59636e)}`;

export function Preview({ html, empty = "Nothing to show: this document has no text." }) {
  return (
    <div className="card min-h-[200px] p-5 sm:p-8">
      <style>{PREVIEW_CSS}</style>
      {html ? <div className="doc-preview" dangerouslySetInnerHTML={{ __html: html }} /> : <p className="text-muted text-sm">{empty}</p>}
    </div>
  );
}

const SHOW_CHARS = 300_000;
const shown = (s) => (s.length > SHOW_CHARS ? `${s.slice(0, SHOW_CHARS)}\n…` : s);
const longNote = (s) => (s.length > SHOW_CHARS ? "Only the start is shown here because it is long. Copy and Download give you all of it." : undefined);

// ---- Word viewer -------------------------------------------------------------------------------------------------------

export const toHtml = async ({ mammoth, purify }, arrayBuffer) => {
  const r = await mammoth.convertToHtml({ arrayBuffer });
  return { html: clean(purify, r.value), notes: r.messages.length };
};

export function WordViewer() {
  const d = useDocx(toHtml);
  const words = useMemo(() => (d.doc ? textStats(d.doc.html.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ")).words : 0), [d.doc]);
  return (
    <div className="grid gap-5">
      <DocDrop d={d} title="Drop a Word file to read it" />
      {d.doc && (
        <>
          <DocBar d={d} extra={`about ${words.toLocaleString()} word${words === 1 ? "" : "s"}`} />
          <Fold><Preview html={d.doc.html} /></Fold>
          <p className="text-muted text-xs">This is a plain reading view: fonts, headers and footers, and page layout are not shown.{d.doc.notes ? ` ${d.doc.notes} part${d.doc.notes === 1 ? "" : "s"} of the document could not be shown exactly.` : ""}</p>
        </>
      )}
    </div>
  );
}

// ---- Word to text ------------------------------------------------------------------------------------------------------

const toText = async ({ mammoth }, arrayBuffer) => ({ text: (await mammoth.extractRawText({ arrayBuffer })).value.replace(/\n{3,}/g, "\n\n").trim() });

export function WordToText() {
  const d = useDocx(toText);
  const text = d.doc?.text || "";
  return (
    <div className="grid gap-5">
      <DocDrop d={d} title="Drop a Word file to get its text" />
      {d.doc && (
        <>
          <DocBar d={d} extra={`${textStats(text).words.toLocaleString()} words`} />
          <Fold>
          <Result title="Text">
            <textarea className={`${textareaCls} qt-bare`} style={{ minHeight: 360, fontFamily: "inherit" }} readOnly value={shown(text)} aria-label="Text from the document" />
            <p className="text-muted text-sm">{longNote(text) || "Pictures and formatting are left out."}</p>
          </Result>
          </Fold>
          <div className="flex flex-wrap gap-2">
            <CopyButton text={text} label="Copy text" />
            <button type="button" className="btn btn-primary btn-sm" disabled={!text} onClick={() => saveBlob(new Blob([text], { type: "text/plain;charset=utf-8" }), `${safeName(stem(d.doc.file.name))}.txt`)}>Download .txt</button>
          </div>
        </>
      )}
    </div>
  );
}

// ---- Word to HTML ------------------------------------------------------------------------------------------------------

export function WordToHtml() {
  const [pictures, setPictures] = useState(true);
  const [page, setPage] = useState(true);
  const d = useDocx(toHtml);
  const out = useMemo(() => {
    if (!d.doc) return "";
    const body = pictures ? d.doc.html : d.doc.html.replace(/<img\b[^>]*>/gi, "");
    return page ? wrapHtmlPage(body, { title: stem(d.doc.file.name) }) : body;
  }, [d.doc, pictures, page]);
  return (
    <div className="grid gap-5">
      <DocDrop d={d} title="Drop a Word file to turn it into HTML" />
      {d.doc && (
        <>
          <DocBar d={d} />
          <Panel title="Options">
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              <Toggle checked={page} onChange={setPage}>Complete web page (turn off for just the content)</Toggle>
              <Toggle checked={pictures} onChange={setPictures}>Include pictures (saved inside the file)</Toggle>
            </div>
          </Panel>
          <Fold>
          <Result title="HTML">
            <textarea className={`${textareaCls} qt-bare`} style={{ minHeight: 300 }} readOnly value={shown(out)} aria-label="HTML" spellCheck={false} />
            {longNote(out) && <p className="text-muted text-sm">{longNote(out)}</p>}
          </Result>
          </Fold>
          <div className="flex flex-wrap gap-2">
            <CopyButton text={out} label="Copy HTML" />
            <button type="button" className="btn btn-primary btn-sm" disabled={!out} onClick={() => saveBlob(new Blob([out], { type: "text/html;charset=utf-8" }), `${safeName(stem(d.doc.file.name))}.html`)}>Download .html</button>
          </div>
        </>
      )}
    </div>
  );
}

// ---- Word to Markdown --------------------------------------------------------------------------------------------------

const toMarkdown = async ({ mammoth, purify }, arrayBuffer) => {
  const { Turndown, gfm } = await loadTurndown();
  const r = await mammoth.convertToHtml({ arrayBuffer });
  const td = new Turndown({ headingStyle: "atx", bulletListMarker: "-", codeBlockStyle: "fenced", emDelimiter: "_", hr: "---" });
  if (gfm) td.use(gfm.gfm);
  td.remove(["script", "style", "noscript", "img"]);
  const md = td.turndown(clean(purify, r.value, { FORBID_TAGS: ["img"] })).trim();
  return { md: tidyMarkdown(md).replace(/\n{3,}/g, "\n\n") };
};

export function WordToMarkdown() {
  const d = useDocx(toMarkdown);
  const md = d.doc?.md || "";
  return (
    <div className="grid gap-5">
      <DocDrop d={d} title="Drop a Word file to turn it into Markdown" />
      {d.doc && (
        <>
          <DocBar d={d} />
          <Fold>
          <Result title="Markdown">
            <textarea className={`${textareaCls} qt-bare`} style={{ minHeight: 360 }} readOnly value={shown(md)} aria-label="Markdown" spellCheck={false} />
            <p className="text-muted text-sm">{longNote(md) || "Headings, lists, bold, italic, links and tables are kept. Pictures are left out."}</p>
          </Result>
          </Fold>
          <div className="flex flex-wrap gap-2">
            <CopyButton text={md} label="Copy Markdown" />
            <button type="button" className="btn btn-primary btn-sm" disabled={!md} onClick={() => saveBlob(new Blob([md], { type: "text/markdown;charset=utf-8" }), `${safeName(stem(d.doc.file.name))}.md`)}>Download .md</button>
          </div>
        </>
      )}
    </div>
  );
}

// ---- Text to Word ------------------------------------------------------------------------------------------------------

const SAMPLE = "# My document\n\nWrite or paste your text here. Blank lines start a new paragraph.\n\n## A list\n- **Bold**, *italic* and `code` work\n- So do bullet points\n\n1. And numbered lists\n2. That start again at 1\n";

export function TextToWord() {
  const job = useTimed();
  const [text, setText] = useState("");
  const [name, setName] = useState("document");
  const [font, setFont] = useState("Calibri");
  const [size, setSize] = useState(11);
  const [result, setResult] = useState(null);
  const file = useRef(null);
  const blocks = useMemo(() => textToBlocks(text), [text]);
  const edit = (fn) => (v) => { fn(v); setResult(null); };
  const go = () => job.run("Making your Word file…", async () => {
    const bytes = buildDocx(blocks, { font, size, title: name });
    setResult([{ name: `${safeName(name)}.docx`, blob: new Blob([bytes], { type: DOCX_MIME }), extra: `${blocks.length} block${blocks.length === 1 ? "" : "s"}` }]);
  });
  return (
    <div className="grid gap-5">
      <Field label="Your text" hint="Plain text works. For structure, use # Heading, ## Subheading, - bullets, 1. numbered lists, **bold**, *italic* and --- for a new page.">
        <textarea className={textareaCls} style={{ minHeight: 300, fontFamily: "inherit" }} value={text} onChange={(e) => edit(setText)(e.target.value)} placeholder={SAMPLE} aria-label="Your text" />
      </Field>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => file.current?.click()}>Open a .txt or .md file</button>
        <input ref={file} type="file" hidden accept=".txt,.md,.markdown,text/plain,text/markdown" onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f && f.size < 5_000_000) { edit(setText)(await f.text()); setName(stem(f.name)); } }} />
        <button type="button" className="btn btn-ghost btn-sm" data-example onClick={() => edit(setText)(SAMPLE)}>Load example</button>
        <button type="button" className="btn btn-ghost btn-sm" disabled={!text} onClick={() => edit(setText)("")}>Remove</button>
      </div>
      {blocks.length > 0 && <Fold><div className="card grid gap-2 p-5 text-sm">{blocks.slice(0, 60).map((b, i) => (b.type === "break" ? <hr key={i} /> : b.type === "table" ? <p key={i}>{b.rows.map((r) => r.join(" | ")).join(" / ")}</p> : <p key={i} className={b.type === "h" ? "text-lg font-extrabold" : ""}>{b.type === "li" ? "• " : ""}{b.runs.map((r, k) => <span key={k} className={`${r.bold ? "font-bold" : ""} ${r.italic ? "italic" : ""}`}>{r.text}</span>)}</p>))}</div></Fold>}
      <Panel title="Look">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="File name"><input className="input" value={name} onChange={(e) => edit(setName)(e.target.value)} aria-label="File name" /></Field>
          <Field label="Font"><select className="input" value={font} onChange={(e) => edit(setFont)(e.target.value)} aria-label="Font">{DOCX_FONTS.map((f) => <option key={f}>{f}</option>)}</select></Field>
          <Field label="Text size"><Segmented label="Text size" value={size} onChange={edit(setSize)} options={[{ value: 10, label: "10" }, { value: 11, label: "11" }, { value: 12, label: "12" }, { value: 14, label: "14" }]} /></Field>
        </div>
      </Panel>
      <ErrorNote>{job.error}</ErrorNote>
      <ActionBar onClick={go} busy={!!job.busy} disabled={!blocks.length}>Make Word file</ActionBar>
      {job.busy && <Working label={job.busy} />}
      {result && job.took !== null && <Done ms={job.took} />}
      {result && <ResultCard title="Your Word file is ready" files={result} note="Opens in Word, Google Docs, LibreOffice and Pages." onReset={() => setResult(null)} />}
    </div>
  );
}

// ---- Word statistics ---------------------------------------------------------------------------------------------------

const STOP = new Set("a about after all also an and any are as at be been but by can could did do does for from had has have he her his how i if in into is it its just may me more most my no not of on one or our out she so some than that the their them then there these they this to was we were what when which who will with would you your".split(" "));

export function WordStats() {
  const d = useDocx(toText);
  const s = useMemo(() => {
    if (!d.doc) return null;
    const t = d.doc.text;
    const st = textStats(t);
    const freq = new Map();
    for (const w of t.toLowerCase().match(/[\p{L}\p{N}'’-]+/gu) || []) {
      const k = w.replace(/^['’-]+|['’-]+$/g, "");
      if (k.length > 2 && !STOP.has(k) && !/^\d+$/.test(k)) freq.set(k, (freq.get(k) || 0) + 1);
    }
    const top = [...freq].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 10);
    return { st, top, pages: Math.max(st.words ? 1 : 0, Math.ceil(st.words / 500)), avg: st.sentences ? st.words / st.sentences : 0 };
  }, [d.doc]);
  const cards = s && [
    ["Words", s.st.words.toLocaleString()],
    ["Characters", s.st.characters.toLocaleString()],
    ["Characters without spaces", s.st.charactersNoSpaces.toLocaleString()],
    ["Sentences", s.st.sentences.toLocaleString()],
    ["Paragraphs", s.st.paragraphs.toLocaleString()],
    ["Pages (about)", s.pages.toLocaleString()],
    ["Reading time", formatMinutes(s.st.readingMinutes)],
    ["Speaking time", formatMinutes(s.st.speakingMinutes)],
    ["Words per sentence", s.avg ? s.avg.toFixed(1) : "0"],
  ];
  return (
    <div className="grid gap-5">
      <DocDrop d={d} title="Drop a Word file to count it" />
      {d.doc && s && (
        <>
          <DocBar d={d} />
          <Fold what="counts">
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {cards.map(([k, v]) => (
              <li key={k} className="card p-4"><p className="text-muted text-sm font-semibold">{k}</p><p className="mt-1 text-2xl font-extrabold tabular-nums">{v}</p></li>
            ))}
          </ul>
          </Fold>
          <p className="text-muted text-xs">Counted from the text of the document (not headers, footers or text boxes). Pages are estimated at 500 words each, so Word may show a different number.</p>
          {s.top.length > 0 && (
            <Panel title="Most used words" out>
              <ol className="grid gap-1.5 sm:grid-cols-2">
                {s.top.map(([w, n]) => (
                  <li key={w} className="flex items-center gap-3 text-sm"><span className="min-w-0 flex-1 truncate font-semibold">{w}</span><span className="h-2 rounded-full" style={{ width: `${Math.max(8, (n / s.top[0][1]) * 90)}px`, background: "var(--tool)" }} aria-hidden /><span className="text-muted w-8 text-end tabular-nums">{n}</span></li>
                ))}
              </ol>
            </Panel>
          )}
        </>
      )}
    </div>
  );
}
