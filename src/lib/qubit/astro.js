// Astrology helpers for QubitTools: sun signs, Chinese zodiac, Vedic moon sign, moon phase and sign compatibility.
// The Sun and Moon positions use short low-precision formulas (Sun: about 0.01 degree, Moon: about 0.3 degree), which is
// plenty for a sign, a nakshatra or a moon phase. Everything runs in the browser. For fun and learning, not for predictions.

const RAD = Math.PI / 180;
const norm = (x) => ((x % 360) + 360) % 360;
export const SYNODIC_DAYS = 29.530588853;

export const julianDay = (date) => date.getTime() / 86400000 + 2440587.5;
const centuries = (date) => (julianDay(date) - 2451545) / 36525;

// A local birth date, time and UTC offset (minutes, e.g. 330 for India) turned into the exact moment.
export function birthInstant(y, m, d, hh = 12, mm = 0, offsetMinutes = 0) {
  return new Date(Date.UTC(y, m - 1, d, hh, mm) - offsetMinutes * 60000);
}

// Tropical longitude of the Sun in degrees, 0 to 360.
export function sunLongitude(date) {
  const n = julianDay(date) - 2451545;
  const L = 280.460 + 0.9856474 * n;
  const g = (357.528 + 0.9856003 * n) * RAD;
  return norm(L + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g));
}

// Tropical longitude of the Moon in degrees, 0 to 360.
export function moonLongitude(date) {
  const T = centuries(date);
  const s = (a, b) => Math.sin((a + b * T) * RAD);
  return norm(218.32 + 481267.881 * T + 6.29 * s(135.0, 477198.87) - 1.27 * s(259.3, -413335.36) + 0.66 * s(235.7, 890534.22) + 0.21 * s(269.9, 954397.74) - 0.19 * s(357.5, 35999.05) - 0.11 * s(186.5, 966404.03));
}

// Lahiri (Chitra Paksha) ayanamsa: the gap between the tropical and the sidereal zodiac, in degrees.
export const ayanamsa = (date) => 23.853 + 1.3969 * centuries(date);

export const siderealLongitude = (tropical, date) => norm(tropical - ayanamsa(date));

export const ZODIAC = [
  { id: "aries", name: "Aries", symbol: "♈", element: "Fire", modality: "Cardinal", ruler: "Mars", dates: "21 Mar - 19 Apr", text: "Bold, energetic and quick to act. You like to lead and dislike waiting around. Watch out for impatience." },
  { id: "taurus", name: "Taurus", symbol: "♉", element: "Earth", modality: "Fixed", ruler: "Venus", dates: "20 Apr - 20 May", text: "Steady, patient and loyal. You enjoy comfort, good food and things that last. Watch out for stubbornness." },
  { id: "gemini", name: "Gemini", symbol: "♊", element: "Air", modality: "Mutable", ruler: "Mercury", dates: "21 May - 20 Jun", text: "Curious, witty and quick with words. You like variety and learn fast. Watch out for scattered attention." },
  { id: "cancer", name: "Cancer", symbol: "♋", element: "Water", modality: "Cardinal", ruler: "Moon", dates: "21 Jun - 22 Jul", text: "Caring, intuitive and protective of your people. Home and family anchor you. Watch out for retreating into your shell." },
  { id: "leo", name: "Leo", symbol: "♌", element: "Fire", modality: "Fixed", ruler: "Sun", dates: "23 Jul - 22 Aug", text: "Warm, generous and confident. You like to create and to be appreciated. Watch out for needing the spotlight." },
  { id: "virgo", name: "Virgo", symbol: "♍", element: "Earth", modality: "Mutable", ruler: "Mercury", dates: "23 Aug - 22 Sep", text: "Careful, practical and helpful. You notice details and like things done well. Watch out for being too hard on yourself." },
  { id: "libra", name: "Libra", symbol: "♎", element: "Air", modality: "Cardinal", ruler: "Venus", dates: "23 Sep - 22 Oct", text: "Fair-minded, charming and peace-loving. You value balance, beauty and good company. Watch out for indecision." },
  { id: "scorpio", name: "Scorpio", symbol: "♏", element: "Water", modality: "Fixed", ruler: "Mars and Pluto", dates: "23 Oct - 21 Nov", text: "Intense, determined and private. You feel deeply and see through surfaces. Watch out for holding grudges." },
  { id: "sagittarius", name: "Sagittarius", symbol: "♐", element: "Fire", modality: "Mutable", ruler: "Jupiter", dates: "22 Nov - 21 Dec", text: "Optimistic, free-spirited and honest. You love travel, ideas and open spaces. Watch out for speaking before thinking." },
  { id: "capricorn", name: "Capricorn", symbol: "♑", element: "Earth", modality: "Cardinal", ruler: "Saturn", dates: "22 Dec - 19 Jan", text: "Disciplined, ambitious and dependable. You plan ahead and keep going. Watch out for all work and no rest." },
  { id: "aquarius", name: "Aquarius", symbol: "♒", element: "Air", modality: "Fixed", ruler: "Saturn and Uranus", dates: "20 Jan - 18 Feb", text: "Independent, inventive and friendly. You think differently and care about ideas and groups. Watch out for seeming distant." },
  { id: "pisces", name: "Pisces", symbol: "♓", element: "Water", modality: "Mutable", ruler: "Jupiter and Neptune", dates: "19 Feb - 20 Mar", text: "Gentle, imaginative and compassionate. You absorb the mood around you and love art and dreams. Watch out for escaping hard facts." },
];

