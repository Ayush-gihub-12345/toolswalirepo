// A sheet as HTML, XML or SQL. The first row holds the column names.
import { cellText } from "./office.js";

const safe = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "");
const widthOf = (rows) => Math.max(0, ...rows.map((r) => r.length));
const names = (rows) => {
  const seen = new Map();
  return Array.from({ length: widthOf(rows) }, (_, c) => {
    const base = cellText(rows[0]?.[c]).trim() || `column${c + 1}`, n = (seen.get(base) || 0) + 1;
    seen.set(base, n);
    return n > 1 ? `${base}_${n}` : base;
  });
};

export function toHtml(rows, title = "Sheet") {
  const n = widthOf(rows);
  const line = (r, tag) => `<tr>${Array.from({ length: n }, (_, c) => `<${tag}>${safe(cellText(r[c]))}</${tag}>`).join("")}</tr>`;
  return `<!DOCTYPE html>\n<html>\n<head>\n<meta charset="utf-8">\n<title>${safe(title)}</title>\n<style>table{border-collapse:collapse;font:14px sans-serif}th,td{border:1px solid #bbb;padding:6px 10px;text-align:left}th{background:#eee}</style>\n</head>\n<body>\n<table>\n<thead>${line(rows[0] || [], "th")}</thead>\n<tbody>\n${rows.slice(1).map((r) => line(r, "td")).join("\n")}\n</tbody>\n</table>\n</body>\n</html>\n`;
}

export function toXml(rows) {
  const tag = (name) => { const t = name.replace(/[^\p{L}\p{N}_.-]+/gu, "_"); return /^[\p{L}_]/u.test(t) && !/^xml/i.test(t) ? t : `_${t}`; };
  const head = names(rows).map(tag);
  const body = rows.slice(1).map((r) => `  <row>\n${head.map((h, c) => `    <${h}>${safe(cellText(r[c]))}</${h}>`).join("\n")}\n  </row>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<rows>\n${body}\n</rows>\n`;
}

export function toSql(rows, table = "data") {
  const quote = (s) => `"${String(s).replace(/"/g, '""')}"`;
  const name = quote(String(table).trim().replace(/[^\p{L}\p{N}_]+/gu, "_") || "data");
  const head = names(rows), body = rows.slice(1);
  const numeric = head.map((_, c) => body.some((r) => typeof r[c] === "number") && body.every((r) => typeof r[c] === "number" || cellText(r[c]) === ""));
  const value = (v) => (cellText(v) === "" ? "NULL" : typeof v === "number" ? String(v) : `'${cellText(v).replace(/'/g, "''")}'`);
  const create = `CREATE TABLE ${name} (${head.map((h, c) => `${quote(h)} ${numeric[c] ? "NUMERIC" : "TEXT"}`).join(", ")});`;
  const list = head.map(quote).join(", ");
  return `${create}\n${body.map((r) => `INSERT INTO ${name} (${list}) VALUES (${head.map((_, c) => value(r[c])).join(", ")});`).join("\n")}\n`;
}

export function toMarkdown(rows) {
  const n = widthOf(rows);
  if (!n) return "";
  const cell = (v) => cellText(v).replace(/\|/g, "\\|").replace(/\s*[\r\n]+\s*/g, " ");
  const line = (r) => `| ${Array.from({ length: n }, (_, c) => cell(r[c])).join(" | ")} |`;
  // Columns of numbers are lined up on the right.
  const align = Array.from({ length: n }, (_, c) => (rows.slice(1).some((r) => typeof r[c] === "number") && rows.slice(1).every((r) => typeof r[c] === "number" || cellText(r[c]) === "") ? "---:" : "---"));
  return `${[line(rows[0]), `| ${align.join(" | ")} |`, ...rows.slice(1).map(line)].join("\n")}\n`;
}
