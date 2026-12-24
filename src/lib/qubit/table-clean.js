// Rules that tidy the values of a table: case, spaces, names, emails, phones, dates, numbers. Pure, so they are tested.
// A cell can be text, a number or a Date (from an Excel file). A rule that changes nothing gives the same value back.
import { cellText } from "./office.js";

const squeeze = (s) => s.replace(/[\s\u00a0\u200b]+/g, " ").trim();
const up = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const SMALL = new Set(["de", "da", "del", "der", "den", "van", "von", "bin", "ibn"]);

/** "ravi KUMAR  o'neil" -> "Ravi Kumar O'Neil"; also McDonald, Anne-Marie, A.K. Rao, van der Berg, John Smith III. */
export function properName(text) {
  return squeeze(text).split(" ").map((w, i) => {
    if (/^(ii|iii|iv|vi|vii|viii)[.,]?$/i.test(w) && i) return w.toUpperCase();
    const low = w.toLowerCase();
    if (i && SMALL.has(low)) return low;
    return low.replace(/(^|[-.("])(\p{L})/gu, (_, a, b) => a + b.toUpperCase())
      .replace(/(^|-)(\p{L}['’])(\p{L})(?=\p{L})/gu, (_, a, b, c) => a + b.toUpperCase() + c.toUpperCase())
      .replace(/(^|-)Mc(\p{L})(?=\p{L}{2})/gu, (_, a, b) => `${a}Mc${b.toUpperCase()}`);
  }).join(" ");
}
const title = (s) => s.toLowerCase().replace(/(^|[\s\-_(["/])(\p{L})/gu, (_, a, b) => a + b.toUpperCase());
const sentence = (s) => s.toLowerCase().replace(/(^\s*|[.!?]\s+)(\p{L})/gu, (_, a, b) => a + b.toUpperCase());

export function phone(text, code = "") {
  const s = text.trim(), digits = s.replace(/\D/g, "");
  if (digits.length < 6 || digits.length > 15 || /\p{L}{2}/u.test(s)) return text;
  if (s.startsWith("+")) return `+${digits}`;
  if (digits.startsWith("00") && digits.length > 9) return `+${digits.slice(2)}`;
  const cc = String(code).replace(/\D/g, "");
  if (!cc) return digits;
  const local = digits.replace(/^0+/, "");
  return digits.startsWith(cc) && digits.length > 10 ? `+${digits}` : `+${cc}${local}`;
}

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const month = (w) => MONTHS.indexOf(w.slice(0, 3).toLowerCase()) + 1;
const year = (y) => (y.length === 2 ? (Number(y) < 50 ? 2000 : 1900) + Number(y) : Number(y));
/** [y, m, d] of a written date, or null. `order` says how 03/04/2024 is read: "dmy" or "mdy". */
export function readDate(v, order = "dmy") {
  if (v instanceof Date) return Number.isNaN(v.getTime()) ? null : [v.getFullYear(), v.getMonth() + 1, v.getDate()];
  const s = squeeze(String(v ?? "")).replace(/(\d)(st|nd|rd|th)\b/gi, "$1").replace(/^(mon|tue|wed|thu|fri|sat|sun)[a-z]*,? /i, "");
  let m, out = null;
  if ((m = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:[T ]\d.*)?$/.exec(s))) out = [+m[1], +m[2], +m[3]];
  else if ((m = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4}|\d{2})(?: \d{1,2}:.*)?$/.exec(s))) out = order === "mdy" ? [year(m[3]), +m[1], +m[2]] : [year(m[3]), +m[2], +m[1]];
  else if ((m = /^(\d{1,2})[ -]([a-z]{3,9})\.?,?[ -](\d{4}|\d{2})$/i.exec(s))) out = [year(m[3]), month(m[2]), +m[1]];
  else if ((m = /^([a-z]{3,9})\.? (\d{1,2}),? (\d{4})$/i.exec(s))) out = [+m[3], month(m[1]), +m[2]];
  if (!out) return null;
  const d = new Date(Date.UTC(out[0], out[1] - 1, out[2]));
  return d.getUTCMonth() === out[1] - 1 && d.getUTCDate() === out[2] ? out : null;
}
/** Day first or month first? A 13 or higher in one place settles it for the whole column; otherwise day first. */
export function dateOrder(values) {
  for (const v of values) {
    const m = /^\s*(\d{1,2})[-/.](\d{1,2})[-/.]\d{2,4}/.exec(typeof v === "string" ? v : "");
    if (m && +m[1] > 12) return "dmy";
    if (m && +m[2] > 12) return "mdy";
  }
  return "dmy";
}
export const DATE_FORMATS = [["ymd", "2024-03-12"], ["dmy", "12/03/2024"], ["mdy", "03/12/2024"], ["text", "12 Mar 2024"]];
const two = (n) => String(n).padStart(2, "0");
export function writeDate([y, m, d], format = "ymd") {
  return format === "dmy" ? `${two(d)}/${two(m)}/${y}` : format === "mdy" ? `${two(m)}/${two(d)}/${y}` : format === "text" ? `${d} ${up(MONTHS[m - 1])} ${y}` : `${y}-${two(m)}-${two(d)}`;
}

/** "₹ 1,20,000.50" -> "120000.50". Codes such as 007 are left alone, and so is 1.234,56, which is not clear. */
export function plainNumber(text) {
  const s = squeeze(text).replace(/^(rs\.?|inr|usd|eur|gbp)\s*|\s*(rs\.?|inr|usd|eur|gbp)$/gi, "").replace(/[\p{Sc}\s]/gu, "");
  const m = /^(\()?([-+]?)(\d{1,3}(?:,\d{2,3})+|\d+)(\.\d+)?(\))?$/.exec(s);
  if (!m || !!m[1] !== !!m[5]) return text;
  return `${m[1] || m[2] === "-" ? "-" : ""}${m[3].replace(/,/g, "")}${m[4] || ""}`;
}
const YES = /^(y|yes|true|t|1|haan|ha)$/i, NO = /^(n|no|false|f|0|nahi)$/i;

/** Everything a cell can be given. `needs` names the extra box the screen shows for it. */
export const RULES = [
  { id: "name", group: "Case", label: "Proper name", eg: "ravi KUMAR → Ravi Kumar" },
  { id: "title", group: "Case", label: "Title Case", eg: "new delhi → New Delhi" },
  { id: "sentence", group: "Case", label: "Sentence case", eg: "PAID IN CASH → Paid in cash" },
  { id: "upper", group: "Case", label: "UPPER CASE", eg: "ab12 → AB12" },
  { id: "lower", group: "Case", label: "lower case", eg: "SALES → sales" },
  { id: "spaces", group: "Spaces and characters", label: "Fix extra spaces", eg: "  a   b  → a b" },
  { id: "symbols", group: "Spaces and characters", label: "Remove symbols", eg: "#Ravi* → Ravi" },
  { id: "digits", group: "Spaces and characters", label: "Keep digits only", eg: "PIN 411-001 → 411001" },
  { id: "letters", group: "Spaces and characters", label: "Remove digits", eg: "Ravi99 → Ravi" },
  { id: "accents", group: "Spaces and characters", label: "Remove accents", eg: "José → Jose" },
  { id: "email", group: "Standard forms", label: "Email", eg: "Asha@Mail.COM → asha@mail.com" },
  { id: "phone", group: "Standard forms", label: "Phone", needs: "code", eg: "98765-43210 → +919876543210" },
  { id: "date", group: "Standard forms", label: "Date", needs: "date", eg: "12/3/24 → 2024-03-12" },
  { id: "number", group: "Standard forms", label: "Plain number", eg: "₹1,20,000 → 120000" },
  { id: "yesno", group: "Standard forms", label: "Yes or No", eg: "y, TRUE, 1 → Yes" },
  { id: "flip", group: "Standard forms", label: "Surname last", eg: "Verma, Asha → Asha Verma" },
  { id: "replace", group: "Find and fill", label: "Find and replace", needs: "replace" },
  { id: "fill", group: "Find and fill", label: "Fill empty cells", needs: "text" },
  { id: "before", group: "Find and fill", label: "Add before", needs: "text" },
  { id: "after", group: "Find and fill", label: "Add after", needs: "text" },
  { id: "clear", group: "Find and fill", label: "Empty the cells" },
];

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** The value after one rule. o: { code, format, order, find, to, text } */
export function clean(v, rule, o = {}) {
  const s = cellText(v);
  if (rule === "fill") return s.trim() ? v : o.text || "";
  if (rule === "clear") return "";
  if (!s.trim()) return v;
  if (rule === "date") { const d = readDate(v, o.order); return d ? writeDate(d, o.format) : v; }
  if (typeof v !== "string" && ["name", "title", "sentence", "upper", "lower", "spaces", "symbols", "letters", "accents", "email", "number", "flip"].includes(rule)) return v;
  let out = s;
  switch (rule) {
    case "name": out = properName(s); break;
    case "title": out = title(s); break;
    case "sentence": out = sentence(s); break;
    case "upper": out = s.toUpperCase(); break;
    case "lower": out = s.toLowerCase(); break;
    case "spaces": out = squeeze(s); break;
    case "symbols": out = squeeze(s.replace(/[^\p{L}\p{M}\p{N}\s.,'’@&/+-]/gu, "")); break;
    case "digits": out = s.replace(/\D/g, ""); break;
    case "letters": out = squeeze(s.replace(/\d/g, "")); break;
    case "accents": out = s.normalize("NFD").replace(/([a-z])[\u0300-\u036f]+/gi, "$1").normalize("NFC"); break;
    case "email": { const e = s.replace(/\s/g, "").replace(/^mailto:/i, "").toLowerCase(); out = /^[^@]+@[^@]+$/.test(e) ? e : s; break; }
    case "phone": out = phone(s, o.code); break;
    case "number": out = plainNumber(s); break;
    case "yesno": out = YES.test(s.trim()) ? "Yes" : NO.test(s.trim()) ? "No" : s; break;
    case "flip": { const m = /^([^,]+),\s*([^,]+)$/.exec(squeeze(s)); out = m ? `${m[2]} ${m[1]}` : s; break; }
    case "replace": out = o.find ? s.replace(new RegExp(escape(o.find), o.exact ? "g" : "gi"), () => o.to || "") : s; break;
    case "before": out = `${o.text || ""}${s}`; break;
    case "after": out = `${s}${o.text || ""}`; break;
    default:
  }
  return out === s ? v : out;
}

/** What a column holds, from its name and its values: the rule that puts it in its standard form. */
export const KINDS = [["name", "Name"], ["email", "Email"], ["phone", "Phone"], ["date", "Date"], ["number", "Number"], ["yesno", "Yes or No"], ["title", "Place or title"], ["upper", "Code in capitals"], ["spaces", "Text, fix spaces only"], ["", "Leave as it is"]];
export function guessKind(header, values) {
  const h = cellText(header).toLowerCase().replace(/[_-]+/g, " "), seen = values.filter((v) => cellText(v).trim()).slice(0, 200);
  if (!seen.length) return "";
  const share = (test) => seen.filter((v) => test(cellText(v).trim(), v)).length / seen.length;
  if (/e ?mail/.test(h) || share((s) => /^\S+@\S+\.\S+$/.test(s)) > 0.6) return "email";
  if (/\b(phone|mobile|whatsapp|contact (no|number)|tel|cell)\b/.test(h)) return "phone";
  if (share((s, v) => !!readDate(v)) > 0.6) return "date";
  if (/\b(pin|pincode|zip|postal|post ?code|id|sku|gst|gstin|pan|ifsc|code|reg|vin)\b/.test(h)) return share((s) => /\p{L}/u.test(s) && /\d/.test(s)) > 0.5 ? "upper" : "spaces";
  if (/\b(user ?name|login|file ?name|url|link|website|password)\b/.test(h)) return "";
  if (/\b(name|customer|student|employee|father|mother|guardian|contact|surname|client|patient)\b/.test(h) && !/\b(company|business|product|item|shop)\b/.test(h) && share((s) => /^[\p{L}\p{M}\s.,'’-]+$/u.test(s)) > 0.6) return "name";
  if (/\b(city|town|state|country|district|village|place)\b/.test(h)) return "title";
  if (share((s) => plainNumber(s) !== s || /^-?\d+(\.\d+)?$/.test(s)) > 0.8 && !/^0\d/.test(cellText(seen[0]))) return "number";
  if (share((s) => YES.test(s) || NO.test(s)) > 0.9) return "yesno";
  return "spaces";
}

/** Rows with `fn(value, row, col)` run over the cells `hit(row, col)` picks, and the "row:col" of each cell that changed. */
export function changeCells(rows, hit, fn) {
  const changed = new Set();
  const next = rows.map((row, r) => {
    let copy = null;
    row.forEach((v, c) => { if (!hit(r, c)) return; const n = fn(v, r, c); if (n !== v) { (copy ||= row.slice())[c] = n; changed.add(`${r}:${c}`); } });
    return copy || row;
  });
  return { rows: next, changed };
}
/** Every column in the form its kind asks for. kinds: one rule id (or "") per column. */
export function standardRows(rows, kinds, o = {}) {
  const orders = kinds.map((k, c) => (k === "date" ? o.order || dateOrder(rows.map((r) => r[c])) : ""));
  return changeCells(rows, (r, c) => !!kinds[c], (v, r, c) => { const n = clean(v, "spaces"); return clean(n, kinds[c], { ...o, order: orders[c] }); });
}
