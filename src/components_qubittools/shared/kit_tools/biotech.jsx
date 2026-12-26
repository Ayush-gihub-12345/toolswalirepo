"use client";

import { useState } from "react";
import { AMINO, ANTIBIOTICS, CODONS, ENZYMES, RECIPES, VESSELS, cleanSeq, complement, digest, orfs, primerTm, proteinMass, revComp, translate } from "@/lib/qubit-kits/bio.js";
import { random } from "@/lib/qubit-kits/paper.js";
import { trim } from "@/lib/qubit-kits/make.js";
import { CopyButton, Field, Panel, textareaCls } from "../../kit.jsx";
import { Code, Facts, Num } from "./facts.jsx";

const SAMPLE = "ATGGCCATTGTAATGGGCCGCTGAAAGGGTGCCCGATAGGAATTCGGATCCAAGCTTGCGGCCGCACTCGAGCACCACCACCACCACCACTGA";
const Sequence_ = ({ value, onChange, label = "Sequence (plain or FASTA)" }) => (
  <Field label={label}><textarea className={textareaCls} value={value} onChange={(e) => onChange(e.target.value)} placeholder="Paste your sequence here" spellCheck={false} /></Field>
);
const Example = ({ onClick }) => <div><button type="button" className="btn btn-ghost btn-sm" onClick={onClick}>Use a sample sequence</button></div>;

export function Enzyme({ p }) {
  const [text, setText] = useState("");
  const e = ENZYMES.find((x) => x.name === p.name), seq = cleanSeq(text), found = seq ? digest(seq, e.site) : null, word = e.site.replace("^", "");
  const shape = revComp(word) !== word ? "Not a palindrome" : e.site.indexOf("^") * 2 === word.length ? "Blunt ends" : e.site.indexOf("^") * 2 < word.length ? "5′ overhang" : "3′ overhang";
  return (
    <div className="grid gap-5">
      <Facts rows={[["Recognition site (5′→3′)", e.site.replace("^", " ▾ ")], ["Site length", `${word.length} bases`], ["Ends left", shape], ["Expected once every", `${(4 ** word.replace(/N/g, "").length).toLocaleString("en-US")} bases`]]} />
      <Sequence_ value={text} onChange={setText} />
      <Example onClick={() => setText(SAMPLE)} />
      {word.includes("N") ? <p className="text-muted text-sm">This site has any-base positions (N), so search for it with care; the finder below covers exact sites only.</p> : found && (
        <Panel title={`${found.cuts.length} cut${found.cuts.length === 1 ? "" : "s"} in ${seq.length} bases`} out>
          {found.cuts.length > 0 ? <Facts rows={[["Cut after base", found.cuts.slice(0, 40).join(", ")], ["Fragments (bp)", found.pieces.slice(0, 40).join(", ")]]} /> : <p className="text-sm">{e.name} does not cut this sequence.</p>}
        </Panel>
      )}
    </div>
  );
}

export function Recipe({ p }) {
  const r = RECIPES.find((x) => x.name === p.name);
  const [volume, setVolume] = useState("1000");
  const k = Number(volume) / 1000;
  const lines = r.parts.map(([what, amount, unit]) => [what, `${trim(amount * k, amount * k < 1 ? 4 : 2)} ${unit}`]);
  return (
    <div className="grid gap-5">
      <div className="max-w-xs"><Num label="Final volume (mL)" value={volume} onChange={setVolume} min="0" /></div>
      <Panel title={`${r.name} for ${volume || 0} mL`} out>
        <Facts rows={lines} />
        <p className="mt-3 text-sm">Dissolve in about 80% of the final volume of purified water, {r.ph ? `set the pH to ${r.ph}, ` : ""}then make up to {volume || 0} mL.</p>
        <div className="mt-3"><CopyButton text={`${r.name}, ${volume} mL\n${lines.map((l) => l.join(": ")).join("\n")}\npH ${r.ph}`} label="Copy recipe" /></div>
      </Panel>
      <p className="text-muted text-xs">Read the safety data sheet of each chemical and follow your lab's own protocol.</p>
    </div>
  );
}

