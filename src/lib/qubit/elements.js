// The periodic table: every element with its numbers, where it sits, its electrons and the trends across the table.
import { ELEMENTS as BASE } from "./chem.js";
import { ELEMENT_ROWS } from "./elements-data.js";

export const FAMILY = {
  a: ["Alkali metal", "#ef4444"], e: ["Alkaline earth metal", "#f97316"], t: ["Transition metal", "#eab308"], p: ["Post-transition metal", "#22c55e"], m: ["Metalloid", "#14b8a6"],
  n: ["Reactive nonmetal", "#0ea5e9"], h: ["Halogen", "#6366f1"], g: ["Noble gas", "#a855f7"], l: ["Lanthanide", "#ec4899"], c: ["Actinide", "#f43f5e"], u: ["Not known well yet", "#64748b"],
};
const num = (x) => (x === "" ? null : Number(x));
export const EL = ELEMENT_ROWS.map((row, i) => {
  const [symbol, group, period, block, fam, config, en, density, melt, boil, radius, ion, year, states, radio, use] = row.split("|"), b = BASE[i], z = i + 1;
  return { z, symbol, name: b.name, mass: b.mass, group: num(group), period: Number(period), block, fam, config, en: num(en), density: num(density), melt: num(melt), boil: num(boil), radius: num(radius), ion: num(ion), year: num(year), states: states ? states.split(",") : [], radio: radio === "1", use, id: `${b.name.toLowerCase()}-element` };
});
export const bySymbol = (s) => EL.find((e) => e.symbol.toLowerCase() === String(s).trim().toLowerCase()) || null;
export function findElement(q) { const s = String(q).trim().toLowerCase(), alt = { aluminum: "aluminium", cesium: "caesium", sulphur: "sulfur" }[s] || s; return EL.find((e) => String(e.z) === s) || bySymbol(alt) || EL.find((e) => e.name.toLowerCase() === alt) || null; }
/** Column 1 to 18 and row 1 to 10 of the usual table; rows 9 and 10 hold the lanthanides and actinides. */
export const placeOf = (e) => (e.z >= 57 && e.z <= 71 ? [e.z - 54, 9] : e.z >= 89 && e.z <= 103 ? [e.z - 86, 10] : [e.group, e.period]);

