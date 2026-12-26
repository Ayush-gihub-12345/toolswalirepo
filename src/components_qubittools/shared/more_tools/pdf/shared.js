import { loadPdfJs } from "../../../utils";

// Reading PDFs with the site's own copy of pdf.js. Everything happens in the browser.
async function open(file) {
  const pdfjs = await loadPdfJs();
  const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
  return { task, doc: await task.promise };
}

async function drawPage(page, targetWidth) {
  const viewport = page.getViewport({ scale: targetWidth / page.getViewport({ scale: 1 }).width });
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(viewport.width);
  canvas.height = Math.ceil(viewport.height);
  await page.render({ canvas, canvasContext: canvas.getContext("2d"), viewport }).promise;
  return canvas.toDataURL("image/png");
}

/** The first page as a small picture, for a file preview. */
export async function renderFirstPageThumbnail(file, targetWidth = 90) {
  const { task, doc } = await open(file);
  try { return await drawPage(await doc.getPage(1), targetWidth); } finally { await task.destroy(); }
}

/** Every page as a small picture. A page that fails or takes too long comes back as null. */
export async function renderAllPageThumbnails(file, targetWidth = 90, onProgress) {
  const { task, doc } = await open(file);
  const thumbnails = [];
  try {
    for (let i = 1; i <= doc.numPages; i++) {
      let timer;
      try {
        const late = new Promise((_, reject) => { timer = setTimeout(() => reject(new Error("timed out")), 8000); });
        thumbnails.push(await Promise.race([doc.getPage(i).then((p) => drawPage(p, targetWidth)), late]));
      } catch { thumbnails.push(null); } finally { clearTimeout(timer); }
      onProgress?.(i, doc.numPages);
    }
    return { pageCount: doc.numPages, thumbnails };
  } finally { await task.destroy(); }
}

/** The text of every page, in reading order. */
export async function extractAllPageText(file) {
  const { task, doc } = await open(file);
  try {
    const pageTexts = [];
    for (let i = 1; i <= doc.numPages; i++) pageTexts.push((await (await doc.getPage(i)).getTextContent()).items.map((x) => x.str).join(" "));
    return { pageCount: doc.numPages, pageTexts };
  } finally { await task.destroy(); }
}
