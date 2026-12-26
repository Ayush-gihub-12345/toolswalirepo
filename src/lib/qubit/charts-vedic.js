// Vedic (Jyotish) chart tools: kundli, divisional charts, dashas, kundli matching, doshas, muhurat and choghadiya.
// Sidereal zodiac, mean Lahiri ayanamsa, whole sign houses, mean nodes. Pure; same shape as charts-west.js.
import { DAY, norm, gap, sidLon, lahiri, speed, signOf, dms, angles, houses, ingresses, crossings, elong, lon, dayText, clock, when, instantAt, sunDay, utc } from "./ephem.js";
import { RASHIS, NAKSHATRAS } from "./astro.js";
import { NAK, DASHA_ORDER, DASHA_TEXT, GRAHA } from "./astro-text.js";

const G = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"], SHORT = { Sun: "Su", Moon: "Mo", Mars: "Ma", Mercury: "Me", Jupiter: "Ju", Venus: "Ve", Saturn: "Sa", Rahu: "Ra", Ketu: "Ke", Lagna: "As" };
export const LORD = ["Mars", "Venus", "Mercury", "Moon", "Sun", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Saturn", "Jupiter"];
const YEARS = { Ketu: 7, Venus: 20, Sun: 6, Moon: 10, Mars: 7, Rahu: 18, Jupiter: 16, Saturn: 19, Mercury: 17 };
const R = RASHIS.map((r) => r[0]), rn = (s) => `${R[s]} (${RASHIS[s][1]})`, SPAN = 360 / 27;
const BIRTH = ["Birth details"], NOTE = "Jyotish is a tradition for reflection, not a science. This is not a reason to accept or refuse a marriage, a job or treatment.";
const METHOD = "Sidereal zodiac with the Lahiri ayanamsa, whole sign houses and mean nodes. Other software can differ near the edge of a sign.";
const NO_TIME = "No birth time was given, so this uses noon. The Moon moves about 13 degrees a day, so its nakshatra may be off, and there is no Lagna.";
const timed = (p) => { if (p.unknown) throw new Error("This one needs the birth time: the Lagna changes sign about every two hours."); return p; };
export const nak = (x) => { const v = norm(x), i = Math.floor(v / SPAN) % 27; return { i, name: NAKSHATRAS[i], pada: Math.min(4, Math.floor((v - i * SPAN) / (SPAN / 4)) + 1), lord: DASHA_ORDER[i % 9], used: (v - i * SPAN) / SPAN }; };
const nk = (x) => { const n = nak(x); return `${n.name}, pada ${n.pada}`; };
const pos = (x) => `${dms(x)} ${R[signOf(x)]}`;
const from = (s, base) => ((s - base + 12) % 12) + 1;

export function kundli(p) {
  const list = G.map((name) => ({ name, lon: sidLon(name, p.date), back: !/Sun|Moon|Rahu|Ketu/.test(name) && speed(name, p.date) < 0 }));
  const lagna = p.unknown ? null : norm(angles(p.date, p.at.lat, p.at.lon).asc - lahiri(p.date));
  return { list, lagna, at: (n) => list.find((x) => x.name === n).lon, moon: list[1].lon };
}
const OWN = { Sun: [4], Moon: [3], Mars: [0, 7], Mercury: [2, 5], Jupiter: [8, 11], Venus: [1, 6], Saturn: [9, 10] }, EXALT = { Sun: 0, Moon: 1, Mars: 9, Mercury: 5, Jupiter: 3, Venus: 11, Saturn: 6 };
const dignity = (n, s) => (EXALT[n] === s ? "exalted" : EXALT[n] != null && (EXALT[n] + 6) % 12 === s ? "debilitated" : OWN[n]?.includes(s) ? "own sign" : "");

// ─── Divisional charts ────────────────────────────────────────────────────────
export const VARGAS = [["1", "D1 Rashi (body, life)"], ["2", "D2 Hora (wealth)"], ["3", "D3 Drekkana (siblings)"], ["4", "D4 Chaturthamsa (home, property)"], ["7", "D7 Saptamsa (children)"], ["9", "D9 Navamsa (marriage, inner strength)"], ["10", "D10 Dasamsa (career)"], ["12", "D12 Dwadasamsa (parents)"], ["16", "D16 Shodasamsa (vehicles, comfort)"], ["20", "D20 Vimsamsa (spiritual life)"], ["24", "D24 Siddhamsa (education)"], ["27", "D27 Bhamsa (strengths)"], ["30", "D30 Trimsamsa (difficulties)"], ["40", "D40 Khavedamsa (mother's line)"], ["45", "D45 Akshavedamsa (father's line)"], ["60", "D60 Shashtiamsa (past karma)"]];
export function varga(x, n) {
  const s = signOf(x), d = norm(x) % 30, odd = s % 2 === 0, k = Math.min(n - 1, Math.floor((d * n) / 30)), mode = s % 3, m = (v) => ((v % 12) + 12) % 12;
  switch (n) {
    case 1: return s;
    case 2: return (d < 15) === odd ? 4 : 3;
    case 3: return m(s + 4 * k);
    case 4: return m(s + 3 * k);
    case 7: return m(s + (odd ? 0 : 6) + k);
    case 9: return m(s * 9 + k);
    case 10: return m(s + (odd ? 0 : 8) + k);
    case 16: case 45: return m([0, 4, 8][mode] + k);
    case 20: return m([0, 8, 4][mode] + k);
    case 24: return m((odd ? 4 : 3) + k);
    case 27: return m(s * 27 + k);
    case 30: { const cut = odd ? [[5, 0], [10, 10], [18, 8], [25, 2], [30, 6]] : [[5, 1], [12, 5], [20, 11], [25, 9], [30, 7]]; return cut.find((c) => d < c[0])[1]; }
    case 40: return m((odd ? 0 : 6) + k);
    default: return m(s + k); // 12 and 60
  }
}
function drawing(c, n = 1, style = "north") {
  const signs = Array.from({ length: 12 }, () => []), put = (name, x, back) => signs[varga(x, n)].push(SHORT[name] + (back ? "℞" : ""));
  if (c.lagna != null) put("Lagna", c.lagna);
  c.list.forEach((p) => put(p.name, p.lon, p.back));
  return { kind: "kundli", style, first: varga(c.lagna ?? c.moon, n), signs };
}
const STYLE = { key: "style", label: "Chart style", type: "select", def: "north", options: [["north", "North Indian"], ["south", "South Indian"]] };

// ─── Dashas ───────────────────────────────────────────────────────────────────
const YR = 365.25 * DAY;
export function vimshottari(moon, birth, span = 120) {
  const n = nak(moon), k0 = DASHA_ORDER.indexOf(n.lord), out = [];
  let t = birth.getTime() - n.used * YEARS[n.lord] * YR;
  for (let k = 0; t < birth.getTime() + span * YR; k++) {
    const lord = DASHA_ORDER[(k0 + k) % 9], len = YEARS[lord] * YR, subs = [];
    let u = t;
    for (let j = 0; j < 9; j++) { const l = DASHA_ORDER[(k0 + k + j) % 9], e = u + (len * YEARS[l]) / 120; subs.push({ lord: l, from: new Date(u), to: new Date(e) }); u = e; }
    out.push({ lord, from: new Date(t), to: new Date(t + len), subs }); t += len;
  }
  return out;
}
const YOGINI = [["Mangala", "Moon", 1], ["Pingala", "Sun", 2], ["Dhanya", "Jupiter", 3], ["Bhramari", "Mars", 4], ["Bhadrika", "Mercury", 5], ["Ulka", "Saturn", 6], ["Siddha", "Venus", 7], ["Sankata", "Rahu", 8]];

// ─── Kundli matching ──────────────────────────────────────────────────────────
const VARNA = [3, 2, 1, 4], VARNA_NAME = ["", "Shudra", "Vaishya", "Kshatriya", "Brahmin"];
const vashya = (x) => { const s = signOf(x), d = norm(x) % 30; if (s === 4) return 3; if (s === 7) return 4; if ([3, 11].includes(s) || (s === 9 && d >= 15)) return 2; if ([2, 5, 6, 10].includes(s) || (s === 8 && d < 15)) return 1; return 0; };
const VASHYA_NAME = ["Chatushpada", "Manava", "Jalachara", "Vanachara", "Keeta"], VASHYA_PTS = [[2, 1, 1, 0.5, 1], [1, 2, 0.5, 0, 1], [1, 0.5, 2, 1, 1], [0.5, 0, 1, 2, 0], [1, 1, 1, 0, 2]];
const YONI = [0, 1, 2, 3, 3, 4, 5, 2, 5, 6, 6, 7, 8, 9, 8, 9, 10, 10, 4, 11, 12, 11, 13, 0, 13, 7, 1], YONI_NAME = ["Horse", "Elephant", "Sheep", "Serpent", "Dog", "Cat", "Rat", "Cow", "Buffalo", "Tiger", "Deer", "Monkey", "Mongoose", "Lion"];
export const YONI_PTS = ["42232221013321", "24332222312320", "23421213312031", "33242111122202", "22124212210211", "22212402213321", "22111042222212", "12312224303221", "03312223412221", "11121120141121", "32220323214221", "33022322212432", "22301212222342", "10121121111224"].map((r) => [...r].map(Number));
const GANA = [0, 1, 2, 1, 0, 1, 0, 0, 2, 2, 1, 1, 0, 2, 0, 2, 0, 2, 2, 1, 1, 0, 2, 2, 1, 1, 0], GANA_NAME = ["Deva", "Manushya", "Rakshasa"], GANA_PTS = [[6, 6, 0], [5, 6, 0], [1, 0, 6]]; // groom, bride
const NADI = [0, 1, 2, 2, 1, 0], NADI_NAME = ["Adi", "Madhya", "Antya"];
const FRIEND = { Sun: { Moon: 1, Mars: 1, Jupiter: 1, Venus: -1, Saturn: -1 }, Moon: { Sun: 1, Mercury: 1 }, Mars: { Sun: 1, Moon: 1, Jupiter: 1, Mercury: -1 }, Mercury: { Sun: 1, Venus: 1, Moon: -1 }, Jupiter: { Sun: 1, Moon: 1, Mars: 1, Mercury: -1, Venus: -1 }, Venus: { Mercury: 1, Saturn: 1, Sun: -1, Moon: -1 }, Saturn: { Mercury: 1, Venus: 1, Sun: -1, Moon: -1, Mars: -1 } };
const maitri = (a, b) => { if (a === b) return 5; const s = (FRIEND[a][b] || 0) + (FRIEND[b][a] || 0), clash = FRIEND[a][b] === -1 || FRIEND[b][a] === -1; return s === 2 ? 5 : s === 1 ? 4 : s === 0 ? (clash ? 1 : 3) : s === -1 ? 0.5 : 0; };
/** The 36-point Ashtakoota score of two sidereal Moon longitudes. */
export function gunaMilan(groom, bride) {
  const gs = signOf(groom), bs = signOf(bride), gn = nak(groom).i, bn = nak(bride).i, tara = (a, b) => ([3, 5, 7].includes((((b - a + 27) % 27) + 1) % 9) ? 0 : 1.5), vg = VARNA[gs % 4], vb = VARNA[bs % 4], dist = from(bs, gs), bad = [2, 12, 5, 9, 6, 8].includes(dist), ng = NADI[gn % 6], nb = NADI[bn % 6];
  const rows = [
    ["Varna", "work and outlook", VARNA_NAME[vg], VARNA_NAME[vb], vg >= vb ? 1 : 0, 1],
    ["Vashya", "attraction and influence", VASHYA_NAME[vashya(groom)], VASHYA_NAME[vashya(bride)], VASHYA_PTS[vashya(groom)][vashya(bride)], 2],
    ["Tara", "luck and health", NAKSHATRAS[gn], NAKSHATRAS[bn], tara(bn, gn) + tara(gn, bn), 3],
    ["Yoni", "physical nature", YONI_NAME[YONI[gn]], YONI_NAME[YONI[bn]], YONI_PTS[YONI[gn]][YONI[bn]], 4],
    ["Graha Maitri", "friendship of the minds", LORD[gs], LORD[bs], maitri(LORD[gs], LORD[bs]), 5],
    ["Gana", "temperament", GANA_NAME[GANA[gn]], GANA_NAME[GANA[bn]], GANA_PTS[GANA[gn]][GANA[bn]], 6],
    ["Bhakoot", "family and money", R[gs], R[bs], bad ? 0 : 7, 7],
    ["Nadi", "health and children", NADI_NAME[ng], NADI_NAME[nb], ng === nb ? 0 : 8, 8],
  ];
  return { rows, total: rows.reduce((s, r) => s + r[4], 0), nadi: ng === nb, bhakoot: bad };
}
export function manglik(c) {
  const mars = signOf(c.at("Mars")), hit = (s) => [1, 2, 4, 7, 8, 12].includes(from(mars, s)), bases = [...(c.lagna == null ? [] : [["Lagna", signOf(c.lagna)]]), ["Moon", signOf(c.moon)], ["Venus", signOf(c.at("Venus"))]];
  const rows = bases.map(([n, s]) => [n, from(mars, s), hit(s)]);
  return { rows, main: rows[0][2], count: rows.filter((r) => r[2]).length, soft: dignity("Mars", mars) === "own sign" || dignity("Mars", mars) === "exalted" };
}

// ─── Ashtakavarga ─────────────────────────────────────────────────────────────
const L = (s) => s.split(" ").map((x) => [...x].map((c) => parseInt(c, 16))); // each group: houses 1 to c (12) from Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Lagna
export const BAV = {
  Sun: L("124789ab 36ab 124789ab 3569abc 569b 67c 124789ab 346abc"), Moon: L("3678ab 1367ab 23569ab 134578ab 1478abc 34579ab 356b 36ab"), Mars: L("356ab 36b 12478ab 356b 6abc 68bc 14789ab 136ab"),
  Mercury: L("569bc 2468ab 124789ab 13569abc 68bc 1234589b 124789ab 12468ab"), Jupiter: L("1234789ab 2579b 12478ab 124569ab 123478ab 2569ab 356c 1245679ab"), Venus: L("8bc 1234589bc 3569bc 3569b 589ab 1234589ab 34589ab 1234589b"), Saturn: L("12478ab 36b 356abc 689abc 56bc 6bc 356b 1346ab"),
};
const SEVEN = G.slice(0, 7);
export function ashtakavarga(c) {
  const src = [...SEVEN.map((n) => signOf(c.at(n))), signOf(c.lagna)], table = {}, total = new Array(12).fill(0);
  for (const p of SEVEN) { const row = new Array(12).fill(0); BAV[p].forEach((hs, k) => hs.forEach((h) => { row[(src[k] + h - 1) % 12]++; })); table[p] = row; row.forEach((v, i) => { total[i] += v; }); }
  return { table, total };
}
export function yogas(c) {
  const s = Object.fromEntries(c.list.map((p) => [p.name, signOf(p.lon)])), out = [], kendra = (a, b) => [1, 4, 7, 10].includes(from(a, b));
  if (kendra(s.Jupiter, s.Moon)) out.push(["Gajakesari", "Jupiter in a kendra from the Moon", "good name, sense and support"]);
  if (s.Sun === s.Mercury) out.push(["Budhaditya", "Sun and Mercury in one sign", "a quick mind and skill with words"]);
  if (s.Moon === s.Mars || from(s.Mars, s.Moon) === 7) out.push(["Chandra Mangala", "Moon with or opposite Mars", "drive to earn, strong feelings"]);
  const near = (h) => ["Mars", "Mercury", "Jupiter", "Venus", "Saturn"].filter((p) => from(s[p], s.Moon) === h), a = near(2), b = near(12);
  if (a.length && b.length) out.push(["Durudhara", `${a.join(", ")} after and ${b.join(", ")} before the Moon`, "comfort and means"]);
  else if (a.length) out.push(["Sunapha", `${a.join(", ")} in the 2nd from the Moon`, "self-made success"]);
  else if (b.length) out.push(["Anapha", `${b.join(", ")} in the 12th from the Moon`, "good health and manners"]);
  else if (!["Mars", "Mercury", "Jupiter", "Venus", "Saturn"].some((p) => kendra(s[p], s.Moon))) out.push(["Kemadruma", "no planet next to the Moon or in a kendra from it", "a need to rely on yourself"]);
  if (c.lagna != null) {
    const l = signOf(c.lagna), name = { Mars: "Ruchaka", Mercury: "Bhadra", Jupiter: "Hamsa", Venus: "Malavya", Saturn: "Shasha" }, gift = { Mars: "courage", Mercury: "a sharp mind", Jupiter: "wisdom", Venus: "charm and comfort", Saturn: "authority through hard work" };
    for (const p of Object.keys(name)) if (kendra(s[p], l) && /own|exalted/.test(dignity(p, s[p]))) out.push([name[p], `${p} strong in a kendra`, `Pancha Mahapurusha yoga: ${gift[p]}`]);
    const lord = (h) => LORD[(l + h - 1) % 12];
    if (lord(9) !== lord(10) && s[lord(9)] === s[lord(10)]) out.push(["Dharma Karmadhipati", `lords of the 9th and 10th (${lord(9)}, ${lord(10)}) together`, "a raja yoga for work and standing"]);
    for (const h of [6, 8, 12]) if ([6, 8, 12].includes(from(s[lord(h)], l))) out.push([{ 6: "Harsha", 8: "Sarala", 12: "Vimala" }[h], `lord of the ${h}th in the ${from(s[lord(h)], l)}th`, "a Viparita raja yoga: gain after difficulty"]);
  }
  for (const p of SEVEN) if (dignity(p, s[p]) === "debilitated") { const d = LORD[s[p]], x = LORD[EXALT[p]], ref = [s.Moon, ...(c.lagna == null ? [] : [signOf(c.lagna)])]; if ([d, x].some((q) => ref.some((r) => kendra(s[q], r)))) out.push(["Neecha Bhanga", `${p} is debilitated, but its weakness is cancelled`, "strength that comes later"]); }
  return out;
}
export function kaalSarp(c) { const r = c.at("Rahu"), side = SEVEN.map((p) => norm(c.at(p) - r) < 180), all = side.every(Boolean) || side.every((x) => !x), left = side.filter(Boolean).length; return { full: all, out: all ? 0 : Math.min(left, 7 - left) }; }
const KSD = ["Anant", "Kulik", "Vasuki", "Shankhpal", "Padma", "Mahapadma", "Takshak", "Karkotak", "Shankhachud", "Ghatak", "Vishdhar", "Sheshnag"];

// ─── Days and hours ───────────────────────────────────────────────────────────
const TITHI = ["Pratipada", "Dwitiya", "Tritiya", "Chaturthi", "Panchami", "Shashthi", "Saptami", "Ashtami", "Navami", "Dashami", "Ekadashi", "Dwadashi", "Trayodashi", "Chaturdashi"], WD = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const tithiName = (i) => (i === 14 ? "Purnima" : i === 29 ? "Amavasya" : `${i < 15 ? "Shukla" : "Krishna"} ${TITHI[i % 15]}`);
const EVENTS = {
  marriage: { label: "Marriage (vivah)", nak: [3, 4, 9, 11, 12, 14, 16, 18, 20, 25, 26], days: [1, 3, 4, 5], sun: [0, 1, 2, 7, 9, 10], combust: true },
  home: { label: "House warming (griha pravesh)", nak: [3, 4, 11, 13, 16, 20, 25, 26], days: [1, 3, 4, 5], combust: true },
  vehicle: { label: "Buying a vehicle", nak: [0, 3, 4, 6, 7, 12, 13, 14, 16, 21, 22, 23, 26], days: [1, 3, 4, 5] },
  business: { label: "Starting a business", nak: [0, 3, 4, 6, 7, 11, 12, 13, 16, 20, 25, 26], days: [1, 3, 4, 5] },
  property: { label: "Buying property", nak: [4, 6, 8, 9, 10, 15, 16, 18, 19, 24, 26], days: [4, 5] },
  naming: { label: "Naming a baby (namkaran)", nak: [0, 3, 4, 6, 7, 11, 12, 13, 14, 16, 20, 21, 22, 23, 25, 26], days: [1, 3, 4, 5] },
  travel: { label: "Travel", nak: [0, 4, 6, 7, 12, 16, 21, 22, 26], days: [1, 3, 4, 5] },
};
const ymdPlus = (d, n) => { const t = new Date(Date.UTC(d.y, d.m - 1, d.d + n)); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate(), wd: t.getUTCDay() }; };
export function muhuratDays(kind, start, days, at) {
  const e = EVENTS[kind], out = [];
  for (let i = 0; i < days; i++) {
    const d = ymdPlus(start, i);
    if (!e.days.includes(d.wd)) continue;
    const s = sunDay(d.y, d.m, d.d, at), n = nak(sidLon("Moon", s.rise)), t = Math.floor(elong(s.rise) / 12);
    if (!e.nak.includes(n.i) || [4, 9, 14].includes((t % 15) + 1) || t === 29) continue;
    if (e.sun && !e.sun.includes(signOf(sidLon("Sun", s.rise)))) continue;
    if (e.combust && ["Jupiter", "Venus"].some((p) => Math.abs(gap(lon(p, s.rise), lon("Sun", s.rise))) < (p === "Venus" ? 9 : 11))) continue;
    const k = Math.floor(elong(s.rise) / 6), vishti = k >= 1 && k <= 56 && (k - 1) % 7 === 6, len = (s.set - s.rise) / 15;
    const ends = crossings((q) => gap(sidLon("Moon", q), (n.i + 1) * SPAN), s.rise, new Date(+s.rise + 1.3 * DAY), DAY / 6)[0]?.date;
    out.push({ d, nak: n.name, tithi: tithiName(t), rise: s.rise, ends, vishti, abhijit: d.wd === 3 ? null : [new Date(+s.rise + 7 * len), new Date(+s.rise + 8 * len)] });
  }
  return out;
}
const CHO = ["Udveg", "Char", "Labh", "Amrit", "Kaal", "Shubh", "Rog"], CHO_GOOD = { Udveg: "avoid", Char: "fine, best for travel", Labh: "good, gain", Amrit: "best", Kaal: "avoid", Shubh: "good", Rog: "avoid" };
export function choghadiya(d, at) {
  const s = sunDay(d.y, d.m, d.d, at), wd = ymdPlus(d, 0).wd, day = [0, 3, 6, 2, 5, 1, 4][wd], night = [5, 1, 4, 0, 3, 6, 2][wd];
  return Array.from({ length: 16 }, (_, i) => { const [a, b, k] = i < 8 ? [s.rise, s.set, i] : [s.set, s.next, i - 8], len = (b - a) / 8, name = CHO[i < 8 ? (day + k) % 7 : (((night - 2 * k) % 7) + 7) % 7]; return { name, from: new Date(+a + k * len), to: new Date(+a + (k + 1) * len), day: i < 8 }; });
}
const PLACE = { key: "at", label: "Place", type: "place" }, ON = (label) => ({ key: "on", label, type: "date", def: "today" });
const noon = (v, tz) => instantAt(v.y, v.m, v.d, 12, 0, tz);
const TARA = ["Janma", "Sampat", "Vipat", "Kshema", "Pratyari", "Sadhaka", "Vadha", "Mitra", "Ati Mitra"], TARA_OK = [0, 1, 0, 1, 0, 1, 0, 1, 1];
const GOCHAR = { Sun: [3, 6, 10, 11], Moon: [1, 3, 6, 7, 10, 11], Mars: [3, 6, 11], Mercury: [2, 4, 6, 8, 10, 11], Jupiter: [2, 5, 7, 9, 11], Venus: [1, 2, 3, 4, 5, 8, 9, 11, 12], Saturn: [3, 6, 11], Rahu: [3, 6, 11], Ketu: [3, 6, 11] };

