// Reading and writing DXF drawings, and telling which version a DWG file is.
// A DXF file is a list of group codes: a number on one line and its value on the next.
import { trim } from "./make.js";

const { PI, cos, sin, hypot, abs, min, max } = Math;

/** The pairs of a DXF file, in order. */
export function pairs(text) {
  const lines = String(text).split(/\r\n|\r|\n/), out = [];
  for (let i = 0; i + 1 < lines.length; i += 2) {
    const code = Number(lines[i].trim());
    if (!Number.isFinite(code)) return out; // a binary DXF or a damaged file
    out.push([code, lines[i + 1]]);
  }
  return out;
}
const number = (v) => Number(String(v).trim());

/** Everything a drawing holds: entities, layers, blocks, header values and the units. */
export function readDxf(text) {
  const list = pairs(text);
  if (!list.length) return null;
  const header = {}, layers = new Map(), blocks = new Map(), entities = [];
  let section = "", inBlock = null, current = null, item = null;
  const keep = () => {
    if (!current) return;
    (inBlock ? inBlock.entities : entities).push(current);
    current = null;
  };
  for (let i = 0; i < list.length; i++) {
    const [code, raw] = list[i], value = String(raw).trim();
    if (code === 0) {
      keep();
      if (value === "SECTION") { section = String(list[i + 1]?.[1] || "").trim(); continue; }
      if (value === "ENDSEC") { section = ""; continue; }
      if (value === "BLOCK") { inBlock = { name: "", entities: [], base: [0, 0] }; continue; }
      if (value === "ENDBLK") { if (inBlock) blocks.set(inBlock.name, inBlock); inBlock = null; continue; }
      if (value === "TABLE" || value === "ENDTAB") { item = null; continue; }
      if (value === "LAYER" && section === "TABLES") { item = { kind: "layer" }; continue; }
      if (section === "ENTITIES" || inBlock) { current = { type: value, layer: "0", points: [] }; item = null; continue; }
      item = null;
      continue;
    }
    if (section === "HEADER" && code === 9) { header[value] = list[i + 1] ? number(list[i + 1][1]) : 0; continue; }
    if (item?.kind === "layer") {
      if (code === 2) item.name = value;
      if (code === 62) item.colour = number(value);
      if (code === 6) item.lineType = value;
      if (item.name) layers.set(item.name, item);
      continue;
    }
    if (inBlock && !current) {
      if (code === 2) inBlock.name = value;
      if (code === 10) inBlock.base[0] = number(value);
      if (code === 20) inBlock.base[1] = number(value);
      continue;
    }
    if (!current) continue;
    const e = current;
    if (code === 8) e.layer = value;
    else if (code === 2) e.name = value;
    else if (code === 1) e.text = raw;
    else if (code === 62) e.colour = number(value);
    else if (code === 10) { e.points.push([number(value), 0]); e.x = number(value); }
    else if (code === 20) { if (e.points.length) e.points[e.points.length - 1][1] = number(value); e.y = number(value); }
    else if (code === 11) e.x2 = number(value);
    else if (code === 21) e.y2 = number(value);
    else if (code === 40) e.r = number(value);
    else if (code === 41) e.scaleX = number(value);
    else if (code === 50) e.start = number(value);
    else if (code === 51) e.end = number(value);
    else if (code === 70) e.flags = number(value);
    else if (code === 42) { if (e.points.length) e.bulge = [e.points.length - 1, number(value)]; }
  }
  keep();
  const units = header.$INSUNITS || 0;
  return { entities, layers: [...layers.values()], blocks, header, units, unitName: UNITS[units] || "not stated" };
}
export const UNITS = { 0: "not stated", 1: "inches", 2: "feet", 3: "miles", 4: "millimetres", 5: "centimetres", 6: "metres", 7: "kilometres", 8: "microinches", 9: "mils", 10: "yards", 11: "ångströms", 12: "nanometres", 13: "microns", 14: "decimetres", 15: "decametres", 16: "hectometres", 17: "gigametres", 18: "astronomical units", 19: "light years", 20: "parsecs" };

