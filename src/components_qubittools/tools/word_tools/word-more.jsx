"use client";

// Find and replace, compare, merge, case, pictures, PDF, Markdown and HTML to Word, and the templates.
import { useEffect, useRef, useState } from "react";
import { Dropzone, ErrorNote, Field, FileList, Panel, ResultCard, Segmented, Toggle, moveItem, textareaCls } from "../../kit.jsx";
import { loadScript, saveBlob, uid } from "../../utils.js";
import { Fold } from "../excel_tools/shared.jsx";
import { Status, Working, useTimed } from "./fx.jsx";
import { DOCX_MIME, DocBar, DocDrop, Preview, exampleDocFile, isDocx, loadMammoth, loadTurndown, safeName, toHtml, useDocx } from "../docs_tools/word-tools.jsx";
import { buildDocx, stem, textToBlocks } from "@/lib/qubit/office.js";
import { changeCase, diffLines, mergeDocx, pictures, replaceText } from "@/lib/qubit/docx-edit.js";
import { EXAMPLE_TEXT, EXAMPLE_TEXT_2, WORD_TEMPLATES } from "@/lib/qubit/word-templates.js";
import { clean as caseRule } from "@/lib/qubit/table-clean.js";

const docBlob = (bytes) => new Blob([bytes], { type: DOCX_MIME });
const bytesOf = async (file) => new Uint8Array(await file.arrayBuffer());
/** A .docx shown as a reading view. */
async function htmlOf(blob) {
  const libs = await loadMammoth();
  return (await toHtml(libs, await blob.arrayBuffer())).html;
}

/** One document in, a changed one out. */
function Change({ title, button, note, make, children }) {
  const d = useDocx(toHtml), job = useTimed();
  const [result, setResult] = useState(null);
  useEffect(() => { setResult(null); job.reset(); }, [d.doc]); // eslint-disable-line react-hooks/exhaustive-deps
  const go = async () => {
    setResult(null);
    const out = await job.run("Working on your document…", async () => {
      const made = await make(d.doc);
      return { ...made, html: await htmlOf(made.blob) };
    });
    if (out) setResult(out);
  };
  return (
    <div className="grid gap-5">
      <DocDrop d={d} title={title} />
      {d.doc && (
        <>
          <DocBar d={d} />
          <Fold><Preview html={d.doc.html} /></Fold>
          {children?.(() => { setResult(null); job.reset(); })}
          {note && <p className="text-muted text-sm">{note}</p>}
          <div><button type="button" className="btn btn-primary btn-lg" disabled={!!job.busy} onClick={go}>{button}</button></div>
          <Status job={job} />
          {result && (
            <>
              {result.said && <p className="font-semibold" role="status">{result.said}</p>}
              <Fold what="new document"><Preview html={result.html} /></Fold>
              <ResultCard title="Your file is ready" files={[{ name: result.name, blob: result.blob }]} onReset={() => { setResult(null); job.reset(); }} />
            </>
          )}
        </>
      )}
    </div>
  );
}

export function WordFindReplace() {
  const [o, setO] = useState({ find: "", to: "", matchCase: false, wholeWords: false });
  return (
    <Change title="Drop a Word file to find and replace in" button="Replace all" note="Fonts and formatting stay. A word split over two styles takes the style it starts in."
      make={async (doc) => {
        const { data, count } = await replaceText(await bytesOf(doc.file), o.find, o.to, o);
        return { name: `${safeName(stem(doc.file.name))}-replaced.docx`, blob: docBlob(data), said: `${count} ${count === 1 ? "match" : "matches"} replaced.` };
      }}>
      {(touched) => {
        const set = (p) => { setO((x) => ({ ...x, ...p })); touched(); };
        return (
          <Panel title="Find and replace">
            <div className="grid gap-4">
              <Field label="Find"><input className="input" aria-label="Find" value={o.find} onChange={(e) => set({ find: e.target.value })} /></Field>
              <Field label="Replace with"><input className="input" aria-label="Replace with" value={o.to} onChange={(e) => set({ to: e.target.value })} /></Field>
              <Toggle checked={o.matchCase} onChange={(matchCase) => set({ matchCase })}>Match capitals</Toggle>
              <Toggle checked={o.wholeWords} onChange={(wholeWords) => set({ wholeWords })}>Whole words only</Toggle>
            </div>
          </Panel>
        );
      }}
    </Change>
  );
}