const ISHTA = { Sun: ["Shiva or Rama", "linked with the Sun"], Moon: ["Krishna or Gauri (Parvati)", "linked with the Moon"], Mars: ["Hanuman, Kartikeya or Narasimha", "linked with Mars"], Mercury: ["Vishnu", "linked with Mercury"], Jupiter: ["Vishnu as Vamana, or Dattatreya", "linked with Jupiter"], Venus: ["Lakshmi", "linked with Venus"], Saturn: ["Vishnu as Kurma, or Hanuman", "linked with Saturn"], Rahu: ["Durga", "linked with Rahu"], Ketu: ["Ganesha", "linked with Ketu"] };
/** The padas whose name sound a name starts with, longest match first. */
export function nameRashi(name) {
  const n = String(name || "").normalize("NFD").toLowerCase().replace(/[^a-z]/g, ""), same = (s) => s.replace(/aa/g, "a").replace(/ee/g, "i").replace(/oo/g, "u").replace(/w/g, "v").replace(/z/g, "j").replace(/ph/g, "f").replace(/x/g, "ksh"), x = same(n);
  if (!x) return [];
  const all = NAKSHATRAS.flatMap((_, i) => NAK[i][5].split(" ").map((s, p) => ({ sound: s, key: same(s.toLowerCase().replace(/[^a-z]/g, "")), nak: i, pada: p + 1, sign: Math.floor((i * 4 + p) / 9) }))), hit = all.filter((q) => q.key && x.startsWith(q.key)).sort((a, b) => b.key.length - a.key.length), first = x[0], near = all.filter((q) => q.key[0] === first && !hit.includes(q));
  return [...hit, ...near];
}


