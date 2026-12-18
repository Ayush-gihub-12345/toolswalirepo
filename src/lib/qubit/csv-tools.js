// Pure helpers for the CSV tools: reading, checking, tidying, filtering and converting CSV text.
// Everything runs in the browser; nothing here touches the network.
import { detectDelimiter, parseCsv, toCsv } from "./office.js";
import { csvToJson, jsonToCsv, jsonToXml, parseYaml, toYaml, xmlToJson } from "./data-formats.js";

export const SEPARATORS = [
  { value: ",", label: "Comma" },
  { value: ";", label: "Semicolon" },
  { value: "\t", label: "Tab" },
  { value: "|", label: "Pipe" },
];

const isBlank = (r) => r.every((c) => String(c ?? "").trim() === "");
const pickSep = (text, delimiter) => (!delimiter || delimiter === "auto" ? detectDelimiter(text) : delimiter);

/** CSV text -> { delimiter, header, rows, width }. The first row is the header unless header is false. Short rows are padded. */
export function readTable(text, { delimiter = "auto", header = true } = {}) {
  const src = String(text || "");
  if (!src.trim()) return { delimiter: pickSep(src, delimiter), header: [], rows: [], width: 0 };
  const d = pickSep(src, delimiter);
  let all = parseCsv(src, d);
  if (all.length && all[all.length - 1].length === 1 && all[all.length - 1][0] === "") all = all.slice(0, -1); // the empty line after the last newline
  const width = Math.max(0, ...all.map((r) => r.length));
  const padded = all.map((r) => Array.from({ length: width }, (_, i) => (r[i] === undefined ? "" : r[i])));
  if (header && padded.length) return { delimiter: d, header: padded[0].map((h, i) => String(h).trim() || `Column ${i + 1}`), rows: padded.slice(1), width };
  return { delimiter: d, header: Array.from({ length: width }, (_, i) => `Column ${i + 1}`), rows: padded, width };
}

/** Header + rows -> CSV text. quoting: "minimal" (only when needed), "all", or "text" (quote everything except numbers and blanks). */
export function tableToCsv(headerRow, rows, { delimiter = ",", lineEnding = "lf", quoting = "minimal", withHeader = true } = {}) {
  const all = withHeader && headerRow ? [headerRow, ...rows] : rows;
  const eol = lineEnding === "crlf" ? "\r\n" : "\n";
  if (quoting === "all" || quoting === "text") {
    const q = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const isNum = (v) => /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(String(v ?? "").trim());
    return all.map((r) => r.map((v) => (quoting === "text" && (String(v ?? "") === "" || isNum(v)) ? String(v ?? "") : q(v))).join(delimiter)).join(eol);
  }
  return toCsv(all, delimiter).replace(/\r\n/g, eol);
}

// ---------- Validate ----------
/**
 * Walks the text once and reports problems that make a CSV hard to read elsewhere: a quote that is never closed,
 * text after a closing quote, a quote in the middle of an unquoted value, rows with too few or too many values,
 * blank rows, and blank or repeated column names. Row numbers count records, so a value with a line break inside counts once.
 */
