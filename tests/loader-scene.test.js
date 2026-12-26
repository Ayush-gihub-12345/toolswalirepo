import { describe, expect, it } from "vitest";
import { allTools } from "@/lib/qubit-tools-all";

const ALL_TOOLS_ = allTools();
import { QUBIT_TOOLS, toolById } from "@/lib/qubit-tools";
import { isCalculator, sceneOf, wordsOf } from "@/lib/qubit/loader-scene.js";
import React from "react";

globalThis.React = React; // the test runner compiles JSX the classic way
const { SCENES } = await import("@/components_qubittools/shared/loader/scenes.jsx");

describe("the answer loader", () => {
  it("has a picture for every calculator, and uses each picture", () => {
    const used = new Set(); for (const t of ALL_TOOLS_) if (isCalculator(t)) { const s = sceneOf(t); if (!SCENES[s]) throw new Error(`${t.id}: ${s}`); used.add(s); }
    expect([...used].sort()).toEqual(Object.keys(SCENES).sort());
  }, 30000);
  it("fits the sum", () => {
    const at = (id, cat) => sceneOf({ id, cat });
    expect([at("bmi-calculator", "health"), at("loan-calculator", "finance"), at("celsius-to-fahrenheit", "conversion"), at("cm-to-inches", "conversion"), at("dog-size-calculator", "biology"), at("age-calculator", "calculators"), at("cage-ratio-x", "math")]).toEqual(["heart", "coins", "thermo", "ruler", "paw", "clock", "chart"]);
  });
  it("leaves tools for files and texts alone", () => { for (const id of ["merge-pdf", "word-counter", "csv-editor", "image-editor"]) expect(isCalculator(toolById(id)), id).toBe(false); expect(QUBIT_TOOLS.filter(isCalculator).length).toBeGreaterThan(400); });
  it("says what is being worked out", () => {
    expect(wordsOf("Salary calculator")).toBe("Working out salary"); expect(wordsOf("BMI calculator")).toBe("Working out BMI"); expect(wordsOf("Unit converter")).toBe("Converting"); expect(wordsOf("dBm to watts calculator")).toBe("Converting dBm to watts");
    expect(wordsOf("How many days until Christmas?")).toBe("Working it out");
    for (const t of ALL_TOOLS_) if (wordsOf(t.name).length > 52) throw new Error(t.name);
  }, 30000);
});