// ─── Gand Mool, arudha padas, Pitra dosh and the Bhava Chalit chart ──────────
// The six nakshatras of Ketu and Mercury. Three sit at the start of a sign and three at its end, and the pada on that
// joint (gandanta) is the one tradition treats as strongest.
const GAND_MOOL = { 0: "start", 8: "end", 9: "start", 17: "end", 18: "start", 26: "end" };
/** The day the Moon comes back to the same nakshatra, about 27 days later: the day shanti is traditionally done. */
const moonReturn = (p, i) => crossings((d) => gap(sidLon("Moon", d), i * SPAN), new Date(+p.date + 20 * DAY), new Date(+p.date + 35 * DAY), DAY / 2)[0]?.date;

/**
 * The arudha pada of a sign: count from the sign to its lord, then as far again from the lord. When that lands back on
 * the sign itself, or on the seventh from it, tradition moves it to the tenth from there instead.
 */
export function arudha(sign, at) {
  const lordAt = signOf(at(LORD[sign])), step = (lordAt - sign + 12) % 12;
  const a = (lordAt + step) % 12;
  return a === sign || (a - sign + 12) % 12 === 6 ? (a + 9) % 12 : a;
}
const ARUDHA_NAME = ["AL (Arudha Lagna)", "A2", "A3", "A4", "A5", "A6", "A7 (Dara Pada)", "A8", "A9", "A10", "A11", "UL (Upapada)"];
const ARUDHA_OF = ["how others see you", "what you are taken to own", "your courage, as it shows", "home and mother, as they show", "learning and children, as they show", "debts and rivals, as they show", "the marriage, as others see it", "troubles, as they show", "luck and faith, as they show", "your standing and work", "gains and friends, as they show", "the spouse and the family joined by marriage"];

