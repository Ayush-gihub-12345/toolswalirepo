import { describe, it, expect } from "vitest";
import { seededRng } from "../src/lib/qubit/probability.js";
import {
  normal, exponential, randomWalk, lifeStep, lifePattern, lifeCount, LIFE_PRESETS, estimatePi, erlangC, simulateQueue,
  projectile, pendulumPeriod, pendulumStep, pendulumEnergy, orbit, collision1D,
} from "../src/lib/qubit/sim.js";
import { sipMonteCarlo, pricePaths, payOff, cpuSchedule, pageReplace, diskSchedule, sortMoves, applyMove } from "../src/lib/qubit/sim-systems.js";

const near = (a, b, tol = 1e-6) => expect(Math.abs(a - b)).toBeLessThanOrEqual(tol);

describe("random numbers", () => {
  it("normal numbers have mean 0 and spread 1", () => {
    const rng = seededRng(7); const xs = Array.from({ length: 40000 }, () => normal(rng));
    const m = xs.reduce((a, b) => a + b, 0) / xs.length; const v = xs.reduce((a, b) => a + (b - m) ** 2, 0) / xs.length;
    near(m, 0, 0.03); near(v, 1, 0.04);
  });
  it("exponential numbers have mean 1/rate", () => {
    const rng = seededRng(3); const xs = Array.from({ length: 40000 }, () => exponential(4, rng));
    near(xs.reduce((a, b) => a + b, 0) / xs.length, 0.25, 0.01);
  });
});

describe("random walk", () => {
  it("1D walkers spread like the square root of the steps", () => {
    const r = randomWalk({ dims: 1, steps: 400, walkers: 2000 }, seededRng(11));
    near(r.rms / r.expectedRms, 1, 0.08);
    expect(r.paths).toHaveLength(5);
    expect(r.finals).toHaveLength(2000);
  });
  it("2D walkers also spread like the square root of the steps", () => {
    const r = randomWalk({ dims: 2, steps: 400, walkers: 2000 }, seededRng(12));
    near(r.rms / r.expectedRms, 1, 0.08);
  });
  it("rejects bad numbers", () => {
    expect(() => randomWalk({ dims: 3, steps: 5, walkers: 1 })).toThrow();
    expect(() => randomWalk({ dims: 1, steps: 0, walkers: 1 })).toThrow();
    expect(() => randomWalk({ dims: 1, steps: 5, walkers: 99999 })).toThrow();
  });
});

describe("game of life", () => {
  const W = 12, H = 12;
  it("a blinker flips between a row and a column", () => {
    const g0 = lifePattern(["OOO"], W, H); const g1 = lifeStep(g0, W, H);
    expect(lifeCount(g1)).toBe(3);
    expect(g1).not.toEqual(g0);
    expect(lifeStep(g1, W, H)).toEqual(g0);
  });
  it("a block stays still", () => {
    const g = lifePattern(["OO", "OO"], W, H);
    expect(lifeStep(g, W, H)).toEqual(g);
  });
  it("a glider moves one cell down and right every four steps", () => {
    let g = lifePattern(LIFE_PRESETS[0].rows, 20, 20); const start = g;
    for (let i = 0; i < 4; i++) g = lifeStep(g, 20, 20);
    expect(lifeCount(g)).toBe(5);
    const shifted = new Uint8Array(400);
    for (let y = 0; y < 20; y++) for (let x = 0; x < 20; x++) if (start[y * 20 + x]) shifted[((y + 1) % 20) * 20 + ((x + 1) % 20)] = 1;
    expect(g).toEqual(shifted);
  });
  it("without wrapping a glider that meets the edge settles into a block", () => {
    let g = lifePattern(LIFE_PRESETS[0].rows, 10, 10);
    for (let i = 0; i < 60; i++) g = lifeStep(g, 10, 10, false);
    expect(lifeCount(g)).toBe(4);
  });
});

describe("pi by darts", () => {
  it("lands near pi", () => {
    const r = estimatePi(200000, seededRng(5));
    near(r.estimate, Math.PI, 5 * r.spread);
    expect(r.points.length).toBeLessThanOrEqual(3000);
    expect(r.inside).toBeGreaterThan(0);
  });
  it("rejects too many darts", () => { expect(() => estimatePi(0)).toThrow(); expect(() => estimatePi(50000000)).toThrow(); });
});

