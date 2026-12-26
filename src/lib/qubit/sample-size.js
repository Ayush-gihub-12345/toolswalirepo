// Test files of an exact size. Text formats get more rows; other formats start from a real file and get filler that
// programs skip: after the end of a picture or MP3, in a comment of a PDF, in a "free" box of an MP4.
import { makeZip } from "./zip.js";

export const MAX_SIZE = 200 * 1024 * 1024;
const enc = new TextEncoder();
const TOWNS = ["Lisbon", "Osaka", "Pune", "Leeds", "Quito", "Oslo", "Austin", "Perth"], GOODS = ["Desk lamp", "Notebook", "Water bottle", "Backpack", "Wall clock", "Tea pot"];
const row = (i) => [i, TOWNS[(i * 7) % 8], GOODS[(i * 5) % 6], (i * 3) % 9 + 1, (((i * 37) % 9000) / 100 + 4).toFixed(2)];
const json = (i) => { const [id, town, item, quantity, total] = row(i); return JSON.stringify({ id, town, item, quantity, total: Number(total) }); };
// start, one row, what goes between rows, end, and the filler that brings the text to the exact byte
const TEXT = {
  txt: ["", (i) => `Line ${i}: ${TOWNS[(i * 7) % 8]} ordered a ${GOODS[(i * 5) % 6].toLowerCase()}.\n`, "", "", "."],
  md: ["# Sample file\n\n", (i) => `- **${TOWNS[(i * 7) % 8]}** ordered a ${GOODS[(i * 5) % 6].toLowerCase()} (order ${i})\n`, "", "", "."],
  csv: ["id,town,item,quantity,total\n", (i) => `${row(i).join(",")}\n`, "", "", "0"],
  tsv: ["id\ttown\titem\tquantity\ttotal\n", (i) => `${row(i).join("\t")}\n`, "", "", "0"],
  log: ["", (i) => `2025-06-${String(1 + (i >> 9) % 28).padStart(2, "0")}T${String(i % 24).padStart(2, "0")}:00:00Z INFO request id=${i} path=/orders ms=${(i * 13) % 900}\n`, "", "", "."],
  ndjson: ["", (i) => `${json(i)}\n`, "", "", " "],
  json: ["[\n", (i) => `  ${json(i)}`, ",\n", "\n]\n", " "],
  xml: ['<?xml version="1.0" encoding="UTF-8"?>\n<orders>\n', (i) => { const r = row(i); return `  <order id="${i}"><town>${r[1]}</town><item>${r[2]}</item><quantity>${r[3]}</quantity><total>${r[4]}</total></order>\n`; }, "", "</orders>\n", " "],
  html: ["<!doctype html>\n<html lang=\"en\">\n<head><meta charset=\"utf-8\"><title>Sample file</title></head>\n<body>\n", (i) => `<p>Order ${i}: ${GOODS[(i * 5) % 6]} for ${TOWNS[(i * 7) % 8]}</p>\n`, "", "</body>\n</html>\n", " "],
  sql: ["CREATE TABLE orders (id INTEGER, town VARCHAR(40), item VARCHAR(40), quantity INTEGER, total DECIMAL(8,2));\n", (i) => { const r = row(i); return `INSERT INTO orders VALUES (${r[0]}, '${r[1]}', '${r[2]}', ${r[3]}, ${r[4]});\n`; }, "", "", " "],
};
export const isTextKind = (ext) => Object.hasOwn(TEXT, ext);

function sizedText(ext, size) {
  const [start, make, between, end, fill] = TEXT[ext], out = new Uint8Array(size);
  if (start.length + end.length > size) throw new Error(`A ${ext.toUpperCase()} file needs at least ${start.length + end.length} bytes.`);
  let at = 0, room = size - end.length;
  const put = (s) => { const b = enc.encode(s); out.set(b, at); at += b.length; };
  put(start);
  for (let i = 1; ; i++) { const s = (i > 1 ? between : "") + make(i); if (at + s.length > room) break; put(s); }
  out.fill(fill.charCodeAt(0), at, room); at = room;
  put(end);
  return out;
}
const zeros = (n) => new Uint8Array(n);
const join = (...a) => { const out = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let at = 0; for (const x of a) { out.set(x, at); at += x.length; } return out; };
const lastIndex = (b, word) => { const w = enc.encode(word); outer: for (let i = b.length - w.length; i >= 0; i--) { for (let j = 0; j < w.length; j++) if (b[i + j] !== w[j]) continue outer; return i; } return -1; };

/** ext, the wanted size in bytes and, for formats that are not text, a small real file -> bytes of exactly that size. */
export function sizedFile(ext, size, base) {
  if (!Number.isFinite(size) || size < 1) throw new Error("Type a size above zero.");
  if (size > MAX_SIZE) throw new Error("The largest size is 200 MB.");
  size = Math.round(size);
  if (isTextKind(ext)) return sizedText(ext, size);
  if (ext === "zip") {
    const wrap = makeZip([{ name: "data.bin", data: zeros(0) }]).length;
    if (size < wrap) throw new Error(`A ZIP file needs at least ${wrap} bytes.`);
    const data = zeros(size - wrap);
    for (let i = 0; i < data.length; i += 65536) crypto.getRandomValues(data.subarray(i, i + 65536));
    return makeZip([{ name: "data.bin", data }]);
  }
  const left = size - base.length;
  if (left < 0) throw new Error(`The smallest ${ext.toUpperCase()} here is ${Math.ceil(base.length / 1024)} KB.`);
  if (!left) return base;
  if (ext === "mp4") {
    if (left < 8) throw new Error("Add a few bytes more: this size cannot be made exactly.");
    const head = zeros(8); new DataView(head.buffer).setUint32(0, left); head.set(enc.encode("free"), 4);
    return join(base, head, zeros(left - 8));
  }
  if (ext === "pdf") {
    const at = lastIndex(base, "startxref");
    if (left < 2) throw new Error("Add a few bytes more: this size cannot be made exactly.");
    const note = zeros(left).fill(48); note[0] = 37; note[left - 1] = 10; // %000…0
    return join(base.slice(0, at), note, base.slice(at));
  }
  return join(base, zeros(left));
}
