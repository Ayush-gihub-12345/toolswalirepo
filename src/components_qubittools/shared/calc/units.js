// Units a calculator field can be switched between. Each kind lists its units against one base unit: value × factor = base.
// Temperature is the exception: [factor, offset], where base = value × factor + offset.
const KINDS = {
  length: { m: 1, cm: 0.01, mm: 0.001, km: 1000, in: 0.0254, ft: 0.3048, yd: 0.9144, mi: 1609.344, nmi: 1852, "µm": 1e-6, nm: 1e-9 },
  astro: { AU: 1, ly: 63241.077, pc: 206264.806, "million km": 0.0066845871 },
  mass: { kg: 1, g: 0.001, mg: 1e-6, "µg": 1e-9, t: 1000, lb: 0.45359237, oz: 0.028349523125, st: 6.35029318, "US ton": 907.18474 },
  time: { s: 1, ms: 0.001, "µs": 1e-6, min: 60, h: 3600, days: 86400, weeks: 604800, years: 31557600 },
  area: { "m²": 1, "cm²": 1e-4, "mm²": 1e-6, "km²": 1e6, ha: 1e4, acre: 4046.8564224, "ft²": 0.09290304, "in²": 0.00064516, "yd²": 0.83612736, "mi²": 2589988.110336 },
  volume: { "m³": 1, L: 0.001, mL: 1e-6, "cm³": 1e-6, "mm³": 1e-9, "ft³": 0.028316846592, "in³": 1.6387064e-5, "yd³": 0.764554857984, "US gal": 0.003785411784, "UK gal": 0.00454609, "US qt": 0.000946352946, "US pt": 0.000473176473, cup: 0.0002365882365, "US fl oz": 2.95735295625e-5, tbsp: 1.478676478125e-5, tsp: 4.92892159375e-6 },
  speed: { "m/s": 1, "km/h": 1 / 3.6, mph: 0.44704, "ft/s": 0.3048, "ft/min": 0.00508, kn: 0.514444444, "km/s": 1000 },
  accel: { "m/s²": 1, "ft/s²": 0.3048, gee: 9.80665 },
  force: { N: 1, kN: 1000, MN: 1e6, lbf: 4.4482216153, kgf: 9.80665, dyn: 1e-5 },
  pressure: { Pa: 1, hPa: 100, kPa: 1000, MPa: 1e6, GPa: 1e9, bar: 1e5, atm: 101325, psi: 6894.757293, ksi: 6894757.293, mmHg: 133.322387, inHg: 3386.389, "inH₂O": 249.0889 },
  energy: { J: 1, kJ: 1000, MJ: 1e6, Wh: 3600, kWh: 3.6e6, cal: 4.184, kcal: 4184, BTU: 1055.05585, eV: 1.602176634e-19, "ft·lb": 1.3558179483 },
  power: { W: 1, mW: 0.001, kW: 1000, MW: 1e6, hp: 745.699872, "BTU/h": 0.29307107 },
  torque: { "N·m": 1, "lb·ft": 1.3558179483, "lb·in": 0.1129848290, "kN·m": 1000 },
  temp: { "°C": [1, 0], "°F": [5 / 9, -160 / 9], K: [1, -273.15] },
  tempdiff: { "ΔK": 1, "Δ°C": 1, "Δ°F": 5 / 9 },
  angle: { "°": 1, rad: 180 / Math.PI, arcmin: 1 / 60, arcsec: 1 / 3600, turn: 360 },
  frequency: { Hz: 1, kHz: 1e3, MHz: 1e6, GHz: 1e9 },
  rotation: { rpm: 1, "rad/s": 60 / (2 * Math.PI), "rev/s": 60 },
  density: { "kg/m³": 1, "g/cm³": 1000, "kg/L": 1000, "lb/ft³": 16.01846337, "lb/in³": 27679.9047, "lb/yd³": 0.593276421 },
  flow: { "L/s": 1, "L/min": 1 / 60, "m³/s": 1000, "m³/h": 1 / 3.6, "US gal/min": 0.0630901964, "ft³/min": 0.471947443, "ft³/s": 28.316846592 },
  voltage: { V: 1, mV: 0.001, kV: 1000 },
  current: { A: 1, mA: 0.001, "µA": 1e-6, kA: 1000 },
  resistance: { "Ω": 1, "mΩ": 0.001, "kΩ": 1000, "MΩ": 1e6 },
  capacitance: { F: 1, mF: 1e-3, "µF": 1e-6, nF: 1e-9, pF: 1e-12 },
  inductance: { H: 1, mH: 1e-3, "µH": 1e-6, nH: 1e-9 },
  charge: { C: 1, mC: 1e-3, "µC": 1e-6, nC: 1e-9, Ah: 3600, mAh: 3.6 },
  field: { T: 1, mT: 1e-3, "µT": 1e-6, G: 1e-4 },
  amount: { mol: 1, mmol: 1e-3, "µmol": 1e-6, kmol: 1000 },
  conc: { M: 1, mM: 1e-3, "µM": 1e-6, nM: 1e-9 },
  massconc: { "g/L": 1, "mg/mL": 1, "mg/L": 1e-3, "µg/mL": 1e-3, "g/dL": 10, "mg/dL": 0.01 },
  data: { MB: 1, KB: 1e-3, GB: 1e3, TB: 1e6, MiB: 1.048576, GiB: 1073.741824 },
  datarate: { "Mbit/s": 1, "kbit/s": 1e-3, "Gbit/s": 1e3, "MB/s": 8 },
  viscosity: { "Pa·s": 1, "mPa·s": 1e-3, cP: 1e-3, P: 0.1 },
  fuel: { "L/100 km": 1 },
};
const UNITS = {};
for (const [kind, list] of Object.entries(KINDS)) for (const [u, f] of Object.entries(list)) UNITS[u] = { kind, f: Array.isArray(f) ? f[0] : f, o: Array.isArray(f) ? f[1] : 0 };

