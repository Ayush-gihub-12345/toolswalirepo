// Pure helpers for the picture and video tools (favicon maker, collage makers, video screenshots and crop). No DOM here.

// ─── Favicon ───
export const FAVICON_SIZES = [
  { size: 16, name: "favicon-16x16.png", label: "Browser tab" },
  { size: 32, name: "favicon-32x32.png", label: "Standard tab" },
  { size: 48, name: "favicon-48x48.png", label: "Windows site" },
  { size: 180, name: "apple-touch-icon.png", label: "iPhone home screen" },
  { size: 192, name: "android-chrome-192x192.png", label: "Android" },
  { size: 512, name: "android-chrome-512x512.png", label: "Large icon" },
];
export const ICO_SIZES = [16, 32, 48];

// An .ico file holding PNG pictures: icons = [{ size, bytes: Uint8Array }]. A width or height of 256 is stored as 0.
export function buildIco(icons) {
  if (!icons.length) throw new Error("Add at least one picture to the icon");
  const head = 6 + 16 * icons.length;
  const total = head + icons.reduce((n, i) => n + i.bytes.length, 0);
  const out = new Uint8Array(total);
  const dv = new DataView(out.buffer);
  dv.setUint16(2, 1, true);
  dv.setUint16(4, icons.length, true);
  let off = head;
  icons.forEach((ic, k) => {
    const e = 6 + k * 16;
    const dim = ic.size >= 256 ? 0 : ic.size;
    dv.setUint8(e, dim);
    dv.setUint8(e + 1, dim);
    dv.setUint16(e + 4, 1, true);
    dv.setUint16(e + 6, 32, true);
    dv.setUint32(e + 8, ic.bytes.length, true);
    dv.setUint32(e + 12, off, true);
    out.set(ic.bytes, off);
    off += ic.bytes.length;
  });
  return out;
}

export function faviconHtml(base = "") {
  const b = base.replace(/\/$/, "");
  return [
    `<link rel="icon" type="image/x-icon" href="${b}/favicon.ico">`,
    `<link rel="icon" type="image/png" sizes="32x32" href="${b}/favicon-32x32.png">`,
    `<link rel="icon" type="image/png" sizes="16x16" href="${b}/favicon-16x16.png">`,
    `<link rel="apple-touch-icon" sizes="180x180" href="${b}/apple-touch-icon.png">`,
  ].join("\n");
}

