// The Moon: phase, position, rising and setting, eclipses, meetings with planets, and the simple physics of it.
// Positions come from Astronomy Engine (MIT, in lib/vendor). All pure, no network.
import * as A from "../vendor/astronomy-engine.js";
import { DAY, instantAt, localParts, norm } from "./ephem.js";

export const KM_AU = 149597870.7;
export const MOON = { radius: 1737.4, mass: 7.342e22, g: 1.62, meanDist: 384400, synodic: 29.530588853, sidereal: 27.321661, escape: 2.38 };
export const EARTH = { radius: 6371, mass: 5.972e24, g: 9.80665 };
export const SUN = { mass: 1.989e30 };
export const G = 6.6743e-11;
const DEG = 180 / Math.PI;

export const PHASES = ["New Moon", "Waxing Crescent", "First Quarter", "Waxing Gibbous", "Full Moon", "Waning Gibbous", "Last Quarter", "Waning Crescent"];
export const PHASE_EMOJI = ["🌑", "🌒", "🌓", "🌔", "🌕", "🌖", "🌗", "🌘"];
/** The four exact phases get a band of about half a day either side; the rest of the cycle is named in between. */
export function phaseIndex(angle) {
  const a = norm(angle), near = 7;
  for (const q of [0, 90, 180, 270]) if (Math.abs(((a - q + 540) % 360) - 180) <= near) return q / 45;
  return Math.floor(a / 90) * 2 + 1;
}
export const phaseName = (angle) => PHASES[phaseIndex(angle)];
export const litFraction = (angle) => (1 - Math.cos(angle / DEG)) / 2;

export const phaseAngle = (date) => A.MoonPhase(date);
export const distanceKm = (date) => A.EclipticGeoMoon(date).dist * KM_AU;
export const angularSize = (km, radius = MOON.radius) => 2 * Math.asin(radius / km) * DEG; // degrees
export const nextPhase = (target, from) => A.SearchMoonPhase(target, from, 40).date;
export function lastNewMoon(date) {
  let t = A.SearchMoonPhase(0, new Date(date.getTime() - 31 * DAY), 40).date;
  for (;;) {
    const n = A.SearchMoonPhase(0, new Date(t.getTime() + DAY), 40).date;
    if (n > date) return t;
    t = n;
  }
}
export function moonNow(date) {
  const angle = phaseAngle(date), km = distanceKm(date), ill = A.Illumination(A.Body.Moon, date);
  return { angle, name: phaseName(angle), lit: ill.phase_fraction, mag: ill.mag, km, size: angularSize(km), age: (date - lastNewMoon(date)) / DAY, lon: A.EclipticGeoMoon(date).lon, lat: A.EclipticGeoMoon(date).lat };
}
export const libration = (date) => A.Libration(date);

const observer = (at) => new A.Observer(at.lat, at.lon, 0);
export function skyPosition(date, at, body = "Moon") {
  const obs = observer(at), equ = A.Equator(A.Body[body], date, obs, true, true), hor = A.Horizon(date, obs, equ.ra, equ.dec, "normal");
  return { alt: hor.altitude, az: hor.azimuth, ra: equ.ra, dec: equ.dec, km: equ.dist * KM_AU };
}
export const compass = (az) => ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"][Math.round(norm(az) / 22.5) % 16];
/** Midnight to midnight at the place: rise, set and the moment highest in the sky. Any of them can be missing. */
export function moonDayAt(y, m, d, at) {
  const obs = observer(at), start = instantAt(y, m, d, 0, 0, at.tz), end = new Date(start.getTime() + DAY);
  const find = (dir) => { const e = A.SearchRiseSet(A.Body.Moon, obs, dir, start, 1); return e && e.date < end ? e.date : null; };
  const top = A.SearchHourAngle(A.Body.Moon, obs, 0, start);
  const rise = find(+1), set = find(-1), transit = top.time.date < end ? top.time.date : null;
  return { start, rise, set, transit, transitAlt: transit ? top.hor.altitude : null, riseAz: rise ? skyPosition(rise, at).az : null, setAz: set ? skyPosition(set, at).az : null };
}
/** Tonight from noon to noon: each quarter hour, where the Moon and Sun are. */
export function night(y, m, d, at, stepMin = 15) {
  const start = instantAt(y, m, d, 12, 0, at.tz).getTime(), out = [];
  for (let t = start; t <= start + DAY; t += stepMin * 60000) {
    const date = new Date(t);
    out.push({ date, ...skyPosition(date, at), sun: skyPosition(date, at, "Sun").alt });
  }
  return out;
}
export function bestTime(samples) {
  const dark = samples.filter((s) => s.sun < -6 && s.alt > 0);
  return dark.length ? dark.reduce((a, b) => (b.alt > a.alt ? b : a)) : null;
}

