// Biotech data: restriction enzymes, buffers and media, culture vessels, antibiotics and the genetic code.
import { rows } from "./make.js";

// name | site, with ^ where the top strand is cut
export const ENZYMES = rows(`
AatII|GACGT^C
Acc65I|G^GTACC
AclI|AA^CGTT
AfeI|AGC^GCT
AflII|C^TTAAG
AgeI|A^CCGGT
AluI|AG^CT
ApaI|GGGCC^C
ApaLI|G^TGCAC
AscI|GG^CGCGCC
AseI|AT^TAAT
AsiSI|GCGAT^CGC
AvrII|C^CTAGG
BamHI|G^GATCC
BclI|T^GATCA
BglII|A^GATCT
BmtI|GCTAG^C
BsiWI|C^GTACG
BspEI|T^CCGGA
BspHI|T^CATGA
BsrGI|T^GTACA
BssHII|G^CGCGC
BstBI|TT^CGAA
BstUI|CG^CG
ClaI|AT^CGAT
DpnII|^GATC
DraI|TTT^AAA
EagI|C^GGCCG
EcoRI|G^AATTC
EcoRV|GAT^ATC
FseI|GGCCGG^CC
FspI|TGC^GCA
HaeIII|GG^CC
HhaI|GCG^C
HindIII|A^AGCTT
HpaI|GTT^AAC
HpaII|C^CGG
KasI|G^GCGCC
KpnI|GGTAC^C
MboI|^GATC
MfeI|C^AATTG
MluI|A^CGCGT
MscI|TGG^CCA
MseI|T^TAA
MspI|C^CGG
NaeI|GCC^GGC
NarI|GG^CGCC
NcoI|C^CATGG
NdeI|CA^TATG
NgoMIV|G^CCGGC
NheI|G^CTAGC
NlaIII|CATG^
NotI|GC^GGCCGC
NruI|TCG^CGA
NsiI|ATGCA^T
PacI|TTAAT^TAA
PciI|A^CATGT
PmeI|GTTT^AAAC
PmlI|CAC^GTG
PsiI|TTA^TAA
PspOMI|G^GGCCC
PstI|CTGCA^G
PvuI|CGAT^CG
PvuII|CAG^CTG
RsaI|GT^AC
SacI|GAGCT^C
SacII|CCGC^GG
SalI|G^TCGAC
SbfI|CCTGCA^GG
ScaI|AGT^ACT
SmaI|CCC^GGG
SnaBI|TAC^GTA
SpeI|A^CTAGT
SphI|GCATG^C
SrfI|GCCC^GGGC
SspI|AAT^ATT
StuI|AGG^CCT
SwaI|ATTT^AAAT
TaqI|T^CGA
XbaI|T^CTAGA
XhoI|C^TCGAG
XmaI|C^CCGGG
ZraI|GAC^GTC
`).map(([name, site]) => ({ name, site }));

