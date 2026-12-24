// Pure helpers for the Excel and Word tools: CSV and JSON tables, sheet names, and a small .docx writer.
// Reading Excel files (SheetJS) and Word files (mammoth) happens in the components; nothing here touches the network.
import { makeZip } from "./zip.js";

// ---------- Tables: CSV ----------
export const DELIMITERS = [
  { value: ",", label: "Comma ," },
  { value: ";", label: "Semicolon ;" },
  { value: "\t", label: "Tab" },
  { value: "|", label: "Pipe |" },
];

/** The separator a CSV most likely uses: the one that gives the same count on the first lines, most often. */
export function detectDelimiter(text) {
  const lines = String(text || "").split(/\r?\n/).filter((l) => l.trim()).slice(0, 8);
  if (!lines.length) return ",";
  let best = ",";
  let bestScore = 0;
  for (const d of [",", ";", "\t", "|"]) {
    const counts = lines.map((l) => parseCsv(l, d)[0].length - 1);
    const first = counts[0];
    if (first <= 0) continue;
    const score = counts.filter((c) => c === first).length * 1000 + first;
    if (score > bestScore) { bestScore = score; best = d; }
  }
  return best;
}

/** CSV text -> array of rows (arrays of strings). Handles quotes, doubled quotes, and line breaks inside quotes. */
export function parseCsv(text, delimiter = ",") {
  const src = String(text || "").replace(/^﻿/, "");
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (quoted) {
      if (c === '"') {
        if (src[i + 1] === '"') { field += '"'; i += 2; continue; }
        quoted = false; i++; continue;
      }
      field += c; i++; continue;
    }
    if (c === '"' && field === "") { quoted = true; i++; continue; }
    if (c === delimiter) { row.push(field); field = ""; i++; continue; }
    if (c === "\r" || c === "\n") {
      if (c === "\r" && src[i + 1] === "\n") i++;
      row.push(field); rows.push(row); row = []; field = ""; i++; continue;
    }
    field += c; i++;
  }
  if (field !== "" || row.length) { row.push(field); rows.push(row); }
  return rows.length ? rows : [[]];
}