/** The checks for Pitra dosh that most schools agree on, and whether each one holds. */
export function pitraDosh(c) {
  const sun = signOf(c.at("Sun")), l = c.lagna == null ? null : signOf(c.lagna);
  const sign = (n) => signOf(c.at(n));
  const house = (s) => (l == null ? null : from(s, l));
  const ninth = l == null ? null : (l + 8) % 12;
  const inNinth = ninth == null ? [] : SEVEN.concat(["Rahu", "Ketu"]).filter((n) => sign(n) === ninth);
  const ninthLordHouse = ninth == null ? null : house(sign(LORD[ninth]));
  return [
    ["Sun with Rahu or Ketu", sign("Rahu") === sun || sign("Ketu") === sun, "The Sun stands for the father and the line before you."],
    ["Sun with Saturn", sign("Saturn") === sun, "Saturn with the Sun is read as the weight of what came before."],
    ["Rahu, Ketu or Saturn in the 9th", inNinth.some((n) => /Rahu|Ketu|Saturn/.test(n)), "The 9th house is the house of the father and of what was handed down."],
    ["The 9th lord in the 6th, 8th or 12th", [6, 8, 12].includes(ninthLordHouse), ninth == null ? "Needs the birth time." : `The 9th is ${rn(ninth)}, so its lord is ${LORD[ninth]}.`],
  ];
}

/** The Sripati (Bhava Chalit) houses: the Porphyry cusps are the middles, and the edges sit halfway between them. */
export function chalit(p) {
  const ay = lahiri(p.date);
  const mid = houses(p.date, p.at.lat, p.at.lon, "porphyry").map((x) => norm(x - ay));
  const edge = mid.map((x, i) => norm(x + ((mid[(i + 1) % 12] - x + 360) % 360) / 2));
  const houseOf = (x) => {
    for (let i = 0; i < 12; i++) {
      const start = edge[(i + 11) % 12];
      if ((norm(x - start)) < (norm(edge[i] - start))) return i + 1;
    }
    return 1;
  };
  return { mid, edge, houseOf };
}