describe("queue", () => {
  it("Erlang C matches the textbook M/M/1 answers", () => {
    const q = erlangC(3, 4, 1);
    near(q.rho, 0.75); near(q.pWait, 0.75); near(q.wq, 0.75); near(q.lq, 2.25); near(q.w, 1);
  });
  it("Erlang C gives null when the queue never clears", () => { expect(erlangC(5, 4, 1)).toBeNull(); expect(erlangC(8, 4, 2)).toBeNull(); });
  it("the simulated wait is close to the theory", () => {
    const r = simulateQueue({ arrivalRate: 3, serviceRate: 4, servers: 1, customers: 60000 }, seededRng(21));
    near(r.avgWait / r.theory.wq, 1, 0.12);
    near(r.utilization, 0.75, 0.03);
  });
  it("two servers wait less than one", () => {
    const one = simulateQueue({ arrivalRate: 3, serviceRate: 4, servers: 1, customers: 20000 }, seededRng(2));
    const two = simulateQueue({ arrivalRate: 3, serviceRate: 4, servers: 2, customers: 20000 }, seededRng(2));
    expect(two.avgWait).toBeLessThan(one.avgWait);
  });
});

describe("projectile", () => {
  it("matches the exact answers with no drag", () => {
    const r = projectile({ speed: 20, angle: 45, height: 0, gravity: 9.81 });
    near(r.range, 400 / 9.81, 1e-9); near(r.time, (2 * 20 * Math.SQRT1_2) / 9.81, 1e-9); near(r.maxHeight, (20 * Math.SQRT1_2) ** 2 / (2 * 9.81), 1e-9);
    near(r.impactSpeed, 20, 1e-9);
  });
  it("is longest at 45 degrees from the ground", () => {
    const at = (a) => projectile({ speed: 30, angle: a }).range;
    expect(at(45)).toBeGreaterThan(at(30)); expect(at(45)).toBeGreaterThan(at(60));
  });
  it("drag shortens the throw and the landing speed", () => {
    const free = projectile({ speed: 30, angle: 40 }), air = projectile({ speed: 30, angle: 40, drag: 0.01 });
    expect(air.range).toBeLessThan(free.range * 0.95); expect(air.impactSpeed).toBeLessThan(30);
    expect(air.path[air.path.length - 1][1]).toBe(0);
  });
  it("tiny drag approaches the exact answer", () => {
    const free = projectile({ speed: 25, angle: 35, height: 2 }), air = projectile({ speed: 25, angle: 35, height: 2, drag: 1e-7 });
    near(air.range / free.range, 1, 0.002);
  });
  it("a throw from a height works and a downward throw lands sooner", () => {
    expect(projectile({ speed: 5, angle: 0, height: 10 }).time).toBeGreaterThan(1.4);
    expect(projectile({ speed: 10, angle: -60, height: 10 }).time).toBeLessThan(projectile({ speed: 10, angle: 0, height: 10 }).time);
  });
  it("rejects bad numbers", () => { expect(() => projectile({ speed: -1, angle: 10 })).toThrow(); expect(() => projectile({ speed: 1, angle: 120 })).toThrow(); });
});

describe("pendulum", () => {
  it("small swings have the textbook period", () => {
    near(pendulumPeriod(1, 9.81, 1), 2 * Math.PI * Math.sqrt(1 / 9.81), 1e-4);
  });
  it("big swings take longer; 90 degrees is about 18% longer", () => {
    near(pendulumPeriod(1, 9.81, 90) / (2 * Math.PI * Math.sqrt(1 / 9.81)), 1.18034, 1e-4);
  });
  it("conserves energy with no damping, and loses it with damping", () => {
    const p = { length: 1.2, gravity: 9.81 };
    let th = 1.0, om = 0; const e0 = pendulumEnergy(th, om, p);
    for (let i = 0; i < 20000; i++) [th, om] = pendulumStep(th, om, 0.001, p);
    near(pendulumEnergy(th, om, p) / e0, 1, 1e-6);
    let a = 1.0, b = 0; for (let i = 0; i < 20000; i++) [a, b] = pendulumStep(a, b, 0.001, { ...p, damping: 0.3 });
    expect(pendulumEnergy(a, b, p)).toBeLessThan(e0 * 0.6);
  });
  it("one simulated swing takes the exact period", () => {
    const p = { length: 1, gravity: 9.81 }; const T = pendulumPeriod(1, 9.81, 60);
    let th = (60 * Math.PI) / 180, om = 0; const dt = T / 4000;
    for (let i = 0; i < 4000; i++) [th, om] = pendulumStep(th, om, dt, p);
    near(th, (60 * Math.PI) / 180, 1e-4);
  });
});

