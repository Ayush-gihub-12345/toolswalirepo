"use client";

// Word to PDF that keeps the document's own look.
//
// The other Word tools read a .docx with mammoth, which is a meaning-first reader: it gives back headings, lists and
// tables and throws the look away on purpose. That is right for "Word to text" and wrong for "Word to PDF", which is
// why the old PDF came out plain. This tool uses docx-preview instead, which reads styles.xml, the numbering, the theme
// fonts and the page setup and lays the file out the way Word does, one element per page.
//
// From those pages a PDF is made two ways, because neither way is best at everything:
//   Download PDF   each page is drawn onto a canvas and put into a PDF at the page's own size. One press, and it looks
//                  the same, but the words become a picture: they cannot be selected, searched or copied.
//   Save as PDF    the pages are handed to the browser's own print engine, which writes real text. The truest result,
//                  and the words stay selectable, but the browser's Print window does the saving.
import { useEffect, useRef, useState } from "react";
import { loadPdfLib, loadScript, toBlob } from "../../utils.js";

/** docx-preview asks for this one zip reader by name, so it is loaded first. */
export async function loadDocxPreview() {
  if (!window.JSZip) await loadScript("/vendor/qubit/jszip.min.js");
  if (!window.docx) await loadScript("/vendor/qubit/docx-preview.min.js");
  if (!window.docx) throw new Error("The Word layout helper could not be loaded. Check your connection and try again.");
  return window.docx;
}

async function loadShot() {
  if (!window.html2canvas) await loadScript("/vendor/qubit/html2canvas-pro.min.js");
  if (!window.html2canvas) throw new Error("The page drawing helper could not be loaded. Check your connection and try again.");
  return window.html2canvas;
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

/** Lay a .docx out inside `host` the way Word does, and give back one element per page. */
export async function renderDocx(blob, host, styleHost) {
  const docx = await loadDocxPreview();
  host.replaceChildren();
  await docx.renderAsync(blob, host, styleHost ?? host, RENDER);
  // docx-preview draws one <section class="wd"> a page. The second selector is only a guard, in case a later version of
  // the library marks its pages some other way.
  const pages = [...host.querySelectorAll("section.wd")];
  const found = pages.length ? pages : [...host.querySelectorAll(".wd-wrapper > section, section")];
  if (!found.length) throw new Error("This file could not be laid out. It may not be a .docx, or it may be password-protected.");
  return found;
}

// A browser measures in CSS pixels at 96 to the inch; a PDF measures in points at 72 to the inch.
const PT = 72 / 96;
const sizeOf = (el) => { const r = el.getBoundingClientRect(); return [Math.max(1, r.width) * PT, Math.max(1, r.height) * PT]; };

/**
 * Each laid-out page drawn into a PDF at its own size. `scale` is how many dots are drawn per CSS pixel: 2 is close to
 * 192 dpi, which reads cleanly on screen and in print.
 */
export async function pagesToPdf(pages, { scale = 2, onPage } = {}) {
  const html2canvas = await loadShot();
  const PDFLib = await loadPdfLib();
  const pdf = await PDFLib.PDFDocument.create();
  for (let i = 0; i < pages.length; i += 1) {
    onPage?.(i, pages.length);
    const el = pages[i];
    const canvas = await html2canvas(el, { scale, backgroundColor: "#ffffff", useCORS: true, logging: false, imageTimeout: 0 });
    const png = await toBlob(canvas, "image/png");
    const img = await pdf.embedPng(await png.arrayBuffer());
    const [w, h] = sizeOf(el);
    pdf.addPage([w, h]).drawImage(img, { x: 0, y: 0, width: w, height: h });
  }
  onPage?.(pages.length, pages.length);
  return pdf.save();
}

/**
 * The same pages given to the browser's own print engine, in a frame of their own so nothing of this site is printed
 * with them. The page size is set from the document, so the PDF comes out the size Word was told to use.
 */
export async function printDocx(blob, name) {
  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  frame.title = "Printing";
  frame.style.cssText = "position:fixed;right:0;bottom:0;width:1px;height:1px;opacity:0;border:0";
  document.body.appendChild(frame);
  try {
    const win = frame.contentWindow, doc = win.document;
    doc.open();
    doc.write("<!DOCTYPE html><html><head><meta charset='utf-8'><title></title></head><body></body></html>");
    doc.close();
    doc.title = name || "document"; // most browsers offer the title as the file name
    const pages = await renderDocx(blob, doc.body, doc.head);
    const [w, h] = sizeOf(pages[0]);
    const style = doc.createElement("style");
    style.textContent = `@page { size: ${w}pt ${h}pt; margin: 0 }
      html, body { margin: 0; padding: 0; background: #fff }
      .wd-wrapper { padding: 0 !important; background: #fff !important }
      section.wd { margin: 0 !important; box-shadow: none !important; break-after: page }
      section.wd:last-of-type { break-after: auto }`;
    doc.head.appendChild(style);
    await new Promise((r) => setTimeout(r, 120)); // let the fonts and pictures settle before the dialog opens
    win.focus();
    win.print();
    return pages.length;
  } finally {
    // The print dialog is modal in some browsers and not in others, so the frame goes once the tab is active again.
    setTimeout(() => frame.remove(), 60000);
  }
}

/** The laid-out document, shown as the visitor's own pages. `onPages` hands the page elements back out. */
export function DocxPages({ file, onPages, onError }) {
  const host = useRef(null);
  const [state, setState] = useState("loading");
  useEffect(() => {
    let on = true;
    setState("loading");
    onPages?.(null);
    if (!file || !host.current) return undefined;
    renderDocx(file, host.current).then(
      (pages) => { if (on) { setState("ready"); onPages?.(pages); } },
      (e) => { if (on) { setState("error"); onError?.(e); } },
    );
    return () => { on = false; };
  }, [file]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="qt-docx" data-state={state}>
      <div ref={host} />
    </div>
  );
}
