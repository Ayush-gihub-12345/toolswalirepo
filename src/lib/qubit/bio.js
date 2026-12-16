// DNA, RNA and genetics helpers for QubitTools. Plain functions, no browser APIs.

// The standard genetic code, in the order T, C, A, G for each of the three positions.
const CODE = "FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG";
const ORDER = "TCAG";
const THREE = { A: "Ala", R: "Arg", N: "Asn", D: "Asp", C: "Cys", Q: "Gln", E: "Glu", G: "Gly", H: "His", I: "Ile", L: "Leu", K: "Lys", M: "Met", F: "Phe", P: "Pro", S: "Ser", T: "Thr", W: "Trp", Y: "Tyr", V: "Val", "*": "Stop" };
export const threeLetter = (protein) => [...protein].map((a) => THREE[a] || "???").join("-");

export function codonToAmino(codon) {
  const c = String(codon).toUpperCase().replace(/U/g, "T");
  if (!/^[TCAG]{3}$/.test(c)) return "?";
  return CODE[ORDER.indexOf(c[0]) * 16 + ORDER.indexOf(c[1]) * 4 + ORDER.indexOf(c[2])];
}

// FASTA header lines, spaces, digits and line breaks are dropped. Returns { seq (DNA letters), rna, error }.
export function cleanSequence(input) {
  const text = String(input ?? "").split("\n").filter((l) => !l.trim().startsWith(">")).join("").toUpperCase().replace(/[\s\d]/g, "");
  if (!text) return { seq: "", rna: false, error: "" };
  const bad = [...new Set(text.replace(/[ACGTU]/g, ""))];
  if (bad.length) return { seq: "", rna: false, error: `These characters are not DNA or RNA letters: ${bad.slice(0, 8).join(" ")}. Use A, C, G, T (or U).` };
  if (text.includes("T") && text.includes("U")) return { seq: "", rna: false, error: "A sequence has either T (DNA) or U (RNA), not both." };
  return { seq: text.replace(/U/g, "T"), rna: text.includes("U"), error: "" };
}

const PAIR = { A: "T", T: "A", C: "G", G: "C" };
export const complement = (seq) => [...seq].map((b) => PAIR[b]).join("");
export const reverse = (seq) => [...seq].reverse().join("");
export const reverseComplement = (seq) => reverse(complement(seq));
export const showAs = (seq, rna) => (rna ? seq.replace(/T/g, "U") : seq);

export function baseStats(seq) {
  const n = { A: 0, C: 0, G: 0, T: 0 };
  for (const b of seq) n[b]++;
  const len = seq.length;
  const gc = len ? ((n.G + n.C) / len) * 100 : 0;
  // Melting temperature in degrees C: the Wallace rule for short pieces, a basic formula for longer ones.
  const tm = len === 0 ? null : len < 14 ? 2 * (n.A + n.T) + 4 * (n.G + n.C) : 64.9 + (41 * (n.G + n.C - 16.4)) / len;
  return { length: len, counts: n, gc, tm };
}

// frame is 0, 1 or 2. Stops at the end of the last full codon. stopAtStop cuts the protein at the first stop.
export function translate(seq, frame = 0, stopAtStop = false) {
  let out = "";
  for (let i = frame; i + 3 <= seq.length; i += 3) {
    const a = codonToAmino(seq.slice(i, i + 3));
    out += a;
    if (stopAtStop && a === "*") break;
  }
  return out;
}

// ---- Punnett square ----
// A genotype is one pair of letters per gene, like "Aa" or "AaBb". Each pair must use the same letter.
export function parseGenotype(text) {
  const t = String(text ?? "").replace(/\s/g, "");
  if (!t) return { error: "" };
  if (!/^[A-Za-z]+$/.test(t) || t.length % 2) return { error: "Write pairs of letters, one pair for each gene, like Aa or AaBb." };
  const genes = [];
  for (let i = 0; i < t.length; i += 2) {
    const a = t[i], b = t[i + 1];
    if (a.toLowerCase() !== b.toLowerCase()) return { error: `Each pair must use the same letter. "${a}${b}" does not.` };
    if (genes.some((g) => g[0].toLowerCase() === a.toLowerCase())) return { error: `The gene "${a.toUpperCase()}" appears twice.` };
    genes.push([a, b]);
  }
  if (genes.length > 3) return { error: "Up to three genes (six letters) at a time." };
  return { genes };
}

export function gametes(genes) {
  return genes.reduce((acc, [a, b]) => acc.flatMap((g) => [g + a, g + b]), [""]);
}

const letterKey = (l) => l.toLowerCase();
// "Aa" in a fixed order: capital first
const tidyPair = (x, y) => (x === x.toUpperCase() ? (y === y.toUpperCase() ? x + y : x + y) : y === y.toUpperCase() ? y + x : x + y);

function offspring(g1, g2, geneOrder) {
  const pairs = geneOrder.map((_, i) => tidyPair(g1[i], g2[i]));
  const genotype = pairs.join("");
  const phenotype = pairs.map((p, i) => (p === p.toLowerCase() ? geneOrder[i].toLowerCase().repeat(2) : geneOrder[i].toUpperCase() + "_")).join("");
  return { genotype, phenotype };
}

export function punnett(textA, textB) {
  const a = parseGenotype(textA), b = parseGenotype(textB);
  if (a.error || b.error) return { error: a.error || b.error };
  if (!a.genes || !b.genes) return { error: "" };
  const orderA = a.genes.map((g) => letterKey(g[0])), orderB = b.genes.map((g) => letterKey(g[0]));
  if (orderA.length !== orderB.length || orderA.some((k, i) => k !== orderB[i])) return { error: "Both parents need the same genes in the same order, like AaBb and AaBb." };
  const rows = gametes(a.genes), cols = gametes(b.genes);
  const order = a.genes.map((g) => g[0]);
  const grid = rows.map((r) => cols.map((c) => offspring([...r], [...c], order)));
  const tally = (key) => {
    const m = new Map();
    for (const row of grid) for (const cell of row) m.set(cell[key], (m.get(cell[key]) || 0) + 1);
    return [...m].sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1)).map(([name, count]) => ({ name, count }));
  };
  return { error: "", rows, cols, grid, total: rows.length * cols.length, genotypes: tally("genotype"), phenotypes: tally("phenotype") };
}
