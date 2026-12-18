import { describe, it, expect } from "vitest";
import {
  parsePairs, isClassification, classificationReport, regressionReport, reportToCsv, parseTable, parseWide,
  fDistributionPValue, tDistributionTwoTailedPValue, anovaReport, pairwiseComparisons, anovaToCsv,
  bayesBinary, bayesMulti, bayesToCsv, bertrandReport, simulateBertrand, bertrandToCsv,
  BERTRAND_CHORD_METHODS, bertrandChordSample, bertrandChordStats, fmtP, fmtPct,
} from "@/lib/qubit/stats.js";

describe("accuracy", () => {
  it("reads two columns, with or without a header", () => {
    expect(parsePairs("actual,predicted\na,a\nb,a").pairs).toEqual([["a", "a"], ["b", "a"]]);
    expect(parsePairs("1\t2\n3\t4").pairs).toEqual([["1", "2"], ["3", "4"]]);
    expect(() => parsePairs("")).toThrow(/Nothing to read/);
  });
  it("tells labels from numbers", () => {
    expect(isClassification(["cat", "dog"], ["cat", "cat"])).toBe(true);
    expect(isClassification(["0", "1", "1"], ["0", "1", "0"])).toBe(true);
    expect(isClassification(["1.5", "2.5"], ["1.4", "2.6"])).toBe(false);
  });
  it("builds a classification report", () => {
    const r = classificationReport([["a", "a"], ["a", "b"], ["b", "b"], ["b", "b"]]);
    expect(r.accuracy).toBe(0.75);
    expect(r.matrix).toEqual([[1, 1], [0, 2]]);
    expect(r.perClass[0]).toMatchObject({ label: "a", precision: 1, recall: 0.5 });
    expect(r.perClass[1].precision).toBeCloseTo(2 / 3);
    expect(reportToCsv(r, "classification")).toContain("accuracy,0.750000");
  });
  it("builds a regression report", () => {
    const r = regressionReport([["1", "1"], ["2", "2"], ["3", "4"]]);
    expect(r.mae).toBeCloseTo(1 / 3);
    expect(r.rmse).toBeCloseTo(Math.sqrt(1 / 3));
    expect(r.r2).toBeCloseTo(0.5);
    expect(() => regressionReport([["x", "1"]])).toThrow(/not a number/);
  });
  it("formats", () => { expect(fmtPct(0.5)).toBe("50.00%"); expect(fmtP(0.00001)).toBe("< 0.0001"); });
});

describe("anova", () => {
  const groups = [{ name: "A", values: [1, 2, 3] }, { name: "B", values: [2, 3, 4] }, { name: "C", values: [5, 6, 7] }];
  it("matches a worked example", () => {
    const r = anovaReport(groups);
    expect(r).toMatchObject({ k: 3, N: 9, dfBetween: 2, dfWithin: 6, ssBetween: 26, ssWithin: 6, msBetween: 13, msWithin: 1, F: 13 });
    expect(r.p).toBeCloseTo(27 / 4096, 6); // F(2, 6) has a closed form: (1 + 2F/6)^-3
    expect(r.etaSquared).toBeCloseTo(26 / 32);
    expect(r.significant).toBe(true);
  });
  it("gets p-values from both distributions", () => {
    expect(tDistributionTwoTailedPValue(2, 2)).toBeCloseTo(1 - 2 / Math.sqrt(6), 6);
    expect(fDistributionPValue(0, 2, 6)).toBe(1);
  });
  it("compares pairs with Bonferroni", () => {
    const r = anovaReport(groups);
    const ph = pairwiseComparisons(r.perGroup, r.msWithin, r.dfWithin);
    expect(ph).toHaveLength(3);
    expect(ph[0].pAdj).toBeCloseTo(Math.min(1, ph[0].p * 3));
    expect(anovaToCsv(r, ph)).toContain("ANOVA table");
  });
  it("refuses bad input", () => {
    expect(() => anovaReport([{ name: "a", values: [1, 2] }])).toThrow(/at least two groups/);
    expect(() => anovaReport([{ name: "a", values: [1] }, { name: "b", values: [2] }])).toThrow();
  });
  it("reads a wide table", () => {
    const w = parseWide("A,B\n1,2\n3,4\n5,");
    expect(w.columns.map((c) => c.values)).toEqual([[1, 3, 5], [2, 4]]);
    expect(parseTable("x;y\n1;2").width).toBe(2);
  });
});

describe("bayes", () => {
  it("handles the classic test example", () => {
    const r = bayesBinary(0.01, 0.9, 0.09);
    expect(r.posterior).toBeCloseTo(0.009 / 0.0981, 6);
    expect(r.pEvidence).toBeCloseTo(0.0981, 6);
    expect(r.counts.truePos).toBeCloseTo(90);
    expect(() => bayesBinary(1.2, 0.5, 0.5)).toThrow(/between 0 and 1/);
    expect(bayesToCsv(r, "binary")).toContain("P(A|B)");
  });
  it("splits belief among many hypotheses", () => {
    const r = bayesMulti([{ name: "x", prior: 0.5, likelihood: 0.8 }, { name: "y", prior: 0.5, likelihood: 0.2 }]);
    expect(r.hypotheses.map((h) => h.posterior)).toEqual([0.8, 0.2].map((v) => expect.closeTo(v, 6)));
    expect(r.priorsBalanced).toBe(true);
    expect(() => bayesMulti([{ name: "x", prior: 1, likelihood: 1 }])).toThrow(/at least two/);
  });
});

describe("bertrand box", () => {
  const boxes = [{ name: "GG", gold: 2, silver: 0 }, { name: "GS", gold: 1, silver: 1 }, { name: "SS", gold: 0, silver: 2 }];
  it("gives 2/3, not 1/2", () => {
    const r = bertrandReport(boxes, "gold");
    expect(r.posteriorQualify).toBeCloseTo(2 / 3);
    expect(r.totalDrawProb).toBeCloseTo(0.5);
    expect(r.equalSize).toBe(true);
    expect(r.goodDrawnCoins).toBe(2);
    expect(r.totalDrawnCoins).toBe(3);
    expect(bertrandToCsv(r, boxes)).toContain("Counting argument");
  });
  it("simulation agrees", () => {
    const s = simulateBertrand(boxes, "silver", 60000);
    expect(s.estimate).toBeGreaterThan(0.63);
    expect(s.estimate).toBeLessThan(0.7);
  });
  it("needs coins of that type", () => {
    expect(() => bertrandReport([{ gold: 0, silver: 2 }], "gold")).toThrow(/No gold/);
  });
});

describe("bertrand chords", () => {
  it("gives three different answers", () => {
    for (const m of BERTRAND_CHORD_METHODS) {
      const s = bertrandChordStats(m.id, 40000);
      expect(Math.abs(s.ratio - m.theoretical), m.id).toBeLessThan(0.02);
    }
  });
  it("makes chords inside the circle", () => {
    for (const m of BERTRAND_CHORD_METHODS) {
      const list = bertrandChordSample(m.id, 50, 2);
      expect(list).toHaveLength(50);
      for (const c of list) expect(Math.hypot(c.x1, c.y1)).toBeCloseTo(2, 6);
    }
  });
});
