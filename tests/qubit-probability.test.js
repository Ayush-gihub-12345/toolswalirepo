import { describe, expect, it } from "vitest";
import * as P from "../src/lib/qubit/probability.js";

const close = (a, b, d = 1e-9) => expect(Math.abs(a - b)).toBeLessThan(d);

describe("reading and showing numbers", () => {
  it("reads chances written three ways, and refuses bare numbers above 1", () => {
    expect(P.parseProb("0.25")).toBe(0.25);
    expect(P.parseProb("25%")).toBe(0.25);
    expect(P.parseProb("1/4")).toBe(0.25);
    expect(P.parseProb("25")).toBeNaN();
    expect(P.parseProb("1/0")).toBeNaN();
    expect(P.parseProb("abc")).toBeNaN();
  });
  it("reads numbers with commas", () => {
    expect(P.parseNum("1,000")).toBe(1000);
    expect(P.parseNum("2,5")).toBe(2.5);
    expect(P.parseNum("")).toBeNaN();
  });
  it("shows tidy numbers", () => {
    expect(P.fmt(0.1 + 0.2)).toBe("0.3");
    expect(P.pct(0.25)).toBe("25%");
    expect(P.oneIn(0.25)).toBe("1 in 4");
    expect(P.oneIn(1 / 13983816)).toBe("1 in 13,983,816");
    expect(P.toFraction(0.75)).toBe("3/4");
  });
});

describe("special functions", () => {
  it("normal curve", () => {
    close(P.normCdf(1.96), 0.9750021048517795, 1e-9);
    close(P.invNorm(0.975), 1.959963984540054, 1e-9);
    close(P.zForConfidence(0.95), 1.959963984540054, 1e-9);
    close(P.erf(1), 0.8427007929497149, 1e-12);
  });
  it("lgamma matches factorials", () => {
    close(Math.exp(P.lgamma(6)), 120, 1e-9);
  });
});

describe("counting", () => {
  it("combinations and permutations", () => {
    expect(P.combination(49, 6)).toBe(13983816n);
    expect(P.combination(5, 2, true)).toBe(15n);
    expect(P.permutation(10, 3)).toBe(720n);
    expect(P.permutation(10, 3, true)).toBe(1000n);
    expect(P.combination(0, 0)).toBe(1n);
  });
  it("rejects r above n and huge inputs", () => {
    expect(() => P.combination(3, 5)).toThrow(/at most n/);
    expect(() => P.permutation(3, 5)).toThrow();
    expect(() => P.combination(1e6, 2)).toThrow(/5,000/);
    expect(() => P.combination(2.5, 1)).toThrow();
  });
  it("big results stay exact", () => {
    expect(P.factorialBig(25)).toBe(15511210043330985984000000n);
    expect(P.fmtBig(P.factorialBig(60))).toBe("8.320987e81");
  });
});

describe("coins", () => {
  it("binomial chances", () => {
    const r = P.coinFlipProbabilities(10, 5, 0.5);
    close(r.exactly, 252 / 1024);
    close(r.atMost + r.moreThan, 1);
    close(r.atLeast, 638 / 1024);
    expect(r.mean).toBe(5);
  });
  it("handles a coin that always lands heads", () => {
    const r = P.coinFlipProbabilities(5, 5, 1);
    expect(r.exactly).toBe(1);
  });
  it("rejects heads above flips", () => expect(() => P.coinFlipProbabilities(5, 6)).toThrow());
  it("streak chances match counting by hand", () => {
    close(P.streakProbability(5, 2), 19 / 32);
    close(P.streakProbability(10, 3, 0.5, "either"), 1 - 178 / 1024);
    expect(P.streakProbability(3, 5)).toBe(0);
    expect(P.streakProbability(4, 1)).toBe(1);
    close(P.streakProbability(3, 3), 0.125);
    expect(P.expectedFlipsForRun(2)).toBe(6);
    expect(P.expectedFlipsForRun(3)).toBe(14);
  });
  it("flips with a chosen chance", () => {
    const r = P.seededRng(7);
    const flips = P.flipCoins(20000, 0.3, r);
    const heads = flips.filter(Boolean).length / 20000;
    expect(Math.abs(heads - 0.3)).toBeLessThan(0.02);
  });
});

