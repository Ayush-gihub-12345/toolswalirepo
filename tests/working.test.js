import { describe, expect, it } from "vitest";
import { FILES } from "@/components_qubittools/shared/calc/files.js";
import { readInput, startValues } from "@/components_qubittools/shared/calc/engine.js";
import { olderWorking, parse, shownIn, working } from "@/components_qubittools/shared/calc/working.js";
import { OLDER, SCREEN } from "@/components_qubittools/shared/calc/older-steps.js";
import { runFormula, sampleInputs, typedInputs } from "@/components_qubittools/shared/more_tools/formula.js";
import { FORMULA_GROUP, loadFormula } from "@/components_qubittools/shared/more_tools/registry.js";
import { allTools } from "@/lib/qubit-tools-all.js";
const ALL_TOOLS_ = allTools();

const stepsOf = (def, over = {}) => {
  const typed = { ...startValues(def), ...over }, args = Object.fromEntries(def.in.map((i) => [i.k, readInput(i, typed[i.k], def.units?.[i.k])])); let seen;
  def.calc(args, (all) => { seen = all; });
  return working(def, args, seen, def.out.find((o) => o.k !== "table").k);
};

describe("step-by-step working", () => {
  it("puts the numbers in and works them out a round at a time", async () => {
    const all = (await FILES["eng-electrical"]()).default, w = stepsOf(all["motor-efficiency-calculator"]), s = w.steps.at(-1);
    expect(s.words).toBe("torque at the shaft × speed ÷ 9,549.3 ÷ electrical input × 100");
    expect(s.lines[0]).toBe("48 × 1,450 ÷ 9,549.3 ÷ 8.2 × 100");
    expect(w.used).toEqual(["T", "n", "P"]);
  });
  it("keeps brackets where they matter", () => {
    const one = (x, vars) => olderWorking([{ k: "r", l: "R", x }], Object.keys(vars).map((k) => ({ k, l: k })), vars).steps[0];
    expect(one("a-(b-c)", { a: 9, b: 5, c: 2 }).lines).toEqual(["9 − (5 − 2)", "9 − 3", "6"]);
    expect(one("a/(b*c)", { a: 12, b: 2, c: 3 }).lines).toEqual(["12 ÷ (2 × 3)", "12 ÷ 6", "2"]);
    expect(one("a-b", { a: 1, b: -2 }).lines[0]).toBe("1 − (−2)");
    expect(one("(a+b)^2", { a: 1, b: 2 }).lines).toEqual(["(1 + 2)^{2}", "3^{2}", "9"]);
    expect(one("a^2^b", { a: 2, b: 3 }).value).toBe(256);
  });
  it("says why a choice was made", () => {
    const w = olderWorking([{ k: "r", l: "R", x: "a>=10 ? a*2 : a*3" }], [{ k: "a", l: "Age" }], { a: 4 });
    expect(w.steps[0].why).toEqual(["age < 10 (4 < 10)"]);
    expect(w.steps[0].value).toBe(12);
  });
  it("gives nothing for what it cannot read", () => { for (const x of ["a.reduce((x,y)=>x+y)", "{let s=0;return s;}", "a b", "(1"]) expect(() => parse(x)).toThrow(); });
  it("tells whether a number is in the results", () => { expect(shownIn(4339.116, "EMI 4,339.12")).toBe(true); expect(shownIn(4340.2, "EMI 4,339.12")).toBe(false); });
});

it("covers nearly every calculator, and each ends on the calculator's own answer", async () => {
  let n = 0, shown = 0;
  for (const f of Object.keys(FILES)) for (const [id, def] of Object.entries((await FILES[f]()).default)) {
    if (startValues(def) && def.in.some((i) => !i.opt && startValues(def)[i.k] === "")) continue;
    const w = stepsOf(def); n++;
    if (!w) continue; shown++;
    const text = JSON.stringify(w.steps.map((s) => [s.words, s.why, s.lines]));
    expect(text, id).not.toMatch(/NaN|undefined|\[object|=>|\u0001/);
  }
  expect(shown / n).toBeGreaterThan(0.92);
}, 60000);

it("the older calculators' steps end on the results they show", async () => {
  const ids = new Set(ALL_TOOLS_.map((t) => t.id));
  for (const id of [...Object.keys(OLDER), ...Object.keys(SCREEN)]) expect(ids.has(id), id).toBe(true);
  for (const s of Object.values(SCREEN)) for (const x of s.steps) expect(() => parse(x.x), x.x).not.toThrow();
  for (const [id, list] of Object.entries(OLDER)) {
    if (!FORMULA_GROUP[id]) continue;
    const def = await loadFormula(id), v = sampleInputs(def.inputs);
    expect(olderWorking(list, def.inputs.map((i) => ({ k: i.id, l: i.label })), typedInputs(def.inputs, v), JSON.stringify(runFormula(def, v))), id).toBeTruthy();
  }
}, 30000);