// The day each sign starts, as [month, day, index into ZODIAC]. Cusp days can move by a day from year to year.
const STARTS = [[1, 20, 10], [2, 19, 11], [3, 21, 0], [4, 20, 1], [5, 21, 2], [6, 21, 3], [7, 23, 4], [8, 23, 5], [9, 23, 6], [10, 23, 7], [11, 22, 8], [12, 22, 9]];

export function sunSign(m, d) {
  let idx = 9; // before 20 January: Capricorn
  for (const [sm, sd, i] of STARTS) if (m > sm || (m === sm && d >= sd)) idx = i;
  return ZODIAC[idx];
}

export const CHINESE_ANIMALS = [
  { name: "Rat", text: "Quick-witted, resourceful and charming." },
  { name: "Ox", text: "Reliable, hard-working and patient." },
  { name: "Tiger", text: "Brave, confident and a natural competitor." },
  { name: "Rabbit", text: "Gentle, kind and good at keeping the peace." },
  { name: "Dragon", text: "Energetic, ambitious and full of presence." },
  { name: "Snake", text: "Wise, calm and thoughtful, with strong instincts." },
  { name: "Horse", text: "Free, lively and fond of travel and company." },
  { name: "Goat", text: "Creative, gentle and caring." },
  { name: "Monkey", text: "Clever, playful and a quick problem solver." },
  { name: "Rooster", text: "Hard-working, observant and proud of a job well done." },
  { name: "Dog", text: "Loyal, honest and protective of friends." },
  { name: "Pig", text: "Generous, warm and easygoing." },
];
export const CHINESE_ELEMENTS = ["Wood", "Fire", "Earth", "Metal", "Water"];

// The Chinese year a date falls in. The new year moves between late January and mid February, so the browser's own
// Chinese calendar decides it. If the browser cannot, the Gregorian year is used and the result is marked approximate.
// Days on which Intl's calendar can be a day out, because the new moon falls within minutes of midnight in Beijing.
const NEAR_MIDNIGHT = { "1954-02-03": 1954, "2027-02-06": 2027, "2030-02-02": 2029 };
export function chineseYear(date) {
  const known = NEAR_MIDNIGHT[date.toISOString().slice(0, 10)];
  if (known) return { year: known, exact: true };
  try {
    const parts = new Intl.DateTimeFormat("en-u-ca-chinese", { year: "numeric", timeZone: "UTC" }).formatToParts(date);
    const related = parts.find((p) => p.type === "relatedYear");
    if (related && Number.isFinite(Number(related.value))) return { year: Number(related.value), exact: true };
  } catch { /* fall through */ }
  return { year: date.getUTCFullYear(), exact: false };
}

