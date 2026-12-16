// Automation helpers for QubitTools: cron expressions (explain and list the next runs) and a text template filler.
// Plain functions, no browser APIs.

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const DAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const SPECS = [
  { name: "minute", min: 0, max: 59 },
  { name: "hour", min: 0, max: 23 },
  { name: "day of month", min: 1, max: 31 },
  { name: "month", min: 1, max: 12, names: MONTHS, offset: 1 },
  { name: "day of week", min: 0, max: 7, names: DAYS, offset: 0 },
];
const ALIASES = { "@yearly": "0 0 1 1 *", "@annually": "0 0 1 1 *", "@monthly": "0 0 1 * *", "@weekly": "0 0 * * 0", "@daily": "0 0 * * *", "@midnight": "0 0 * * *", "@hourly": "0 * * * *" };

function value(token, spec) {
  const t = token.toUpperCase();
  if (spec.names) { const i = spec.names.indexOf(t.slice(0, 3)); if (i >= 0 && t.length === 3) return i + spec.offset; }
  if (!/^\d+$/.test(t)) return NaN;
  return Number(t);
}

function parseField(text, spec) {
  const set = new Set();
  for (const part of text.split(",")) {
    if (!part) return { error: `The ${spec.name} field has an empty item.` };
    const [range, stepText, extra] = part.split("/");
    if (extra !== undefined) return { error: `"${part}" has too many slashes in the ${spec.name} field.` };
    let step = 1;
    if (stepText !== undefined) { step = /^\d+$/.test(stepText) ? Number(stepText) : NaN; if (!(step > 0)) return { error: `"${part}": the step after / must be a whole number above 0.` }; }
    let from, to;
    if (range === "*" || range === "?") { from = spec.min; to = spec.name === "day of week" ? 6 : spec.max; }
    else if (range.includes("-")) {
      const [a, b] = range.split("-");
      from = value(a, spec); to = value(b, spec);
    } else { from = value(range, spec); to = stepText !== undefined ? (spec.name === "day of week" ? 6 : spec.max) : from; }
    if (!Number.isFinite(from) || !Number.isFinite(to)) return { error: `"${part}" is not a valid ${spec.name}.` };
    if (from < spec.min || to > spec.max) return { error: `The ${spec.name} must be from ${spec.min} to ${spec.max}${spec.names ? " (or a name like " + spec.names[0] + ")" : ""}. "${part}" is outside that.` };
    if (from > to) return { error: `"${part}" counts backwards in the ${spec.name} field.` };
    for (let v = from; v <= to; v += step) set.add(spec.name === "day of week" && v === 7 ? 0 : v);
  }
  return { set, star: /^[*?]/.test(text) };
}

// "*/15 9-17 * * 1-5" -> { fields: [...], text }. Also accepts @daily, @hourly and friends.
export function parseCron(input) {
  let text = String(input ?? "").trim().replace(/\s+/g, " ");
  if (!text) return { error: "" };
  if (ALIASES[text.toLowerCase()]) text = ALIASES[text.toLowerCase()];
  const parts = text.split(" ");
  if (parts.length !== 5) return { error: parts.length === 6 || parts.length === 7 ? "This tool reads the common 5-field form: minute, hour, day of month, month, day of week. Remove the seconds (and year) field." : `A cron expression has 5 fields separated by spaces (minute hour day-of-month month day-of-week). This has ${parts.length}.` };
  const fields = [];
  for (let i = 0; i < 5; i++) {
    const f = parseField(parts[i], SPECS[i]);
    if (f.error) return { error: f.error };
    fields.push({ ...f, text: parts[i] });
  }
  return { fields, text };
}

function dayMatches(cron, dom, dow) {
  const [, , d, , w] = cron.fields;
  const a = d.set.has(dom), b = w.set.has(dow);
  if (d.star && w.star) return true;
  if (d.star) return b;
  if (w.star) return a;
  return a || b; // when both are set, either one is enough (the usual cron rule)
}

// The next `count` times after `from`. utc picks UTC instead of the device's time zone.
export function nextRuns(cron, from, count = 5, utc = false) {
  const [min, hour, , month] = cron.fields;
  const mins = [...min.set].sort((x, y) => x - y), hours = [...hour.set].sort((x, y) => x - y);
  const base = utc ? new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate())) : new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const out = [];
  for (let i = 0; i < 366 * 9 && out.length < count; i++) {
    const day = utc ? new Date(base.getTime() + i * 86400000) : new Date(base.getFullYear(), base.getMonth(), base.getDate() + i);
    const [y, m, dom, dow] = utc ? [day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate(), day.getUTCDay()] : [day.getFullYear(), day.getMonth(), day.getDate(), day.getDay()];
    if (!month.set.has(m + 1) || !dayMatches(cron, dom, dow)) continue;
    for (const h of hours) for (const mi of mins) {
      const at = utc ? new Date(Date.UTC(y, m, dom, h, mi)) : new Date(y, m, dom, h, mi);
      if (at > from && out.length < count) out.push(at);
    }
  }
  return out;
}

