// Islamic tools for QubitTools: prayer times, Qibla direction and zakat. Everything is worked out from the date and the
// place you give, in the browser. Prayer times follow the usual astronomical method (as in the PrayTimes library): they
// agree with a printed timetable to within a minute or two, and local mosques may add a few minutes of caution.
import { gregToJdn } from "./calendars.js";

const RAD = Math.PI / 180;
const sin = (d) => Math.sin(d * RAD);
const cos = (d) => Math.cos(d * RAD);
const tan = (d) => Math.tan(d * RAD);
const acos = (x) => Math.acos(x) / RAD;
const arccot = (x) => Math.atan(1 / x) / RAD;
const fix = (a, b) => ((a % b) + b) % b;

// ---------------------------------------------------------------------------------------------------------------
// Sun position (declination and equation of time), about a minute of accuracy
// ---------------------------------------------------------------------------------------------------------------
function sunPosition(jd) {
  const D = jd - 2451545.0;
  const g = fix(357.529 + 0.98560028 * D, 360);
  const q = fix(280.459 + 0.98564736 * D, 360);
  const L = fix(q + 1.915 * sin(g) + 0.02 * sin(2 * g), 360);
  const e = 23.439 - 0.00000036 * D;
  const RA = fix(Math.atan2(cos(e) * sin(L), cos(L)) / RAD, 360) / 15;
  let eqt = q / 15 - RA;
  eqt = fix(eqt + 12, 24) - 12;
  return { decl: Math.asin(sin(e) * sin(L)) / RAD, eqt };
}

// ---------------------------------------------------------------------------------------------------------------
// Prayer times
// ---------------------------------------------------------------------------------------------------------------
export const PRAYER_METHODS = [
  { id: "mwl", name: "Muslim World League", fajr: 18, isha: 17, note: "Common in Europe, the Far East and parts of America." },
  { id: "isna", name: "Islamic Society of North America", fajr: 15, isha: 15, note: "Common in the USA and Canada." },
  { id: "egypt", name: "Egyptian General Authority of Survey", fajr: 19.5, isha: 17.5, note: "Common in Africa, Syria, Lebanon and Malaysia." },
  { id: "makkah", name: "Umm al-Qura, Makkah", fajr: 18.5, ishaMinutes: 90, ishaRamadan: 120, note: "Used in Saudi Arabia. Isha is 90 minutes after Maghrib (120 in Ramadan)." },
  { id: "karachi", name: "University of Islamic Sciences, Karachi", fajr: 18, isha: 18, note: "Common in Pakistan, India, Bangladesh and Afghanistan." },
  { id: "singapore", name: "MUIS, Singapore", fajr: 20, isha: 18, note: "Used in Singapore and nearby countries." },
  { id: "kuwait", name: "Kuwait", fajr: 18, isha: 17.5, note: "Used in Kuwait." },
];
export const ASR_SCHOOLS = [
  { id: "standard", name: "Shafi, Maliki, Hanbali (shadow = 1x)", factor: 1 },
  { id: "hanafi", name: "Hanafi (shadow = 2x)", factor: 2 },
];

/**
 * Prayer times for a civil date at a place. Returns real Dates (write them in the place's time zone), or null where the
 * Sun does not rise or set. Fajr and Isha use the angle-based night rule where the twilight angle is never reached.
 */
