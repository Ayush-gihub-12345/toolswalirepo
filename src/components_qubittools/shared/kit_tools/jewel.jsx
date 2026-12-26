"use client";

import { useState } from "react";
import { ALLOYS, BANGLES, CHAIN_LENGTHS, CHAIN_STYLES, HALLMARKS, KARATS, METALS, PLATING_METALS, RING_COUNTRIES, RING_LIST, SETTINGS, WEIGHTS, chainWeight, hallmark, plating, ringSizes, usToMm } from "@/lib/qubit-kits/jewel.js";
import { trim } from "@/lib/qubit-kits/make.js";
import { Field, Panel, Segmented } from "../../kit.jsx";
import { Facts, Num } from "./facts.jsx";

const weightOf = (name) => WEIGHTS.find((w) => w.name === name);
const metalOf = (name) => METALS.find((m) => m.name === name);
const g = (v, dp = 4) => trim(v, dp);

/** Jewellers' weights: one into the other, both ways, with a table. */
export function JewelWeight({ p }) {
  const from = weightOf(p.from), to = weightOf(p.to);
  const [amount, setAmount] = useState("1");
  const factor = from.grams / to.grams, value = Number(amount) || 0;
  const steps = [0.5, 1, 2, 2.5, 5, 10, 20, 25, 50, 100];
  return (
    <div className="grid gap-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <Num label={`${from.name[0].toUpperCase()}${from.name.slice(1)}`} value={amount} onChange={setAmount} />
        <Field label={to.name}><input className="input font-semibold" readOnly value={g(value * factor)} /></Field>
      </div>
      <Panel title="How they compare" out>
        <Facts rows={[[`1 ${from.name}`, `${g(factor)} ${to.name}`], [`1 ${to.name}`, `${g(1 / factor)} ${from.name}`], [`${from.name[0].toUpperCase()}${from.name.slice(1)} in grams`, `${g(from.grams)} g`], [`${to.name[0].toUpperCase()}${to.name.slice(1)} in grams`, `${g(to.grams)} g`], ["Where it is used", from.where]]} />
      </Panel>
      <Panel title="Common amounts">
        <table className="w-full text-sm"><thead><tr><th className="py-1 text-left font-semibold">{from.name}</th><th className="py-1 text-right font-semibold">{to.name}</th></tr></thead>
          <tbody>{steps.map((s) => <tr key={s} className="border-t border-[var(--line)]"><td className="py-1 tabular-nums">{s}</td><td className="py-1 text-right tabular-nums">{g(s * factor)}</td></tr>)}</tbody>
        </table>
      </Panel>
    </div>
  );
}

export function Karat({ p }) {
  const k = p.karat, fine = k / 24;
  return (
    <div className="grid gap-5">
      <Panel title={`${k}K gold`} out>
        <Facts rows={[["Parts gold out of 24", String(k)], ["Hallmark number", String(hallmark(k))], ["Pure gold in it", `${trim(fine * 100, 2)}%`], ["Other metals", `${trim((1 - fine) * 100, 2)}%`], ["Pure gold in 10 g", `${g(fine * 10, 3)} g`], ["Density, about", `${metalOf(`${k}K gold (${hallmark(k)})`)?.density || trim(10.5 + fine * 8.8, 2)} g/cm³`]]} />
      </Panel>
      <Facts rows={[["Usually used for", k >= 22 ? "Indian and Gulf jewellery, coins and bars" : k >= 18 ? "set jewellery, rings and fine pieces" : k >= 14 ? "everyday jewellery in the US and Europe" : "chains and fashion pieces"], ["How hard it is", k >= 22 ? "soft: scratches and bends easily" : k >= 18 ? "good for stones, holds its shape" : "hard-wearing"], ["Colour", k >= 22 ? "deep yellow" : k >= 18 ? "rich yellow" : "paler, because of the alloy"], ["Resale", k >= 22 ? "highest, close to the gold rate" : "lower: you are paid only for the gold in it"]]} />
      <p className="text-muted text-sm">A karat is a twenty-fourth part. {k}K means {k} parts gold and {24 - k} parts other metals, so a hallmark reads {hallmark(k)} parts in a thousand.</p>
    </div>
  );
}

