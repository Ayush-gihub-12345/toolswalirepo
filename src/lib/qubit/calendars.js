// Calendars for QubitTools: Hijri (Islamic), the Vedic / Hindu panchang, other world calendars and plain date maths.
// Everything is worked out in the visitor's browser from short formulas: nothing is sent anywhere.
//  - Gregorian <-> Julian Day Number is exact.
//  - Hijri has two methods: Umm al-Qura (the browser's own table, as used in Saudi Arabia) and the tabular civil calendar.
//    Real months start when the new moon is sighted, so a local date can differ by a day or two: callers pass `adjust`.
//  - The panchang uses the Sun and Moon positions (Moon: Meeus' abridged series, about 0.005 degrees; Sun: about 0.01
//    degrees) with the Lahiri ayanamsa. Tithi, nakshatra and yoga end times are good to a few minutes. Printed panchangs
//    differ a little by method, and a festival can fall on a different day by local custom.
import { NAKSHATRAS, RASHIS, ayanamsa, julianDay, sunLongitude } from "./astro.js";

const RAD = Math.PI / 180;
const DAY = 86400000;
const norm = (x) => ((x % 360) + 360) % 360;

// ---------------------------------------------------------------------------------------------------------------
// Gregorian dates and day numbers
// ---------------------------------------------------------------------------------------------------------------
export const isLeapYear = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
export const daysInMonth = (y, m) => [31, isLeapYear(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];

/** Julian Day Number (an integer; the whole civil day) of a proleptic Gregorian date. */
export function gregToJdn(y, m, d) {
  const a = Math.floor((14 - m) / 12);
  const yy = y + 4800 - a;
  const mm = m + 12 * a - 3;
  return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
}

export function jdnToGreg(jdn) {
  const a = jdn + 32044;
  const b = Math.floor((4 * a + 3) / 146097);
  const c = a - Math.floor((146097 * b) / 4);
  const d = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor((1461 * d) / 4);
  const m = Math.floor((5 * e + 2) / 153);
  return { y: 100 * b + d - 4800 + Math.floor(m / 10), m: m + 3 - 12 * Math.floor(m / 10), d: e - Math.floor((153 * m + 2) / 5) + 1 };
}

/** 0 = Sunday ... 6 = Saturday. */
export const weekdayOfJdn = (jdn) => (((jdn + 1) % 7) + 7) % 7;
export const weekdayOf = (y, m, d) => weekdayOfJdn(gregToJdn(y, m, d));
export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const GREG_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** The instant at noon UTC of a day number (safe to format with timeZone "UTC"). */
export const jdnToDate = (jdn) => new Date((jdn - 2440587.5) * DAY);
/** The day number of the UTC civil day an instant falls on. */
export const dateToJdn = (date) => Math.floor(date.getTime() / DAY + 2440587.5 + 0.5);

export const dayOfYear = (y, m, d) => gregToJdn(y, m, d) - gregToJdn(y, 1, 1) + 1;

/** ISO 8601 week number and week-year. */
export function isoWeek(y, m, d) {
  const jdn = gregToJdn(y, m, d);
  const wd = weekdayOfJdn(jdn) || 7; // Mon=1 .. Sun=7
  const thursday = jdn + 4 - wd;
  const ty = jdnToGreg(thursday).y;
  return { week: Math.floor((thursday - gregToJdn(ty, 1, 1)) / 7) + 1, year: ty };
}

export const addDays = (ymd, n) => jdnToGreg(gregToJdn(ymd.y, ymd.m, ymd.d) + n);
export function addMonths(ymd, n) {
  const t = ymd.y * 12 + (ymd.m - 1) + n;
  const y = Math.floor(t / 12);
  const m = (t % 12 + 12) % 12 + 1;
  return { y, m, d: Math.min(ymd.d, daysInMonth(y, m)) };
}
export const daysBetween = (a, b) => gregToJdn(b.y, b.m, b.d) - gregToJdn(a.y, a.m, a.d);

/** Years, months and days from `a` to `b` (a on or before b). A month is added to the day of the month, kept inside short months. */
export function ymdDiff(a, b) {
  let months = (b.y - a.y) * 12 + (b.m - a.m);
  if (b.d < a.d) months--;
  if (months < 0) months = 0;
  const mid = addMonths(a, months);
  return { years: Math.floor(months / 12), months: months % 12, days: Math.max(0, daysBetween(mid, b)) };
}

/** Monday to Friday days from `a` (counted) up to `b` (not counted). */
export function weekdaysBetween(a, b) {
  const j0 = gregToJdn(a.y, a.m, a.d);
  const j1 = gregToJdn(b.y, b.m, b.d);
  const [lo, hi] = j0 <= j1 ? [j0, j1] : [j1, j0];
  let n = Math.floor((hi - lo) / 7) * 5;
  for (let j = lo + Math.floor((hi - lo) / 7) * 7; j < hi; j++) { const w = weekdayOfJdn(j); if (w !== 0 && w !== 6) n++; }
  return j0 <= j1 ? n : -n;
}

// ---------------------------------------------------------------------------------------------------------------
// Hijri (Islamic)
// ---------------------------------------------------------------------------------------------------------------
export const HIJRI_MONTHS = ["Muharram", "Safar", "Rabi' al-awwal", "Rabi' al-thani", "Jumada al-awwal", "Jumada al-thani", "Rajab", "Sha'ban", "Ramadan", "Shawwal", "Dhu al-Qi'dah", "Dhu al-Hijjah"];
export const isHijriLeap = (y) => (11 * y + 14) % 30 < 11;

/** The tabular civil Hijri calendar: the same rule for every year, so it can be a day off the sighted moon. */
export function hijriToJdnCivil(y, m, d) {
  return d + Math.ceil(29.5 * (m - 1)) + (y - 1) * 354 + Math.floor((3 + 11 * y) / 30) + 1948440 - 1;
}
export function jdnToHijriCivil(jdn) {
  const y = Math.floor((30 * (jdn - 1948440) + 10646) / 10631);
  const m = Math.min(12, Math.ceil((jdn - (29 + hijriToJdnCivil(y, 1, 1))) / 29.5) + 1);
  return { y, m, d: jdn - hijriToJdnCivil(y, m, 1) + 1 };
}

// Umm al-Qura comes from the browser's own calendar tables (Saudi Arabia's official calendar). Null where not available.
let uqFormat;
function uq() {
  if (uqFormat === undefined) {
    try {
      const f = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", { year: "numeric", month: "numeric", day: "numeric", timeZone: "UTC" });
      uqFormat = f.resolvedOptions().calendar === "islamic-umalqura" ? f : null;
    } catch { uqFormat = null; }
  }
  return uqFormat;
}
export const hasUmmAlQura = () => !!uq();

function jdnToHijriUQ(jdn) {
  const f = uq();
  if (!f) return null;
  const out = {};
  for (const p of f.formatToParts(jdnToDate(jdn))) if (p.type === "year" || p.type === "month" || p.type === "day") out[p.type] = Number(p.value);
  return { y: out.year, m: out.month, d: out.day };
}

/** Hijri date of a day number. `method` "umalqura" (default where the browser has it) or "civil"; `adjust` days for local moon sighting. */
export function jdnToHijri(jdn, { method = "umalqura", adjust = 0 } = {}) {
  const j = jdn + adjust;
  return (method === "umalqura" && jdnToHijriUQ(j)) || jdnToHijriCivil(j);
}

/** Day number of a Hijri date, or null if the date does not exist (such as day 30 of a 29-day month). */
export function hijriToJdn(y, m, d, { method = "umalqura", adjust = 0 } = {}) {
  if (method === "civil" || !uq()) {
    const j = hijriToJdnCivil(y, m, d);
    const back = jdnToHijriCivil(j);
    return back.y === y && back.m === m && back.d === d ? j - adjust : null;
  }
  const est = hijriToJdnCivil(y, m, 1);
  for (let j = est - 4; j <= est + 4; j++) {
    const h = jdnToHijriUQ(j);
    if (h && h.y === y && h.m === m && h.d === 1) {
      const target = j + d - 1;
      const t = jdnToHijriUQ(target);
      return t && t.y === y && t.m === m && t.d === d ? target - adjust : null;
    }
  }
  return null;
}

/** First day number and length of a Hijri month. */
export function hijriMonth(y, m, opts) {
  const start = hijriToJdn(y, m, 1, opts);
  const nextY = m === 12 ? y + 1 : y;
  const nextM = m === 12 ? 1 : m + 1;
  const next = hijriToJdn(nextY, nextM, 1, opts);
  return start == null || next == null ? null : { start, days: next - start };
}

export const ISLAMIC_EVENTS = [
  { id: "new-year", name: "Islamic New Year", m: 1, d: 1 },
  { id: "ashura", name: "Day of Ashura", m: 1, d: 10 },
  { id: "mawlid", name: "Mawlid (Milad-un-Nabi)", m: 3, d: 12 },
  { id: "meraj", name: "Isra and Mi'raj (Shab-e-Meraj)", m: 7, d: 27 },
  { id: "barat", name: "Mid-Sha'ban (Shab-e-Barat)", m: 8, d: 15 },
  { id: "ramadan", name: "First day of Ramadan", m: 9, d: 1 },
  { id: "qadr", name: "Laylat al-Qadr (27 Ramadan, by common tradition)", m: 9, d: 27 },
  { id: "fitr", name: "Eid al-Fitr", m: 10, d: 1 },
  { id: "arafah", name: "Day of Arafah", m: 12, d: 9 },
  { id: "adha", name: "Eid al-Adha", m: 12, d: 10 },
];

/** The Islamic events that fall inside a Gregorian year, with their dates, in order. */
export function islamicEventsInYear(gy, opts) {
  const first = jdnToHijri(gregToJdn(gy, 1, 1), opts).y;
  const out = [];
  for (let hy = first - 1; hy <= first + 2; hy++) {
    for (const e of ISLAMIC_EVENTS) {
      const jdn = hijriToJdn(hy, e.m, e.d, opts);
      if (jdn == null) continue;
      const g = jdnToGreg(jdn);
      if (g.y === gy) out.push({ ...e, hy, jdn, greg: g, weekday: weekdayOfJdn(jdn) });
    }
  }
  return out.sort((a, b) => a.jdn - b.jdn);
}

// ---------------------------------------------------------------------------------------------------------------
// Other world calendars (from the browser's own tables)
// ---------------------------------------------------------------------------------------------------------------
export const WORLD_CALENDARS = [
  { id: "islamic-umalqura", name: "Islamic (Hijri, Umm al-Qura)" },
  { id: "islamic-civil", name: "Islamic (Hijri, tabular civil)" },
  { id: "hebrew", name: "Hebrew (Jewish)" },
  { id: "persian", name: "Persian (Solar Hijri)" },
  { id: "indian", name: "Indian National (Saka)" },
  { id: "buddhist", name: "Buddhist era" },
  { id: "chinese", name: "Chinese lunisolar" },
  { id: "japanese", name: "Japanese era" },
  { id: "roc", name: "Minguo (Republic of China)" },
  { id: "coptic", name: "Coptic" },
  { id: "ethiopic", name: "Ethiopian" },
];
const intlCache = new Map();
function intlFormat(cal, opts, key) {
  const k = `${cal}|${key}`;
  if (!intlCache.has(k)) {
    let f = null;
    try {
      const x = new Intl.DateTimeFormat(`en-u-ca-${cal}-nu-latn`, { ...opts, timeZone: "UTC" });
      f = x.resolvedOptions().calendar === cal ? x : null;
    } catch { f = null; }
    intlCache.set(k, f);
  }
  return intlCache.get(k);
}
/** A day number written in another calendar, as text, or null if this browser does not know that calendar. */
export function worldDateText(jdn, cal) {
  const f = intlFormat(cal, { dateStyle: "long" }, "long");
  return f ? f.format(jdnToDate(jdn)) : null;
}
/** The numbers of a day in another calendar ({ y, m, d } as the browser reports them), or null. */
export function worldDateParts(jdn, cal) {
  const f = intlFormat(cal, { year: "numeric", month: "numeric", day: "numeric" }, "num");
  if (!f) return null;
  const o = {};
  for (const p of f.formatToParts(jdnToDate(jdn))) if (p.type === "year" || p.type === "month" || p.type === "day" || p.type === "relatedYear") o[p.type] = p.value;
  return { y: Number(o.year ?? o.relatedYear), m: Number(o.month), d: Number(o.day) };
}
// Calendars whose months are plain numbers, with the usual gap between their year number and the Gregorian one.
export const REVERSIBLE = { persian: { name: "Persian (Solar Hijri)", offset: 621 }, indian: { name: "Indian National (Saka)", offset: 78 }, buddhist: { name: "Buddhist era", offset: -543 }, coptic: { name: "Coptic", offset: 283 }, ethiopic: { name: "Ethiopian", offset: 8 }, roc: { name: "Minguo", offset: 1911 } };
/** The day number of a date written in one of the REVERSIBLE calendars, or null if there is no such date. */
export function worldToJdn(cal, y, m, d) {
  const info = REVERSIBLE[cal];
  if (!info || !intlFormat(cal, { year: "numeric", month: "numeric", day: "numeric" }, "num")) return null;
  const start = gregToJdn(y + info.offset - 1, 1, 1);
  for (let j = start; j < start + 800; j++) {
    const p = worldDateParts(j, cal);
    if (p && p.y === y && p.m === m && p.d === d) return j;
  }
  return null;
}

// ---------------------------------------------------------------------------------------------------------------
// Sun and Moon for the panchang
// ---------------------------------------------------------------------------------------------------------------
// Moon longitude: the main terms of Meeus' series, in degrees. D, M, M' and F are the Moon's mean elongation, the Sun's
// anomaly, the Moon's anomaly and its distance from its node.
const MOON_TERMS = [
  [6288774, 0, 0, 1, 0], [1274027, 2, 0, -1, 0], [658314, 2, 0, 0, 0], [213618, 0, 0, 2, 0], [-185116, 0, 1, 0, 0], [-114332, 0, 0, 0, 2],
  [58793, 2, 0, -2, 0], [57066, 2, -1, -1, 0], [53322, 2, 0, 1, 0], [45758, 2, -1, 0, 0], [-40923, 0, 1, -1, 0], [-34720, 1, 0, 0, 0],
  [-30383, 0, 1, 1, 0], [15327, 2, 0, 0, -2], [-12528, 0, 0, 1, 2], [10980, 0, 0, 1, -2], [10675, 4, 0, -1, 0], [10034, 0, 0, 3, 0],
  [8548, 4, 0, -2, 0], [-7888, 2, 1, -1, 0], [-6766, 2, 1, 0, 0], [-5163, 1, 0, -1, 0], [4987, 1, 1, 0, 0], [4036, 2, -1, 1, 0],
  [3994, 2, 0, 2, 0], [3861, 4, 0, 0, 0], [3665, 2, 0, -3, 0], [-2689, 0, 1, -2, 0], [-2602, 2, 0, -1, 2], [2390, 2, -1, -2, 0],
  [-2348, 1, 0, 1, 0], [2236, 2, -2, 0, 0], [-2120, 0, 1, 2, 0], [-2069, 0, 2, 0, 0], [2048, 2, -2, -1, 0], [-1773, 2, 0, 1, -2],
  [-1595, 2, 0, 0, 2], [1215, 4, -1, -1, 0], [-1110, 0, 0, 2, 2], [-892, 3, 0, -1, 0], [-810, 2, 1, 1, 0], [759, 4, -1, -2, 0],
  [-713, 0, 2, -1, 0], [-700, 2, 2, -1, 0], [691, 2, 1, -2, 0], [596, 2, -1, 0, -2], [549, 4, 0, 1, 0], [537, 0, 0, 4, 0],
  [520, 4, -1, 0, 0], [-487, 1, 0, -2, 0], [-399, 2, 1, 0, -2], [-381, 0, 0, 2, -2], [351, 1, 1, 1, 0], [-340, 3, 0, -2, 0],
  [330, 4, 0, -3, 0], [327, 2, -1, 2, 0], [-323, 0, 2, 1, 0], [299, 1, 1, -1, 0], [294, 2, 0, 3, 0],
];
/** Tropical longitude of the Moon in degrees, good to about 0.005 degrees. */
export function moonLongitudeFine(date) {
  const T = (julianDay(date) - 2451545) / 36525;
  const L = 218.3164477 + 481267.88123421 * T;
  const D = (297.8501921 + 445267.1114034 * T) * RAD;
  const M = (357.5291092 + 35999.0502909 * T) * RAD;
  const Mp = (134.9633964 + 477198.8675055 * T) * RAD;
  const F = (93.272095 + 483202.0175233 * T) * RAD;
  const E = 1 - 0.002516 * T - 0.0000074 * T * T;
  let sum = 0;
  for (const [c, d, m, mp, f] of MOON_TERMS) {
    const e = m === 0 ? 1 : Math.abs(m) === 1 ? E : E * E;
    sum += c * e * Math.sin(d * D + m * M + mp * Mp + f * F);
  }
  sum += 3958 * Math.sin((119.75 + 131.849 * T) * RAD) + 1962 * Math.sin(L * RAD - F) + 318 * Math.sin((53.09 + 479264.29 * T) * RAD);
  return norm(L + sum / 1e6);
}

const sidSun = (date) => norm(sunLongitude(date) - ayanamsa(date));
const sidMoon = (date) => norm(moonLongitudeFine(date) - ayanamsa(date));
const elongation = (date) => norm(moonLongitudeFine(date) - sunLongitude(date));

// ---------------------------------------------------------------------------------------------------------------
// Sunrise and sunset
// ---------------------------------------------------------------------------------------------------------------
/** Sunrise, solar noon and sunset (Dates) on a local calendar day for a place (east longitude positive). Null at the poles in summer or winter. */
export function sunTimes(y, m, d, lat, lon) {
  const n = gregToJdn(y, m, d) - 2451545;
  const Jstar = n - lon / 360;
  const M = norm(357.5291 + 0.98560028 * Jstar);
  const C = 1.9148 * Math.sin(M * RAD) + 0.02 * Math.sin(2 * M * RAD) + 0.0003 * Math.sin(3 * M * RAD);
  const lambda = norm(M + C + 180 + 102.9372);
  const transit = 2451545 + Jstar + 0.0053 * Math.sin(M * RAD) - 0.0069 * Math.sin(2 * lambda * RAD);
  const sinDec = Math.sin(lambda * RAD) * Math.sin(23.4397 * RAD);
  const cosDec = Math.cos(Math.asin(sinDec));
  const cosH = (Math.sin(-0.833 * RAD) - Math.sin(lat * RAD) * sinDec) / (Math.cos(lat * RAD) * cosDec);
  const toDate = (j) => new Date((j - 2440587.5) * DAY);
  if (cosH > 1 || cosH < -1) return { sunrise: null, noon: toDate(transit), sunset: null };
  const H = Math.acos(cosH) / RAD;
  return { sunrise: toDate(transit - H / 360), noon: toDate(transit), sunset: toDate(transit + H / 360) };
}

// ---------------------------------------------------------------------------------------------------------------
// Panchang
// ---------------------------------------------------------------------------------------------------------------
const TITHI_NAMES = ["Pratipada", "Dwitiya", "Tritiya", "Chaturthi", "Panchami", "Shashthi", "Saptami", "Ashtami", "Navami", "Dashami", "Ekadashi", "Dwadashi", "Trayodashi", "Chaturdashi"];
export const YOGAS = ["Vishkambha", "Priti", "Ayushman", "Saubhagya", "Shobhana", "Atiganda", "Sukarma", "Dhriti", "Shula", "Ganda", "Vriddhi", "Dhruva", "Vyaghata", "Harshana", "Vajra", "Siddhi", "Vyatipata", "Variyana", "Parigha", "Shiva", "Siddha", "Sadhya", "Shubha", "Shukla", "Brahma", "Indra", "Vaidhriti"];
const MOVABLE_KARANAS = ["Bava", "Balava", "Kaulava", "Taitila", "Gara", "Vanija", "Vishti (Bhadra)"];
export const MASAS = ["Chaitra", "Vaishakha", "Jyeshtha", "Ashadha", "Shravana", "Bhadrapada", "Ashwin", "Kartika", "Margashirsha", "Pausha", "Magha", "Phalguna"];
export const VARAS = ["Ravivara", "Somavara", "Mangalavara", "Budhavara", "Guruvara", "Shukravara", "Shanivara"];
const NAK_SIZE = 360 / 27;

/** Tithi number 1 to 30 (1-15 Shukla, 16-30 Krishna) and its name. */
export function tithiInfo(n) {
  const k = ((n - 1) % 15);
  const name = k === 14 ? (n === 15 ? "Purnima" : "Amavasya") : TITHI_NAMES[k];
  return { number: n, inPaksha: k + 1, name, paksha: n <= 15 ? "Shukla" : "Krishna" };
}
export function karanaName(k) {
  if (k === 0) return "Kimstughna";
  if (k === 57) return "Shakuni";
  if (k === 58) return "Chatushpada";
  if (k === 59) return "Naga";
  return MOVABLE_KARANAS[(k - 1) % 7];
}

const nextChange = (fn, unit, from, dir = 1) => {
  const i0 = Math.floor(fn(from) / unit);
  const step = 30 * 60000 * dir;
  let a = from.getTime();
  for (let i = 0; i < 130; i++) {
    const b = a + step;
    if (Math.floor(fn(new Date(b)) / unit) !== i0) {
      let lo = a, hi = b; // lo still inside the unit, hi outside
      for (let k = 0; k < 26; k++) {
        const mid = (lo + hi) / 2;
        if (Math.floor(fn(new Date(mid)) / unit) === i0) lo = mid; else hi = mid;
      }
      return new Date(dir > 0 ? hi : lo);
    }
    a = b;
  }
  return null;
};
const yogaAngle = (date) => norm(sidSun(date) + sidMoon(date));

/** The new moon just before (dir -1) or after (dir 1) an instant. */
export function newMoon(instant, dir = -1) {
  const e = elongation(instant);
  const perDay = 12.1907;
  const days = dir < 0 ? -(e / perDay) : (360 - e) / perDay;
  let guess = instant.getTime() + days * DAY;
  const g = (t) => { const x = elongation(new Date(t)); return x > 180 ? x - 360 : x; };
  let lo = guess - 2 * DAY, hi = guess + 2 * DAY;
  for (let k = 0; k < 45; k++) {
    const mid = (lo + hi) / 2;
    if (g(mid) < 0) lo = mid; else hi = mid;
  }
  let t = (lo + hi) / 2;
  // an edge case: the guess landed on the wrong side of `instant`
  if (dir < 0 && t > instant.getTime()) return newMoon(new Date(instant.getTime() - 20 * DAY), -1);
  if (dir > 0 && t <= instant.getTime()) return newMoon(new Date(instant.getTime() + 20 * DAY), 1);
  return new Date(t);
}

const rashiIndex = (lon) => Math.floor(norm(lon) / 30);

/** The lunar month (amanta, from new moon to new moon) that holds an instant. Adhika when the Sun stays in one sign across it. */
export function lunarMonthAt(instant) {
  const start = newMoon(instant, -1);
  const end = newMoon(new Date(start.getTime() + 1 * DAY), 1);
  const rs = rashiIndex(sidSun(start));
  const re = rashiIndex(sidSun(end));
  return { start, end, index: (rs + 1) % 12, adhika: rs === re };
}

/** Vikram Samvat and Shaka year (Chaitra-based years, as used in North and Central India) for a lunar month. */
export function hinduYears(gy, gm, masaIndex) {
  const before = masaIndex >= 9 && gm <= 4 ? 1 : 0; // Pausha to Phalguna seen early in the Gregorian year belong to the year before
  return { vikram: gy + 57 - before, shaka: gy - 78 - before };
}

/** The anchor moments of a day that festivals are judged at. */
export function dayAnchors(y, m, d, place) {
  const t = sunTimes(y, m, d, place.lat, place.lon);
  if (!t.sunrise) return null;
  const next = addDays({ y, m, d }, 1);
  const tn = sunTimes(next.y, next.m, next.d, place.lat, place.lon);
  const len = t.sunset - t.sunrise;
  return {
    sunrise: t.sunrise, sunset: t.sunset, noon: t.noon,
    forenoon: new Date(t.sunrise.getTime() + 0.35 * len),
    afternoon: new Date(t.sunrise.getTime() + 0.7 * len),
    evening: new Date(t.sunset.getTime() + 20 * 60000),
    midnight: tn.sunrise ? new Date((t.sunset.getTime() + tn.sunrise.getTime()) / 2) : null,
    nextSunrise: tn.sunrise,
  };
}

const RAHU = [8, 2, 7, 5, 6, 4, 3]; // the eighth of the day, by weekday (Sunday first)
const YAMA = [5, 4, 3, 2, 1, 7, 6];
const GULIKA = [7, 6, 5, 4, 3, 2, 1];

/** A full panchang for a civil date at a place { lat, lon }. Instants are real Dates: write them in the place's time zone. */
export function panchang(y, m, d, place) {
  const a = dayAnchors(y, m, d, place);
  if (!a) return null;
  const at = a.sunrise;
  const e = elongation(at);
  const tIdx = Math.floor(e / 12);
  const tithi = { ...tithiInfo(tIdx + 1), ends: nextChange(elongation, 12, at) };
  const moonSid = sidMoon(at);
  const sunSid = sidSun(at);
  const nakIdx = Math.floor(moonSid / NAK_SIZE) % 27;
  const nak = { index: nakIdx, name: NAKSHATRAS[nakIdx], pada: Math.min(4, Math.floor((moonSid - nakIdx * NAK_SIZE) / (NAK_SIZE / 4)) + 1), ends: nextChange(sidMoon, NAK_SIZE, at) };
  const yogaIdx = Math.floor(yogaAngle(at) / NAK_SIZE) % 27;
  const yoga = { index: yogaIdx, name: YOGAS[yogaIdx], ends: nextChange(yogaAngle, NAK_SIZE, at) };
  const k = Math.floor(e / 6) % 60;
  const k1end = nextChange(elongation, 6, at);
  const karana = { index: k, name: karanaName(k), ends: k1end, next: k1end ? karanaName((k + 1) % 60) : null };
  const month = lunarMonthAt(at);
  const wd = weekdayOf(y, m, d);
  const years = hinduYears(y, m, month.index);
  const day = a.sunset - a.sunrise;
  const part = (n) => ({ from: new Date(a.sunrise.getTime() + ((n - 1) * day) / 8), to: new Date(a.sunrise.getTime() + (n * day) / 8) });
  const muhurta = day / 15;
  return {
    sunrise: a.sunrise, sunset: a.sunset, noon: a.noon, nextSunrise: a.nextSunrise,
    weekday: wd, vara: VARAS[wd],
    tithi, nakshatra: nak, yoga, karana,
    month: { name: MASAS[month.index], index: month.index, adhika: month.adhika, start: month.start, end: month.end, purnimanta: MASAS[(month.index + (tIdx >= 15 ? 1 : 0)) % 12] },
    paksha: tIdx < 15 ? "Shukla" : "Krishna",
    vikram: years.vikram, shaka: years.shaka,
    moonRashi: RASHIS[rashiIndex(moonSid)], sunRashi: RASHIS[rashiIndex(sunSid)],
    rahuKalam: part(RAHU[wd]), yamaganda: part(YAMA[wd]), gulika: part(GULIKA[wd]),
    abhijit: wd === 3 ? null : { from: new Date(a.sunrise.getTime() + 7 * muhurta), to: new Date(a.sunrise.getTime() + 8 * muhurta) },
    brahma: { from: new Date(a.sunrise.getTime() - 96 * 60000), to: new Date(a.sunrise.getTime() - 48 * 60000) },
  };
}

// ---------------------------------------------------------------------------------------------------------------
// Hindu festivals
// ---------------------------------------------------------------------------------------------------------------
// month: amanta month (0 = Chaitra). tithi: 1-15 Shukla, 16-30 Krishna (30 = Amavasya). at: the moment of the day the
// tithi is judged at, as the rule for that festival says. offset: days after the matching day.
export const FESTIVALS = [
  { id: "ugadi", name: "Ugadi / Gudi Padwa (Hindu New Year)", month: 0, tithi: 1, at: "sunrise" },
  { id: "ram-navami", name: "Rama Navami", month: 0, tithi: 9, at: "noon" },
  { id: "hanuman-jayanti", name: "Hanuman Jayanti", month: 0, tithi: 15, at: "sunrise" },
  { id: "akshaya-tritiya", name: "Akshaya Tritiya", month: 1, tithi: 3, at: "noon" },
  { id: "buddha-purnima", name: "Buddha Purnima", month: 1, tithi: 15, at: "sunrise" },
  { id: "rath-yatra", name: "Jagannath Rath Yatra", month: 3, tithi: 2, at: "sunrise" },
  { id: "guru-purnima", name: "Guru Purnima", month: 3, tithi: 15, at: "sunrise" },
  { id: "nag-panchami", name: "Nag Panchami", month: 4, tithi: 5, at: "sunrise" },
  { id: "raksha-bandhan", name: "Raksha Bandhan", month: 4, tithi: 15, at: "sunrise" },
  { id: "janmashtami", name: "Krishna Janmashtami", month: 4, tithi: 23, at: "midnight" },
  { id: "ganesh-chaturthi", name: "Ganesh Chaturthi", month: 5, tithi: 4, at: "noon" },
  { id: "navratri", name: "Sharad Navratri begins", month: 6, tithi: 1, at: "sunrise" },
  { id: "dussehra", name: "Dussehra (Vijayadashami)", month: 6, tithi: 10, at: "afternoon" },
  { id: "karwa-chauth", name: "Karwa Chauth", month: 6, tithi: 19, at: "evening" },
  { id: "dhanteras", name: "Dhanteras", month: 6, tithi: 28, at: "evening" },
  { id: "chhoti-diwali", name: "Naraka Chaturdashi (Chhoti Diwali)", month: 6, tithi: 29, at: "sunrise" },
  { id: "diwali", name: "Diwali (Lakshmi Puja)", month: 6, tithi: 30, at: "evening" },
  { id: "govardhan", name: "Govardhan Puja", month: 7, tithi: 1, at: "sunrise" },
  { id: "bhai-dooj", name: "Bhai Dooj", month: 7, tithi: 2, at: "afternoon" },
  { id: "chhath", name: "Chhath Puja (main day)", month: 7, tithi: 6, at: "evening" },
  { id: "dev-uthani", name: "Dev Uthani Ekadashi", month: 7, tithi: 11, at: "sunrise" },
  { id: "kartik-purnima", name: "Kartik Purnima", month: 7, tithi: 15, at: "sunrise" },
  { id: "vasant-panchami", name: "Vasant Panchami", month: 10, tithi: 5, at: "forenoon" },
  { id: "maha-shivaratri", name: "Maha Shivaratri", month: 10, tithi: 29, at: "midnight" },
  { id: "holika-dahan", name: "Holika Dahan", month: 11, tithi: 15, at: "evening" },
  { id: "holi", name: "Holi (Rangwali)", month: 11, tithi: 15, at: "evening", offset: 1 },
];

const tithiNumberAt = (t) => Math.floor(elongation(t) / 12) + 1;

// What each anchor of a day says: its tithi number and its lunar month. Cached per day.
function anchorState(y, m, d, place, cache) {
  const key = `${y}-${m}-${d}`;
  if (cache.has(key)) return cache.get(key);
  const a = dayAnchors(y, m, d, place);
  let out = null;
  if (a) {
    const at = (name) => {
      const t = a[name];
      if (!t) return null;
      const month = lunarMonthAt(t);
      return { tithi: tithiNumberAt(t), month: month.adhika ? null : month.index };
    };
    out = { sunrise: at("sunrise"), forenoon: at("forenoon"), noon: at("noon"), afternoon: at("afternoon"), evening: at("evening"), midnight: at("midnight") };
  }
  cache.set(key, out);
  return out;
}

/** Whether a festival's tithi is the one at its anchor on this day (or was skipped over between the day before and this day). */
function festivalMatches(f, y, m, d, place, cache) {
  const today = anchorState(y, m, d, place, cache)?.[f.at];
  if (!today || today.month == null) return false;
  const prev = addDays({ y, m, d }, -1);
  const yesterday = anchorState(prev.y, prev.m, prev.d, place, cache)?.[f.at];
  const wrap = (t) => ((t - 1 + 30) % 30) + 1;
  const hereOk = today.month === f.month && today.tithi === f.tithi;
  if (hereOk) {
    // the same tithi at the same anchor yesterday: the first day keeps it
    return !(yesterday && yesterday.month === f.month && yesterday.tithi === f.tithi);
  }
  // the tithi was skipped (it started and ended between two anchors): keep it on the day that passed it. The last tithi
  // of a month (30) belongs to the month that has just ended; every other one to this month.
  if (!yesterday || yesterday.tithi !== wrap(f.tithi - 1) || today.tithi !== wrap(f.tithi + 1)) return false;
  return (f.tithi === 30 ? yesterday.month : today.month) === f.month;
}

/** The festivals that fall on a civil date at a place. */
export function festivalsOn(y, m, d, place, cache = new Map()) {
  const out = [];
  for (const f of FESTIVALS) {
    const base = f.offset ? addDays({ y, m, d }, -f.offset) : { y, m, d };
    if (festivalMatches(f, base.y, base.m, base.d, place, cache)) out.push(f);
  }
  return out;
}

/** The day a Sun sign change happens on, as observed in India: ingress during the day counts that day, after sunset the next one. */
export function sankrantiOn(y, m, d, place) {
  const a = dayAnchors(y, m, d, place);
  if (!a) return null;
  const prev = addDays({ y, m, d }, -1);
  const pa = dayAnchors(prev.y, prev.m, prev.d, place);
  if (!pa) return null;
  // the window that belongs to this day: from the previous sunset to this sunset
  const from = pa.sunset, to = a.sunset;
  const r0 = rashiIndex(sidSun(from));
  const r1 = rashiIndex(sidSun(to));
  if (r0 === r1) return null;
  return { rashi: RASHIS[r1], index: r1 };
}

/** A month of Hindu calendar days at a place: tithi and nakshatra at sunrise, markers and festivals. */
export function hinduMonth(y, m, place) {
  const cache = new Map();
  const days = [];
  for (let d = 1; d <= daysInMonth(y, m); d++) {
    const p = panchang(y, m, d, place);
    if (!p) { days.push({ d, weekday: weekdayOf(y, m, d), none: true, festivals: [], marks: [] }); continue; }
    const festivals = festivalsOn(y, m, d, place, cache);
    const marks = [];
    const t = p.tithi.number;
    if (t === 11 || t === 26) marks.push("Ekadashi");
    if (t === 15) marks.push("Purnima");
    if (t === 30) marks.push("Amavasya");
    if (t === 4 || t === 19) marks.push(t === 19 ? "Sankashti Chaturthi" : "Vinayaka Chaturthi");
    const s = sankrantiOn(y, m, d, place);
    if (s) marks.push(s.index === 9 ? "Makar Sankranti" : `${s.rashi[0]} Sankranti`);
    days.push({ d, weekday: p.weekday, tithi: p.tithi, nakshatra: p.nakshatra, month: p.month, paksha: p.paksha, sunrise: p.sunrise, festivals, marks });
  }
  return days;
}

// ---------------------------------------------------------------------------------------------------------------
// Places
// ---------------------------------------------------------------------------------------------------------------
export const PLACES = [
  { id: "delhi", name: "New Delhi, India", lat: 28.6139, lon: 77.209, tz: "Asia/Kolkata" },
  { id: "mumbai", name: "Mumbai, India", lat: 19.076, lon: 72.8777, tz: "Asia/Kolkata" },
  { id: "kolkata", name: "Kolkata, India", lat: 22.5726, lon: 88.3639, tz: "Asia/Kolkata" },
  { id: "chennai", name: "Chennai, India", lat: 13.0827, lon: 80.2707, tz: "Asia/Kolkata" },
  { id: "bengaluru", name: "Bengaluru, India", lat: 12.9716, lon: 77.5946, tz: "Asia/Kolkata" },
  { id: "hyderabad", name: "Hyderabad, India", lat: 17.385, lon: 78.4867, tz: "Asia/Kolkata" },
  { id: "ahmedabad", name: "Ahmedabad, India", lat: 23.0225, lon: 72.5714, tz: "Asia/Kolkata" },
  { id: "pune", name: "Pune, India", lat: 18.5204, lon: 73.8567, tz: "Asia/Kolkata" },
  { id: "jaipur", name: "Jaipur, India", lat: 26.9124, lon: 75.7873, tz: "Asia/Kolkata" },
  { id: "lucknow", name: "Lucknow, India", lat: 26.8467, lon: 80.9462, tz: "Asia/Kolkata" },
  { id: "bhopal", name: "Bhopal, India", lat: 23.2599, lon: 77.4126, tz: "Asia/Kolkata" },
  { id: "jabalpur", name: "Jabalpur, India", lat: 23.1815, lon: 79.9864, tz: "Asia/Kolkata" },
  { id: "varanasi", name: "Varanasi, India", lat: 25.3176, lon: 82.9739, tz: "Asia/Kolkata" },
  { id: "patna", name: "Patna, India", lat: 25.5941, lon: 85.1376, tz: "Asia/Kolkata" },
  { id: "kathmandu", name: "Kathmandu, Nepal", lat: 27.7172, lon: 85.324, tz: "Asia/Kathmandu" },
  { id: "dhaka", name: "Dhaka, Bangladesh", lat: 23.8103, lon: 90.4125, tz: "Asia/Dhaka" },
  { id: "karachi", name: "Karachi, Pakistan", lat: 24.8607, lon: 67.0011, tz: "Asia/Karachi" },
  { id: "dubai", name: "Dubai, UAE", lat: 25.2048, lon: 55.2708, tz: "Asia/Dubai" },
  { id: "singapore", name: "Singapore", lat: 1.3521, lon: 103.8198, tz: "Asia/Singapore" },
  { id: "london", name: "London, UK", lat: 51.5074, lon: -0.1278, tz: "Europe/London" },
  { id: "newyork", name: "New York, USA", lat: 40.7128, lon: -74.006, tz: "America/New_York" },
  { id: "toronto", name: "Toronto, Canada", lat: 43.6532, lon: -79.3832, tz: "America/Toronto" },
  { id: "sydney", name: "Sydney, Australia", lat: -33.8688, lon: 151.2093, tz: "Australia/Sydney" },
  { id: "riyadh", name: "Riyadh, Saudi Arabia", lat: 24.7136, lon: 46.6753, tz: "Asia/Riyadh" },
  { id: "makkah", name: "Makkah, Saudi Arabia", lat: 21.4225, lon: 39.8262, tz: "Asia/Riyadh" },
  { id: "madinah", name: "Madinah, Saudi Arabia", lat: 24.4672, lon: 39.6111, tz: "Asia/Riyadh" },
  { id: "cairo", name: "Cairo, Egypt", lat: 30.0444, lon: 31.2357, tz: "Africa/Cairo" },
  { id: "istanbul", name: "Istanbul, Turkey", lat: 41.0082, lon: 28.9784, tz: "Europe/Istanbul" },
  { id: "lahore", name: "Lahore, Pakistan", lat: 31.5204, lon: 74.3587, tz: "Asia/Karachi" },
  { id: "jakarta", name: "Jakarta, Indonesia", lat: -6.2088, lon: 106.8456, tz: "Asia/Jakarta" },
  { id: "kualalumpur", name: "Kuala Lumpur, Malaysia", lat: 3.139, lon: 101.6869, tz: "Asia/Kuala_Lumpur" },
];
/** The preset that matches a device time zone best (India by default). */
export function defaultPlaceFor(tz) {
  const t = tz === "Asia/Calcutta" ? "Asia/Kolkata" : tz;
  return PLACES.find((p) => p.tz === t) || PLACES[0];
}