export function validateCsv(text, { delimiter = "auto" } = {}) {
  const src = String(text || "").replace(/^﻿/, "");
  const d = pickSep(src, delimiter);
  const issues = [];
  const add = (row, type, severity, message) => issues.push({ row, type, severity, message });
  const counts = [];
  const blanks = [];
  let i = 0;
  let rowNo = 1;
  let fields = 1;
  let fieldLen = 0;
  let quoted = false;
  let quotedAt = 0;
  let rowHasContent = false;
  let afterQuote = false;
  const endRow = () => {
    if (!rowHasContent && fields === 1) blanks.push(rowNo);
    else counts.push({ row: rowNo, n: fields });
    rowNo++; fields = 1; fieldLen = 0; rowHasContent = false; afterQuote = false;
  };
  while (i < src.length) {
    const c = src[i];
    if (quoted) {
      if (c === '"') {
        if (src[i + 1] === '"') { i += 2; fieldLen++; continue; }
        quoted = false; afterQuote = true; i++; continue;
      }
      fieldLen++; i++; continue;
    }
    if (afterQuote && c !== d && c !== "\n" && c !== "\r") {
      add(rowNo, "quote", "error", `Row ${rowNo}: text after a closing quote. Write a doubled quote ("") for a quote inside a quoted value.`);
      afterQuote = false;
    }
    if (c === '"') {
      if (fieldLen === 0 && !afterQuote) { quoted = true; quotedAt = rowNo; rowHasContent = true; i++; continue; }
      add(rowNo, "quote", "error", `Row ${rowNo}: a quote in the middle of an unquoted value. Wrap the whole value in quotes and double the inner quote.`);
      fieldLen++; rowHasContent = true; i++; continue;
    }
    if (c === d) { fields++; fieldLen = 0; afterQuote = false; rowHasContent = true; i++; continue; }
    if (c === "\n" || c === "\r") {
      if (c === "\r" && src[i + 1] === "\n") i++;
      endRow(); i++; continue;
    }
    fieldLen++; rowHasContent = true; i++;
  }
  if (quoted) add(quotedAt, "unclosed", "error", `Row ${quotedAt}: a quoted value is never closed, so everything after it is read as part of it.`);
  if (rowHasContent || fields > 1 || fieldLen > 0) endRow();

  const lead = counts.length ? counts[0] : null;
  if (lead) {
    for (const c of counts.slice(1)) {
      if (c.n < lead.n) add(c.row, "short", "error", `Row ${c.row} has ${c.n} value${c.n === 1 ? "" : "s"}, but the header has ${lead.n}.`);
      else if (c.n > lead.n) add(c.row, "long", "error", `Row ${c.row} has ${c.n} values, but the header has ${lead.n}.`);
    }
  }
  if (blanks.length) {
    const shown = blanks.slice(0, 5).join(", ") + (blanks.length > 5 ? ` and ${blanks.length - 5} more` : "");
    add(blanks[0], "blank", "warning", `${blanks.length} blank row${blanks.length === 1 ? "" : "s"} (row ${shown}). Some programs stop reading at a blank row.`);
  }
  if (src.trim()) {
    let head = [];
    try { head = parseCsv(src, d)[0] || []; } catch { head = []; }
    const seen = new Map();
    head.forEach((h, k) => {
      const name = String(h).trim();
      if (!name) add(1, "header", "warning", `Column ${k + 1} has no name in the header.`);
      else {
        const key = name.toLowerCase();
        if (seen.has(key)) add(1, "header", "warning", `The column name "${name}" appears more than once (columns ${seen.get(key)} and ${k + 1}).`);
        else seen.set(key, k + 1);
      }
    });
  }
  issues.sort((a, b) => a.row - b.row);
  const errors = issues.filter((x) => x.severity === "error").length;
  return {
    delimiter: d, records: counts.length, columns: lead ? lead.n : 0, issues, errors, warnings: issues.length - errors,
    ok: errors === 0 && !!src.trim(), empty: !src.trim(),
  };
}

// ---------- Clean up ----------
const keyOf = (r, cols, { trim, ignoreCase }) => JSON.stringify(cols.map((c) => {
  let v = String(r[c] ?? "");
  if (trim) v = v.trim();
  if (ignoreCase) v = v.toLowerCase();
  return v;
}));

/** Removes repeated rows. cols = column numbers to compare (null = whole row). keep "first" or "last". */
export function removeDuplicates(table, { cols = null, trim = true, ignoreCase = false, keep = "first" } = {}) {
  const use = cols && cols.length ? cols : table.header.map((_, i) => i);
  const rows = table.rows;
  const seen = new Set();
  const kept = new Set();
  const order = keep === "last" ? [...rows.keys()].reverse() : [...rows.keys()];
  for (const idx of order) {
    const k = keyOf(rows[idx], use, { trim, ignoreCase });
    if (!seen.has(k)) { seen.add(k); kept.add(idx); }
  }
  const out = rows.filter((_, i) => kept.has(i));
  return { rows: out, removed: rows.length - out.length, total: rows.length };
}