export function KaratCompare({ p }) {
  const [a, b] = [p.a, p.b];
  const row = (label, fn) => [label, `${fn(a)} / ${fn(b)}`];
  return (
    <div className="grid gap-5">
      <Panel title={`${a}K against ${b}K`} out>
        <table className="w-full text-sm">
          <thead><tr><th className="py-1 text-left" /><th className="py-1 text-right font-semibold">{a}K</th><th className="py-1 text-right font-semibold">{b}K</th></tr></thead>
          <tbody>
            {[["Hallmark", (k) => hallmark(k)], ["Pure gold", (k) => `${trim((k / 24) * 100, 1)}%`], ["Hardness", (k) => (k >= 22 ? "Soft" : k >= 18 ? "Medium" : "Hard")], ["Colour", (k) => (k >= 22 ? "Deep yellow" : k >= 18 ? "Rich yellow" : "Pale yellow")], ["Good for stones", (k) => (k >= 22 ? "No" : "Yes")], ["Value of 10 g, as gold", (k) => `${trim((k / 24) * 10, 2)} g of pure gold`]].map(([label, fn]) => (
              <tr key={label} className="border-t border-[var(--line)]"><td className="py-1.5">{label}</td><td className="py-1.5 text-right tabular-nums">{fn(a)}</td><td className="py-1.5 text-right tabular-nums">{fn(b)}</td></tr>
            ))}
          </tbody>
        </table>
      </Panel>
      <Facts rows={[["Price difference for the same weight", `${trim(((a - b) / b) * 100, 1)}% more gold in ${a}K`], ["Which to buy", `${a}K if you are buying gold to keep; ${b}K if you want it to last in daily wear`]]} />
      <p className="text-muted text-sm">Both are real gold. The lower karat has more copper and silver in it, which is what makes it harder and paler. {row("", () => "")[0]}</p>
    </div>
  );
}

export function MetalValue({ p }) {
  const unit = weightOf(p.unit), karat = p.karat, metal = p.metal ? metalOf(p.metal) : null;
  const fine = karat ? karat / 24 : metal.fine || 1;
  const [rate, setRate] = useState(karat ? "7400" : "95");
  const [weight, setWeight] = useState("1");
  const [making, setMaking] = useState("12");
  const [tax, setTax] = useState("3");
  const grams = (Number(weight) || 0) * unit.grams;
  const pure = grams * fine;
  const metalValue = pure * (Number(rate) || 0);
  const makeCost = (metalValue * (Number(making) || 0)) / 100;
  const taxCost = ((metalValue + makeCost) * (Number(tax) || 0)) / 100;
  return (
    <div className="grid gap-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <Num label={`Weight (${unit.name})`} value={weight} onChange={setWeight} />
        <Num label={karat ? "Rate for pure (24K) gold, per gram" : `Rate per gram of pure ${metal.name.split(" ")[0].toLowerCase()}`} value={rate} onChange={setRate} />
        <Num label="Making charges (%)" value={making} onChange={setMaking} />
        <Num label="Tax (%)" value={tax} onChange={setTax} />
      </div>
      <Panel title="What it is worth" out>
        <Facts rows={[["Weight in grams", `${g(grams, 3)} g`], [karat ? `Pure gold in ${karat}K` : "Pure metal in it", `${g(pure, 3)} g`], ["Metal value", trim(metalValue, 2)], ["Making charges", trim(makeCost, 2)], ["Tax", trim(taxCost, 2)], ["Total", trim(metalValue + makeCost + taxCost, 2)]]} />
      </Panel>
      <Facts rows={[[`1 ${unit.name}`, `${g(unit.grams, 4)} grams`], ["Rate for each " + unit.name, trim(unit.grams * fine * (Number(rate) || 0), 2)], ["Used in", unit.where]]} />
      <p className="text-muted text-sm">Rates are quoted for pure metal, so {karat ? `a ${karat}K` : "an alloyed"} piece is worth {trim(fine * 100, 1)}% of the rate for its weight. Enter today&apos;s rate from your jeweller or exchange.</p>
    </div>
  );
}

