"use client";

// Every PowerPoint tool: viewing, converting, joining, splitting, reordering and the templates.
import { useEffect, useState } from "react";
import { CopyButton, Dropzone, ErrorNote, Field, FileList, Panel, ResultCard, Segmented, Toggle, moveItem, textareaCls } from "../../kit.jsx";
import { saveBlob, uid } from "../../utils.js";
import { Fold } from "../excel_tools/shared.jsx";
import { Done, Status, Working, useTimed } from "../word_tools/fx.jsx";
import { stem, textToBlocks } from "@/lib/qubit/office.js";
import { DECK_THEMES, blocksToSlides, buildPptx, changeDeckCase, deckPictures, deckStats, deckText, mergeDecks, parseSlides, pickSlides, readDeck, replaceInDeck } from "@/lib/qubit/pptx.js";
import { EXAMPLE_DECK, EXAMPLE_DECK_2, PPT_TEMPLATES, exampleDeck } from "@/lib/qubit/pptx-templates.js";
import { clean as caseRule } from "@/lib/qubit/table-clean.js";
import { makeZip } from "@/lib/qubit/zip.js";

const MIME = "application/vnd.openxmlformats-officedocument.presentationml.presentation";
const MAX = 60_000_000;
const pptxBlob = (bytes) => new Blob([bytes], { type: MIME });
const bytesOf = async (file) => new Uint8Array(await file.arrayBuffer());
const isPptx = (f) => /\.(pptx|pptm|potx)$/i.test(f.name);
const base = (name) => stem(name).replace(/[^\p{L}\p{N} _().-]+/gu, "-").slice(0, 80) || "slides";
const exampleFile = (name = "example.pptx", text) => new File([exampleDeck(text)], name, { type: MIME });

/** A picture from the file, shown from memory. */
function Picture({ image, className }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    const u = URL.createObjectURL(new Blob([image.data], { type: image.mime }));
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [image]);
  if (!url || /emf|wmf|tiff/.test(image.mime)) return <span className="text-muted text-xs">{image.name}</span>;
  return <img src={url} alt={image.name} className={className} />;
}

/** Slides as cards: the words and pictures, not the design. */
function Slides({ slides }) {
  return (
    <ol className="grid gap-3 sm:grid-cols-2" aria-label="Slides">
      {slides.slice(0, 100).map((s, i) => (
        <li key={i} className="card grid content-start gap-2 p-4" style={{ minHeight: 150 }}>
          <span className="text-muted text-xs">Slide {i + 1}</span>
          {s.title && <b className="text-lg">{s.title}</b>}
          {s.lines?.length > 0 && <ul className="grid gap-1 text-sm">{s.lines.slice(0, 20).map((l, k) => <li key={k}>• {l}</li>)}</ul>}
          {s.bullets?.length > 0 && <ul className="grid gap-1 text-sm">{s.bullets.map((l, k) => <li key={k}>• {l}</li>)}</ul>}
          {s.table && <table className="text-sm"><tbody>{s.table.map((r, k) => <tr key={k}>{r.map((c, j) => <td key={j} className="border px-2 py-1">{c}</td>)}</tr>)}</tbody></table>}
          {s.images?.length > 0 && <div className="flex flex-wrap gap-2">{s.images.map((im, k) => <Picture key={k} image={im} className="max-h-24 rounded" />)}</div>}
        </li>
      ))}
    </ol>
  );
}

/** One deck: chosen, read and ready. */
function useDeck() {
  const [deck, setDeck] = useState(null);
  const job = useTimed();
  const load = async (file) => {
    setDeck(null);
    const read = await job.run("Reading your file…", async () => {
      if (/\.ppt$/i.test(file.name)) throw new Error("Old .ppt files are not supported. Save it as .pptx in PowerPoint first.");
      if (file.size > MAX) throw new Error("This file is over 60 MB.");
      const bytes = await bytesOf(file);
      return { file, bytes, slides: await readDeck(bytes) };
    });
    if (read) setDeck(read);
  };
  return { deck, load, job, reset: () => { setDeck(null); job.reset(); } };
}