describe("birthday and boy or girl", () => {
  it("23 people give about 50.7%", () => {
    close(P.birthdayProbability(23), 0.5072972343, 1e-8);
    expect(P.birthdayPeopleFor(0.5)).toBe(23);
    expect(P.birthdayPeopleFor(0.99)).toBe(57);
    expect(P.birthdayProbability(366)).toBe(1);
    expect(P.birthdayProbability(1)).toBe(0);
  });
  it("simulation is close to the formula", () => {
    const sim = P.simulateBirthday(23, 365, 20000, P.seededRng(3));
    expect(Math.abs(sim - 0.507)).toBeLessThan(0.02);
  });
  it("the three famous answers", () => {
    expect(P.boyGirl("oneBoy").fraction).toBe("1/3");
    expect(P.boyGirl("olderBoy").fraction).toBe("1/2");
    expect(P.boyGirl("oneBoyDay", 1).fraction).toBe("13/27");
  });
});

describe("Chebyshev", () => {
  it("k from a width, and from a share", () => {
    const r = P.chebyshev({ mean: 100, sd: 10, k: 2 });
    close(r.outsideMax, 0.25); close(r.insideMin, 0.75); expect(r.lower).toBe(80); expect(r.upper).toBe(120);
    close(P.chebyshev({ mean: 0, sd: 1, inside: 0.75 }).k, 2);
    close(P.chebyshev({ mean: 100, sd: 10, lower: 70, upper: 130 }).k, 3);
    close(P.chebyshev({ mean: 100, sd: 10, k: 2 }).normalInside, 0.9544997361, 1e-8);
  });
  it("rejects bad input and k at or below 1 is not informative", () => {
    expect(() => P.chebyshev({ mean: 1, sd: 0, k: 2 })).toThrow();
    expect(() => P.chebyshev({ mean: 5, sd: 1, lower: 6, upper: 9 })).toThrow(/between/);
    expect(P.chebyshev({ mean: 0, sd: 1, k: 0.5 }).useful).toBe(false);
    expect(P.chebyshev({ mean: 0, sd: 1, k: 0.5 }).outsideMax).toBe(1);
  });
});