export function Hallmark({ p }) {
  const h = HALLMARKS.find((x) => x.country === p.country);
  return (
    <div className="grid gap-5">
      <Panel title={`What is stamped in ${h.country}`} out><p className="font-semibold">{h.mark}</p><p className="text-muted mt-2 text-sm leading-relaxed">{h.means}</p></Panel>
      <Panel title="Common purity marks">
        <Facts rows={KARATS.map((k) => [`${k}K gold`, String(hallmark(k))])} />
      </Panel>
      <p className="text-muted text-sm">A hallmark says what the metal is, not how good the workmanship is. If a piece has no mark at all, ask for it to be tested before you pay gold prices.</p>
    </div>
  );
}

const SHAPE_FIELDS = { wire: [["d", "Wire diameter", "mm", 1.5], ["len", "Length", "cm", 50]], sheet: [["w", "Width", "mm", 50], ["h", "Height", "mm", 30], ["t", "Thickness", "mm", 0.8]], tube: [["od", "Outside diameter", "mm", 6], ["wall", "Wall thickness", "mm", 0.5], ["len", "Length", "cm", 10]], bar: [["w", "Width", "mm", 6], ["t", "Thickness", "mm", 2], ["len", "Length", "cm", 10]], bead: [["d", "Bead diameter", "mm", 6], ["count", "How many", "", 20]] };
export function MetalWeight({ p }) {
  const metal = metalOf(p.metal), fields = SHAPE_FIELDS[p.shape];
  const [v, setV] = useState(() => Object.fromEntries(fields.map((f) => [f[0], String(f[3])])));
  const [rate, setRate] = useState("7400");
  const num = (k) => Number(v[k]) || 0;
  let mm3 = 0;
  if (p.shape === "wire") mm3 = Math.PI * (num("d") / 2) ** 2 * num("len") * 10;
  else if (p.shape === "sheet") mm3 = num("w") * num("h") * num("t");
  else if (p.shape === "tube") mm3 = Math.PI * ((num("od") / 2) ** 2 - (num("od") / 2 - num("wall")) ** 2) * num("len") * 10;
  else if (p.shape === "bar") mm3 = num("w") * num("t") * num("len") * 10;
  else mm3 = ((4 / 3) * Math.PI * (num("d") / 2) ** 3) * num("count");
  const grams = (mm3 * metal.density) / 1000;
  const fine = metal.fine || 1;
  return (
    <div className="grid gap-5">
      <div className="grid gap-3 sm:grid-cols-2">
        {fields.map(([k, l, u]) => <Num key={k} label={u ? `${l} (${u})` : l} value={v[k]} onChange={(x) => setV((old) => ({ ...old, [k]: x }))} />)}
        <Num label="Rate per gram of pure metal" value={rate} onChange={setRate} />
      </div>
      <Panel title="Weight" out>
        <Facts rows={[["Volume", `${trim(mm3, 1)} mm³`], ["Weight", `${g(grams, 3)} g`], ["In carats", `${g(grams / 0.2, 2)} ct`], ["Pure metal in it", `${g(grams * fine, 3)} g`], ["Value", trim(grams * fine * (Number(rate) || 0), 2)], ["Density used", `${metal.density} g/cm³`]]} />
      </Panel>
      <p className="text-muted text-sm">{metal.note}. Buy a little more than the calculation: ends, filings and setting-up always take some.</p>
    </div>
  );
}