function DeckDrop({ d, title }) {
  if (d.deck) return null;
  return (
    <>
      <Dropzone multiple={false} accept=".pptx,.pptm,.potx,.ppt" filter={(f) => isPptx(f) || /\.ppt$/i.test(f.name)} onFiles={(f) => d.load(f[0])} title={title} hint=".pptx files" icon="newspaper" />
      {d.job.busy && <Working label="Uploading and reading your file…" bar />}
      <div><button type="button" className="btn btn-soft" data-example onClick={() => d.load(exampleFile())}>Load example</button></div>
      <ErrorNote>{d.job.error}</ErrorNote>
    </>
  );
}

function DeckBar({ d, preview = true }) {
  return (
    <>
      <div className="card flex flex-wrap items-center justify-between gap-3 p-4">
        <div><b>{d.deck.file.name}</b><p className="text-muted text-xs">{d.deck.slides.length} slides</p></div>
        <button type="button" className="btn btn-ghost btn-sm" onClick={d.reset}>Remove file</button>
      </div>
      {d.job.took !== null && <Done ms={d.job.took} label="File ready" />}
      {preview && <Fold><Slides slides={d.deck.slides} /></Fold>}
    </>
  );
}

export function PptViewer() {
  const d = useDeck();
  return (
    <div className="grid gap-5">
      <DeckDrop d={d} title="Drop a PowerPoint file to read it" />
      {d.deck && (
        <>
          <DeckBar d={d} />
          {d.deck.slides.some((s) => s.notes) && (
            <Panel title="Speaker notes">{d.deck.slides.map((s, i) => s.notes && <p key={i} className="text-sm"><b>Slide {i + 1}:</b> {s.notes}</p>)}</Panel>
          )}
        </>
      )}
    </div>
  );
}

export function PptStats() {
  const d = useDeck();
  const n = d.deck && deckStats(d.deck.slides);
  return (
    <div className="grid gap-5">
      <DeckDrop d={d} title="Drop a PowerPoint file to count it" />
      {n && (
        <>
          <DeckBar d={d} />
          <Fold what="counts">
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {[["Slides", n.slides], ["Words on slides", n.words], ["Words in notes", n.notesWords], ["Pictures", n.pictures], ["Speaking minutes", n.minutes], ["Busiest slide", n.busiest.slide ? `${n.busiest.slide} (${n.busiest.words} words)` : "-"]].map(([k, v]) => (
                <li key={k} className="card grid gap-1 p-4"><span className="text-muted text-xs">{k}</span><b className="text-xl">{v}</b></li>
              ))}
            </ul>
          </Fold>
          <p className="text-muted text-xs">Speaking time assumes about 130 words a minute and at least 20 seconds a slide.</p>
        </>
      )}
    </div>
  );
}

/** One deck in, a changed one out. */
function Change({ title, button, note, make, children }) {
  const d = useDeck(), job = useTimed();
  const [result, setResult] = useState(null);
  const touched = () => { setResult(null); job.reset(); };
  useEffect(touched, [d.deck]); // eslint-disable-line react-hooks/exhaustive-deps
  const go = async () => {
    setResult(null);
    const out = await job.run("Working on your slides…", async () => {
      const made = await make(d.deck);
      return { ...made, slides: made.show ? await readDeck(made.show) : null };
    });
    if (out) setResult(out);
  };
  return (
    <div className="grid gap-5">
      <DeckDrop d={d} title={title} />
      {d.deck && (
        <>
          <DeckBar d={d} />
          {children?.(touched, d.deck)}
          {note && <p className="text-muted text-sm">{note}</p>}
          <div><button type="button" className="btn btn-primary btn-lg" disabled={!!job.busy} onClick={go}>{button}</button></div>
          <Status job={job} />
          {result && (
            <>
              {result.said && <p className="font-semibold" role="status">{result.said}</p>}
              {result.slides && <Fold what="new slides"><Slides slides={result.slides} /></Fold>}
              <ResultCard title="Your file is ready" files={[{ name: result.name, blob: result.blob }]} onReset={touched} />
            </>
          )}
        </>
      )}
    </div>
  );
}

