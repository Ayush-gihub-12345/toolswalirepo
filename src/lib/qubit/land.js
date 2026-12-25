// Land units of India, its neighbours, Britain and America. Every size is in square feet. A bigha has no single size, so
// units that change from place to place live in REGIONS, and the ones that do not live in FIXED. All pure.
export const SQM = 0.09290304; // one square foot in square metres
export const ACRE = 43560;

export const NAMES = {
  sqft: "Square feet", sqm: "Square metres", gaj: "Gaj (square yards)", acre: "Acres (ekad)", hectare: "Hectares", are: "Ares", decimal: "Decimal / dismil / cent",
  bigha: "Bigha", biswa: "Biswa", biswansi: "Biswansi", katha: "Katha", dhur: "Dhur", chatak: "Chatak", lessa: "Lessa", guntha: "Guntha", anna: "Anna", cent: "Cent", ground: "Ground", ankanam: "Ankanam", kuzhi: "Kuzhi",
  kanal: "Kanal", marla: "Marla", sarsai: "Sarsai", killa: "Killa", murabba: "Murabba", ropani: "Ropani", aana: "Aana", paisa: "Paisa", daam: "Daam",
  rood: "Roods", perch: "Perches (square rods)", sqchain: "Square chains", hide: "Hides", sqmile: "Square miles", section: "Sections", quarter: "Quarter sections", forty: "Forties (quarter-quarters)", township: "Townships",
};
const one = { sqft: "square foot", sqm: "square metre", gaj: "gaj", acre: "acre", hectare: "hectare", are: "are", decimal: "decimal", rood: "rood", perch: "perch", sqchain: "square chain", hide: "hide", sqmile: "square mile", section: "section", quarter: "quarter section", forty: "forty", township: "township" };
const many = { sqft: "square feet", sqm: "square metres", gaj: "gaj", acre: "acres", hectare: "hectares", are: "ares", decimal: "decimal", rood: "roods", perch: "perches", sqchain: "square chains", hide: "hides", sqmile: "square miles", section: "sections", quarter: "quarter sections", forty: "forties", township: "townships", cent: "cents" };
export const word = (k, n = 2) => (n === 1 ? one[k] : many[k]) || NAMES[k].toLowerCase();

const FIXED = { sqft: 1, sqm: 1 / SQM, gaj: 9, are: 100 / SQM, decimal: 435.6, acre: ACRE, hectare: 10000 / SQM };
const COMMON = ["sqft", "gaj", "sqm", "decimal", "acre", "hectare"];
const bigha = (size, extra = {}) => ({ bigha: size, biswa: size / 20, biswansi: size / 400, ...extra });
const PUNJAB = { sarsai: 30.25, marla: 272.25, kanal: 5445, killa: ACRE, murabba: 25 * ACRE };
const BENGAL = { chatak: 45, katha: 720, bigha: 14400 };

