// The sums behind the planners and printables in components_qubittools/tools/niche_tools. All pure; anything random takes a
// seed, so the same seed gives the same sheet.
const DAY = 86400000;
export const lines = (text) => String(text || "").split("\n").map((s) => s.trim()).filter(Boolean);
export function seeded(seed) {
  let a = (seed + 1) * 0x9e3779b1 >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function shuffle(list, rand) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
// Days are counted as whole numbers from UTC dates, so summer time never adds or drops one.
export const dayNo = (iso) => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(iso || ""); return m ? Date.UTC(+m[1], m[2] - 1, +m[3]) / DAY : NaN; };
export const isoOf = (n) => new Date(n * DAY).toISOString().slice(0, 10);
export const niceDay = (n, weekday = true) => new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", day: "numeric", month: "short", year: "numeric", ...(weekday && { weekday: "short" }) }).format(new Date(n * DAY));
export const weekdayOf = (n) => new Date(n * DAY).getUTCDay();

/** The 90/180 rule: on any day, no more than 90 days inside during the 180 days that end on it. Arrival and departure days both count. */
export function schengen(stays, onIso) {
  const inside = new Set(), on = dayNo(onIso);
  for (const s of stays) {
    const a = dayNo(s.from), b = dayNo(s.to);
    if (Number.isNaN(a) && Number.isNaN(b)) continue;
    if (Number.isNaN(a) || Number.isNaN(b)) throw new Error("Every stay needs both an entry and an exit date.");
    if (b < a) throw new Error(`The stay from ${niceDay(a, false)} ends before it starts.`);
    if (b - a > 3660) throw new Error("A stay cannot be longer than ten years.");
    for (let d = a; d <= b; d++) inside.add(d);
  }
  if (Number.isNaN(on)) throw new Error("Choose the day to check.");
  const used = (day, set) => { let n = 0; for (let d = day - 179; d <= day; d++) if (set.has(d)) n++; return n; };
  const over = [...inside].sort((x, y) => x - y).find((d) => used(d, inside) > 90) ?? null;
  // Stay on from that day, one day at a time, until the rule would be broken.
  const plan = new Set([...inside].filter((d) => d < on));
  let last = on - 1;
  while (last - on < 180) { plan.add(last + 1); if (used(last + 1, plan) > 90) break; last++; }
  let back = null;
  if (last < on) { const past = new Set([...inside].filter((d) => d < on)); for (let d = on; d < on + 181; d++) if (used(d, past) < 90) { back = d; break; } }
  const n = used(on, inside);
  return { used: n, left: Math.max(0, 90 - n), over, longest: last - on + 1, until: last >= on ? last : null, back };
}

/** Everyone plays everyone once (or home and away). An odd number of teams gives one a rest each round. */
export function roundRobin(teams, twice = false) {
  const t = teams.length % 2 ? [...teams, null] : [...teams], n = t.length, rounds = [];
  for (let r = 0; r < n - 1; r++) {
    const games = [];
    let rest = null;
    for (let i = 0; i < n / 2; i++) {
      const a = t[i], b = t[n - 1 - i];
      if (a === null || b === null) rest = a ?? b;
      else games.push((i === 0 ? r % 2 : i % 2) ? [b, a] : [a, b]);
    }
    rounds.push({ games, rest });
    t.splice(1, 0, t.pop());
  }
  return twice ? [...rounds, ...rounds.map((x) => ({ rest: x.rest, games: x.games.map(([a, b]) => [b, a]) }))] : rounds;
}

/** Who gives to whom. `apart` holds pairs that must not draw each other. Returns null when no draw is possible. */
export function secretSanta(names, apart, seed) {
  const rand = seeded(seed), bad = new Set(apart.flatMap(([a, b]) => [`${a}|${b}`, `${b}|${a}`]));
  const can = new Map(names.map((g) => [g, shuffle(names.filter((r) => r !== g && !bad.has(`${g}|${r}`)), rand)]));
  // Matching by augmenting paths: it finds a draw whenever there is one.
  const giver = new Map();
  const give = (g, tried) => { for (const r of can.get(g)) if (!tried.has(r)) { tried.add(r); if (!giver.has(r) || give(giver.get(r), tried)) { giver.set(r, g); return true; } } return false; };
  for (const g of shuffle(names, rand)) if (!give(g, new Set())) return null;
  const out = new Map([...giver].map(([r, g]) => [g, r]));
  return names.map((g) => [g, out.get(g)]);
}

