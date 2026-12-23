// Dates and times for the faith tools: the Hebrew calendar, the Christian year, the Nanakshahi calendar, the holy days
// of all faiths in one year, tithi birthdays, and the Jain and Jewish times of a day.
import { FESTIVALS, GREG_MONTHS, MASAS, PLACES, WEEKDAYS, addDays, festivalsOn, gregToJdn, islamicEventsInYear, jdnToGreg, lunarMonthAt, weekdayOfJdn } from "./calendars.js";
import { elong, instantAt, localParts, moonQuarters, sunDay } from "./ephem.js";
import { keptOn, tithiOf, tithiRuns } from "./panchang-day.js";

export const jdn = (d) => gregToJdn(d.y, d.m, d.d), greg = (j) => jdnToGreg(j);
export const dayName = (j) => WEEKDAYS[weekdayOfJdn(j)], long = (j) => { const g = greg(j); return `${g.d} ${GREG_MONTHS[g.m - 1]} ${g.y}`; };
export const parseDay = (s) => { const [y, m, d] = String(s).split("-").map(Number); if (!y || !m || !d) throw new Error("Pick a date."); return { y, m, d }; };
export const todayAt = (tz) => { const p = localParts(new Date(), tz); return { y: p.y, m: p.m, d: p.d }; };
const mod = (a, b) => ((a % b) + b) % b;

