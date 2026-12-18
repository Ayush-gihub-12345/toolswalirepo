"use client";

import { useMemo, useState } from "react";
import { CopyButton, Field, Panel, Segmented } from "../kit.jsx";
import { DOG_SIZES, FEED_STAGES, LB_PER_KG, dogClockAge, feeding, humanAge, lifeStage } from "@/lib/qubit/pets.js";

// Pet age and feeding guides. They are general guides, not vet advice.

const num = (s) => { const t = String(s ?? "").replace(/,/g, "").trim(); return t === "" ? NaN : Number(t); };
const NOTE = "A general guide, not vet advice. Ask your vet about your own pet.";

export function PetAge() {
  const [type, setType] = useState("dog");
  const [size, setSize] = useState("medium");
  const [years, setYears] = useState("5");
  const [months, setMonths] = useState("0");
  const age = (num(years) || 0) + (num(months) || 0) / 12;
  const valid = age > 0 && age <= 40 && num(years) >= 0 && num(months) >= 0;
  const human = valid ? humanAge(type, age, size) : null;
  const clock = valid && type === "dog" ? dogClockAge(age) : null;
  const rows = [1, 2, 3, 5, 7, 10, 12, 15].map((y) => [y, humanAge(type, y, size)]);
  const summary = human ? `${type === "dog" ? "Dog" : "Cat"} age ${Math.floor(age)}y ${Math.round((age % 1) * 12)}m = about ${Math.round(human)} human years` : "";
  return (
    <div className="grid gap-5">
      <Panel title="Your pet">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Pet"><Segmented label="Pet" value={type} onChange={setType} options={[{ value: "dog", label: "Dog" }, { value: "cat", label: "Cat" }]} /></Field>
          {type === "dog" && <Field label="Size of dog"><select className="input w-full" value={size} onChange={(e) => setSize(e.target.value)}>{DOG_SIZES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</select></Field>}
          <Field label="Age"><span className="flex items-center gap-2"><input className="input w-24 tabular-nums" inputMode="numeric" value={years} onChange={(e) => setYears(e.target.value.replace(/\D/g, "").slice(0, 2))} aria-label="Years" /> years <input className="input w-24 tabular-nums" inputMode="numeric" value={months} onChange={(e) => setMonths(e.target.value.replace(/\D/g, "").slice(0, 2))} aria-label="Months" /> months</span></Field>
        </div>
      </Panel>
      {!human ? <p className="text-muted card p-5 text-sm">Enter an age above 0 (up to 40 years).</p> : (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="card p-4"><p className="text-muted text-xs font-semibold uppercase tracking-wide">In human years</p><p className="mt-1 text-4xl font-extrabold tabular-nums" style={{ color: "var(--tool)" }}>{Math.round(human)}</p></div>
            <div className="card p-4"><p className="text-muted text-xs font-semibold uppercase tracking-wide">Life stage</p><p className="mt-1 text-2xl font-extrabold" style={{ color: "var(--tool)" }}>{lifeStage(type, age, size)}</p></div>
            {clock != null && <div className="card p-4"><p className="text-muted text-xs font-semibold uppercase tracking-wide">Newer dog formula</p><p className="mt-1 text-4xl font-extrabold tabular-nums" style={{ color: "var(--tool)" }}>{Math.round(clock)}</p><p className="text-muted text-xs">16 × ln(age) + 31</p></div>}
          </div>
          <Panel title={`${type === "dog" ? "Dog" : "Cat"} years in human years`}>
            <div className="overflow-x-auto">
              <table className="w-full text-sm tabular-nums">
                <thead><tr className="text-muted text-left text-xs uppercase"><th className="py-1 pe-3">Pet age</th><th className="text-right">Human years</th></tr></thead>
                <tbody>{rows.map(([y, h]) => <tr key={y} className="border-t border-[var(--border)]"><td className="py-1 pe-3">{y} {y === 1 ? "year" : "years"}</td><td className="text-right">{Math.round(h)}</td></tr>)}</tbody>
              </table>
            </div>
            <p className="text-muted mt-3 text-xs">The first year counts as about 15 human years and the second adds 9. After that each year adds {type === "cat" ? 4 : DOG_SIZES.find((s) => s.id === size).perYear}. Bigger dogs age faster. {NOTE}</p>
          </Panel>
          <div><CopyButton text={summary} label="Copy" /></div>
        </>
      )}
    </div>
  );
}

const FOODS = { dog: [["Dry kibble", 350], ["Wet food", 90], ["Raw or fresh", 150]], cat: [["Dry kibble", 400], ["Wet food", 90], ["Raw or fresh", 150]] };

export function PetFeeding() {
  const [type, setType] = useState("dog");
  const [unit, setUnit] = useState("kg");
  const [weight, setWeight] = useState("20");
  const [stage, setStage] = useState("neutered");
  const [kcal, setKcal] = useState("350");
  const [meals, setMeals] = useState("2");
  const pickType = (t) => { setType(t); setStage("neutered"); setKcal(String(FOODS[t][0][1])); };
  const kg = num(weight) / (unit === "lb" ? LB_PER_KG : 1);
  const r = useMemo(() => feeding({ type, weightKg: kg, stage, kcalPer100g: num(kcal), meals: Number(meals) }), [type, kg, stage, kcal, meals]);
  const summary = r ? `${Math.round(r.kcal)} kcal a day${r.gramsPerDay ? `, about ${Math.round(r.gramsPerDay)} g of food (${Math.round(r.gramsPerMeal)} g per meal)` : ""}` : "";
  return (
    <div className="grid gap-5">
      <Panel title="Your pet">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Pet"><Segmented label="Pet" value={type} onChange={pickType} options={[{ value: "dog", label: "Dog" }, { value: "cat", label: "Cat" }]} /></Field>
          <Field label="Weight"><span className="flex flex-wrap items-center gap-2"><input className="input w-28 tabular-nums" inputMode="decimal" value={weight} onChange={(e) => setWeight(e.target.value.replace(/[^0-9.]/g, ""))} aria-label="Weight" /><Segmented label="Weight unit" value={unit} onChange={setUnit} options={[{ value: "kg", label: "kg" }, { value: "lb", label: "lb" }]} /></span></Field>
          <Field label="Life stage"><select className="input w-full" value={stage} onChange={(e) => setStage(e.target.value)}>{FEED_STAGES[type].map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</select></Field>
          <Field label="Meals a day"><Segmented label="Meals a day" value={meals} onChange={setMeals} options={["1", "2", "3", "4"].map((v) => ({ value: v, label: v }))} /></Field>
        </div>
      </Panel>
      <Panel title="Your food">
        <div className="flex flex-wrap items-end gap-3">
          <Field label="Energy in the food (kcal per 100 g)" hint="Find it on the pack, often as kcal/kg: divide by 10."><input className="input w-40 tabular-nums" inputMode="decimal" value={kcal} onChange={(e) => setKcal(e.target.value.replace(/[^0-9.]/g, ""))} /></Field>
          <div className="flex flex-wrap gap-2">{FOODS[type].map(([l, v]) => <button key={l} type="button" className="pill" onClick={() => setKcal(String(v))}>{l} ~{v}</button>)}</div>
        </div>
      </Panel>
      {!r ? <p className="text-muted card p-5 text-sm">Enter a weight from 0.2 kg to 120 kg.</p> : (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="card p-4"><p className="text-muted text-xs font-semibold uppercase tracking-wide">Calories a day</p><p className="mt-1 text-4xl font-extrabold tabular-nums" style={{ color: "var(--tool)" }}>{Math.round(r.kcal)}</p><p className="text-muted text-xs">kcal</p></div>
            {r.gramsPerDay ? <div className="card p-4"><p className="text-muted text-xs font-semibold uppercase tracking-wide">Food a day</p><p className="mt-1 text-4xl font-extrabold tabular-nums" style={{ color: "var(--tool)" }}>{Math.round(r.gramsPerDay)}</p><p className="text-muted text-xs">grams</p></div> : null}
            {r.gramsPerMeal ? <div className="card p-4"><p className="text-muted text-xs font-semibold uppercase tracking-wide">Per meal</p><p className="mt-1 text-4xl font-extrabold tabular-nums" style={{ color: "var(--tool)" }}>{Math.round(r.gramsPerMeal)}</p><p className="text-muted text-xs">grams, {meals} meal{meals === "1" ? "" : "s"} a day</p></div> : null}
          </div>
          <p className="text-muted text-sm">Treats should stay under about {Math.round(r.treatKcal)} kcal a day (10%); take them off the meals. Resting need is {Math.round(r.rer)} kcal, times {r.factor} for this life stage. {NOTE} Check the weight and body shape every few weeks and adjust.</p>
          <div><CopyButton text={summary} label="Copy" /></div>
        </>
      )}
    </div>
  );
}