export function chineseZodiac(y, m, d) {
  const { year, exact } = chineseYear(new Date(Date.UTC(y, m - 1, d, 12)));
  const stem = (((year - 4) % 10) + 10) % 10;
  const branch = (((year - 4) % 12) + 12) % 12;
  return { year, exact, animal: CHINESE_ANIMALS[branch], element: CHINESE_ELEMENTS[Math.floor(stem / 2)], polarity: stem % 2 === 0 ? "Yang" : "Yin" };
}

// ---- Vedic (sidereal) moon sign ----
export const RASHIS = [
  ["Mesha", "Aries"], ["Vrishabha", "Taurus"], ["Mithuna", "Gemini"], ["Karka", "Cancer"], ["Simha", "Leo"], ["Kanya", "Virgo"],
  ["Tula", "Libra"], ["Vrishchika", "Scorpio"], ["Dhanu", "Sagittarius"], ["Makara", "Capricorn"], ["Kumbha", "Aquarius"], ["Meena", "Pisces"],
];
export const NAKSHATRAS = [
  "Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", "Punarvasu", "Pushya", "Ashlesha",
  "Magha", "Purva Phalguni", "Uttara Phalguni", "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha",
  "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishta", "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati",
];
const DASHA_LORDS = ["Ketu", "Venus", "Sun", "Moon", "Mars", "Rahu", "Jupiter", "Saturn", "Mercury"];
const NAK = 360 / 27;

export function rashiOf(lon) {
  const i = Math.floor(norm(lon) / 30) % 12;
  return { index: i, name: RASHIS[i][0], english: RASHIS[i][1], degree: norm(lon) - i * 30 };
}

export function nakshatraOf(lon) {
  const v = norm(lon);
  const i = Math.floor(v / NAK) % 27;
  const pada = Math.floor((v - i * NAK) / (NAK / 4)) + 1;
  return { index: i, name: NAKSHATRAS[i], pada: Math.min(pada, 4), lord: DASHA_LORDS[i % 9] };
}

// How close (in degrees) a longitude is to the nearest edge of a sign or a nakshatra.
export function edgeDistance(lon) {
  const v = norm(lon);
  const near = (size) => { const r = v % size; return Math.min(r, size - r); };
  return { sign: near(30), nakshatra: near(NAK) };
}

// Everything the moon sign tool shows, for one birth moment.
export function vedicChart(instant) {
  const ay = ayanamsa(instant);
  const moonSid = norm(moonLongitude(instant) - ay);
  const sunSid = norm(sunLongitude(instant) - ay);
  return { ayanamsa: ay, moon: { longitude: moonSid, rashi: rashiOf(moonSid), nakshatra: nakshatraOf(moonSid), edge: edgeDistance(moonSid) }, sun: { longitude: sunSid, rashi: rashiOf(sunSid) } };
}

// ---- Moon phase ----
export const elongation = (date) => norm(moonLongitude(date) - sunLongitude(date));

const PHASES = ["New Moon", "Waxing Crescent", "First Quarter", "Waxing Gibbous", "Full Moon", "Waning Gibbous", "Last Quarter", "Waning Crescent"];
const TITHIS = ["Pratipada", "Dwitiya", "Tritiya", "Chaturthi", "Panchami", "Shashthi", "Saptami", "Ashtami", "Navami", "Dashami", "Ekadashi", "Dwadashi", "Trayodashi", "Chaturdashi"];

export function moonPhase(date) {
  const e = elongation(date);
  const t = Math.floor(e / 12); // 0..29, a tithi is 12 degrees
  const inPaksha = t % 15;
  const tithiName = inPaksha === 14 ? (t < 15 ? "Purnima" : "Amavasya") : TITHIS[inPaksha];
  return {
    elongation: e,
    name: PHASES[Math.floor(((e + 22.5) % 360) / 45)],
    illumination: (1 - Math.cos(e * RAD)) / 2,
    ageDays: (e / 360) * SYNODIC_DAYS,
    tithi: { number: inPaksha + 1, name: tithiName, paksha: t < 15 ? "Shukla (waxing)" : "Krishna (waning)" },
  };
}