// ── Hebrew calendar (arithmetic, as fixed by Hillel II) ─────────────────────────────────────────────────────────────
const leap = (y) => mod(7 * y + 1, 19) < 7;
function newYearDays(y) { const m = Math.floor((235 * y - 234) / 19), p = 12084 + 13753 * m, d = 29 * m + Math.floor(p / 25920); return mod(3 * (d + 1), 7) < 3 ? d + 1 : d; }
const fix = (y) => { const a = newYearDays(y - 1), b = newYearDays(y), c = newYearDays(y + 1); return c - b === 356 ? 2 : b - a === 382 ? 1 : 0; };
const NEW = 347998; // so that 1 Tishri 5787 is 12 September 2026
export const hebrewNewYear = (y) => NEW + newYearDays(y) + fix(y);
const lengthOf = (y) => hebrewNewYear(y + 1) - hebrewNewYear(y);
export function hebrewMonths(y) { const n = lengthOf(y), long8 = n % 10 === 5, short9 = n % 10 === 3; return [["Tishri", 30], ["Cheshvan", long8 ? 30 : 29], ["Kislev", short9 ? 29 : 30], ["Tevet", 29], ["Shevat", 30], ...(leap(y) ? [["Adar I", 30], ["Adar II", 29]] : [["Adar", 29]]), ["Nisan", 30], ["Iyar", 29], ["Sivan", 30], ["Tammuz", 29], ["Av", 30], ["Elul", 29]]; }
/** The day number of a Hebrew date. A month name that the year lacks (Adar I, day 30) goes to the nearest one that exists. */
export function fromHebrew(y, month, d) { const ms = hebrewMonths(y); let i = ms.findIndex((m) => m[0] === month); if (i < 0) i = ms.findIndex((m) => m[0] === (month === "Adar" ? "Adar II" : "Adar")); if (i < 0) throw new Error(`There is no month called ${month}.`); return hebrewNewYear(y) + ms.slice(0, i).reduce((s, m) => s + m[1], 0) + d - 1; }
export function toHebrew(j) { let y = greg(j).y + 3761; while (hebrewNewYear(y) > j) y--; let n = j - hebrewNewYear(y); for (const [name, len] of hebrewMonths(y)) { if (n < len) return { y, month: name, d: n + 1, last: len }; n -= len; } return null; }
export function hebrewLetters(n) { n = n % 1000; let s = ""; for (const [v, c] of [[400, "ת"], [300, "ש"], [200, "ר"], [100, "ק"]]) while (n >= v) { s += c; n -= v; } if (n === 15) return `${s}טו`; if (n === 16) return `${s}טז`; return s + ["", ..."יכלמנסעפצ"][Math.floor(n / 10)] + ["", ..."אבגדהוזחט"][n % 10]; }
const marks = (s) => (s.length > 1 ? `${s.slice(0, -1)}״${s.slice(-1)}` : `${s}׳`);
const HEB = { Tishri: "תשרי", Cheshvan: "חשוון", Kislev: "כסלו", Tevet: "טבת", Shevat: "שבט", Adar: "אדר", "Adar I": "אדר א׳", "Adar II": "אדר ב׳", Nisan: "ניסן", Iyar: "אייר", Sivan: "סיוון", Tammuz: "תמוז", Av: "אב", Elul: "אלול" };
export const hebrewText = (h) => `${marks(hebrewLetters(h.d))} ב${HEB[h.month]} ${marks(hebrewLetters(h.y))}`;
/** Jewish holy days in a Gregorian year. Each begins at sunset on the evening before. */
export function jewishDays(gy) {
  const out = [], add = (j, name, note) => { if (greg(j).y === gy) out.push({ j, name, note, faith: "Jewish" }); };
  for (const y of [gy + 3760, gy + 3761]) {
    const at = (m, d) => fromHebrew(y, m, d), av = at("Av", 9), purim = at("Adar", 14);
    add(at("Tishri", 1), "Rosh Hashanah", "New year, two days"); add(at("Tishri", 10), "Yom Kippur", "Day of fasting and prayer"); add(at("Tishri", 15), "Sukkot begins", "Seven days in the booth"); add(at("Tishri", 22), "Shemini Atzeret", "Simchat Torah on this day in Israel, one day later elsewhere"); add(at("Kislev", 25), "Hanukkah begins", "First candle the evening before, eight nights"); add(at("Shevat", 15), "Tu BiShvat", "New year of trees"); add(purim, "Purim", "The story of Esther"); add(at("Nisan", 15), "Passover begins", "Seven days in Israel, eight elsewhere"); add(at("Iyar", 18), "Lag BaOmer", "33rd day of the Omer"); add(at("Sivan", 6), "Shavuot", "The giving of the Torah"); add(weekdayOfJdn(av) === 6 ? av + 1 : av, "Tisha B'Av", "Fast for the two temples");
  }
  return out.sort((a, b) => a.j - b.j);
}
/** The coming anniversaries of a Hebrew date: a birthday, or the day of a death (yahrzeit). */
export function hebrewAnniversaries(j, from, n = 10) { const h = toHebrew(j), out = []; for (let y = Math.max(h.y + 1, toHebrew(from).y); out.length < n; y++) { const ms = hebrewMonths(y), has = ms.find((m) => m[0] === h.month) || ms.find((m) => m[0] === (h.month === "Adar" ? "Adar II" : "Adar")), a = h.d > has[1] ? fromHebrew(y, has[0], has[1]) + 1 : fromHebrew(y, has[0], h.d); if (a >= from) out.push({ j: a, y, age: y - h.y }); } return out; }

