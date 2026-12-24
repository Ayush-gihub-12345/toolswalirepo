// Change the case of chosen columns and rows of a worksheet, cell by cell, so numbers, dates and formulas stay.
// `at({ r, c })` turns a position into the sheet's cell name (XLSX.utils.encode_cell).
import { clean } from "./table-clean.js";

export const CASES = [
  { id: "upper", label: "UPPER CASE" },
  { id: "lower", label: "lower case" },
  { id: "title", label: "Title Case" },
  { id: "sentence", label: "Sentence case" },
  { id: "name", label: "Proper Name" },
];

/** "row:col" -> new text. from and to are row numbers as Excel shows them; row 1 holds the column names. */
export function caseChanges(sheet, at, { cols, from, to, mode }) {
  const out = new Map();
  for (let r = Math.max(2, from) - 1; r < to; r++) {
    for (const c of [...cols].sort((a, b) => a - b)) {
      const cell = sheet[at({ r, c })];
      if (!cell || cell.t !== "s" || cell.f) continue;
      const next = clean(cell.v, mode);
      if (next !== cell.v) out.set(`${r}:${c}`, next);
    }
  }
  return out;
}

export function withChanges(sheet, at, changes) {
  const copy = { ...sheet };
  for (const [key, v] of changes) {
    const [r, c] = key.split(":").map(Number);
    // The stored display text (w, h, r) would otherwise still show the old words.
    copy[at({ r, c })] = { t: "s", v };
  }
  return copy;
}
