// Where the planets are, for the chart tools. Planet, Sun and Moon positions come from Astronomy Engine (MIT licence,
// kept in lib/vendor), good to about a minute of arc. This file turns them into what a chart needs: ecliptic longitudes
// of date, the rising degree, houses, aspects, and the moments when something becomes exact. All pure, no network.
import * as A from "../vendor/astronomy-engine.js";

export const DAY = 86400000;
const RAD = Math.PI / 180;
export const norm = (x) => ((x % 360) + 360) % 360;
/** The signed gap from b to a, from -180 to 180. */
export const gap = (a, b) => { const g = norm(a - b); return g > 180 ? g - 360 : g; };
const sin = (x) => Math.sin(x * RAD), cos = (x) => Math.cos(x * RAD), tan = (x) => Math.tan(x * RAD);
const asin = (x) => Math.asin(Math.max(-1, Math.min(1, x))) / RAD, atan2 = (y, x) => norm(Math.atan2(y, x) / RAD);

export const PLANETS = ["Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune", "Pluto"];
export const POINTS = [...PLANETS, "North Node", "Lilith"];
export const GLYPH = { Sun: "☉", Moon: "☽", Mercury: "☿", Venus: "♀", Mars: "♂", Jupiter: "♃", Saturn: "♄", Uranus: "♅", Neptune: "♆", Pluto: "♇", "North Node": "☊", "South Node": "☋", Lilith: "⚸", Rahu: "☊", Ketu: "☋", Ascendant: "AC", Midheaven: "MC" };
export const SIGN_NAMES = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];

const T = (date) => (date.getTime() / DAY + 2440587.5 - 2451545) / 36525;
// Searches ask for the same moments again and again, so recent answers are kept.
const seen = new Map();
/** The tropical ecliptic longitude of date of a planet or point. Nodes and Lilith are the mean ones. */
export function lon(body, date) {
  const key = `${body}${+date}`;
  let v = seen.get(key);
  if (v === undefined) { if (seen.size > 60000) seen.clear(); seen.set(key, v = position(body, date)); }
  return v;
}
function position(body, date) {
  const t = T(date);
  if (body === "North Node" || body === "Rahu") return norm(125.0445479 - 1934.1362891 * t + 0.0020754 * t * t);
  if (body === "South Node" || body === "Ketu") return norm(position("Rahu", date) + 180);
  if (body === "Lilith") return norm(263.3532465 + 4069.0137287 * t - 0.01032 * t * t);
  if (body === "Sun") return A.SunPosition(date).elon;
  if (body === "Moon") return A.EclipticGeoMoon(date).lon;
  const v = A.GeoVector(A.Body[body], date, true);
  return norm(A.SphereFromVector(A.RotateVector(A.Rotation_EQJ_ECT(date), v)).lon);
}
/** Degrees a day; below zero means retrograde. */
export const speed = (body, date) => gap(lon(body, new Date(date.getTime() + DAY / 4)), lon(body, new Date(date.getTime() - DAY / 4))) * 2;
/** Mean Lahiri ayanamsa, the one most Indian almanacs use. */
export const lahiri = (date) => { const t = T(date); return 23.853 + 1.396971 * t + 0.000309 * t * t; };
export const sidLon = (body, date) => norm(lon(body, date) - lahiri(date));

// ─── Writing positions ────────────────────────────────────────────────────────
export const signOf = (x) => Math.floor(norm(x) / 30) % 12;
export function dms(x) {
  let m = Math.floor((norm(x) % 30) * 60 + 1e-7);
  if (m >= 1800) m = 1799;
  return `${Math.floor(m / 60)}°${String(m % 60).padStart(2, "0")}'`;
}
export const place = (x, names = SIGN_NAMES) => `${dms(x)} ${names[signOf(x)]}`;

