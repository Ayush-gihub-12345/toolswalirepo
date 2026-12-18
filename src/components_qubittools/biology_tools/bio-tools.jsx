"use client";

import { useMemo, useState } from "react";
import { CopyButton, ErrorNote, Field, Panel, Segmented, textareaCls } from "../kit.jsx";
import { baseStats, cleanSequence, complement, punnett, reverse, reverseComplement, showAs, threeLetter, translate } from "@/lib/qubit/bio.js";

// Biology tools: a DNA and RNA sequence tool, and a Punnett square. Sequences and genotypes stay in this browser.

const SAMPLE = ">sample\nATGGCCATTGTAATGGGCCGCTGAAAGGGTGCCCGATAG";

function SeqRow({ label, value }) {
  if (!value) return null;
  return (
    <div className="grid gap-1 py-2">
      <div className="flex items-center justify-between gap-2"><span className="text-muted text-sm font-semibold">{label}</span><CopyButton text={value} label="Copy" /></div>
      <p className="max-h-40 overflow-auto break-all font-mono text-sm leading-relaxed">{value}</p>
    </div>
  );
}

export function DnaTool() {
  const [text, setText] = useState(SAMPLE);
  const [frame, setFrame] = useState("0");
  const [strand, setStrand] = useState("fwd");
  const [style, setStyle] = useState("one");
  const parsed = useMemo(() => cleanSequence(text), [text]);
  const { seq, rna } = parsed;
  const stats = useMemo(() => (seq ? baseStats(seq) : null), [seq]);
  const protein = useMemo(() => (seq ? translate(strand === "fwd" ? seq : reverseComplement(seq), Number(frame)) : ""), [seq, frame, strand]);
  const L = rna ? "U" : "T";
  const pct = (n) => (stats.length ? `${((n / stats.length) * 100).toFixed(1)}%` : "0%");
  return (
    <div className="grid gap-5">
      <Field label="DNA or RNA sequence" hint="Paste letters A, C, G and T (or U). FASTA headers (lines starting with >), spaces, numbers and line breaks are ignored.">
        <textarea className={textareaCls} style={{ minHeight: 140 }} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} placeholder="ATGGCC..." />
      </Field>
      <div><button type="button" className="btn btn-soft btn-sm" onClick={() => setText(SAMPLE)}>Example</button></div>
      <ErrorNote>{parsed.error}</ErrorNote>
      {!seq && !parsed.error && <p className="text-muted card p-5 text-sm">Paste a sequence to see its length, GC content, complement and protein.</p>}
      {seq && stats && (
        <>
          <div className="grid gap-3 sm:grid-cols-4">
            <div className="card p-4"><p className="text-muted text-xs font-semibold uppercase tracking-wide">Length</p><p className="mt-1 text-3xl font-extrabold" style={{ color: "var(--tool)" }}>{stats.length}</p><p className="text-muted text-xs">{rna ? "bases (RNA)" : "base pairs (DNA)"}</p></div>
            <div className="card p-4"><p className="text-muted text-xs font-semibold uppercase tracking-wide">GC content</p><p className="mt-1 text-3xl font-extrabold" style={{ color: "var(--tool)" }}>{stats.gc.toFixed(1)}%</p></div>
            <div className="card p-4"><p className="text-muted text-xs font-semibold uppercase tracking-wide">Melting temp.</p><p className="mt-1 text-3xl font-extrabold" style={{ color: "var(--tool)" }}>{stats.tm == null ? "-" : `${stats.tm.toFixed(1)}°C`}</p><p className="text-muted text-xs">{stats.length < 14 ? "Wallace rule" : "basic formula"}</p></div>
            <div className="card p-4"><p className="text-muted text-xs font-semibold uppercase tracking-wide">Base counts</p><p className="mt-1 text-sm font-semibold leading-relaxed">A {stats.counts.A} ({pct(stats.counts.A)})<br />C {stats.counts.C} ({pct(stats.counts.C)})<br />G {stats.counts.G} ({pct(stats.counts.G)})<br />{L} {stats.counts.T} ({pct(stats.counts.T)})</p></div>
          </div>
          <Panel title="Other strands">
            <div className="divide-y divide-[var(--border)]">
              <SeqRow label="Complement (3′ to 5′)" value={showAs(complement(seq), rna)} />
              <SeqRow label="Reverse complement (5′ to 3′)" value={showAs(reverseComplement(seq), rna)} />
              <SeqRow label="Reverse" value={showAs(reverse(seq), rna)} />
              {!rna && <SeqRow label="mRNA (this strand as the coding strand, T becomes U)" value={seq.replace(/T/g, "U")} />}
            </div>
          </Panel>
          <Panel title="Translate to protein">
            <div className="mb-3 flex flex-wrap gap-4">
              <Field label="Strand"><Segmented label="Strand" value={strand} onChange={setStrand} options={[{ value: "fwd", label: "As typed" }, { value: "rev", label: "Reverse complement" }]} /></Field>
              <Field label="Reading frame"><Segmented label="Reading frame" value={frame} onChange={setFrame} options={[{ value: "0", label: "1" }, { value: "1", label: "2" }, { value: "2", label: "3" }]} /></Field>
              <Field label="Letters"><Segmented label="Letters" value={style} onChange={setStyle} options={[{ value: "one", label: "One letter" }, { value: "three", label: "Three letters" }]} /></Field>
            </div>
            {protein ? <SeqRow label={`${protein.length} amino acid${protein.length === 1 ? "" : "s"} (* is a stop codon)`} value={style === "one" ? protein : threeLetter(protein)} /> : <p className="text-muted text-sm">Needs at least three bases from this frame.</p>}
            <p className="text-muted mt-2 text-xs">Standard genetic code. The protein runs through stop codons so you can see everything; cut it at the first * for one gene.</p>
          </Panel>
        </>
      )}
    </div>
  );
}