describe("test results", () => {
  const m = P.confusionMetrics({ tp: 40, fp: 10, fn: 20, tn: 30 });
  it("scores", () => {
    close(m.accuracy, 0.7); close(m.precision, 0.8); close(m.sensitivity, 2 / 3); close(m.specificity, 0.75);
    close(m.f1, 80 / 110); close(m.prevalence, 0.6); close(m.npv, 0.6);
    close(m.mcc, (1200 - 200) / Math.sqrt(50 * 60 * 40 * 50));
  });
  it("empty boxes give n/a instead of crashing", () => {
    const z = P.confusionMetrics({ tp: 0, fp: 0, fn: 0, tn: 5 });
    expect(z.precision).toBeNaN(); expect(z.accuracy).toBe(1);
    expect(() => P.confusionMetrics({ tp: 0, fp: 0, fn: 0, tn: 0 })).toThrow();
    expect(() => P.confusionMetrics({ tp: -1, fp: 0, fn: 0, tn: 5 })).toThrow();
  });
  it("false positive paradox: a 99% test on a 1% condition", () => {
    const r = P.testOutcomes({ prevalence: 0.01, sensitivity: 0.99, specificity: 0.99, population: 10000 });
    close(r.ppv, 0.5); close(r.tp, 99); close(r.fp, 99);
  });
  it("post-test probability", () => {
    const r = P.postTestProbability({ pre: 0.1, lrPos: 9, lrNeg: 0.1 });
    close(r.postPositive, 0.5); close(r.postNegative, 0.1 / 9 / (1 + 0.1 / 9), 1e-9);
    expect(() => P.postTestProbability({ pre: 0, lrPos: 2, lrNeg: 1 })).toThrow();
  });
  it("Wilson interval for 50 of 100", () => {
    const [lo, hi] = P.wilson(50, 100);
    close(lo, 0.4038, 1e-3); close(hi, 0.5962, 1e-3);
  });
  it("p-hat", () => {
    const r = P.pHat({ x: 50, n: 100 });
    close(r.p, 0.5); close(r.se, 0.05); close(r.margin, 0.0979982, 1e-6);
    expect(P.pHat({ x: 0, n: 10 }).low).toBe(0);
    expect(() => P.pHat({ x: 11, n: 10 })).toThrow();
  });
  it("relative risk", () => {
    const r = P.relativeRisk({ a: 30, n1: 100, c: 10, n2: 100 });
    close(r.rr, 3); close(r.rd, 0.2); close(r.or, (30 * 90) / (70 * 10)); close(r.nnt, 5);
    expect(r.rrLow).toBeLessThan(3); expect(r.rrHigh).toBeGreaterThan(3);
    expect(P.relativeRisk({ a: 0, n1: 10, c: 5, n2: 10 }).rrLow).toBeNaN();
    expect(() => P.relativeRisk({ a: 11, n1: 10, c: 5, n2: 10 })).toThrow();
  });
});

describe("dice", () => {
  it("two dice", () => {
    const r = P.diceProbabilities(2, 6, 7);
    close(r.exactly, 6 / 36); close(r.atLeast, 21 / 36); close(r.atMost, 21 / 36); expect(r.mostLikely).toBe(7); expect(r.mean).toBe(7);
    close(r.dist.reduce((s, x) => s + x.p, 0), 1);
  });
  it("outside the range gives 0 and 1", () => {
    const r = P.diceProbabilities(2, 6, 1);
    expect(r.exactly).toBe(0); close(r.atLeast, 1); expect(r.atMost).toBe(0);
  });
  it("rejects too many dice", () => expect(() => P.diceDistribution(201, 6)).toThrow());
  it("reads dice notation", () => {
    const t = P.parseDice("2d6 + 1d8 + 3");
    expect(t.length).toBe(3);
    close(P.diceAverage(t).mean, 7 + 4.5 + 3);
    expect(P.diceAverage(t).min).toBe(2 + 1 + 3); expect(P.diceAverage(t).max).toBe(12 + 8 + 3);
    close(P.diceAverage(P.parseDice("d6")).mean, 3.5);
    close(P.diceAverage(P.parseDice("2d6")).sd, Math.sqrt(2 * 35 / 12));
  });
  it("keep highest and drop lowest", () => {
    close(P.diceAverage(P.parseDice("2d20kh1")).mean, 13.825);
    close(P.diceAverage(P.parseDice("2d20kl1")).mean, 7.175);
    close(P.diceAverage(P.parseDice("4d6kh3")).mean, 12.2446, 1e-4);
    close(P.diceAverage(P.parseDice("4d6dl1")).mean, 12.2446, 1e-4);
  });
  it("rejects what it cannot read", () => {
    expect(() => P.parseDice("")).toThrow();
    expect(() => P.parseDice("2d6+x")).toThrow(/could not read/);
    expect(() => P.parseDice("5")).toThrow(/at least one die/);
    expect(() => P.parseDice("2d6kh3")).toThrow(/cannot keep/);
    expect(() => P.parseDice("1d1")).toThrow();
  });
  it("rolls and keeps the right dice", () => {
    const rng = P.seededRng(11);
    const r = P.rollDice(P.parseDice("4d6kh3+2"), rng);
    const kept = r.parts[0].dice.filter((d) => d.kept);
    expect(kept.length).toBe(3);
    expect(r.total).toBe(kept.reduce((s, d) => s + d.v, 0) + 2);
    const dropped = r.parts[0].dice.find((d) => !d.kept);
    expect(dropped.v).toBeLessThanOrEqual(Math.min(...kept.map((d) => d.v)));
  });
  it("rolls stay in range and average out", () => {
    const rng = P.seededRng(5);
    const terms = P.parseDice("1d6");
    let sum = 0; for (let i = 0; i < 20000; i++) { const t = P.rollDice(terms, rng).total; expect(t).toBeGreaterThanOrEqual(1); expect(t).toBeLessThanOrEqual(6); sum += t; }
    expect(Math.abs(sum / 20000 - 3.5)).toBeLessThan(0.05);
  });
});

