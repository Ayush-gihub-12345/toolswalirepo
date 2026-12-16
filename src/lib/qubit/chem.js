// Chemistry helpers for QubitTools: molar mass, pH and equation balancing. Plain functions, no browser APIs.

// [symbol, name, standard atomic weight]. Radioactive elements carry the mass number of their most stable isotope.
const E = "H,Hydrogen,1.008;He,Helium,4.0026;Li,Lithium,6.94;Be,Beryllium,9.0122;B,Boron,10.81;C,Carbon,12.011;N,Nitrogen,14.007;O,Oxygen,15.999;F,Fluorine,18.998;Ne,Neon,20.180;Na,Sodium,22.990;Mg,Magnesium,24.305;Al,Aluminium,26.982;Si,Silicon,28.085;P,Phosphorus,30.974;S,Sulfur,32.06;Cl,Chlorine,35.45;Ar,Argon,39.948;K,Potassium,39.098;Ca,Calcium,40.078;Sc,Scandium,44.956;Ti,Titanium,47.867;V,Vanadium,50.942;Cr,Chromium,51.996;Mn,Manganese,54.938;Fe,Iron,55.845;Co,Cobalt,58.933;Ni,Nickel,58.693;Cu,Copper,63.546;Zn,Zinc,65.38;Ga,Gallium,69.723;Ge,Germanium,72.630;As,Arsenic,74.922;Se,Selenium,78.971;Br,Bromine,79.904;Kr,Krypton,83.798;Rb,Rubidium,85.468;Sr,Strontium,87.62;Y,Yttrium,88.906;Zr,Zirconium,91.224;Nb,Niobium,92.906;Mo,Molybdenum,95.95;Tc,Technetium,98;Ru,Ruthenium,101.07;Rh,Rhodium,102.91;Pd,Palladium,106.42;Ag,Silver,107.87;Cd,Cadmium,112.41;In,Indium,114.82;Sn,Tin,118.71;Sb,Antimony,121.76;Te,Tellurium,127.60;I,Iodine,126.90;Xe,Xenon,131.29;Cs,Caesium,132.91;Ba,Barium,137.33;La,Lanthanum,138.91;Ce,Cerium,140.12;Pr,Praseodymium,140.91;Nd,Neodymium,144.24;Pm,Promethium,145;Sm,Samarium,150.36;Eu,Europium,151.96;Gd,Gadolinium,157.25;Tb,Terbium,158.93;Dy,Dysprosium,162.50;Ho,Holmium,164.93;Er,Erbium,167.26;Tm,Thulium,168.93;Yb,Ytterbium,173.05;Lu,Lutetium,174.97;Hf,Hafnium,178.49;Ta,Tantalum,180.95;W,Tungsten,183.84;Re,Rhenium,186.21;Os,Osmium,190.23;Ir,Iridium,192.22;Pt,Platinum,195.08;Au,Gold,196.97;Hg,Mercury,200.59;Tl,Thallium,204.38;Pb,Lead,207.2;Bi,Bismuth,208.98;Po,Polonium,209;At,Astatine,210;Rn,Radon,222;Fr,Francium,223;Ra,Radium,226;Ac,Actinium,227;Th,Thorium,232.04;Pa,Protactinium,231.04;U,Uranium,238.03;Np,Neptunium,237;Pu,Plutonium,244;Am,Americium,243;Cm,Curium,247;Bk,Berkelium,247;Cf,Californium,251;Es,Einsteinium,252;Fm,Fermium,257;Md,Mendelevium,258;No,Nobelium,259;Lr,Lawrencium,266;Rf,Rutherfordium,267;Db,Dubnium,268;Sg,Seaborgium,269;Bh,Bohrium,270;Hs,Hassium,277;Mt,Meitnerium,278;Ds,Darmstadtium,281;Rg,Roentgenium,282;Cn,Copernicium,285;Nh,Nihonium,286;Fl,Flerovium,289;Mc,Moscovium,290;Lv,Livermorium,293;Ts,Tennessine,294;Og,Oganesson,294";
export const ELEMENTS = E.split(";").map((row, i) => { const [symbol, name, mass] = row.split(","); return { number: i + 1, symbol, name, mass: Number(mass) }; });
const BY_SYMBOL = new Map(ELEMENTS.map((e) => [e.symbol, e]));
export const AVOGADRO = 6.02214076e23;