const CASES = [["upper", "UPPER CASE"], ["lower", "lower case"], ["title", "Title Case"], ["sentence", "Sentence case"]];
export function WordCaseChanger() {
  const [mode, setMode] = useState("upper");
  return (
    <Change title="Drop a Word file to change its case" button="Change case" note="Fonts, styles, tables and pictures stay."
      make={async (doc) => {
        const data = await changeCase(await bytesOf(doc.file), (s) => (s.trim() ? caseRule(s, mode) : s));
        return { name: `${safeName(stem(doc.file.name))}-${mode}.docx`, blob: docBlob(data) };
      }}>
      {(touched) => <Panel title="Choose the case"><Segmented label="Case" value={mode} onChange={(v) => { setMode(v); touched(); }} options={CASES.map(([value, label]) => ({ value, label }))} /></Panel>}
    </Change>
  );
}

export function WordExtractImages() {
  const d = useDocx(toHtml), job = useTimed();
  const [found, setFound] = useState(null);
  useEffect(() => {
    setFound(null);
    if (!d.doc) { job.reset(); return undefined; }
    let urls = [], on = true;
    job.run("Looking for pictures…", async () => pictures(await bytesOf(d.doc.file))).then((list) => {
      if (!on || !list) return;
      const files = list.map((p) => ({ name: p.name, blob: new Blob([p.data], { type: /svg$/i.test(p.name) ? "image/svg+xml" : "" }) }));
      urls = files.map((f) => URL.createObjectURL(f.blob));
      setFound(files.map((f, i) => ({ ...f, preview: urls[i] })));
    });
    return () => { on = false; urls.forEach((u) => URL.revokeObjectURL(u)); };
  }, [d.doc]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="grid gap-5">
      <DocDrop d={d} title="Drop a Word file to take its pictures out" />
      {d.doc && (
        <>
          <DocBar d={d} />
          <Fold><Preview html={d.doc.html} /></Fold>
          <Status job={job} />
          {found && !found.length && <p className="card p-5 text-sm">This document has no pictures.</p>}
          {found?.length > 0 && <ResultCard title={`${found.length} ${found.length === 1 ? "picture" : "pictures"}`} files={found} />}
        </>
      )}
    </div>
  );
}

/** Text of the headings, paragraphs, lists and tables, placed on A4 pages. The PDF font has Latin letters only. */
async function htmlToPdf(html) {
  const { PDFDocument, StandardFonts } = await import("pdf-lib");
  const pdf = await PDFDocument.create(), plain = await pdf.embedFont(StandardFonts.Helvetica), bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const W = 595, H = 842, M = 56;
  let page = pdf.addPage([W, H]), y = H - M, lost = false;
  const latin = (s) => s.replace(/₹/g, "Rs ").replace(/\s+/g, " ").replace(/[^\x20-\x7e\xa0-\xff€‘’“”•–—…]/g, () => { lost = true; return "?"; });
  const room = (h) => { if (y - h < M) { page = pdf.addPage([W, H]); y = H - M; } };
  const write = (text, { size = 11, font = plain, indent = 0, after = 6 } = {}) => {
    const width = W - M * 2 - indent;
    let line = "";
    const out = () => { if (!line) return; room(size * 1.4); y -= size * 1.4; page.drawText(line, { x: M + indent, y, size, font }); line = ""; };
    for (let word of latin(text).trim().split(" ")) {
      const next = line ? `${line} ${word}` : word;
      if (font.widthOfTextAtSize(next, size) <= width) { line = next; continue; }
      out();
      // A word longer than the line is cut.
      while (font.widthOfTextAtSize(word, size) > width) { let n = word.length - 1; while (n > 1 && font.widthOfTextAtSize(word.slice(0, n), size) > width) n--; line = word.slice(0, n); out(); word = word.slice(n); }
      line = word;
    }
    out();
    y -= after;
  };
  const picture = async (img) => {
    const m = /^data:image\/(png|jpe?g);base64,(.+)$/.exec(img.getAttribute("src") || "");
    if (!m) return;
    const data = Uint8Array.from(atob(m[2]), (c) => c.charCodeAt(0));
    const image = m[1] === "png" ? await pdf.embedPng(data) : await pdf.embedJpg(data);
    const scale = Math.min(1, (W - M * 2) / image.width, (H - M * 2) / image.height);
    const w = image.width * scale, h = image.height * scale;
    room(h); y -= h; page.drawImage(image, { x: M, y, width: w, height: h }); y -= 8;
  };
  const walk = async (el, indent = 0) => {
    const tag = el.tagName;
    if (/^H[1-6]$/.test(tag)) write(el.textContent, { size: { H1: 20, H2: 16, H3: 13 }[tag] || 12, font: bold, after: 10, indent });
    else if (tag === "P") { if (el.textContent.trim()) write(el.textContent, { indent }); for (const img of el.querySelectorAll("img")) await picture(img); }
    else if (tag === "UL" || tag === "OL") {
      let n = 0;
      for (const li of el.children) {
        const own = [...li.childNodes].filter((x) => !/^(UL|OL)$/.test(x.nodeName)).map((x) => x.textContent).join("");
        write(`${tag === "OL" ? `${++n}.` : "•"} ${own}`, { indent: indent + 12, after: 2 });
        for (const sub of li.querySelectorAll(":scope > ul, :scope > ol")) await walk(sub, indent + 18);
      }
      y -= 4;
    } else if (tag === "TABLE") {
      let first = true;
      for (const tr of el.querySelectorAll("tr")) { write([...tr.children].map((c) => c.textContent.trim()).join("   |   "), { indent, after: 3, font: first ? bold : plain }); first = false; }
      y -= 6;
    } else if (tag === "IMG") await picture(el);
    else for (const child of el.children) await walk(child, indent);
  };
  await walk(new DOMParser().parseFromString(html, "text/html").body);
  return { bytes: await pdf.save(), lost };
}