describe("expected value", () => {
  it("a fair die", () => {
    const rows = P.parseOutcomes("1, 1/6\n2, 1/6\n3, 1/6\n4, 1/6\n5, 1/6\n6, 1/6");
    const r = P.expectedValue(rows);
    close(r.ev, 3.5); close(r.variance, 35 / 12);
  });
  it("weights are scaled", () => {
    const r = P.expectedValue(P.parseOutcomes("10 1\n20 3", true), true);
    close(r.ev, 17.5);
  });
  it("chances that do not add to 100% are explained", () => {
    expect(() => P.expectedValue(P.parseOutcomes("10, 0.5\n20, 0.2"))).toThrow(/70%/);
  });
  it("bad lines name the line", () => {
    expect(() => P.parseOutcomes("10, 0.5\nabc, 0.5")).toThrow(/Line 2/);
    expect(() => P.parseOutcomes("10")).toThrow(/Line 1/);
    expect(() => P.parseOutcomes("")).toThrow();
  });
});

describe("odds", () => {
  it("one in four in every style", () => {
    const o = P.oddsFromProbability(0.25);
    expect(o.decimal).toBe(4); expect(o.fractional).toBe("3/1"); expect(o.american).toBe(300);
    expect(o.forText).toBe("1:3"); expect(o.againstText).toBe("3:1");
    close(o.oddsFor, 1 / 3);
  });
  it("favourites get negative American odds", () => {
    expect(P.oddsFromProbability(0.75).american).toBe(-300);
    expect(P.oddsFromProbability(0.5).american).toBe(-100);
  });
  it("converts back from each style", () => {
    close(P.probabilityFromOdds("decimal", "4"), 0.25);
    close(P.probabilityFromOdds("fractional", "3/1"), 0.25);
    close(P.probabilityFromOdds("american", "+300"), 0.25);
    close(P.probabilityFromOdds("american", "-300"), 0.75);
    close(P.probabilityFromOdds("against", "3:1"), 0.25);
    close(P.probabilityFromOdds("for", "1:3"), 0.25);
    close(P.probabilityFromOdds("probability", "25%"), 0.25);
  });
  it("rejects bad odds", () => {
    expect(() => P.probabilityFromOdds("decimal", "0.5")).toThrow();
    expect(() => P.probabilityFromOdds("american", "50")).toThrow();
    expect(() => P.probabilityFromOdds("fractional", "abc")).toThrow();
    expect(() => P.probabilityFromOdds("fractional", "")).toThrow();
  });
  it("the bookmaker's margin", () => {
    const r = P.overround([0.5, 0.5, 0.1]);
    close(r.margin, 0.1); close(r.fair[0], 0.5 / 1.1);
  });
  it("edge cases for certain and impossible", () => {
    expect(P.oddsFromProbability(0).decimal).toBe(Infinity);
    expect(P.oddsFromProbability(1).decimal).toBe(1);
  });
});

