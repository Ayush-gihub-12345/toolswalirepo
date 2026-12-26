// Printing and saving what a kit tool draws. Text typed by a person must go through esc() before it is put in HTML.
import { loadBitmap, makeCanvas, saveBlob, toBlob } from "../../utils.js";

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/** Prints a piece of HTML on its own, away from the rest of the page. */
export function printHtml(body, { page = "A4", margin = "12mm", css = "" } = {}) {
  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
  frame.onload = () => { frame.contentWindow.focus(); frame.contentWindow.print(); setTimeout(() => frame.remove(), 60000); };
  frame.srcdoc = `<!doctype html><meta charset="utf-8"><style>@page{size:${page};margin:${margin}}html,body{margin:0;padding:0;color:#111;font-family:system-ui,sans-serif}svg{display:block;max-width:100%}.page{break-after:page}.page:last-child{break-after:auto}${css}</style><body>${body}</body>`;
  document.body.appendChild(frame);
}
export const saveText = (text, name, type = "text/plain") => saveBlob(new Blob([text], { type: `${type};charset=utf-8` }), name);
export async function savePng(svg, name, width) {
  const bitmap = await loadBitmap(new File([svg], "a.svg", { type: "image/svg+xml" }));
  const w = bitmap.naturalWidth || bitmap.width, h = bitmap.naturalHeight || bitmap.height, scale = width / w;
  const canvas = makeCanvas(Math.round(w * scale), Math.round(h * scale));
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  saveBlob(await toBlob(canvas), name);
}
