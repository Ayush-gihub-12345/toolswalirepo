"use client";

import { useState } from "react";
import { COOK_TIMES, INGREDIENTS, MEASURES, SUBSTITUTES, TIN_SIZES } from "@/lib/qubit-kits/kitchen.js";
import { trim } from "@/lib/qubit-kits/make.js";
import { Field, Panel, Segmented } from "../../kit.jsx";
import { Facts, Num } from "./facts.jsx";

const ingOf = (name) => INGREDIENTS.find((i) => i.name === name) || INGREDIENTS[0];
const CUP_ML = 236.588;
// How many grams one of each measure holds, for an ingredient whose cup weighs `perCup`.
const gramsPer = (unit, perCup) => ({
  cup: perCup,
  tablespoon: perCup / 16,
  teaspoon: perCup / 48,
  ml: perCup / CUP_ML,
  gram: 1,
  ounce: 28.3495,
  pound: 453.592,
}[unit]);
const UNIT_LABEL = { cup: "cups", tablespoon: "tablespoons", teaspoon: "teaspoons", ml: "millilitres", gram: "grams", ounce: "ounces", pound: "pounds" };

export function Ingredient({ p }) {
  const ing = ingOf(p.name);
  const from = p.from || "cup", to = p.to || "gram";
  const [amount, setAmount] = useState("1");
  const value = Number(amount) || 0;
  const grams = value * gramsPer(from, ing.grams);
  const result = grams / gramsPer(to, ing.grams);
  const steps = [0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4];
  return (
    <div className="grid gap-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <Num label={`${UNIT_LABEL[from][0].toUpperCase()}${UNIT_LABEL[from].slice(1)} of ${ing.name.toLowerCase()}`} value={amount} onChange={setAmount} />
        <Field label={UNIT_LABEL[to]}><input className="input font-semibold" readOnly value={trim(result, 3)} /></Field>
      </div>
      <Panel title={`${ing.name}: the measures`} out>
        <Facts rows={[
          ["1 cup", `${trim(ing.grams, 1)} g`],
          ["1 tablespoon", `${trim(ing.grams / 16, 2)} g`],
          ["1 teaspoon", `${trim(ing.grams / 48, 2)} g`],
          ["100 g", `${trim(100 / ing.grams, 3)} cups`],
          ["1 kg", `${trim(1000 / ing.grams, 2)} cups`],
          ["Density", `${trim(ing.grams / CUP_ML, 3)} g/ml`],
        ]} />
      </Panel>
      <Panel title="Common amounts">
        <table className="w-full text-sm tabular-nums">
          <thead><tr><th className="py-1 text-left font-semibold">Cups</th><th className="py-1 text-right font-semibold">Grams</th><th className="py-1 text-right font-semibold">Ounces</th></tr></thead>
          <tbody>{steps.map((s) => <tr key={s} className="border-t border-[var(--line)]"><td className="py-1">{s}</td><td className="py-1 text-right">{trim(s * ing.grams, 0)}</td><td className="py-1 text-right">{trim((s * ing.grams) / 28.3495, 2)}</td></tr>)}</tbody>
        </table>
      </Panel>
      {ing.note && <p className="text-sm">{ing.note}.</p>}
      <p className="text-muted text-xs">A cup here is the US cup of 236.6 ml. Weighing is always more reliable than measuring by volume, because how you fill the cup changes the weight by up to a fifth.</p>
    </div>
  );
}

export function Measure({ p }) {
  const m = MEASURES.find((x) => x.name === p.name) || MEASURES[0];
  return (
    <div className="grid gap-5">
      <Panel title={m.name} out>
        <Facts rows={[["Holds", `${trim(m.ml, 2)} ml`], ["In US cups", trim(m.ml / 236.588, 3)], ["In US tablespoons", trim(m.ml / 14.787, 2)], ["In US teaspoons", trim(m.ml / 4.929, 1)], ["In fluid ounces (US)", trim(m.ml / 29.574, 2)], ["Water in it weighs", `${trim(m.ml, 1)} g`]]} />
        {m.note && <p className="text-muted mt-3 text-sm">{m.note}.</p>}
      </Panel>
      <Panel title="Every kitchen measure"><Facts rows={MEASURES.map((x) => [x.name, `${trim(x.ml, 2)} ml${x.name === m.name ? " — this one" : ""}`])} /></Panel>
      <p className="text-muted text-xs">Recipes rarely say which cup they mean. A US cup is 237 ml, a metric cup 250 ml and an old imperial cup 284 ml, which is why the same recipe can come out differently.</p>
    </div>
  );
}