describe("orbit", () => {
  it("a circular orbit at 1 AU takes one year and stays round", () => {
    const o = orbit({ distance: 1, speedShare: 1, years: 1 });
    near(o.period, 1, 1e-9); near(o.eccentricity, 0, 1e-6); near(o.circularSpeed, 2 * Math.PI, 1e-9);
    near(o.end[0], 1, 1e-3); near(o.end[1], 0, 1e-2);
    for (const [x, y] of o.path) near(Math.hypot(x, y), 1, 1e-3);
  });
  it("a slower start gives an ellipse with the start as its farthest point (the Kepler period)", () => {
    const o = orbit({ distance: 1, speedShare: 0.8, years: 0.5 });
    near(o.eccentricity, 1 - 0.64, 1e-9);
    near(o.farthest, 1, 1e-9); near(o.nearest, 0.64 / (2 - 0.64), 1e-9);
    near(o.period, Math.pow(o.semiMajor, 1.5), 1e-9);
  });
  it("escape speed and above is not a closed orbit", () => {
    const o = orbit({ distance: 1, speedShare: Math.SQRT2, years: 2 });
    expect(o.bound).toBe(false); expect(o.period).toBe(Infinity);
    expect(orbit({ distance: 1, speedShare: 1.6, years: 2 }).bound).toBe(false);
  });
  it("a heavier star gives a shorter year", () => {
    expect(orbit({ distance: 1, speedShare: 1, starMass: 4, years: 0.1 }).period).toBeLessThan(0.51);
  });
});

describe("collision", () => {
  it("equal masses swap speeds when it is perfectly bouncy", () => {
    const c = collision1D({ m1: 2, v1: 5, m2: 2, v2: -1, e: 1 });
    near(c.u1, -1); near(c.u2, 5); near(c.lost, 0, 1e-9);
  });
  it("conserves momentum, and a sticky crash loses the most energy", () => {
    const c = collision1D({ m1: 3, v1: 4, m2: 1, v2: 0, e: 0 });
    near(c.momentumAfter, c.momentum); near(c.u1, 3); near(c.u2, 3);
    near(c.keAfter, 0.5 * 4 * 9);
    expect(c.lost).toBeGreaterThan(0);
  });
  it("a heavy mover barely slows when it hits a light thing at rest", () => {
    const c = collision1D({ m1: 1000, v1: 10, m2: 1, v2: 0, e: 1 });
    near(c.u1, 9.98, 0.01); near(c.u2, 19.98, 0.02);
  });
  it("says when the two never meet", () => { expect(collision1D({ m1: 1, v1: 1, m2: 1, v2: 2 }).meets).toBe(false); });
  it("rejects bad numbers", () => { expect(() => collision1D({ m1: 0, v1: 1, m2: 1, v2: 0 })).toThrow(); expect(() => collision1D({ m1: 1, v1: 1, m2: 1, v2: 0, e: 2 })).toThrow(); });
});

