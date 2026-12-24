// Table steps like Excel's Power Query and pivot tables. A table is rows, the first one holding the column names.
import { cellText } from "./office.js";

const key = (v) => cellText(v).trim().toLowerCase();
const widthOf = (rows) => Math.max(0, ...rows.map((r) => r.length));
const pad = (r, n) => Array.from({ length: n }, (_, i) => r[i] ?? "");
const order = (a, b) => cellText(a).localeCompare(cellText(b), undefined, { numeric: true, sensitivity: "base" });
export const OPS = [["sum", "Sum"], ["count", "Count"], ["average", "Average"], ["min", "Min"], ["max", "Max"]];
const label = (op) => OPS.find((o) => o[0] === op)[1];

/** Stack tables, matching columns by name. */
export function append(tables) {
  const head = [], at = new Map(), body = [];
  for (const t of tables) {
    const cols = pad(t[0] || [], widthOf(t)).map((h, i) => {
      const k = key(h) || `column ${i + 1}`;
      if (!at.has(k)) { at.set(k, head.length); head.push(cellText(h) || `Column ${i + 1}`); }
      return at.get(k);
    });
    for (const r of t.slice(1)) { const out = []; cols.forEach((to, i) => { out[to] = r[i] ?? ""; }); body.push(out); }
  }
  return [head, ...body.map((r) => pad(r, head.length))];
}

/** Add the columns of `right` to the rows of `left` that share a value. The first match on the right is used. */
export function mergeTables(left, right, leftCol, rightCol, onlyMatching) {
  const lw = widthOf(left), rest = Array.from({ length: widthOf(right) }, (_, i) => i).filter((i) => i !== rightCol);
  const found = new Map();
  for (const r of right.slice(1)) { const k = key(r[rightCol]); if (k && !found.has(k)) found.set(k, r); }
  const out = [[...pad(left[0] || [], lw), ...rest.map((i) => right[0]?.[i] ?? "")]];
  for (const r of left.slice(1)) {
    const m = found.get(key(r[leftCol]));
    if (m || !onlyMatching) out.push([...pad(r, lw), ...rest.map((i) => m?.[i] ?? "")]);
  }
  return out;
}

/** Turn the other columns into Attribute and Value rows, keeping `keep`. Empty values are left out. */
export function unpivot(rows, keep) {
  const head = pad(rows[0] || [], widthOf(rows)), turn = head.map((_, i) => i).filter((i) => !keep.includes(i));
  const out = [[...keep.map((i) => head[i]), "Attribute", "Value"]];
  for (const r of rows.slice(1)) for (const i of turn) if (cellText(r[i]) !== "") out.push([...keep.map((k) => r[k] ?? ""), head[i], r[i]]);
  return out;
}

function total(values, op) {
  const filled = values.filter((v) => cellText(v) !== "");
  if (op === "count") return filled.length;
  const nums = filled.filter((v) => typeof v === "number");
  if (!nums.length) return "";
  if (op === "min") return Math.min(...nums);
  if (op === "max") return Math.max(...nums);
  const sum = Math.round(nums.reduce((a, b) => a + b, 0) * 1e6) / 1e6;
  return op === "sum" ? sum : Math.round((sum / nums.length) * 1e6) / 1e6;
}
/** Rows under each different value of a column, A to Z: [[shown value, rows]]. */
function groups(rows, col) {
  const map = new Map();
  for (const r of rows) { const k = key(r[col]); if (!map.has(k)) map.set(k, [r[col] ?? "", []]); map.get(k)[1].push(r); }
  return [...map.values()].sort((a, b) => order(a[0], b[0]));
}

export function groupBy(rows, by, value, op) {
  return [[rows[0][by], `${label(op)} of ${cellText(rows[0][value])}`], ...groups(rows.slice(1), by).map(([name, mine]) => [name, total(mine.map((r) => r[value]), op)])];
}

/** Rows down the side, the values of `across` along the top (-1 for none), with totals. */
export function pivot(rows, down, across, value, op) {
  const body = rows.slice(1), take = (list) => total(list.map((r) => r[value]), op);
  if (across < 0) return [...groupBy(rows, down, value, op), ["Total", take(body)]];
  const cols = groups(body, across);
  const line = (name, mine) => [name, ...cols.map(([, all]) => { const both = all.filter((r) => mine.includes(r)); return both.length ? take(both) : ""; }), take(mine)];
  return [[rows[0][down], ...cols.map(([n]) => n), "Total"], ...groups(body, down).map(([n, mine]) => line(n, mine)), line("Total", body)];
}

export const TESTS = [["contains", "contains"], ["is", "is exactly"], ["not", "does not contain"], ["more", "is more than"], ["less", "is less than"], ["filled", "is filled in"], ["empty", "is empty"]];
export function filterRows(rows, col, how, text) {
  const t = String(text).trim().toLowerCase(), n = Number(t);
  const test = {
    contains: (v) => key(v).includes(t), is: (v) => key(v) === t, not: (v) => !key(v).includes(t),
    more: (v) => typeof v === "number" && v > n, less: (v) => typeof v === "number" && v < n,
    filled: (v) => key(v) !== "", empty: (v) => key(v) === "",
  }[how];
  return [rows[0], ...rows.slice(1).filter((r) => test(r[col]))];
}

export function removeDuplicates(rows) {
  const seen = new Set();
  return [rows[0], ...rows.slice(1).filter((r) => { const k = r.map(key).join("\u0001"); return !seen.has(k) && seen.add(k); })];
}
