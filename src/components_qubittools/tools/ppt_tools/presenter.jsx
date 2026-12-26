"use client";

// Present a .pptx or a PDF full screen, with keys, clicker, swipe, notes, a timer and a pointer.
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Dropzone, ErrorNote } from "../../kit.jsx";
import { loadPdfJs } from "../../utils.js";
import { Fold } from "../excel_tools/shared.jsx";
import { Done, Working, useTimed } from "../word_tools/fx.jsx";
import { renderDeck } from "@/lib/qubit/pptx-render.js";
import { exampleDeck } from "@/lib/qubit/pptx-templates.js";

const CSS = `@keyframes pr-in{from{opacity:0}to{opacity:1}}
.pr-slide{animation:pr-in .3s ease-out}
.pr-bar button{color:#fff;background:rgba(255,255,255,.12);border:0;border-radius:8px;padding:.5rem .8rem;font:inherit;font-size:14px;cursor:pointer}
.pr-bar button:hover,.pr-bar button[aria-pressed=true]{background:rgba(255,255,255,.3)}
.pr-bar button:disabled{opacity:.35;cursor:default}
@media (prefers-reduced-motion:reduce){.pr-slide{animation:none}}`;
const FLEX = { t: "flex-start", ctr: "center", b: "flex-end" };

