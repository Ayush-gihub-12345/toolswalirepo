"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CopyButton, ErrorNote, Field, Panel, Segmented, Toggle, textareaCls } from "../kit.jsx";
import { loadScript, saveBlob } from "../utils.js";
import {
  PAGE_SIZES, SAMPLE_MARKDOWN, TEXT_SIZES, escapeHtml, fileNameFor, firstHeading, markdownStats, prefixLines, printPage, renderMarkdown, tidyMarkdown, wrapHtmlPage, wrapSelection,
} from "@/lib/qubit/markdown.js";

// The four Markdown tools. The converters (marked, Turndown, DOMPurify) are self-hosted files in /vendor/qubit, loaded only here.
// Everything the visitor types stays in the browser. Whatever is shown on the page has always been through DOMPurify first.

let mdLibs = null;
function loadMd() {
  mdLibs ||= (async () => {
    if (!window.marked) await loadScript("/vendor/qubit/marked.umd.js");
    if (!window.DOMPurify) await loadScript("/vendor/qubit/purify.min.js");
    return { marked: window.marked, purify: window.DOMPurify };
  })().catch((e) => { mdLibs = null; throw e; });
  return mdLibs;
}
let tdLibs = null;
function loadTurndown() {
  tdLibs ||= (async () => {
    if (!window.TurndownService) await loadScript("/vendor/qubit/turndown.umd.js");
    if (!window.turndownPluginGfm) await loadScript("/vendor/qubit/turndown-plugin-gfm.js");
    if (!window.DOMPurify) await loadScript("/vendor/qubit/purify.min.js");
    return { Turndown: window.TurndownService, gfm: window.turndownPluginGfm, purify: window.DOMPurify };
  })().catch((e) => { tdLibs = null; throw e; });
  return tdLibs;
}

function useLibs(loader) {
  const [libs, setLibs] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let live = true;
    loader().then((l) => live && setLibs(l)).catch(() => live && setError("Could not load the converter. Check your connection and try again."));
    return () => { live = false; };
  }, [loader]);
  return { libs, error };
}

const sanitizer = (purify) => (html) => purify.sanitize(html, { USE_PROFILES: { html: true } });

// Styles for the rendered Markdown, kept here so the preview looks like a document in both light and dark mode.
const PREVIEW_CSS = `.md-preview{line-height:1.7;overflow-wrap:anywhere}.md-preview>*:first-child{margin-top:0}
.md-preview h1,.md-preview h2,.md-preview h3,.md-preview h4{font-weight:800;line-height:1.25;margin:1.4em 0 .5em}
.md-preview h1{font-size:1.9em;border-bottom:1px solid var(--line,#d0d7de);padding-bottom:.25em}.md-preview h2{font-size:1.5em;border-bottom:1px solid var(--line,#d0d7de);padding-bottom:.25em}.md-preview h3{font-size:1.2em}
.md-preview p,.md-preview ul,.md-preview ol,.md-preview blockquote,.md-preview pre,.md-preview table{margin:0 0 1em}
.md-preview ul{list-style:disc;padding-inline-start:1.6em}.md-preview ol{list-style:decimal;padding-inline-start:1.6em}.md-preview li>ul,.md-preview li>ol{margin:.3em 0}
.md-preview li:has(>input[type=checkbox]){list-style:none;margin-inline-start:-1.4em}.md-preview input[type=checkbox]{margin-inline-end:.5em}
.md-preview code{background:var(--surface-3,#eef0f2);border-radius:4px;padding:.12em .35em;font-size:.9em}
.md-preview pre{background:var(--surface-3,#eef0f2);border-radius:8px;padding:1em;overflow:auto}.md-preview pre code{background:none;padding:0}
.md-preview blockquote{border-inline-start:4px solid var(--line,#d0d7de);padding:0 1em;color:var(--muted,#59636e)}
.md-preview table{border-collapse:collapse;display:block;overflow:auto}.md-preview th,.md-preview td{border:1px solid var(--line,#d0d7de);padding:.4em .8em}.md-preview th{background:var(--surface-3,#eef0f2)}
.md-preview img{max-width:100%;height:auto}.md-preview hr{border:0;border-top:1px solid var(--line,#d0d7de);margin:1.6em 0}.md-preview a{color:var(--tool);text-decoration:underline}`;