export function PptFindReplace() {
  const [o, setO] = useState({ find: "", to: "", matchCase: false, wholeWords: false });
  return (
    <Change title="Drop a PowerPoint file to find and replace in" button="Replace all" note="Slide designs stay. Speaker notes are changed too."
      make={async (deck) => {
        const { data, count } = await replaceInDeck(deck.bytes, o.find, o.to, o);
        return { name: `${base(deck.file.name)}-replaced.pptx`, blob: pptxBlob(data), show: data, said: `${count} ${count === 1 ? "match" : "matches"} replaced.` };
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
export function PptCaseChanger() {
  const [mode, setMode] = useState("upper");
  return (
    <Change title="Drop a PowerPoint file to change its case" button="Change case" note="Slide designs and pictures stay."
      make={async (deck) => {
        const data = await changeDeckCase(deck.bytes, (s) => (s.trim() ? caseRule(s, mode) : s));
        return { name: `${base(deck.file.name)}-${mode}.pptx`, blob: pptxBlob(data), show: data };
      }}>
      {(touched) => <Panel title="Choose the case"><Segmented label="Case" value={mode} onChange={(v) => { setMode(v); touched(); }} options={CASES.map(([value, label]) => ({ value, label }))} /></Panel>}
    </Change>
  );
}

export function PptSplit() {
  const [mode, setMode] = useState("each");
  const [range, setRange] = useState("1-2");
  return (
    <Change title="Drop a PowerPoint file to split it" button="Split" note="The slides you keep stay exactly as they were."
      make={async (deck) => {
        const name = base(deck.file.name);
        if (mode === "range") {
          const data = await pickSlides(deck.bytes, parseSlides(range, deck.slides.length));
          return { name: `${name}-slides.pptx`, blob: pptxBlob(data), show: data };
        }
        if (deck.slides.length > 100) throw new Error("One file per slide works up to 100 slides. Use chosen slides instead.");
        const files = [];
        for (let i = 0; i < deck.slides.length; i++) files.push({ name: `${name}-slide-${i + 1}.pptx`, data: await pickSlides(deck.bytes, [i]) });
        return { name: `${name}-slides.zip`, blob: new Blob([makeZip(files)], { type: "application/zip" }), said: `${files.length} files, one for each slide.` };
      }}>
      {(touched) => (
        <Panel title="How to split">
          <div className="grid gap-4">
            <Segmented label="Split" value={mode} onChange={(v) => { setMode(v); touched(); }} options={[{ value: "each", label: "One file per slide" }, { value: "range", label: "Chosen slides" }]} />
            {mode === "range" && <Field label="Slide numbers"><input className="input" aria-label="Slide numbers" value={range} onChange={(e) => { setRange(e.target.value); touched(); }} /></Field>}
          </div>
        </Panel>
      )}
    </Change>
  );
}

export function PptOrganiser() {
  const d = useDeck(), job = useTimed();
  const [order, setOrder] = useState([]);
  const [result, setResult] = useState(null);
  const change = (next) => { setOrder(next); setResult(null); job.reset(); };
  useEffect(() => { change(d.deck ? d.deck.slides.map((_, i) => i) : []); }, [d.deck]); // eslint-disable-line react-hooks/exhaustive-deps
  const go = async () => {
    const data = await job.run("Rearranging your slides…", () => pickSlides(d.deck.bytes, order));
    if (data) setResult(data);
  };
  return (
    <div className="grid gap-5">
      <DeckDrop d={d} title="Drop a PowerPoint file to reorder or delete slides" />
      {d.deck && (
        <>
          <DeckBar d={d} />
          <ul className="grid gap-2" aria-label="New order">
            {order.map((n, i) => (
              <li key={n} className="card flex items-center gap-2 p-3">
                <b className="w-8">{n + 1}</b>
                <span className="min-w-0 flex-1 truncate">{d.deck.slides[n]?.title || d.deck.slides[n]?.lines[0] || "Untitled slide"}</span>
                <button type="button" className="btn btn-ghost btn-sm" aria-label={`Move slide ${n + 1} up`} disabled={!i} onClick={() => change(moveItem(order, i, -1))}>↑</button>
                <button type="button" className="btn btn-ghost btn-sm" aria-label={`Move slide ${n + 1} down`} disabled={i === order.length - 1} onClick={() => change(moveItem(order, i, 1))}>↓</button>
                <button type="button" className="btn btn-ghost btn-sm" aria-label={`Delete slide ${n + 1}`} disabled={order.length === 1} onClick={() => change(order.filter((x) => x !== n))}>Delete</button>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-primary btn-lg" disabled={!!job.busy} onClick={go}>Save new order</button>
            <button type="button" className="btn btn-ghost" onClick={() => change(d.deck.slides.map((_, i) => i))}>Put all back</button>
          </div>
          <Status job={job} />
          {result && <ResultCard title="Your file is ready" files={[{ name: `${base(d.deck.file.name)}-reordered.pptx`, blob: pptxBlob(result) }]} onReset={() => change(order)} />}
        </>
      )}
    </div>
  );
}

export function PptExtractImages() {
  const d = useDeck(), job = useTimed();
  const [found, setFound] = useState(null);
  useEffect(() => {
    setFound(null);
    if (!d.deck) { job.reset(); return undefined; }
    let urls = [], on = true;
    job.run("Looking for pictures…", () => deckPictures(d.deck.bytes)).then((list) => {
      if (!on || !list) return;
      const files = list.map((p) => ({ name: p.name, blob: new Blob([p.data], { type: p.mime }) }));
      urls = files.map((f) => URL.createObjectURL(f.blob));
      setFound(files.map((f, i) => ({ ...f, preview: urls[i] })));
    });
    return () => { on = false; urls.forEach((u) => URL.revokeObjectURL(u)); };
  }, [d.deck]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="grid gap-5">
      <DeckDrop d={d} title="Drop a PowerPoint file to take its pictures out" />
      {d.deck && (
        <>
          <DeckBar d={d} />
          <Status job={job} />
          {found && !found.length && <p className="card p-5 text-sm">This file has no pictures.</p>}
          {found?.length > 0 && <ResultCard title={`${found.length} ${found.length === 1 ? "picture" : "pictures"}`} files={found} />}
        </>
      )}
    </div>
  );
}

function ToText({ markdown }) {
  const d = useDeck();
  const text = d.deck ? deckText(d.deck.slides, markdown) : "";
  const label = markdown ? "Markdown" : "Text";
  return (
    <div className="grid gap-5">
      <DeckDrop d={d} title={`Drop a PowerPoint file to get its ${label.toLowerCase()}`} />
      {d.deck && (
        <>
          <DeckBar d={d} preview={false} />
          <Fold><textarea className={textareaCls} style={{ minHeight: 320 }} aria-label={label} readOnly value={text} /></Fold>
          <div className="flex flex-wrap gap-2">
            <CopyButton text={text} label={`Copy ${label}`} />
            <button type="button" className="btn btn-primary" onClick={() => saveBlob(new Blob([text], { type: "text/plain;charset=utf-8" }), `${base(d.deck.file.name)}.${markdown ? "md" : "txt"}`)}>Download {label}</button>
          </div>
        </>
      )}
    </div>
  );
}
export const PptToText = () => <ToText />;
export const PptToMarkdown = () => <ToText markdown />;

/** One widescreen page per slide. The PDF font has Latin letters only. */
async function deckToPdf(slides) {
  const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
  const pdf = await PDFDocument.create(), plain = await pdf.embedFont(StandardFonts.Helvetica), bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const W = 960, H = 540, M = 48;
  let lost = false;
  const latin = (s) => s.replace(/₹/g, "Rs ").replace(/\s+/g, " ").replace(/[^\x20-\x7e\xa0-\xff€‘’“”•–—…]/g, () => { lost = true; return "?"; }).trim();
  const wrap = (text, font, size, width) => {
    const lines = [];
    let line = "";
    for (const word of latin(text).split(" ")) {
      let w = word;
      const next = line ? `${line} ${w}` : w;
      if (font.widthOfTextAtSize(next, size) <= width) { line = next; continue; }
      if (line) lines.push(line);
      while (font.widthOfTextAtSize(w, size) > width && w.length > 1) { let n = w.length - 1; while (n > 1 && font.widthOfTextAtSize(w.slice(0, n), size) > width) n--; lines.push(w.slice(0, n)); w = w.slice(n); }
      line = w;
    }
    if (line) lines.push(line);
    return lines;
  };
  for (const s of slides) {
    const page = pdf.addPage([W, H]);
    let y = H - M;
    for (const line of wrap(s.title, bold, 28, W - M * 2)) { y -= 34; page.drawText(line, { x: M, y, size: 28, font: bold, color: rgb(0.11, 0.31, 0.85) }); }
    y -= 12;
    const pictures = [];
    for (const im of s.images) {
      try {
        if (im.mime === "image/png") pictures.push(await pdf.embedPng(im.data));
        else if (im.mime === "image/jpeg") pictures.push(await pdf.embedJpg(im.data));
      } catch { /* a picture the PDF cannot hold is left out */ }
    }
    const width = pictures.length ? W * 0.55 - M : W - M * 2;
    // Smaller letters until the words fit the page.
    let size = 18, rows = [];
    for (; size >= 7; size--) {
      rows = s.lines.flatMap((l) => wrap(l, plain, size, width - 14).map((text, i) => ({ text, dot: !i })));
      if (rows.length * size * 1.45 <= y - M) break;
    }
    for (const r of rows) { y -= Math.max(size, 7) * 1.45; if (y < M / 2) break; page.drawText(`${r.dot ? "• " : "  "}${r.text}`, { x: M, y, size: Math.max(size, 7), font: plain }); }
    const boxW = s.lines.length ? W * 0.4 - M : W - M * 2, boxH = (H - M * 2 - 60) / Math.max(1, pictures.length);
    pictures.forEach((im, i) => {
      const k = Math.min(boxW / im.width, boxH / im.height), w = im.width * k, h = im.height * k;
      page.drawImage(im, { x: s.lines.length ? W - M - w : (W - w) / 2, y: H - M - 60 - boxH * i - h, width: w, height: h });
    });
  }
  return { bytes: await pdf.save(), lost };
}

export function PptToPdf() {
  const d = useDeck(), job = useTimed();
  const [result, setResult] = useState(null);
  useEffect(() => { setResult(null); job.reset(); }, [d.deck]); // eslint-disable-line react-hooks/exhaustive-deps
  const go = async () => {
    const out = await job.run("Making your PDF…", () => deckToPdf(d.deck.slides));
    if (out) setResult(out);
  };
  return (
    <div className="grid gap-5">
      <DeckDrop d={d} title="Drop a PowerPoint file to turn it into PDF" />
      {d.deck && (
        <>
          <DeckBar d={d} />
          <p className="text-muted text-sm">The PDF has each slide&rsquo;s words and pictures on a plain page, not its design, and writes English and other Latin letters only.</p>
          <div><button type="button" className="btn btn-primary btn-lg" disabled={!!job.busy} onClick={go}>Make PDF</button></div>
          <Status job={job} />
          {result?.lost && <p className="font-semibold" role="status">Some letters cannot be written and show as question marks.</p>}
          {result && <ResultCard title="Your PDF is ready" files={[{ name: `${base(d.deck.file.name)}.pdf`, blob: new Blob([result.bytes], { type: "application/pdf" }) }]} onReset={() => { setResult(null); job.reset(); }} />}
        </>
      )}
    </div>
  );
}

export function PptMerge() {
  const [items, setItems] = useState([]);
  const [result, setResult] = useState(null);
  const [seen, setSeen] = useState(null);
  const job = useTimed(), reading = useTimed();
  const change = (next) => { setItems(next); setResult(null); job.reset(); };
  const add = async (files) => {
    const bad = files.filter((f) => !isPptx(f));
    const read = await reading.run("Reading your files…", async () => {
      const out = [];
      for (const file of files.filter(isPptx)) {
        if (file.size > MAX) throw new Error(`"${file.name}" is over 60 MB.`);
        out.push({ id: uid(), file, slides: await readDeck(await bytesOf(file)) });
      }
      if (bad.length) throw new Error("Only .pptx files can be used here.");
      return out;
    });
    if (read) change([...items, ...read]);
  };
  const go = async () => {
    const data = await job.run("Joining your presentations…", async () => mergeDecks(await Promise.all(items.map((x) => bytesOf(x.file)))));
    if (data) { setResult(data); setSeen(await readDeck(data)); }
  };
  return (
    <div className="grid gap-5">
      <Dropzone accept=".pptx,.pptm" onFiles={add} title="Drop the PowerPoint files to join, in order" hint=".pptx files" icon="newspaper" compact={items.length > 0} />
      {reading.busy && <Working label="Uploading and reading your files…" bar />}
      <ErrorNote>{reading.error}</ErrorNote>
      {!items.length && <div><button type="button" className="btn btn-soft" data-example onClick={() => add([exampleFile("first.pptx", EXAMPLE_DECK), exampleFile("second.pptx", EXAMPLE_DECK_2)])}>Load example</button></div>}
      {items.length > 0 && (
        <>
          <FileList items={items} onMove={(i, by) => change(moveItem(items, i, by))} onRemove={(i) => change(items.filter((_, k) => k !== i))} />
          <div><button type="button" className="btn btn-ghost btn-sm" onClick={() => { change([]); reading.reset(); }}>Remove all files</button></div>
          {reading.took !== null && <Done ms={reading.took} label="Files ready" />}
          <Fold><Slides slides={items.flatMap((x) => x.slides)} /></Fold>
          <p className="text-muted text-sm">Slides from later files take the first file&rsquo;s design.</p>
          <div><button type="button" className="btn btn-primary btn-lg" disabled={items.length < 2 || !!job.busy} onClick={go}>{items.length < 2 ? "Add one more file" : "Merge files"}</button></div>
        </>
      )}
      <Status job={job} />
      {result && (
        <>
          {seen && <p className="font-semibold" role="status">{seen.length} slides in the new file.</p>}
          <ResultCard title="Your merged file is ready" files={[{ name: "merged.pptx", blob: pptxBlob(result) }]} onReset={() => change(items)} />
        </>
      )}
    </div>
  );
}

function ThemePick({ theme, setTheme }) {
  return <Panel title="Colours"><Segmented label="Theme" value={theme} onChange={setTheme} options={DECK_THEMES.map((t) => ({ value: t.id, label: t.name }))} /></Panel>;
}

export function TextToPpt() {
  const [text, setText] = useState(""), [theme, setTheme] = useState("blue"), [result, setResult] = useState(null);
  const job = useTimed();
  const edit = (v) => { setText(v); setResult(null); job.reset(); };
  const slides = blocksToSlides(textToBlocks(text));
  const go = async () => {
    const data = await job.run("Making your slides…", () => buildPptx(slides, { theme, title: slides[0]?.title }));
    if (data) setResult(data);
  };
  return (
    <div className="grid gap-5">
      <Field label="Your outline" hint="# or ## starts a slide, - makes a point, --- starts a new slide.">
        <textarea className={textareaCls} style={{ minHeight: 260 }} aria-label="Your outline" value={text} onChange={(e) => edit(e.target.value)} />
      </Field>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-soft btn-sm" data-example onClick={() => edit(EXAMPLE_DECK)}>Load example</button>
        <button type="button" className="btn btn-ghost btn-sm" disabled={!text} onClick={() => edit("")}>Remove</button>
      </div>
      {slides.length > 0 && <Fold><Slides slides={slides} /></Fold>}
      <ThemePick theme={theme} setTheme={(t) => { setTheme(t); setResult(null); job.reset(); }} />
      <div><button type="button" className="btn btn-primary btn-lg" disabled={!slides.length || !!job.busy} onClick={go}>Make PowerPoint</button></div>
      <Status job={job} />
      {result && <ResultCard title="Your presentation is ready" files={[{ name: `${base(slides[0]?.title || "slides")}.pptx`, blob: pptxBlob(result) }]} onReset={() => edit(text)} />}
    </div>
  );
}

/** A PNG or JPEG goes in as it is; any other picture is drawn again as PNG. */
async function toPicture(file) {
  const bitmap = await createImageBitmap(file);
  const { width, height } = bitmap;
  if (/^image\/(png|jpeg)$/.test(file.type)) return { data: await bytesOf(file), ext: file.type.slice(6), width, height };
  const canvas = Object.assign(document.createElement("canvas"), { width, height });
  canvas.getContext("2d").drawImage(bitmap, 0, 0);
  const png = await new Promise((r) => canvas.toBlob(r, "image/png"));
  return { data: await bytesOf(png), ext: "png", width, height };
}
const sampleImages = () => Promise.all([["#1d4ed8", "Picture 1"], ["#15803d", "Picture 2"]].map(async ([color, label]) => {
  const canvas = Object.assign(document.createElement("canvas"), { width: 960, height: 540 });
  const g = canvas.getContext("2d");
  g.fillStyle = color; g.fillRect(0, 0, 960, 540);
  g.fillStyle = "#fff"; g.font = "bold 72px sans-serif"; g.textAlign = "center"; g.fillText(label, 480, 295);
  return new File([await new Promise((r) => canvas.toBlob(r, "image/png"))], `${label}.png`, { type: "image/png" });
}));

export function ImagesToPpt() {
  const [items, setItems] = useState([]), [result, setResult] = useState(null);
  const job = useTimed();
  const change = (next) => { setItems(next); setResult(null); job.reset(); };
  const add = (files) => change([...items, ...files.filter((f) => f.type.startsWith("image/")).map((file) => ({ id: uid(), file, url: URL.createObjectURL(file) }))]);
  const go = async () => {
    const data = await job.run("Placing your pictures…", async () => {
      const slides = [];
      for (const { file } of items) {
        try { slides.push({ image: await toPicture(file) }); } catch { throw new Error(`"${file.name}" could not be read as a picture.`); }
      }
      return buildPptx(slides, { title: "Pictures" });
    });
    if (data) setResult(data);
  };
  return (
    <div className="grid gap-5">
      <Dropzone accept="image/*" onFiles={add} title="Drop pictures, one for each slide" hint="PNG, JPG, WEBP or GIF" icon="newspaper" compact={items.length > 0} />
      {!items.length && <div><button type="button" className="btn btn-soft" data-example onClick={async () => add(await sampleImages())}>Load example</button></div>}
      {items.length > 0 && (
        <>
          <FileList items={items} onMove={(i, by) => change(moveItem(items, i, by))} onRemove={(i) => change(items.filter((_, k) => k !== i))} />
          <div><button type="button" className="btn btn-ghost btn-sm" onClick={() => change([])}>Remove all files</button></div>
          <Fold><ol className="grid grid-cols-2 gap-2 sm:grid-cols-4">{items.map((x) => <li key={x.id} className="card p-2"><img src={x.url} alt={x.file.name} className="w-full rounded" /></li>)}</ol></Fold>
          <div><button type="button" className="btn btn-primary btn-lg" disabled={!!job.busy} onClick={go}>Make PowerPoint</button></div>
        </>
      )}
      <Status job={job} />
      {result && <ResultCard title="Your presentation is ready" files={[{ name: "pictures.pptx", blob: pptxBlob(result) }]} onReset={() => change(items)} />}
    </div>
  );
}

export function PptTemplate({ id }) {
  const template = PPT_TEMPLATES.find((t) => `powerpoint-template-${t.id}` === id);
  const [loaded, setLoaded] = useState(true), [theme, setTheme] = useState(template.theme);
  const job = useTimed();
  const slides = blocksToSlides(textToBlocks(template.text));
  const download = async () => {
    const data = await job.run("Making your template…", () => buildPptx(slides, { theme, title: template.name }));
    if (data) saveBlob(pptxBlob(data), `${template.id}.pptx`);
  };
  return (
    <div className="grid gap-5">
      <div>{loaded
        ? <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setLoaded(false); job.reset(); }}>Remove file</button>
        : <button type="button" className="btn btn-soft" data-example onClick={() => setLoaded(true)}>Load example</button>}</div>
      {loaded && (
        <>
          <Fold><Slides slides={slides} /></Fold>
          <ThemePick theme={theme} setTheme={(t) => { setTheme(t); job.reset(); }} />
          <div><button type="button" className="btn btn-primary btn-lg" disabled={!!job.busy} onClick={download}>Download PowerPoint</button></div>
          <Status job={job} />
        </>
      )}
    </div>
  );
}