describe("several events", () => {
  it("count distribution adds to 1", () => {
    const d = P.countDistribution([0.5, 0.2, 0.9]);
    close(d.reduce((a, b) => a + b, 0), 1); close(d[3], 0.09); close(d[0], 0.5 * 0.8 * 0.1);
  });
  it("two events, every relation", () => {
    const ind = P.twoEvents({ a: 0.5, b: 0.4, relation: "independent" });
    close(ind.both, 0.2); close(ind.either, 0.7); close(ind.neither, 0.3); close(ind.exactlyOne, 0.5); expect(ind.independent).toBe(true);
    close(P.twoEvents({ a: 0.3, b: 0.4, relation: "exclusive" }).either, 0.7);
    close(P.twoEvents({ a: 0.5, b: 0.4, relation: "either", value: 0.6 }).both, 0.3);
    close(P.twoEvents({ a: 0.5, b: 0.4, relation: "aGivenB", value: 0.5 }).both, 0.2);
    close(P.twoEvents({ a: 0.5, b: 0.4, relation: "bGivenA", value: 0.4 }).both, 0.2);
    close(P.twoEvents({ a: 0.5, b: 0.4, relation: "both", value: 0.1 }).aGivenB, 0.25);
  });
  it("impossible combinations are caught", () => {
    expect(() => P.twoEvents({ a: 0.5, b: 0.4, relation: "both", value: 0.45 })).toThrow(/cannot all be true/);
    expect(() => P.twoEvents({ a: 0.7, b: 0.6, relation: "exclusive" })).toThrow(/100%/);
    expect(() => P.twoEvents({ a: 0.3, b: 0.4, relation: "aGivenB", value: 1.0 })).toThrow();
  });
  it("three events", () => {
    const r = P.threeEvents({ a: 0.5, b: 0.5, c: 0.5, relation: "independent" });
    close(r.all, 0.125); close(r.none, 0.125); close(r.exactlyOne, 0.375); close(r.exactlyTwo, 0.375); close(r.atLeastTwo, 0.5);
    const x = P.threeEvents({ a: 0.2, b: 0.3, c: 0.4, relation: "exclusive" });
    close(x.atLeastOne, 0.9); close(x.none, 0.1); expect(x.all).toBe(0);
    expect(() => P.threeEvents({ a: 0.5, b: 0.4, c: 0.3, relation: "exclusive" })).toThrow();
  });
});

describe("lottery", () => {
  it("6 from 49", () => {
    const r = P.lottery({ pick: 6, pool: 49 });
    expect(r.total).toBe(13983816n); expect(r.jackpot.odds).toBe(13983816n);
    const m3 = r.rows.find((x) => x.main === 3);
    expect(m3.ways).toBe(246820n);
    close(r.rows.reduce((s, x) => s + x.p, 0), 1, 1e-9);
  });
  it("Powerball jackpot is 1 in 292,201,338", () => {
    const r = P.lottery({ pick: 5, pool: 69, bonusPick: 1, bonusPool: 26 });
    expect(r.jackpot.odds).toBe(292201338n);
    close(r.rows.reduce((s, x) => s + x.p, 0), 1, 1e-9);
  });
  it("EuroMillions jackpot is 1 in 139,838,160", () => {
    expect(P.lottery({ pick: 5, pool: 50, bonusPick: 2, bonusPool: 12 }).jackpot.odds).toBe(139838160n);
  });
  it("rejects nonsense", () => {
    expect(() => P.lottery({ pick: 7, pool: 5 })).toThrow();
    expect(() => P.lottery({ pick: 2, pool: 5, bonusPick: 3, bonusPool: 2 })).toThrow();
    expect(() => P.lottery({ pick: 2.5, pool: 5 })).toThrow();
  });
  it("more tickets, better chance", () => {
    close(P.atLeastOne(0.5, 2), 0.75);
  });
});