function Preview({ html, empty = "The preview appears here." }) {
  return (
    <div className="card min-h-[220px] p-5">
      <style>{PREVIEW_CSS}</style>
      {html ? <div className="md-preview" dangerouslySetInnerHTML={{ __html: html }} /> : <p className="text-muted text-sm">{empty}</p>}
    </div>
  );
}

const isMdFile = (f) => /\.(md|markdown|mdown|txt)$/i.test(f.name) || /^text\//.test(f.type);
function OpenFile({ onText, accept = ".md,.markdown,.txt,text/markdown,text/plain", label = "Open a file" }) {
  const ref = useRef(null);
  return (
    <>
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => ref.current?.click()}>{label}</button>
      <input ref={ref} type="file" hidden accept={accept} onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f && isMdFile(f) && f.size < 5_000_000) onText(await f.text(), f.name); }} />
    </>
  );
}

// ---- Markdown editor ---------------------------------------------------------------------------------------------------

const DRAFT = "qt-markdown-draft";
const readDraft = () => { try { return localStorage.getItem(DRAFT) || ""; } catch { return ""; } };
const saveDraft = (v) => { try { v ? localStorage.setItem(DRAFT, v) : localStorage.removeItem(DRAFT); } catch { /* private mode: no draft */ } };

export function MarkdownEditor() {
  const { libs, error } = useLibs(loadMd);
  const [text, setText] = useState("");
  const [view, setView] = useState("write"); // small screens: write or preview. Wide screens show both.
  const area = useRef(null);
  const [fresh, setFresh] = useState(true);
  useEffect(() => { setText(readDraft() || SAMPLE_MARKDOWN); setFresh(false); }, []);
  useEffect(() => { if (!fresh) saveDraft(text === SAMPLE_MARKDOWN ? "" : text); }, [text, fresh]);
  const html = useMemo(() => (libs ? renderMarkdown(text, { marked: libs.marked, sanitize: sanitizer(libs.purify) }) : ""), [libs, text]);
  const stats = useMemo(() => markdownStats(text), [text]);

  const apply = useCallback((fn) => {
    const el = area.current;
    if (!el) return;
    const r = fn(text, el.selectionStart, el.selectionEnd);
    setText(r.text);
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(r.start, r.end); });
  }, [text]);
  const wrap = (a, b, ph) => () => apply((t, s, e) => wrapSelection(t, s, e, a, b ?? a, ph));
  const prefix = (p, numbered) => () => apply((t, s, e) => prefixLines(t, s, e, p, numbered));
  const link = () => apply((t, s, e) => { const r = wrapSelection(t, s, e, "[", "](https://)", "link text"); return { ...r, start: r.end + 2, end: r.end + 10 }; });
  const table = () => apply((t, s) => { const ins = "\n| Column 1 | Column 2 |\n| --- | --- |\n| Cell | Cell |\n"; return { text: t.slice(0, s) + ins + t.slice(s), start: s + ins.length, end: s + ins.length }; });
  const onKey = (e) => {
    if (!(e.ctrlKey || e.metaKey)) return;
    const k = e.key.toLowerCase();
    if (k === "b") { e.preventDefault(); wrap("**")(); } else if (k === "i") { e.preventDefault(); wrap("*")(); } else if (k === "k") { e.preventDefault(); link(); }
  };
  const title = firstHeading(text);
  const tools = [
    ["Bold", "B", wrap("**", "**", "bold text")], ["Italic", "I", wrap("*", "*", "italic text")], ["Heading", "H", prefix("## ")], ["Link", "Link", link],
    ["Code", "</>", wrap("`", "`", "code")], ["Bulleted list", "• List", prefix("- ")], ["Numbered list", "1. List", prefix("", true)], ["Quote", "Quote", prefix("> ")], ["Table", "Table", table],
  ];
  return (
    <div className="grid gap-4">
      <ErrorNote>{error}</ErrorNote>
      <div className="flex flex-wrap items-center gap-2" role="toolbar" aria-label="Formatting">
        {tools.map(([label, short, fn]) => <button key={label} type="button" className="btn btn-soft btn-sm" aria-label={label} title={label} onClick={fn}>{short}</button>)}
      </div>
      <div className="lg:hidden"><Segmented label="View" value={view} onChange={setView} options={[{ value: "write", label: "Write" }, { value: "preview", label: "Preview" }]} /></div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className={view === "write" ? "" : "hidden lg:block"}>
          <textarea ref={area} className={textareaCls} style={{ minHeight: 480 }} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={onKey} spellCheck aria-label="Markdown text" placeholder="Write Markdown here…" />
        </div>
        <div className={view === "preview" ? "" : "hidden lg:block"}><Preview html={html} empty={libs ? "Nothing to preview yet." : "Loading the preview…"} /></div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <CopyButton text={text} label="Copy Markdown" />
        <button type="button" className="btn btn-soft btn-sm" disabled={!text} onClick={() => saveBlob(new Blob([text], { type: "text/markdown" }), fileNameFor(title, "md"))}>Download .md</button>
        <button type="button" className="btn btn-soft btn-sm" disabled={!html} onClick={() => saveBlob(new Blob([wrapHtmlPage(html, { title: title || "Document" })], { type: "text/html" }), fileNameFor(title, "html"))}>Download .html</button>
        <OpenFile onText={(t) => setText(t)} />
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setText("")} disabled={!text}>Clear</button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setText(SAMPLE_MARKDOWN)}>Example</button>
        <span className="text-muted ml-auto text-sm tabular-nums">{stats.words.toLocaleString()} words · {stats.characters.toLocaleString()} characters</span>
      </div>
    </div>
  );
}

