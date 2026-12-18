"use client";

import { useMemo, useState } from "react";
import { CopyButton, ErrorNote, Field, Panel, Segmented } from "../kit.jsx";
import { AVOGADRO, balanceEquation, molarMass, parseFormula, phConvert, prettyFormula } from "@/lib/qubit/chem.js";
import { num } from "@/lib/qubit/calc.js";

// Chemistry tools: molar mass, pH and an equation balancer. Everything is worked out in this browser.

const sig = (n, d = 4) => (Number.isFinite(n) ? Number(n.toPrecision(d)).toString() : "-");
const sci = (n, d = 3) => (Number.isFinite(n) ? n.toExponential(d - 1).replace("e+", "e") : "-");

export function MolarMassCalculator() {
  const [formula, setFormula] = useState("C6H12O6");
  const [amount, setAmount] = useState("");
  const [unit, setUnit] = useState("g");
  const p = useMemo(() => parseFormula(formula), [formula]);
  const mm = useMemo(() => (p.counts ? molarMass(p.counts) : null), [p]);
  const value = num(amount);
  const moles = mm && Number.isFinite(value) && value >= 0 ? (unit === "g" ? value / mm.total : value) : NaN;
  const grams = Number.isFinite(moles) ? moles * mm.total : NaN;
  return (
    <div className="grid gap-5">
      <Field label="Chemical formula" hint="Capital letters matter. Brackets and hydrates work: Ca(OH)2, Al2(SO4)3, CuSO4.5H2O.">
        <input className="input w-full font-mono" value={formula} onChange={(e) => setFormula(e.target.value)} spellCheck={false} autoComplete="off" />
      </Field>
      <div className="flex flex-wrap gap-2">{["H2O", "NaCl", "CO2", "C6H12O6", "H2SO4", "Ca(OH)2", "CuSO4.5H2O"].map((f) => <button key={f} type="button" className="pill" onClick={() => setFormula(f)}>{prettyFormula(f.replace(".", "·"))}</button>)}</div>
      <ErrorNote>{p.error}</ErrorNote>
      {mm && (
        <>
          <section className="card p-5">
            <p className="text-muted text-xs font-semibold uppercase tracking-wide">Molar mass of {prettyFormula(formula.replace(/\s+/g, "").replace(/[.*]/g, "·"))}</p>
            <p className="mt-1 text-5xl font-extrabold tabular-nums" style={{ color: "var(--tool)" }}>{mm.total.toFixed(3)} <span className="text-muted text-lg font-bold">g/mol</span></p>
            <div className="mt-3"><CopyButton text={mm.total.toFixed(3)} label="Copy" /></div>
          </section>
          <Panel title="What it is made of">
            <div className="overflow-x-auto">
              <table className="w-full text-sm tabular-nums">
                <thead><tr className="text-muted text-left text-xs uppercase"><th className="py-1 pe-3">Element</th><th className="pe-3 text-right">Atoms</th><th className="pe-3 text-right">Atomic mass</th><th className="pe-3 text-right">Total (g/mol)</th><th className="text-right">Mass %</th></tr></thead>
                <tbody>{mm.rows.map((r) => <tr key={r.symbol} className="border-t border-[var(--border)]"><td className="py-1 pe-3 font-semibold">{r.symbol} <span className="text-muted font-normal">{r.name}</span></td><td className="pe-3 text-right">{r.count}</td><td className="pe-3 text-right">{r.mass}</td><td className="pe-3 text-right">{r.total.toFixed(3)}</td><td className="text-right">{r.percent.toFixed(2)}%</td></tr>)}</tbody>
              </table>
            </div>
          </Panel>
          <Panel title="Grams and moles">
            <div className="flex flex-wrap items-end gap-3">
              <Field label="Amount"><input className="input w-40 tabular-nums" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^0-9.,eE\-]/g, ""))} placeholder="e.g. 18" /></Field>
              <Segmented label="Unit" value={unit} onChange={setUnit} options={[{ value: "g", label: "grams" }, { value: "mol", label: "moles" }]} />
            </div>
            {Number.isFinite(moles) && (
              <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-3">
                <div><dt className="text-muted text-xs">Grams</dt><dd className="text-lg font-bold tabular-nums">{sig(grams, 6)} g</dd></div>
                <div><dt className="text-muted text-xs">Moles</dt><dd className="text-lg font-bold tabular-nums">{sig(moles, 6)} mol</dd></div>
                <div><dt className="text-muted text-xs">Particles</dt><dd className="text-lg font-bold tabular-nums">{sci(moles * AVOGADRO, 4)}</dd></div>
              </dl>
            )}
          </Panel>
          <p className="text-muted text-xs">Atomic masses are standard (IUPAC) values to 2 to 5 significant figures. Radioactive elements use the mass number of their most stable isotope.</p>
        </>
      )}
    </div>
  );
}

const PH_KINDS = [{ value: "pH", label: "pH" }, { value: "pOH", label: "pOH" }, { value: "H", label: "[H⁺]" }, { value: "OH", label: "[OH⁻]" }];