/** Removes rows where every cell is blank, and (optionally) columns that are blank in every row. */
export function removeEmpty(table, { columns = false, rows = true } = {}) {
  let body = table.rows;
  let header = table.header;
  const before = body.length;
  if (rows) body = body.filter((r) => !isBlank(r));
  let droppedCols = 0;
  if (columns && body.length) {
    const keep = header.map((_, c) => body.some((r) => String(r[c] ?? "").trim() !== ""));
    droppedCols = keep.filter((k) => !k).length;
    header = header.filter((_, c) => keep[c]);
    body = body.map((r) => r.filter((_, c) => keep[c]));
  }
  return { header, rows: body, removedRows: before - body.length, removedColumns: droppedCols };
}

// ---------- Filter ----------
export const FILTER_OPS = [
  { value: "contains", label: "contains" },
  { value: "notContains", label: "does not contain" },
  { value: "equals", label: "is" },
  { value: "notEquals", label: "is not" },
  { value: "startsWith", label: "starts with" },
  { value: "endsWith", label: "ends with" },
  { value: "gt", label: "is greater than" },
  { value: "gte", label: "is at least" },
  { value: "lt", label: "is less than" },
  { value: "lte", label: "is at most" },
  { value: "empty", label: "is empty" },
  { value: "notEmpty", label: "is not empty" },
  { value: "regex", label: "matches pattern" },
];
export const opNeedsValue = (op) => op !== "empty" && op !== "notEmpty";
const num = (s) => {
  const t = String(s ?? "").trim().replace(/,/g, "");
  return t !== "" && Number.isFinite(Number(t)) ? Number(t) : null;
};

function testOne(cell, { op, value }, ignoreCase) {
  const a = String(cell ?? "");
  const ca = ignoreCase ? a.toLowerCase() : a;
  const v = ignoreCase ? String(value ?? "").toLowerCase() : String(value ?? "");
  switch (op) {
    case "contains": return ca.includes(v);
    case "notContains": return !ca.includes(v);
    case "equals": return ca.trim() === v.trim();
    case "notEquals": return ca.trim() !== v.trim();
    case "startsWith": return ca.startsWith(v);
    case "endsWith": return ca.endsWith(v);
    case "empty": return a.trim() === "";
    case "notEmpty": return a.trim() !== "";
    case "gt": case "gte": case "lt": case "lte": {
      const x = num(a); const y = num(value);
      if (x !== null && y !== null) return op === "gt" ? x > y : op === "gte" ? x >= y : op === "lt" ? x < y : x <= y;
      if (x !== null || y !== null) return false; // a number against text never matches
      const c = ca.localeCompare(v);
      return op === "gt" ? c > 0 : op === "gte" ? c >= 0 : op === "lt" ? c < 0 : c <= 0;
    }
    default: return false;
  }
}

/** conditions: [{ col, op, value }]. match "all" (AND) or "any" (OR). invert keeps the rows that do NOT match. */
export function filterRows(table, conditions, { match = "all", ignoreCase = true, invert = false } = {}) {
  const active = conditions.filter((c) => c.col >= 0 && c.col < table.header.length && (!opNeedsValue(c.op) || String(c.value ?? "") !== "" || c.op === "equals" || c.op === "notEquals"));
  if (!active.length) return { rows: table.rows, kept: table.rows.length, total: table.rows.length, active: 0 };
  const compiled = active.map((c) => {
    if (c.op !== "regex") return c;
    try { return { ...c, re: new RegExp(c.value, ignoreCase ? "i" : "") }; } catch { throw new Error(`"${c.value}" is not a valid pattern.`); }
  });
  const hit = (r) => {
    const results = compiled.map((c) => (c.op === "regex" ? c.re.test(String(r[c.col] ?? "")) : testOne(r[c.col], c, ignoreCase)));
    return match === "any" ? results.some(Boolean) : results.every(Boolean);
  };
  const rows = table.rows.filter((r) => hit(r) !== invert);
  return { rows, kept: rows.length, total: table.rows.length, active: active.length };
}