const arcPoints = (cx, cy, r, from, to, steps = 24) => Array.from({ length: steps + 1 }, (_, i) => { const a = ((from + ((to - from) * i) / steps) * PI) / 180; return [cx + r * cos(a), cy + r * sin(a)]; });
/** Every entity as lines and circles that can be drawn, measured or written out again. */
export function flatten(dxf, { blocks = true } = {}) {
  const out = [];
  const walk = (list, offset = [0, 0], depth = 0) => {
    for (const e of list) {
      const move = (p) => [p[0] + offset[0], p[1] + offset[1]];
      if (e.type === "LINE" && Number.isFinite(e.x) && Number.isFinite(e.x2)) out.push({ kind: "path", layer: e.layer, points: [move([e.x, e.y]), move([e.x2, e.y2])] });
      else if (e.type === "CIRCLE" && e.r > 0) out.push({ kind: "circle", layer: e.layer, centre: move([e.x, e.y]), r: e.r });
      else if (e.type === "ARC" && e.r > 0) {
        let to = e.end ?? 0;
        if (to < (e.start ?? 0)) to += 360;
        out.push({ kind: "path", layer: e.layer, points: arcPoints(e.x, e.y, e.r, e.start ?? 0, to).map(move) });
      } else if ((e.type === "LWPOLYLINE" || e.type === "POLYLINE") && e.points.length > 1) {
        const pts = e.points.map(move);
        out.push({ kind: "path", layer: e.layer, points: (e.flags & 1) === 1 ? [...pts, pts[0]] : pts, closed: (e.flags & 1) === 1 });
      } else if (e.type === "POINT" && Number.isFinite(e.x)) out.push({ kind: "point", layer: e.layer, centre: move([e.x, e.y]) });
      else if ((e.type === "TEXT" || e.type === "MTEXT") && e.text) out.push({ kind: "text", layer: e.layer, centre: move([e.x || 0, e.y || 0]), text: String(e.text), size: e.r || 2.5 });
      else if (e.type === "SOLID" && e.points.length > 2) out.push({ kind: "path", layer: e.layer, points: [...e.points.map(move), move(e.points[0])], closed: true });
      else if (e.type === "INSERT" && blocks && depth < 5) {
        const block = dxf.blocks.get(e.name);
        if (block) walk(block.entities, [(e.x || 0) + offset[0] - block.base[0], (e.y || 0) + offset[1] - block.base[1]], depth + 1);
      }
    }
  };
  walk(dxf.entities);
  return out;
}

export function extent(shapes) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const put = (x, y) => { x0 = min(x0, x); y0 = min(y0, y); x1 = max(x1, x); y1 = max(y1, y); };
  for (const s of shapes) {
    if (s.kind === "circle") { put(s.centre[0] - s.r, s.centre[1] - s.r); put(s.centre[0] + s.r, s.centre[1] + s.r); }
    else if (s.points) s.points.forEach(([x, y]) => put(x, y));
    else if (s.centre) put(s.centre[0], s.centre[1]);
  }
  return Number.isFinite(x0) ? { x0, y0, x1, y1, width: x1 - x0, height: y1 - y0 } : null;
}
/** How long every line is, and the area of the shapes that close. */
export function measure(shapes) {
  let length = 0, area = 0, closed = 0;
  for (const s of shapes) {
    if (s.kind === "circle") { length += 2 * PI * s.r; area += PI * s.r * s.r; closed++; continue; }
    if (!s.points || s.points.length < 2) continue;
    for (let i = 1; i < s.points.length; i++) length += hypot(s.points[i][0] - s.points[i - 1][0], s.points[i][1] - s.points[i - 1][1]);
    if (s.closed) {
      closed++;
      let sum = 0;
      for (let i = 0; i < s.points.length - 1; i++) sum += s.points[i][0] * s.points[i + 1][1] - s.points[i + 1][0] * s.points[i][1];
      area += abs(sum) / 2;
    }
  }
  return { length, area, closed };
}