export const VEDIC = {
  "gand-mool-nakshatra-calculator": { people: BIRTH, fields: [], run: ({ p: [a] }) => {
    const c = kundli(a), n = nak(c.moon), side = GAND_MOOL[n.i], joint = side && (side === "start" ? n.pada === 1 : n.pada === 4);
    const back = side ? moonReturn(a, n.i) : null;
    return { headline: { label: "Gand Mool", value: side ? "Yes" : "No", note: `${n.name}, pada ${n.pada}, ruled by ${n.lord}` },
      rows: [["Janma nakshatra", `${n.name}, pada ${n.pada}`], ["Ruling planet", n.lord], ["Moon sign", rn(signOf(c.moon))], ["Moon at", pos(c.moon)],
        ...(side ? [["Where in the sign", side === "start" ? "at the start of a sign" : "at the end of a sign"], ["On the joint (gandanta) pada", joint ? "yes, the pada tradition weighs most" : "no, a middle pada"],
          ...(back ? [["Moon back in this nakshatra", dayText(back, a.at.tz)]] : [])] : [])],
      notes: [side ? "Gand Mool means birth under one of the six nakshatras of Ketu and Mercury: Ashwini, Ashlesha, Magha, Jyeshtha, Mula and Revati. Families traditionally do a shanti on the day the Moon comes back to the nakshatra, about 27 days after the birth." : "Only Ashwini, Ashlesha, Magha, Jyeshtha, Mula and Revati count as Gand Mool, so there is nothing to do here.",
        ...(side && !joint ? ["The pada here is away from the joint between two signs, which tradition reads as the mildest kind."] : []),
        ...(n.used < 0.03 || n.used > 0.97 ? ["The Moon was very close to the edge of this nakshatra, so a few minutes of birth time can change the answer."] : []),
        ...(a.unknown ? [NO_TIME] : []), METHOD, NOTE] };
  } },
  "arudha-lagna-calculator": { people: BIRTH, fields: [], run: ({ p: [a] }) => {
    timed(a); const c = kundli(a), l = signOf(c.lagna), at = (n) => c.at(n);
    const rows = Array.from({ length: 12 }, (_, i) => { const sign = (l + i) % 12, pada = arudha(sign, at); return [ARUDHA_NAME[i], i + 1, rn(sign), LORD[sign], rn(pada), from(pada, l), ARUDHA_OF[i]]; });
    const al = arudha(l, at), ul = arudha((l + 11) % 12, at);
    return { headline: { label: "Arudha Lagna (AL)", value: rn(al), note: `house ${from(al, l)} from the Lagna` },
      rows: [["Lagna", rn(l)], ["Lagna lord", `${LORD[l]} in ${rn(signOf(at(LORD[l])))}`], ["Upapada (UL)", `${rn(ul)}, house ${from(ul, l)}`], ["AL and UL apart", `${from(ul, al)} signs`]],
      tables: [{ title: "All twelve arudha padas", head: ["Pada", "House", "Sign", "Its lord", "Pada falls in", "House from Lagna", "Read for"], rows }],
      notes: ["Count from a house to its lord, then as far again from the lord. If that lands back on the house or on the seventh from it, tradition moves the pada to the tenth from there.",
        "Jaimini reads the Arudha Lagna as the life others see, next to the Lagna as the life lived. The Upapada is read for the marriage.",
        "The traditional lords are used, so Rahu and Ketu do not rule a sign here.", METHOD, NOTE] };
  } },
  "pitra-dosh-calculator": { people: BIRTH, fields: [], run: ({ p: [a] }) => {
    const c = kundli(a), checks = pitraDosh(c), hit = checks.filter((x) => x[1]);
    return { headline: { label: "Pitra dosh", value: hit.length ? `${hit.length} of 4 checks` : "None of the 4 checks" , note: hit.length ? hit[0][0] : "on the readings below" },
      rows: [["Sun", pos(c.at("Sun"))], ["Saturn", pos(c.at("Saturn"))], ["Rahu", pos(c.at("Rahu"))], ["Ketu", pos(c.at("Ketu"))], ...(c.lagna == null ? [] : [["9th house", rn((signOf(c.lagna) + 8) % 12)]])],
      tables: [{ title: "The four checks", head: ["Check", "In this chart", "Why it is read that way"], rows: checks.map((x) => [x[0], x[1] ? "yes" : "no", x[2]]) }],
      notes: ["Schools differ on Pitra dosh, and the oldest texts do not name it. These are the four checks most of them share, so treat the count as a reading and not a verdict.",
        "Where it is read, the remedy is service to the line before you: Shradh in Pitru Paksha, Tarpan, and care for elders.",
        ...(c.lagna == null ? ["Without a birth time there is no Lagna, so the two house checks cannot run."] : []), METHOD, NOTE] };
  } },
  "bhava-chalit-calculator": { people: BIRTH, fields: [STYLE], run: ({ p: [a], f }) => {
    timed(a); const c = kundli(a), b = chalit(a), l = signOf(c.lagna);
    const moved = c.list.filter((x) => b.houseOf(x.lon) !== from(signOf(x.lon), l));
    return { headline: { label: "Planets in a different house", value: `${moved.length} of 9`, note: moved.length ? moved.map((x) => x.name).join(", ") : "the two charts agree" },
      tables: [{ title: "Rashi house against Bhava Chalit house", head: ["Graha", "Position", "Sign", "House by sign", "House by bhava"], rows: c.list.map((x) => [x.name, pos(x.lon), R[signOf(x.lon)], from(signOf(x.lon), l), b.houseOf(x.lon)]) },
        { title: "Bhava middles and edges", head: ["Bhava", "Starts", "Middle", "Ends"], rows: b.mid.map((m, i) => [i + 1, pos(b.edge[(i + 11) % 12]), pos(m), pos(b.edge[i])]) }],
      draw: drawing(c, 1, f.style),
      notes: ["The Rashi chart puts a planet in the house of its sign. The Bhava Chalit chart measures the houses from the rising degree, so a planet near the edge of a sign often reads as one house earlier or later.",
        "Sripati bhavas: the Porphyry cusps are the middles of the houses, and the edges sit halfway between them. The drawing above is still the Rashi chart.",
        "Both are used side by side. Where they disagree, many astrologers read the planet as working on the Bhava Chalit house.", METHOD, NOTE] };
  } },
  "kundli-calculator": { people: BIRTH, fields: [STYLE], run: ({ p: [a], f, now }) => {
    const c = kundli(a), base = signOf(c.lagna ?? c.moon), n = nak(c.moon), d = vimshottari(c.moon, a.date).find((x) => now >= x.from && now < x.to);
    return { headline: { label: c.lagna == null ? "Moon sign (Rashi)" : "Lagna (rising sign)", value: rn(base), note: `Moon in ${rn(signOf(c.moon))}` }, rows: [["Janma nakshatra", nk(c.moon)], ["Rashi lord", LORD[signOf(c.moon)]], ["Tithi at birth", tithiName(Math.floor(elong(a.date) / 12))], ["Gana, yoni, nadi", `${GANA_NAME[GANA[n.i]]}, ${YONI_NAME[YONI[n.i]]}, ${NADI_NAME[NADI[n.i % 6]]}`], ...(d ? [["Mahadasha now", `${d.lord} until ${dayText(d.to, a.at.tz)}`]] : [])],
      tables: [{ title: "Planets", head: ["Graha", "Position", "House", "Nakshatra", "State"], rows: [...(c.lagna == null ? [] : [["Lagna", pos(c.lagna), 1, nk(c.lagna), ""]]), ...c.list.map((p) => [`${p.name}${p.back ? " ℞" : ""}`, pos(p.lon), from(signOf(p.lon), base), nk(p.lon), dignity(p.name, signOf(p.lon))])] }], draw: drawing(c, 1, f.style), notes: [`Moon nature: ${NAK[n.i][4]}`, ...(a.unknown ? [NO_TIME, "Houses are counted from the Moon."] : []), METHOD, NOTE] };
  } },
  "lagna-calculator": { people: BIRTH, fields: [], run: ({ p: [a] }) => { timed(a); const c = kundli(a), s = signOf(c.lagna), l = LORD[s]; return { headline: { label: "Lagna", value: rn(s), note: `${dms(c.lagna)}, ${nk(c.lagna)}` }, rows: [["Lagna lord", l], ["Lagna lord sits in", `${R[signOf(c.at(l))]}, house ${from(signOf(c.at(l)), s)}`], ["Navamsa lagna", rn(varga(c.lagna, 9))]], tables: [{ title: "Your twelve houses", head: ["House", "Sign", "Lord"], rows: R.map((_, i) => [i + 1, rn((s + i) % 12), LORD[(s + i) % 12]]) }], notes: [METHOD, NOTE] }; } },
  "divisional-chart-calculator": { people: BIRTH, fields: [{ key: "n", label: "Chart", type: "select", def: "9", options: VARGAS }, STYLE], run: ({ p: [a], f }) => { timed(a); const c = kundli(a), n = Number(f.n), l = varga(c.lagna, n); return { headline: { label: `${VARGAS.find((x) => x[0] === f.n)[1]}: lagna`, value: rn(l) }, tables: [{ title: "Placements", head: ["Graha", "Sign", "House", "State"], rows: c.list.map((p) => { const s = varga(p.lon, n); return [p.name, `${rn(s)}${n !== 1 && s === signOf(p.lon) ? ", same as D1" : ""}`, from(s, l), dignity(p.name, s)]; }) }], draw: drawing(c, n, f.style), notes: [...(n === 9 ? ["A planet in the same sign in D1 and D9 is called vargottama and is read as stronger."] : []), ...(n >= 24 ? ["A few minutes of error in the birth time can change this chart."] : []), "Parashari rules. " + METHOD, NOTE] }; } },
  "vimshottari-dasha-calculator": { people: BIRTH, fields: [{ key: "sub", label: "Show sub-periods of", type: "select", def: "now", options: [["now", "The current mahadasha"], ...DASHA_ORDER.map((x) => [x, x])] }], run: ({ p: [a], f, now }) => {
    const c = kundli(a), d = vimshottari(c.moon, a.date), cur = d.find((x) => now >= x.from && now < x.to), sub = cur?.subs.find((x) => now >= x.from && now < x.to), pick = f.sub === "now" ? cur || d[0] : d.find((x) => x.lord === f.sub), t = (x) => dayText(x, a.at.tz);
    return { headline: cur ? { label: "Running now", value: `${cur.lord} – ${sub.lord}`, note: `antardasha until ${t(sub.to)}` } : { label: "First mahadasha", value: d[0].lord }, rows: [["Moon nakshatra", nk(c.moon)], ["Left of the first period at birth", `${((d[0].to - a.date) / YR).toFixed(2)} years of ${d[0].lord}`]], tables: [{ title: "Mahadashas", head: ["Planet", "From", "To", "Age at start"], rows: d.map((x) => [x.lord, t(x.from < a.date ? a.date : x.from), t(x.to), Math.max(0, (x.from - a.date) / YR).toFixed(1)]) }, { title: `Antardashas in ${pick.lord}`, head: ["Planet", "From", "To"], rows: pick.subs.filter((x) => x.to > a.date).map((x) => [x.lord, t(x.from < a.date ? a.date : x.from), t(x.to)]) }], notes: [...(cur ? [DASHA_TEXT[cur.lord]] : []), "Years of 365.25 days are used.", ...(a.unknown ? [NO_TIME] : []), NOTE] };
  } },
  "yogini-dasha-calculator": { people: BIRTH, fields: [], run: ({ p: [a], now }) => { const n = nak(kundli(a).moon), k0 = (n.i + 3) % 8, rows = []; let t = +a.date - n.used * YOGINI[k0][2] * YR, cur; for (let k = 0; k < 24; k++) { const y = YOGINI[(k0 + k) % 8], e = t + y[2] * YR; if (+now >= t && +now < e) cur = [y, e]; rows.push([y[0], y[1], dayText(new Date(Math.max(t, +a.date)), a.at.tz), dayText(new Date(e), a.at.tz)]); t = e; } return { headline: { label: cur ? "Running now" : "First period", value: cur ? cur[0][0] : rows[0][0], note: cur ? `ruled by ${cur[0][1]}, until ${dayText(new Date(cur[1]), a.at.tz)}` : undefined }, tables: [{ title: "Yogini dashas", head: ["Yogini", "Planet", "From", "To"], rows }], notes: ["Eight periods of 1 to 8 years make a 36-year cycle.", ...(a.unknown ? [NO_TIME] : []), NOTE] }; } },
  "kundli-matching-calculator": { people: ["Groom", "Bride"], fields: [], run: ({ p: [a, b] }) => {
    const x = kundli(a), y = kundli(b), g = gunaMilan(x.moon, y.moon), mx = manglik(x), my = manglik(y);
    return { headline: { label: "Guna milan", value: `${g.total} / 36`, note: g.total >= 32 ? "excellent by tradition" : g.total >= 24 ? "very good by tradition" : g.total >= 18 ? "acceptable by tradition" : "below the traditional 18" }, rows: [["Groom", `${rn(signOf(x.moon))}, ${nk(x.moon)}`], ["Bride", `${rn(signOf(y.moon))}, ${nk(y.moon)}`], ["Manglik", `Groom: ${mx.main ? "yes" : "no"}. Bride: ${my.main ? "yes" : "no"}. ${mx.main === my.main ? "They match." : "They differ."}`]],
      tables: [{ title: "The eight kootas", head: ["Koota", "Points", "Groom", "Bride", "About"], rows: g.rows.map((r) => [r[0], `${r[4]} / ${r[5]}`, r[2], r[3], r[1]]) }], notes: [...(g.nadi ? ["Nadi dosha: both have the same nadi. Many traditions cancel it when the nakshatra or the Moon sign differs in set ways, so ask a priest you trust."] : []), ...(g.bhakoot ? ["Bhakoot dosha: the Moon signs are 2/12, 5/9 or 6/8 apart. It is often cancelled when the sign lords are the same or friends."] : []), "The Vashya, Yoni and Gana tables vary a little between regions, so another almanac can differ by a point or two.", ...(a.unknown || b.unknown ? [NO_TIME] : []), NOTE] };
  } },
  "manglik-dosha-calculator": { people: BIRTH, fields: [], run: ({ p: [a] }) => { const c = kundli(a), m = manglik(c); return { headline: { label: "Manglik (Mangal dosha)", value: m.main ? (m.soft ? "Yes, but mild" : "Yes") : m.count ? "Partly" : "No", note: `Mars in ${rn(signOf(c.at("Mars")))}` }, tables: [{ title: "Mars counted from", head: ["From", "Mars in house", "Counts?"], rows: m.rows.map((r) => [r[0], r[1], r[2] ? "yes" : "no"]) }], notes: ["Mars in house 1, 2, 4, 7, 8 or 12 counts. Some regions leave out house 2.", ...(m.soft ? ["Mars is in its own or exalted sign, which many texts treat as a cancellation."] : []), "It is common: by this rule about half of all charts have it from the Lagna.", ...(a.unknown ? [NO_TIME] : []), NOTE] }; } },
  "sade-sati-calculator": { people: BIRTH, fields: [], run: ({ p: [a], now }) => {
    const moon = signOf(kundli(a).moon), end = new Date(+a.date + 100 * YR), ing = [{ date: a.date, sign: signOf(sidLon("Saturn", a.date)) }, ...ingresses("Saturn", a.date, end, sidLon)], phase = { 12: "Sade Sati, rising", 1: "Sade Sati, peak", 2: "Sade Sati, setting", 4: "Small panoti (4th)", 8: "Small panoti (8th)" }, rows = [];
    let cur = null; ing.forEach((x, i) => { const h = from(x.sign, moon), to = ing[i + 1]?.date || end; if (!phase[h]) return; if (now >= x.date && now < to) cur = [phase[h], to]; rows.push([phase[h], R[x.sign], dayText(x.date, a.at.tz), dayText(to, a.at.tz)]); });
    return { headline: { label: "Right now", value: cur ? cur[0] : "No Sade Sati", note: cur ? `this part ends ${dayText(cur[1], a.at.tz)}` : `Moon sign ${rn(moon)}` }, tables: [{ title: "Saturn periods over 100 years", head: ["Phase", "Saturn in", "From", "To"], rows }], notes: ["Sade Sati is the 7.5 years when Saturn moves through the sign before, of and after your Moon sign. Everyone has it two or three times.", "Short entries are Saturn turning back into a sign for some months.", ...(a.unknown ? [NO_TIME] : []), NOTE] };
  } },
  "kaal-sarp-dosha-calculator": { people: BIRTH, fields: [], run: ({ p: [a] }) => { const c = kundli(a), k = kaalSarp(c), h = c.lagna == null ? null : from(signOf(c.at("Rahu")), signOf(c.lagna)); return { headline: { label: "Kaal Sarp dosha", value: k.full ? "Yes" : "No", note: k.full ? (h ? `${KSD[h - 1]} type (Rahu in house ${h})` : undefined) : `${k.out} of 7 planets on the smaller side of the Rahu and Ketu line` }, rows: [["Rahu", pos(c.at("Rahu"))], ["Ketu", pos(c.at("Ketu"))]], notes: ["It counts when all seven planets are on one side of the line from Rahu to Ketu. The oldest classical texts do not mention it.", ...(a.unknown ? [NO_TIME] : []), NOTE] }; } },
  "kundli-yoga-calculator": { people: BIRTH, fields: [], run: ({ p: [a] }) => { const y = yogas(kundli(a)); return { headline: { label: "Yogas found", value: y.length }, tables: [{ title: "Yogas", head: ["Yoga", "Why", "Traditionally"], rows: y }], notes: ["This checks about 20 well-known combinations: Gajakesari, Budhaditya, Chandra Mangala, Sunapha, Anapha, Durudhara, Kemadruma, the five Mahapurusha yogas, Dharma Karmadhipati, the three Viparita yogas and Neecha Bhanga.", ...(a.unknown ? [NO_TIME] : []), METHOD, NOTE] }; } },
  "ashtakavarga-calculator": { people: BIRTH, fields: [], run: ({ p: [a] }) => { timed(a); const c = kundli(a), v = ashtakavarga(c), l = signOf(c.lagna), best = v.total.indexOf(Math.max(...v.total)); return { headline: { label: "Strongest sign", value: rn(best), note: `${v.total[best]} points, house ${from(best, l)}` }, tables: [{ title: "Bindus by sign", head: ["Sign", "House", "Total", ...SEVEN.map((x) => SHORT[x])], rows: R.map((_, i) => (l + i) % 12).map((s) => [R[s], from(s, l), v.total[s], ...SEVEN.map((x) => v.table[x][s])]) }], notes: ["The total over all signs is always 337, so 28 is average. Signs with 30 or more are read as easy ground for transits, and those under 25 as harder.", METHOD, NOTE] }; } },
  "atmakaraka-calculator": { people: BIRTH, fields: [], run: ({ p: [a] }) => { const c = kundli(a), k = [["Atmakaraka", "the soul"], ["Amatyakaraka", "career"], ["Bhratrukaraka", "siblings and teachers"], ["Matrukaraka", "mother"], ["Putrakaraka", "children"], ["Gnatikaraka", "rivals and relatives"], ["Darakaraka", "husband or wife"]], s = SEVEN.map((n) => [n, c.at(n)]).sort((x, y) => (y[1] % 30) - (x[1] % 30)); return { headline: { label: "Atmakaraka", value: s[0][0], note: `Karakamsa: ${rn(varga(s[0][1], 9))}` }, tables: [{ title: "Chara karakas (Jaimini)", head: ["Karaka", "Planet", "Position", "Stands for"], rows: s.map(([n, x], i) => [k[i][0], n, pos(x), k[i][1]]) }], notes: ["The seven planets are ranked by how far they have moved through their sign. Some schools add Rahu as an eighth.", ...(a.unknown ? [NO_TIME] : []), NOTE] }; } },
  "nakshatra-calculator": { people: BIRTH, fields: [], run: ({ p: [a] }) => { const c = kundli(a), n = nak(c.moon), t = NAK[n.i]; return { headline: { label: "Janma nakshatra (birth star)", value: n.name, note: `pada ${n.pada}, Moon in ${rn(signOf(c.moon))}` }, rows: [["Ruling planet", n.lord], ["Deity", t[0]], ["Symbol", t[1]], ["Animal (yoni)", t[2]], ["Gana", t[3]], ["Nadi", NADI_NAME[NADI[n.i % 6]]], ["Name sounds", t[5].split(" ").join(", ")], ["Sound for your pada", t[5].split(" ")[n.pada - 1]], ["Moon at", pos(c.moon)]], notes: [t[4], `The first mahadasha of life is that of ${n.lord}, ruler of the nakshatra.`, ...(n.used < 0.03 || n.used > 0.97 ? ["The Moon was very close to the edge of this nakshatra, so a few minutes of birth time can change it."] : []), ...(a.unknown ? [NO_TIME] : []), METHOD, NOTE] }; } },
  "ishta-devata-calculator": { people: BIRTH, fields: [], run: ({ p: [a] }) => { timed(a); const c = kundli(a), ak = SEVEN.map((n) => [n, c.at(n) % 30]).sort((x, y) => y[1] - x[1])[0][0], ks = varga(c.at(ak), 9), h = (ks + 11) % 12, inn = c.list.filter((p) => varga(p.lon, 9) === h).map((p) => p.name), who = inn.length ? inn : [LORD[h]]; return { headline: { label: "Ishta Devata", value: ISHTA[who[0]][0], note: ISHTA[who[0]][1] }, rows: [["Atmakaraka (soul planet)", ak], ["Karakamsa (its Navamsa sign)", rn(ks)], ["12th from Karakamsa", rn(h)], [inn.length ? "Planets there" : "No planet there, so its lord counts", who.join(", ")], ...(who.length > 1 ? [["Also named", who.slice(1).map((x) => ISHTA[x][0]).join(", ")]] : [])], notes: ["This is the Jaimini way: take the planet farthest along its sign, find its Navamsa sign, and look at the 12th sign from there.", "Teachers link some planets with other forms of the deity. If your family or heart already has an Ishta Devata, that comes first.", "The Navamsa needs an exact birth time only for the Lagna, but the Moon can still change it within a few hours.", METHOD] }; } },
  "nakshatra-matching-calculator": { people: [], fields: [["g", "Groom"], ["b", "Bride"]].flatMap(([k, l], i) => [{ key: `${k}n`, label: `${l}'s nakshatra`, type: "select", def: i ? "13" : "3", options: NAKSHATRAS.map((n, j) => [String(j), n]) }, { key: `${k}p`, label: `${l}'s pada`, type: "select", def: "1", options: ["1", "2", "3", "4"].map((x) => [x, x]) }]), run: ({ f }) => { const at = (n, p) => (Number(n) + (Number(p) - 0.5) / 4) * SPAN, x = at(f.gn, f.gp), y = at(f.bn, f.bp), g = gunaMilan(x, y); return { headline: { label: "Guna milan", value: `${g.total} / 36`, note: g.total >= 18 ? "at or above the traditional 18" : "below the traditional 18" }, rows: [["Groom's Moon sign", rn(signOf(x))], ["Bride's Moon sign", rn(signOf(y))]], tables: [{ title: "The eight kootas", head: ["Koota", "Points", "Groom", "Bride", "About"], rows: g.rows.map((r) => [r[0], `${r[4]} / ${r[5]}`, r[2], r[3], r[1]]) }], notes: [...(g.nadi ? ["Nadi dosha: both have the same nadi. Many traditions cancel it in set cases, so ask a priest you trust."] : []), "Use this when you know the birth stars but not the birth times. Manglik needs the full birth details: see Kundli matching.", NOTE] }; } },
  "rashi-by-name-calculator": { people: [], fields: [{ key: "name", label: "Name", type: "text", def: "Asha" }], run: ({ f }) => { const r = nameRashi(f.name); if (!r.length) throw new Error("Type a name with letters from A to Z. A few sounds are not linked with any nakshatra."); const b = r[0]; return { headline: { label: "Rashi by name (Naam Rashi)", value: rn(b.sign), note: `${NAKSHATRAS[b.nak]}, pada ${b.pada}, from the sound "${b.sound}"` }, rows: [["Ruling planet", LORD[b.sign]]], tables: r.length > 1 ? [{ title: "Other close sounds", head: ["Sound", "Nakshatra", "Pada", "Rashi"], rows: r.slice(1, 8).map((x) => [x.sound, NAKSHATRAS[x.nak], x.pada, rn(x.sign)]) }] : [], notes: ["This works backwards from the sounds given to each pada, so it is only right when the name was chosen that way. Your birth Rashi comes from the birth time.", "Spellings differ, so look at the other sounds too.", NOTE] }; } },
  "gochar-calculator": { people: BIRTH, fields: [ON("Date")], run: ({ p: [a], f }) => { const c = kundli(a), m = signOf(c.moon), d = noon(f.on, a.at.tz), rows = G.map((n) => { const x = sidLon(n, d), h = from(signOf(x), m); return [n, rn(signOf(x)), h, GOCHAR[n].includes(h) ? "good" : "mixed"]; }); return { headline: { label: "Good transits", value: `${rows.filter((r) => r[3] === "good").length} of 9`, note: `from Moon sign ${rn(m)}` }, tables: [{ title: `Gochar on ${dayText(d, a.at.tz)}`, head: ["Graha", "Now in", "House from Moon", "By tradition"], rows }], notes: ["Vedha (blocking) is not counted.", ...(a.unknown ? [NO_TIME] : []), NOTE] }; } },
  "tara-bala-chandra-bala-calculator": { people: BIRTH, fields: [ON("From"), PLACE], run: ({ p: [a], f }) => { const c = kundli(a), n0 = nak(c.moon).i, m = signOf(c.moon), rows = Array.from({ length: 30 }, (_, i) => { const d = ymdPlus(f.on, i), s = sunDay(d.y, d.m, d.d, f.at), x = sidLon("Moon", s.rise), t = ((nak(x).i - n0 + 27) % 27) % 9, h = from(signOf(x), m), cb = GOCHAR.Moon.includes(h); return [dayText(s.rise, f.at.tz), nak(x).name, `${TARA[t]}${TARA_OK[t] ? " ✓" : ""}`, `${h}${cb ? " ✓" : ""}`, TARA_OK[t] && cb ? "good" : TARA_OK[t] || cb ? "fair" : "weak"]; }); return { headline: { label: "Good days in the next 30", value: rows.filter((r) => r[4] === "good").length }, tables: [{ title: "Read at sunrise", head: ["Date", "Nakshatra", "Tara bala", "Chandra bala", "Day"], rows }], notes: ["Tara bala counts from your birth nakshatra, Chandra bala counts the Moon's house from your Moon sign.", ...(a.unknown ? [NO_TIME] : []), NOTE] }; } },
  "baby-name-letter-calculator": { people: ["Baby's birth details"], fields: [], run: ({ p: [a] }) => { const c = kundli(a), n = nak(c.moon), l = NAK[n.i][5].split(" "); return { headline: { label: "First sound for the name", value: l[n.pada - 1], note: `${n.name}, pada ${n.pada}` }, rows: [["Moon sign", rn(signOf(c.moon))], ["All four sounds of the nakshatra", l.join(", ")]], notes: ["Pick any name that starts with this sound. If the family prefers, any of the four sounds of the nakshatra is also used.", ...(a.unknown ? [NO_TIME] : []), "Spellings of the sounds differ between regions."] }; } },
  "muhurat-finder": { sky: true, people: [], fields: [{ key: "kind", label: "For", type: "select", def: "marriage", options: Object.entries(EVENTS).map(([k, e]) => [k, e.label]) }, ON("From"), { key: "days", label: "Look ahead", type: "select", def: "90", options: [["30", "30 days"], ["90", "90 days"], ["180", "6 months"], ["365", "1 year"]] }, PLACE], run: ({ f }) => { const m = muhuratDays(f.kind, f.on, Number(f.days), f.at), tz = f.at.tz; return { headline: { label: EVENTS[f.kind].label, value: `${m.length} ${m.length === 1 ? "day" : "days"}`, note: m[0] ? `first: ${WD[m[0].d.wd]}, ${dayText(m[0].rise, tz)}` : "try a longer range" }, tables: [{ title: "Days that pass the basic checks", head: ["Date", "Day", "Nakshatra", "Until", "Tithi at sunrise", "Abhijit"], rows: m.map((x) => [dayText(x.rise, tz), WD[x.d.wd], x.nak, x.ends ? when(x.ends, tz) : "-", x.tithi + (x.vishti ? " (Bhadra at sunrise)" : ""), x.abhijit ? `${clock(x.abhijit[0], tz)} to ${clock(x.abhijit[1], tz)}` : "-"]) }], notes: ["Checked at sunrise: weekday, nakshatra, and no Rikta tithi (4, 9, 14) or Amavasya." + (EVENTS[f.kind].combust ? " Days when Jupiter or Venus is too close to the Sun are left out." : "") + (EVENTS[f.kind].sun ? " The Sun must be in a sign used for weddings." : ""), "This is a first filter. Chaturmas, adhika month, the lagna of the hour and the couple's own charts are not checked, so confirm the time with your priest.", WHEN(tz)] }; } },
  "choghadiya-calculator": { sky: true, people: [], fields: [ON("Date"), PLACE], run: ({ f, now }) => { const c = choghadiya(f.on, f.at), cur = c.find((x) => now >= x.from && now < x.to), tz = f.at.tz, t = (l) => l.map((x) => [`${clock(x.from, tz)} to ${clock(x.to, tz)}`, x.name, CHO_GOOD[x.name]]); return { headline: cur ? { label: "Choghadiya now", value: cur.name, note: CHO_GOOD[cur.name] } : { label: "First of the day", value: c[0].name, note: CHO_GOOD[c[0].name] }, tables: [{ title: "Day (sunrise to sunset)", head: ["Time", "Name", "Use"], rows: t(c.slice(0, 8)) }, { title: "Night (sunset to sunrise)", head: ["Time", "Name", "Use"], rows: t(c.slice(8)) }], notes: ["The day and the night are each cut into eight, so the length changes with the season.", WHEN(tz)] }; } },
  "panchak-calculator": { sky: true, people: [], fields: [{ key: "year", label: "Year", type: "int", def: "year", min: 1800, max: 2199 }, PLACE], run: ({ f, now }) => { const a = crossings((d) => gap(sidLon("Moon", d), 300), utc(f.year - 1, 12, 20), utc(f.year + 1, 1, 10), DAY / 2), rows = a.map((x) => { const e = crossings((d) => gap(sidLon("Moon", d), 0), new Date(+x.date + DAY), new Date(+x.date + 7 * DAY), DAY / 2)[0].date; return [x.date, e]; }).filter(([s, e]) => e > instantAt(f.year, 1, 1, 0, 0, f.at.tz) && s < instantAt(f.year + 1, 1, 1, 0, 0, f.at.tz)), live = rows.find(([s, e]) => now >= s && now < e); return { headline: { label: "Panchak right now", value: live ? "Yes" : "No", note: live ? `until ${when(live[1], f.at.tz)}` : undefined }, tables: [{ title: `Panchak in ${f.year}`, head: ["Starts", "Ends"], rows: rows.map((r) => r.map((x) => when(x, f.at.tz))) }], notes: ["Panchak is the time the Moon spends in Kumbha and Meena, about five days every month. Tradition avoids starting building work and journeys south.", WHEN(f.at.tz)] }; } },
};
function WHEN(tz) { return `Times are in ${tz}, on a 24-hour clock.`; }
void GRAHA;