const CLOSE = { "(": ")", "[": "]", "{": "}" };

// "Ca(OH)2" -> { Ca: 1, O: 2, H: 2 }. Also "CuSO4.5H2O" (a dot, a middle dot or * joins the water of crystallisation).
export function parseFormula(input) {
  const text = String(input ?? "").replace(/\s+/g, "").replace(/[·•∙*.]/g, "·");
  if (!text) return { error: "" };
  if (/[^A-Za-z0-9()[\]{}·]/.test(text)) return { error: "A formula can only have letters, numbers, brackets and a dot for water of crystallisation." };
  const total = {};
  for (const part of text.split("·")) {
    if (!part) return { error: "There is nothing after a dot." };
    const lead = /^(\d+)(.*)$/.exec(part);
    const mult = lead ? Number(lead[1]) : 1;
    const r = parseGroup(lead ? lead[2] : part);
    if (r.error) return { error: r.error };
    for (const [k, v] of Object.entries(r.counts)) total[k] = (total[k] || 0) + v * mult;
  }
  if (!Object.keys(total).length) return { error: "No elements found." };
  return { counts: total };
}

function parseGroup(s) {
  const stack = [{ counts: {}, close: null }];
  let i = 0;
  const readNum = () => { const m = /^\d+/.exec(s.slice(i)); if (!m) return 1; i += m[0].length; return Number(m[0]); };
  const add = (counts, k, n) => { counts[k] = (counts[k] || 0) + n; };
  while (i < s.length) {
    const ch = s[i];
    if (CLOSE[ch]) { stack.push({ counts: {}, close: CLOSE[ch] }); i++; }
    else if (ch === ")" || ch === "]" || ch === "}") {
      const top = stack.pop();
      if (stack.length === 0 || top.close !== ch) return { error: "The brackets do not match." };
      i++;
      const n = readNum();
      for (const [k, v] of Object.entries(top.counts)) add(stack[stack.length - 1].counts, k, v * n);
    } else if (/[A-Z]/.test(ch)) {
      let sym = ch; i++;
      if (/[a-z]/.test(s[i] || "")) { sym += s[i]; i++; }
      if (!BY_SYMBOL.has(sym)) return { error: `"${sym}" is not an element symbol. Capital letters matter: Co is cobalt, CO is carbon and oxygen.` };
      add(stack[stack.length - 1].counts, sym, readNum());
    } else return { error: /\d/.test(ch) ? "A number has to come after an element or a bracket." : `Unexpected "${ch}". Element symbols start with a capital letter.` };
  }
  if (stack.length !== 1) return { error: "A bracket is not closed." };
  return { counts: stack[0].counts };
}

export function molarMass(counts) {
  const rows = Object.entries(counts).map(([symbol, count]) => { const e = BY_SYMBOL.get(symbol); return { symbol, name: e.name, count, mass: e.mass, total: e.mass * count }; });
  const total = rows.reduce((s, r) => s + r.total, 0);
  return { total, rows: rows.map((r) => ({ ...r, percent: (r.total / total) * 100 })) };
}

// Formula text with real subscripts: H2O -> H₂O
export const prettyFormula = (f) => String(f).replace(/([A-Za-z)\]}])(\d+)/g, (m, a, d) => a + d.replace(/\d/g, (x) => "₀₁₂₃₄₅₆₇₈₉"[x]));

// ---- pH at 25 degrees C ----
const KW = 1e-14;
// kind: "pH" | "pOH" | "H" | "OH". Returns all four, or { error }.
export function phConvert(kind, value) {
  if (!Number.isFinite(value)) return { error: "" };
  let pH;
  if (kind === "pH") pH = value;
  else if (kind === "pOH") pH = 14 - value;
  else if (value <= 0) return { error: "A concentration has to be more than zero." };
  else if (kind === "H") pH = -Math.log10(value);
  else pH = 14 + Math.log10(value);
  const pOH = 14 - pH;
  const H = 10 ** -pH;
  const OH = KW / H;
  return { pH, pOH, H, OH, kind: pH < 6.995 ? "Acidic" : pH > 7.005 ? "Basic (alkaline)" : "Neutral", outside: pH < 0 || pH > 14 };
}

