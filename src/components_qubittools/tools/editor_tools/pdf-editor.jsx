"use client";

// PDF editor: change the words on a page, add text, drawings, shapes, pictures and a signature, and arrange the pages.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Icon from "@/components/Icon";
import { Dropzone, ErrorNote, useJob } from "../../kit.jsx";
import { isPdf, loadPdfJs, loadPdfLib, openPdf, readBytes, saveBlob } from "../../utils.js";
import Stage from "./Stage.jsx";
import { Chosen, STYLE, SignPad, StepBar, StyleBar, Tools, pictureOf, restyle } from "./parts.jsx";
import { newId, turnRight } from "./objects.js";
import { savePdf } from "./pdf-save.js";
import { useSteps } from "./use-steps.js";

const TOOLS = [["select", "Select"], ["words", "Edit text"], ["text", "Add text"], ["sign", "Signature"], ["picture", "Picture"], ["draw", "Draw"], ["mark", "Highlight"], ["cover", "Cover"], ["rect", "Box"], ["ellipse", "Circle"], ["line", "Line"], ["arrow", "Arrow"], ["tick", "Tick"], ["cross", "Cross"]];
const SAY = {
  select: "Press anything you added to move, resize or change it.", words: "Press a line of text on the page and type over it.", text: "Press the page where the text should start.",
  draw: "Draw on the page.", mark: "Drag along the words to highlight.", cover: "Drag over what should be covered.", rect: "Drag to draw a box.", ellipse: "Drag to draw a circle.",
  line: "Drag from one end to the other. Shift keeps it straight.", arrow: "Drag towards what the arrow should point at.", tick: "Press where the tick should go.", cross: "Press where the cross should go.",
};
const mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
const css = (d, i) => `#${[d[i], d[i + 1], d[i + 2]].map((v) => v.toString(16).padStart(2, "0")).join("")}`;

/** The lines of text on a drawn page, each with what is needed to write over it. */
async function linesOf(page, view, canvas) {
  const { items, styles } = await page.getTextContent(), found = [];
  for (const it of items) {
    if (!it.str?.trim()) continue;
    const t = mul(view.transform, it.transform), fs = Math.hypot(t[2], t[3]);
    if (Math.abs(t[1]) > 0.02 * fs || t[0] <= 0 || fs < 3) continue; // only text that reads left to right, level
    const one = { x: t[4], base: t[5], w: it.width, fs, str: it.str, fontName: it.fontName }, last = found.at(-1), gap = last ? one.x - last.x - last.w : 0;
    if (last && Math.abs(last.base - one.base) < fs * 0.15 && Math.abs(last.fs - fs) < 0.6 && last.fontName === one.fontName && gap > -fs * 0.3 && gap < fs * 0.8) { last.str += (gap > fs * 0.12 && !/\s$/.test(last.str) && !/^\s/.test(one.str) ? " " : "") + one.str; last.w = one.x + one.w - last.x; } else found.push(one);
  }
  const g = canvas.getContext("2d", { willReadFrequently: true }), k = canvas.width / view.width;
  return found.map((l) => {
    const box = { x: l.x, y: l.base - l.fs * 0.92, w: l.w, h: l.fs * 1.2 };
    return { ...box, make() {
      const X = Math.max(0, Math.round(box.x * k) - 2), Y = Math.max(0, Math.round(box.y * k)), W = Math.max(1, Math.min(canvas.width - X, Math.round(box.w * k) + 4)), H = Math.max(1, Math.min(canvas.height - Y, Math.round(box.h * k)));
      const d = g.getImageData(X, Y, W, H).data, n = new Map(); let ground = "#ffffff", most = 0, ink = "#111111", far = 0;
      for (let i = 0; i < d.length; i += 4) { const c = css(d, i), v = (n.get(c) || 0) + 1; n.set(c, v); if (v > most) { most = v; ground = c; } }
      const [r, gr, b] = [1, 3, 5].map((i) => parseInt(ground.slice(i, i + 2), 16));
      for (let i = 0; i < d.length; i += 4) { const off = Math.abs(d[i] - r) + Math.abs(d[i + 1] - gr) + Math.abs(d[i + 2] - b); if (off > far) { far = off; ink = css(d, i); } }
      let name = ""; try { name = page.commonObjs.get(l.fontName)?.name || ""; } catch { /* the font has not been read; its family is enough */ }
      const family = `${styles[l.fontName]?.fontFamily || ""} ${name}`;
      return { type: "text", x: l.x, y: box.y, text: l.str, fs: l.fs, font: /mono|courier|consol/i.test(family) ? "mono" : /(^|[^-])serif|times|georgia|garamond|roman|cambria/i.test(family.replace(/sans-serif/gi, "")) ? "serif" : "sans", bold: /bold|black|heavy|semibold/i.test(name), italic: /italic|oblique/i.test(name), color: ink, opacity: 1, hide: { x: box.x - 0.8, y: box.y - l.fs * 0.04, w: box.w + 1.6, h: l.fs * 1.24, fill: ground } };
    } };
  });
}

