"use client";

import { useState } from "react";
import { bands, capCode, eng, smdCode } from "@/lib/qubit-kits/parts.js";
import { trim } from "@/lib/qubit-kits/make.js";
import { Panel, Segmented } from "../../kit.jsx";
import { Facts } from "./facts.jsx";

function Part({ colours, label }) {
  return (
    <figure className="grid justify-items-start gap-1">
      <svg viewBox="0 0 320 80" className="w-full max-w-md" role="img" aria-label={`${label}: ${colours.map((c) => c[0]).join(", ")}`}>
        <line x1="0" x2="320" y1="40" y2="40" stroke="#94a3b8" strokeWidth="5" />
        <rect x="60" y="14" width="200" height="52" rx="18" fill="#e7d3ad" />
        {colours.map(([name, hex], i) => <rect key={i} x={i === colours.length - 1 ? 224 : 86 + i * 28} y="14" width="14" height="52" fill={hex} stroke={name === "White" ? "#94a3b8" : "none"} />)}
      </svg>
      <figcaption className="text-sm"><b>{label}:</b> {colours.map((c) => c[0]).join(", ")}</figcaption>
    </figure>
  );
}

export function Resistor({ p }) {
  const [tol, setTol] = useState(p.digits === 3 ? "1" : "5");
  const tolBand = tol === "1" ? ["Brown", "#7c3f12"] : tol === "2" ? ["Red", "#dc2626"] : tol === "5" ? ["Gold", "#d4af37"] : ["Silver", "#c0c0c0"];
  const t = Number(tol) / 100;
  return (
    <div className="grid gap-5">
      <Segmented label="Tolerance" value={tol} onChange={setTol} options={["1", "2", "5", "10"].map((v) => ({ value: v, label: `±${v}%` }))} />
      <Panel title={`${eng(p.value, "Ω")} colour code`} out>
        <div className="grid gap-4">
          {p.digits === 2 && <Part label="4 bands" colours={[...bands(p.value, 2), tolBand]} />}
          <Part label="5 bands" colours={[...bands(p.value, 3), tolBand]} />
        </div>
      </Panel>
      <Facts rows={[["Value", eng(p.value, "Ω")], ["Lowest within tolerance", eng(p.value * (1 - t), "Ω")], ["Highest within tolerance", eng(p.value * (1 + t), "Ω")], ["SMD marking", smdCode(p.value, p.digits)], ["Current at 0.25 W", eng(Math.sqrt(0.25 / p.value), "A")], ["Voltage at 0.25 W", eng(Math.sqrt(0.25 * p.value), "V")]]} />
    </div>
  );
}

export function Capacitor({ p }) {
  const f = p.pf * 1e-12;
  return (
    <div className="grid gap-5">
      <Panel title="Printed code" out><p className="font-mono text-5xl font-bold">{capCode(p.pf)}</p></Panel>
      <Facts rows={[["Value", eng(f, "F")], ["In picofarads", `${trim(p.pf, 3)} pF`], ["In nanofarads", `${trim(p.pf / 1000, 6)} nF`], ["In microfarads", `${trim(p.pf / 1e6, 9)} µF`], ["Reactance at 50 Hz", eng(1 / (2 * Math.PI * 50 * f), "Ω")], ["Reactance at 1 kHz", eng(1 / (2 * Math.PI * 1000 * f), "Ω")]]} />
      <p className="text-muted text-sm">A letter after the code is the tolerance: J is ±5%, K is ±10% and M is ±20%.</p>
    </div>
  );
}

export function Inductor({ p }) {
  const h = p.uh * 1e-6;
  return (
    <div className="grid gap-5">
      <Panel title="Colour bands (value in µH, ±10%)" out><Part label="4 bands" colours={[...bands(p.uh, 2), ["Silver", "#c0c0c0"]]} /></Panel>
      <Facts rows={[["Value", eng(h, "H")], ["In microhenries", `${trim(p.uh, 3)} µH`], ["In millihenries", `${trim(p.uh / 1000, 6)} mH`], ["Reactance at 1 kHz", eng(2 * Math.PI * 1000 * h, "Ω")], ["Reactance at 1 MHz", eng(2 * Math.PI * 1e6 * h, "Ω")]]} />
    </div>
  );
}
