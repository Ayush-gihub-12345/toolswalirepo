// CSS helpers for the QubitTools CSS category. Pure functions: everything runs in the browser and nothing is sent anywhere.

const clamp01 = (n) => Math.min(1, Math.max(0, n));
const num = (n, d = 0) => (Number.isFinite(Number(n)) ? Number(n) : d);
// Round for CSS output and drop trailing zeros: 0.50 -> 0.5, 12.000 -> 12.
export const trim = (n, places = 3) => {
  const v = Number(Number(n).toFixed(places));
  return Object.is(v, -0) ? "0" : String(v);
};
// A length with a unit; zero is written without one.
const len = (n, unit = "px") => (Number(n) === 0 ? "0" : `${trim(n)}${unit}`);

// ─── Colour ──────────────────────────────────────────────────────────────
export function hexToRgb(hex) {
  let h = String(hex || "").trim().replace(/^#/, "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  if (!/^[0-9a-f]{6}$/i.test(h)) return null;
  return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) };
}
export function withAlpha(hex, alpha = 1) {
  const c = hexToRgb(hex) || { r: 0, g: 0, b: 0 };
  const a = clamp01(num(alpha, 1));
  return a >= 1 ? `#${[c.r, c.g, c.b].map((v) => v.toString(16).padStart(2, "0")).join("")}` : `rgba(${c.r}, ${c.g}, ${c.b}, ${trim(a, 2)})`;
}

// ─── Gradient ────────────────────────────────────────────────────────────
export const GRADIENT_TYPES = ["linear", "radial", "conic"];
export const RADIAL_SHAPES = ["circle", "ellipse"];
export const POSITIONS = ["center", "top", "bottom", "left", "right", "top left", "top right", "bottom left", "bottom right"];

export function gradientValue({ type = "linear", angle = 90, shape = "circle", position = "center", repeating = false, stops = [] }) {
  const list = (Array.isArray(stops) ? stops : []).filter((s) => hexToRgb(s.color)).map((s) => ({ color: withAlpha(s.color, s.alpha ?? 1), pos: Math.min(100, Math.max(0, num(s.pos, 0))) }));
  list.sort((a, b) => a.pos - b.pos);
  const parts = list.map((s) => `${s.color} ${trim(s.pos, 1)}%`).join(", ");
  const rep = repeating ? "repeating-" : "";
  if (type === "radial") return `${rep}radial-gradient(${shape} at ${position}, ${parts})`;
  if (type === "conic") return `${rep}conic-gradient(from ${trim(num(angle) % 360 < 0 ? (num(angle) % 360) + 360 : num(angle) % 360)}deg at ${position}, ${parts})`;
  return `${rep}linear-gradient(${trim(num(angle) % 360 < 0 ? (num(angle) % 360) + 360 : num(angle) % 360)}deg, ${parts})`;
}
export const gradientCss = (opts) => `background: ${gradientValue(opts)};`;

// ─── Box shadow ──────────────────────────────────────────────────────────
export function shadowValue(layers) {
  const list = (Array.isArray(layers) ? layers : []).filter((l) => l && l.on !== false);
  if (!list.length) return "none";
  return list
    .map((l) => `${l.inset ? "inset " : ""}${len(l.x)} ${len(l.y)} ${len(Math.max(0, num(l.blur)))} ${len(l.spread)} ${withAlpha(l.color, l.alpha ?? 1)}`)
    .join(", ");
}
export const shadowCss = (layers) => `box-shadow: ${shadowValue(layers)};`;

// ─── Border radius ───────────────────────────────────────────────────────
// Four corners, in CSS order: top-left, top-right, bottom-right, bottom-left. Horizontal and vertical radii may differ.
const shorthand = (v) => {
  const [a, b, c, d] = v;
  if (a === b && b === c && c === d) return a;
  if (a === c && b === d) return `${a} ${b}`;
  if (b === d) return `${a} ${b} ${c}`;
  return `${a} ${b} ${c} ${d}`;
};
export function radiusValue({ h = [0, 0, 0, 0], v = null, unit = "px" }) {
  const hs = h.map((n) => len(Math.max(0, num(n)), unit));
  const vs = (v || h).map((n) => len(Math.max(0, num(n)), unit));
  const hh = shorthand(hs);
  const vv = shorthand(vs);
  return hh === vv ? hh : `${hh} / ${vv}`;
}
export const radiusCss = (o) => `border-radius: ${radiusValue(o)};`;