export const choreRota = (people, chores, weeks) => Array.from({ length: weeks }, (_, w) => chores.map((_, c) => people[(c + w) % people.length]));

/** One week. staff: [{ name, off: [0-6] }], need: people wanted on each day, most: working days for one person. */
export function staffRota(staff, need, most) {
  const work = staff.map(() => new Set()), day = need.map(() => new Set());
  // Find someone for a day; a person at their limit may hand another day over to a colleague.
  const fill = (d, seen) => {
    const free = staff.map((_, i) => i).filter((i) => !staff[i].off.includes(d) && !day[d].has(i) && !seen.has(i)).sort((a, b) => work[a].size - work[b].size);
    for (const i of free) {
      seen.add(i);
      if (work[i].size < most) { work[i].add(d); day[d].add(i); return true; }
      for (const e of [...work[i]]) {
        work[i].delete(e); day[e].delete(i);
        if (fill(e, seen)) { work[i].add(d); day[d].add(i); return true; }
        work[i].add(e); day[e].add(i);
      }
    }
    return false;
  };
  const order = need.map((_, d) => d).sort((a, b) => (staff.filter((s) => !s.off.includes(a)).length - need[a]) - (staff.filter((s) => !s.off.includes(b)).length - need[b]));
  const short = need.map(() => 0);
  for (const d of order) for (let k = 0; k < need[d]; k++) if (!fill(d, new Set())) short[d]++;
  return { days: staff.map((_, i) => need.map((_, d) => work[i].has(d))), short };
}

export function bingoCards({ words, count, seed }) {
  const rand = seeded(seed), cards = [], seen = new Set();
  for (let tries = 0; cards.length < count && tries < count * 50; tries++) {
    let cells;
    if (words) cells = shuffle(words, rand).slice(0, 24);
    else {
      const cols = [0, 1, 2, 3, 4].map((c) => shuffle(Array.from({ length: 15 }, (_, i) => c * 15 + i + 1), rand).slice(0, 5));
      cells = Array.from({ length: 25 }, (_, i) => cols[i % 5][Math.floor(i / 5)]).filter((_, i) => i !== 12);
    }
    const key = cells.join("|");
    if (!seen.has(key)) { seen.add(key); cards.push([...cells.slice(0, 12), null, ...cells.slice(12)]); }
  }
  return cards;
}

