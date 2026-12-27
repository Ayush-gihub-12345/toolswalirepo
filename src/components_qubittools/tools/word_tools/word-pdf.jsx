"use client";

// Word to PDF that keeps the document's own look.
//
// The other Word tools read a .docx with mammoth, which is a meaning-first reader: it gives back headings, lists and
// tables and throws the look away on purpose. That is right for "Word to text" and wrong for "Word to PDF", which is
// why the old PDF came out plain. This tool uses docx-preview instead, which reads styles.xml, the numbering, the theme
// fonts and the page setup and lays the file out the way Word does, one element per page.
//
// The document is laid out inside an iframe of its own, and that matters: this site loads Tailwind, whose reset takes
// the bullets off lists and the space off paragraphs, and sets its own font on everything. Drawn on the page itself,
// the document would quietly inherit all of that. An iframe has none of this site's stylesheets in it, so what
// docx-preview asks for is what the document gets.
//
// From that frame the PDF is made two ways, because neither way is best at everything:
//   Download PDF   each page is drawn onto a canvas inside the frame and put into a PDF at the page's own size. One
//                  press, and it looks the same, but the words become a picture: they cannot be selected or searched.
//   Save as PDF    the frame is printed, so the browser's own engine writes real text. The truest result, and the words
//                  stay selectable, but the browser's Print window does the saving.
import { useEffect, useRef, useState } from "react";
import { loadPdfLib } from "../../utils.js";

const VENDOR = "/vendor/qubit";

/** Load a script into a document that is not this one, and wait for it. */
function loadInto(doc, src) {
  return new Promise((resolve, reject) => {
    const s = doc.createElement("script");
    s.src = src;
    s.onload = resolve;
    s.onerror = () => reject(new Error("A helper file could not be loaded. Check your connection and try again."));
    doc.head.appendChild(s);
  });
}

// `className` names the classes docx-preview writes, so "wd" gives .wd-wrapper and a section.wd for each page.
const RENDER = {
  className: "wd",
  inWrapper: true,
  breakPages: true,
  renderHeaders: true,
  renderFooters: true,
  renderFootnotes: true,
  renderEndnotes: true,
  useBase64URL: true,
  experimental: true,
};

// A browser measures in CSS pixels at 96 to the inch; a PDF measures in points at 72 to the inch.
const PT = 72 / 96;
const sizeOf = (el) => { const r = el.getBoundingClientRect(); return [Math.max(1, r.width) * PT, Math.max(1, r.height) * PT]; };

/** Put a blank, same-origin document in the frame, so scripts and styles can be added to it. */
function blankDoc(frame, title) {
  const doc = frame.contentDocument;
  doc.open();
  doc.write("<!DOCTYPE html><html><head><meta charset='utf-8'></head><body></body></html>");
  doc.close();
  doc.title = title || "document"; // most browsers offer the title as the file name when printing
  return doc;
}

/**
 * Lay a .docx out inside `frame` the way Word does. Gives back the page elements, which belong to the frame's document,
 * and the size of a page in points.
 */
export async function renderInFrame(frame, blob, title) {
  const doc = blankDoc(frame, title);
  const win = frame.contentWindow;
  // docx-preview asks for this one zip reader by name, so it goes in first.
  await loadInto(doc, `${VENDOR}/jszip.min.js`);
  await loadInto(doc, `${VENDOR}/docx-preview.min.js`);
  if (!win.docx) throw new Error("The Word layout helper could not be loaded. Check your connection and try again.");
  await win.docx.renderAsync(blob, doc.body, doc.head, RENDER);
  // The second selector is only a guard, in case a later version marks its pages some other way.
  const found = [...doc.querySelectorAll("section.wd")];
  const pages = found.length ? found : [...doc.querySelectorAll(".wd-wrapper > section, section")];
  if (!pages.length) throw new Error("This file could not be laid out. It may not be a .docx, or it may be password-protected.");
  const [w, h] = sizeOf(pages[0]);
  // Printing the frame should give pages the size the document asks for, and nothing of this site around them.
  const style = doc.createElement("style");
  style.textContent = `@page { size: ${w}pt ${h}pt; margin: 0 }
    html, body { margin: 0; padding: 0; background: #f6f7fb }
    .wd-wrapper { padding: 16px 0; background: none }
    section.wd { margin: 0 auto 16px; box-shadow: 0 2px 10px -4px rgba(0,0,0,.35) }
    section.wd:last-of-type { margin-bottom: 0 }
    @media print {
      html, body { background: #fff }
      .wd-wrapper { padding: 0 }
      section.wd { margin: 0 !important; box-shadow: none !important; break-after: page }
      section.wd:last-of-type { break-after: auto }
    }`;
  doc.head.appendChild(style);
  return { pages, pageSize: [w, h], doc, win };
}

/**
 * Each laid-out page drawn into a PDF at its own size. The drawing is done by a copy of html2canvas running inside the
 * frame, so it reads the pages from the document they actually live in. `scale` is how many dots per CSS pixel: 2 is
 * about 192 dpi, which reads cleanly on screen and in print.
 */
export async function framePagesToPdf({ pages, doc, win }, { scale = 2, onPage } = {}) {
  if (!win.html2canvas) await loadInto(doc, `${VENDOR}/html2canvas-pro.min.js`);
  const shot = win.html2canvas;
  if (typeof shot !== "function") throw new Error("The page drawing helper could not be loaded. Check your connection and try again.");
  const PDFLib = await loadPdfLib();
  const pdf = await PDFLib.PDFDocument.create();
  for (let i = 0; i < pages.length; i += 1) {
    onPage?.(i, pages.length);
    const el = pages[i];
    // A finite timeout matters: left at zero, one picture that will not load waits for ever.
    const canvas = await shot(el, { scale, backgroundColor: "#ffffff", useCORS: true, logging: false, imageTimeout: 20000 });
    const png = canvas.toDataURL("image/png");
    const img = await pdf.embedPng(png);
    const [w, h] = sizeOf(el);
    pdf.addPage([w, h]).drawImage(img, { x: 0, y: 0, width: w, height: h });
  }
  onPage?.(pages.length, pages.length);
  return pdf.save();
}

/** The frame printed by the browser itself: real text, and only the document in it. */
export async function printFrame({ win }) {
  await new Promise((r) => setTimeout(r, 120)); // let the fonts and pictures settle before the dialog opens
  win.focus();
  win.print();
}

/**
 * The laid-out document, shown as the visitor's own pages inside a frame of its own. `onReady` hands out what the PDF
 * is made from; it is null while the document is being laid out.
 */
export function DocxPages({ file, name, onReady, onError }) {
  const frame = useRef(null);
  const [state, setState] = useState("loading");
  const [height, setHeight] = useState(560);
  useEffect(() => {
    let on = true;
    setState("loading");
    onReady?.(null);
    if (!file || !frame.current) return undefined;
    renderInFrame(frame.current, file, name).then(
      (made) => {
        if (!on) return;
        setState("ready");
        setHeight(Math.min(900, made.doc.body.scrollHeight || 560));
        onReady?.(made);
      },
      (e) => { if (on) { setState("error"); onError?.(e); } },
    );
    return () => { on = false; };
  }, [file, name]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="qt-docx" data-state={state}>
      <iframe ref={frame} title="Your document, laid out" style={{ height: `${height}px` }} />
    </div>
  );
}