// ── The Christian year ──────────────────────────────────────────────────────────────────────────────────────────────
export function westEaster(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30, l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114; return gregToJdn(y, Math.floor(n / 31), (n % 31) + 1); }
export function eastEaster(y) { const a = y % 4, b = y % 7, c = y % 19, d = (19 * c + 15) % 30, e = (2 * a + 4 * b - d + 34) % 7, n = d + e + 114, m = Math.floor(n / 31), day = (n % 31) + 1, cen = Math.floor(y / 100); return gregToJdn(y, m, day) + cen - Math.floor(cen / 4) - 2; }
export function christianDays(y, church = "west") {
  const e = church === "west" ? westEaster(y) : eastEaster(y), g = (m, d) => gregToJdn(y, m, d), xmas = g(12, 25), adv = xmas - (weekdayOfJdn(xmas) || 7) - 21, L = [];
  const add = (j, name, note = "", big = false) => L.push({ j, name, note, big, faith: "Christian" });
  if (church === "west") { add(g(1, 6), "Epiphany", "The visit of the wise men"); add(e - 47, "Shrove Tuesday", "Carnival, pancakes"); add(e - 46, "Ash Wednesday", "Lent begins, 40 days without the Sundays", true); add(e - 7, "Palm Sunday"); add(e - 3, "Maundy Thursday", "The last supper"); add(e - 2, "Good Friday", "The death of Jesus", true); add(e, "Easter Sunday", "The rising of Jesus", true); add(e + 1, "Easter Monday"); add(e + 39, "Ascension Day"); add(e + 49, "Pentecost", "The coming of the Holy Spirit", true); add(e + 56, "Trinity Sunday"); add(e + 60, "Corpus Christi", "On the Sunday after in many countries"); add(g(8, 15), "Assumption of Mary", "Catholic"); add(g(11, 1), "All Saints' Day"); add(g(11, 2), "All Souls' Day"); add(adv, "First Sunday of Advent", "A new church year begins"); add(g(12, 24), "Christmas Eve"); add(xmas, "Christmas Day", "The birth of Jesus", true); }
  else { add(g(1, 7), "Christmas", "In churches that keep the old calendar, such as Russia, Serbia and Ethiopia", true); add(g(1, 19), "Theophany", "Old calendar"); add(e - 48, "Clean Monday", "Great Lent begins", true); add(e - 7, "Palm Sunday"); add(e - 2, "Great Friday", "", true); add(e, "Easter (Pascha)", "", true); add(e + 39, "Ascension Day"); add(e + 49, "Pentecost", "", true); add(g(8, 28), "Dormition of Mary", "Old calendar"); add(xmas, "Christmas", "In churches that keep the new calendar, such as Greece and Romania", true); }
  return L.filter((x) => greg(x.j).y === y).sort((a, b) => a.j - b.j);
}
/** The colour of the season in Catholic, Anglican and Lutheran churches. */
export function churchSeason(j) {
  const y = greg(j).y, e = westEaster(y), xmas = gregToJdn(y, 12, 25), adv = xmas - (weekdayOfJdn(xmas) || 7) - 21, epi = gregToJdn(y, 1, 6), bap = epi + (7 - weekdayOfJdn(epi)); // the Sunday after 6 January
  if (j >= xmas || j <= bap) return ["Christmas season", "White", "#f8fafc"]; if (j >= adv) return j === adv + 14 ? ["Third Sunday of Advent", "Rose or purple", "#f9a8d4"] : ["Advent", "Purple", "#7c3aed"]; if (j === e - 2) return ["Good Friday", "Red", "#dc2626"]; if (j === e - 7) return ["Palm Sunday", "Red", "#dc2626"]; if (j >= e - 46 && j < e) return ["Lent", "Purple", "#7c3aed"]; if (j === e + 49) return ["Pentecost", "Red", "#dc2626"]; if (j >= e && j < e + 49) return ["Easter season", "White", "#f8fafc"]; return ["Ordinary time", "Green", "#16a34a"];
}

// ── Nanakshahi calendar (fixed form of 2003) ────────────────────────────────────────────────────────────────────────
const NK = [["Chet", "ਚੇਤ", 3, 14], ["Vaisakh", "ਵੈਸਾਖ", 4, 14], ["Jeth", "ਜੇਠ", 5, 15], ["Harh", "ਹਾੜ", 6, 15], ["Sawan", "ਸਾਵਣ", 7, 16], ["Bhadon", "ਭਾਦੋਂ", 8, 16], ["Assu", "ਅੱਸੂ", 9, 15], ["Katik", "ਕੱਤਕ", 10, 15], ["Maghar", "ਮੱਘਰ", 11, 14], ["Poh", "ਪੋਹ", 12, 14], ["Magh", "ਮਾਘ", 1, 13], ["Phagun", "ਫੱਗਣ", 2, 12]];
export const NK_MONTHS = NK.map((m) => m[0]);
export function toNanakshahi(d) { const start = d.m > 3 || (d.m === 3 && d.d >= 14) ? d.y : d.y - 1, j = jdn(d); for (let i = 11; i >= 0; i--) { const [name, pa, m, day] = NK[i], at = gregToJdn(m < 3 ? start + 1 : start, m, day); if (j >= at) return { y: start - 1468, i, name, pa, d: j - at + 1 }; } return null; }
export const SIKH_DAYS = [[1, 5, "Birthday of Guru Gobind Singh"], [3, 14, "Sikh new year (1 Chet)"], [4, 14, "Vaisakhi, birth of the Khalsa (1699)"], [6, 16, "Martyrdom of Guru Arjan Dev"], [9, 1, "First Prakash of the Guru Granth Sahib (1604)"], [10, 20, "Guruship of the Guru Granth Sahib (1708)"], [11, 24, "Martyrdom of Guru Tegh Bahadur"], [12, 21, "Martyrdom of the elder Sahibzade"], [12, 26, "Martyrdom of the younger Sahibzade"]];