const WAYS = { easy: [[1, 0], [0, 1]], medium: [[1, 0], [0, 1], [1, 1], [1, -1]], hard: [[1, 0], [0, 1], [1, 1], [1, -1], [-1, 0], [0, -1], [-1, -1], [-1, 1]] };
export const plainWord = (w) => Array.from(w.toUpperCase().replace(/[\s\-'’.,]/g, ""));
export function wordSearch(words, size, level, seed) {
  const rand = seeded(seed), grid = Array.from({ length: size }, () => Array(size).fill("")), placed = [], left = [];
  for (const word of [...words].sort((a, b) => plainWord(b).length - plainWord(a).length)) {
    const ch = plainWord(word);
    let spot = null;
    if (ch.length > 1 && ch.length <= size) {
      const spots = [];
      for (const [dx, dy] of WAYS[level]) for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
        const ex = x + dx * (ch.length - 1), ey = y + dy * (ch.length - 1);
        if (ex >= 0 && ey >= 0 && ex < size && ey < size && ch.every((c, i) => { const g = grid[y + dy * i][x + dx * i]; return !g || g === c; })) spots.push([x, y, dx, dy]);
      }
      if (spots.length) spot = spots[Math.floor(rand() * spots.length)];
    }
    if (!spot) { left.push(word); continue; }
    const [x, y, dx, dy] = spot;
    ch.forEach((c, i) => { grid[y + dy * i][x + dx * i] = c; });
    placed.push({ word, cells: ch.map((_, i) => [x + dx * i, y + dy * i]) });
  }
  // Other scripts are filled up with their own letters.
  const used = words.flatMap(plainWord), latin = used.every((c) => /[A-Z]/.test(c)), pool = latin ? [..."ABCDEFGHIJKLMNOPRSTUVWY"] : [...new Set(used)];
  return { grid: grid.map((r) => r.map((c) => c || pool[Math.floor(rand() * pool.length)] || "")), placed, left };
}

/** Breaks around public holidays: where a few days of leave give the most days off in a row. */
export function longBreaks({ from, to, holidays, weekend, leave }) {
  const a = dayNo(from), b = dayNo(to), hol = new Set(holidays), off = (d) => weekend.includes(weekdayOf(d)) || hol.has(d);
  const found = [];
  for (let s = a; s <= b; s++) {
    if (off(s - 1) && s > a) continue; // a break starts where the days off start
    let work = [];
    for (let e = s; e <= b && e - s < 24; e++) {
      if (!off(e)) work.push(e);
      if (work.length > Math.min(leave, 5)) break;
      if (e < b && off(e + 1)) continue;
      let has = false; for (let d = s; d <= e; d++) if (hol.has(d)) has = true;
      const days = e - s + 1;
      if (has && days >= 3 && days > work.length + 1) found.push({ from: s, to: e, days, leave: [...work] });
    }
  }
  const score = (x) => x.days / (x.leave.length + 0.5);
  found.sort((x, y) => score(y) - score(x) || y.days - x.days);
  const best = [];
  let left = leave;
  for (const x of found) if (x.leave.length <= left && !best.some((y) => x.from <= y.to + 1 && y.from <= x.to + 1)) { best.push(x); left -= x.leave.length; }
  return { best: best.sort((x, y) => x.from - y.from), left };
}

/** expenses: [{ by, amount, among: [names] }]. Works in hundredths, so every share adds up exactly. */
export function settleUp(names, expenses) {
  const owed = new Map(names.map((n) => [n, 0]));
  let total = 0;
  expenses.forEach((x, k) => {
    const c = Math.round(x.amount * 100), n = x.among.length;
    if (!c || !n) return;
    total += c; owed.set(x.by, owed.get(x.by) + c);
    const share = Math.floor(c / n), extra = c - share * n;
    x.among.forEach((p, i) => owed.set(p, owed.get(p) - share - ((i + k) % n < extra ? 1 : 0)));
  });
  const balance = [...owed].map(([name, c]) => ({ name, amount: c / 100 })), pays = [];
  const minus = [...owed].filter(([, c]) => c < 0).map(([n, c]) => [n, -c]), plus = [...owed].filter(([, c]) => c > 0);
  while (minus.length && plus.length) {
    minus.sort((x, y) => y[1] - x[1]); plus.sort((x, y) => y[1] - x[1]);
    // An exact match closes two people with one payment.
    const m = minus.find((x) => plus.some((y) => y[1] === x[1])) || minus[0], p = plus.find((y) => y[1] === m[1]) || plus[0], c = Math.min(m[1], p[1]);
    pays.push({ from: m[0], to: p[0], amount: c / 100 });
    m[1] -= c; p[1] -= c;
    if (!m[1]) minus.splice(minus.indexOf(m), 1);
    if (!p[1]) plus.splice(plus.indexOf(p), 1);
  }
  return { total: total / 100, balance, pays };
}

export function mathsSheet({ ops, max, count, seed }) {
  const rand = seeded(seed), int = (lo, hi) => lo + Math.floor(rand() * (hi - lo + 1)), out = [], seen = new Set();
  for (let t = 0; out.length < count && t < count * 60; t++) {
    const op = ops[out.length % ops.length];
    let a, b, r;
    if (op === "+") { r = int(2, max); a = int(1, r - 1); b = r - a; }
    if (op === "−") { a = int(2, max); b = int(1, a - 1); r = a - b; }
    if (op === "×") { a = int(2, Math.min(Math.floor(max / 2), 12)); b = int(2, Math.max(2, Math.floor(max / a))); r = a * b; }
    if (op === "÷") { b = int(2, Math.min(12, Math.floor(max / 2))); r = int(2, Math.max(2, Math.floor(max / b))); a = b * r; }
    const key = `${a}${op}${b}`;
    // Small ranges run out of new sums, so later tries may repeat one.
    if (seen.has(key) && t < count * 40) continue;
    seen.add(key); out.push({ a, op, b, answer: r });
  }
  return out;
}

const nth = ["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth"], times = ["", " once", " twice", " three times", " four times", " five times", " six times", " seven times"];
const great = (n) => (n > 0 ? "great-".repeat(n) : "");
/** up: steps from you up to the shared ancestor. down: steps from there down to the other person. */
export function kinship(up, down, half = false) {
  let name, h = "";
  if (!up && !down) return { name: "you", share: 1 };
  if (!up) name = down === 1 ? "child (son or daughter)" : `${great(down - 2)}grandchild`;
  else if (!down) name = up === 1 ? "parent (mother or father)" : `${great(up - 2)}grandparent`;
  else {
    h = half ? "half-" : "";
    if (up === 1 && down === 1) name = "brother or sister";
    else if (up === 1) name = `${great(down - 2)}niece or nephew`;
    else if (down === 1) name = `${great(up - 2)}aunt or uncle`;
    else name = `${nth[Math.min(up, down) - 1]} cousin${times[Math.abs(up - down)]}${up !== down ? " removed" : ""}`;
  }
  const direct = !up || !down, share = direct ? 0.5 ** (up + down) : (half ? 1 : 2) * 0.5 ** (up + down);
  return { name: h + name, share };
}

const PACK = {
  Documents: [["Passport or ID", "all"], ["Tickets and bookings", "all"], ["Travel insurance", "abroad"], ["Visa papers", "abroad"], ["Cards and some cash", "all"], ["Local currency", "abroad"]],
  Clothes: [["Tops", "day"], ["Underwear", "day+"], ["Pairs of socks", "day+"], ["Trousers or skirts", "half"], ["Nightwear", "all"], ["Comfortable shoes", "all"], ["Warm jacket", "cold"], ["Jumpers", "cold2"], ["Gloves, hat and scarf", "cold"], ["Thermal layers", "cold2"], ["Sun hat", "hot"], ["Light long sleeves", "hot"], ["Rain jacket or umbrella", "rain"], ["Formal outfit", "work"], ["Smart shoes", "work"]],
  "Wash bag": [["Toothbrush and toothpaste", "all"], ["Deodorant", "all"], ["Shampoo and soap", "all"], ["Razor", "all"], ["Sunscreen", "hot"], ["Lip balm and moisturiser", "cold"], ["Insect repellent", "hot"]],
  Health: [["Your regular medicines", "all"], ["Plasters and painkillers", "all"], ["Blister plasters", "hike"], ["Hand sanitiser", "all"]],
  Electronics: [["Phone and charger", "all"], ["Power bank", "all"], ["Plug adapter", "abroad"], ["Headphones", "all"], ["Laptop and charger", "work"], ["Torch and batteries", "hike"]],
  "For the trip": [["Swimwear", "beach"], ["Beach towel", "beach"], ["Sandals", "beach"], ["Hiking boots", "hike"], ["Day rucksack", "hike"], ["Map or offline map", "hike"], ["Water bottle", "all"], ["Notebook and business cards", "work"], ["Laundry bag", "all"], ["Travel detergent", "wash"]],
  "For a baby": [["Nappies", "baby"], ["Wipes and changing mat", "baby"], ["Baby clothes, sets", "babyset"], ["Bottles and milk", "baby"], ["Favourite toy", "baby"]],
};
export function packingList({ days, weather, kind, abroad, baby, laundry }) {
  const n = laundry ? Math.min(days, 6) : days, on = new Set(["all", weather, ...kind, abroad && "abroad", baby && "baby", laundry && "wash"]);
  const count = { day: n, "day+": n + 1, half: Math.max(1, Math.ceil(n / 3)), cold2: weather === "cold" ? Math.max(1, Math.ceil(n / 3)) : 0, babyset: baby ? n * 2 : 0 };
  return Object.entries(PACK).map(([title, items]) => ({ title, items: items.filter(([, w]) => (w in count ? count[w] > 0 : on.has(w))).map(([name, w]) => (count[w] > 1 ? `${name} × ${name === "Nappies" ? days * 6 : count[w]}` : name === "Nappies" ? `${name} × ${days * 6}` : name)) })).filter((g) => g.items.length);
}

export const wifiText = ({ name, password, type, hidden }) => { const safe = (s) => String(s).replace(/([\\;,:"])/g, "\\$1"); return `WIFI:T:${type};S:${safe(name)};${type === "nopass" ? "" : `P:${safe(password)};`}${hidden ? "H:true;" : ""};`; };
export function rentMonths(from, count) {
  const m = /^(\d{4})-(\d\d)$/.exec(from || "");
  if (!m) throw new Error("Choose the first month.");
  return Array.from({ length: count }, (_, i) => { const a = Date.UTC(+m[1], +m[2] - 1 + i, 1) / DAY, b = Date.UTC(+m[1], +m[2] + i, 0) / DAY; return { from: a, to: b, name: new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", month: "long", year: "numeric" }).format(new Date(a * DAY)) }; });
}
export const readSeconds = (text, wpm) => (String(text).trim().split(/\s+/).filter(Boolean).length / wpm) * 60;

/** Lines of a paper in millimetres: [x1, y1, x2, y2, heavy], or dots as [x, y]. */
export function paper(kind, w, h, gap, margin = 10) {
  const L = [], dots = [], x0 = margin, y0 = margin, nx = Math.floor((w - 2 * margin) / gap), ny = Math.floor((h - 2 * margin) / gap), x1 = x0 + nx * gap, y1 = y0 + ny * gap;
  if (kind === "square") { for (let i = 0; i <= nx; i++) L.push([x0 + i * gap, y0, x0 + i * gap, y1, i % 5 === 0]); for (let i = 0; i <= ny; i++) L.push([x0, y0 + i * gap, x1, y0 + i * gap, i % 5 === 0]); }
  if (kind === "dots") for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) dots.push([x0 + i * gap, y0 + j * gap]);
  if (kind === "lined") for (let i = 0; i <= ny; i++) L.push([x0, y0 + i * gap, x1, y0 + i * gap, false]);
  if (kind === "music") for (let y = y0 + 5; y + 4 * 2 <= y1; y += Math.max(gap, 4) + 14) for (let i = 0; i < 5; i++) L.push([x0, y + i * 2, x1, y + i * 2, false]);
  if (kind === "isometric") {
    const step = gap * Math.sqrt(3) / 2, cols = Math.floor((w - 2 * margin) / step), rows = Math.floor((h - 2 * margin) / gap), xe = x0 + cols * step, ye = y0 + rows * gap, k = 1 / Math.sqrt(3);
    for (let i = 0; i <= cols; i++) L.push([x0 + i * step, y0, x0 + i * step, ye, false]);
    // Slanted lines, cut at the frame.
    for (const s of [k, -k]) {
      const lo = s > 0 ? -Math.ceil(((xe - x0) * k) / gap) : 0, hi = s > 0 ? rows : rows + Math.ceil(((xe - x0) * k) / gap);
      for (let i = lo; i <= hi; i++) {
        const c = y0 + i * gap, at = (y) => x0 + (y - c) / s;
        const xs = [Math.max(x0, Math.min(at(y0), at(ye))), Math.min(xe, Math.max(at(y0), at(ye)))];
        if (xs[1] - xs[0] > 0.01) L.push([xs[0], c + s * (xs[0] - x0), xs[1], c + s * (xs[1] - x0), false]);
      }
    }
  }
  return { L, dots };
}