export function Casting({ p }) {
  const metal = metalOf(p.metal);
  const [wax, setWax] = useState("1.2");
  const [sprue, setSprue] = useState("25");
  const [count, setCount] = useState("1");
  const ratio = metal.density / 0.95;
  const piece = (Number(wax) || 0) * ratio;
  const all = piece * (Number(count) || 1);
  return (
    <div className="grid gap-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <Num label="Wax model weight (g)" value={wax} onChange={setWax} />
        <Num label="Sprue and button (%)" value={sprue} onChange={setSprue} />
        <Num label="How many pieces" value={count} onChange={setCount} />
      </div>
      <Panel title={`${metal.name} needed`} out>
        <Facts rows={[["Wax to metal ratio", `${trim(ratio, 2)} : 1`], ["One casting", `${g(piece, 3)} g`], ["All the pieces", `${g(all, 2)} g`], ["With sprue and button", `${g(all * (1 + (Number(sprue) || 0) / 100), 2)} g`], ["Metal to have ready", `${g(all * (1 + (Number(sprue) || 0) / 100) * 1.1, 2)} g`]]} />
      </Panel>
      <p className="text-muted text-sm">Weigh the wax with its sprues on. The button left in the flask can be melted again, so the metal is not lost, only tied up until the next pour.</p>
    </div>
  );
}

export function Alloy({ p }) {
  const a = ALLOYS.find((x) => x.name === p.name);
  const [total, setTotal] = useState("100");
  const t = Number(total) || 0;
  return (
    <div className="grid gap-5">
      <div className="max-w-xs"><Num label="Batch to make (g)" value={total} onChange={setTotal} /></div>
      <Panel title={`To make ${total || 0} g of ${a.name}`} out>
        <Facts rows={[["Fine gold (999)", `${g((t * a.gold) / 100, 3)} g`], ...(a.silver ? [["Fine silver", `${g((t * a.silver) / 100, 3)} g`]] : []), ...(a.copper ? [["Copper", `${g((t * a.copper) / 100, 3)} g`]] : []), ...(a.zinc ? [["Zinc", `${g((t * a.zinc) / 100, 3)} g`]] : []), ["Gold in the mix", `${a.gold}%`]]} />
      </Panel>
      {a.name.includes("white") && <p className="text-muted text-sm">White gold is made with palladium or nickel, which are not listed here by weight: buy it as a ready-made master alloy, and add it at the share the supplier states.</p>}
      <p className="text-muted text-sm">Melt the gold first, then add the alloy metals; zinc burns off quickly, so it goes in last and the melt is poured straight away.</p>
    </div>
  );
}

export function Plating({ p }) {
  const m = PLATING_METALS.find((x) => x.name === p.metal);
  const [area, setArea] = useState("10");
  const [thickness, setThickness] = useState("1");
  const [current, setCurrent] = useState("0.5");
  const r = plating({ area: Number(area) || 0, thickness: Number(thickness) || 0, density: m.density, current: Number(current) || 0.001, grams: m.grams, valence: m.valence });
  return (
    <div className="grid gap-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <Num label="Area to plate (cm²)" value={area} onChange={setArea} />
        <Num label="Thickness wanted (µm)" value={thickness} onChange={setThickness} />
        <Num label="Current (A)" value={current} onChange={setCurrent} />
      </div>
      <Panel title="In the bath" out>
        <Facts rows={[["Metal laid down", `${trim(r.mass, 2)} mg`], ["Time in the bath", `${trim(r.minutes, 1)} minutes`], ["Current density", `${trim((Number(current) || 0) / Math.max(0.01, Number(area) || 1) * 10, 2)} A/dm²`], ["Usual thickness", m.note]]} />
      </Panel>
      <p className="text-muted text-sm">Worked out from Faraday&apos;s law at 95% efficiency. Real baths vary with temperature, agitation and how clean the piece is, so plate a test piece first and weigh it.</p>
    </div>
  );
}

export function Setting({ p }) {
  const s = SETTINGS.find((x) => x.name === p.name);
  const [len, setLen] = useState("6");
  const [wid, setWid] = useState("4");
  const l = Number(len) || 0, w = Number(wid) || 0;
  return (
    <div className="grid gap-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <Num label="Stone length (mm)" value={len} onChange={setLen} />
        <Num label="Stone width (mm)" value={wid} onChange={setWid} />
      </div>
      <Panel title={`${s.name} setting`} out>
        <Facts rows={[["How it works", s.how], ["Seat size", `${g(l + s.extra, 2)} × ${g(w + s.extra, 2)} mm`], ["Bezel strip length", `${g((l + s.extra + w + s.extra) * 2 * 0.85, 1)} mm`], ["Metal wall or claw", s.name.startsWith("Prong") ? "0.7 to 1 mm claws" : s.name === "Bezel" ? "0.3 to 0.5 mm wall" : "as the design needs"], ["Hole under the stone", "about two thirds of the stone width, to let light in"]]} />
      </Panel>
      <p className="text-muted text-sm">{s.note}.</p>
    </div>
  );
}