export function prayerTimes(y, m, d, place, { method = "mwl", school = "standard", ramadan = false } = {}) {
  const meth = PRAYER_METHODS.find((x) => x.id === method) || PRAYER_METHODS[0];
  const factor = (ASR_SCHOOLS.find((x) => x.id === school) || ASR_SCHOOLS[0]).factor;
  const { lat, lon } = place;
  const jd0 = gregToJdn(y, m, d) - 0.5; // Julian date at 00:00 UT of the day

  let noon = 12 - lon / 15;
  for (let i = 0; i < 3; i++) noon = 12 - lon / 15 - sunPosition(jd0 + noon / 24).eqt;
  const decl = (t) => sunPosition(jd0 + t / 24).decl;

  // hours after (+) or before (-) solar noon when the Sun is `depression` degrees below the horizon
  const hourAngle = (depression, t) => {
    const dd = decl(t);
    const v = (-sin(depression) - sin(dd) * sin(lat)) / (cos(dd) * cos(lat));
    return v < -1 || v > 1 ? NaN : acos(v) / 15;
  };
  const at = (depression, sign) => {
    let t = noon + sign * 6;
    for (let i = 0; i < 3; i++) { const h = hourAngle(depression, t); if (Number.isNaN(h)) return NaN; t = noon + sign * h; }
    return t;
  };
  const asrDepression = () => -arccot(factor + tan(Math.abs(lat - decl(noon + 3))));

  const sunrise = at(0.833, -1);
  const sunset = at(0.833, 1);
  if (Number.isNaN(sunrise) || Number.isNaN(sunset)) return null;
  let fajr = at(meth.fajr, -1);
  let isha = meth.ishaMinutes ? sunset + (ramadan ? meth.ishaRamadan : meth.ishaMinutes) / 60 : at(meth.isha, 1);
  const asr = at(asrDepression(), 1);

  const nightHours = 24 - (sunset - sunrise);
  const fajrLimit = (meth.fajr / 60) * nightHours;
  if (Number.isNaN(fajr) || sunrise - fajr > fajrLimit) fajr = sunrise - fajrLimit;
  if (!meth.ishaMinutes) {
    const ishaLimit = (meth.isha / 60) * nightHours;
    if (Number.isNaN(isha) || isha - sunset > ishaLimit) isha = sunset + ishaLimit;
  }
  const toDate = (h) => new Date(Date.UTC(y, m - 1, d) + h * 3600000);
  return {
    fajr: toDate(fajr), sunrise: toDate(sunrise), dhuhr: toDate(noon), asr: toDate(asr), maghrib: toDate(sunset), isha: toDate(isha),
    midnight: toDate(sunset + nightHours / 2), lastThird: toDate(sunset + (nightHours * 2) / 3),
    noonUT: noon, declination: decl(noon),
  };
}

// ---------------------------------------------------------------------------------------------------------------
// Qibla
// ---------------------------------------------------------------------------------------------------------------
export const KAABA = { lat: 21.422487, lon: 39.826206 };
/** Compass bearing (degrees clockwise from true north) and distance in km along the shortest path to the Kaaba. */
export function qibla(lat, lon) {
  const p1 = lat * RAD, p2 = KAABA.lat * RAD, dl = (KAABA.lon - lon) * RAD;
  const y = Math.sin(dl) * Math.cos(p2);
  const x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl);
  const bearing = fix((Math.atan2(y, x) / RAD), 360);
  const a = Math.sin((p2 - p1) / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
  const km = 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(a)));
  return { bearing, km };
}
const POINTS = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
export const compassPoint = (deg) => POINTS[Math.round(fix(deg, 360) / 22.5) % 16];

// ---------------------------------------------------------------------------------------------------------------
// Zakat
// ---------------------------------------------------------------------------------------------------------------
export const NISAB_GOLD_GRAMS = 87.48; // 7.5 tola
export const NISAB_SILVER_GRAMS = 612.36; // 52.5 tola
export const ZAKAT_RATE = 0.025;
/**
 * Zakat on wealth held for a lunar year. Amounts are plain numbers in your own currency; gold and silver are grams and
 * are valued at the per-gram prices you give. `basis` is "silver" or "gold" for the nisab (the threshold).
 */
export function zakat({ cash = 0, bank = 0, gold = 0, silver = 0, investments = 0, business = 0, owedToYou = 0, debts = 0, goldPrice = 0, silverPrice = 0, basis = "silver" } = {}) {
  const n = (v) => (Number.isFinite(v) && v > 0 ? v : 0);
  const goldValue = n(gold) * n(goldPrice), silverValue = n(silver) * n(silverPrice);
  const assets = n(cash) + n(bank) + goldValue + silverValue + n(investments) + n(business) + n(owedToYou);
  const net = Math.max(0, assets - n(debts));
  const nisab = basis === "gold" ? NISAB_GOLD_GRAMS * n(goldPrice) : NISAB_SILVER_GRAMS * n(silverPrice);
  const nisabKnown = nisab > 0;
  const due = nisabKnown && net >= nisab ? net * ZAKAT_RATE : 0;
  return { assets, net, nisab, nisabKnown, goldValue, silverValue, due, aboveNisab: nisabKnown && net >= nisab };
}