// name | what it is for | pH | ingredients as amount per litre: "what:number:unit"
export const RECIPES = rows(`
PBS (1X)|Washing cells and diluting antibodies|7.4|NaCl:8:g; KCl:0.2:g; Na2HPO4:1.44:g; KH2PO4:0.24:g
PBS (10X)|A stock to dilute ten times for PBS|7.4|NaCl:80:g; KCl:2:g; Na2HPO4:14.4:g; KH2PO4:2.4:g
PBS-T (0.05% Tween)|Washing western blots and ELISA plates|7.4|NaCl:8:g; KCl:0.2:g; Na2HPO4:1.44:g; KH2PO4:0.24:g; Tween 20:0.5:mL
TBS (10X)|A Tris-buffered saline stock|7.6|Tris base:24.2:g; NaCl:87.66:g
TBS-T (1X)|Washing and blocking western blots|7.6|Tris base:2.42:g; NaCl:8.77:g; Tween 20:1:mL
TAE (50X)|Stock for running DNA agarose gels|8.3|Tris base:242:g; Glacial acetic acid:57.1:mL; 0.5 M EDTA pH 8.0:100:mL
TBE (10X)|Running gels for small DNA fragments|8.3|Tris base:108:g; Boric acid:55:g; 0.5 M EDTA pH 8.0:40:mL
TE buffer (1X)|Storing DNA|8.0|1 M Tris-HCl pH 8.0:10:mL; 0.5 M EDTA pH 8.0:2:mL
SSC (20X)|Southern and northern blot washes|7.0|NaCl:175.3:g; Trisodium citrate dihydrate:88.2:g
SDS running buffer (10X)|Running SDS-PAGE gels|8.3|Tris base:30.3:g; Glycine:144.1:g; SDS:10:g
Towbin transfer buffer|Wet transfer of proteins to a membrane|8.3|Tris base:3.03:g; Glycine:14.4:g; Methanol:200:mL
Ponceau S stain|Seeing protein on a blot|2.8|Ponceau S:1:g; Glacial acetic acid:50:mL
Coomassie staining solution|Staining protein gels|2.5|Coomassie R-250:1:g; Methanol:500:mL; Glacial acetic acid:100:mL
Coomassie destain|Clearing the background of a stained gel|2.5|Methanol:400:mL; Glacial acetic acid:100:mL
LB broth (Miller)|Growing E. coli|7.0|Tryptone:10:g; Yeast extract:5:g; NaCl:10:g
LB broth (Lennox)|Growing E. coli with low salt|7.0|Tryptone:10:g; Yeast extract:5:g; NaCl:5:g
LB agar|Plates for E. coli|7.0|Tryptone:10:g; Yeast extract:5:g; NaCl:10:g; Agar:15:g
2xYT medium|Rich growth of E. coli and phage|7.0|Tryptone:16:g; Yeast extract:10:g; NaCl:5:g
Terrific broth|High cell density cultures|7.2|Tryptone:12:g; Yeast extract:24:g; Glycerol:4:mL; KH2PO4:2.31:g; K2HPO4:12.54:g
SOB medium|Recovery and competent cells|7.0|Tryptone:20:g; Yeast extract:5:g; NaCl:0.584:g; KCl:0.186:g; MgCl2 hexahydrate:2.03:g; MgSO4 heptahydrate:2.46:g
SOC medium|Recovery after transformation|7.0|Tryptone:20:g; Yeast extract:5:g; NaCl:0.584:g; KCl:0.186:g; MgCl2 hexahydrate:2.03:g; MgSO4 heptahydrate:2.46:g; Glucose:3.6:g
YPD broth|Growing yeast|6.5|Yeast extract:10:g; Peptone:20:g; Glucose:20:g
YPD agar|Plates for yeast|6.5|Yeast extract:10:g; Peptone:20:g; Glucose:20:g; Agar:20:g
M9 salts (5X)|Base for minimal medium|7.0|Na2HPO4 heptahydrate:64:g; KH2PO4:15:g; NaCl:2.5:g; NH4Cl:5:g
Laemmli sample buffer (4X)|Loading proteins on SDS-PAGE|6.8|1 M Tris-HCl pH 6.8:250:mL; SDS:80:g; Glycerol:400:mL; 2-Mercaptoethanol:200:mL; Bromophenol blue:2:g
DNA loading dye (6X)|Loading DNA on agarose gels|7.0|Glycerol:300:mL; Bromophenol blue:2.5:g; Xylene cyanol:2.5:g
RIPA buffer|Lysing cells to get protein|7.4|1 M Tris-HCl pH 7.4:50:mL; NaCl:8.77:g; NP-40:10:mL; Sodium deoxycholate:5:g; SDS:1:g
Alkaline lysis solution 1|Plasmid preparation: resuspension|8.0|Glucose:9:g; 1 M Tris-HCl pH 8.0:25:mL; 0.5 M EDTA pH 8.0:20:mL
Alkaline lysis solution 2|Plasmid preparation: lysis|12.5|NaOH:8:g; SDS:10:g
Alkaline lysis solution 3|Plasmid preparation: neutralisation|5.5|Potassium acetate:294.4:g; Glacial acetic acid:115:mL
HEPES buffered saline (2X)|Calcium phosphate transfection|7.05|NaCl:16.4:g; HEPES:11.9:g; Na2HPO4:0.21:g
Hanks balanced salt solution|Keeping cells alive outside the incubator|7.4|NaCl:8:g; KCl:0.4:g; CaCl2:0.14:g; MgSO4 heptahydrate:0.2:g; Na2HPO4:0.048:g; KH2PO4:0.06:g; Glucose:1:g; NaHCO3:0.35:g
Ringer solution|Keeping tissue moist|7.4|NaCl:8.6:g; KCl:0.3:g; CaCl2 dihydrate:0.33:g
Citrate buffer for antigen retrieval|Immunohistochemistry|6.0|Trisodium citrate dihydrate:2.94:g; Tween 20:0.5:mL
Carbonate coating buffer|Coating ELISA plates|9.6|Na2CO3:1.59:g; NaHCO3:2.93:g
Blocking buffer (5% milk)|Blocking a western blot|7.6|Non-fat dry milk:50:g; Tris base:2.42:g; NaCl:8.77:g; Tween 20:1:mL
FACS staining buffer|Flow cytometry|7.4|BSA:10:g; Sodium azide:1:g; NaCl:8:g; KCl:0.2:g; Na2HPO4:1.44:g; KH2PO4:0.24:g
CTAB extraction buffer|DNA from plant tissue|8.0|CTAB:20:g; NaCl:81.8:g; 1 M Tris-HCl pH 8.0:100:mL; 0.5 M EDTA pH 8.0:40:mL
Trypan blue (0.4%)|Counting live and dead cells|7.4|Trypan blue:4:g; NaCl:8.1:g; KH2PO4:0.6:g
Crystal violet stain|Staining colonies and biofilms|7.0|Crystal violet:5:g; Methanol:200:mL
`).map(([name, use, ph, parts]) => ({ name, use, ph, parts: parts.split("; ").map((x) => { const [what, amount, unit] = x.split(":"); return [what, Number(amount), unit]; }) }));