// ---- Equation balancer ----
const gcd = (a, b) => (b === 0n ? (a < 0n ? -a : a) : gcd(b, a % b));
class Frac {
  constructor(n, d = 1n) { if (d < 0n) { n = -n; d = -d; } const g = gcd(n, d) || 1n; this.n = n / g; this.d = d / g; }
  sub(o) { return new Frac(this.n * o.d - o.n * this.d, this.d * o.d); }
  mul(o) { return new Frac(this.n * o.n, this.d * o.d); }
  div(o) { return new Frac(this.n * o.d, this.d * o.n); }
  get zero() { return this.n === 0n; }
}

function splitSide(side) {
  return side.split(/\s\+\s|\+(?=[A-Z(\d])/).map((t) => t.trim()).filter(Boolean);
}

// "Fe + O2 -> Fe2O3" -> { reactants, products, coefficients } or { error }
export function balanceEquation(input) {
  const text = String(input ?? "").trim();
  if (!text) return { error: "" };
  const sides = text.split(/->|→|=>|⇒|⟶|=/);
  if (sides.length !== 2 || !sides[0].trim() || !sides[1].trim()) return { error: "Write the equation with an arrow between the two sides, like H2 + O2 -> H2O." };
  const reactants = splitSide(sides[0]).map((t) => t.replace(/^\d+\s*(?=[A-Z(\[])/, ""));
  const products = splitSide(sides[1]).map((t) => t.replace(/^\d+\s*(?=[A-Z(\[])/, ""));
  const all = [...reactants, ...products];
  const parsed = [];
  for (const f of all) {
    const p = parseFormula(f);
    if (p.error) return { error: `${f}: ${p.error}` };
    parsed.push(p.counts);
  }
  const elements = [...new Set(parsed.flatMap((c) => Object.keys(c)))];
  const rn = reactants.length;
  for (const el of elements) {
    if (!parsed.slice(0, rn).some((c) => c[el]) || !parsed.slice(rn).some((c) => c[el])) return { error: `${el} is only on one side, so the equation cannot be balanced.` };
  }
  // Matrix: one row per element, one column per compound; products count as negative.
  const m = elements.map((el) => parsed.map((c, j) => new Frac(BigInt((c[el] || 0) * (j < rn ? 1 : -1)))));
  const cols = all.length;
  const pivots = [];
  let row = 0;
  for (let c = 0; c < cols && row < m.length; c++) {
    let p = row;
    while (p < m.length && m[p][c].zero) p++;
    if (p === m.length) continue;
    [m[row], m[p]] = [m[p], m[row]];
    const lead = m[row][c];
    m[row] = m[row].map((x) => x.div(lead));
    for (let r = 0; r < m.length; r++) {
      if (r !== row && !m[r][c].zero) { const f = m[r][c]; m[r] = m[r].map((x, k) => x.sub(f.mul(m[row][k]))); }
    }
    pivots.push(c);
    row++;
  }
  const free = [...Array(cols).keys()].filter((c) => !pivots.includes(c));
  if (free.length === 0) return { error: "This equation cannot be balanced. Check the formulas." };
  if (free.length > 1) return { error: "There is more than one way to balance this. Check that every formula is on the right side." };
  const f = free[0];
  const vec = Array(cols).fill(null);
  vec[f] = new Frac(1n);
  pivots.forEach((c, r) => { vec[c] = new Frac(0n).sub(m[r][f]); });
  let lcm = 1n;
  for (const x of vec) lcm = (lcm * x.d) / gcd(lcm, x.d);
  let ints = vec.map((x) => (x.n * lcm) / x.d);
  const g = ints.reduce((a, b) => gcd(a, b), 0n) || 1n;
  ints = ints.map((x) => x / g);
  if (ints.every((x) => x <= 0n)) ints = ints.map((x) => -x);
  if (ints.some((x) => x <= 0n)) return { error: "This equation cannot be balanced with whole, positive numbers. Check the formulas." };
  const coefficients = ints.map(Number);
  const fmt = (list, offset) => list.map((f, i) => `${coefficients[offset + i] === 1 ? "" : coefficients[offset + i] + " "}${f}`).join(" + ");
  return { reactants, products, coefficients, text: `${fmt(reactants, 0)} → ${fmt(products, rn)}` };
}
