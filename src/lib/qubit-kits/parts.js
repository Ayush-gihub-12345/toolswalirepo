// Electronic parts: resistor colour bands, capacitor codes and inductor bands.
import { trim } from "./make.js";

export const E12 = [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82];
export const E24 = [10, 11, 12, 13, 15, 16, 18, 20, 22, 24, 27, 30, 33, 36, 39, 43, 47, 51, 56, 62, 68, 75, 82, 91];
export const E96 = "100 102 105 107 110 113 115 118 121 124 127 130 133 137 140 143 147 150 154 158 162 165 169 174 178 182 187 191 196 200 205 210 215 221 226 232 237 243 249 255 261 267 274 280 287 294 301 309 316 324 332 340 348 357 365 374 383 392 402 412 422 432 442 453 464 475 487 499 511 523 536 549 562 576 590 604 619 634 649 665 681 698 715 732 750 768 787 806 825 845 866 887 909 931 953 976".split(" ").map(Number);
export const COLOURS = [["Black", "#111111"], ["Brown", "#7c3f12"], ["Red", "#dc2626"], ["Orange", "#f97316"], ["Yellow", "#facc15"], ["Green", "#16a34a"], ["Blue", "#2563eb"], ["Violet", "#7c3aed"], ["Grey", "#9ca3af"], ["White", "#ffffff"], ["Gold", "#d4af37"], ["Silver", "#c0c0c0"]];
const colour = (d) => COLOURS[d === -1 ? 10 : d === -2 ? 11 : d];

/** 4700 as "4.7 kΩ". */
export function eng(value, unit) {
  const steps = [[1e9, "G"], [1e6, "M"], [1e3, "k"], [1, ""], [1e-3, "m"], [1e-6, "µ"], [1e-9, "n"], [1e-12, "p"]];
  const [f, p] = steps.find(([x]) => value >= x * 0.9999) || steps.at(-1);
  return `${trim(value / f)} ${p}${unit}`;
}
/** The bands of a value: two or three digits, then how many tens to multiply by (-1 is gold, -2 silver). */
export function bands(value, digits) {
  let exp = Math.floor(Math.log10(value)) - (digits - 1), n = Math.round(value / 10 ** exp);
  if (n >= 10 ** digits) { n = Math.round(n / 10); exp += 1; }
  return [...String(n).split("").map(Number), exp].map(colour);
}
/** SMD print on a resistor: 472 for 4.7 kΩ, 4R7 for 4.7 Ω, 4701 for 1% parts. */
export function smdCode(value, digits) {
  if (value < (digits === 2 ? 10 : 100)) { const s = trim(value, 3); return (s.includes(".") ? s.replace(".", "R") : `${s}R0`).replace(/^0R/, "R"); }
  const exp = Math.floor(Math.log10(value)) - (digits - 1);
  return `${Math.round(value / 10 ** exp)}${exp}`;
}
/** Three-digit capacitor code from a value in picofarads. */
export function capCode(pf) {
  if (pf < 10) return String(pf).replace(".", "R");
  const exp = Math.floor(Math.log10(pf)) - 1;
  return `${Math.round(pf / 10 ** exp)}${exp}`;
}