// vessel | growth area cm² | working volume mL
export const VESSELS = rows(`
96-well plate (per well)|0.32|0.1
48-well plate (per well)|0.95|0.3
24-well plate (per well)|1.9|0.5
12-well plate (per well)|3.8|1
6-well plate (per well)|9.6|2
35 mm dish|8.8|2
60 mm dish|21.5|4
100 mm dish|56.7|10
150 mm dish|152|22
T12.5 flask|12.5|3
T25 flask|25|5
T75 flask|75|12
T150 flask|150|25
T175 flask|175|30
T225 flask|225|40
8-well chamber slide (per well)|0.8|0.3
384-well plate (per well)|0.056|0.05
Roller bottle 850 cm²|850|150
`).map(([name, area, volume]) => ({ name, area: Number(area), volume: Number(volume) }));

// antibiotic | working µg/mL | stock mg/mL | solvent | acts on
export const ANTIBIOTICS = rows(`
Ampicillin|100|100|water|bacteria
Carbenicillin|100|100|water|bacteria
Kanamycin|50|50|water|bacteria
Chloramphenicol|34|34|ethanol|bacteria
Tetracycline|10|5|ethanol|bacteria
Streptomycin|50|50|water|bacteria
Spectinomycin|50|50|water|bacteria
Gentamicin|20|20|water|bacteria
Erythromycin|200|200|ethanol|bacteria
Rifampicin|100|50|DMSO|bacteria
Zeocin|25|100|water|bacteria and cells
Puromycin|2|10|water|mammalian cells
G418 (Geneticin)|500|50|water|mammalian cells
Hygromycin B|200|50|water|mammalian cells
Blasticidin S|10|10|water|mammalian cells
Nourseothricin|100|100|water|yeast and bacteria
Penicillin G|100|100|water|cell culture contamination
Amphotericin B|2.5|2.5|water|fungi
Cycloheximide|10|10|water|eukaryotes
Nalidixic acid|20|30|dilute NaOH|bacteria
Trimethoprim|10|10|DMSO|bacteria
Vancomycin|10|10|water|Gram-positive bacteria
`).map(([name, work, stock, solvent, on]) => ({ name, work: Number(work), stock: Number(stock), solvent, on }));

// The standard genetic code, in the order TCAG for each of the three places.
const BASES = "TCAG", CODE = "FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG";
export const CODONS = Object.fromEntries([...CODE].map((aa, i) => [BASES[i >> 4] + BASES[(i >> 2) & 3] + BASES[i & 3], aa]));
// letter | three letters | name | average residue mass | side chain
export const AMINO = rows(`
A|Ala|Alanine|71.079|non-polar
R|Arg|Arginine|156.188|positively charged
N|Asn|Asparagine|114.104|polar
D|Asp|Aspartic acid|115.089|negatively charged
C|Cys|Cysteine|103.145|polar, forms disulfide bonds
E|Glu|Glutamic acid|129.116|negatively charged
Q|Gln|Glutamine|128.131|polar
G|Gly|Glycine|57.052|non-polar, very flexible
H|His|Histidine|137.141|positively charged near pH 6
I|Ile|Isoleucine|113.16|non-polar
L|Leu|Leucine|113.16|non-polar
K|Lys|Lysine|128.174|positively charged
M|Met|Methionine|131.199|non-polar, starts proteins
F|Phe|Phenylalanine|147.177|aromatic
P|Pro|Proline|97.117|non-polar, makes a kink
S|Ser|Serine|87.078|polar
T|Thr|Threonine|101.105|polar
W|Trp|Tryptophan|186.213|aromatic
Y|Tyr|Tyrosine|163.176|aromatic
V|Val|Valine|99.133|non-polar
`).map(([one, three, name, mass, kind]) => ({ one, three, name, mass: Number(mass), kind }));

