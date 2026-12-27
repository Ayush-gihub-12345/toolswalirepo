// Pages to print: ruled and squared paper, school worksheets and calendars. Each is drawn here as SVG or HTML.
import { range, rows, trim } from "./make.js";


// kind | name | the spacings in millimetres

/** One sheet, in millimetres. */
export function random(seed) {
  let a = seed >>> 0 || 1;
  return (lo, hi) => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return lo + Math.floor((((t ^ (t >>> 14)) >>> 0) / 4294967296) * (hi - lo + 1)); };
}
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const frac = (n, d) => { const g = gcd(Math.abs(n), d) || 1; return d / g === 1 ? `${n / g}` : `${n / g}/${d / g}`; };

/** [question, answer] for one kind of sum. */
export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
/** The weeks of a month (1–12) as rows of seven day numbers, 0 where the month has none. */
export function weeks(year, month, start = 0) {
  const lead = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() - start + 7) % 7, days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const cells = [...Array(lead).fill(0), ...range(1, days)];
  while (cells.length % 7) cells.push(0);
  return range(0, cells.length / 7 - 1).map((w) => cells.slice(w * 7, w * 7 + 7));
}