// ---- Markdown to HTML --------------------------------------------------------------------------------------------------

export function MarkdownToHtml() {
  const { libs, error } = useLibs(loadMd);
  const [text, setText] = useState("");
  const [breaks, setBreaks] = useState(false);
  const [page, setPage] = useState(false);
  const [clean, setClean] = useState(true);
  const [show, setShow] = useState("code");
  const code = useMemo(() => {
    if (!libs) return "";
    const body = renderMarkdown(text, { marked: libs.marked, breaks, sanitize: clean ? sanitizer(libs.purify) : undefined });
    return page && body ? wrapHtmlPage(body, { title: firstHeading(text) || "Document" }) : body;
  }, [libs, text, breaks, page, clean]);
  // What is shown on this page is always cleaned, whatever the code output option says.
  const preview = useMemo(() => (libs ? renderMarkdown(text, { marked: libs.marked, breaks, sanitize: sanitizer(libs.purify) }) : ""), [libs, text, breaks]);
  return (
    <div className="grid gap-5">
      <ErrorNote>{error}</ErrorNote>
      <Panel title="Options">
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <Toggle checked={breaks} onChange={setBreaks}>A single new line becomes a line break</Toggle>
          <Toggle checked={page} onChange={setPage}>Make a full HTML page</Toggle>
          <Toggle checked={clean} onChange={setClean}>Clean the HTML (remove scripts and unsafe code)</Toggle>
        </div>
      </Panel>
      <div className="grid gap-4 lg:grid-cols-2">
        <Field label="Your Markdown"><textarea className={textareaCls} style={{ minHeight: 360 }} value={text} onChange={(e) => setText(e.target.value)} placeholder="# Paste or type Markdown here" /></Field>
        <div className="grid gap-2">
          <div className="flex items-center justify-between gap-3"><span className="text-sm font-semibold">Result</span><Segmented label="Result view" value={show} onChange={setShow} options={[{ value: "code", label: "HTML code" }, { value: "preview", label: "Preview" }]} /></div>
          {show === "code"
            ? <textarea className={textareaCls} style={{ minHeight: 360 }} value={code} readOnly aria-label="HTML code" placeholder={libs ? "The HTML appears here" : "Loading the converter…"} />
            : <Preview html={preview} empty="Nothing to preview yet." />}
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <CopyButton text={code} label="Copy HTML" />
        <button type="button" className="btn btn-soft btn-sm" disabled={!code} onClick={() => saveBlob(new Blob([code], { type: "text/html" }), fileNameFor(firstHeading(text), "html"))}>Download .html</button>
        <OpenFile onText={(t) => setText(t)} />
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setText("")} disabled={!text}>Clear</button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setText(SAMPLE_MARKDOWN)}>Example</button>
      </div>
    </div>
  );
}

