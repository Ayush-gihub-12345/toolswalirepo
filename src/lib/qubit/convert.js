// Conversion helpers for QubitTools: number bases, Roman numerals, number to words, colours, fuel economy, cooking
// measures and time zones. Pure functions, no network: everything runs in the browser.

// ---------------------------------------------------------------------------------------------------------------
// Number bases (whole numbers of any size, bases 2 to 36)
// ---------------------------------------------------------------------------------------------------------------
const DIGITS = "0123456789abcdefghijklmnopqrstuvwxyz";

/** Convert a whole number written in `from` to `to`. Spaces, underscores and a 0x/0b/0o prefix are allowed. Returns { ok, value, error }. */
export function baseConvert(input, from, to) {
  if (!Number.isInteger(from) || !Number.isInteger(to) || from < 2 || from > 36 || to < 2 || to > 36) return { ok: false, error: "Bases go from 2 to 36." };
  let s = String(input ?? "").trim().toLowerCase().replace(/[\s_,]/g, "");
  let neg = false;
  if (s[0] === "-" || s[0] === "+") { neg = s[0] === "-"; s = s.slice(1); }
  const prefix = { 16: "0x", 2: "0b", 8: "0o" }[from];
  if (prefix && s.startsWith(prefix)) s = s.slice(prefix.length);
  if (!s) return { ok: false, error: "" };
  let n = 0n;
  const B = BigInt(from);
  for (const ch of s) {
    const d = DIGITS.indexOf(ch);
    if (d < 0 || d >= from) return { ok: false, error: `"${ch}" is not a base ${from} digit.` };
    n = n * B + BigInt(d);
  }
  const out = n.toString(to);
  return { ok: true, value: (neg && n !== 0n ? "-" : "") + out, big: n };
}

// ---------------------------------------------------------------------------------------------------------------
// Roman numerals (1 to 3999)
// ---------------------------------------------------------------------------------------------------------------
const ROMAN = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
export function toRoman(n) {
  if (!Number.isInteger(n) || n < 1 || n > 3999) return null;
  let out = "";
  for (const [v, s] of ROMAN) while (n >= v) { out += s; n -= v; }
  return out;
}
/** The number for a Roman numeral, or null if it is not written in the standard way (so IIII and VX are refused). */
export function fromRoman(text) {
  const s = String(text ?? "").trim().toUpperCase();
  if (!/^[MDCLXVI]+$/.test(s)) return null;
  const val = { M: 1000, D: 500, C: 100, L: 50, X: 10, V: 5, I: 1 };
  let n = 0;
  for (let i = 0; i < s.length; i++) {
    const a = val[s[i]], b = val[s[i + 1]] || 0;
    n += a < b ? -a : a;
  }
  return toRoman(n) === s ? n : null;
}

// ---------------------------------------------------------------------------------------------------------------
// Numbers in words
// ---------------------------------------------------------------------------------------------------------------
const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
function below1000(n) {
  const parts = [];
  if (n >= 100) { parts.push(`${ONES[Math.floor(n / 100)]} hundred`); n %= 100; }
  if (n >= 20) parts.push(TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : ""));
  else if (n > 0) parts.push(ONES[n]);
  return parts.join(" ");
}
const INTL_SCALES = ["", "thousand", "million", "billion", "trillion", "quadrillion", "quintillion"];

/** Whole number (BigInt, 0 or more) in English words. system "intl" groups by thousands, "indian" uses lakh and crore. */
export function wholeToWords(big, system = "intl") {
  let n = BigInt(big);
  if (n === 0n) return "zero";
  const parts = [];
  if (system === "indian") {
    const crore = n / 10000000n;
    n %= 10000000n;
    if (crore > 0n) parts.push(`${wholeToWords(crore, "indian")} crore`);
    const lakh = Number(n / 100000n); n %= 100000n;
    const thousand = Number(n / 1000n); n %= 1000n;
    if (lakh) parts.push(`${below1000(lakh)} lakh`);
    if (thousand) parts.push(`${below1000(thousand)} thousand`);
    if (n > 0n) parts.push(below1000(Number(n)));
    return parts.join(" ");
  }
  const groups = [];
  while (n > 0n) { groups.push(Number(n % 1000n)); n /= 1000n; }
  if (groups.length > INTL_SCALES.length) return null;
  for (let i = groups.length - 1; i >= 0; i--) if (groups[i]) parts.push(`${below1000(groups[i])}${INTL_SCALES[i] ? ` ${INTL_SCALES[i]}` : ""}`);
  return parts.join(" ");
}