const needsQuote = (s, d) => s.includes(d) || /["\r\n]/.test(s) || /^\s|\s$/.test(s);
/** Rows -> CSV text. Anything with the separator, a quote, a line break or edge spaces gets quoted. */
export function toCsv(rows, delimiter = ",") {
  return rows.map((r) => r.map((v) => {
    const s = cellText(v);
    return needsQuote(s, delimiter) ? `"${s.replace(/"/g, '""')}"` : s;
  }).join(delimiter)).join("\r\n");
}

/** A cell as text: empty for nothing, "2024-06-01" or "2024-06-01 13:30:05" for a Date (as the clock shows it, not shifted to UTC), and plain numbers. */
export function cellText(v) {
  if (v === null || v === undefined) return "";
  if (v instanceof Date) {
    if (Number.isNaN(v.getTime())) return "";
    // Excel files store dates as day counts, and reading them back can land a millisecond short (23:59:59.999 the evening before). Round to the nearest second.
    v = new Date(Math.round(v.getTime() / 1000) * 1000);
    const p = (n) => String(n).padStart(2, "0");
    const day = `${v.getFullYear()}-${p(v.getMonth() + 1)}-${p(v.getDate())}`;
    return v.getHours() + v.getMinutes() + v.getSeconds() === 0 ? day : `${day} ${p(v.getHours())}:${p(v.getMinutes())}:${p(v.getSeconds())}`;
  }
  if (typeof v === "number") return Number.isFinite(v) ? String(v) : "";
  return String(v);
}

/** CSV cells arrive as text; turn the ones that are clearly numbers into numbers so Excel can add them up. */
export function guessCell(s) {
  if (typeof s !== "string") return s;
  const t = s.trim();
  if (t === "") return "";
  if (/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(t) && !/^[+-]?0\d/.test(t) && t.length < 16) return Number(t);
  return s;
}

// ---------- Tables: JSON ----------
/** Rows (first row = column names) -> array of objects. Blank or repeated names become "Column 3" or "Name 2". */
export function rowsToObjects(rows, header = true) {
  if (!rows.length) return [];
  const width = Math.max(...rows.map((r) => r.length));
  let names;
  let body;
  if (header) {
    const seen = new Map();
    names = Array.from({ length: width }, (_, i) => {
      let n = cellText(rows[0][i]).trim() || `Column ${i + 1}`;
      const k = n.toLowerCase();
      const c = (seen.get(k) || 0) + 1;
      seen.set(k, c);
      if (c > 1) n = `${n} ${c}`;
      return n;
    });
    body = rows.slice(1);
  } else {
    names = Array.from({ length: width }, (_, i) => `Column ${i + 1}`);
    body = rows;
  }
  return body.map((r) => Object.fromEntries(names.map((n, i) => [n, r[i] === undefined || r[i] === "" ? null : r[i]])));
}

/** Array of objects (or of plain values) -> rows with the column names first. Columns keep the order they first appear in. */
export function objectsToRows(list) {
  if (!Array.isArray(list)) throw new Error("Use a JSON array, for example [{\"name\": \"Asha\", \"age\": 30}].");
  if (!list.length) throw new Error("The JSON array is empty.");
  const cols = [];
  const seen = new Set();
  const flat = list.map((item) => (item && typeof item === "object" && !Array.isArray(item) ? item : { value: item }));
  for (const o of flat) for (const k of Object.keys(o)) if (!seen.has(k)) { seen.add(k); cols.push(k); }
  const cell = (v) => (v === null || v === undefined ? "" : typeof v === "object" ? JSON.stringify(v) : v);
  return [cols, ...flat.map((o) => cols.map((c) => cell(o[c])))];
}

// ---------- Workbooks ----------
/** A sheet name Excel accepts: at most 31 characters, none of []:*?/\ , and not the same as one already used (any case). */
export function uniqueSheetName(name, used = []) {
  let base = String(name || "").replace(/[\[\]:*?/\\]/g, " ").replace(/\s+/g, " ").trim().replace(/^'+|'+$/g, "") || "Sheet";
  base = base.slice(0, 31);
  const taken = new Set(used.map((u) => u.toLowerCase()));
  if (!taken.has(base.toLowerCase())) return base;
  for (let n = 2; ; n++) {
    const tail = ` (${n})`;
    const cand = base.slice(0, 31 - tail.length) + tail;
    if (!taken.has(cand.toLowerCase())) return cand;
  }
}

/** Rows from several sheets stacked into one table. The first sheet's first row is kept as the header; other sheets lose theirs when `header` is true. */
export function stackRows(tables, header = true) {
  const out = [];
  let first = true;
  for (const rows of tables) {
    if (!rows.length) continue;
    out.push(...(header && !first ? rows.slice(1) : rows));
    first = false;
  }
  return out;
}

/** A file name without its extension, safe to reuse as a sheet or file name. */
export const stem = (name) => String(name || "file").replace(/\.[^.]+$/, "").replace(/[\\/:*?"<>|]+/g, "-").trim() || "file";

// ---------- Word (.docx) ----------
const xml = (s) => String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** One line of Markdown-ish text -> runs: [{ text, bold, italic, code }]. Understands **bold**, *italic*, _italic_ and `code`. */
export function inlineRuns(text) {
  const runs = [];
  const re = /(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|_[^_\s][^_]*_|`[^`]+`)/g;
  let last = 0;
  let m;
  const src = String(text);
  while ((m = re.exec(src))) {
    if (m.index > last) runs.push({ text: src.slice(last, m.index) });
    const t = m[0];
    if (t.startsWith("**")) runs.push({ text: t.slice(2, -2), bold: true });
    else if (t.startsWith("`")) runs.push({ text: t.slice(1, -1), code: true });
    else runs.push({ text: t.slice(1, -1), italic: true });
    last = m.index + t.length;
  }
  if (last < src.length) runs.push({ text: src.slice(last) });
  return runs.length ? runs : [{ text: "" }];
}

/** Text or light Markdown -> blocks: headings (# to ###), bullets (- * +), numbered lists (1.), a rule (---, a page break) and paragraphs. */
export function textToBlocks(text) {
  const blocks = [];
  const lines = String(text || "").replace(/\r\n?/g, "\n").split("\n");
  let para = [];
  const flush = () => { if (para.length) { blocks.push({ type: "p", runs: inlineRuns(para.join(" ")) }); para = []; } };
  let list = 0; // which numbered list we are in, so each one starts again at 1
  for (const raw of lines) {
    const line = raw.replace(/\s+$/, "");
    let m;
    if (!line.trim()) { flush(); continue; }
    if ((m = /^(#{1,3})\s+(.*)$/.exec(line))) { flush(); blocks.push({ type: "h", level: m[1].length, runs: inlineRuns(m[2]) }); continue; }
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(line.trim())) { flush(); blocks.push({ type: "break" }); continue; }
    if ((m = /^\s*[-*+]\s+(.*)$/.exec(line))) { flush(); blocks.push({ type: "li", ordered: false, runs: inlineRuns(m[1]) }); continue; }
    if ((m = /^\s*(\d+)[.)]\s+(.*)$/.exec(line))) {
      flush();
      // A blank line between items does not end a list; a "1." after something else, or after a list, starts a new one.
      const last = blocks[blocks.length - 1];
      if (!(last && last.type === "li" && last.ordered && Number(m[1]) !== 1)) list++;
      blocks.push({ type: "li", ordered: true, list, runs: inlineRuns(m[2]) });
      continue;
    }
    // | a | b | rows next to each other make one table; the |---| line under the heading is only punctuation.
    if (/^\s*\|.*\|\s*$/.test(line)) {
      flush();
      if (/^[\s|:-]+$/.test(line)) continue;
      const cells = line.trim().slice(1, -1).split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, "|"));
      const last = blocks[blocks.length - 1];
      if (last?.type === "table") last.rows.push(cells); else blocks.push({ type: "table", rows: [cells] });
      continue;
    }
    para.push(line.trim());
  }
  flush();
  return blocks;
}

const FONT_SAFE = /^[A-Za-z0-9 \-]{1,40}$/;
const runXml = (r) => {
  const props = `${r.bold ? "<w:b/>" : ""}${r.italic ? "<w:i/>" : ""}${r.code ? '<w:rFonts w:ascii="Consolas" w:hAnsi="Consolas" w:cs="Consolas"/><w:shd w:val="clear" w:color="auto" w:fill="EEEEEE"/>' : ""}`;
  return `<w:r>${props ? `<w:rPr>${props}</w:rPr>` : ""}<w:t xml:space="preserve">${xml(r.text)}</w:t></w:r>`;
};

/**
 * Blocks -> a .docx file as bytes. One font and size for the body; headings are bigger and bold. Lists use real Word numbering,
 * and each numbered list starts again at 1. Opens in Word, Google Docs, LibreOffice and Pages.
 */
export function buildDocx(blocks, { font = "Calibri", size = 11, title = "" } = {}) {
  const face = FONT_SAFE.test(font) ? font : "Calibri";
  const half = Math.round(Math.min(Math.max(size, 8), 24) * 2);
  const lists = [...new Set(blocks.filter((b) => b.type === "li" && b.ordered).map((b) => b.list))];
  const body = blocks.map((b) => {
    if (b.type === "table") {
      const cols = Math.max(...b.rows.map((r) => r.length)), w = Math.floor(9000 / cols);
      const edge = ["top", "left", "bottom", "right", "insideH", "insideV"].map((e) => `<w:${e} w:val="single" w:sz="4" w:color="999999"/>`).join("");
      const rows = b.rows.map((r, i) => `<w:tr>${Array.from({ length: cols }, (_, c) => `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${i ? "" : '<w:shd w:val="clear" w:color="auto" w:fill="DCE6F5"/>'}</w:tcPr><w:p><w:pPr><w:spacing w:after="0"/></w:pPr>${inlineRuns(r[c] || "").map((x) => runXml(i ? x : { ...x, bold: true })).join("")}</w:p></w:tc>`).join("")}</w:tr>`).join("");
      return `<w:tbl><w:tblPr><w:tblW w:w="${w * cols}" w:type="dxa"/><w:tblBorders>${edge}</w:tblBorders></w:tblPr><w:tblGrid>${`<w:gridCol w:w="${w}"/>`.repeat(cols)}</w:tblGrid>${rows}</w:tbl><w:p/>`;
    }
    if (b.type === "break") return '<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
    if (b.type === "h") return `<w:p><w:pPr><w:pStyle w:val="Heading${b.level}"/></w:pPr>${b.runs.map(runXml).join("")}</w:p>`;
    if (b.type === "li") {
      const numId = b.ordered ? 10 + lists.indexOf(b.list) : 1;
      return `<w:p><w:pPr><w:pStyle w:val="ListParagraph"/><w:numPr><w:ilvl w:val="0"/><w:numId w:val="${numId}"/></w:numPr></w:pPr>${b.runs.map(runXml).join("")}</w:p>`;
    }
    return `<w:p>${b.runs.map(runXml).join("")}</w:p>`;
  }).join("");
  const document = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body || "<w:p/>"}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>`;
  const heading = (n, sz) => `<w:style w:type="paragraph" w:styleId="Heading${n}"><w:name w:val="heading ${n}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="${n === 1 ? 360 : 240}" w:after="120"/><w:outlineLvl w:val="${n - 1}"/></w:pPr><w:rPr><w:b/><w:sz w:val="${sz}"/></w:rPr></w:style>`;
  const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="${face}" w:hAnsi="${face}" w:cs="${face}" w:eastAsia="${face}"/><w:sz w:val="${half}"/><w:szCs w:val="${half}"/><w:lang w:val="en-US"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="160" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>${heading(1, Math.round(half * 1.8))}${heading(2, Math.round(half * 1.45))}${heading(3, Math.round(half * 1.2))}<w:style w:type="paragraph" w:styleId="ListParagraph"><w:name w:val="List Paragraph"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:after="60"/><w:ind w:left="720"/></w:pPr></w:style></w:styles>`;
  const level = (fmt, text) => `<w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="${fmt}"/><w:lvlText w:val="${text}"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="720" w:hanging="360"/></w:pPr>${fmt === "bullet" ? '<w:rPr><w:rFonts w:ascii="Symbol" w:hAnsi="Symbol" w:hint="default"/></w:rPr>' : ""}</w:lvl>`;
  const numbering = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:numbering xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:abstractNum w:abstractNumId="0"><w:multiLevelType w:val="singleLevel"/>${level("bullet", "")}</w:abstractNum><w:abstractNum w:abstractNumId="1"><w:multiLevelType w:val="singleLevel"/>${level("decimal", "%1.")}</w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num>${lists.map((_, i) => `<w:num w:numId="${10 + i}"><w:abstractNumId w:val="1"/><w:lvlOverride w:ilvl="0"><w:startOverride w:val="1"/></w:lvlOverride></w:num>`).join("")}</w:numbering>`;
  const core = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${xml(title)}</dc:title><dc:creator>QubitTools</dc:creator></cp:coreProperties>`;
  const enc = new TextEncoder();
  const file = (name, text) => ({ name, data: enc.encode(text) });
  return makeZip([
    file("[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`),
    file("_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`),
    file("word/_rels/document.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering" Target="numbering.xml"/></Relationships>`),
    file("word/document.xml", document),
    file("word/styles.xml", styles),
    file("word/numbering.xml", numbering),
    file("docProps/core.xml", core),
  ]);
}

export const DOCX_FONTS = ["Calibri", "Arial", "Times New Roman", "Georgia", "Verdana"];