// ---------- Sort ----------
/** Sorts rows by one column. Numbers sort as numbers when every non-empty value in the column is a number. Blanks go last. */
export function sortRows(rows, col, dir = "asc") {
  const vals = rows.map((r) => r[col]);
  const numeric = vals.every((v) => String(v ?? "").trim() === "" || num(v) !== null) && vals.some((v) => String(v ?? "").trim() !== "");
  const f = dir === "desc" ? -1 : 1;
  return [...rows].sort((a, b) => {
    const x = a[col] ?? ""; const y = b[col] ?? "";
    const bx = String(x).trim() === ""; const by = String(y).trim() === "";
    if (bx && !by) return 1;
    if (by && !bx) return -1;
    if (bx && by) return 0;
    return (numeric ? num(x) - num(y) : String(x).localeCompare(String(y), undefined, { numeric: true, sensitivity: "base" })) * f;
  });
}

// ---------- Convert ----------
const flatten = (o, prefix = "", out = {}) => {
  for (const [k, v] of Object.entries(o)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) flatten(v, key, out);
    else out[key] = v;
  }
  return out;
};
const recordsOf = (v, flat) => {
  let list = v;
  if (!Array.isArray(list)) {
    // Accept {"rows":[...]} (one object that holds the list of records); otherwise treat the object as a single row.
    const lists = list && typeof list === "object" ? Object.values(list).filter((x) => Array.isArray(x) && x.length && x.every((r) => r && typeof r === "object")) : [];
    list = lists.length === 1 ? lists[0] : [list];
  }
  return flat ? list.map((r) => (r && typeof r === "object" && !Array.isArray(r) ? flatten(r) : r)) : list;
};
const eolOf = (out, lineEnding) => (lineEnding === "crlf" ? out.replace(/\n/g, "\r\n") : out);

const parseJsonText = (text) => {
  try { return JSON.parse(text); } catch (e) {
    const m = /position (\d+)/.exec(String(e.message));
    const line = m ? text.slice(0, Number(m[1])).split("\n").length : null;
    throw new Error(`This is not valid JSON${line ? ` (near line ${line})` : ""}. ${String(e.message).replace(/\s+at position.*$/, "")}`);
  }
};

/** CSV -> a list of objects, the shape the other formats start from. */
export function csvToObjects(text, { delimiter = "auto", convert = true, header = true } = {}) {
  if (!header) {
    const t = readTable(text, { delimiter, header: false });
    return t.rows.map((r) => Object.fromEntries(t.header.map((h, i) => [h, r[i] === "" ? null : r[i]])));
  }
  return csvToJson(text, { delimiter, convert });
}

export function csvToJsonText(text, { indent = 2, shape = "objects", ...rest } = {}) {
  if (shape === "arrays") {
    const t = readTable(text, { delimiter: rest.delimiter, header: rest.header !== false });
    const conv = (s) => (rest.convert === false || s === "" ? s : /^(true|false)$/i.test(s) ? s.toLowerCase() === "true" : Number.isFinite(Number(s)) && s.trim() !== "" && !/^0\d/.test(s.trim()) ? Number(s) : s);
    return JSON.stringify([t.header, ...t.rows.map((r) => r.map(conv))], null, indent || undefined);
  }
  return JSON.stringify(csvToObjects(text, rest), null, indent || undefined);
}

export function jsonToCsvText(text, { delimiter = ",", flat = true, lineEnding = "lf" } = {}) {
  return eolOf(jsonToCsv(recordsOf(parseJsonText(text), flat), { delimiter }), lineEnding);
}

export function csvToXmlText(text, { delimiter = "auto", root = "rows", row = "row", convert = false, indent = 2, declaration = true, header = true } = {}) {
  const list = csvToObjects(text, { delimiter, convert, header });
  return jsonToXml({ [root]: { [row]: list } }, { rootName: root, indent, declaration });
}

/** Finds the list of records inside parsed XML: the first repeating element, searching the shallowest level first. */
function findRecords(node) {
  let level = [node];
  for (let depth = 0; depth < 8 && level.length; depth++) {
    const next = [];
    for (const n of level) {
      if (Array.isArray(n)) return n;
      if (n && typeof n === "object") {
        for (const v of Object.values(n)) {
          if (Array.isArray(v)) return v;
          if (v && typeof v === "object") next.push(v);
        }
      }
    }
    level = next;
  }
  return null;
}