describe("SIP with random returns", () => {
  it("with no ups and downs it matches the plain formula", () => {
    const r = sipMonteCarlo({ monthly: 1000, years: 10, meanReturn: 0.12, volatility: 0, runs: 100 }, seededRng(1));
    const i = Math.pow(1.12, 1 / 12) - 1; let v = 0; for (let m = 0; m < 120; m++) v = (v + 1000) * (1 + i);
    near(r.p50 / v, 1, 1e-9); near(r.p10, r.p90, 1e-6);
    expect(r.invested).toBe(120000); expect(r.lossShare).toBe(0);
  });
  it("more volatility spreads the answers out but keeps the typical yearly gain", () => {
    const a = sipMonteCarlo({ monthly: 500, years: 15, meanReturn: 0.1, volatility: 0.05, runs: 3000 }, seededRng(4));
    const b = sipMonteCarlo({ monthly: 500, years: 15, meanReturn: 0.1, volatility: 0.3, runs: 3000 }, seededRng(4));
    expect(b.p90 - b.p10).toBeGreaterThan(a.p90 - a.p10);
    expect(b.p50).toBeLessThan(a.p50);       // the middle run does worse when it is bumpier
    near(b.mean / a.mean, 1, 0.12);          // but the average run is about the same
  });
  it("a yearly step-up invests more, and the target share is reported", () => {
    const flat = sipMonteCarlo({ monthly: 100, years: 5, meanReturn: 0.1, volatility: 0, runs: 100 }, seededRng(1));
    const up = sipMonteCarlo({ monthly: 100, years: 5, meanReturn: 0.1, volatility: 0, stepUp: 0.1, runs: 100, target: 1 }, seededRng(1));
    expect(up.invested).toBeGreaterThan(flat.invested); expect(up.targetShare).toBe(1);
    expect(flat.targetShare).toBeNull();
  });
  it("rejects bad numbers", () => { expect(() => sipMonteCarlo({ monthly: 0, years: 5, meanReturn: 0.1, volatility: 0.1 })).toThrow(); expect(() => sipMonteCarlo({ monthly: 1, years: 0, meanReturn: 0.1, volatility: 0.1 })).toThrow(); });
});

describe("price paths", () => {
  it("the average end price follows the drift", () => {
    const r = pricePaths({ price: 100, drift: 0.08, volatility: 0.2, years: 2, paths: 5, runs: 8000 }, seededRng(9));
    near(r.mean / r.expected, 1, 0.03); expect(r.shown).toHaveLength(5);
    expect(r.p10).toBeLessThan(r.p50); expect(r.p50).toBeLessThan(r.p90);
  });
  it("no volatility is a straight line of growth", () => {
    const r = pricePaths({ price: 50, drift: 0.1, volatility: 0, years: 1, paths: 1, runs: 10 }, seededRng(1));
    near(r.p50, 50 * Math.exp(0.1), 1e-9); expect(r.upShare).toBe(1);
  });
});

describe("paying off debts", () => {
  const debts = [{ name: "Card", balance: 5000, apr: 24, min: 150 }, { name: "Car", balance: 8000, apr: 6, min: 200 }, { name: "Shop", balance: 800, apr: 18, min: 40 }];
  it("one debt matches the loan formula", () => {
    const r = payOff([{ name: "A", balance: 10000, apr: 12, min: 888.4879 }], 0, "minimum");
    expect(r.months).toBe(12); near(r.interest, 888.4879 * 12 - 10000, 1);
  });
  it("snowball and avalanche beat paying only the minimum, and avalanche pays the least interest", () => {
    const min = payOff(debts, 300, "minimum"), snow = payOff(debts, 300, "snowball"), ava = payOff(debts, 300, "avalanche");
    expect(min.done && snow.done && ava.done).toBe(true);
    expect(snow.months).toBeLessThan(min.months); expect(ava.months).toBeLessThan(min.months);
    expect(ava.interest).toBeLessThanOrEqual(snow.interest);
    near(snow.paid - snow.interest, 13800, 0.5); // everything borrowed, and only that, is repaid
  });
  it("snowball clears the smallest balance first", () => {
    const r = payOff(debts, 300, "snowball"); const by = Object.fromEntries(r.debts.map((d) => [d.name, d.doneIn]));
    expect(by.Shop).toBeLessThan(by.Card); expect(by.Shop).toBeLessThan(by.Car);
  });
  it("says when a payment never clears the debt", () => {
    const r = payOff([{ name: "A", balance: 10000, apr: 30, min: 100 }], 0, "minimum", 600);
    expect(r.done).toBe(false);
  });
  it("rejects missing data", () => { expect(() => payOff([], 0, "snowball")).toThrow(); expect(() => payOff([{ name: "A", balance: 0, apr: 1, min: 1 }], 0, "snowball")).toThrow(); });
});