export function PunnettSquare() {
  const [a, setA] = useState("Aa");
  const [b, setB] = useState("Aa");
  const r = useMemo(() => punnett(a, b), [a, b]);
  return (
    <div className="grid gap-5">
      <Panel title="Parents">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Parent 1 genotype" hint="One pair of letters per gene. Capital is dominant."><input className="input w-full font-mono" value={a} onChange={(e) => setA(e.target.value)} maxLength={6} autoComplete="off" spellCheck={false} /></Field>
          <Field label="Parent 2 genotype" hint="Same genes, same order."><input className="input w-full font-mono" value={b} onChange={(e) => setB(e.target.value)} maxLength={6} autoComplete="off" spellCheck={false} /></Field>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {[["Aa", "Aa", "Aa × Aa"], ["Aa", "aa", "Aa × aa (test cross)"], ["AA", "aa", "AA × aa"], ["AaBb", "AaBb", "AaBb × AaBb"]].map(([x, y, l]) => <button key={l} type="button" className="pill" onClick={() => { setA(x); setB(y); }}>{l}</button>)}
        </div>
      </Panel>
      <ErrorNote>{r.error}</ErrorNote>
      {r.grid && (
        <>
          <Panel title={`Punnett square (${r.total} boxes)`}>
            <div className="overflow-x-auto">
              <table className="mx-auto border-separate border-spacing-1 text-center font-mono text-sm">
                <thead><tr><th aria-hidden /><th scope="col" colSpan={r.cols.length} className="text-muted pb-1 text-xs font-semibold uppercase">Parent 2 gametes</th></tr>
                  <tr><th aria-hidden /> {r.cols.map((c, i) => <th key={i} scope="col" className="rounded-md px-3 py-2" style={{ background: "color-mix(in srgb, var(--tool) 18%, transparent)" }}>{c}</th>)}</tr></thead>
                <tbody>{r.rows.map((row, i) => (
                  <tr key={i}><th scope="row" className="rounded-md px-3 py-2" style={{ background: "color-mix(in srgb, var(--tool) 18%, transparent)" }}>{row}</th>
                    {r.grid[i].map((cell, j) => <td key={j} className="card px-3 py-2 font-bold">{cell.genotype}</td>)}</tr>
                ))}</tbody>
              </table>
            </div>
            <p className="text-muted mt-2 text-center text-xs">Down the side: parent 1 gametes.</p>
          </Panel>
          <div className="grid gap-4 lg:grid-cols-2">
            <Panel title="Genotypes">
              <ul className="grid gap-1 text-sm">{r.genotypes.map((g) => <li key={g.name} className="flex justify-between"><span className="font-mono font-semibold">{g.name}</span><span>{g.count} of {r.total} · {((g.count / r.total) * 100).toFixed(g.count / r.total * 100 % 1 ? 1 : 0)}%</span></li>)}</ul>
              <p className="text-muted mt-2 text-xs">Ratio {r.genotypes.map((g) => g.count).join(" : ")}</p>
            </Panel>
            <Panel title="Phenotypes (complete dominance)">
              <ul className="grid gap-1 text-sm">{r.phenotypes.map((g) => <li key={g.name} className="flex justify-between"><span className="font-mono font-semibold">{g.name}</span><span>{g.count} of {r.total} · {((g.count / r.total) * 100).toFixed(g.count / r.total * 100 % 1 ? 1 : 0)}%</span></li>)}</ul>
              <p className="text-muted mt-2 text-xs">Ratio {r.phenotypes.map((g) => g.count).join(" : ")}. A capital letter and an underscore (A_) means at least one dominant allele, so the dominant trait shows.</p>
            </Panel>
          </div>
        </>
      )}
    </div>
  );
}