// key: [name, local units, a note]
const R = {
  up: ["Uttar Pradesh (pucca bigha)", bigha(27225), "A pucca bigha is 3,025 gaj. Some western districts use a small kachha bigha, a third of it."],
  upk: ["Uttar Pradesh (kachha bigha)", bigha(9075), "A kachha bigha is about 1,008 gaj, a third of the pucca bigha."],
  bihar: ["Bihar", { dhur: 68.0625, katha: 1361.25, bigha: 27225 }, "20 dhur make a katha and 20 katha a bigha. The katha changes between districts, because the local measuring rod (laggi) does."],
  jharkhand: ["Jharkhand", { dhur: 68.0625, katha: 1361.25, bigha: 27225 }, "Many records follow the Bihar sizes. Some districts have their own katha, and newer records use decimal and acre."],
  rajasthan: ["Rajasthan (pucca bigha)", bigha(27225), "A pucca bigha is a square of 165 feet, or 3,025 gaj."],
  rajasthank: ["Rajasthan (kachha bigha)", bigha(17424), "A kachha bigha is a square of 132 feet, or 1,936 gaj."],
  gujarat: ["Gujarat", { ...bigha(17424), guntha: 1089 }, "A bigha is 16 guntha in most of Gujarat. Some areas count more guntha to a bigha."],
  mp: ["Madhya Pradesh", { katha: 600, ...bigha(12000) }, "Often taken as 12,000 square feet, or 20 katha of 600. Revenue records use hectares."],
  haryana: ["Haryana", { ...PUNJAB, ...bigha(9075) }, "Records use kanal and marla. A kachha bigha is about 1,008 gaj."],
  punjab: ["Punjab", { ...PUNJAB, ...bigha(9075) }, "Records use kanal and marla: 20 marla make a kanal and 8 kanal make a killa, which is one acre."],
  delhi: ["Delhi", bigha(9075), "A bigha is about 1,008 gaj, so an acre is 4.8 bigha."],
  hp: ["Himachal Pradesh", bigha(8712), "Five bigha make an acre."],
  uk: ["Uttarakhand", { ...bigha(6804), nali: 2160 }, "A bigha is about 756 gaj. The hills count in nali of 240 gaj."],
  wb: ["West Bengal", BENGAL, "16 chatak make a katha and 20 katha a bigha, about 33 decimal."],
  assam: ["Assam", { lessa: 144, katha: 2880, bigha: 14400 }, "20 lessa make a katha and 5 katha a bigha."],
  mh: ["Maharashtra and Karnataka", { anna: 1089 / 16, guntha: 1089 }, "40 guntha make an acre. A guntha is a square of 33 feet."],
  tn: ["Tamil Nadu and Kerala", { kuzhi: 144, cent: 435.6, ground: 2400 }, "100 cents make an acre. A ground is 2,400 square feet in Chennai."],
  ap: ["Andhra Pradesh and Telangana", { ankanam: 72, cent: 435.6, guntha: 1089 }, "An ankanam is taken as 72 square feet. Some towns use 36."],
  nepal: ["Nepal", { daam: 21.390625, paisa: 85.5625, aana: 342.25, ropani: 5476, dhur: 182.25, katha: 3645, bigha: 72900 }, "Hills use ropani and aana. The Terai uses bigha, kattha and dhur."],
  bd: ["Bangladesh", BENGAL, "20 katha make a bigha, about 33 decimal (shotok)."],
  pakistan: ["Pakistan (standard marla)", PUNJAB, "A standard marla is 272.25 square feet."],
  pakistan225: ["Pakistan (225 sq ft marla)", { marla: 225, kanal: 4500 }, "Many housing societies sell a marla of 225 square feet."],
  britain: ["Britain", { perch: 272.25, sqchain: 4356, rood: 10890, hide: 120 * ACRE, sqmile: 640 * ACRE }, "40 perches make a rood and 4 roods an acre. A hide was a farm that could keep one family, often put at 120 acres."],
  usa: ["United States", { perch: 272.25, sqchain: 4356, forty: 40 * ACRE, quarter: 160 * ACRE, section: 640 * ACRE, sqmile: 640 * ACRE, township: 23040 * ACRE }, "A section is one square mile of 640 acres, and 36 sections make a township."],
};
NAMES.nali = "Nali";
export const REGIONS = Object.entries(R).map(([id, [name, units, note]]) => ({ id, name, note, local: Object.keys(units).sort((a, b) => units[a] - units[b]), units: { ...FIXED, ...units } }));
export const region = (id) => REGIONS.find((r) => r.id === id);
/** Units to list for a place: its own from small to large, then the ones used everywhere. */
export const unitsOf = (r) => [...r.local, ...COMMON.filter((k) => !r.local.includes(k) && !(k === "decimal" && r.local.includes("cent")))];
/** The unit to say an area in: the largest local one of which there is a tenth or more. */
export const mainUnit = (sqft, r) => [...r.local].reverse().find((k) => sqft / r.units[k] >= 0.1) || "sqft";
/** The unit people of a place think in first. */
export const usual = (r) => ["bigha", "ropani", "kanal", "guntha", "cent"].find((k) => r.local.includes(k)) || "acre";
export const convert = (x, from, to, r) => (x * r.units[from]) / r.units[to];
export function neat(x) {
  if (!Number.isFinite(x)) return "–";
  const a = Math.abs(x), d = a >= 1000 ? 2 : a >= 1 ? 4 : 6;
  return a > 0 && a < 1e-6 ? x.toExponential(3) : x.toLocaleString("en-IN", { maximumFractionDigits: d });
}

// Lengths used to measure land, in feet.
export const LENGTHS = { ft: ["Feet", 1], m: ["Metres", 1 / 0.3048], gaj: ["Gaj (yards)", 3], hath: ["Hath (cubits)", 1.5], karam: ["Karam (5½ ft)", 5.5], gatha: ["Gatha (8¼ ft)", 8.25], jarib: ["Jarib, Shahjahani (165 ft)", 165], link: ["Kadi / link", 0.66], chain: ["Chain, Gunter's (66 ft)", 66], rod: ["Rods / poles / perches", 16.5], furlong: ["Furlongs", 660], mile: ["Miles", 5280], km: ["Kilometres", 1000 / 0.3048] };