describe("CPU scheduling", () => {
  const set = (list) => list.map(([id, arrival, burst, priority]) => ({ id, arrival, burst, priority }));
  it("FCFS, the textbook 24-3-3", () => {
    const r = cpuSchedule(set([["P1", 0, 24], ["P2", 0, 3], ["P3", 0, 3]]), "fcfs");
    near(r.avgWaiting, 17); expect(r.chart.map((c) => c.id)).toEqual(["P1", "P2", "P3"]); expect(r.length).toBe(30);
  });
  it("SJF, the textbook 6-8-7-3", () => {
    const r = cpuSchedule(set([["P1", 0, 6], ["P2", 0, 8], ["P3", 0, 7], ["P4", 0, 3]]), "sjf");
    near(r.avgWaiting, 7); expect(r.chart.map((c) => c.id)).toEqual(["P4", "P1", "P3", "P2"]);
  });
  it("SRTF, the textbook 8-4-9-5 with arrivals 0-1-2-3", () => {
    const r = cpuSchedule(set([["P1", 0, 8], ["P2", 1, 4], ["P3", 2, 9], ["P4", 3, 5]]), "srtf");
    near(r.avgWaiting, 6.5); expect(r.length).toBe(26);
  });
  it("round robin with a quantum of 4", () => {
    const r = cpuSchedule(set([["P1", 0, 24], ["P2", 0, 3], ["P3", 0, 3]]), "rr", 4);
    near(r.avgWaiting, 17 / 3); expect(r.rows.find((x) => x.id === "P2").waiting).toBe(4);
  });
  it("priority, lower number first", () => {
    const r = cpuSchedule(set([["P1", 0, 10, 3], ["P2", 0, 1, 1], ["P3", 0, 2, 4], ["P4", 0, 1, 5], ["P5", 0, 5, 2]]), "priority");
    near(r.avgWaiting, 8.2); expect(r.chart.map((c) => c.id)).toEqual(["P2", "P5", "P1", "P3", "P4"]);
  });
  it("pre-emptive priority lets a late urgent job cut in", () => {
    const r = cpuSchedule(set([["A", 0, 5, 3], ["B", 2, 2, 1]]), "priority-p");
    expect(r.chart.map((c) => [c.id, c.start, c.end])).toEqual([["A", 0, 2], ["B", 2, 4], ["A", 4, 7]]);
  });
  it("shows idle time before a late first arrival", () => {
    const r = cpuSchedule(set([["P1", 3, 2]]), "fcfs");
    expect(r.chart[0]).toEqual({ id: "idle", start: 0, end: 3 }); near(r.utilization, 0.4);
  });
  it("every method runs every process for its whole burst", () => {
    const procs = set([["A", 0, 7, 2], ["B", 2, 4, 1], ["C", 4, 1, 3], ["D", 5, 4, 2]]);
    for (const algo of ["fcfs", "sjf", "srtf", "rr", "priority", "priority-p"]) {
      const r = cpuSchedule(procs, algo, 3);
      for (const p of procs) near(r.chart.filter((c) => c.id === p.id).reduce((a, c) => a + c.end - c.start, 0), p.burst, 0);
      for (const row of r.rows) { expect(row.waiting).toBeGreaterThanOrEqual(0); expect(row.response).toBeGreaterThanOrEqual(0); }
    }
  });
  it("rejects bad input", () => { expect(() => cpuSchedule([], "fcfs")).toThrow(); expect(() => cpuSchedule(set([["A", 0, 0]]), "fcfs")).toThrow(); expect(() => cpuSchedule(set([["A", 0, 3]]), "rr", 0)).toThrow(); });
});