// ---- HTML to Markdown --------------------------------------------------------------------------------------------------

export function HtmlToMarkdown() {
  const { libs, error } = useLibs(loadTurndown);
  const [html, setHtml] = useState("");
  const [heading, setHeading] = useState("atx");
  const [bullet, setBullet] = useState("-");
  const [fence, setFence] = useState("fenced");
  const [gfm, setGfm] = useState(true);
  const [problem, setProblem] = useState("");
  const md = useMemo(() => {
    setProblem("");
    if (!libs || !html.trim()) return "";
    try {
      const td = new libs.Turndown({ headingStyle: heading, bulletListMarker: bullet, codeBlockStyle: fence, emDelimiter: "_", hr: "---" });
      if (gfm && libs.gfm) td.use(libs.gfm.gfm);
      td.remove(["script", "style", "noscript"]);
      const out = td.turndown(libs.purify.sanitize(html, { USE_PROFILES: { html: true } })).trim();
      return fence === "fenced" ? tidyMarkdown(out) : out;
    } catch {
      setProblem("That HTML could not be converted. Check that it is complete HTML and try again.");
      return "";
    }
  }, [libs, html, heading, bullet, fence, gfm]);
  // Pasting from a web page or a document brings the formatted version with it: use that instead of the plain text.
  const onPaste = (e) => {
    const h = e.clipboardData?.getData("text/html");
    if (h && /<[a-z][\s\S]*>/i.test(h)) { e.preventDefault(); setHtml(h.replace(/^[\s\S]*?<!--StartFragment-->|<!--EndFragment-->[\s\S]*$/g, "")); }
  };
  const looksPlain = html.trim() && !/<[a-z][\s\S]*>/i.test(html);
  return (
    <div className="grid gap-5">
      <ErrorNote>{error || problem}</ErrorNote>
      <Panel title="Options">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Headings"><Segmented label="Heading style" value={heading} onChange={setHeading} options={[{ value: "atx", label: "# Hash" }, { value: "setext", label: "Underline" }]} /></Field>
          <Field label="Bullets"><Segmented label="Bullet marker" value={bullet} onChange={setBullet} options={[{ value: "-", label: "-" }, { value: "*", label: "*" }, { value: "+", label: "+" }]} /></Field>
          <Field label="Code blocks"><Segmented label="Code block style" value={fence} onChange={setFence} options={[{ value: "fenced", label: "```" }, { value: "indented", label: "Indented" }]} /></Field>
        </div>
        <div className="mt-4"><Toggle checked={gfm} onChange={setGfm}>Tables and strikethrough (GitHub style)</Toggle></div>
      </Panel>
      <div className="grid gap-4 lg:grid-cols-2">
        <Field label="Your HTML" hint="Paste HTML code, or copy from a web page and paste it here: the formatting comes with it.">
          <textarea className={textareaCls} style={{ minHeight: 360 }} value={html} onChange={(e) => setHtml(e.target.value)} onPaste={onPaste} placeholder="<h1>Paste HTML or a web page here</h1>" aria-label="HTML" />
        </Field>
        <Field label="Markdown" hint={looksPlain ? "This looks like plain text, not HTML, so it is shown as it is." : undefined}>
          <textarea className={textareaCls} style={{ minHeight: 360 }} value={md} readOnly placeholder={libs ? "The Markdown appears here" : "Loading the converter…"} />
        </Field>
      </div>
      <div className="flex flex-wrap gap-2">
        <CopyButton text={md} label="Copy Markdown" />
        <button type="button" className="btn btn-soft btn-sm" disabled={!md} onClick={() => saveBlob(new Blob([md], { type: "text/markdown" }), fileNameFor(firstHeading(md), "md"))}>Download .md</button>
        <OpenFile onText={(t) => setHtml(t)} accept=".html,.htm,text/html,text/plain" label="Open an HTML file" />
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setHtml("")} disabled={!html}>Clear</button>
      </div>
    </div>
  );
}

