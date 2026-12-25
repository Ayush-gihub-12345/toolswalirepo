// Pages to print: ruled and squared paper, school worksheets and calendars. Each is drawn here as SVG or HTML.
import { range, rows, trim } from "./make.js";

export const SIZES = { A4: [210, 297], A5: [148, 210], A3: [297, 420], Letter: [215.9, 279.4], Legal: [215.9, 355.6] };

// kind | name | the spacings in millimetres
export const PAPERS = rows(`
graph|Graph paper|1 2 4 5 6 7 8 10 12 15 20 25
dot|Dot grid paper|3 4 5 6 7 8 10
lined|Lined paper|5 6 7 8 9 10 12 15
iso|Isometric paper|4 5 6 8 10 15 20
isodot|Isometric dot paper|5 8 10 15
hex|Hexagonal paper|4 5 6 8 10 12 15
engineering|Engineering squared paper with bold lines|1 2 5
cornell|Cornell note paper|6 7 8
music|Music staff paper|6 8 10
calligraphy|Calligraphy slant guide paper|6 8 10 12
handwriting|Four-line handwriting paper|8 10 12 15
polar|Polar graph paper|5 10 15
`).map(([id, name, gaps]) => ({ id, name, gaps: gaps.split(" ").map(Number) }));

/** One sheet, in millimetres. */
export function paperSvg(kind, gap, size) {
  const [W, H] = SIZES[size], m = 8, w = W - 2 * m, h = H - 2 * m, out = [];
  const line = (x1, y1, x2, y2, width = 0.15, colour = "#9ab4d6") => out.push(`<line x1="${trim(x1, 2)}" y1="${trim(y1, 2)}" x2="${trim(x2, 2)}" y2="${trim(y2, 2)}" stroke="${colour}" stroke-width="${width}"/>`);
  const nx = Math.floor(w / gap), ny = Math.floor(h / gap), x0 = m + (w - nx * gap) / 2, y0 = m + (h - ny * gap) / 2, x1 = x0 + nx * gap, y1 = y0 + ny * gap;
  if (kind === "graph" || kind === "engineering") {
    const bold = kind === "engineering" ? (gap === 5 ? 4 : 10) : 0;
    range(0, nx).forEach((i) => line(x0 + i * gap, y0, x0 + i * gap, y1, bold && i % bold === 0 ? 0.4 : 0.15));
    range(0, ny).forEach((i) => line(x0, y0 + i * gap, x1, y0 + i * gap, bold && i % bold === 0 ? 0.4 : 0.15));
  } else if (kind === "dot") range(0, nx).forEach((i) => range(0, ny).forEach((j) => out.push(`<circle cx="${trim(x0 + i * gap, 2)}" cy="${trim(y0 + j * gap, 2)}" r="0.28" fill="#64748b"/>`)));
  else if (kind === "lined") { range(2, ny).forEach((i) => line(x0, y0 + i * gap, x1, y0 + i * gap)); line(x0 + 25, y0, x0 + 25, y1, 0.25, "#f19a9a"); }
  else if (kind === "iso" || kind === "isodot") {
    const dy = gap / 2, dx = (gap * Math.sqrt(3)) / 2, cols = Math.floor(w / dx), rowsN = Math.floor(h / dy);
    if (kind === "isodot") range(0, cols).forEach((i) => range(0, rowsN).forEach((j) => (i + j) % 2 === 0 && out.push(`<circle cx="${trim(m + i * dx, 2)}" cy="${trim(m + j * dy, 2)}" r="0.3" fill="#64748b"/>`)));
    else {
      range(0, cols).forEach((i) => line(m + i * dx, m, m + i * dx, m + h));
      // Lines at 30 and 150 degrees, cut off at the edges of the page.
      const slope = 1 / Math.sqrt(3), W2 = cols * dx;
      for (const s of [slope, -slope]) for (let c = -Math.ceil((W2 * slope) / gap) * gap; c <= h + W2 * slope; c += gap) {
        const ends = [[0, c], [W2, c + s * W2], [-c / s, 0], [(h - c) / s, h]].filter(([x, y]) => x >= -1e-6 && x <= W2 + 1e-6 && y >= -1e-6 && y <= h + 1e-6).sort((a, b) => a[0] - b[0]);
        if (ends.length > 1) line(m + ends[0][0], m + ends[0][1], m + ends.at(-1)[0], m + ends.at(-1)[1]);
      }
    }
  } else if (kind === "hex") {
    const dx = gap * 1.5, dy = gap * Math.sqrt(3);
    for (let i = 0; gap + i * dx + gap <= w; i++) for (let j = 0; dy * (j + 1) + (i % 2 ? dy / 2 : 0) <= h; j++) {
      const cx = m + gap + i * dx, cy = m + dy / 2 + j * dy + (i % 2 ? dy / 2 : 0);
      out.push(`<polygon points="${range(0, 5).map((k) => `${trim(cx + gap * Math.cos((k * Math.PI) / 3), 2)},${trim(cy + gap * Math.sin((k * Math.PI) / 3), 2)}`).join(" ")}" fill="none" stroke="#9ab4d6" stroke-width="0.15"/>`);
    }
  } else if (kind === "cornell") {
    const foot = H - m - 55;
    for (let y = 30; y < foot; y += gap) line(m, y, W - m, y);
    line(m, 22, W - m, 22, 0.4, "#475569"); line(m + 55, 22, m + 55, foot, 0.4, "#475569"); line(m, foot, W - m, foot, 0.4, "#475569");
    out.push(`<text x="${m}" y="18" font-size="4" fill="#475569">Topic:</text><text x="${m}" y="${foot + 6}" font-size="4" fill="#475569">Summary:</text>`);
  } else if (kind === "music") { const set = 4 * (gap / 3) + gap * 2; for (let y = m + 8; y + 4 * (gap / 3) <= H - m; y += set) range(0, 4).forEach((i) => line(m, y + i * (gap / 3), W - m, y + i * (gap / 3), 0.2, "#111827")); }
  else if (kind === "calligraphy") {
    for (let y = m + gap; y <= H - m; y += gap) line(m, y, W - m, y, 0.2);
    const lean = h / Math.tan((55 * Math.PI) / 180);
    for (let x = m - lean; x < W - m; x += gap * 1.5) { const a = Math.max(x, m), b = Math.min(x + lean, W - m); if (b > a) line(a, H - m - ((a - x) / lean) * h, b, H - m - ((b - x) / lean) * h, 0.12, "#cbd5e1"); }
  } else if (kind === "handwriting") {
    for (let y = m + 6; y + gap * 1.5 <= H - m; y += gap * 2.1) [["#f19a9a", 0], ["#9ab4d6", 0.5], ["#9ab4d6", 1], ["#f19a9a", 1.5]].forEach(([c, k]) => line(m, y + k * gap, W - m, y + k * gap, 0.2, c));
  } else if (kind === "polar") {
    const R = Math.min(w, h) / 2, cx = W / 2, cy = H / 2;
    for (let r = gap; r <= R; r += gap) out.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#9ab4d6" stroke-width="0.2"/>`);
    range(0, 23).forEach((i) => { const a = (i * Math.PI) / 12; line(cx, cy, cx + R * Math.cos(a), cy + R * Math.sin(a)); });
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}" font-family="sans-serif"><rect width="${W}" height="${H}" fill="#fff"/>${out.join("")}</svg>`;
}