export function PdfEditor() {
  const [doc, setDoc] = useState(null), job = useJob();
  const open = ([file]) => job.run(async () => {
    const P = await loadPdfLib(); await openPdf(P, file); // says so when the file is locked or broken
    const bytes = await readBytes(file), js = await loadPdfJs(), pdf = await js.getDocument({ data: bytes.slice() }).promise, pages = [];
    for (let i = 0; i < pdf.numPages; i++) { const p = await pdf.getPage(i + 1), v = p.getViewport({ scale: 1 }); pages.push({ id: `p${i}`, src: i, turn: p.rotate, w: v.width, h: v.height, view: v.transform }); }
    setDoc({ name: file.name, bytes, pdf, pages });
  });
  useEffect(() => () => { doc?.pdf.destroy?.(); }, [doc]);
  if (doc) return <Editor key={doc.name + doc.bytes.length} doc={doc} close={() => setDoc(null)} />;
  return <div className="grid gap-4" data-editor><Dropzone multiple={false} accept="application/pdf,.pdf" filter={isPdf} icon="penSquare" title={job.busy ? "Opening your PDF…" : "Drop your PDF here"} hint="Change text, sign, draw, highlight and arrange pages" onFiles={open} /><ErrorNote>{job.error}</ErrorNote></div>;
}

/** Draws one page of the file; kept until the page is turned. */
function usePages(pdf) {
  const kept = useRef(new Map());
  return useCallback((p, most) => {
    const key = `${p.id}:${p.turn}:${most}`;
    if (!kept.current.has(key)) {
      if (most > 400) for (const k of [...kept.current.keys()].filter((x) => !x.endsWith(":170")).slice(0, -3)) kept.current.delete(k); // a few large pages at a time
      kept.current.set(key, (async () => {
        const c = document.createElement("canvas"), k = Math.min(most / p.w, most * 1.6 / p.h);
        c.width = Math.max(1, Math.round(p.w * k)); c.height = Math.max(1, Math.round(p.h * k));
        const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
        if (p.src === null) return { canvas: c, words: [] };
        const page = await pdf.getPage(p.src + 1); await page.render({ canvasContext: g, viewport: page.getViewport({ scale: k, rotation: p.turn }) }).promise;
        return { canvas: c, words: most > 400 ? await linesOf(page, page.getViewport({ scale: 1, rotation: p.turn }), c) : [] };
      })());
    }
    return kept.current.get(key);
  }, [pdf]);
}