export function Gauge({ p }) {
  const mm = 7.348 * 0.890526 ** (p.gauge - 2);
  return (
    <div className="grid gap-5">
      <Panel title={`${p.gauge} gauge`} out>
        <Facts rows={[["Thickness", `${trim(mm, 3)} mm`], ["In inches", `${trim(mm / 25.4, 4)} in`], ["In thousandths", `${trim((mm / 25.4) * 1000, 1)} thou`], ["Cross-section as wire", `${trim(Math.PI * (mm / 2) ** 2, 3)} mm²`], ["Silver wire, 10 cm", `${trim(Math.PI * (mm / 2) ** 2 * 100 * 10.36 / 1000, 3)} g`], ["Usually used for", p.gauge <= 10 ? "heavy bangles and cuff blanks" : p.gauge <= 16 ? "ring shanks and bangles" : p.gauge <= 20 ? "jump rings, ear wires and light shanks" : p.gauge <= 24 ? "wire wrapping and bezel wire" : "fine binding and filigree"]]} />
      </Panel>
      <p className="text-muted text-sm">Jewellers use the Brown and Sharpe scale, where each step is 0.890526 times the one before it. The higher the number, the thinner the metal.</p>
    </div>
  );
}

export function Chain({ p }) {
  const c = CHAIN_STYLES.find((x) => x.style === p.style);
  const metal = p.metal ? metalOf(p.metal) : null;
  const [width, setWidth] = useState("2");
  const [length, setLength] = useState("45");
  const [rate, setRate] = useState(metal && /gold/i.test(metal.name) ? "7400" : "95");
  const grams = chainWeight(c.perCm, Number(width) || 0, Number(length) || 0, metal ? metal.density : 10.36);
  const fine = metal?.fine || 1;
  return (
    <div className="grid gap-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <Num label="Chain width (mm)" value={width} onChange={setWidth} />
        <Num label="Length (cm)" value={length} onChange={setLength} />
        <Num label="Rate per gram of pure metal" value={rate} onChange={setRate} />
      </div>
      <Panel title="Weight" out>
        <Facts rows={[["Style", c.style], ["Weight", `${g(grams, 2)} g`], ["Weight for each cm", `${g(grams / Math.max(1, Number(length) || 1), 3)} g`], ...(metal ? [["Metal", metal.name], ["Pure metal in it", `${g(grams * fine, 2)} g`], ["Value", trim(grams * fine * (Number(rate) || 0), 2)]] : [])]} />
      </Panel>
      <Facts rows={[["What the style is like", c.note], ["Clasp to use", (Number(width) || 0) >= 3 ? "a lobster of 10 mm or more" : "a lobster of 7 to 9 mm"]]} />
      <p className="text-muted text-sm">An estimate from the usual weight of this style. A hollow chain weighs a third to a half of a solid one of the same size, so always weigh before you buy.</p>
    </div>
  );
}

export function ChainLength({ p }) {
  const l = CHAIN_LENGTHS.find((x) => x.name === p.name);
  return (
    <div className="grid gap-5">
      <Panel title={`${l.name}: ${l.inch} inches`} out>
        <Facts rows={[["In centimetres", `${trim(l.inch * 2.54, 1)} cm`], ["In millimetres", `${trim(l.inch * 25.4, 0)} mm`], ["Where it sits", l.note]]} />
      </Panel>
      <Panel title="Every length">
        <Facts rows={CHAIN_LENGTHS.map((x) => [`${x.name} (${x.inch} in)`, `${trim(x.inch * 2.54, 1)} cm — ${x.note.toLowerCase()}`])} />
      </Panel>
      <p className="text-muted text-sm">Measure a chain you already own and like, laid flat from end to end including the clasp. That is the most reliable way to pick a length.</p>
    </div>
  );
}

