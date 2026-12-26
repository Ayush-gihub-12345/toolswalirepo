// The things someone puts on a page or a picture: text, strokes, shapes, pictures. Positions are in the page's own units
// (points of a PDF, pixels of a picture), y going down. One function draws them, on the screen and in the saved file.
//   strokes  { type: "draw" | "mark" | "line" | "arrow", pts: [[x, y]...], color, size, opacity }
//   boxes    { type: "rect" | "ellipse" | "cover" | "tick" | "cross" | "image" | "blur", x, y, w, h, ... }
//   text     { type: "text", x, y, text, fs, font, bold, italic, color, opacity, hide?: { x, y, w, h, fill } }
//            hide is the patch over the words of a PDF that this text takes the place of.
let seq = 0;
export const newId = () => `o${++seq}`;
export const FONTS = { sans: "Helvetica, Arial, sans-serif", serif: "'Times New Roman', Times, serif", mono: "'Courier New', Courier, monospace" };
export const LINE = 1.2;
export const isStroke = (o) => !!o.pts;
export const keepsShape = (o) => o.type === "image" || o.type === "text" || o.type === "tick" || o.type === "cross";
export const fontOf = (o, k = 1) => `${o.italic ? "italic " : ""}${o.bold ? "700 " : "400 "}${o.fs * k}px ${FONTS[o.font] || FONTS.sans}`;

let pen = null;
/** Width of the widest line, in the object's units. */
export function textWidth(o) {
  const lines = o.text.split("\n");
  if (typeof document === "undefined") return Math.max(...lines.map((l) => l.length)) * o.fs * 0.5;
  pen ||= document.createElement("canvas").getContext("2d");
  pen.font = fontOf({ ...o, fs: 100 });
  return Math.max(...lines.map((l) => pen.measureText(l).width)) * o.fs / 100;
}
export function boxOf(o) {
  if (isStroke(o)) {
    const xs = o.pts.map((p) => p[0]), ys = o.pts.map((p) => p[1]), x = Math.min(...xs), y = Math.min(...ys);
    return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
  }
  if (o.type === "text") return { x: o.x, y: o.y, w: Math.max(o.fs * 0.4, textWidth(o)), h: o.text.split("\n").length * o.fs * LINE };
  return { x: o.x, y: o.y, w: o.w, h: o.h };
}
export const moveBy = (o, dx, dy) => (isStroke(o) ? { ...o, pts: o.pts.map(([x, y]) => [x + dx, y + dy]) } : { ...o, x: o.x + dx, y: o.y + dy });
/** The object stretched from the box it had to another one. */
export function fitTo(o, from, to) {
  const kx = from.w > 0.01 ? to.w / from.w : 1, ky = from.h > 0.01 ? to.h / from.h : 1;
  if (isStroke(o)) return { ...o, pts: o.pts.map(([x, y]) => [to.x + (x - from.x) * kx, to.y + (y - from.y) * ky]) };
  if (o.type === "text") return { ...o, x: to.x, y: to.y, fs: Math.max(2, o.fs * ky) };
  return { ...o, x: to.x, y: to.y, w: to.w, h: to.h };
}
/** The box after its corner ("nw", "ne", "sw", "se") was dragged by dx, dy. */
export function dragCorner(b, corner, dx, dy, keep, least = 4) {
  const west = corner.includes("w"), north = corner.includes("n");
  let w = Math.max(least, b.w + (west ? -dx : dx)), h = Math.max(least, b.h + (north ? -dy : dy));
  if (keep && b.w > 0 && b.h > 0) { const k = Math.max(w / b.w, h / b.h, least / Math.min(b.w, b.h)); w = b.w * k; h = b.h * k; }
  return { x: west ? b.x + b.w - w : b.x, y: north ? b.y + b.h - h : b.y, w, h };
}
const near = ([px, py], [ax, ay], [bx, by]) => { const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(px - ax - t * dx, py - ay - t * dy); };
/** The topmost object under a point. `slack` is how far off a finger may be. */
export function hitAt(list, x, y, slack = 4) {
  for (let i = list.length - 1; i >= 0; i--) {
    const o = list[i];
    if (isStroke(o)) { if (o.pts.some((p, k) => near([x, y], p, o.pts[k + 1] || p) <= slack + o.size / 2)) return o; continue; }
    const b = boxOf(o);
    if (x >= b.x - slack && x <= b.x + b.w + slack && y >= b.y - slack && y <= b.y + b.h + slack) return o;
  }
  return null;
}
/** Where things land when the page or picture they are on is turned a quarter to the right. (w, h: its size before.) */
export function turnRight(o, h) {
  if (isStroke(o)) return { ...o, pts: o.pts.map(([x, y]) => [h - y, x]) };
  const spin = (b) => ({ x: h - b.y - b.h, y: b.x, w: b.h, h: b.w }), b = boxOf(o), t = spin(b);
  if (o.type === "text") return { ...o, x: t.x + t.w / 2 - b.w / 2, y: t.y + t.h / 2 - b.h / 2, ...(o.hide ? { hide: { ...o.hide, ...spin(o.hide) } } : {}) };
  if (keepsShape(o)) return { ...o, x: t.x + t.w / 2 - b.w / 2, y: t.y + t.h / 2 - b.h / 2 };
  return { ...o, ...t };
}
/** The three points of an arrow's head. */
export function arrowHead([a, b], size) {
  const t = Math.atan2(b[1] - a[1], b[0] - a[0]), l = Math.min(Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.6, size * 3 + 6);
  return [-0.5, 0.5].map((s) => [b[0] - l * Math.cos(t + s), b[1] - l * Math.sin(t + s)]);
}
export const tickPoints = (o) => (o.type === "tick" ? [[[0.05, 0.55], [0.38, 0.88], [0.95, 0.12]]] : [[[0.1, 0.1], [0.9, 0.9]], [[0.9, 0.1], [0.1, 0.9]]]).map((l) => l.map(([x, y]) => [o.x + x * o.w, o.y + y * o.h]));