// Areas written in steps, such as 3 bigha 12 biswa 5 biswansi: units, how many of each make the one before, and a place.
export const STEPS = {
  "bigha-biswa-biswansi-calculator": { units: ["bigha", "biswa", "biswansi"], per: [20, 20], places: ["up", "upk", "rajasthan", "rajasthank", "haryana", "delhi", "hp", "uk", "gujarat"] },
  "bigha-katha-dhur-calculator": { units: ["bigha", "katha", "dhur"], per: [20, 20], places: ["bihar", "jharkhand", "nepal"] },
  "bigha-katha-chatak-calculator": { units: ["bigha", "katha", "chatak"], per: [20, 16], places: ["wb", "bd"] },
  "bigha-katha-lessa-calculator": { units: ["bigha", "katha", "lessa"], per: [5, 20], places: ["assam"] },
  "kanal-marla-sarsai-calculator": { units: ["kanal", "marla", "sarsai"], per: [20, 9], places: ["punjab", "haryana", "pakistan"] },
  "acre-guntha-anna-calculator": { units: ["acre", "guntha", "anna"], per: [40, 16], places: ["mh"] },
  "hectare-are-square-metre-calculator": { units: ["hectare", "are", "sqm"], per: [100, 100], places: ["mh"] },
  "acre-cent-calculator": { units: ["acre", "cent"], per: [100], places: ["tn", "ap"] },
  "ropani-aana-paisa-daam-calculator": { units: ["ropani", "aana", "paisa", "daam"], per: [16, 4, 4], places: ["nepal"] },
  "acre-rood-perch-calculator": { units: ["acre", "rood", "perch"], per: [4, 40], places: ["britain"] },
};
const tail = (per, i) => per.slice(i).reduce((a, b) => a * b, 1);
/** [3, 12, 5] in the smallest unit. */
export const toSmall = (parts, per) => parts.reduce((s, x, i) => s + (Number(x) || 0) * tail(per, i), 0);
export function toSteps(small, per) {
  let left = Math.round(Math.abs(small) * 1e4) / 1e4;
  return Array.from({ length: per.length + 1 }, (_, i) => { const size = tail(per, i); if (i === per.length) return Math.round(left * 1e4) / 1e4; const n = Math.floor(left / size + 1e-9); left = Math.max(0, left - n * size); return n; });
}

const heron = (a, b, c) => { const s = (a + b + c) / 2, x = s * (s - a) * (s - b) * (s - c); return x > 0 ? Math.sqrt(x) : null; };
/** A plot with sides a, b, c, d in order and the diagonal from the start of a to the end of b. Any length unit. */
export function fourSides(a, b, c, d, diagonal) {
  if (diagonal) {
    const one = heron(a, b, diagonal), two = heron(c, d, diagonal);
    if (one == null || two == null) throw new Error("These sides and this diagonal cannot meet. Measure them again.");
    // Corners for the drawing, with the diagonal lying flat.
    const xb = (a * a + diagonal ** 2 - b * b) / (2 * diagonal), xd = (d * d + diagonal ** 2 - c * c) / (2 * diagonal);
    return { area: one + two, exact: true, corners: [[0, 0], [xb, (-2 * one) / diagonal], [diagonal, 0], [xd, (2 * two) / diagonal]] };
  }
  if (Math.max(a, b, c, d) * 2 >= a + b + c + d) throw new Error("One side is longer than the other three together, so they cannot close.");
  const s = (a + b + c + d) / 2;
  return { area: ((a + c) / 2) * ((b + d) / 2), exact: false, most: Math.sqrt((s - a) * (s - b) * (s - c) * (s - d)) };
}
export const threeSides = (a, b, c) => { const x = heron(a, b, c); if (x == null) throw new Error("Two sides of a triangle must be longer together than the third."); return x; };

/** "1/3", "0.25", "25%" or "2" as a number. */
export function share(text) {
  const s = String(text).trim(), f = /^(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/.exec(s), p = /^(\d+(?:\.\d+)?)\s*%$/.exec(s);
  const n = f ? f[1] / f[2] : p ? p[1] / 100 : /^\d+(\.\d+)?$/.test(s) ? Number(s) : NaN;
  if (!Number.isFinite(n) || n < 0) throw new Error(`"${s}" is not a share. Write it like 1/3, 25% or 2.`);
  return n;
}

/** An American description by aliquot parts, such as "NE1/4 of the SW1/4". Read from the right: each part is cut from the next. */
export function aliquot(text) {
  const parts = [...String(text).toUpperCase().replace(/¼/g, "1/4").replace(/½/g, "1/2").matchAll(/\b(NE|NW|SE|SW|N|S|E|W)\s*\.?\s*(?:1\s*)?\/\s*([24])/g)].map((m) => [m[1], Number(m[2])]);
  if (!parts.length) throw new Error("Write parts like NE1/4 of the SW1/4.");
  let [x, y, w, h] = [0, 0, 1, 1];
  for (const [d, n] of [...parts].reverse()) {
    if ((d.length === 2) !== (n === 4)) throw new Error(`${d}1/${n} is not a usual part. Quarters are NE, NW, SE and SW, and halves are N, S, E and W.`);
    if (/E/.test(d)) x += w / 2;
    if (/S/.test(d)) y += h / 2;
    if (/[EW]/.test(d)) w /= 2;
    if (/[NS]/.test(d)) h /= 2;
  }
  return { acres: 640 * w * h, box: [x, y, w, h], parts };
}
