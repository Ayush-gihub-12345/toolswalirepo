// Writes the edited pages back into the PDF. The pages keep their own text and pictures; what was added is drawn on top as
// real lines and letters. Letters the built-in PDF fonts do not have (Hindi, emoji) go in as a sharp picture.
import { LINE, arrowHead, boxOf, drawObject, isStroke, tickPoints } from "./objects.js";

const hex = (P, c) => { const n = parseInt(c.slice(1), 16); return P.rgb((n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); };
const num = (n) => Number(n.toFixed(3));
const path = (pts) => `M ${pts.map(([x, y]) => `${num(x)} ${num(y)}`).join(" L ")}`;

/** The matrix that lets us draw on a page as it is seen (units from the bottom left, y going up), however the page is
 * turned or cropped. view: pdf.js's viewport transform at scale 1; h: the height it is seen at. */
export function pageMatrix([a, b, c, d, e, f], h) {
  const det = a * d - b * c, ia = d / det, ib = -b / det, ic = -c / det, id = a / det;
  const ie = -(e * ia + f * ic), jf = -(e * ib + f * id);
  return [ia, ib, -ic, -id, ic * h + ie, id * h + jf];
}

const pngOf = (canvas) => new Promise((res, rej) => canvas.toBlob(async (b) => (b ? res(await b.arrayBuffer()) : rej(new Error("The picture could not be saved."))), "image/png"));
const NAMES = { sans: ["Helvetica", "HelveticaBold", "HelveticaOblique", "HelveticaBoldOblique"], serif: ["TimesRoman", "TimesRomanBold", "TimesRomanItalic", "TimesRomanBoldItalic"], mono: ["Courier", "CourierBold", "CourierOblique", "CourierBoldOblique"] };

/**
 * file: bytes of the PDF; pages: [{ src: index in the file or null for an empty page, w, h, view, turn (degrees as seen) }];
 * objs: { [page id]: objects }. Resolves to the bytes of the new PDF.
 */
export async function savePdf(P, bytes, pages, objs) {
  const old = await P.PDFDocument.load(bytes), same = pages.length === old.getPageCount() && pages.every((p, i) => p.src === i);
  let doc = old, made;
  if (same) made = old.getPages();
  else {
    // A new file, so that pages taken out are really gone from it.
    doc = await P.PDFDocument.create();
    const kept = pages.filter((p) => p.src !== null), copies = await doc.copyPages(old, kept.map((p) => p.src));
    made = pages.map((p) => doc.addPage(p.src === null ? [p.w, p.h] : copies[kept.indexOf(p)]));
    const t = old.getTitle(); if (t) doc.setTitle(t);
  }
  const fonts = new Map(), pictures = new Map();
  const font = async (o) => { const n = (NAMES[o.font] || NAMES.sans)[(o.bold ? 1 : 0) + (o.italic ? 2 : 0)]; if (!fonts.has(n)) fonts.set(n, await doc.embedFont(P.StandardFonts[n])); return fonts.get(n); };
  const picture = async (canvas) => { if (!pictures.has(canvas)) pictures.set(canvas, await doc.embedPng(await pngOf(canvas))); return pictures.get(canvas); };

  for (const [i, p] of pages.entries()) {
    const page = made[i], list = objs[p.id] || [], H = p.h;
    if (p.src !== null) page.setRotation(P.degrees(p.turn));
    if (!list.length) continue;
    if (p.src !== null) {
      // The page's own drawing is closed off first, so nothing it left set can move or colour ours.
      page.node.normalize(); const c = doc.context;
      page.node.wrapContentStreams(c.register(c.contentStream([P.pushGraphicsState()])), c.register(c.contentStream([P.popGraphicsState()])));
      page.pushOperators(P.pushGraphicsState(), P.concatTransformationMatrix(...pageMatrix(p.view, H)));
    }
    const line = (pts, o, extra = {}) => page.drawSvgPath(path(pts.length > 1 ? pts : [pts[0], [pts[0][0] + 0.01, pts[0][1]]]), { x: 0, y: H, borderColor: hex(P, o.color), borderWidth: extra.width ?? o.size, borderOpacity: o.opacity ?? 1, borderLineCap: extra.cap ?? P.LineCapStyle.Round, ...(extra.blend ? { blendMode: extra.blend } : {}) });
    const block = (b, color) => page.drawRectangle({ x: b.x, y: H - b.y - b.h, width: b.w, height: b.h, color: hex(P, color) });
    const asPicture = async (o) => {
      const b = boxOf(o), pad = (o.fs || o.size || 0) * 0.4 + 1, k = 4, c = document.createElement("canvas");
      c.width = Math.ceil((b.w + pad * 2) * k); c.height = Math.ceil((b.h + pad * 2) * k);
      const g = c.getContext("2d"); g.translate((pad - b.x) * k, (pad - b.y) * k); drawObject(g, { ...o, hide: undefined }, k);
      page.drawImage(await picture(c), { x: b.x - pad, y: H - b.y - b.h - pad, width: c.width / k, height: c.height / k });
    };
    for (const o of list) {
      if (isStroke(o)) {
        if (o.type === "mark") line(o.pts, o, { blend: P.BlendMode.Multiply, cap: P.LineCapStyle.Butt });
        else { line(o.pts, o); if (o.type === "arrow" && o.pts[1]) { const [a, b] = arrowHead(o.pts, o.size); line([a, o.pts[1], b], o); } }
      } else if (o.type === "cover") block(o, o.color);
      else if (o.type === "tick" || o.type === "cross") for (const l of tickPoints(o)) line(l, o, { width: Math.max(1, o.w * 0.13) });
      else if (o.type === "image") page.drawImage(await picture(o.img), { x: o.x, y: H - o.y - o.h, width: o.w, height: o.h, opacity: o.opacity ?? 1 });
      else if (o.type === "rect" || o.type === "ellipse") {
        const look = { ...(o.fill ? { color: hex(P, o.fill), opacity: o.opacity ?? 1 } : {}), borderColor: hex(P, o.color), borderWidth: o.size, borderOpacity: o.opacity ?? 1 };
        if (o.type === "rect") page.drawRectangle({ x: o.x, y: H - o.y - o.h, width: o.w, height: o.h, ...look });
        else page.drawEllipse({ x: o.x + o.w / 2, y: H - o.y - o.h / 2, xScale: o.w / 2, yScale: o.h / 2, ...look });
      } else if (o.type === "text") {
        if (o.hide) block(o.hide, o.hide.fill);
        if (!o.text.trim()) continue;
        const f = await font(o), lines = o.text.split("\n");
        let known = true; try { lines.forEach((l) => f.encodeText(l)); } catch { known = false; }
        if (!known) await asPicture(o); else lines.forEach((l, n) => l && page.drawText(l, { x: o.x, y: H - o.y - o.fs * (0.92 + n * LINE), size: o.fs, font: f, color: hex(P, o.color), opacity: o.opacity ?? 1 }));
      }
    }
    if (p.src !== null) page.pushOperators(P.popGraphicsState());
  }
  return doc.save();
}