export function Vessel({ p }) {
  const v = VESSELS.find((x) => x.name === p.name);
  const [density, setDensity] = useState("20000"), [stock, setStock] = useState("1000000"), [count, setCount] = useState("1");
  const cells = v.area * Number(density) * Number(count), mL = cells / Number(stock);
  return (
    <div className="grid gap-5">
      <Facts rows={[["Growth area", `${v.area} cm²`], ["Usual media volume", `${v.volume} mL`]]} />
      <div className="grid gap-3 sm:grid-cols-3">
        <Num label="Seeding density (cells/cm²)" value={density} onChange={setDensity} min="0" />
        <Num label="Your cell suspension (cells/mL)" value={stock} onChange={setStock} min="0" />
        <Num label="How many vessels" value={count} onChange={setCount} min="1" />
      </div>
      {Number(stock) > 0 && <Panel title="To seed" out><Facts rows={[["Cells needed", Math.round(cells).toLocaleString("en-US")], ["Cell suspension", `${trim(mL, 3)} mL`], ["Fresh medium to add", `${trim(Math.max(0, v.volume * Number(count) - mL), 3)} mL`]]} /></Panel>}
    </div>
  );
}

export function Antibiotic({ p }) {
  const a = ANTIBIOTICS.find((x) => x.name === p.name);
  const [media, setMedia] = useState("100"), [stockVol, setStockVol] = useState("10");
  return (
    <div className="grid gap-5">
      <Facts rows={[["Acts on", a.on], ["Usual working concentration", `${a.work} µg/mL`], ["Usual stock", `${a.stock} mg/mL`], ["Dissolve in", a.solvent], ["Dilution", `1 : ${trim((a.stock * 1000) / a.work, 1)}`]]} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Num label="Media to treat (mL)" value={media} onChange={setMedia} min="0" />
        <Num label="Stock to make (mL)" value={stockVol} onChange={setStockVol} min="0" />
      </div>
      <Panel title="Amounts" out><Facts rows={[["Stock to add to the media", `${trim((Number(media) * a.work) / a.stock, 2)} µL`], [`${a.name} to weigh for the stock`, `${trim(Number(stockVol) * a.stock, 2)} mg`]]} /></Panel>
      <p className="text-muted text-xs">Working strengths differ between strains and cell lines. Allow for the potency printed on your bottle.</p>
    </div>
  );
}

const nameOf = (one) => (one === "*" ? "Stop" : AMINO.find((a) => a.one === one).name);
export function Codon({ p }) {
  const aa = CODONS[p.codon], same = Object.keys(CODONS).filter((c) => CODONS[c] === aa);
  return <Facts rows={[["DNA codon", p.codon], ["mRNA codon", p.codon.replace(/T/g, "U")], ["Codes for", nameOf(aa)], ["One letter", aa], ["Three letters", AMINO.find((a) => a.one === aa)?.three || "Stop"], ["All codons for it", same.join(", ")], ["Template strand (3′→5′)", complement(p.codon)], ["tRNA anticodon (5′→3′)", revComp(p.codon).replace(/T/g, "U")]]} />;
}
export function Amino({ p }) {
  const a = AMINO.find((x) => x.one === p.one);
  return <Facts rows={[["Name", a.name], ["Three letters", a.three], ["One letter", a.one], ["Side chain", a.kind], ["Residue mass", `${a.mass} Da`], ["Free amino acid mass", `${trim(a.mass + 18.015, 3)} Da`], ["DNA codons", Object.keys(CODONS).filter((c) => CODONS[c] === a.one).join(", ")]]} />;
}