describe("paradoxes", () => {
  it("Monty Hall", () => {
    const r = P.montyHall({ doors: 3, opened: 1 });
    close(r.stay, 1 / 3); close(r.switchAll, 2 / 3);
    close(P.montyHall({ doors: 100, opened: 98 }).switchAll, 0.99);
    const dumb = P.montyHall({ doors: 3, opened: 1, knows: false });
    close(dumb.stay, 0.5); close(dumb.switchAll, 0.5);
    expect(() => P.montyHall({ doors: 3, opened: 2 })).toThrow();
    expect(() => P.montyHall({ doors: 2, opened: 1 })).toThrow();
  });
  it("Monty Hall simulation agrees", () => {
    const s = P.simulateMonty({ doors: 3, opened: 1, trials: 30000 }, P.seededRng(9));
    expect(Math.abs(s.stay - 1 / 3)).toBeLessThan(0.02); expect(Math.abs(s.switchAll - 2 / 3)).toBeLessThan(0.02);
    const d = P.simulateMonty({ doors: 3, opened: 1, trials: 30000, knows: false }, P.seededRng(9));
    expect(Math.abs(d.stay - 0.5)).toBeLessThan(0.03); expect(Math.abs(d.switchAll - 0.5)).toBeLessThan(0.03);
    expect(d.rounds).toBeLessThan(30000);
  });
  it("Parrondo: two losing games win together", () => {
    const rng = P.seededRng(21);
    const a = P.simulateParrondo({ strategy: "A", turns: 1500, trials: 300 }, rng).mean;
    const b = P.simulateParrondo({ strategy: "B", turns: 1500, trials: 300 }, rng).mean;
    const mix = P.simulateParrondo({ strategy: "mix", turns: 1500, trials: 300 }, rng);
    expect(a).toBeLessThan(0); expect(b).toBeLessThan(0.5); expect(mix.mean).toBeGreaterThan(a + 10);
    expect(mix.path[0].turn).toBe(0); expect(mix.path.at(-1).turn).toBeGreaterThan(1400);
  });
  it("Two envelopes: keeping and swapping are equal, a threshold rule does better", () => {
    const r = P.simulateEnvelopes({ trials: 60000, maxAmount: 100 }, P.seededRng(4));
    expect(Math.abs(r.keep - r.swap) / r.keep).toBeLessThan(0.03);
    expect(Math.abs(r.keepBig - 0.5)).toBeLessThan(0.02);
    expect(r.ruleBig).toBeGreaterThan(0.55);
  });
});

describe("passwords", () => {
  it("8 characters from letters and digits", () => {
    const r = P.passwordCombinations({ sets: ["lower", "upper", "digits"], minLength: 8, maxLength: 8, guessesPerSecond: 1e9 });
    expect(r.size).toBe(62); expect(r.combos).toBe(62n ** 8n); close(r.bits, 8 * Math.log2(62), 1e-9);
    close(r.seconds, 62 ** 8 / 2 / 1e9, 1);
  });
  it("a range of lengths and custom characters", () => {
    const r = P.passwordCombinations({ sets: ["digits"], custom: "aab", minLength: 1, maxLength: 2, guessesPerSecond: 0 });
    expect(r.size).toBe(12); expect(r.combos).toBe(12n + 144n); expect(r.seconds).toBeNaN();
  });
  it("needs a character set and a sensible length", () => {
    expect(() => P.passwordCombinations({ sets: [], minLength: 8, maxLength: 8 })).toThrow();
    expect(() => P.passwordCombinations({ sets: ["lower"], minLength: 8, maxLength: 4 })).toThrow();
  });
  it("durations are readable", () => {
    expect(P.fmtDuration(0.2)).toBe("less than a second");
    expect(P.fmtDuration(90)).toBe("1.5 minutes");
    expect(P.fmtDuration(86400 * 365.25 * 3)).toBe("3 years");
    expect(P.fmtDuration(Infinity)).toMatch(/longer/);
  });
});