function Thumb({ p, n, on, draw, onClick, marked }) {
  const [url, setUrl] = useState(""), box = useRef(null);
  useEffect(() => {
    let live = true; setUrl("");
    const see = new IntersectionObserver(([e]) => { if (e.isIntersecting) { see.disconnect(); draw(p, 170).then(({ canvas }) => live && setUrl(canvas.toDataURL("image/jpeg", 0.8))).catch(() => {}); } }, { rootMargin: "300px" });
    see.observe(box.current); return () => { live = false; see.disconnect(); };
  }, [p, draw]);
  useEffect(() => { if (on) box.current.parentElement.scrollTo({ left: box.current.offsetLeft - 120, behavior: "smooth" }); }, [on]);
  // eslint-disable-next-line @next/next/no-img-element
  return <button ref={box} type="button" className="ed-thumb" aria-current={on ? "page" : undefined} aria-label={`Page ${n}${marked ? ", edited" : ""}`} onClick={onClick}><span style={{ aspectRatio: `${p.w} / ${p.h}` }}>{url && <img src={url} alt="" />}</span>{n}{marked && " •"}</button>;
}

function Editor({ doc, close }) {
  const steps = useSteps({ pages: doc.pages, objs: {} }), { pages, objs } = steps.now, draw = usePages(doc.pdf), job = useJob();
  const [at, setAt] = useState(0), [tool, setTool] = useState("select"), [style, setStyle] = useState(STYLE), [sel, setSel] = useState(null), [zoom, setZoom] = useState(1);
  const [shown, setShown] = useState(null), [signing, setSigning] = useState(false), [done, setDone] = useState(false), file = useRef(null);
  const n = Math.min(at, pages.length - 1), page = pages[n], list = useMemo(() => objs[page.id] || [], [objs, page.id]), chosen = list.find((o) => o.id === sel);
  useEffect(() => {
    let live = true; setShown((s) => (s?.id === page.id && s.turn === page.turn ? s : null));
    draw(page, 1500).then((r) => live && setShown({ ...r, id: page.id, turn: page.turn })).catch((e) => live && job.setError(String(e.message || e)));
    return () => { live = false; };
  }, [page, draw]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setDone(false); }, [steps.now]);

  const setList = (l) => steps.set((s) => ({ ...s, objs: { ...s.objs, [page.id]: l } }));
  const go = (i) => { setAt(Math.max(0, Math.min(pages.length - 1, i))); setSel(null); };
  const pickTool = (t) => { if (t === "sign") setSigning(true); else if (t === "picture") file.current.click(); else { setTool(t); setSel(null); } };
  const place = (img, share) => { const w = Math.min(page.w * share, img.width), h = Math.min(w * img.height / img.width, page.h * 0.6), o = { id: newId(), type: "image", img, w: h * img.width / img.height, h, opacity: 1 }; o.x = (page.w - o.w) / 2; o.y = (page.h - o.h) / 2; setList([...list, o]); setSel(o.id); setTool("select"); };
  const onStyle = (p) => { setStyle((s) => ({ ...s, ...p })); if (chosen) { const o = restyle(chosen, p); if (o !== chosen) setList(list.map((x) => (x.id === o.id ? o : x))); } };

  const turn = async () => {
    const t = (page.turn + 90) % 360; let view = null;
    if (page.src !== null) view = (await doc.pdf.getPage(page.src + 1)).getViewport({ scale: 1, rotation: t }).transform;
    steps.set((s) => ({ pages: s.pages.map((p) => (p.id === page.id ? { ...p, turn: page.src === null ? 0 : t, w: p.h, h: p.w, view } : p)), objs: { ...s.objs, [page.id]: list.map((o) => turnRight(o, page.h)) } }));
  };
  const shift = (d) => { steps.set((s) => { const l = [...s.pages]; [l[n], l[n + d]] = [l[n + d], l[n]]; return { ...s, pages: l }; }); setAt(n + d); };
  const blank = () => { steps.set((s) => ({ ...s, pages: [...s.pages.slice(0, n + 1), { id: newId(), src: null, turn: 0, w: page.w, h: page.h, view: null }, ...s.pages.slice(n + 1)] })); go(n + 1); setAt(n + 1); };
  const drop = () => { steps.set((s) => ({ ...s, pages: s.pages.filter((p) => p.id !== page.id) })); setSel(null); };
  const save = () => job.run(async () => { const out = await savePdf(await loadPdfLib(), doc.bytes, pages, objs); saveBlob(new Blob([out], { type: "application/pdf" }), `${doc.name.replace(/\.pdf$/i, "")}-edited.pdf`); setDone(true); });
  const covered = Object.values(objs).flat().some((o) => o.type === "cover" || o.hide);

  return (
    <div className="ed" data-editor="open">
      <div className="ed-top"><p className="min-w-0 flex-1 truncate"><b>{doc.name}</b> <span className="text-muted">{pages.length} {pages.length === 1 ? "page" : "pages"}</span></p><button type="button" className="btn btn-ghost btn-sm" onClick={close}>Open another file</button><button type="button" className="btn btn-primary btn-sm" disabled={job.busy} onClick={save}><Icon name="download" size={16} /> {job.busy ? "Saving…" : "Download PDF"}</button></div>
      <ErrorNote>{job.error}</ErrorNote>
      <div className="ed-bar">
        <Tools tools={TOOLS} tool={tool} onTool={pickTool} />
        <StyleBar tool={tool} chosen={chosen} style={style} onStyle={onStyle} />
        <div className="ed-line"><p role="status" className="text-muted text-sm">{done ? "Your PDF was saved." : tool === "words" && shown && !shown.words.length ? "This page has no text to change. It may be a scan: use Cover, then Add text." : SAY[tool]}</p><StepBar steps={{ ...steps, undo: () => { setSel(null); steps.undo(); }, redo: () => { setSel(null); steps.redo(); } }} zoom={zoom} setZoom={setZoom} /></div>
      </div>
      <Chosen chosen={chosen} objs={list} onChange={setList} onSel={setSel} />
      {shown ? <Stage key={page.id} bg={shown.canvas} w={page.w} h={page.h} objs={list} onChange={setList} tool={tool} onTool={setTool} style={style} sel={sel} onSel={setSel} words={shown.words} zoom={zoom} label={`Page ${n + 1} of ${pages.length}`} /> : <div className="ed-wait" role="status">Opening page {n + 1}…</div>}
      <div className="ed-line">
        <div className="flex items-center gap-2"><button type="button" className="btn btn-soft btn-sm" disabled={!n} onClick={() => go(n - 1)}>Previous</button><span className="text-sm font-semibold tabular-nums">Page {n + 1} of {pages.length}</span><button type="button" className="btn btn-soft btn-sm" disabled={n === pages.length - 1} onClick={() => go(n + 1)}>Next</button></div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn btn-ghost btn-sm" onClick={turn}>Turn page</button>
          <button type="button" className="btn btn-ghost btn-sm" disabled={!n} onClick={() => shift(-1)}>Move earlier</button>
          <button type="button" className="btn btn-ghost btn-sm" disabled={n === pages.length - 1} onClick={() => shift(1)}>Move later</button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={blank}>Add empty page</button>
          <button type="button" className="btn btn-ghost btn-sm" disabled={pages.length < 2} onClick={drop}>Delete page</button>
        </div>
      </div>
      {pages.length > 1 && <div className="ed-thumbs">{pages.map((p, i) => <Thumb key={p.id} p={p} n={i + 1} on={i === n} draw={draw} marked={!!objs[p.id]?.length} onClick={() => go(i)} />)}</div>}
      {covered && <p className="text-muted text-sm">Covered words can still be found inside the file. To take them out for good, use <a className="qt-link" href="/redact-pdf">Redact PDF</a>.</p>}
      <input ref={file} type="file" hidden accept="image/*" aria-label="Picture to add" onChange={(e) => { const f = e.target.files[0]; e.target.value = ""; if (f) job.run(async () => place(await pictureOf(f), 0.45)); }} />
      {signing && <SignPad onClose={() => setSigning(false)} onDone={(c) => place(c, 0.28)} />}
    </div>
  );
}