export function apsides(from, count) {
  const out = [];
  for (let a = A.SearchLunarApsis(from); out.length < count; a = A.NextLunarApsis(a)) out.push({ date: a.time.date, perigee: a.kind === 0, km: a.dist_km });
  return out;
}
/** Every new (0) or full (180) Moon that falls in a calendar year of the time zone. */
export function phasesInYear(target, year, tz) {
  const out = [];
  let t = new Date(Date.UTC(year - 1, 11, 25));
  for (;;) {
    const date = nextPhase(target, t), p = localParts(date, tz);
    if (p.y > year) return out;
    if (p.y === year) out.push({ date, m: p.m, d: p.d, km: distanceKm(date) });
    t = new Date(date.getTime() + 20 * DAY);
  }
}
export const SUPER_KM = 360000;
/** Months of a year holding two of the given phase: a second full Moon is a blue Moon, a second new Moon a black one. */
export function doubled(list) {
  return list.filter((x, i) => i > 0 && list[i - 1].m === x.m);
}

export function lunarEclipses(from, count) {
  const out = [];
  for (let e = A.SearchLunarEclipse(from); out.length < count; e = A.NextLunarEclipse(e.peak)) out.push({ date: e.peak.date, kind: e.kind, penumbral: 2 * e.sd_penum, partial: 2 * e.sd_partial, total: 2 * e.sd_total, obscuration: e.obscuration });
  return out;
}
export function solarEclipses(from, at, count) {
  const obs = observer(at), out = [];
  for (let e = A.SearchLocalSolarEclipse(from, obs); out.length < count; e = A.NextLocalSolarEclipse(e.peak.time, obs)) out.push({ date: e.peak.time.date, kind: e.kind, start: e.partial_begin.time.date, end: e.partial_end.time.date, alt: e.peak.altitude, obscuration: e.obscuration });
  return out;
}

export const PLANETS = ["Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune"];
const STARS = { Aldebaran: [4.59868, 16.5093, 65], Regulus: [10.13953, 11.9672, 79], Spica: [13.41989, -11.1613, 250], Antares: [16.49013, -26.432, 550] };
export const TARGETS = [...PLANETS, ...Object.keys(STARS)];
function bodyOf(name) {
  if (!STARS[name]) return A.Body[name];
  const [ra, dec, ly] = STARS[name];
  A.DefineStar(A.Body.Star1, ra, dec, ly);
  return A.Body.Star1;
}
export function separation(name, date) {
  const body = bodyOf(name);
  return A.AngleBetween(A.GeoVector(A.Body.Moon, date, true), A.GeoVector(body, date, true));
}
function lowest(fn, lo, hi, steps = 40) {
  for (let i = 0; i < steps; i++) { const a = lo + (hi - lo) / 3, b = hi - (hi - lo) / 3; if (fn(a) < fn(b)) hi = b; else lo = a; }
  return (lo + hi) / 2;
}
/** The next close passes of the Moon by a planet or bright star, seen from the Earth's centre. */
export function conjunctions(name, from, count) {
  const out = [], at = (t) => separation(name, new Date(t)), step = DAY;
  let t = from.getTime(), a = at(t), b = at(t + step);
  for (let i = 0; i < 4000 && out.length < count; i++) {
    const c = at(t + 2 * step);
    if (b <= a && b < c) { const m = lowest(at, t, t + 2 * step); out.push({ date: new Date(m), sep: at(m), name }); }
    t += step; a = b; b = c;
  }
  return out;
}
/** Times the Moon covers a planet or star as seen from one place. Looks through the next `passes` meetings. */
export function occultations(name, from, at, passes = 30) {
  const obs = observer(at), out = [];
  const apart = (t) => {
    const date = new Date(t), body = bodyOf(name), m = A.Equator(A.Body.Moon, date, obs, true, true), s = A.Equator(body, date, obs, true, true);
    return { sep: A.AngleBetween(m.vec, s.vec), radius: angularSize(m.dist * KM_AU) / 2 };
  };
  for (const c of conjunctions(name, from, passes)) {
    if (c.sep > 1.6) continue;
    const t = lowest((x) => apart(x).sep, c.date.getTime() - DAY / 3, c.date.getTime() + DAY / 3), got = apart(t);
    if (got.sep < got.radius) out.push({ date: new Date(t), name, alt: skyPosition(new Date(t), at).alt, sun: skyPosition(new Date(t), at, "Sun").alt });
  }
  return out;
}