export function WordToPdf() {
  const d = useDocx(toHtml), job = useTimed();
  const [result, setResult] = useState(null);
  useEffect(() => { setResult(null); job.reset(); }, [d.doc]); // eslint-disable-line react-hooks/exhaustive-deps
  const go = async () => {
    const out = await job.run("Making your PDF…", () => htmlToPdf(d.doc.html));
    if (out) setResult(out);
  };
  return (
    <div className="grid gap-5">
      <DocDrop d={d} title="Drop a Word file to turn it into PDF" />
      {d.doc && (
        <>
          <DocBar d={d} />
          <Fold><Preview html={d.doc.html} /></Fold>
          <p className="text-muted text-sm">The PDF has a simpler layout than Word and writes English and other Latin letters only.</p>
          <div><button type="button" className="btn btn-primary btn-lg" disabled={!!job.busy} onClick={go}>Make PDF</button></div>
          <Status job={job} />
          {result?.lost && <p className="font-semibold" role="status">Some letters cannot be written and show as question marks.</p>}
          {result && <ResultCard title="Your PDF is ready" files={[{ name: `${safeName(stem(d.doc.file.name))}.pdf`, blob: new Blob([result.bytes], { type: "application/pdf" }) }]} onReset={() => { setResult(null); job.reset(); }} />}
        </>
      )}
    </div>
  );
}

/** Files chosen for merge and compare. */
function useFiles() {
  const [items, setItems] = useState([]);
  const job = useTimed();
  const add = (files) => {
    const bad = files.find((f) => !isDocx(f));
    setItems((l) => [...l, ...files.filter(isDocx).map((file) => ({ id: uid(), file }))]);
    if (bad) job.run("Reading…", () => { throw new Error("Only .docx files can be used here."); }); else job.reset();
  };
  const example = async () => setItems(await Promise.all([["first.docx", EXAMPLE_TEXT], ["second.docx", EXAMPLE_TEXT_2]].map(async ([name, text]) => ({ id: uid(), file: await exampleDocFile(name, text) }))));
  return { items, setItems, add, example, job };
}
function Chosen({ f, title }) {
  const [seen, setSeen] = useState({});
  const [at, setAt] = useState(0);
  const file = (f.items[at] || f.items[0])?.file;
  useEffect(() => {
    let on = true;
    if (file) htmlOf(file).then((html) => { if (on) setSeen({ file, html }); }, () => { if (on) setSeen({ file, error: `"${file.name}" could not be read.` }); });
    return () => { on = false; };
  }, [file]);
  const clear = () => { f.setItems([]); f.job.reset(); };
  return (
    <>
      <Dropzone accept=".docx" onFiles={f.add} title={title} hint=".docx files" icon="newspaper" compact={f.items.length > 0} />
      {!f.items.length && <div><button type="button" className="btn btn-soft" data-example onClick={f.example}>Load example</button></div>}
      {f.items.length > 0 && (
        <>
          <FileList items={f.items} onMove={(i, d) => { f.setItems((l) => moveItem(l, i, d)); f.job.reset(); }} onRemove={(i) => { f.setItems((l) => l.filter((_, k) => k !== i)); f.job.reset(); }} />
          <div><button type="button" className="btn btn-ghost btn-sm" onClick={clear}>Remove all files</button></div>
          <Fold>
            {f.items.length > 1 && <select className="input" aria-label="File to look at" value={f.items[at] ? at : 0} onChange={(e) => setAt(Number(e.target.value))}>{f.items.map((x, i) => <option key={x.id} value={i}>{x.file.name}</option>)}</select>}
            {seen.file === file ? (seen.error ? <ErrorNote>{seen.error}</ErrorNote> : <Preview html={seen.html} />) : <Working label="Reading your file…" bar />}
          </Fold>
        </>
      )}
    </>
  );
}