export function SequenceTool({ p }) {
  const [text, setText] = useState(""), [frame, setFrame] = useState("0"), [length, setLength] = useState("200"), [gcShare, setGc] = useState("50"), [seed, setSeed] = useState(1);
  const protein = p.tool === "protein-mass" || p.tool === "extinction", rna = p.tool === "reverse-transcribe";
  const seq = cleanSeq(text, protein ? "ACDEFGHIKLMNPQRSTVWY" : rna ? "ACGU" : "ACGT");
  if (p.tool === "random-dna") {
    const r = random(seed * 7919), n = Math.min(100000, Math.max(0, Math.floor(Number(length) || 0))), share = Number(gcShare);
    const out = Array.from({ length: n }, () => (r(0, 999) < share * 10 ? "GC" : "AT")[r(0, 1)]).join("");
    return (
      <div className="grid gap-5">
        <div className="grid gap-3 sm:grid-cols-2"><Num label="Length (bases)" value={length} onChange={setLength} min="1" /><Num label="GC share (%)" value={gcShare} onChange={setGc} min="0" /></div>
        <div><button type="button" className="btn btn-primary" onClick={() => setSeed(Math.floor(Math.random() * 1e9))}>Make another</button></div>
        {out && <Code title="Random sequence" text={out.replace(/(.{60})/g, "$1\n")} />}
      </div>
    );
  }
  let result = null;
  if (seq) {
    const out = (title, t) => <Code title={title} text={t || "(nothing)"} />;
    if (p.tool === "revcomp") result = out("Reverse complement", revComp(seq));
    else if (p.tool === "complement") result = out("Complement", complement(seq));
    else if (p.tool === "transcribe") result = out("RNA", seq.replace(/T/g, "U"));
    else if (p.tool === "reverse-transcribe") result = out("DNA", seq.replace(/U/g, "T"));
    else if (p.tool === "translate") result = out("Protein (* is a stop)", translate(seq, Number(frame)));
    else if (p.tool === "fasta") result = out("FASTA", `>sequence length=${seq.length}\n${seq.replace(/(.{60})/g, "$1\n").trim()}`);
    else if (p.tool === "orf") {
      const found = orfs(seq);
      result = <Panel title={`${found.length} open reading frame${found.length === 1 ? "" : "s"} of 30 amino acids or more`} out>{found.slice(0, 30).map((o, i) => <p key={i} className="mb-3 break-all font-mono text-sm"><b>Strand {o.strand}, frame {o.frame}, bases {o.start}–{o.end}, {o.protein.length} aa</b><br />{o.protein}</p>)}</Panel>;
    } else if (p.tool === "gc") {
      const n = (c) => seq.split(c).length - 1;
      result = <Panel title="Base counts" out><Facts rows={[["Length", seq.length], ["A", n("A")], ["C", n("C")], ["G", n("G")], ["T", n("T")], ["GC content", `${trim(((n("G") + n("C")) * 100) / seq.length, 2)}%`]]} /></Panel>;
    } else if (p.tool === "tm") {
      result = <Panel title="Primer check" out><Facts rows={[["Length", `${seq.length} bases`], ["Melting temperature", `${trim(primerTm(seq), 1)} °C`], ["GC content", `${trim(((seq.match(/[GC]/g) || []).length * 100) / seq.length, 1)}%`], ["Ends in G or C", /[GC]$/.test(seq) ? "Yes" : "No"], ["Reverse complement", revComp(seq)]]} /><p className="text-muted mt-2 text-xs">Basic estimate. Salt and primer concentration change the real value.</p></Panel>;
    } else if (p.tool === "protein-mass") result = <Panel title="Protein" out><Facts rows={[["Length", `${seq.length} amino acids`], ["Molecular weight", `${trim(proteinMass(seq), 2)} Da`], ["In kilodaltons", `${trim(proteinMass(seq) / 1000, 3)} kDa`]]} /></Panel>;
    else if (p.tool === "extinction") {
      const n = (c) => seq.split(c).length - 1, e = 5500 * n("W") + 1490 * n("Y"), ee = e + 125 * Math.floor(n("C") / 2);
      result = <Panel title="Absorbance at 280 nm" out><Facts rows={[["Extinction, cysteines reduced", `${e} M⁻¹cm⁻¹`], ["Extinction, cystines formed", `${ee} M⁻¹cm⁻¹`], ["A280 of a 1 g/L solution", trim(ee / proteinMass(seq), 3)], ["Tryptophans", n("W")], ["Tyrosines", n("Y")]]} /></Panel>;
    } else if (p.tool === "digest") {
      const hits = ENZYMES.filter((e) => !e.site.includes("N")).map((e) => ({ ...e, ...digest(seq, e.site) })).filter((e) => e.cuts.length).sort((a, b) => a.cuts.length - b.cuts.length);
      result = <Panel title={`${hits.length} of ${ENZYMES.length} enzymes cut this sequence`} out><Facts rows={hits.map((e) => [`${e.name} (${e.site})`, e.cuts.slice(0, 8).join(", ") + (e.cuts.length > 8 ? "…" : "")])} /></Panel>;
    } else if (p.tool === "codon-count") {
      const count = {};
      for (let i = 0; i + 3 <= seq.length; i += 3) count[seq.slice(i, i + 3)] = (count[seq.slice(i, i + 3)] || 0) + 1;
      result = <Panel title="Codon usage, first frame" out><Facts rows={Object.entries(count).sort((a, b) => b[1] - a[1]).map(([c, n]) => [`${c} (${nameOf(CODONS[c])})`, n])} /></Panel>;
    }
  }
  return (
    <div className="grid gap-5">
      <Sequence_ value={text} onChange={setText} label={protein ? "Protein sequence (one-letter codes)" : rna ? "RNA sequence" : "DNA sequence (plain or FASTA)"} />
      <Example onClick={() => setText(protein ? translate(SAMPLE).replace(/\*/g, "") : rna ? SAMPLE.replace(/T/g, "U") : SAMPLE)} />
      {p.tool === "translate" && <Field label="Reading frame"><select className="input max-w-[10rem]" value={frame} onChange={(e) => setFrame(e.target.value)}><option value="0">1</option><option value="1">2</option><option value="2">3</option></select></Field>}
      {result}
    </div>
  );
}