/** One slide of a .pptx, drawn to the width it is given. */
function PptSlide({ deck, n }) {
  const slide = deck.slides[n];
  const cq = (emu) => `${(emu / deck.width) * 100}cqw`;
  const px = (v) => `${(v / deck.width) * 100}%`, py = (v) => `${(v / deck.height) * 100}%`;
  const words = (t) => (
    <div style={{ display: "flex", flexDirection: "column", justifyContent: FLEX[t.anchor] || "flex-start", height: "100%", padding: t.inset.map(cq).join(" ") }}>
      {t.paragraphs.map((p, i) => (
        <div key={i} style={{ textAlign: p.align, paddingLeft: cq(p.indent), textIndent: cq(p.hang), marginTop: i ? cq(p.before * 12700) : 0, lineHeight: 1.15, whiteSpace: "pre-wrap", overflowWrap: "break-word", fontSize: cq(p.runs[0].size * 12700) }}>
          {p.bullet && <span style={{ display: "inline-block", minWidth: cq(-p.hang || 228600), textIndent: 0, color: p.runs[0].color }}>{p.bullet}</span>}
          {p.runs.map((r, k) => <span key={k} style={{ fontSize: cq(r.size * 12700), fontWeight: r.bold ? 700 : 400, fontStyle: r.italic ? "italic" : "normal", textDecoration: r.underline ? "underline" : "none", color: r.color }}>{r.text}</span>)}
        </div>
      ))}
    </div>
  );
  return (
    <div style={{ position: "relative", width: "100%", aspectRatio: `${deck.width} / ${deck.height}`, overflow: "hidden", containerType: "inline-size", background: slide.background.fill, fontFamily: "Calibri, Carlito, 'Segoe UI', Arial, sans-serif" }}>
      {slide.background.image && <img src={slide.background.image.url} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />}
      {slide.shapes.map((s, i) => (
        <div key={i} style={{ position: "absolute", left: px(s.x), top: py(s.y), width: px(s.w), height: s.table ? "auto" : py(s.h), transform: s.rot ? `rotate(${s.rot}deg)` : undefined, background: s.connector ? undefined : s.fill || undefined, border: s.line && !s.connector ? `1px solid ${s.line}` : undefined, borderTop: s.line ? `1px solid ${s.line}` : undefined, borderRadius: s.round || undefined }}>
          {s.image && <img src={s.image.url} alt="" style={{ width: "100%", height: "100%", borderRadius: "inherit" }} />}
          {s.table && (
            <table style={{ width: "100%", borderCollapse: "collapse", tableLayout: "fixed" }}>
              <colgroup>{s.table.cols.map((c, k) => <col key={k} style={{ width: `${(c / s.table.cols.reduce((a, b) => a + b, 0)) * 100}%` }} />)}</colgroup>
              <tbody>
                {s.table.rows.map((row, r) => (
                  <tr key={r} style={{ height: cq(row.h) }}>
                    {row.cells.map((c, k) => <td key={k} colSpan={c.span} rowSpan={c.rows} style={{ border: "1px solid #999", background: c.fill || undefined, padding: 0, verticalAlign: "top" }}>{words(c.text)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {s.text && words(s.text)}
        </div>
      ))}
    </div>
  );
}

/** One page of a PDF, `pixels` wide. */
function PdfSlide({ deck, n, pixels }) {
  const ref = useRef(null);
  useEffect(() => {
    let task, off = false;
    deck.pdf.getPage(n + 1).then((page) => {
      if (off || !ref.current) return;
      const view = page.getViewport({ scale: pixels / page.getViewport({ scale: 1 }).width });
      ref.current.width = view.width;
      ref.current.height = view.height;
      task = page.render({ canvasContext: ref.current.getContext("2d"), viewport: view });
      task.promise.catch(() => {});
    });
    return () => { off = true; task?.cancel(); };
  }, [deck, n, pixels]);
  return <canvas ref={ref} style={{ display: "block", width: "100%", aspectRatio: `${deck.width} / ${deck.height}`, background: "#fff" }} />;
}
const Slide = ({ deck, n, pixels = 1920 }) => (deck.pdf ? <PdfSlide key={n} deck={deck} n={n} pixels={pixels} /> : <PptSlide deck={deck} n={n} />);
const count = (deck) => (deck.pdf ? deck.pdf.numPages : deck.slides.length);

const clock = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

function Show({ deck, start, onClose }) {
  const total = count(deck), ratio = deck.width / deck.height;
  const [at, setAt] = useState(start);
  const [view, setView] = useState({ black: false, grid: false, notes: false, pointer: false });
  const [spot, setSpot] = useState(null);
  const [time, setTime] = useState(0);
  const [awake, setAwake] = useState(true);
  const typed = useRef(""), sleep = useRef(0), down = useRef(null), root = useRef(null);
  const go = useCallback((n) => setAt((a) => Math.min(total - 1, Math.max(0, typeof n === "function" ? n(a) : n))), [total]);
  const flip = useCallback((key) => setView((v) => ({ ...v, [key]: !v[key] })), []);
  const wake = () => { setAwake(true); clearTimeout(sleep.current); sleep.current = setTimeout(() => setAwake(false), 3000); };
  const full = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {}));

  useEffect(() => {
    const t = setInterval(() => setTime((s) => s + 1), 1000);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    root.current?.focus();
    wake();
    // Esc leaves full screen without a key press reaching the page, so leaving full screen ends the show.
    let was = !!document.fullscreenElement;
    const left = () => { if (was && !document.fullscreenElement) onClose(); was = !!document.fullscreenElement; };
    document.addEventListener("fullscreenchange", left);
    return () => {
      clearInterval(t);
      clearTimeout(sleep.current);
      document.body.style.overflow = overflow;
      document.removeEventListener("fullscreenchange", left);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const key = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (/^[0-9]$/.test(k)) { typed.current += k; return; }
      if ((k === "enter" || k === " ") && e.target.closest?.("button")) return;
      if (k === "enter" && typed.current) go(Number(typed.current) - 1);
      else if (["arrowright", "arrowdown", "pagedown", " ", "enter", "n"].includes(k)) go((a) => a + 1);
      else if (["arrowleft", "arrowup", "pageup", "backspace", "p"].includes(k)) go((a) => a - 1);
      else if (k === "home") go(0);
      else if (k === "end") go(total - 1);
      else if (k === "b" || k === ".") flip("black");
      else if (k === "g") flip("grid");
      else if (k === "s") flip("notes");
      else if (k === "l") flip("pointer");
      else if (k === "f") full();
      else if (k === "escape") onClose();
      else return;
      typed.current = "";
      e.preventDefault();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [go, flip, total, onClose]); // eslint-disable-line react-hooks/exhaustive-deps

  const notes = deck.pdf ? "" : deck.slides[at].notes;
  const tall = view.notes ? "70vh" : "100vh";
  const button = (label, onClick, props) => <button type="button" onClick={onClick} {...props}>{label}</button>;
  return createPortal(
    <div ref={root} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Presentation" onMouseMove={(e) => { wake(); if (view.pointer) setSpot([e.clientX, e.clientY]); }}
      style={{ position: "fixed", inset: 0, zIndex: 9999, background: "#000", color: "#fff", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", outline: "none", cursor: view.pointer ? "none" : awake ? "default" : "none", touchAction: "none" }}>
      <style>{CSS}</style>
      <div
        onPointerDown={(e) => { down.current = e.clientX; }}
        onPointerUp={(e) => { if (down.current === null) return; const by = e.clientX - down.current; down.current = null; wake(); go((a) => a + (by > 60 ? -1 : 1)); }}
        style={{ width: `min(100%, calc(${tall} * ${ratio}))`, visibility: view.black ? "hidden" : "visible" }}>
        <div key={at} className="pr-slide" aria-live="polite" aria-label={`Slide ${at + 1} of ${total}`}><Slide deck={deck} n={at} /></div>
      </div>
      {view.notes && <div style={{ height: "30vh", width: "100%", overflow: "auto", padding: "1rem 2rem", whiteSpace: "pre-wrap", fontSize: 20 }}>{notes || "No speaker notes on this slide."}</div>}
      {view.grid && (
        <div aria-label="All slides" style={{ position: "absolute", inset: 0, overflow: "auto", background: "rgba(0,0,0,.95)", padding: "1rem 1rem 5rem", display: "grid", gap: "1rem", gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))", alignContent: "start" }}>
          {Array.from({ length: total }, (_, i) => (
            <button key={i} type="button" aria-label={`Go to slide ${i + 1}`} onClick={() => { go(i); flip("grid"); }} style={{ border: `3px solid ${i === at ? "#38bdf8" : "transparent"}`, padding: 0, background: "none", cursor: "pointer", color: "#fff", textAlign: "left" }}>
              <Slide deck={deck} n={i} pixels={320} /><span style={{ fontSize: 13 }}>{i + 1}</span>
            </button>
          ))}
        </div>
      )}
      <div className="pr-bar" style={{ position: "absolute", bottom: 12, display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", gap: 6, padding: 8, borderRadius: 14, background: "rgba(20,20,20,.85)", maxWidth: "96vw", opacity: awake || view.grid ? 1 : 0, transition: "opacity .25s" }} onFocus={wake}>
        {button("‹ Back", () => go(at - 1), { disabled: !at })}
        <span style={{ minWidth: 70, textAlign: "center" }}>{at + 1} / {total}</span>
        {button("Next ›", () => go(at + 1), { disabled: at === total - 1 })}
        {button(`⏱ ${clock(time)}`, () => setTime(0), { title: "Start the timer again" })}
        {button("All slides (G)", () => flip("grid"), { "aria-pressed": view.grid })}
        {!deck.pdf && button("Notes (S)", () => flip("notes"), { "aria-pressed": view.notes })}
        {button("Pointer (L)", () => flip("pointer"), { "aria-pressed": view.pointer })}
        {button("Black (B)", () => flip("black"), { "aria-pressed": view.black })}
        {button("Full screen (F)", full)}
        {button("End (Esc)", onClose)}
      </div>
      <div aria-hidden style={{ position: "absolute", left: 0, bottom: 0, height: 4, width: `${((at + 1) / total) * 100}%`, background: "#38bdf8", transition: "width .3s" }} />
      {view.pointer && spot && <div aria-hidden style={{ position: "fixed", left: spot[0] - 8, top: spot[1] - 8, width: 16, height: 16, borderRadius: "50%", background: "#ef4444", boxShadow: "0 0 12px 4px rgba(239,68,68,.7)", pointerEvents: "none" }} />}
    </div>,
    document.body,
  );
}

export function PptPresenter() {
  const [deck, setDeck] = useState(null);
  const [showing, setShowing] = useState(null);
  const job = useTimed();
  const end = useCallback(() => setShowing(null), []);
  useEffect(() => () => { deck?.urls?.forEach((u) => URL.revokeObjectURL(u)); deck?.pdf?.destroy(); }, [deck]);
  const load = async (file) => {
    setDeck(null);
    const read = await job.run("Preparing your slides…", async () => {
      if (/\.ppt$/i.test(file.name)) throw new Error("Old .ppt files are not supported. Save it as .pptx or PDF in PowerPoint first.");
      if (file.size > 80_000_000) throw new Error("This file is over 80 MB.");
      const bytes = new Uint8Array(await file.arrayBuffer());
      if (/\.pdf$/i.test(file.name)) {
        const pdfjs = await loadPdfJs();
        const pdf = await pdfjs.getDocument({ data: bytes }).promise.catch(() => { throw new Error("This PDF could not be opened. Is it password-protected?"); });
        const { width, height } = (await pdf.getPage(1)).getViewport({ scale: 1 });
        return { name: file.name, pdf, width, height };
      }
      const made = await renderDeck(bytes);
      // Each picture gets one address, however many slides use it.
      const urls = new Map();
      for (const slide of made.slides) {
        for (const image of [slide.background.image, ...slide.shapes.map((s) => s.image)].filter(Boolean)) {
          if (!urls.has(image)) urls.set(image, URL.createObjectURL(new Blob([image.data], { type: image.mime })));
          image.url = urls.get(image);
        }
      }
      return { name: file.name, ...made, urls: [...urls.values()] };
    });
    if (read) setDeck(read);
  };
  const present = (from) => {
    document.documentElement.requestFullscreen?.().catch(() => {});
    setShowing(from);
  };
  return (
    <div className="grid gap-5">
      {!deck && (
        <>
          <Dropzone multiple={false} accept=".pptx,.pptm,.ppt,.pdf" filter={(f) => /\.(pptx|pptm|ppt|pdf)$/i.test(f.name)} onFiles={(f) => load(f[0])} title="Drop your presentation to show it full screen" hint=".pptx or .pdf" icon="newspaper" />
          {job.busy && <Working label="Uploading and preparing your slides…" bar />}
          <div><button type="button" className="btn btn-soft" data-example onClick={() => load(new File([exampleDeck()], "example.pptx"))}>Load example</button></div>
          <ErrorNote>{job.error}</ErrorNote>
        </>
      )}
      {deck && (
        <>
          <div className="card flex flex-wrap items-center justify-between gap-3 p-4">
            <div><b>{deck.name}</b><p className="text-muted text-xs">{count(deck)} slides</p></div>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setDeck(null); job.reset(); }}>Remove file</button>
          </div>
          {job.took !== null && <Done ms={job.took} label="Slides ready" />}
          <div><button type="button" className="btn btn-primary btn-lg" onClick={() => present(0)}>▶ Start presentation</button></div>
          <p className="text-muted text-sm">
            Arrow keys, Space, a click, a swipe or a presentation clicker move between slides. Esc ends.
            {!deck.pdf && " Charts, SmartArt and animations are not shown. For the exact design, save your file as PDF in PowerPoint and open that here."}
          </p>
          <Fold>
            <ol className="grid gap-3 sm:grid-cols-2" aria-label="Slides">
              {Array.from({ length: count(deck) }, (_, i) => (
                <li key={i} className="grid gap-1">
                  <button type="button" className="card overflow-hidden p-0 text-left" aria-label={`Present from slide ${i + 1}`} onClick={() => present(i)}><Slide deck={deck} n={i} pixels={480} /></button>
                  <span className="text-muted text-xs">Slide {i + 1}</span>
                </li>
              ))}
            </ol>
          </Fold>
        </>
      )}
      {showing !== null && deck && <Show deck={deck} start={showing} onClose={end} />}
    </div>
  );
}