// ── Days by the Moon ────────────────────────────────────────────────────────────────────────────────────────────────
const anchor = { sunrise: (at) => (d) => sunDay(d.y, d.m, d.d, at).rise, afternoon: (at) => (d) => { const s = sunDay(d.y, d.m, d.d, at); return s.rise && new Date(+s.rise + 0.7 * (s.set - s.rise)); } };
/** The civil days in a year on which tithi `n` (0 to 29) of lunar month `month` (0 = Chaitra, new Moon to new Moon) is kept. */
export function tithiDays(y, month, n, at, moment = "sunrise") { return tithiRuns(n, y, at.tz).filter((r) => { const m = lunarMonthAt(new Date((+r.from + +r.to) / 2)); return !m.adhika && m.index === month; }).map((r) => ({ ...r, d: keptOn(r, at, anchor[moment](at)) })).filter((r) => r.d.y === y); }
export function tithiOfMoment(t) { const m = lunarMonthAt(t), n = Math.floor(elong(t) / 12) % 30, x = tithiOf(n); return { n, month: m.index, adhika: m.adhika, name: x.full, amanta: MASAS[m.index], purnimanta: MASAS[(m.index + (n >= 15 && !m.adhika ? 1 : 0)) % 12] }; }

// ── One calendar for all faiths ─────────────────────────────────────────────────────────────────────────────────────
const JAIN = [[0, 12, "Mahavir Jayanti", "Birth of the 24th Tirthankara"], [5, 3, "Samvatsari", "Day of asking forgiveness, end of Paryushan (Shvetambara)"], [5, 13, "Anant Chaturdashi", "End of Das Lakshana (Digambara)"], [7, 4, "Gyan Panchami", "Day of knowledge"], [8, 10, "Maun Ekadashi", "Day of silence"]];
const MOVED = { "buddha-purnima": "Buddhist", "guru-purnima": "Hindu" };
export function allFaithDays(y, at = PLACES[0]) {
  const out = [], cache = new Map(), n = gregToJdn(y + 1, 1, 1) - gregToJdn(y, 1, 1), d0 = { y, m: 1, d: 1 }, add = (j, name, faith, note = "") => out.push({ j, name, faith, note });
  for (let i = 0; i < n; i++) { const d = addDays(d0, i); for (const f of festivalsOn(d.y, d.m, d.d, at, cache)) { add(jdn(d), f.name.replace("Holi (Rangwali)", "Holi"), MOVED[f.id] || "Hindu"); if (f.id === "diwali") { add(jdn(d), "Bandi Chhor Divas", "Sikh", "Guru Hargobind comes home"); add(jdn(d), "Mahavira Nirvana", "Jain", "The Jain new year follows"); } if (f.id === "akshaya-tritiya") add(jdn(d), "Akshaya Tritiya", "Jain", "End of the year-long Varshitap fast"); if (f.id === "holi") add(jdn(d), "Hola Mohalla", "Sikh"); if (f.id === "kartik-purnima") add(jdn(d), "Guru Nanak Jayanti", "Sikh", "Birthday of the first Guru"); } }
  for (const [m, t, name, note] of JAIN) for (const r of tithiDays(y, m, t, at)) add(jdn(r.d), name, "Jain", note);
  for (const e of islamicEventsInYear(y)) add(e.jdn, e.name, "Muslim", "Can move by a day with the sighting of the Moon");
  for (const x of christianDays(y).filter((c) => c.big)) add(x.j, x.name, "Christian", x.note); add(eastEaster(y), "Orthodox Easter", "Christian"); for (const x of jewishDays(y)) if (!/Tu Bi|Lag Ba|Shemini/.test(x.name)) add(x.j, x.name, "Jewish", x.note);
  for (const [m, d, name] of SIKH_DAYS) if (/new year|Vaisakhi|Arjan|Tegh|Gobind/.test(name)) add(gregToJdn(y, m, d), name, "Sikh", "Nanakshahi calendar of 2003");
  add(gregToJdn(y, 1, 14), "Makar Sankranti and Pongal", "Hindu", "On 15 January in some years"); add(gregToJdn(y, 3, 21), "Navroz", "Parsi and Baha'i", "20 or 21 March"); add(gregToJdn(y, 8, 16), "Parsi New Year (Shahenshahi)", "Parsi and Baha'i", "15 or 16 August"); add(gregToJdn(y, 12, 8), "Bodhi Day", "Buddhist", "In Japan");
  return out.sort((a, b) => a.j - b.j || (a.faith < b.faith ? -1 : 1));
}
/** Buddhist observance days: new, half and full Moon, and the three great full Moons. */
export function uposatha(y, tz) { const G = { 1: "Vesak: birth, awakening and passing of the Buddha", 3: "Asalha: the first teaching. The rains retreat begins the next day.", 10: "Magha Puja" }, from = instantAt(y, 1, 1, 0, 0, tz), to = instantAt(y + 1, 1, 1, 0, 0, tz); return moonQuarters(from, to).map((q) => { const p = localParts(q.date, tz), m = lunarMonthAt(new Date(+q.date - 3600000)), full = /Full/.test(q.name || q.label || ""), name = q.name || q.label; return { j: gregToJdn(p.y, p.m, p.d), date: q.date, name, note: full && !m.adhika ? G[m.index] || "" : "" }; }); }