export function xmlToCsvText(src, { delimiter = ",", flat = true, lineEnding = "lf" } = {}) {
  const tree = xmlToJson(src, { convert: false });
  let list = findRecords(tree);
  if (!list) {
    const only = Object.values(tree)[0];
    list = [only && typeof only === "object" ? only : { value: only }];
  }
  list = list.map((r) => (r && typeof r === "object" ? r : { value: r }));
  if (flat) list = list.map((r) => flatten(r));
  return eolOf(jsonToCsv(list, { delimiter }), lineEnding);
}

export function csvToYamlText(text, opts = {}) {
  const list = csvToObjects(text, opts);
  if (!list.length) throw new Error("There are no data rows below the header.");
  return toYaml(list);
}

export function yamlToCsvText(src, { delimiter = ",", flat = true, lineEnding = "lf" } = {}) {
  return eolOf(jsonToCsv(recordsOf(parseYaml(src), flat), { delimiter }), lineEnding);
}

// ---------- SQL ----------
export const SQL_DIALECTS = [
  { value: "mysql", label: "MySQL / MariaDB" },
  { value: "postgres", label: "PostgreSQL" },
  { value: "sqlite", label: "SQLite" },
  { value: "sqlserver", label: "SQL Server" },
];
const TYPES = {
  mysql: { int: "BIGINT", num: "DOUBLE", text: "TEXT" },
  postgres: { int: "BIGINT", num: "DOUBLE PRECISION", text: "TEXT" },
  sqlite: { int: "INTEGER", num: "REAL", text: "TEXT" },
  sqlserver: { int: "BIGINT", num: "FLOAT", text: "NVARCHAR(MAX)" },
};
const quoteIdent = (name, dialect) => {
  const n = String(name);
  if (dialect === "mysql") return `\`${n.replace(/`/g, "``")}\``;
  if (dialect === "sqlserver") return `[${n.replace(/]/g, "]]")}]`;
  return `"${n.replace(/"/g, '""')}"`;
};
const sqlName = (s) => {
  const t = String(s || "").trim().replace(/[^\p{L}\p{M}\p{N}_]+/gu, "_").replace(/^_+|_+$/g, "");
  return t ? (/^\d/.test(t) ? `_${t}` : t) : "";
};

function columnKind(values) {
  const filled = values.map((v) => String(v ?? "").trim()).filter((v) => v !== "");
  if (!filled.length) return "text";
  if (filled.every((v) => /^-?(0|[1-9]\d{0,17})$/.test(v))) return "int";
  if (filled.every((v) => /^-?(0|[1-9]\d*)?\.?\d+([eE][+-]?\d+)?$/.test(v) && v.length < 18 && !/^-?0\d/.test(v))) return "num";
  return "text";
}