const f = (n) => trim(n, 4);
/** A drawing as SVG. DXF counts y upwards, SVG downwards, so y is flipped. */
export function dxfToSvg(shapes, { stroke = "#111827", background = "#ffffff", pad = 0.03, byLayer = {} } = {}) {
  const box = extent(shapes);
  if (!box) return null;
  const m = Math.max(box.width, box.height, 1) * pad, w = box.width + 2 * m, h = box.height + 2 * m;
  const width = Math.max(w, 1e-6), thin = Math.max(w, h) / 500;
  const colour = (s) => byLayer[s.layer] || stroke;
  const body = shapes.map((s) => {
    if (s.kind === "circle") return `<circle cx="${f(s.centre[0])}" cy="${f(-s.centre[1])}" r="${f(s.r)}" fill="none" stroke="${colour(s)}" stroke-width="${f(thin)}"/>`;
    if (s.kind === "point") return `<circle cx="${f(s.centre[0])}" cy="${f(-s.centre[1])}" r="${f(thin * 2)}" fill="${colour(s)}"/>`;
    if (s.kind === "text") return `<text x="${f(s.centre[0])}" y="${f(-s.centre[1])}" font-size="${f(s.size)}" font-family="sans-serif" fill="${colour(s)}">${String(s.text).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c])}</text>`;
    if (!s.points?.length) return "";
    return `<polyline points="${s.points.map(([x, y]) => `${f(x)},${f(-y)}`).join(" ")}" fill="none" stroke="${colour(s)}" stroke-width="${f(thin)}"/>`;
  }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${f(box.x0 - m)} ${f(-box.y1 - m)} ${f(width)} ${f(Math.max(h, 1e-6))}" width="${f(width)}" height="${f(Math.max(h, 1e-6))}"><rect x="${f(box.x0 - m)}" y="${f(-box.y1 - m)}" width="${f(width)}" height="${f(Math.max(h, 1e-6))}" fill="${background}"/>${body}</svg>`;
}

/** Shapes written back out as an R12 DXF, which every CAD program opens. */
export function writeDxf(shapes) {
  const out = ["0", "SECTION", "2", "ENTITIES"];
  for (const s of shapes) {
    const layer = s.layer || "0";
    if (s.kind === "circle") out.push("0", "CIRCLE", "8", layer, "10", f(s.centre[0]), "20", f(s.centre[1]), "40", f(s.r));
    else if (s.kind === "point") out.push("0", "POINT", "8", layer, "10", f(s.centre[0]), "20", f(s.centre[1]));
    else if (s.kind === "text") out.push("0", "TEXT", "8", layer, "10", f(s.centre[0]), "20", f(s.centre[1]), "40", f(s.size || 2.5), "1", String(s.text));
    else if (s.points) for (let i = 1; i < s.points.length; i++) out.push("0", "LINE", "8", layer, "10", f(s.points[i - 1][0]), "20", f(s.points[i - 1][1]), "11", f(s.points[i][0]), "21", f(s.points[i][1]));
  }
  return [...out, "0", "ENDSEC", "0", "EOF", ""].join("\n");
}
/** Shapes as G-code for a laser or router: one pass, in millimetres. */
export function toGcode(shapes, { feed = 1000, power = 255, safe = 5, steps = 48 } = {}) {
  const out = [`; made by QubitTools`, "G21 ; millimetres", "G90 ; absolute", "G94 ; units per minute", "M5 ; tool off"];
  const run = (points) => {
    out.push(`G0 X${f(points[0][0])} Y${f(points[0][1])}`, `M3 S${power}`);
    points.slice(1).forEach(([x, y]) => out.push(`G1 X${f(x)} Y${f(y)} F${feed}`));
    out.push("M5");
  };
  for (const s of shapes) {
    if (s.kind === "circle") run(Array.from({ length: steps + 1 }, (_, i) => [s.centre[0] + s.r * cos((2 * PI * i) / steps), s.centre[1] + s.r * sin((2 * PI * i) / steps)]));
    else if (s.points?.length > 1) run(s.points);
  }
  out.push(`G0 Z${safe}`, "M5", "M2");
  return out.join("\n");
}

// Which release wrote a DXF file, from its header.
export const DXF_VERSIONS = { AC1006: "R10 (1988)", AC1009: "R11 and R12 (1990)", AC1012: "R13 (1994)", AC1014: "R14 (1997)", AC1015: "AutoCAD 2000", AC1018: "AutoCAD 2004", AC1021: "AutoCAD 2007", AC1024: "AutoCAD 2010", AC1027: "AutoCAD 2013", AC1032: "AutoCAD 2018 and later" };
/** The version of a DWG or DXF file from its first bytes. DWG is a closed binary format, so only this much can be read. */
export function fileVersion(bytes) {
  const head = new TextDecoder("latin1").decode(bytes.slice(0, 6));
  const name = DXF_VERSIONS[head];
  if (name) return { code: head, version: name, kind: "DWG or binary DXF" };
  const text = new TextDecoder("latin1").decode(bytes.slice(0, 4096));
  const found = /AC1\d{3}/.exec(text);
  return found ? { code: found[0], version: DXF_VERSIONS[found[0]] || "unknown release", kind: "DXF" } : null;
}