// ─── Time in a place ──────────────────────────────────────────────────────────
const fmtCache = new Map();
function zoneParts(date, tz) {
  if (!fmtCache.has(tz)) fmtCache.set(tz, new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric", era: "short" }));
  const o = {};
  for (const p of fmtCache.get(tz).formatToParts(date)) if (p.type !== "literal") o[p.type] = p.type === "era" ? p.value : Number(p.value);
  return { y: o.year, m: o.month, d: o.day, hh: o.hour, mm: o.minute, ss: o.second };
}
export const localParts = zoneParts;
export const utc = (y, m, d, hh = 0, mm = 0) => { const t = new Date(Date.UTC(2000, m - 1, d, hh, mm)); t.setUTCFullYear(y, m - 1, d); return t; };
export const zoneOffset = (date, tz) => { const p = zoneParts(date, tz); return (utc(p.y, p.m, p.d, p.hh, p.mm).getTime() + p.ss * 1000 - Math.floor(date.getTime() / 1000) * 1000) / 60000; };
/** The instant of a wall-clock time in a time zone, with the summer time rules in force on that day. */
export function instantAt(y, m, d, hh, mm, tz) {
  const wall = utc(y, m, d, hh, mm).getTime();
  let t = wall;
  for (let i = 0; i < 3; i++) t = wall - zoneOffset(new Date(t), tz) * 60000;
  return new Date(t);
}
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const dayText = (date, tz) => { const p = zoneParts(date, tz); return `${p.d} ${MON[p.m - 1]} ${p.y}`; };
export const clock = (date, tz) => { const p = zoneParts(new Date(date.getTime() + 30000), tz); return `${String(p.hh).padStart(2, "0")}:${String(p.mm).padStart(2, "0")}`; };
export const when = (date, tz) => { const r = new Date(date.getTime() + 30000); return `${dayText(r, tz)}, ${clock(date, tz)}`; };

// ─── The rising degree and houses ─────────────────────────────────────────────
export const obliquity = (date) => 23.4392911 - 0.0130042 * T(date);
export const ramc = (date, east) => norm(A.SiderealTime(date) * 15 + east);
const raToLon = (ra, e) => atan2(sin(ra), cos(ra) * cos(e));
export function anglesFrom(theta, lat, e) {
  const mc = raToLon(theta, e);
  let asc = atan2(cos(theta), -(sin(theta) * cos(e) + tan(lat) * sin(e)));
  if (norm(asc - mc) > 180) asc = norm(asc + 180);
  return { asc, mc };
}
export const angles = (date, lat, east) => anglesFrom(ramc(date, east), lat, obliquity(date));
export const HOUSE_SYSTEMS = [["placidus", "Placidus"], ["whole", "Whole sign"], ["equal", "Equal house"], ["porphyry", "Porphyry"]];
export function housesFrom(theta, lat, e, system = "placidus") {
  const { asc, mc } = anglesFrom(theta, lat, e);
  if (system === "whole") return Array.from({ length: 12 }, (_, i) => norm(signOf(asc) * 30 + i * 30));
  if (system === "equal") return Array.from({ length: 12 }, (_, i) => norm(asc + i * 30));
  const c = new Array(12);
  c[0] = asc; c[9] = mc; c[6] = norm(asc + 180); c[3] = norm(mc + 180);
  if (system === "porphyry") {
    const q1 = norm(asc - mc) / 3, q2 = norm(mc + 180 - asc) / 3;
    c[10] = norm(mc + q1); c[11] = norm(mc + 2 * q1); c[1] = norm(asc + q2); c[2] = norm(asc + 2 * q2);
  } else {
    if (Math.abs(lat) > 90 - e) throw new Error("Placidus houses do not exist this close to the pole. Choose whole sign or equal houses.");
    const cusp = (base, f) => {
      let ra = theta + base;
      for (let i = 0; i < 60; i++) { const dec = asin(sin(e) * sin(raToLon(ra, e))); ra = theta + base + f * asin(tan(lat) * tan(dec)); }
      return raToLon(ra, e);
    };
    c[10] = cusp(30, 1 / 3); c[11] = cusp(60, 2 / 3); c[1] = cusp(120, 2 / 3); c[2] = cusp(150, 1 / 3);
  }
  for (const [a, b] of [[10, 4], [11, 5], [1, 7], [2, 8]]) c[b] = norm(c[a] + 180);
  return c;
}
export const houses = (date, lat, east, system) => housesFrom(ramc(date, east), lat, obliquity(date), system);
export function houseOf(x, cusps) {
  for (let i = 0; i < 12; i++) if (norm(x - cusps[i]) < norm(cusps[(i + 1) % 12] - cusps[i])) return i + 1;
  return 12;
}

// ─── Aspects ──────────────────────────────────────────────────────────────────
export const ASPECTS = [
  { name: "Conjunction", angle: 0, orb: 8, glyph: "☌", tone: "joins", kind: "mix" },
  { name: "Sextile", angle: 60, orb: 5, glyph: "⚹", tone: "helps", kind: "soft" },
  { name: "Square", angle: 90, orb: 7, glyph: "□", tone: "pushes against", kind: "hard" },
  { name: "Trine", angle: 120, orb: 7, glyph: "△", tone: "flows with", kind: "soft" },
  { name: "Opposition", angle: 180, orb: 8, glyph: "☍", tone: "pulls against", kind: "hard" },
];
export function aspectOf(a, b, scale = 1) {
  const d = Math.abs(gap(a, b));
  for (const x of ASPECTS) if (Math.abs(d - x.angle) <= x.orb * scale) return { ...x, off: Math.abs(d - x.angle) };
  return null;
}
/** Every aspect inside one list of positions, or between two lists. */
export function aspectsIn(list, other = null, scale = 1) {
  const out = [];
  list.forEach((p, i) => (other || list).forEach((q, j) => {
    if (!other && j <= i) return;
    const x = aspectOf(p.lon, q.lon, scale);
    if (x) out.push({ a: p.name, b: q.name, ...x });
  }));
  return out.sort((p, q) => p.off - q.off);
}

// ─── Finding moments ──────────────────────────────────────────────────────────
/** Every moment between two dates when fn (a signed gap in degrees) passes zero. */
export function crossings(fn, from, to, step) {
  const out = [];
  let a = from.getTime(), fa = fn(new Date(a));
  while (a < to.getTime()) {
    const b = Math.min(a + step, to.getTime()), fb = fn(new Date(b));
    if ((fa < 0) !== (fb < 0) && Math.abs(fa - fb) < 180) {
      let lo = a, hi = b;
      const up = fa < 0;
      for (let k = 0; k < 32 && hi - lo > 1000; k++) { const mid = (lo + hi) / 2; if ((fn(new Date(mid)) < 0) === up) lo = mid; else hi = mid; }
      out.push({ date: new Date(hi), up });
    }
    a = b; fa = fb;
  }
  return out;
}
export const STEP = { Moon: DAY / 4, Sun: 2 * DAY, Mercury: DAY, Venus: DAY, Mars: 2 * DAY, Jupiter: 4 * DAY, Saturn: 5 * DAY, Uranus: 6 * DAY, Neptune: 6 * DAY, Pluto: 6 * DAY, "North Node": 10 * DAY, Lilith: 5 * DAY };
/** When a body stands at a degree. */
export const atDegree = (body, target, from, to, f = lon) => crossings((d) => gap(f(body, d), target), from, to, STEP[body] || DAY);
/** When a body turns retrograde (up false) or direct (up true). */
export const stations = (body, from, to) => crossings((d) => speed(body, d), from, to, 3 * DAY);
/** When a body enters a new sign, as { date, sign, back }. */
export function ingresses(body, from, to, f = lon) {
  const out = [], step = STEP[body] || DAY;
  let a = from.getTime(), sa = signOf(f(body, new Date(a)));
  while (a < to.getTime()) {
    const b = Math.min(a + step, to.getTime()), sb = signOf(f(body, new Date(b)));
    if (sb !== sa) {
      let lo = a, hi = b;
      for (let k = 0; k < 32 && hi - lo > 1000; k++) { const mid = (lo + hi) / 2; if (signOf(f(body, new Date(mid))) === sa) lo = mid; else hi = mid; }
      out.push({ date: new Date(hi), sign: sb, back: (sb + 1) % 12 === sa });
    }
    a = b; sa = sb;
  }
  return out;
}
const sunMoon = (d) => norm(lon("Moon", d) - lon("Sun", d));
export const elong = sunMoon;
export const PHASE_NAMES = ["New Moon", "First Quarter", "Full Moon", "Last Quarter"];
export function moonQuarters(from, to) {
  return [0, 90, 180, 270].flatMap((t, i) => crossings((d) => gap(sunMoon(d), t), from, to, DAY).filter((x) => x.up).map((x) => ({ date: x.date, name: PHASE_NAMES[i], i }))).sort((a, b) => a.date - b.date);
}
export function eclipses(from, to) {
  const out = [];
  for (let e = A.SearchLunarEclipse(from); e.peak.date < to; e = A.NextLunarEclipse(e.peak)) out.push({ date: e.peak.date, body: "Moon", kind: e.kind });
  for (let e = A.SearchGlobalSolarEclipse(from); e.peak.date < to; e = A.NextGlobalSolarEclipse(e.peak)) out.push({ date: e.peak.date, body: "Sun", kind: e.kind, lat: e.latitude, lon: e.longitude });
  return out.sort((a, b) => a.date - b.date);
}
/** Sunrise and sunset on a civil day at a place, as real Dates (null near the poles). */
export function sunDay(y, m, d, at) {
  const obs = new A.Observer(at.lat, at.lon, 0), start = instantAt(y, m, d, 0, 0, at.tz);
  const rise = A.SearchRiseSet(A.Body.Sun, obs, +1, start, 1), set = rise && A.SearchRiseSet(A.Body.Sun, obs, -1, rise, 1), next = set && A.SearchRiseSet(A.Body.Sun, obs, +1, set, 1);
  if (!rise || !set || !next) throw new Error("The Sun does not rise and set on this day at this place.");
  return { rise: rise.date, set: set.date, next: next.date };
}
/** The next moonrise and moonset after a moment, or null when there is none within a day. */
export function moonDay(from, at) {
  const obs = new A.Observer(at.lat, at.lon, 0), go = (dir) => A.SearchRiseSet(A.Body.Moon, obs, dir, from, 1.1)?.date || null;
  return { rise: go(+1), set: go(-1) };
}
/** Clock time minus sundial time in minutes at a longitude: what true solar time corrects for. */
export function solarShift(date, east, tz) {
  const ra = A.Equator(A.Body.Sun, date, new A.Observer(0, east, 0), true, true).ra;
  const hour = (((A.SiderealTime(date) + east / 15 - ra + 12) % 24) + 24) % 24;
  const p = localParts(date, tz);
  let diff = hour * 60 - (p.hh * 60 + p.mm);
  if (diff > 720) diff -= 1440;
  if (diff < -720) diff += 1440;
  return diff;
}