export function csvToSqlText(text, { delimiter = "auto", table = "my_table", dialect = "mysql", createTable = true, batch = 100, header = true, nullEmpty = true } = {}) {
  const t = readTable(text, { delimiter, header });
  if (!t.header.length) throw new Error("Paste a CSV first.");
  const tName = sqlName(table) || "my_table";
  const seen = new Map();
  const cols = t.header.map((h, i) => {
    let n = sqlName(h) || `column_${i + 1}`;
    const k = n.toLowerCase();
    const c = (seen.get(k) || 0) + 1;
    seen.set(k, c);
    if (c > 1) n = `${n}_${c}`;
    return n;
  });
  const kinds = cols.map((_, c) => columnKind(t.rows.map((r) => r[c])));
  const q = (n) => quoteIdent(n, dialect);
  const lit = (v, kind) => {
    const s = String(v ?? "");
    if (s.trim() === "") return nullEmpty ? "NULL" : "''";
    if (kind !== "text") return s.trim();
    let e = s.replace(/'/g, "''");
    if (dialect === "mysql") e = e.replace(/\\/g, "\\\\");
    return dialect === "sqlserver" ? `N'${e}'` : `'${e}'`;
  };
  const out = [];
  if (createTable) {
    const ty = TYPES[dialect] || TYPES.mysql;
    out.push(`CREATE TABLE ${q(tName)} (\n${cols.map((c, i) => `  ${q(c)} ${ty[kinds[i]]}`).join(",\n")}\n);`);
  }
  const size = Math.max(1, Math.min(1000, Math.floor(batch) || 1));
  for (let i = 0; i < t.rows.length; i += size) {
    const chunk = t.rows.slice(i, i + size);
    out.push(`INSERT INTO ${q(tName)} (${cols.map(q).join(", ")}) VALUES\n${chunk.map((r) => `  (${cols.map((_, c) => lit(r[c], kinds[c])).join(", ")})`).join(",\n")};`);
  }
  if (!t.rows.length) out.push("-- The CSV has a header but no data rows.");
  return out.join("\n\n");
}

/** Reads the INSERT statements of a SQL dump. Returns { tables: [{ name, columns, rows }] }. NULL becomes null. */
export function parseSqlInserts(sql) {
  const s = String(sql || "");
  const tables = new Map();
  const creates = new Map();
  const n = s.length;
  let i = 0;
  const skipString = () => { // i is on the opening quote
    i++;
    while (i < n) {
      if (s[i] === "'") { if (s[i + 1] === "'") { i += 2; continue; } i++; return; }
      if (s[i] === "\\") { i += 2; continue; }
      i++;
    }
  };
  const ws = () => {
    while (i < n) {
      if (/\s/.test(s[i])) i++;
      else if ((s[i] === "-" && s[i + 1] === "-") || s[i] === "#") { while (i < n && s[i] !== "\n") i++; }
      else if (s[i] === "/" && s[i + 1] === "*") { const e = s.indexOf("*/", i + 2); i = e < 0 ? n : e + 2; }
      else break;
    }
  };
  const ident = () => {
    ws();
    const c = s[i];
    let name = "";
    if (c === "`" || c === '"' || c === "[") {
      const close = c === "[" ? "]" : c;
      i++;
      while (i < n) {
        if (s[i] === close) { if (s[i + 1] === close) { name += close; i += 2; continue; } i++; break; }
        name += s[i++];
      }
      return name;
    }
    const m = /^[A-Za-z_][A-Za-z0-9_$]*/.exec(s.slice(i, i + 200));
    if (!m) return null;
    i += m[0].length;
    return m[0];
  };
  const qualified = () => { // schema.table -> table
    let name = ident();
    ws();
    while (name !== null && s[i] === ".") { i++; name = ident(); ws(); }
    return name;
  };
  const value = () => {
    ws();
    const c = s[i];
    const prefixed = (c === "N" || c === "n" || c === "E" || c === "e") && s[i + 1] === "'";
    if (c === "'" || prefixed) {
      if (prefixed) i++;
      i++;
      let v = "";
      while (i < n) {
        if (s[i] === "'") { if (s[i + 1] === "'") { v += "'"; i += 2; continue; } i++; break; }
        if (s[i] === "\\" && i + 1 < n) {
          const e = s[i + 1];
          v += e === "n" ? "\n" : e === "t" ? "\t" : e === "r" ? "\r" : e === "0" ? "\0" : e;
          i += 2; continue;
        }
        v += s[i++];
      }
      return v;
    }
    let depth = 0;
    const from = i;
    while (i < n) {
      const ch = s[i];
      if (ch === "'") { skipString(); continue; }
      if (ch === "(") depth++;
      else if (ch === ")") { if (depth === 0) break; depth--; }
      else if (ch === "," && depth === 0) break;
      i++;
    }
    const raw = s.slice(from, i).trim();
    return /^null$/i.test(raw) ? null : raw;
  };
  const tuple = () => {
    ws();
    if (s[i] !== "(") return null;
    i++;
    const vals = [];
    for (;;) {
      vals.push(value());
      ws();
      if (s[i] === ",") { i++; continue; }
      if (s[i] === ")") { i++; break; }
      throw new Error("A VALUES list is cut off or has a missing bracket.");
    }
    return vals;
  };
  const keyword = (w) => {
    ws();
    if (s.slice(i, i + w.length).toUpperCase() === w && !/[A-Za-z0-9_]/.test(s[i + w.length] || "")) { i += w.length; return true; }
    return false;
  };
  const skipStatement = () => {
    while (i < n && s[i] !== ";") { if (s[i] === "'") skipString(); else i++; }
    i++;
  };
  while (i < n) {
    ws();
    if (i >= n) break;
    if (keyword("CREATE")) {
      let guard = 0;
      while (!keyword("TABLE") && i < n && guard++ < 6) { if (ident() === null) { i++; } }
      if (keyword("IF")) { keyword("NOT"); keyword("EXISTS"); }
      const name = qualified();
      ws();
      if (name && s[i] === "(") {
        i++;
        const cols = [];
        let depth = 0;
        let atStart = true;
        while (i < n) {
          ws();
          if (atStart && depth === 0) {
            atStart = false;
            const word = /^[A-Za-z]+/.exec(s.slice(i, i + 20));
            if (!(word && /^(PRIMARY|FOREIGN|UNIQUE|KEY|INDEX|CONSTRAINT|CHECK|FULLTEXT)$/i.test(word[0]))) { const c = ident(); if (c) cols.push(c); }
          }
          const ch = s[i];
          if (ch === "'") { skipString(); continue; }
          if (ch === "(") depth++;
          else if (ch === ")") { if (depth === 0) { i++; break; } depth--; }
          else if (ch === "," && depth === 0) atStart = true;
          i++;
        }
        creates.set(name.toLowerCase(), cols);
      }
      skipStatement();
      continue;
    }
    if (keyword("INSERT")) {
      keyword("IGNORE");
      if (keyword("OR")) ident();
      keyword("INTO");
      const name = qualified();
      if (!name) { skipStatement(); continue; }
      ws();
      let cols = null;
      if (s[i] === "(") {
        i++;
        cols = [];
        for (;;) { const c = ident(); if (c === null) break; cols.push(c); ws(); if (s[i] === ",") { i++; continue; } break; }
        ws();
        if (s[i] === ")") i++;
      }
      if (!keyword("VALUES") && !keyword("VALUE")) { skipStatement(); continue; }
      const rows = [];
      for (;;) {
        const t = tuple();
        if (!t) break;
        rows.push(t);
        ws();
        if (s[i] === ",") { i++; continue; }
        break;
      }
      const key = name.toLowerCase();
      if (!tables.has(key)) tables.set(key, { name, columns: cols, rows: [] });
      const tb = tables.get(key);
      if (!tb.columns && cols) tb.columns = cols;
      tb.rows.push(...rows);
      skipStatement();
      continue;
    }
    skipStatement();
  }
  const list = [...tables.entries()].map(([key, tb]) => {
    const width = Math.max(tb.columns ? tb.columns.length : 0, ...tb.rows.map((r) => r.length));
    const named = tb.columns || creates.get(key) || [];
    const columns = Array.from({ length: width }, (_, k) => named[k] || `column${k + 1}`);
    return { name: tb.name, columns, rows: tb.rows.map((r) => Array.from({ length: width }, (_, k) => (r[k] === undefined ? null : r[k]))) };
  });
  return { tables: list };
}

export function sqlToCsvText(sql, { table = "", delimiter = ",", lineEnding = "lf", nullText = "" } = {}) {
  const { tables } = parseSqlInserts(sql);
  if (!tables.length) throw new Error("No INSERT INTO ... VALUES statements found. Paste a SQL dump or the INSERT lines of one table.");
  const t = (table && tables.find((x) => x.name.toLowerCase() === table.toLowerCase())) || tables[0];
  const csv = tableToCsv(t.columns, t.rows.map((r) => r.map((v) => (v === null ? nullText : v))), { delimiter, lineEnding });
  return { csv, table: t.name, tables: tables.map((x) => ({ name: x.name, rows: x.rows.length })), rows: t.rows.length };
}