const two = (n) => String(n).padStart(2, "0");
const sorted = (set) => [...set].sort((a, b) => a - b);

// 1,2,3,4 -> "1 through 4"; 1,3,5 -> "1, 3 and 5"
function words(list, label) {
  const out = [];
  for (let i = 0; i < list.length;) {
    let j = i;
    while (j + 1 < list.length && list[j + 1] === list[j] + 1) j++;
    if (j - i >= 2) out.push(`${label(list[i])} through ${label(list[j])}`);
    else for (let k = i; k <= j; k++) out.push(label(list[k]));
    i = j + 1;
  }
  return out.length > 1 ? `${out.slice(0, -1).join(", ")} and ${out[out.length - 1]}` : out[0];
}

export function describeCron(cron) {
  const [min, hour, dom, month, dow] = cron.fields;
  const everyN = (f) => { const m = /^(\*|\d+-\d+)\/(\d+)$/.exec(f.text); return m ? Number(m[2]) : 0; };
  const all = (f) => f.text === "*" || f.text === "?"; // exactly "every value"; */2 is not this
  let time;
  const mv = sorted(min.set), hv = sorted(hour.set);
  if (all(min) && all(hour)) time = "Every minute";
  else if (everyN(min) && all(hour)) time = `Every ${everyN(min)} minutes`;
  else if (everyN(min)) time = `Every ${everyN(min)} minutes, during hours ${words(hv, two)}`;
  else if (all(hour) && mv.length === 1) time = mv[0] === 0 ? "Every hour, on the hour" : `At minute ${mv[0]} past every hour`;
  else if (!all(hour) && mv.length * hv.length <= 6 && !everyN(hour)) time = `At ${words(hv.flatMap((h) => mv.map((m) => h * 60 + m)), (t) => `${two(Math.floor(t / 60))}:${two(t % 60)}`)}`;
  else if (everyN(hour)) time = `At minute ${words(mv, String)} past every ${everyN(hour)} hours`;
  else time = `At minute ${all(min) ? "every" : words(mv, String)} past ${all(hour) ? "every hour" : "hour " + words(hv, String)}`;
  const parts = [time];
  const domText = all(dom) ? "" : `day-of-month ${words(sorted(dom.set), String)}`;
  const dowText = all(dow) ? "" : words(sorted(dow.set), (d) => DAY_NAMES[d]);
  if (domText && dowText) parts.push(`on ${domText} or on ${dowText}`);
  else if (domText) parts.push(`on ${domText}`);
  else if (dowText) parts.push(`on ${dowText}`);
  if (!all(month)) parts.push(`in ${words(sorted(month.set), (m) => MONTH_NAMES[m - 1])}`);
  else if (!domText && !dowText && /^At /.test(time)) parts.push("every day");
  return parts.join(", ");
}

// ---- text template filler ----
// Reads pasted CSV or tab-separated data (first row = column names). Quotes can hold commas and line breaks.
export function parseTable(text) {
  const raw = String(text ?? "").replace(/^﻿/, "");
  if (!raw.trim()) return { headers: [], rows: [] };
  const first = raw.split(/\r?\n/)[0];
  const count = (ch) => first.split(ch).length - 1;
  const delim = count("\t") > 0 ? "\t" : count(";") > count(",") ? ";" : ",";
  const rows = [];
  let row = [], cell = "", quoted = false;
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (quoted) {
      if (ch === '"') { if (raw[i + 1] === '"') { cell += '"'; i++; } else quoted = false; } else cell += ch;
    } else if (ch === '"' && cell === "") quoted = true;
    else if (ch === delim) { row.push(cell); cell = ""; }
    else if (ch === "\n" || ch === "\r") { if (ch === "\r" && raw[i + 1] === "\n") i++; row.push(cell); rows.push(row); row = []; cell = ""; }
    else cell += ch;
  }
  if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
  const nonEmpty = rows.filter((r) => r.some((c) => c.trim() !== ""));
  const headers = (nonEmpty[0] || []).map((h) => h.trim());
  return { headers, rows: nonEmpty.slice(1) };
}

export const templateFields = (template) => [...new Set([...String(template ?? "").matchAll(/\{\{\s*([^{}]+?)\s*\}\}/g)].map((m) => m[1]))];

// Every {{column}} in the template is replaced by that row's value. Names ignore case and spaces at the edges.
export function fillTemplates(template, table) {
  const index = new Map(table.headers.map((h, i) => [h.toLowerCase(), i]));
  const tpl = String(template ?? "");
  return table.rows.map((row) => {
    const missing = new Set();
    const text = tpl.replace(/\{\{\s*([^{}]+?)\s*\}\}/g, (all, name) => {
      const i = index.get(name.toLowerCase());
      if (i === undefined) { missing.add(name); return all; }
      return (row[i] ?? "").trim();
    });
    return { text, missing: [...missing] };
  });
}
