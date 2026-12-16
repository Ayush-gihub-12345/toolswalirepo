// "1-3, 5, 8-" -> zero-based page indexes [0,1,2,4,7,...]. Throws an Error with a readable message on bad input.
export function parseRanges(text, total) {
  const src = String(text || "").trim();
  if (!src) throw new Error("Enter the pages, for example 1-3, 5, 8-");
  const out = [];
  const seen = new Set();
  const add = (i) => { if (!seen.has(i)) { seen.add(i); out.push(i); } };
  for (const raw of src.split(",")) {
    const part = raw.trim();
    if (!part) continue;
    const m = /^(\d*)\s*(-)?\s*(\d*)$/.exec(part);
    if (!m || (!m[1] && !m[3]) || (!m[2] && m[3])) throw new Error(`"${part}" is not a page or a range`);
    let from = m[1] ? parseInt(m[1], 10) : 1;
    let to = m[2] ? (m[3] ? parseInt(m[3], 10) : total) : from;
    if (from < 1 || to < 1) throw new Error("Pages start at 1");
    if (from > total) throw new Error(`Page ${from} is past the last page (${total})`);
    if (to > total) to = total;
    if (to < from) throw new Error(`"${part}" goes backwards`);
    for (let p = from; p <= to; p++) add(p - 1);
  }
  if (!out.length) throw new Error("No pages selected");
  return out;
}

export const pagesLabel = (n) => `${n} page${n === 1 ? "" : "s"}`;

// The other way round: zero-based page indexes -> "1-3, 5" (sorted, runs joined). An empty list gives "".
export function formatRanges(indexes) {
  const pages = [...new Set(indexes)].filter((i) => Number.isInteger(i) && i >= 0).sort((a, b) => a - b).map((i) => i + 1);
  const parts = [];
  for (let i = 0; i < pages.length;) {
    let j = i;
    while (j + 1 < pages.length && pages[j + 1] === pages[j] + 1) j++;
    parts.push(j > i ? `${pages[i]}-${pages[j]}` : `${pages[i]}`);
    i = j + 1;
  }
  return parts.join(", ");
}

// A page ticked or unticked on the preview: the zero-based indexes after switching page `i`.
export const toggleIndex = (indexes, i) => (indexes.includes(i) ? indexes.filter((x) => x !== i) : [...indexes, i]);
