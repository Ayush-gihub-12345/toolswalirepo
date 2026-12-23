// The search behind the tool box. Exact matches come first, as before. When there are only a few, tools with words that are
// close to what was typed follow: "claculator", "kundali", "mergepdf" and "nakshtra" all find something.
// The words of all tools are gathered once, so a search stays quick with thousands of tools.

const FILLER = new Set("a an the of for to in on my me and or with free online tool tools app please best new website".split(" "));
const plain = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const cut = (s) => plain(s).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
/** Spellings of the same sound: "kundlee" and "kundli", "panchaang" and "panchang". */
const sound = (w) => w.replace(/ee|ea|y$/g, "i").replace(/oo|ou/g, "u").replace(/ph/g, "f").replace(/w/g, "v").replace(/z/g, "j").replace(/(.)\1/g, "$1");
const letters = (w) => { let m = 0; for (const c of w) m |= 1 << (c.charCodeAt(0) % 31); return m; };
const missing = (a, b) => { let x = a & ~b, n = 0; while (x) { x &= x - 1; n++; } return n; };
/** How many typing slips are forgiven for a word of this length. */
export const slips = (n) => (n < 4 ? 0 : n < 8 ? 1 : 2);

/** Edits between two words, where two swapped letters count as one. With `prefix`, the rest of `b` is not counted. Stops at `max` + 1. */
export function distance(a, b, max = 2, prefix = false) {
  if (!prefix && Math.abs(a.length - b.length) > max) return max + 1;
  const n = Math.min(b.length, a.length + max);
  let two = [], one = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const row = [i]; let low = i;
    for (let j = 1; j <= n; j++) {
      const same = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(one[j] + 1, row[j - 1] + 1, one[j - 1] + same);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, two[j - 2] + 1);
      row[j] = v; if (v < low) low = v;
    }
    if (low > max) return max + 1;
    two = one; one = row;
  }
  return prefix ? Math.min(...one) : b.length > n ? max + 1 : one[n];
}

const kept = new WeakMap();
function gather(tools) {
  let g = kept.get(tools);
  if (g) return g;
  const words = new Map(), glued = [], all = [];
  tools.forEach((t, i) => {
    const name = cut(t.name), keys = cut(t.keywords), about = cut(`${t.about} ${t.cat}`), put = (w, cost) => { let m = words.get(w); if (!m) { m = new Map(); m.mask = letters(w); m.sound = sound(w); words.set(w, m); } if (!(m.get(i) <= cost)) m.set(i, cost); };
    name.forEach((w, j) => put(w, j ? 0.15 : 0)); keys.forEach((w) => put(w, 0.6)); about.forEach((w) => put(w, 1.4));
    glued.push(name.join("")); all.push(plain(`${t.name} ${t.about} ${t.keywords} ${t.cat}`));
  });
  g = { words, glued, all }; kept.set(tools, g);
  return g;
}

/** Tools for a search: `list` in order, and `close` when nothing matched as typed and the list is only near matches. */
export function findTools(q, tools, max = 8) {
  const s = plain(q).trim().replace(/\s+/g, " ");
  if (!s) return { list: [], close: false };
  const g = gather(tools), words = s.split(" "), byName = (a, b) => a[0] - b[0] || a[1].name.length - b[1].name.length;
  const score = (t) => { const n = plain(t.name); return n.startsWith(s) ? 0 : n.split(/\s+/).some((w) => w.startsWith(s)) ? 1 : n.includes(s) ? 2 : words.every((w) => n.includes(w)) ? 3 : 4; };
  // Every word has to be somewhere in the tool, in any order: "volume cone" finds the cone volume calculator.
  const exact = tools.filter((_, i) => words.every((w) => g.all[i].includes(w))).map((t) => [score(t), t]).sort(byName).map((x) => x[1]).slice(0, max);
  if (exact.length >= Math.min(4, max)) return { list: exact, close: false };

  const typed = cut(s), real = typed.filter((w) => !FILLER.has(w)), use = real.length ? real : typed, total = new Map(), hits = new Map();
  for (const w of use) {
    const k = slips(w.length), best = new Map(), mask = letters(w), said = sound(w);
    for (const [v, where] of g.words) {
      let d = v === w ? 0 : v.startsWith(w) ? 0.3 : w.length > 3 && v.length > 3 && v.includes(w) ? 0.8 : 9;
      if (d === 9 && w.length > 4 && where.sound === said) d = 0.6;
      if (d === 9 && k && v.length >= w.length - k && missing(mask, where.mask) <= k) {
        let x = v.length <= w.length + k ? distance(w, v, k) : 9;
        if (x > k && w.length > 4) x = distance(w, v, k, true) + 0.4;
        if (x <= k + 0.4) d = x + (v[0] === w[0] ? 0.5 : 1.2);
      }
      if (d < 9) for (const [i, cost] of where) { const c = d + cost; if (!(best.get(i) <= c)) best.set(i, c); }
    }
    for (const [i, c] of best) { total.set(i, (total.get(i) || 0) + c); hits.set(i, (hits.get(i) || 0) + 1); }
  }
  const need = use.length > 2 ? use.length - 1 : use.length, joined = typed.join(""), have = new Set(exact), near = [];
  for (const [i, c] of total) if (hits.get(i) >= need && !have.has(tools[i])) near.push([c / use.length + (use.length - hits.get(i)) * 2, tools[i]]);
  // Words typed without the space between them.
  if (joined.length > 5) { const had = new Set(near.map((x) => x[1])); g.glued.forEach((n, i) => { if (n.includes(joined) && !have.has(tools[i]) && !had.has(tools[i])) near.push([n.startsWith(joined) ? 0.1 : 0.5, tools[i]]); }); }
  near.sort(byName);
  const limit = near.length ? near[0][0] + 1.6 : 0;
  return { list: [...exact, ...near.filter((x) => x[0] <= limit).map((x) => x[1])].slice(0, max), close: !exact.length && near.length > 0 };
}