describe("roulette", () => {
  it("European wheel edge is 2.70%, American is 5.26%", () => {
    const e = P.roulette({ wheel: "european", bet: "straight", stake: 10 });
    close(e.p, 1 / 37); close(e.profit, 350); close(e.edge, 1 / 37, 1e-12);
    const a = P.roulette({ wheel: "american", bet: "even", stake: 10 });
    close(a.p, 18 / 38); close(a.edge, 2 / 38, 1e-12);
  });
  it("every bet has the same edge on one wheel", () => {
    for (const bet of ["straight", "split", "street", "corner", "sixline", "dozen", "column", "even"]) close(P.roulette({ wheel: "european", bet, stake: 1 }).edge, 1 / 37, 1e-12);
  });
  it("rejects bad stakes", () => expect(() => P.roulette({ wheel: "european", bet: "straight", stake: 0 })).toThrow());
});

describe("risk and random numbers", () => {
  it("repeated risk", () => {
    const r = P.cumulativeRisk(0.01, 100);
    close(r.atLeastOne, 1 - 0.99 ** 100); close(r.expected, 1); close(r.exactlyOne, 100 * 0.01 * 0.99 ** 99);
  });
  it("relative risk applied to a baseline", () => {
    const r = P.riskWithRelative(0.02, 1.5);
    close(r.risk, 0.03); close(r.change, 0.01); close(r.nnt, 100);
    expect(P.riskWithRelative(0.8, 2).capped).toBe(true);
  });
  it("random numbers stay in range and unique means unique", () => {
    const rng = P.seededRng(1);
    const a = P.randomNumbers({ min: 1, max: 6, count: 1000 }, rng);
    expect(Math.min(...a)).toBeGreaterThanOrEqual(1); expect(Math.max(...a)).toBeLessThanOrEqual(6);
    const u = P.randomNumbers({ min: 1, max: 10, count: 10, unique: true }, rng);
    expect(new Set(u).size).toBe(10);
    const big = P.randomNumbers({ min: 1, max: 1e9, count: 50, unique: true }, rng);
    expect(new Set(big).size).toBe(50);
    const d = P.randomNumbers({ min: 0, max: 1, count: 20, decimals: 2 }, rng);
    expect(d.every((x) => Math.abs(x * 100 - Math.round(x * 100)) < 1e-9)).toBe(true);
  });
  it("random number errors", () => {
    expect(() => P.randomNumbers({ min: 5, max: 1, count: 1 })).toThrow();
    expect(() => P.randomNumbers({ min: 1, max: 3, count: 4, unique: true })).toThrow(/only 3/);
    expect(() => P.randomNumbers({ min: 1, max: 3, count: 0 })).toThrow();
    expect(() => P.randomNumbers({ min: 0.2, max: 0.8, count: 1 })).toThrow(/no number/);
  });
  it("secure generator gives numbers in [0, 1)", () => {
    for (let i = 0; i < 200; i++) { const x = P.secureRng(); expect(x).toBeGreaterThanOrEqual(0); expect(x).toBeLessThan(1); }
  });
});

describe("quiz questions", () => {
  it("dice questions have the right answer", () => {
    const rng = P.seededRng(8);
    for (let i = 0; i < 40; i++) { const q = P.diceQuizQuestion(rng); close(q.answer, P.diceAverage(P.parseDice(q.text)).mean, 1e-9); expect(q.prompt).toContain(q.text); }
  });
  it("lottery questions have whole answers", () => {
    const rng = P.seededRng(2);
    for (let i = 0; i < 40; i++) { const q = P.lotteryQuizQuestion(rng); expect(Number.isInteger(q.answer)).toBe(true); expect(q.answer).toBeGreaterThan(0); }
  });
});

describe("boy or girl counts", () => {
  it("count families, not weekdays, unless the weekday matters", () => {
    expect(P.boyGirl("oneBoy")).toMatchObject({ total: 3, favourable: 1 });
    expect(P.boyGirl("olderBoy")).toMatchObject({ total: 2, favourable: 1 });
    expect(P.boyGirl("youngerGirl")).toMatchObject({ total: 2, favourable: 0 });
    expect(P.boyGirl("oneBoyDay", 1)).toMatchObject({ total: 27, favourable: 13 });
  });
});