describe("page replacement", () => {
  const refs = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1];
  it("the textbook 20 requests with 3 frames", () => {
    expect(pageReplace(refs, 3, "fifo").faults).toBe(15);
    expect(pageReplace(refs, 3, "lru").faults).toBe(12);
    expect(pageReplace(refs, 3, "opt").faults).toBe(9);
  });
  it("Belady's anomaly: more frames, more FIFO faults", () => {
    const b = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5];
    expect(pageReplace(b, 3, "fifo").faults).toBe(9);
    expect(pageReplace(b, 4, "fifo").faults).toBe(10);
  });
  it("optimal is never worse than the others", () => {
    for (const f of [1, 2, 3, 4, 5]) { const o = pageReplace(refs, f, "opt").faults; expect(o).toBeLessThanOrEqual(pageReplace(refs, f, "lru").faults); expect(o).toBeLessThanOrEqual(pageReplace(refs, f, "fifo").faults); }
  });
  it("records what was pushed out", () => {
    const s = pageReplace([1, 2, 3, 1], 2, "fifo").steps;
    expect(s[2]).toEqual({ ref: 3, frames: [3, 2], fault: true, evicted: 1 }); expect(s[3].evicted).toBe(2);
  });
  it("rejects bad input", () => { expect(() => pageReplace([], 3, "fifo")).toThrow(); expect(() => pageReplace([1], 0, "fifo")).toThrow(); });
});

describe("disk scheduling", () => {
  const base = { requests: [98, 183, 37, 122, 14, 124, 65, 67], head: 53, cylinders: 200 };
  it("the textbook totals", () => {
    expect(diskSchedule(base, "fcfs").total).toBe(640);
    expect(diskSchedule(base, "sstf").total).toBe(236);
    expect(diskSchedule({ ...base, dir: "down" }, "scan").total).toBe(236);
    expect(diskSchedule({ ...base, dir: "up" }, "scan").total).toBe(331);
    expect(diskSchedule({ ...base, dir: "down" }, "look").total).toBe(208);
    expect(diskSchedule({ ...base, dir: "up" }, "cscan").total).toBe(382);
    expect(diskSchedule({ ...base, dir: "up" }, "clook").total).toBe(322);
  });
  it("SSTF visits the nearest each time", () => { expect(diskSchedule(base, "sstf").path).toEqual([53, 65, 67, 37, 14, 98, 122, 124, 183]); });
  it("visits every request exactly once in FCFS, SSTF and the looking methods", () => {
    for (const a of ["fcfs", "sstf", "look", "clook"]) expect([...diskSchedule(base, a).path.slice(1)].sort((x, y) => x - y)).toEqual([...base.requests].sort((x, y) => x - y));
  });
  it("rejects a cylinder off the disk", () => { expect(() => diskSchedule({ ...base, requests: [500] }, "fcfs")).toThrow(); });
});

describe("sorting moves", () => {
  const list = [5, 3, 8, 1, 9, 2, 7, 3, 6, 4];
  for (const algo of ["bubble", "selection", "insertion", "merge", "quick", "heap"]) {
    it(`${algo} sort: replaying the moves gives the sorted list`, () => {
      const r = sortMoves(list, algo);
      expect(r.sorted).toEqual([...list].sort((a, b) => a - b));
      let a = [...list]; for (const op of r.ops) a = applyMove(a, op);
      expect(a).toEqual(r.sorted);
    });
  }
  it("sorting a list with repeated values and a single value works", () => {
    for (const algo of ["bubble", "selection", "insertion", "merge", "quick", "heap"]) {
      expect(sortMoves([2, 2, 2], algo).sorted).toEqual([2, 2, 2]); expect(sortMoves([4], algo).sorted).toEqual([4]); expect(sortMoves([], algo).sorted).toEqual([]);
    }
  });
  it("selection sort always makes n(n-1)/2 comparisons; bubble stops early on sorted data", () => {
    expect(sortMoves(list, "selection").comparisons).toBe(45);
    expect(sortMoves([1, 2, 3, 4, 5], "bubble").comparisons).toBe(4);
  });
  it("insertion sort on sorted data and merge sort are cheaper than bubble on reversed data", () => {
    const rev = Array.from({ length: 30 }, (_, i) => 30 - i);
    expect(sortMoves(rev, "bubble").swaps).toBe(435);
    expect(sortMoves(rev, "merge").comparisons).toBeLessThan(sortMoves(rev, "bubble").comparisons);
  });
  it("a random list of 200 sorts with every method", () => {
    const rng = seededRng(8); const big = Array.from({ length: 200 }, () => Math.floor(rng() * 50));
    for (const algo of ["bubble", "selection", "insertion", "merge", "quick", "heap"]) expect(sortMoves(big, algo).sorted).toEqual([...big].sort((a, b) => a - b));
  });
});
