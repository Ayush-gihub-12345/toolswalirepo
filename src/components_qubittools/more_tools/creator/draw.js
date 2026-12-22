// Drawing helpers for the picture makers.
export const FONTS = [["Inter, Arial, sans-serif", "Plain"], ["Georgia, 'Times New Roman', serif", "Book"], ["Impact, 'Arial Narrow Bold', sans-serif", "Heavy"], ["'Trebuchet MS', Verdana, sans-serif", "Round"], ["'Courier New', monospace", "Typewriter"], ["'Brush Script MT', 'Segoe Script', cursive", "Handwriting"]];
export const COLOURS = [["#111827", "#f8fafc"], ["#0f766e", "#ecfeff"], ["#7c2d12", "#ffedd5"], ["#1d4ed8", "#eff6ff"], ["#be123c", "#fff1f2"], ["#fde047", "#1c1917"], ["#f8fafc", "#0f172a"], ["#14532d", "#dcfce7"]];
export function cover(g, img, x, y, w, h) { const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height, s = Math.max(w / iw, h / ih); g.drawImage(img, (iw - w / s) / 2, (ih - h / s) / 2, w / s, h / s, x, y, w, h); }
export function contain(g, img, x, y, w, h) { const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height, s = Math.min(w / iw, h / ih); g.drawImage(img, x + (w - iw * s) / 2, y + (h - ih * s) / 2, iw * s, ih * s); }
export function wrap(g, text, max) { const out = []; for (const para of String(text).split("\n")) { let line = ""; for (const w of para.split(/\s+/)) { const next = line ? `${line} ${w}` : w; if (line && g.measureText(next).width > max) { out.push(line); line = w; } else line = next; } out.push(line); } return out; }
/** Text centred at x, y, as large as it can be inside w by h. Returns the height used. */
export function fitText(g, text, x, y, w, h, { font, weight = 800, colour, align = "center", most = 400 } = {}) {
  let size = Math.min(most, h), rows = []; g.textAlign = align; g.textBaseline = "middle"; g.fillStyle = colour;
  for (; size > 8; size -= Math.max(1, size * 0.04)) { g.font = `${weight} ${size}px ${font}`; rows = wrap(g, text, w); if (rows.length * size * 1.15 <= h && rows.every((r) => g.measureText(r).width <= w)) break; }
  rows.forEach((r, i) => g.fillText(r, x, y + (i - (rows.length - 1) / 2) * size * 1.15)); return rows.length * size * 1.15;
}
export const PATTERNS = [["plain", "Plain"], ["dots", "Dots"], ["stripes", "Stripes"], ["waves", "Waves"], ["fade", "Fade"]];
export function pattern(g, kind, w, h, a, b) {
  g.fillStyle = a; g.fillRect(0, 0, w, h); g.save(); g.globalAlpha = 0.12; g.fillStyle = b; g.strokeStyle = b; const u = Math.max(w, h) / 40;
  if (kind === "dots") for (let y = u; y < h; y += u * 2) for (let x = u; x < w; x += u * 2) { g.beginPath(); g.arc(x, y, u / 4, 0, 7); g.fill(); }
  if (kind === "stripes") { g.lineWidth = u / 1.5; for (let x = -h; x < w; x += u * 2) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + h, 0); g.stroke(); } }
  if (kind === "waves") { g.lineWidth = u / 5; for (let y = 0; y < h + u; y += u * 1.4) { g.beginPath(); for (let x = 0; x <= w; x += u / 4) g.lineTo(x, y + Math.sin(x / u / 1.5) * u / 2); g.stroke(); } }
  if (kind === "fade") { g.globalAlpha = 0.45; const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, "transparent"); f.addColorStop(1, b); g.fillStyle = f; g.fillRect(0, 0, w, h); }
  g.restore();
}
export function roundBox(g, x, y, w, h, r) { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); }
export const luma = (hex) => { const v = [1, 3, 5].map((i) => { const c = parseInt(hex.slice(i, i + 2), 16) / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }); return v[0] * 0.2126 + v[1] * 0.7152 + v[2] * 0.0722; };
/** What the pixels of a thumbnail say: light, contrast, colour, detail, and how much sits under the length label. */
export function lookAt({ data, width: w, height: h }) {
  const L = new Float32Array(w * h); let sum = 0, colour = 0;
  for (let i = 0, j = 0; j < L.length; i += 4, j++) { const r = data[i], g = data[i + 1], b = data[i + 2]; L[j] = 0.2126 * r + 0.7152 * g + 0.0722 * b; sum += L[j]; const hi = Math.max(r, g, b); colour += hi ? (hi - Math.min(r, g, b)) / hi : 0; }
  const mean = sum / L.length, spread = Math.sqrt(L.reduce((s, x) => s + (x - mean) ** 2, 0) / L.length); let edges = 0, corner = 0, seen = 0, cn = 0;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const k = y * w + x, e = Math.abs(L[k + 1] - L[k - 1]) + Math.abs(L[k + w] - L[k - w]) > 60 ? 1 : 0; edges += e; seen++; if (x > w * 0.82 && y > h * 0.84) { corner += e; cn++; } }
  return { light: mean / 2.55, contrast: spread / 1.275, colour: (colour / L.length) * 100, detail: (edges / seen) * 100, corner: cn ? (corner / cn) * 100 : 0 };
}