export function PhCalculator() {
  const [kind, setKind] = useState("H");
  const [text, setText] = useState("0.001");
  const r = useMemo(() => phConvert(kind, num(text)), [kind, text]);
  const hasResult = r && !r.error && Number.isFinite(r.pH);
  const color = !hasResult ? "var(--tool)" : r.pH < 6.995 ? "#dc2626" : r.pH > 7.005 ? "#2563eb" : "#16a34a";
  return (
    <div className="grid gap-5">
      <Panel title="What do you know?">
        <Segmented label="Known value" value={kind} onChange={setKind} options={PH_KINDS} />
        <div className="mt-4 max-w-xs">
          <Field label={kind === "H" ? "Hydrogen ion concentration (mol/L)" : kind === "OH" ? "Hydroxide ion concentration (mol/L)" : kind} hint={kind === "H" || kind === "OH" ? "Like 0.001 or 1e-3" : undefined}>
            <input className="input w-full tabular-nums" inputMode="decimal" value={text} onChange={(e) => setText(e.target.value.replace(/[^0-9.,eE+\-]/g, ""))} autoComplete="off" />
          </Field>
        </div>
      </Panel>
      <ErrorNote>{r?.error}</ErrorNote>
      {hasResult && (
        <>
          <div className="grid gap-3 sm:grid-cols-4">
            {[["pH", sig(r.pH, 4)], ["pOH", sig(r.pOH, 4)], ["[H⁺] mol/L", sci(r.H)], ["[OH⁻] mol/L", sci(r.OH)]].map(([l, v]) => (
              <div key={l} className="card p-4"><p className="text-muted text-xs font-semibold uppercase tracking-wide">{l}</p><p className="mt-1 text-2xl font-extrabold tabular-nums" style={{ color: l === "pH" ? color : undefined }}>{v}</p></div>
            ))}
          </div>
          <section className="card p-5">
            <p className="text-2xl font-extrabold" style={{ color }}>{r.kind}</p>
            <div className="mt-3 h-3 w-full rounded-full" style={{ background: "linear-gradient(90deg,#dc2626,#f59e0b,#16a34a,#2563eb,#7c3aed)" }} role="img" aria-label={`pH ${sig(r.pH, 3)} on a scale of 0 to 14`}>
              <div className="relative h-full"><span className="absolute -top-1 h-5 w-1.5 rounded bg-[var(--fg,#111)] ring-2 ring-white" style={{ left: `${Math.max(0, Math.min(100, (r.pH / 14) * 100))}%` }} /></div>
            </div>
            <div className="text-muted mt-2 flex justify-between text-xs"><span>0 acid</span><span>7 neutral</span><span>14 base</span></div>
            {r.outside && <p className="mt-3 text-sm" style={{ color: "#b45309" }}>This is outside the usual 0 to 14 range. It can happen with very strong or concentrated solutions, where this simple formula is only a rough guide.</p>}
          </section>
          <p className="text-muted text-sm">At 25 °C, where pH + pOH = 14 and [H⁺] × [OH⁻] = 10⁻¹⁴. It works for strong acids and bases (concentration equals [H⁺] or [OH⁻]); weak acids need their Ka.</p>
        </>
      )}
    </div>
  );
}

const EXAMPLES = ["H2 + O2 -> H2O", "Fe + O2 -> Fe2O3", "C3H8 + O2 -> CO2 + H2O", "KMnO4 + HCl -> KCl + MnCl2 + Cl2 + H2O", "Al + HCl -> AlCl3 + H2"];

export function EquationBalancer() {
  const [text, setText] = useState("C3H8 + O2 -> CO2 + H2O");
  const r = useMemo(() => balanceEquation(text), [text]);
  const pretty = r.text ? prettyFormula(r.text) : "";
  return (
    <div className="grid gap-5">
      <Field label="Unbalanced equation" hint="Write the formulas with + between them and an arrow (->) in the middle. Charges and states like (aq) are not supported.">
        <input className="input w-full font-mono" value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} autoComplete="off" />
      </Field>
      <div className="flex flex-wrap gap-2">{EXAMPLES.map((x) => <button key={x} type="button" className="pill" onClick={() => setText(x)}>{prettyFormula(x.replace("->", "→"))}</button>)}</div>
      <ErrorNote>{r.error}</ErrorNote>
      {r.text && (
        <section className="card p-5" aria-live="polite">
          <p className="text-muted text-xs font-semibold uppercase tracking-wide">Balanced equation</p>
          <p className="mt-2 break-words text-2xl font-extrabold leading-snug sm:text-3xl" style={{ color: "var(--tool)" }}>{pretty}</p>
          <div className="mt-3 flex flex-wrap items-center gap-3"><CopyButton text={r.text} label="Copy" /><span className="text-muted text-sm">Coefficients: {r.coefficients.join(", ")}</span></div>
        </section>
      )}
    </div>
  );
}