export function CookTime({ p }) {
  const c = COOK_TIMES.find((x) => x.food === p.food) || COOK_TIMES[0];
  const [how, setHow] = useState(p.how || "air");
  const [grams, setGrams] = useState("200");
  const ready = { air: c.airMin, oven: c.ovenMin, pressure: c.pressureMin }[how];
  const temp = { air: c.airTemp, oven: c.ovenTemp, pressure: "" }[how];
  const options = [c.airMin && { value: "air", label: "Air fryer" }, c.ovenMin && { value: "oven", label: "Oven" }, c.pressureMin && { value: "pressure", label: "Pressure cooker" }].filter(Boolean);
  const scale = Math.max(0.5, Math.min(2.5, (Number(grams) || 200) / 200));
  return (
    <div className="grid gap-5">
      {options.length > 1 && <Segmented label="How you are cooking it" value={how} onChange={setHow} options={options} />}
      <Panel title={`${c.food}: ${how === "air" ? "air fryer" : how === "oven" ? "oven" : "pressure cooker"}`} out>
        <Facts rows={[
          ...(temp ? [["Temperature", `${temp}°C, ${Math.round((Number(temp) * 9) / 5 + 32)}°F, gas mark ${Math.max(1, Math.round((Number(temp) - 121) / 14))}`]] : []),
          ["Time", ready ? `${ready} minutes` : "not suited to this method"],
          ...(how === "pressure" ? [["Pressure", "high, with a natural release of 5 minutes for meat"]] : [["Turn or shake", "halfway through"]]),
          ["For a larger amount", `about ${Math.round((Number(ready) || 0) * scale)} minutes for ${grams || 0} g`],
          ["Check it is done", /chicken|turkey/i.test(c.food) ? "74°C in the thickest part" : /beef|lamb|steak/i.test(c.food) ? "55°C for medium rare, 63°C for medium" : /pork/i.test(c.food) ? "63°C, with a short rest" : /fish|salmon/i.test(c.food) ? "it flakes with a fork" : "it is tender right through"],
        ]} />
      </Panel>
      <div className="max-w-xs"><Num label="How much you are cooking (g)" value={grams} onChange={setGrams} /></div>
      <Panel title="The other ways">
        <Facts rows={[
          ["Air fryer", c.airMin ? `${c.airTemp}°C for ${c.airMin} minutes` : "not suited"],
          ["Oven", c.ovenMin ? `${c.ovenTemp}°C for ${c.ovenMin} minutes` : "not suited"],
          ["Pressure cooker", c.pressureMin ? `${c.pressureMin} minutes at high pressure` : "not suited"],
        ]} />
      </Panel>
      {c.note && <p className="text-sm">{c.note}</p>}
      <p className="text-muted text-xs">Times are a starting point: fryers and ovens differ by a lot, and food straight from the fridge takes longer. For anything with meat in it, trust a thermometer rather than the clock.</p>
    </div>
  );
}

export function Swap({ p }) {
  const s = SUBSTITUTES.find((x) => x.name === p.name) || SUBSTITUTES[0];
  return (
    <div className="grid gap-5">
      <Panel title={`Instead of ${s.name.toLowerCase()}`} out>
        <Facts rows={[["For", s.amount], ["Use", s.instead]]} />
      </Panel>
      <Panel title="Other things people run out of"><Facts rows={SUBSTITUTES.filter((x) => x.name !== s.name).slice(0, 14).map((x) => [x.name, x.instead])} /></Panel>
      <p className="text-muted text-xs">A substitute changes the result a little, usually in texture rather than taste. In baking, anything that raises or sets the mixture matters most, so measure those carefully.</p>
    </div>
  );
}

export function Tin({ p }) {
  const t = TIN_SIZES.find((x) => x.name === p.name) || TIN_SIZES[0];
  const area = t.shape === "round" ? Math.PI * (t.cm / 2) ** 2 : t.shape === "square" ? t.cm ** 2 : t.shape === "loaf" ? t.cm * 11 : Math.PI * (t.cm / 2) ** 2;
  const [other, setOther] = useState(String(t.cm));
  const otherArea = t.shape === "square" ? (Number(other) || 1) ** 2 : Math.PI * ((Number(other) || 1) / 2) ** 2;
  return (
    <div className="grid gap-5">
      <Panel title={t.name} out>
        <Facts rows={[
          ["Size", `${t.cm} cm, ${trim(t.cm / 2.54, 1)} inches`],
          ["Base area", `${trim(area, 0)} cm²`],
          ["Batter it holds", `${trim(area * 0.4, 0)} ml, about ${trim((area * 0.4) / 240, 1)} cups`],
          ...(t.note ? [["Serves", t.note.replace("Serves ", "")]] : []),
          ["Baking time", "a deeper tin needs longer and a cooler oven: drop 10°C and add a quarter to the time"],
        ]} />
      </Panel>
      <Panel title="Using a different tin">
        <div className="max-w-xs"><Num label="The tin you have (cm)" value={other} onChange={setOther} /></div>
        <div className="mt-3"><Facts rows={[["Area of your tin", `${trim(otherArea, 0)} cm²`], ["Scale the recipe by", `${trim(otherArea / area, 2)} times`], ["So for every 100 g", `use ${trim((otherArea / area) * 100, 0)} g`], ["Depth of batter", otherArea > area ? "shallower, so it bakes faster" : "deeper, so it needs longer and a cooler oven"]]} /></div>
      </Panel>
      <Panel title="Every tin"><Facts rows={TIN_SIZES.map((x) => [x.name, x.note || `${x.cm} cm`])} /></Panel>
    </div>
  );
}