/** The units a field shown in `unit` can be switched to, itself included. Empty when there is nothing to switch to. */
export const unitsLike = (unit) => (UNITS[unit] ? Object.keys(KINDS[UNITS[unit].kind]) : []);
/** A value in one unit, in another unit of the same kind. */
export function convert(value, from, to) {
  if (from === to) return value;
  const a = UNITS[from], b = UNITS[to];
  if (!a || !b || a.kind !== b.kind) return NaN;
  return (value * a.f + a.o - b.o) / b.f;
}
export const kindOf = (unit) => UNITS[unit]?.kind;
export const LONG = { m: "metres", cm: "centimetres", mm: "millimetres", km: "kilometres", in: "inches", ft: "feet", yd: "yards", mi: "miles", nmi: "nautical miles", "µm": "micrometres", nm: "nanometres", kg: "kilograms", g: "grams", mg: "milligrams", "µg": "micrograms", t: "tonnes", lb: "pounds", oz: "ounces", st: "stone", "US ton": "US tons", s: "seconds", ms: "milliseconds", min: "minutes", h: "hours", days: "days", weeks: "weeks", years: "years", "m²": "square metres", "cm²": "square centimetres", "mm²": "square millimetres", "km²": "square kilometres", ha: "hectares", acre: "acres", "ft²": "square feet", "in²": "square inches", "yd²": "square yards", "mi²": "square miles", "m³": "cubic metres", L: "litres", mL: "millilitres", "cm³": "cubic centimetres", "ft³": "cubic feet", "in³": "cubic inches", "yd³": "cubic yards", "US gal": "US gallons", "US qt": "US quarts", "US pt": "US pints", cup: "US cups", "US fl oz": "US fluid ounces", tbsp: "tablespoons", tsp: "teaspoons", "m/s": "metres per second", "km/h": "kilometres per hour", mph: "miles per hour", kn: "knots", "°C": "degrees Celsius", "°F": "degrees Fahrenheit", K: "kelvin", "°": "degrees", rad: "radians", "UK gal": "UK gallons", Pa: "pascals", hPa: "hectopascals", kPa: "kilopascals", MPa: "megapascals", GPa: "gigapascals", bar: "bar", atm: "atmospheres", psi: "psi", ksi: "ksi", mmHg: "mmHg", inHg: "inches of mercury", "inH₂O": "inches of water", "µs": "microseconds", "km/s": "kilometres per second", "ft/s": "feet per second", J: "joules", kJ: "kilojoules", kWh: "kilowatt hours", kcal: "kilocalories", BTU: "BTU", W: "watts", kW: "kilowatts", hp: "horsepower", "N·m": "newton metres", "lb·ft": "foot-pounds", "lb·in": "inch-pounds", N: "newtons", lbf: "pounds of force", kgf: "kilograms of force", KB: "kilobytes", MB: "megabytes", GB: "gigabytes", TB: "terabytes", "kbit/s": "kilobits per second", "Mbit/s": "megabits per second", "Gbit/s": "gigabits per second", arcmin: "arcminutes", arcsec: "arcseconds", "mm³": "cubic millimetres" };
