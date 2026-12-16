// Browser-side helpers shared by the QubitTools. Nothing here uploads anything: files are read, processed and saved locally.
export function saveBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
export const readBytes = async (file) => new Uint8Array(await file.arrayBuffer());
export const asBlob = (bytes, type) => new Blob([bytes], { type });
let seq = 0;
export const uid = () => ++seq;

export const isPdf = (f) => f.type === "application/pdf" || /\.pdf$/i.test(f.name);
export const isImage = (f) => /^image\//.test(f.type) || /\.(jpe?g|png|webp|gif|bmp|avif)$/i.test(f.name);

const scripts = {};
export function loadScript(src) {
  if (scripts[src]) return scripts[src];
  scripts[src] = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = src;
    s.async = true;
    s.onload = resolve;
    s.onerror = () => { delete scripts[src]; reject(new Error("Could not load a helper file. Check your connection and try again.")); };
    document.head.appendChild(s);
  });
  return scripts[src];
}
export async function loadPdfLib() {
  if (!window.PDFLib) await loadScript("/vendor/qubit/pdf-lib.min.js");
  return window.PDFLib;
}
export async function loadPdfJs() {
  let mod;
  try { mod = await import(/* webpackIgnore: true */ "/vendor/qubit/pdf.min.mjs"); }
  catch { throw new Error("Could not load the PDF reader. Check your connection and try again."); }
  mod.GlobalWorkerOptions.workerSrc = "/vendor/qubit/pdf.worker.min.mjs";
  return mod;
}
export async function loadQr() {
  if (!window.qrcode) await loadScript("/vendor/qubit/qrcode.js");
  window.qrcode.stringToBytes = window.qrcode.stringToBytesFuncs["UTF-8"];
  return window.qrcode;
}

export async function openPdf(PDFLib, file) {
  try { return await PDFLib.PDFDocument.load(await readBytes(file)); }
  catch (e) {
    if (/encrypt/i.test(String(e && e.message))) throw new Error(`${file.name} is password-protected. Unlock it first, then try again.`);
    throw new Error(`${file.name} could not be read. Is it a valid PDF?`);
  }
}

export async function loadBitmap(file) {
  if (typeof createImageBitmap === "function") {
    try { return await createImageBitmap(file); } catch { /* fall back to <img> */ }
  }
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { resolve(img); setTimeout(() => URL.revokeObjectURL(url), 1000); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error(`${file.name} could not be opened as a picture`)); };
    img.src = url;
  });
}
export const sizeOf = (b) => ({ width: b.naturalWidth || b.width, height: b.naturalHeight || b.height });
export function makeCanvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}
export function toBlob(canvas, type = "image/png", quality) {
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not save the picture"))), type, quality));
}
export const EXT = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

export async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; }
  catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch { /* ignore */ }
    ta.remove();
    return ok;
  }
}

// Draws `text` as a QR code on a canvas. Returns false when the text is too long for a QR code.
export async function drawQr(canvas, text, { size = 280, level = "L" } = {}) {
  try {
    const qrcode = await loadQr();
    const qr = qrcode(0, level);
    qr.addData(text, "Byte");
    qr.make();
    const n = qr.getModuleCount();
    const margin = 3;
    const cell = Math.max(2, Math.floor(size / (n + margin * 2)));
    canvas.width = canvas.height = cell * (n + margin * 2);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#111827";
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) ctx.fillRect((c + margin) * cell, (r + margin) * cell, cell, cell);
    return true;
  } catch { return false; }
}