/**
 * A typed number in words. Accepts commas and one decimal point. With `currency` the fraction is read as paise or cents.
 * Returns { ok, text, error }.
 */
export function numberToWords(input, { system = "intl", currency = "" } = {}) {
  let s = String(input ?? "").trim().replace(/[,\s_]/g, "");
  if (!s) return { ok: false, error: "" };
  let neg = false;
  if (s[0] === "-") { neg = true; s = s.slice(1); }
  if (!/^\d*\.?\d*$/.test(s) || s === "." ) return { ok: false, error: "Type digits only, with at most one decimal point." };
  const [i = "0", f = ""] = s.split(".");
  const intPart = (i || "0").replace(/^0+(?=\d)/, "");
  if (intPart.length > 21) return { ok: false, error: "That number is too long (21 digits at most)." };
  const w = wholeToWords(BigInt(intPart), system);
  if (w == null) return { ok: false, error: "That number is too large." };
  let text;
  if (currency) {
    const names = currency === "inr" ? ["rupee", "rupees", "paisa", "paise"] : currency === "usd" ? ["dollar", "dollars", "cent", "cents"] : ["pound", "pounds", "penny", "pence"];
    const frac = Number((f + "00").slice(0, 2));
    const whole = BigInt(intPart);
    text = `${w} ${whole === 1n ? names[0] : names[1]}`;
    if (frac) text += ` and ${wholeToWords(BigInt(frac), "intl")} ${frac === 1 ? names[2] : names[3]}`;
    text += " only";
  } else {
    text = w;
    if (f) text += ` point ${[...f].map((d) => ONES[Number(d)]).join(" ")}`;
  }
  if (neg && /[1-9]/.test(s)) text = `minus ${text}`;
  return { ok: true, text: text.charAt(0).toUpperCase() + text.slice(1) };
}