/* ---------- worksheets ---------- */
/** The same number always gives the same sheet, so a printed sheet can be made again. */
export function random(seed) {
  let a = seed >>> 0 || 1;
  return (lo, hi) => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return lo + Math.floor((((t ^ (t >>> 14)) >>> 0) / 4294967296) * (hi - lo + 1)); };
}
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const frac = (n, d) => { const g = gcd(Math.abs(n), d) || 1; return d / g === 1 ? `${n / g}` : `${n / g}/${d / g}`; };

/** [question, answer] for one kind of sum. */
export function question(p, r, i) {
  const { kind, n, max, digits, other } = p, big = digits ? [10 ** (digits - 1), 10 ** digits - 1] : [1, max];
  if (kind === "times") { const k = r(1, 12); return r(0, 1) ? [`${n} × ${k} =`, n * k] : [`${k} × ${n} =`, n * k]; }
  if (kind === "divide-by") { const k = r(1, 12); return [`${n * k} ÷ ${n} =`, k]; }
  if (kind === "add-n") { const k = r(1, 50); return [`${k} + ${n} =`, k + n]; }
  if (kind === "subtract-n") { const k = r(n, n + 50); return [`${k} − ${n} =`, k - n]; }
  if (kind === "add" || kind === "subtract") {
    let a, b, tries = 0;
    do { a = r(...big); b = r(digits ? big[0] : 1, big[1]); if (kind === "subtract" && b > a) [a, b] = [b, a]; tries++; }
    while (other && tries < 500 && !carries(a, b, kind, other));
    return kind === "add" ? [`${a} + ${b} =`, a + b] : [`${a} − ${b} =`, a - b];
  }
  if (kind === "multiply") { const a = r(...big), b = r(10 ** (other - 1), 10 ** other - 1); return [`${a} × ${b} =`, a * b]; }
  if (kind === "divide") { const b = r(Math.max(2, 10 ** (other - 1)), 10 ** other - 1), a = r(...big), q = Math.floor(a / b), rest = a % b; return [`${a} ÷ ${b} =`, rest ? `${q} r ${rest}` : q]; }
  if (kind === "fraction") {
    const d1 = r(2, 12), d2 = other === "same" ? d1 : r(2, 12), a = r(1, d1 - 1), b = r(1, d2 - 1);
    if (n === "+") return [`${a}/${d1} + ${b}/${d2} =`, frac(a * d2 + b * d1, d1 * d2)];
    if (n === "−") return a * d2 >= b * d1 ? [`${a}/${d1} − ${b}/${d2} =`, frac(a * d2 - b * d1, d1 * d2)] : [`${b}/${d2} − ${a}/${d1} =`, frac(b * d1 - a * d2, d1 * d2)];
    if (n === "×") return [`${a}/${d1} × ${b}/${d2} =`, frac(a * b, d1 * d2)];
    return [`${a}/${d1} ÷ ${b}/${d2} =`, frac(a * d2, d1 * b)];
  }
  if (kind === "percent") { const base = r(1, 40) * (n % 5 === 0 ? 20 : 100); return [`${n}% of ${base} =`, trim((n * base) / 100, 2)]; }
  if (kind === "decimal") { const f = 10 ** other, a = r(1, 99 * f) / f, b = r(1, 99 * f) / f, [x, y] = a >= b ? [a, b] : [b, a]; return n === "+" ? [`${x} + ${y} =`, trim(x + y, other)] : n === "−" ? [`${x} − ${y} =`, trim(x - y, other)] : [`${x} × ${y} =`, trim(x * y, other * 2)]; }
  if (kind === "negative") { const a = r(-max, max), b = r(-max, max), s = (v) => (v < 0 ? `(${v})` : `${v}`); return n === "+" ? [`${a} + ${s(b)} =`, a + b] : n === "−" ? [`${a} − ${s(b)} =`, a - b] : [`${a} × ${s(b)} =`, a * b]; }
  if (kind === "square") { const a = r(2, max); return n === "root" ? [`√${a * a} =`, a] : n === "cube" ? [`${a}³ =`, a ** 3] : [`${a}² =`, a * a]; }
  if (kind === "order") { const a = r(2, 12), b = r(2, 9), c = r(2, 9), d = r(1, 20); return [[`${a} + ${b} × ${c} =`, a + b * c], [`(${a} + ${b}) × ${c} =`, (a + b) * c], [`${a * c} ÷ ${c} + ${d} =`, a + d], [`${b} × ${c} − ${a} =`, b * c - a], [`${d} + (${a} − ${b}) × ${c} =`, d + (a - b) * c]][i % 5]; }
  if (kind === "equation") {
    const x = r(-9, 12), a = r(2, 9), b = r(1, 20), c = r(1, a - 1);
    if (n === 1) return [`x + ${b} = ${x + b}`, `x = ${x}`];
    if (n === 2) return [`${a}x + ${b} = ${a * x + b}`, `x = ${x}`];
    return [`${a}x + ${b} = ${c}x + ${(a - c) * x + b}`, `x = ${x}`];
  }
  if (kind === "missing") { const a = r(1, max), b = r(1, max); return n === "+" ? [`${a} + ___ = ${a + b}`, b] : n === "−" ? [`${a + b} − ___ = ${a}`, b] : [`${(a % 12) + 1} × ___ = ${((a % 12) + 1) * ((b % 12) + 1)}`, (b % 12) + 1]; }
  if (kind === "compare") { const a = r(...big), b = r(0, 3) ? r(...big) : a; return [`${a} ___ ${b}`, a > b ? ">" : a < b ? "<" : "="]; }
  if (kind === "round") { const a = r(n * 2, n * 999); return [`Round ${a} to the nearest ${n}`, Math.round(a / n) * n]; }
  if (kind === "count") { const a = r(0, max) * n; return [`${a}, ${a + n}, ${a + 2 * n}, ___, ___`, `${a + 3 * n}, ${a + 4 * n}`]; }
  return ["", ""];
}
function carries(a, b, kind, want) {
  let x = a, y = b, hit = false;
  while (x || y) { if (kind === "add" ? (x % 10) + (y % 10) >= 10 : x % 10 < y % 10) hit = true; x = Math.floor(x / 10); y = Math.floor(y / 10); }
  return want === "with" ? hit : !hit;
}
export const sheetOf = (p, seed, count = 30) => { const r = random(seed); return range(0, count - 1).map((i) => question(p, r, i)); };

export const HINDI = "अ आ इ ई उ ऊ ऋ ए ऐ ओ औ अं अः क ख ग घ ङ च छ ज झ ञ ट ठ ड ढ ण त थ द ध न प फ ब भ म य र ल व श ष स ह क्ष त्र ज्ञ".split(" ");

/* ---------- calendars ---------- */
export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
/** The weeks of a month (1–12) as rows of seven day numbers, 0 where the month has none. */
export function weeks(year, month, start = 0) {
  const lead = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() - start + 7) % 7, days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const cells = [...Array(lead).fill(0), ...range(1, days)];
  while (cells.length % 7) cells.push(0);
  return range(0, cells.length / 7 - 1).map((w) => cells.slice(w * 7, w * 7 + 7));
}