// ─── Fluid type with clamp() ─────────────────────────────────────────────
// Sizes grow in a straight line from minPx at minVw to maxPx at maxVw, and stay put outside that range.
export function clampValue({ minPx, maxPx, minVw, maxVw, rootPx = 16 }) {
  const a = num(minPx), b = num(maxPx), v1 = num(minVw), v2 = num(maxVw), root = num(rootPx, 16);
  if (!(root > 0)) return { error: "The root font size must be above zero." };
  if (!(v2 > v1)) return { error: "The largest screen must be wider than the smallest screen." };
  if (a < 0 || b < 0) return { error: "Sizes cannot be negative." };
  const slope = (b - a) / (v2 - v1); // px per px of viewport width
  const interceptPx = a - slope * v1;
  const lo = Math.min(a, b), hi = Math.max(a, b);
  const preferred = `${trim(interceptPx / root, 4)}rem + ${trim(slope * 100, 4)}vw`;
  const css = `clamp(${trim(lo / root, 4)}rem, ${preferred}, ${trim(hi / root, 4)}rem)`;
  const at = (vw) => Math.min(hi, Math.max(lo, interceptPx + slope * vw));
  return { css, preferred, slope, interceptPx, at };
}

// ─── Units ───────────────────────────────────────────────────────────────
export const UNITS = ["px", "rem", "em", "pt", "vw", "vh", "%", "cm", "mm", "in"];
// Everything goes through pixels. `parent` is the parent font size (for em and %), `vw`/`vh` the viewport in pixels.
export function toPx(value, unit, { root = 16, parent = 16, vw = 1440, vh = 900 } = {}) {
  const x = Number(value);
  if (!Number.isFinite(x)) return NaN;
  switch (unit) {
    case "px": return x;
    case "rem": return x * root;
    case "em": return x * parent;
    case "pt": return (x * 96) / 72;
    case "vw": return (x * vw) / 100;
    case "vh": return (x * vh) / 100;
    case "%": return (x * parent) / 100;
    case "cm": return (x * 96) / 2.54;
    case "mm": return (x * 96) / 25.4;
    case "in": return x * 96;
    default: return NaN;
  }
}
export function fromPx(px, unit, { root = 16, parent = 16, vw = 1440, vh = 900 } = {}) {
  switch (unit) {
    case "px": return px;
    case "rem": return px / root;
    case "em": return px / parent;
    case "pt": return (px * 72) / 96;
    case "vw": return (px / vw) * 100;
    case "vh": return (px / vh) * 100;
    case "%": return (px / parent) * 100;
    case "cm": return (px * 2.54) / 96;
    case "mm": return (px * 25.4) / 96;
    case "in": return px / 96;
    default: return NaN;
  }
}
export function convertAll(value, from, ctx) {
  const px = toPx(value, from, ctx);
  const out = {};
  for (const u of UNITS) out[u] = fromPx(px, u, ctx);
  return out;
}

