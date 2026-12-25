import { describe, expect, it } from "vitest";
import { allTools } from "@/lib/qubit-tools-all.js";
const ALL_TOOLS_ = allTools();
import { isCalculator } from "@/lib/qubit/loader-scene.js";
import { verbOf } from "@/lib/qubit/verb.js";
import { toolSeo } from "@/lib/qubit-seo";

const v = (name, cat = "math") => verbOf({ name, cat });
describe("a calculator's button", () => {
  it("says what it does", () => {
    expect(v("EMI and loan calculator", "finance")).toBe("Calculate");
    expect(v("Length converter", "conversion")).toBe("Convert");
    expect(v("Petrol vs diesel calculator", "vehicles")).toBe("Compare");
    expect(v("Palindrome checker")).toBe("Check");
    expect(v("Fibonacci sequence generator")).toBe("Generate");
    expect(v("Homework time estimator", "education")).toBe("Estimate");
    expect(v("Apgar score", "medical-scores")).toBe("Evaluate");
    expect(v("Test score percentage calculator", "education")).toBe("Calculate");
  });
  it("is told in the steps on the page, which no longer say the answer updates while typing", () => {
    let told = 0;
    for (const t of ALL_TOOLS_.filter(isCalculator)) {
      const text = toolSeo(t).steps.join(" ");
      expect(text, t.id).not.toMatch(/(updates|changes) as you type/);
      if (text.includes(`Press ${verbOf(t)}, or Enter in the last box`)) told++;
    }
    expect(told).toBeGreaterThan(7600);
  });
});