/** The Jain times to end a fast, from the real length of the day. */
export function pachkhan(d, at) { const s = sunDay(d.y, d.m, d.d, at); if (!s.rise || !s.set) return null; const len = s.set - s.rise, f = (k) => new Date(+s.rise + k * len); return { rise: s.rise, set: s.set, list: [["Navkarsi", new Date(+s.rise + 48 * 60000), "48 minutes after sunrise"], ["Porsi", f(1 / 4), "a quarter of the day"], ["Sadh Porsi", f(3 / 8), "three eighths of the day"], ["Purimaddha", f(1 / 2), "half of the day"], ["Avaddha", f(3 / 4), "three quarters of the day"], ["Chauvihar begins", s.set, "sunset: no food or water until morning"]] }; }
export function shabbat(d, at, before = 18, after = 42) { const j = jdn(d), wd = weekdayOfJdn(j), fri = wd === 6 ? j - 1 : j + ((5 - wd + 7) % 7), f = greg(fri), s = greg(fri + 1), a = sunDay(f.y, f.m, f.d, at).set, b = sunDay(s.y, s.m, s.d, at).set; return { fri, light: a && new Date(+a - before * 60000), sunset: a, end: b && new Date(+b + after * 60000) }; }
/** A plan to read some books in a number of days: chapters are kept whole and shared out evenly. */
export function readingPlan(books, days) { const all = books.flatMap((b) => Array.from({ length: b.n }, (_, i) => [b.name, i + 1])), out = []; for (let d = 0; d < days; d++) { const part = all.slice(Math.round((d * all.length) / days), Math.round(((d + 1) * all.length) / days)), g = []; for (const [b, c] of part) { const l = g.at(-1); if (l?.[0] === b) l[2] = c; else g.push([b, c, c]); } out.push(g.map(([b, x, y]) => `${b} ${x}${y > x ? `-${y}` : ""}`).join(", ") || "Rest and look back"); } return { total: all.length, days: out }; }