// The next moment the Moon is `target` degrees ahead of the Sun (0 = new moon, 90 = first quarter, 180 = full, 270 = last quarter).
export function nextPhase(from, target) {
  const gap = (t) => norm(elongation(new Date(t)) - target);
  const step = 3 * 3600000;
  let a = from.getTime();
  let prev = gap(a);
  for (let i = 0; i < 400; i++) {
    const b = a + step;
    const g = gap(b);
    if (g < prev && prev - g > 180) {
      // the gap wrapped from near 360 to near 0 inside (a, b]: bisect for the crossing
      let lo = a, hi = b;
      for (let k = 0; k < 30; k++) {
        const mid = (lo + hi) / 2;
        if (gap(mid) > 180) lo = mid; else hi = mid;
      }
      return new Date(hi);
    }
    a = b; prev = g;
  }
  return null;
}

// ---- Sign compatibility (a light-hearted guide based on element and sign distance) ----
const ELEMENT_SCORE = {
  "Fire-Fire": 84, "Earth-Earth": 82, "Air-Air": 80, "Water-Water": 85,
  "Fire-Air": 90, "Earth-Water": 90,
  "Air-Water": 58, "Earth-Fire": 56, "Air-Earth": 50, "Fire-Water": 46,
};
const ELEMENT_TEXT = {
  "Fire-Fire": "Two fires make a lively, passionate pair. There is plenty of energy and fun; just make room for each other to lead.",
  "Earth-Earth": "Two earth signs build steady, practical bonds. Trust grows slowly and lasts; add some spark so it never gets dull.",
  "Air-Air": "Two air signs talk, laugh and share ideas easily. The bond is light and bright; keep an eye on feelings too.",
  "Water-Water": "Two water signs understand each other without many words. The bond is deep and tender; be careful of shared moods.",
  "Fire-Air": "Air feeds fire. Ideas and energy flow both ways, so this pair is usually exciting and encouraging.",
  "Earth-Water": "Water nourishes earth. This pair tends to feel safe and caring, and builds a home together well.",
  "Air-Water": "Head and heart speak different languages here. It works when air listens to feelings and water explains them.",
  "Earth-Fire": "Fire wants to run, earth wants to plan. It works when one brings courage and the other brings patience.",
  "Air-Earth": "Ideas meet routine. Air can find earth slow and earth can find air flighty; respect for each style helps a lot.",
  "Fire-Water": "Steam or storm: both are strong. It takes care and kindness, but it can be a very passionate match.",
};

export function compatibility(a, b) {
  const k = ELEMENT_SCORE[`${a.element}-${b.element}`] ? `${a.element}-${b.element}` : `${b.element}-${a.element}`;
  let score = ELEMENT_SCORE[k] ?? 60;
  const gap = Math.abs(ZODIAC.indexOf(a) - ZODIAC.indexOf(b));
  const apart = Math.min(gap, 12 - gap);
  let note = "";
  if (apart === 0) { score += 2; note = "Same sign: you see yourself in each other, strengths and quirks alike."; }
  else if (apart === 6) { score += 6; note = "Opposite signs: very different, and that pull is often what attracts."; }
  else if (apart === 4) { score += 4; note = "A trine (same element): an easy, natural flow."; }
  else if (apart === 2) { score += 2; note = "A sextile: friendly and supportive."; }
  else if (apart === 3) { score -= 2; note = "A square: friction that can push you both to grow."; }
  score = Math.max(30, Math.min(98, score));
  const label = score >= 85 ? "Very good match" : score >= 70 ? "Good match" : score >= 55 ? "Needs some effort" : "Challenging, but not impossible";
  return { score, label, text: ELEMENT_TEXT[k] || "", note };
}
