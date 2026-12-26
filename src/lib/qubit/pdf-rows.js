// From the loose words of a PDF page to lines, paragraphs and tables. Pure, so it is tested without a PDF.
// A word is { str, x, y, w, size, bold }, with y growing downwards.

const median = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[s.length >> 1] : 0; };

/** pdf.js text items -> words. */
export function wordsOf(items, height, fontOf = () => "") {
  return items.filter((i) => i.str.trim()).map((i) => {
    const size = Math.hypot(i.transform[2], i.transform[3]) || i.height || 10;
    return { str: i.str, x: i.transform[4], y: height - i.transform[5], w: i.width, size, bold: /bold|black|heavy|semibold|demi/i.test(fontOf(i.fontName)) };
  });
}

/** Words -> lines from top to bottom. A line has cells: words with a wide gap between them are in different cells. */
export function linesOf(words) {
  const lines = [];
  for (const w of [...words].sort((a, b) => a.y - b.y || a.x - b.x)) {
    const l = lines.findLast?.((x) => Math.abs(x.y - w.y) < Math.min(x.size, w.size) * 0.45) || null;
    if (l) { l.words.push(w); l.size = Math.max(l.size, w.size); } else lines.push({ y: w.y, size: w.size, words: [w] });
  }
  return lines.sort((a, b) => a.y - b.y).map((l) => {
    const cells = [];
    for (const w of l.words.sort((a, b) => a.x - b.x)) {
      const last = cells.at(-1), gap = last ? w.x - last.end : Infinity;
      if (last && gap < l.size * 1.1) {
        last.text += (gap > l.size * 0.16 && !/\s$/.test(last.text) && !/^\s/.test(w.str) ? " " : "") + w.str;
        last.end = Math.max(last.end, w.x + w.w);
      } else cells.push({ x: w.x, end: w.x + w.w, text: w.str });
    }
    cells.forEach((c) => { c.text = c.text.replace(/\s+/g, " ").trim(); });
    return { y: l.y, size: l.size, bold: l.words.every((w) => w.bold), x: cells[0].x, end: cells.at(-1).end, cells, text: cells.map((c) => c.text).join(" ") };
  });
}

/** The columns of some lines: stretches of the page where cells lie under each other. */
export function columnsOf(lines) {
  const cols = [];
  for (const c of lines.filter((l) => l.cells.length > 1).flatMap((l) => l.cells).sort((a, b) => a.x - b.x)) {
    const hit = cols.find((k) => c.x < k.end - 1 && c.end > k.x + 1);
    if (hit) { hit.x = Math.min(hit.x, c.x); hit.end = Math.max(hit.end, c.end); } else cols.push({ x: c.x, end: c.end });
  }
  return cols.sort((a, b) => a.x - b.x);
}

/** Lines -> rows of texts, one text per column. */
export function tableOf(lines) {
  const cols = columnsOf(lines);
  if (cols.length < 2) return lines.map((l) => [l.text]);
  return lines.map((l) => {
    const row = cols.map(() => "");
    for (const c of l.cells) {
      const mid = (c.x + c.end) / 2;
      let at = cols.findIndex((k) => c.x < k.end && c.end > k.x);
      if (at < 0) at = cols.reduce((b, k, i) => (Math.abs((k.x + k.end) / 2 - mid) < Math.abs((cols[b].x + cols[b].end) / 2 - mid) ? i : b), 0);
      row[at] = row[at] ? `${row[at]} ${c.text}` : c.text;
    }
    return row;
  });
}