export function WordMerge() {
  const f = useFiles();
  const [result, setResult] = useState(null);
  useEffect(() => { setResult(null); }, [f.items]);
  const go = async () => {
    const data = await f.job.run("Joining your documents…", async () => mergeDocx(await Promise.all(f.items.map((x) => bytesOf(x.file)))));
    if (data) setResult(data);
  };
  return (
    <div className="grid gap-5">
      <Chosen f={f} title="Drop the Word files to join, in order" />
      {f.items.length > 0 && (
        <>
          <p className="text-muted text-sm">Each file starts on a new page. Headers, footers, page setup and list numbering follow the first file. Charts from later files are left out.</p>
          <div><button type="button" className="btn btn-primary btn-lg" disabled={f.items.length < 2 || !!f.job.busy} onClick={go}>{f.items.length < 2 ? "Add one more file" : "Merge files"}</button></div>
        </>
      )}
      <Status job={f.job} />
      {result && <ResultCard title="Your merged file is ready" files={[{ name: "merged.docx", blob: docBlob(result) }]} onReset={() => { setResult(null); f.job.reset(); }} />}
    </div>
  );
}

export function WordCompare() {
  const f = useFiles();
  const [result, setResult] = useState(null);
  useEffect(() => { setResult(null); }, [f.items]);
  const go = async () => {
    const out = await f.job.run("Comparing…", async () => {
      const { mammoth } = await loadMammoth();
      const [a, b] = await Promise.all(f.items.slice(0, 2).map(async (x) => (await mammoth.extractRawText({ arrayBuffer: await x.file.arrayBuffer() })).value));
      return diffLines(a, b);
    });
    if (out) setResult(out);
  };
  const changed = result?.filter((x) => x.type !== "same").length;
  return (
    <div className="grid gap-5">
      <Chosen f={f} title="Drop the old file, then the new one" />
      {f.items.length > 0 && <div><button type="button" className="btn btn-primary btn-lg" disabled={f.items.length < 2 || !!f.job.busy} onClick={go}>{f.items.length < 2 ? "Add one more file" : "Compare"}</button></div>}
      {f.items.length > 2 && <p className="text-muted text-sm">The first two files are compared.</p>}
      <Status job={f.job} />
      {result && (
        <>
          <p className="font-semibold" role="status">{changed ? `${changed} paragraphs differ. Green is new, red is gone.` : "The text of the two documents is the same."}</p>
          <div className="card grid gap-1 p-4" aria-label="Differences">
            {result.map((x, i) => (
              <p key={i} className="rounded px-2 py-1 text-sm" style={x.type === "same" ? undefined : { background: x.type === "added" ? "rgba(21,128,61,.18)" : "rgba(220,38,38,.18)" }}>
                <b aria-hidden>{x.type === "added" ? "+ " : x.type === "removed" ? "− " : ""}</b><span className="sr-only">{x.type === "same" ? "" : `${x.type}: `}</span>{x.text}
              </p>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/** Markdown or HTML typed, pasted or opened, made into a .docx. */
function Make({ accept, label, sample, toMarkdown }) {
  const [text, setText] = useState(""), [name, setName] = useState("document"), [result, setResult] = useState(null);
  const job = useTimed(), file = useRef(null);
  const edit = (v) => { setText(v); setResult(null); job.reset(); };
  const go = async () => {
    const out = await job.run("Making your Word file…", async () => {
      const blocks = textToBlocks(await toMarkdown(text));
      if (!blocks.length) throw new Error("There is no text to put in the document.");
      const blob = docBlob(buildDocx(blocks, { title: name }));
      return { blob, html: await htmlOf(blob) };
    });
    if (out) setResult(out);
  };
  return (
    <div className="grid gap-5">
      <Field label={label}><textarea className={textareaCls} style={{ minHeight: 260 }} aria-label={label} value={text} onChange={(e) => edit(e.target.value)} spellCheck={false} /></Field>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => file.current?.click()}>Open a file</button>
        <input ref={file} type="file" hidden accept={accept} onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f && f.size < 5_000_000) { edit(await f.text()); setName(stem(f.name)); } }} />
        <button type="button" className="btn btn-soft btn-sm" data-example onClick={() => edit(sample)}>Load example</button>
        <button type="button" className="btn btn-ghost btn-sm" disabled={!text} onClick={() => edit("")}>Remove</button>
      </div>
      <div><button type="button" className="btn btn-primary btn-lg" disabled={!text.trim() || !!job.busy} onClick={go}>Make Word file</button></div>
      <Status job={job} />
      {result && (
        <>
          <Fold><Preview html={result.html} /></Fold>
          <ResultCard title="Your Word file is ready" files={[{ name: `${safeName(name)}.docx`, blob: result.blob }]} onReset={() => { setResult(null); job.reset(); }} />
        </>
      )}
    </div>
  );
}

export function MarkdownToWord() {
  return <Make accept=".md,.markdown,.txt,text/markdown,text/plain" label="Your Markdown" sample={EXAMPLE_TEXT} toMarkdown={async (t) => t} />;
}
export function HtmlToWord() {
  return <Make accept=".html,.htm,text/html" label="Your HTML" sample={"<h1>Project update</h1>\n<p>This is an <strong>example</strong> page.</p>\n<ul><li>The website is live</li><li>Forty orders came in</li></ul>\n<table><tr><th>Week</th><th>Orders</th></tr><tr><td>1</td><td>15</td></tr></table>"}
    toMarkdown={async (html) => {
      if (!window.DOMPurify) await loadScript("/vendor/qubit/purify.min.js");
      const { Turndown, gfm } = await loadTurndown();
      const td = new Turndown({ headingStyle: "atx", bulletListMarker: "-", emDelimiter: "_", hr: "---" });
      if (gfm) td.use(gfm.gfm);
      td.remove(["script", "style", "noscript", "img"]);
      // Links become their words, and characters Markdown escaped are put back.
      td.addRule("links", { filter: "a", replacement: (words) => words });
      return td.turndown(window.DOMPurify.sanitize(html, { USE_PROFILES: { html: true } })).replace(/\\([\\`*_{}\[\]()#+\-.!>])/g, "$1");
    }} />;
}

export function WordTemplate({ id }) {
  const template = WORD_TEMPLATES.find((t) => `word-template-${t.id}` === id);
  const [loaded, setLoaded] = useState(true), [html, setHtml] = useState("");
  const job = useTimed();
  const bytes = () => buildDocx(textToBlocks(template.text), { title: template.name });
  useEffect(() => { htmlOf(docBlob(bytes())).then(setHtml, () => {}); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  const download = async () => {
    const data = await job.run("Making your template…", bytes);
    if (data) saveBlob(docBlob(data), `${template.id}.docx`);
  };
  return (
    <div className="grid gap-5">
      <div>{loaded
        ? <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setLoaded(false); job.reset(); }}>Remove file</button>
        : <button type="button" className="btn btn-soft" data-example onClick={() => setLoaded(true)}>Load example</button>}</div>
      {loaded && (
        <>
          <Fold>{html ? <Preview html={html} /> : <Working label="Preparing the preview…" bar />}</Fold>
          <div><button type="button" className="btn btn-primary btn-lg" disabled={!!job.busy} onClick={download}>Download Word file</button></div>
          <Status job={job} />
        </>
      )}
    </div>
  );
}