// Sequence tools: id | name | what it does
export const SEQ_TOOLS = rows(`
revcomp|Reverse complement a DNA sequence|Turn a DNA strand into its reverse complement.
complement|DNA complement maker|Swap every base for its partner, keeping the order.
transcribe|DNA to RNA transcriber|Write the RNA copy of a DNA coding strand.
reverse-transcribe|RNA to DNA converter|Turn an RNA sequence back into the matching DNA.
translate|DNA to protein translator|Translate a coding sequence into amino acids in any reading frame.
orf|Open reading frame finder|Find stretches from a start codon to a stop codon in all six frames.
gc|GC content and base counter|Count each base and work out the GC share of a sequence.
tm|PCR primer melting temperature tool|Estimate the melting temperature and GC clamp of a primer.
protein-mass|Protein molecular weight from sequence|Add up the mass of a protein from its amino acid letters.
extinction|Protein extinction coefficient at 280 nm|Work out how strongly a protein absorbs UV light from its sequence.
fasta|FASTA formatter and cleaner|Strip numbers and spaces and wrap a sequence into tidy FASTA lines.
random-dna|Random DNA sequence generator|Make a random DNA sequence with the GC share you choose.
digest|Multi-enzyme restriction digest map|Find every cut of every enzyme in the list in one sequence.
codon-count|Codon usage counter|Count how often each codon appears in a coding sequence.
`).map(([id, name, about]) => ({ id, name, about }));

export const cleanSeq = (s, letters = "ACGT") => String(s).replace(/^>.*$/gm, "").toUpperCase().replace(new RegExp(`[^${letters}]`, "g"), "");
export const complement = (s) => s.replace(/[ACGTU]/g, (c) => ({ A: "T", C: "G", G: "C", T: "A", U: "A" })[c]);
export const revComp = (s) => [...complement(s)].reverse().join("");
export const translate = (dna, frame = 0) => { let out = ""; for (let i = frame; i + 3 <= dna.length; i += 3) out += CODONS[dna.slice(i, i + 3)] || "X"; return out; };
/** Where an enzyme cuts the top strand of a linear sequence, and the pieces that leaves. */
export function digest(seq, site) {
  const word = site.replace("^", ""), offset = site.indexOf("^"), cuts = new Set();
  for (const [w, o] of [[word, offset], [revComp(word), word.length - offset]]) {
    for (let i = seq.indexOf(w); i >= 0; i = seq.indexOf(w, i + 1)) cuts.add(i + o);
    if (w === revComp(word) && word === revComp(word)) break;
  }
  const at = [...cuts].filter((c) => c > 0 && c < seq.length).sort((a, b) => a - b), ends = [0, ...at, seq.length];
  return { cuts: at, pieces: ends.slice(1).map((e, i) => e - ends[i]).sort((a, b) => b - a) };
}
export function primerTm(s) {
  const gc = (s.match(/[GC]/g) || []).length, n = s.length;
  if (!n) return null;
  return n < 14 ? 2 * (n - gc) + 4 * gc : 64.9 + (41 * (gc - 16.4)) / n;
}
export const proteinMass = (p) => (p.length ? [...p].reduce((m, c) => m + (AMINO.find((a) => a.one === c)?.mass || 0), 18.015) : 0);
export function orfs(dna, min = 30) {
  const found = [];
  for (const [strand, s] of [["+", dna], ["−", revComp(dna)]]) for (let f = 0; f < 3; f++) {
    const p = translate(s, f);
    for (const m of p.matchAll(/M[^*]*\*/g)) if (m[0].length - 1 >= min) found.push({ strand, frame: f + 1, start: f + m.index * 3 + 1, end: f + (m.index + m[0].length) * 3, protein: m[0].slice(0, -1) });
  }
  return found.sort((a, b) => b.protein.length - a.protein.length);
}