/* ---------- rings and bangles ---------- */
const label = (id) => RING_COUNTRIES.find((c) => c.id === id)?.label || id;
function RingTable({ mm }) {
  const s = ringSizes(mm);
  return <Facts rows={[["Inside circumference", `${trim(mm, 2)} mm`], ["Inside diameter", `${trim(mm / Math.PI, 2)} mm`], ["US and Canada", s.us], ["UK, Ireland and Australia", s.uk], ["Europe (ISO)", s.eu], ["India", s.in], ["Japan and China", s.jp], ["Switzerland", s.ch]]} />;
}

export function RingConvert({ p }) {
  const [size, setSize] = useState("7");
  // Both scales are read off the inside circumference, so the US scale is used as the go-between.
  const fromUs = p.from === "us" ? Number(size) || 0 : null;
  let mm = fromUs !== null ? usToMm(fromUs) : null;
  if (mm === null) {
    const match = RING_LIST.find((r) => String(ringSizes(r.mm)[p.from]).toLowerCase() === String(size).trim().toLowerCase());
    mm = match ? match.mm : null;
  }
  const options = RING_LIST.map((r) => ringSizes(r.mm)[p.from]).filter((x, i, all) => all.indexOf(x) === i);
  return (
    <div className="grid gap-5">
      <div className="max-w-xs">
        <Field label={`${label(p.from)} size`}>
          <select className="input" value={size} onChange={(e) => setSize(e.target.value)}>{options.map((o) => <option key={o}>{o}</option>)}</select>
        </Field>
      </div>
      {mm === null ? <p className="text-muted text-sm">Choose a size from the list.</p> : (
        <>
          <Panel title={`${label(p.from)} ${size} is ${label(p.to)} ${ringSizes(mm)[p.to]}`} out><RingTable mm={mm} /></Panel>
          <p className="text-muted text-sm">Sizes are matched by the inside circumference of the ring, which is the one measurement every country agrees on.</p>
        </>
      )}
    </div>
  );
}

export function RingSize({ p }) {
  const mm = p.us !== undefined ? usToMm(p.us) : (RING_LIST.find((r) => String(ringSizes(r.mm)[p.from]) === String(p.size))?.mm ?? 54);
  const from = p.us !== undefined ? "us" : p.from;
  return (
    <div className="grid gap-5">
      <Panel title={`${label(from)} ${p.us ?? p.size} in ${label(p.to)}: ${ringSizes(mm)[p.to]}`} out><RingTable mm={mm} /></Panel>
      <p className="text-muted text-sm">Measure the inside of a ring that fits, or wrap a strip of paper round the finger in the evening, when fingers are largest.</p>
    </div>
  );
}

export function RingMm({ p }) {
  return (
    <div className="grid gap-5">
      <Panel title={`A ${p.mm} mm ring`} out><RingTable mm={p.mm} /></Panel>
      <p className="text-muted text-sm">This is the measurement round the inside of the band. Divide by 3.1416 for the inside diameter, which is what a ring stick or a caliper reads.</p>
    </div>
  );
}

export function Bangle({ p }) {
  const b = BANGLES.find((x) => x.size === p.size);
  return (
    <div className="grid gap-5">
      <Panel title={`Bangle size ${b.size}`} out>
        <Facts rows={[["Inside diameter", `${trim(b.inch, 3)} inches`], ["In centimetres", `${trim(b.mm / 10, 2)} cm`], ["In millimetres", `${trim(b.mm, 1)} mm`], ["Inside circumference", `${trim(b.circumference, 1)} mm`], ["Suits a hand measuring", `${trim(b.circumference, 0)} mm round the widest part`]]} />
      </Panel>
      <Panel title="Every size">
        <Facts rows={BANGLES.map((x) => [`Size ${x.size}`, `${trim(x.inch, 3)} in — ${trim(x.mm / 10, 2)} cm`])} />
      </Panel>
      <p className="text-muted text-sm">Indian bangle sizes are the inside diameter in inches and eighths: 2-6 is two and six-eighths, or 2.375 inches. Fold the thumb into the palm and measure round the widest part of the hand.</p>
    </div>
  );
}
