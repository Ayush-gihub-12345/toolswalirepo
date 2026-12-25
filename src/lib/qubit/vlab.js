// The sums behind the virtual labs. Ideal school-level models, all pure.
const R = Math.PI / 180;
export const g = 9.81;
export const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));

/** Period of a pendulum, with the correction for a wide swing. */
export const pendulumPeriod = (length, gravity, amplitude = 5) => 2 * Math.PI * Math.sqrt(length / gravity) * (1 + (amplitude * R) ** 2 / 16);
export const springStretch = (grams, k, gravity = g) => (grams / 1000) * gravity / k; // metres
export function incline(mass, angle, mu) {
  const along = mass * g * Math.sin(angle * R), normal = mass * g * Math.cos(angle * R), friction = Math.min(along, mu * normal);
  return { along, normal, friction, net: along - friction, accel: (along - friction) / mass, slips: along > mu * normal + 1e-9 };
}
export const fallTime = (height, gravity) => Math.sqrt((2 * height) / gravity);
export const balance = (m1, d1, m2, d2) => { const turn = m2 * d2 - m1 * d1; return { left: m1 * d1, right: m2 * d2, turn, level: Math.abs(turn) < 1e-9 }; };

/** A thin converging lens, distances in cm. v is negative for a virtual image. */
export function lens(f, u) {
  if (Math.abs(u - f) < 1e-6) return { v: Infinity, m: Infinity, kind: "No image (rays leave parallel)" };
  const v = (f * u) / (u - f), m = -v / u;
  return { v, m, kind: v > 0 ? `Real, inverted, ${Math.abs(m) > 1.001 ? "larger" : Math.abs(m) < 0.999 ? "smaller" : "same size"}` : "Virtual, upright, larger" };
}
/** Snell's law. Returns null for the angle when the light is totally reflected. */
export function refract(incidence, n1, n2) {
  const s = (n1 / n2) * Math.sin(incidence * R), critical = n1 > n2 ? Math.asin(n2 / n1) / R : null;
  return { angle: s > 1 ? null : Math.asin(s) / R, critical };
}
export function prism(incidence, apex, n) {
  const r1 = Math.asin(Math.sin(incidence * R) / n) / R, r2 = apex - r1, s = n * Math.sin(r2 * R);
  if (s > 1) return { r1, r2, e: null, deviation: null };
  const e = Math.asin(s) / R;
  return { r1, r2, e, deviation: incidence + e - apex };
}
export const soundSpeed = (celsius) => 331.3 * Math.sqrt(1 + celsius / 273.15);
/** Air column closed at one end: how loud it is (0 to 1) and the length that first resonates, in cm. */
export function resonance(freq, cm, celsius) {
  const v = soundSpeed(celsius), wave = (v / freq) * 100, first = wave / 4, phase = (((cm - first) / (wave / 2)) % 1 + 1) % 1;
  const off = Math.min(phase, 1 - phase) * (wave / 2);
  return { v, wave, first, loud: 1 / (1 + (off / 1.5) ** 2) };
}

export const ohm = (volts, ohms) => volts / ohms;
export function network(volts, r1, r2, mode) {
  const total = mode === "series" ? r1 + r2 : (r1 * r2) / (r1 + r2), current = volts / total;
  return mode === "series" ? { total, current, i1: current, i2: current, v1: current * r1, v2: current * r2 } : { total, current, i1: volts / r1, i2: volts / r2, v1: volts, v2: volts };
}
/** Galvanometer reading of a Wheatstone bridge with arms P, Q (ratio), R (known) and S (unknown). */
export function bridge(p, q, r, s, volts = 6) {
  const diff = volts * (q / (p + q) - s / (r + s));
  return { diff, balanced: Math.abs(diff) < 0.004, unknown: (r * q) / p };
}
export function rc(volts, kohm, microfarad, t, mode) {
  const tau = (kohm * 1000 * microfarad) / 1e6, e = Math.exp(-t / tau);
  return { tau, vc: mode === "charge" ? volts * (1 - e) : volts * e, current: (volts / (kohm * 1000)) * e * 1000 };
}

/** pH while strong base runs into strong acid: concentrations in mol/L, volumes in mL. */
export function titration(acidM, acidMl, baseM, addedMl) {
  const h = acidM * acidMl - baseM * addedMl, x = h / (acidMl + addedMl), endpoint = (acidM * acidMl) / baseM;
  const conc = (x + Math.sqrt(x * x + 4e-14)) / 2;
  return { ph: -Math.log10(conc), endpoint };
}
export const phOf = (h) => clamp(-Math.log10(h), 0, 14);
export const INDICATORS = {
  universal: [[0, "#dc2626"], [3, "#f97316"], [5, "#facc15"], [7, "#22c55e"], [8, "#14b8a6"], [10, "#3b82f6"], [12, "#7c3aed"]],
  phenolphthalein: [[0, "#e0f2fe"], [8.2, "#f9a8d4"], [10, "#ec4899"]],
  litmus: [[0, "#ef4444"], [5, "#a855f7"], [8, "#3b82f6"]],
  "methyl orange": [[0, "#ef4444"], [3.1, "#f97316"], [4.4, "#facc15"]],
};
export const indicatorColor = (name, ph) => INDICATORS[name].filter(([from]) => ph >= from).at(-1)[1];
/** Ideal gas: kPa from moles, kelvin and litres. */
export const pressure = (moles, celsius, litres) => (moles * 8.314 * (celsius + 273.15)) / litres;

/** Light falls with the square of distance; the plant levels off, and temperature and CO2 limit it. Bubbles a minute. */
export function photosynthesis(cm, co2, celsius) {
  const light = (20 / cm) ** 2, lit = light / (light + 0.35), gas = co2 / (co2 + 0.04), warm = celsius > 45 ? 0 : Math.exp(-(((celsius - 30) / 12) ** 2));
  return 60 * lit * gas * warm;
}
/** A potato strip in sugar solution: percentage change in mass after some minutes. */
export const osmosis = (molar, minutes) => (0.3 - molar) * 40 * (1 - Math.exp(-minutes / 40));
export const magnify = (eyepiece, objective) => eyepiece * objective;