// ─── Electrons ────────────────────────────────────────────────────────────────
const CORE = Object.fromEntries(EL.filter((e) => e.fam === "g" && e.z < 118).map((e) => [e.symbol, e]));
export function subshells(config) { return config.split(" ").flatMap((t) => { const c = /^\[(\w+)\]$/.exec(t); if (c) return subshells(CORE[c[1]].config); const m = /^(\d)([spdf])(\d*)$/.exec(t); return [[Number(m[1]), m[2], Number(m[3] || 1)]]; }); }
export const shellsOf = (sub) => { const s = []; for (const [n, , k] of sub) s[n - 1] = (s[n - 1] || 0) + k; return Array.from(s, (x) => x || 0); };
const UP = (n) => String(n).replace(/\d/g, (d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[d]);
export const writeConfig = (sub) => [...sub].sort((a, b) => a[0] - b[0] || "spdf".indexOf(a[1]) - "spdf".indexOf(b[1])).map(([n, l, k]) => `${n}${l}${UP(k)}`).join(" ");
export const shortConfig = (c) => c.replace(/(\d[spdf])(\d*)/g, (_, a, k) => a + UP(k || 1));
/** The electrons of an atom or ion. Positive ions lose the outer shell first, as atoms do. */
export function electronsOf(z, charge = 0) {
  const e = EL[z - 1]; let sub = subshells(e.config).map((x) => [...x]); const count = z - charge;
  if (count < 0) throw new Error(`${e.name} has only ${z} ${z === 1 ? "electron" : "electrons"} to give away.`);
  if (count > 118) throw new Error("No element has that many electrons.");
  if (charge < 0) sub = subshells(EL[count - 1].config).map((x) => [...x]);
  for (let k = charge; k > 0; k--) { const l = sub.filter((x) => x[2]).sort((a, b) => b[0] - a[0] || "spdf".indexOf(b[1]) - "spdf".indexOf(a[1]))[0]; l[2]--; }
  sub = sub.filter((x) => x[2]);
  const shells = shellsOf(sub), room = { s: 1, p: 3, d: 5, f: 7 }, alone = sub.reduce((s, [, l, k]) => s + (k <= room[l] ? k : 2 * room[l] - k), 0);
  return { sub, shells, count, alone, outer: shells.at(-1) || 0, full: writeConfig(sub) };
}

// ─── Heat and trends ──────────────────────────────────────────────────────────
/** Solid, liquid, gas or unknown at a temperature in K, at normal pressure. */
export function stateAt(e, k) { if (e.boil !== null && k >= e.boil) return "gas"; if (e.melt !== null) return k >= e.melt ? "liquid" : "solid"; if (e.symbol === "He") return "liquid"; return e.boil !== null ? "solid" : "unknown"; }
export const TRENDS = {
  en: { label: "Electronegativity", unit: "", about: "How strongly an atom pulls shared electrons. It rises to the right and to the top, and fluorine is the strongest." },
  radius: { label: "Atomic radius", unit: "pm", about: "The covalent radius. Atoms get smaller to the right, as more protons pull, and bigger going down, with each new shell." },
  ion: { label: "First ionization energy", unit: "eV", about: "The energy to take one electron away. It is highest for noble gases and lowest for alkali metals." },
  density: { label: "Density", unit: "g/cm³", about: "Mass of a cubic centimetre. Osmium and iridium are the densest, and gases are the lightest." },
  melt: { label: "Melting point", unit: "K", about: "Tungsten melts last of all metals. Carbon does not melt at normal pressure: it turns straight into gas." },
  boil: { label: "Boiling point", unit: "K", about: "Helium boils at 4.2 K, close to absolute zero." },
  mass: { label: "Atomic weight", unit: "u", about: "It grows with the atomic number, with a few small swaps such as argon and potassium." },
};
export const cToK = (c) => c + 273.15, kToC = (k) => k - 273.15;
export const show = (v, unit = "", d = 4) => (v === null ? "not known" : `${Number(v.toPrecision(d)).toLocaleString("en-US", { maximumFractionDigits: 6 })}${unit ? ` ${unit}` : ""}`);
export const heat = (k) => (k === null ? "not known" : `${Number(kToC(k).toFixed(1)).toLocaleString("en-US")} °C (${Number(k.toFixed(1)).toLocaleString("en-US")} K)`);
/** Every way to write a word with element symbols, shortest first. */
export function spell(word, max = 40) { const w = String(word).toLowerCase().replace(/[^a-z]/g, ""), out = [], go = (i, l) => { if (out.length >= max) return; if (i === w.length) { if (l.length) out.push(l); return; } for (const n of [2, 1]) { const e = i + n <= w.length && bySymbol(w.slice(i, i + n)); if (e) go(i + n, [...l, e]); } }; if (w.length <= 30) go(0, []); return out.sort((a, b) => a.length - b.length); }
/** The facts of one element as label and text. */
export function factsOf(e) {
  const s = electronsOf(e.z), st = stateAt(e, 298.15);
  return [["Symbol", e.symbol], ["Atomic number", e.z], ["Atomic weight", `${e.mass}${e.radio && e.z !== 90 && e.z !== 91 && e.z !== 92 ? " (longest-lived form)" : ""}`], ["Family", FAMILY[e.fam][0]], ["Group", e.group ?? "none (f-block)"], ["Period", e.period], ["Block", e.block], ["At room temperature", st === "unknown" ? "not known" : st], ["Electrons by shell", s.shells.join(", ")], ["Configuration", shortConfig(e.config)], ["Electronegativity", show(e.en)], ["Density", show(e.density, "g/cm³")], [e.melt === null && e.boil !== null && e.symbol !== "He" ? "Turns into gas at" : "Boiling point", heat(e.boil)], ...(e.melt === null && e.boil !== null ? [] : [["Melting point", heat(e.melt)]]), ["Covalent radius", show(e.radius, "pm")], ["First ionization energy", show(e.ion, "eV")], ["Usual charges", e.states.join(", ") || "none"], ["Radioactive", e.radio ? "yes, every form" : e.z === 83 ? "very slightly" : "no, it has stable forms"], ["Discovered", e.year ?? "known since old times"]];
}
export const lead = (e) => { const f = FAMILY[e.fam][0].toLowerCase(), st = stateAt(e, 298.15); return `${e.name} (${e.symbol}) is element ${e.z}${e.fam === "u" ? ". Too little of it has been made to study it well" : `, ${/^[aeiou]/.test(f) ? "an" : "a"} ${f} in period ${e.period}${e.group ? ` and group ${e.group}` : ""}`}.${st === "unknown" ? "" : ` It is a ${st} at room temperature.`}`; };