// ---------------------------------------------------------------------------------------------------------------
// Colours
// ---------------------------------------------------------------------------------------------------------------
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
export function rgbToHex({ r, g, b }) {
  return `#${[r, g, b].map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, "0")).join("")}`.toUpperCase();
}
export function rgbToHsl({ r, g, b }) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  const l = (max + min) / 2;
  let h = 0, s = 0;
  if (d) {
    s = d / (1 - Math.abs(2 * l - 1));
    if (max === r) h = ((g - b) / d) % 6; else if (max === g) h = (b - r) / d + 2; else h = (r - g) / d + 4;
    h *= 60; if (h < 0) h += 360;
  }
  return { h: Math.round(h) % 360, s: Math.round(s * 100), l: Math.round(l * 100) };
}
export function hslToRgb({ h, s, l }) {
  h = ((h % 360) + 360) % 360; s = clamp(s, 0, 100) / 100; l = clamp(l, 0, 100) / 100;
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return { r: Math.round((r + m) * 255), g: Math.round((g + m) * 255), b: Math.round((b + m) * 255) };
}
export function rgbToCmyk({ r, g, b }) {
  const rr = r / 255, gg = g / 255, bb = b / 255;
  const k = 1 - Math.max(rr, gg, bb);
  if (k >= 1) return { c: 0, m: 0, y: 0, k: 100 };
  return { c: Math.round(((1 - rr - k) / (1 - k)) * 100), m: Math.round(((1 - gg - k) / (1 - k)) * 100), y: Math.round(((1 - bb - k) / (1 - k)) * 100), k: Math.round(k * 100) };
}
/** Read #rgb, #rrggbb, rgb(r, g, b) or hsl(h, s%, l%). Returns { r, g, b } or null. */
export function parseColor(text) {
  const t = String(text ?? "").trim().toLowerCase();
  let m = /^#?([0-9a-f]{3})$/.exec(t);
  if (m) { const [a, b, c] = m[1]; return { r: parseInt(a + a, 16), g: parseInt(b + b, 16), b: parseInt(c + c, 16) }; }
  m = /^#?([0-9a-f]{6})$/.exec(t);
  if (m) return { r: parseInt(m[1].slice(0, 2), 16), g: parseInt(m[1].slice(2, 4), 16), b: parseInt(m[1].slice(4, 6), 16) };
  m = /^rgb\(\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*\)$/.exec(t);
  if (m && [m[1], m[2], m[3]].every((v) => Number(v) <= 255)) return { r: Number(m[1]), g: Number(m[2]), b: Number(m[3]) };
  m = /^hsl\(\s*(-?\d{1,3}(?:\.\d+)?)\s*[, ]\s*(\d{1,3})%?\s*[, ]\s*(\d{1,3})%?\s*\)$/.exec(t);
  if (m && Number(m[2]) <= 100 && Number(m[3]) <= 100) return hslToRgb({ h: Number(m[1]), s: Number(m[2]), l: Number(m[3]) });
  return null;
}
/** WCAG contrast ratio between two colours (1 to 21). */
export function contrastRatio(a, b) {
  const lum = ({ r, g, b }) => [r, g, b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

// ---------------------------------------------------------------------------------------------------------------
// Fuel economy
// ---------------------------------------------------------------------------------------------------------------
export const FUEL_UNITS = [
  { id: "kmpl", name: "Kilometres per litre (km/l)" },
  { id: "l100", name: "Litres per 100 km (L/100 km)" },
  { id: "mpgus", name: "Miles per US gallon (mpg US)" },
  { id: "mpguk", name: "Miles per UK gallon (mpg UK)" },
];
const MPG_US = 235.214583, MPG_UK = 282.480936; // L/100 km x mpg
export function fuelConvert(value, from, to) {
  if (!Number.isFinite(value) || value <= 0) return null;
  const l100 = from === "kmpl" ? 100 / value : from === "l100" ? value : (from === "mpgus" ? MPG_US : MPG_UK) / value;
  return to === "kmpl" ? 100 / l100 : to === "l100" ? l100 : (to === "mpgus" ? MPG_US : MPG_UK) / l100;
}

// ---------------------------------------------------------------------------------------------------------------
// Cooking measures
// ---------------------------------------------------------------------------------------------------------------
export const COOK_VOLUME = [
  { id: "tsp", name: "Teaspoon (US)", ml: 4.92892 },
  { id: "tbsp", name: "Tablespoon (US)", ml: 14.7868 },
  { id: "floz", name: "Fluid ounce (US)", ml: 29.5735 },
  { id: "cup", name: "Cup (US)", ml: 236.588 },
  { id: "mcup", name: "Cup (metric, 250 ml)", ml: 250 },
  { id: "ml", name: "Millilitre", ml: 1 },
  { id: "l", name: "Litre", ml: 1000 },
];
export const COOK_WEIGHT = [
  { id: "g", name: "Gram", g: 1 },
  { id: "kg", name: "Kilogram", g: 1000 },
  { id: "oz", name: "Ounce", g: 28.3495 },
  { id: "lb", name: "Pound", g: 453.592 },
];
// Approximate grams in one US cup. Real packing varies by brand and how you scoop, so treat these as a guide.
export const INGREDIENTS = [
  { id: "water", name: "Water", cup: 237 },
  { id: "milk", name: "Milk", cup: 245 },
  { id: "flour", name: "Plain flour (maida)", cup: 125 },
  { id: "wholewheat", name: "Whole wheat flour (atta)", cup: 120 },
  { id: "sugar", name: "Sugar", cup: 200 },
  { id: "brownsugar", name: "Brown sugar (packed)", cup: 213 },
  { id: "icing", name: "Icing sugar", cup: 120 },
  { id: "butter", name: "Butter", cup: 227 },
  { id: "ghee", name: "Ghee", cup: 224 },
  { id: "oil", name: "Cooking oil", cup: 218 },
  { id: "honey", name: "Honey", cup: 340 },
  { id: "rice", name: "Rice (uncooked)", cup: 185 },
  { id: "oats", name: "Rolled oats", cup: 90 },
  { id: "cocoa", name: "Cocoa powder", cup: 85 },
  { id: "salt", name: "Table salt", cup: 292 },
];
/** Convert a cooking amount. Moving between volume and weight needs an ingredient id. Returns the number or null. */
export function cookConvert(amount, from, to, ingredientId) {
  if (!Number.isFinite(amount) || amount < 0) return null;
  const vf = COOK_VOLUME.find((u) => u.id === from), wf = COOK_WEIGHT.find((u) => u.id === from);
  const vt = COOK_VOLUME.find((u) => u.id === to), wt = COOK_WEIGHT.find((u) => u.id === to);
  if (!(vf || wf) || !(vt || wt)) return null;
  if (vf && vt) return (amount * vf.ml) / vt.ml;
  if (wf && wt) return (amount * wf.g) / wt.g;
  const ing = INGREDIENTS.find((i) => i.id === ingredientId);
  if (!ing) return null;
  const gPerMl = ing.cup / 236.588;
  if (vf && wt) return (amount * vf.ml * gPerMl) / wt.g;
  return (amount * wf.g) / gPerMl / vt.ml;
}
export const OVEN = [
  { gas: "1/4", c: 110, f: 225, feel: "Very cool" },
  { gas: "1/2", c: 120, f: 250, feel: "Very cool" },
  { gas: "1", c: 140, f: 275, feel: "Cool" },
  { gas: "2", c: 150, f: 300, feel: "Cool" },
  { gas: "3", c: 170, f: 325, feel: "Moderate" },
  { gas: "4", c: 180, f: 350, feel: "Moderate" },
  { gas: "5", c: 190, f: 375, feel: "Moderately hot" },
  { gas: "6", c: 200, f: 400, feel: "Hot" },
  { gas: "7", c: 220, f: 425, feel: "Hot" },
  { gas: "8", c: 230, f: 450, feel: "Very hot" },
  { gas: "9", c: 240, f: 475, feel: "Very hot" },
];
export const cToF = (c) => (c * 9) / 5 + 32;
export const fToC = (f) => ((f - 32) * 5) / 9;

// ---------------------------------------------------------------------------------------------------------------
// Time zones (from the browser's own time zone data)
// ---------------------------------------------------------------------------------------------------------------
const partsIn = (date, tz) => {
  const o = {};
  for (const p of new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric" }).formatToParts(date)) if (p.type !== "literal") o[p.type] = Number(p.value);
  return o;
};
/** Minutes the zone is ahead of UTC at an instant. */
export function zoneOffset(date, tz) {
  const p = partsIn(date, tz);
  return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute, p.second) - Math.floor(date.getTime() / 1000) * 1000) / 60000);
}
/** The instant when a wall clock reads this time in the zone. Times skipped by a clock change land just after the gap. */
export function wallToInstant(y, m, d, hh, mm, tz) {
  const wall = Date.UTC(y, m - 1, d, hh, mm);
  let t = wall - zoneOffset(new Date(wall), tz) * 60000;
  t = wall - zoneOffset(new Date(t), tz) * 60000;
  return new Date(t);
}
export function offsetLabel(minutes) {
  const sign = minutes < 0 ? "-" : "+";
  const a = Math.abs(minutes);
  return `UTC${sign}${String(Math.floor(a / 60)).padStart(2, "0")}:${String(a % 60).padStart(2, "0")}`;
}
export const CITY_ZONES = [
  ["New Delhi / Mumbai (India)", "Asia/Kolkata"], ["Kathmandu", "Asia/Kathmandu"], ["Dhaka", "Asia/Dhaka"], ["Karachi", "Asia/Karachi"], ["Colombo", "Asia/Colombo"],
  ["Dubai", "Asia/Dubai"], ["Riyadh", "Asia/Riyadh"], ["Tehran", "Asia/Tehran"], ["Istanbul", "Europe/Istanbul"], ["Moscow", "Europe/Moscow"],
  ["Cairo", "Africa/Cairo"], ["Nairobi", "Africa/Nairobi"], ["Lagos", "Africa/Lagos"], ["Johannesburg", "Africa/Johannesburg"],
  ["London", "Europe/London"], ["Paris / Berlin", "Europe/Paris"], ["Reykjavik", "Atlantic/Reykjavik"],
  ["New York", "America/New_York"], ["Chicago", "America/Chicago"], ["Denver", "America/Denver"], ["Los Angeles", "America/Los_Angeles"],
  ["Toronto", "America/Toronto"], ["Mexico City", "America/Mexico_City"], ["Sao Paulo", "America/Sao_Paulo"],
  ["Bangkok", "Asia/Bangkok"], ["Singapore", "Asia/Singapore"], ["Hong Kong", "Asia/Hong_Kong"], ["Beijing / Shanghai", "Asia/Shanghai"],
  ["Tokyo", "Asia/Tokyo"], ["Seoul", "Asia/Seoul"], ["Sydney", "Australia/Sydney"], ["Auckland", "Pacific/Auckland"], ["UTC", "UTC"],
];