// ---- Markdown to PDF ---------------------------------------------------------------------------------------------------

export function MarkdownToPdf() {
  const { libs, error } = useLibs(loadMd);
  const [text, setText] = useState("");
  const [size, setSize] = useState("a4");
  const [fontSize, setFontSize] = useState("m");
  const [note, setNote] = useState("");
  const html = useMemo(() => (libs ? renderMarkdown(text, { marked: libs.marked, sanitize: sanitizer(libs.purify) }) : ""), [libs, text]);
  // The browser's own print window makes the PDF: pick "Save as PDF" there. The page is printed from a hidden frame.
  const save = () => {
    setNote("");
    const frame = document.createElement("iframe");
    frame.setAttribute("aria-hidden", "true");
    frame.style.cssText = "position:fixed;inset-inline-end:0;bottom:0;width:0;height:0;border:0;visibility:hidden";
    document.body.appendChild(frame);
    const doc = frame.contentDocument;
    doc.open();
    doc.write(printPage(html, { title: firstHeading(text) || "Document", size, text: fontSize }));
    doc.close();
    const done = () => setTimeout(() => frame.remove(), 1000);
    setTimeout(() => {
      try { frame.contentWindow.focus(); frame.contentWindow.addEventListener("afterprint", done); frame.contentWindow.print(); setNote("In the print window, choose “Save as PDF” as the printer, then Save."); }
      catch { frame.remove(); setNote("Your browser did not open the print window. Try another browser, or use Ctrl+P (Cmd+P) on the preview."); }
      setTimeout(() => frame.isConnected && frame.remove(), 120000);
    }, 400);
  };
  return (
    <div className="grid gap-5">
      <ErrorNote>{error}</ErrorNote>
      <Panel title="Page">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Paper size"><Segmented label="Paper size" value={size} onChange={setSize} options={PAGE_SIZES.map((p) => ({ value: p.id, label: p.label }))} /></Field>
          <Field label="Text size"><Segmented label="Text size" value={fontSize} onChange={setFontSize} options={TEXT_SIZES.map((t) => ({ value: t.id, label: t.label }))} /></Field>
        </div>
      </Panel>
      <div className="grid gap-4 lg:grid-cols-2">
        <Field label="Your Markdown"><textarea className={textareaCls} style={{ minHeight: 420 }} value={text} onChange={(e) => setText(e.target.value)} placeholder="# Paste or type Markdown here" /></Field>
        <div className="grid gap-1.5"><span className="text-sm font-semibold">Preview</span><Preview html={html} empty={libs ? "Nothing to show yet." : "Loading…"} /></div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className="btn btn-primary btn-lg min-w-[12rem]" disabled={!html} onClick={save}>Save as PDF</button>
        <OpenFile onText={(t) => setText(t)} />
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setText("")} disabled={!text}>Clear</button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setText(SAMPLE_MARKDOWN)}>Example</button>
      </div>
      {note && <p className="text-muted text-sm" role="status">{note}</p>}
    </div>
  );
}

export { escapeHtml };