/** "1,234.50", "(12)", "$3" and "45%" become numbers; dates, codes with a leading zero and long card numbers stay text. */
export function asValue(text) {
  const t = String(text).trim(), neg = /^\(.*\)$/.test(t) || /^[-\u2212]/.test(t) || /\d-$/.test(t);
  const bare = t.replace(/^\(|\)$/g, "").replace(/^[-\u2212+]|-$/g, "").replace(/^(?:[$\u20ac\u00a3\u20b9\u00a5]|Rs\.?|INR|USD)\s*/i, "");
  if (!/^(\d{1,3}(,\d{2,3})+|\d+)(\.\d+)?%?$/.test(bare) || /^0\d/.test(bare) || bare.replace(/\D/g, "").length > 15) return t;
  const n = Number(bare.replace(/[,%]/g, "")) / (bare.endsWith("%") ? 100 : 1);
  return neg ? -n : n;
}

const BULLET = /^[\u2022\u25cf\u25aa\u25e6\u2023\u00b7\u2013*-]\s*(?=\S)/;
/** Lines of all pages -> blocks for a Word file: headings, paragraphs, lists and tables. */
export function blocksOf(pages) {
  const all = pages.flat(), body = median(all.flatMap((l) => Array(Math.max(1, Math.round(l.text.length / 20))).fill(l.size))) || 11;
  const blocks = [];
  pages.forEach((lines, p) => {
    if (p) blocks.push({ type: "break" });
    // Two long columns of text are a page layout, not a table: read the left one first.
    const wide = lines.filter((l) => l.cells.length === 2), twoCol = wide.length > 5 && wide.length > lines.length * 0.5 && median(wide.flatMap((l) => l.cells.map((c) => c.text.length))) > 28;
    let rows = lines;
    if (twoCol) {
      const split = median(wide.map((l) => l.cells[1].x)), one = (l, c) => ({ ...l, cells: [c], x: c.x, end: c.end, text: c.text });
      const cut = lines.flatMap((l) => l.cells.map((c) => one(l, c)));
      rows = [...cut.filter((l) => l.x < split - 4), ...cut.filter((l) => l.x >= split - 4)];
    }
    const right = Math.max(...rows.map((l) => l.end), 0);
    let para = null, prev = null;
    for (let i = 0; i < rows.length; i++) {
      const l = rows[i];
      let n = 0;
      if (!twoCol) while (i + n < rows.length && rows[i + n].cells.length > 1) n++;
      if (n > 1) { blocks.push({ type: "table", rows: tableOf(rows.slice(i, i + n)) }); i += n - 1; para = prev = null; continue; }
      const runs = (t) => [{ text: t, ...(l.bold ? { bold: true } : {}) }];
      const big = l.size / body, next = rows[i + 1];
      if (big > 1.15 || (l.bold && l.text.length < 80 && !(next?.bold && next.size === l.size) && !/[.,;:]$/.test(l.text))) {
        const level = big > 1.6 ? 1 : big > 1.25 ? 2 : 3, last = blocks.at(-1);
        // A heading that runs over two lines is one heading.
        if (prev?.head && last?.type === "h" && last.level === level && l.y - prev.y < l.size * 1.6 && l.y > prev.y) last.runs[0].text += ` ${l.text}`;
        else blocks.push({ type: "h", level, runs: [{ text: l.text }] });
        para = null; prev = { ...l, head: true }; continue;
      }
      if (BULLET.test(l.text)) { para = { type: "li", ordered: false, runs: runs(l.text.replace(BULLET, "")) }; blocks.push(para); prev = l; continue; }
      const near = prev && !prev.head && l.y > prev.y && l.y - prev.y < Math.max(l.size, prev.size) * 1.75;
      if (para && near && prev.end > right - (right - prev.x) * 0.22 && Math.abs(l.size - prev.size) < 0.6) {
        const r = para.runs.at(-1), join = /[a-z]-$/.test(r.text) && /^[a-z]/.test(l.text);
        const text = join ? l.text : ` ${l.text}`;
        if (join) r.text = r.text.slice(0, -1);
        if (Boolean(r.bold) === l.bold) r.text += text; else para.runs.push(...runs(text));
      } else { para = { type: "p", runs: runs(l.text) }; blocks.push(para); }
      prev = l;
    }
  });
  return blocks;
}