// ─── Minify and beautify ─────────────────────────────────────────────────
// Strings and url(...) contents are set aside first so that nothing inside them is touched.
function protect(src) {
  const keep = [];
  const hold = (s) => { keep.push(s); return `\u0000${keep.length - 1}\u0000`; };
  let out = src.replace(/\u0000/g, "").replace(/\/\*[\s\S]*?\*\//g, " "); // comments (a lone "/*" with no end is left alone)
  out = out.replace(/"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'/g, hold);
  out = out.replace(/url\(\s*([^)"'\s][^)]*?)\s*\)/gi, (_, u) => hold(`url(${u})`));
  return { out, keep };
}
// A url(...) can hold a string that was set aside first, so put things back until no marker is left.
const restore = (s, keep) => {
  let out = s;
  for (let i = 0; i < 4 && out.includes("\u0000"); i++) out = out.replace(/\u0000(\d+)\u0000/g, (_, k) => keep[Number(k)]);
  return out;
};

export function minifyCss(src) {
  const { out, keep } = protect(String(src || ""));
  let s = out.replace(/\s+/g, " ").trim();
  s = s.replace(/\(\s+/g, "(").replace(/\s+\)/g, ")"); // "url( x )" -> "url(x)"
  s = s.replace(/\s*([{};,>])\s*/g, "$1"); // space around braces, semicolons, commas and child combinators
  s = s.replace(/([\w-]+)\s+:(?=[^;{}]*[;}])/g, "$1:"); // "color : red" -> "color:red" (selectors like "a :hover" keep their space)
  s = s.replace(/:\s+/g, ":"); // "color: red" -> "color:red"
  s = s.replace(/;+}/g, "}").replace(/;{2,}/g, ";"); // last semicolon in a rule, doubled semicolons
  s = s.replace(/(^|[{};])[^{};]*\{\}/g, "$1"); // empty rules
  s = s.replace(/(^|[{};])[^{};]*\{\}/g, "$1");
  return restore(s, keep);
}

export function beautifyCss(src, indent = 2) {
  const { out, keep } = protect(String(src || ""));
  const pad = (n) => (indent === "tab" ? "\t" : " ".repeat(indent)).repeat(n);
  const lines = [];
  let depth = 0, buf = "", paren = 0;
  const flushDecl = () => {
    const t = buf.trim();
    buf = "";
    if (!t) return;
    const m = t.match(/^([^:]+?)\s*:\s*([\s\S]+)$/);
    lines.push(pad(depth) + (m ? `${m[1].trim()}: ${m[2].replace(/\s+/g, " ").trim()};` : `${t.replace(/\s+/g, " ")};`));
  };
  for (const ch of out) {
    if (ch === "(") paren++;
    if (ch === ")") paren = Math.max(0, paren - 1);
    if (paren > 0) { buf += ch; continue; }
    if (ch === "{") {
      const head = buf.replace(/\s+/g, " ").trim();
      buf = "";
      const isAt = head.startsWith("@");
      const parts = isAt ? [head] : head.split(/\s*,\s*/);
      parts.forEach((p, i) => lines.push(pad(depth) + p + (i < parts.length - 1 ? "," : " {")));
      depth++;
    } else if (ch === ";") flushDecl();
    else if (ch === "}") {
      flushDecl();
      depth = Math.max(0, depth - 1);
      lines.push(`${pad(depth)}}`);
      if (depth === 0) lines.push("");
    } else buf += ch;
  }
  if (buf.trim()) { const t = buf.trim(); lines.push(pad(depth) + (/:/.test(t) ? `${t.replace(/\s+/g, " ")};` : t)); }
  return restore(lines.join("\n").replace(/\n{3,}/g, "\n\n").trim(), keep);
}

// ─── Flexbox ─────────────────────────────────────────────────────────────
export const FLEX = {
  direction: ["row", "row-reverse", "column", "column-reverse"],
  wrap: ["nowrap", "wrap", "wrap-reverse"],
  justify: ["flex-start", "center", "flex-end", "space-between", "space-around", "space-evenly"],
  align: ["stretch", "flex-start", "center", "flex-end", "baseline"],
  alignContent: ["stretch", "flex-start", "center", "flex-end", "space-between", "space-around"],
};
export function flexCss({ direction = "row", wrap = "nowrap", justify = "flex-start", align = "stretch", alignContent = "stretch", gap = 0 }) {
  const lines = ["display: flex;"];
  if (direction !== "row") lines.push(`flex-direction: ${direction};`);
  if (wrap !== "nowrap") lines.push(`flex-wrap: ${wrap};`);
  if (justify !== "flex-start") lines.push(`justify-content: ${justify};`);
  if (align !== "stretch") lines.push(`align-items: ${align};`);
  if (wrap !== "nowrap" && alignContent !== "stretch") lines.push(`align-content: ${alignContent};`);
  if (num(gap) > 0) lines.push(`gap: ${len(gap)};`);
  return lines.join("\n");
}