// Named places on the near side: name, kind, latitude, longitude (east positive), width in km, what to look for.
export const FEATURES = [
  ["Tycho", "crater", -43.3, -11.4, 85, "Bright rays that reach across the face at full Moon."],
  ["Copernicus", "crater", 9.6, -20.1, 93, "Terraced walls and a central peak."],
  ["Kepler", "crater", 8.1, -38.0, 32, "A small crater with a wide splash of rays."],
  ["Aristarchus", "crater", 23.7, -47.4, 40, "The brightest spot on the near side."],
  ["Plato", "crater", 51.6, -9.3, 101, "A dark, smooth floor inside a ring."],
  ["Clavius", "crater", -58.4, -14.4, 231, "A huge walled plain with an arc of small craters."],
  ["Ptolemaeus", "crater", -9.3, -1.9, 154, "An old, flooded ring near the centre."],
  ["Theophilus", "crater", -11.4, 26.4, 99, "Deep, with a triple central peak."],
  ["Langrenus", "crater", -8.9, 60.9, 132, "A sharp crater near the eastern edge."],
  ["Grimaldi", "crater", -5.2, -68.6, 173, "A very dark floor near the western edge."],
  ["Mare Imbrium", "sea", 32.8, -15.6, 1146, "The great round sea of rains."],
  ["Mare Serenitatis", "sea", 28.0, 17.5, 674, "The sea of serenity, with a fine ridge."],
  ["Mare Tranquillitatis", "sea", 8.5, 31.4, 873, "Where Apollo 11 landed."],
  ["Mare Crisium", "sea", 17.0, 59.1, 556, "An oval sea on its own near the eastern edge."],
  ["Mare Fecunditatis", "sea", -7.8, 51.3, 909, "The sea of fertility."],
  ["Mare Nectaris", "sea", -15.2, 35.5, 339, "A small round sea in the south-east."],
  ["Mare Nubium", "sea", -21.3, -16.6, 715, "Home of the Straight Wall."],
  ["Mare Humorum", "sea", -24.4, -38.6, 389, "A small round sea in the south-west."],
  ["Oceanus Procellarum", "sea", 18.4, -57.4, 2568, "The largest dark plain, the ocean of storms."],
  ["Montes Apenninus", "mountains", 18.9, -3.7, 600, "A curved mountain chain with long shadows."],
  ["Vallis Alpes", "valley", 48.5, 3.2, 166, "A straight valley cut through the Alps."],
  ["Rupes Recta", "fault", -22.1, -7.8, 110, "The Straight Wall, best a day after first quarter."],
  ["Apollo 11 site", "landing", 0.67, 23.47, 1, "First people on the Moon, 20 July 1969."],
  ["Apollo 15 site", "landing", 26.13, 3.63, 1, "Beside Hadley Rille, July 1971."],
  ["Apollo 17 site", "landing", 20.19, 30.77, 1, "The last crewed landing, December 1972."],
].map(([name, kind, lat, lon, km, note]) => ({ name, kind, lat, lon, km, note }));
/** The longitude on the Moon with the Sun overhead: 180 at new Moon, +90 at first quarter, 0 at full. */
export const subsolarLon = (angle) => ((180 - norm(angle) + 540) % 360) - 180;
export const sunHeight = (lat, lon, angle) => Math.asin(Math.cos(lat / DEG) * Math.cos((lon - subsolarLon(angle)) / DEG)) * DEG;

export const weightOnMoon = (kg) => (kg * MOON.g) / EARTH.g;
export const jump = (cm, g) => { const h = (cm / 100) * (EARTH.g / g); return { height: h, air: 2 * Math.sqrt((2 * h) / g) }; };
export const gravity = (mass, radiusKm) => (G * mass) / (radiusKm * 1000) ** 2;
export const escapeSpeed = (mass, radiusKm) => Math.sqrt((2 * G * mass) / (radiusKm * 1000)) / 1000; // km/s
export const orbitDays = (km, mass = EARTH.mass, small = MOON.mass) => (2 * Math.PI * Math.sqrt((km * 1000) ** 3 / (G * (mass + small)))) / 86400;
/** The stretch across a body of this radius from a mass this far away, in m/s². */
export const tidal = (mass, km, radiusKm = EARTH.radius) => (2 * G * mass * radiusKm * 1000) / (km * 1000) ** 3;
export function impact(diameterM, density, kmPerS) {
  const mass = (Math.PI / 6) * diameterM ** 3 * density, joules = 0.5 * mass * (kmPerS * 1000) ** 2;
  // A rough crater width on the Moon from the energy (Gault's scaling for loose ground).
  const crater = 0.0152 * joules ** 0.29;
  return { mass, joules, tons: joules / 4.184e9, crater };
}
export function telescope(focal, eyepiece, afov, aperture, sizeDeg) {
  const power = focal / eyepiece, field = afov / power;
  return { power, field, fill: sizeDeg / field, pupil: aperture / power, max: 2 * aperture };
}
export const fieldOfView = (sensorMm, focalMm) => 2 * Math.atan(sensorMm / (2 * focalMm)) * DEG;
export const BRIGHT = { full: ["Full Moon", 0], gibbous: ["Gibbous", 1], quarter: ["Quarter (half)", 2], crescent: ["Thin crescent", 3], eclipse: ["Total lunar eclipse", 11] };
/** The "Looney 11" rule: f/11 and one over the ISO for a full Moon, with a stop more light for each thinner phase. */
export const moonShutter = (fstop, iso, stops) => ((fstop / 11) ** 2 * 2 ** stops) / iso;
export const shutterText = (s) => (s >= 0.5 ? `${Number(s.toFixed(1))} s` : `1/${Math.round(1 / s).toLocaleString("en-US")} s`);