// ─── Time ───
// "90", "1:30", "1:02:03.5" -> seconds. NaN when it is not a time.
export function parseTime(s) {
  const t = String(s ?? "").trim();
  if (!/^\d+(\.\d+)?(:\d+(\.\d+)?){0,2}$/.test(t) && !/^\.\d+$/.test(t)) return NaN;
  return t.split(":").reduce((a, p) => a * 60 + Number(p), 0);
}
export function formatTime(sec, decimals = 2) {
  const t = Math.max(0, Number(sec) || 0);
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const s = (t - h * 3600 - m * 60).toFixed(decimals);
  const sec2 = s.padStart(decimals ? decimals + 3 : 2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${sec2}` : `${String(m).padStart(2, "0")}:${sec2}`;
}

// Times at which to take a screenshot: start, start+interval, ... up to end. The last one is kept just inside the video.
export function frameTimes(start, end, interval, duration = Infinity, max = 2000) {
  if (!(start >= 0) || !(end >= start) || !(interval >= 0.05)) throw new Error("Check the start, the end and the gap between screenshots");
  if (end > duration + 0.05) throw new Error("The end is after the end of the video");
  const n = Math.floor((end - start) / interval + 1e-6) + 1;
  if (n > max) throw new Error(`That would make ${n} screenshots. Make the gap bigger or the range shorter (limit ${max}).`);
  const last = Math.max(0, duration - 0.04);
  return Array.from({ length: n }, (_, i) => Math.min(start + i * interval, last));
}
export const screenshotName = (base, n, t, ext) => `${base}_${String(n).padStart(4, "0")}_${formatTime(t).replace(/[:.]/g, "-")}.${ext}`;

// ─── Crop and resize ───
export const evenSize = (n) => Math.max(16, Math.round(n / 2) * 2);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

// A centred crop with the given width/height ratio (0 = the whole picture), as fractions of the video.
export function ratioCrop(ratio, videoAspect) {
  if (!ratio) return { x: 0, y: 0, w: 1, h: 1 };
  const w = Math.min(1, ratio / videoAspect);
  const h = Math.min(1, videoAspect / ratio);
  return { x: (1 - w) / 2, y: (1 - h) / 2, w, h };
}
// Drag the crop box. start/result are fractions; dx, dy are fractions of the picture.
export function dragCrop(start, kind, dx, dy, ratio = 0, videoAspect = 1) {
  if (kind === "move") return { ...start, x: clamp(start.x + dx, 0, 1 - start.w), y: clamp(start.y + dy, 0, 1 - start.h) };
  const L = kind.includes("w");
  const T = kind.includes("n");
  const ax = L ? start.x + start.w : start.x;
  const ay = T ? start.y + start.h : start.y;
  const mw = L ? ax : 1 - ax;
  const mh = T ? ay : 1 - ay;
  let w = clamp(start.w + (L ? -dx : dx), Math.min(0.08, mw), mw);
  let h = clamp(start.h + (T ? -dy : dy), Math.min(0.08, mh), mh);
  if (ratio) {
    const q = ratio / videoAspect;
    h = w / q;
    if (h > mh) { h = mh; w = h * q; }
  }
  return { x: L ? ax - w : ax, y: T ? ay - h : ay, w, h };
}
// Where to draw a source rectangle into a W x H frame: "contain" adds bars, "cover" cuts the extra, "stretch" squeezes.
export function fitRect(sx, sy, sw, sh, W, H, mode = "contain") {
  if (mode === "contain") { const k = Math.min(W / sw, H / sh); const dw = sw * k; const dh = sh * k; return { sx, sy, sw, sh, dx: (W - dw) / 2, dy: (H - dh) / 2, dw, dh }; }
  if (mode === "cover") { const k = Math.max(W / sw, H / sh); const nw = W / k; const nh = H / k; return { sx: sx + (sw - nw) / 2, sy: sy + (sh - nh) / 2, sw: nw, sh: nh, dx: 0, dy: 0, dw: W, dh: H }; }
  return { sx, sy, sw, sh, dx: 0, dy: 0, dw: W, dh: H };
}
export const RESIZE_PRESETS = [
  { value: "", label: "Same as the crop" },
  { value: "1920x1080", label: "YouTube 1920×1080" },
  { value: "1280x720", label: "HD 1280×720" },
  { value: "1080x1920", label: "Shorts and Reels 1080×1920" },
  { value: "1080x1080", label: "Instagram square 1080×1080" },
  { value: "1080x1350", label: "Instagram post 1080×1350" },
  { value: "854x480", label: "480p 854×480" },
];

// ─── Collage ───
export function rng(seed) {
  let a = seed | 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
// Layouts sit on a 12 x 12 grid as [x, y, width, height].
const rows = (...n) => n.flatMap((k, r) => Array.from({ length: k }, (_, i) => [(i * 12) / k, (r * 12) / n.length, 12 / k, 12 / n.length]));
const cols = (...n) => rows(...n).map(([x, y, w, h]) => [y, x, h, w]);
const PATTERNS = {
  1: [[1]], 2: [[2], [1, 1]], 3: [[3], [1, 1, 1], [1, 2], [2, 1]], 4: [[2, 2], [1, 3], [3, 1], [4]],
  5: [[2, 3], [3, 2], [1, 4], [1, 2, 2]], 6: [[3, 3], [2, 2, 2], [1, 2, 3]], 7: [[2, 3, 2], [3, 4], [1, 3, 3]],
  8: [[3, 2, 3], [4, 4], [2, 4, 2]], 9: [[3, 3, 3], [2, 3, 4], [4, 1, 4]],
};
function buildLayouts() {
  const L = {};
  for (const [n, list] of Object.entries(PATTERNS)) {
    list.forEach((p, i) => { L[`${n} rows ${i + 1}`] = rows(...p); });
    list.filter(() => Number(n) > 1).forEach((p, i) => { L[`${n} columns ${i + 1}`] = cols(...p); });
  }
  Object.assign(L, {
    "3 feature": [[0, 0, 8, 12], [8, 0, 4, 6], [8, 6, 4, 6]],
    "5 magazine": [[0, 0, 7, 7], [7, 0, 5, 4], [7, 4, 5, 8], [0, 7, 3, 5], [3, 7, 4, 5]],
    "5 pinwheel": [[0, 0, 8, 4], [8, 0, 4, 8], [4, 8, 8, 4], [0, 4, 4, 8], [4, 4, 4, 4]],
    "6 feature": [[0, 0, 8, 8], [8, 0, 4, 4], [8, 4, 4, 4], [0, 8, 4, 4], [4, 8, 4, 4], [8, 8, 4, 4]],
  });
  const seen = new Set();
  for (const [k, v] of Object.entries(L)) { const key = v.map(String).sort().join(";"); if (seen.has(key)) delete L[k]; else seen.add(key); }
  return L;
}
export const COLLAGE_LAYOUTS = buildLayouts();
export const FREE_LAYOUTS = ["Bento", "Masonry", "Polaroid"]; // laid out by the tile count
export const WALL = "Endless wall"; // drawn from a camera position, for pictures only
export const layoutsFor = (n) => Object.keys(COLLAGE_LAYOUTS).filter((k) => COLLAGE_LAYOUTS[k].length === n);
export const defaultLayout = (n) => layoutsFor(n)[0] || "Bento";

// The tiles of a collage on a W x H canvas: [{ x, y, w, h, a (radians), polaroid?, wall? }].
export function collageCells(layout, W, H, { pad = 20, gap = 14, count = 4, seed = 1, cam = { x: 0, y: 0 } } = {}) {
  const R = rng(seed);
  const w = W - pad * 2;
  const h = H - pad * 2;
  const n = Math.max(1, Math.floor(count));
  const box = (x, y, bw, bh) => ({ x: x + gap / 2, y: y + gap / 2, w: Math.max(1, bw - gap), h: Math.max(1, bh - gap), a: 0 });
  if (COLLAGE_LAYOUTS[layout]) return COLLAGE_LAYOUTS[layout].map(([x, y, a, b]) => box(pad + (x * w) / 12, pad + (y * h) / 12, (a * w) / 12, (b * h) / 12));
  const out = [];
  if (layout === "Masonry") {
    const m = Math.min(3, n);
    for (let c = 0; c < m; c++) {
      const k = Math.floor(n / m) + (c < n % m ? 1 : 0);
      const sizes = Array.from({ length: k }, () => 0.6 + R());
      const sum = sizes.reduce((a, b) => a + b, 0);
      let y = pad;
      for (const t of sizes) { out.push(box(pad + (c * w) / m, y, w / m, (h * t) / sum)); y += (h * t) / sum; }
    }
    return out;
  }
  if (layout === "Polaroid") {
    const nc = Math.ceil(Math.sqrt(n));
    const nr = Math.ceil(n / nc);
    const s = Math.min(w / nc, h / nr) * 1.05;
    for (let i = 0; i < n; i++) {
      out.push({ x: pad + ((i % nc) + 0.5) * (w / nc) - s / 2 + (R() - 0.5) * s * 0.2, y: pad + (Math.floor(i / nc) + 0.5) * (h / nr) - s / 2 + (R() - 0.5) * s * 0.2, w: s * 0.86, h: s, a: (R() - 0.5) * 0.4, polaroid: true });
    }
    return out;
  }
  if (layout === WALL) {
    const s = 3000 / (n + 4);
    for (let r = Math.floor(-cam.y / s); r * s + cam.y < H; r++) {
      for (let c = Math.floor(-cam.x / s); c * s + cam.x < W; c++) {
        const q = box(c * s + cam.x, r * s + cam.y, s, s);
        q.wall = Math.floor(rng(seed + c * 7919 + r * 104729)() * 100000);
        out.push(q);
      }
    }
    return out;
  }
  // Bento: keep cutting the biggest piece in two.
  const parts = [[pad, pad, w, h]];
  while (parts.length < n) {
    parts.sort((a, b) => b[2] * b[3] - a[2] * a[3]);
    const [x, y, a, b] = parts.shift();
    const t = 0.35 + R() * 0.3;
    if (a > b) parts.push([x, y, a * t, b], [x + a * t, y, a * (1 - t), b]);
    else parts.push([x, y, a, b * t], [x, y + b * t, a, b * (1 - t)]);
  }
  return parts.map((p) => box(...p));
}

// How a picture or frame of mw x mh covers a w x h tile, with zoom z and a nudge (x, y in -1..1): draw size and centre shift.
export function coverTransform(mw, mh, w, h, { z = 1, x = 0, y = 0, turned = false } = {}) {
  const iw = turned ? mh : mw;
  const ih = turned ? mw : mh;
  const k = Math.max(w / iw, h / ih) * z;
  const dw = iw * k;
  const dh = ih * k;
  return { k, dw, dh, shiftX: (x * (dw - w)) / 2, shiftY: (y * (dh - h)) / 2 };
}
export const COLLAGE_RATIOS = [
  { value: 1, label: "Square 1:1" },
  { value: 0.8, label: "Portrait 4:5" },
  { value: 0.5625, label: "Story 9:16" },
  { value: 1.5, label: "Photo 3:2" },
  { value: 1.7778, label: "Wide 16:9" },
];