function trace(g, pts, k, smooth) {
  g.beginPath(); g.moveTo(pts[0][0] * k, pts[0][1] * k);
  if (pts.length === 1) g.lineTo(pts[0][0] * k + 0.01, pts[0][1] * k);
  if (smooth && pts.length > 2) {
    for (let i = 1; i < pts.length - 1; i++) g.quadraticCurveTo(pts[i][0] * k, pts[i][1] * k, (pts[i][0] + pts[i + 1][0]) / 2 * k, (pts[i][1] + pts[i + 1][1]) / 2 * k);
    g.lineTo(pts.at(-1)[0] * k, pts.at(-1)[1] * k);
  } else for (const p of pts.slice(1)) g.lineTo(p[0] * k, p[1] * k);
  g.stroke();
}
/** Draws one object. k: canvas pixels per unit. under: the picture below and pageW, its width in units, for blurring a part of it. */
export function drawObject(g, o, k = 1, under = null, pageW = 1) {
  g.save();
  g.globalAlpha = o.opacity ?? 1; g.lineCap = "round"; g.lineJoin = "round";
  if (isStroke(o)) {
    g.strokeStyle = o.color; g.lineWidth = Math.max(0.5, o.size * k);
    if (o.type === "mark") { g.globalCompositeOperation = "multiply"; g.lineCap = "butt"; }
    trace(g, o.pts, k, o.type === "draw" || o.type === "mark");
    if (o.type === "arrow" && o.pts[1]) { const [p, q] = arrowHead(o.pts, o.size); trace(g, [p, o.pts[1], q], k); }
  } else if (o.type === "text") {
    if (o.hide) { g.globalAlpha = 1; g.fillStyle = o.hide.fill; g.fillRect(o.hide.x * k, o.hide.y * k, o.hide.w * k, o.hide.h * k); g.globalAlpha = o.opacity ?? 1; }
    g.fillStyle = o.color; g.font = fontOf(o, k); g.textBaseline = "alphabetic";
    o.text.split("\n").forEach((l, i) => g.fillText(l, o.x * k, (o.y + o.fs * (0.92 + i * LINE)) * k));
  } else if (o.type === "image") g.drawImage(o.img, o.x * k, o.y * k, o.w * k, o.h * k);
  else if (o.type === "cover") { g.fillStyle = o.color; g.fillRect(o.x * k, o.y * k, o.w * k, o.h * k); }
  else if (o.type === "tick" || o.type === "cross") { g.strokeStyle = o.color; g.lineWidth = Math.max(1, o.w * 0.13 * k); for (const l of tickPoints(o)) trace(g, l, k); }
  else if (o.type === "blur" && under) {
    // Big flat squares, not a soft blur: a soft blur of words can sometimes be read again.
    const s = under.width / pageW, n = 8, small = document.createElement("canvas");
    small.width = Math.max(1, Math.min(n, Math.round(n * o.w / Math.max(o.w, o.h)))); small.height = Math.max(1, Math.min(n, Math.round(n * o.h / Math.max(o.w, o.h))));
    small.getContext("2d").drawImage(under, o.x * s, o.y * s, o.w * s, o.h * s, 0, 0, small.width, small.height);
    g.imageSmoothingEnabled = false; g.drawImage(small, o.x * k, o.y * k, o.w * k, o.h * k);
  } else if (o.type === "rect" || o.type === "ellipse") {
    g.beginPath(); if (o.type === "rect") g.rect(o.x * k, o.y * k, o.w * k, o.h * k); else g.ellipse((o.x + o.w / 2) * k, (o.y + o.h / 2) * k, o.w / 2 * k, o.h / 2 * k, 0, 0, Math.PI * 2);
    if (o.fill) { g.fillStyle = o.fill; g.fill(); }
    if (o.size) { g.strokeStyle = o.color; g.lineWidth = o.size * k; g.lineJoin = "miter"; g.stroke(); }
  }
  g.restore();
}
