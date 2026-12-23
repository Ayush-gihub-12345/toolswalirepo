// Simulators for money and for how computers schedule work. Pure functions; random ones take an rng (0 up to 1).
import { bufferedRng, normal } from "./sim.js";

// ─── Money: SIP with random returns ───────────────────────────────────────────
const pick = (sorted, p) => {
  const i = (sorted.length - 1) * p, lo = Math.floor(i), hi = Math.ceil(i);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (i - lo);
};
/**
 * A monthly investment over many made-up futures. Each month's return is drawn at random so that, over a year, the
 * average return is `meanReturn` and the ups and downs have the spread `volatility` (both yearly, as shares like 0.12).
 * `stepUp` raises the monthly amount each year. Returns the percentile paths, year by year, and where the runs ended.
 */
export function sipMonteCarlo({ monthly, years, meanReturn, volatility, stepUp = 0, runs = 2000, target = 0 }, rng = bufferedRng) {
  if (!(monthly > 0)) throw new Error("Monthly amount must be above zero.");
  if (!Number.isInteger(years) || years < 1 || years > 60) throw new Error("Use from 1 to 60 years.");
  if (!(volatility >= 0 && volatility <= 2)) throw new Error("Volatility is a share from 0 to 2 (0.15 is 15%).");
  if (!(meanReturn > -1 && meanReturn < 2)) throw new Error("Use a yearly return between -100% and 200%.");
  if (!Number.isInteger(runs) || runs < 100 || runs > 20000) throw new Error("Use from 100 to 20,000 runs.");
  const months = years * 12;
  const mu = Math.log(1 + meanReturn) / 12 - (volatility * volatility) / 24; // so the yearly mean matches
  const sd = volatility / Math.sqrt(12);
  const byYear = Array.from({ length: years + 1 }, () => new Array(runs));
  const finals = new Array(runs);
  let invested = 0;
  for (let r = 0; r < runs; r++) {
    let value = 0, put = 0;
    byYear[0][r] = 0;
    for (let m = 1; m <= months; m++) {
      const pay = monthly * Math.pow(1 + stepUp, Math.floor((m - 1) / 12));
      value = (value + pay) * Math.exp(mu + sd * normal(rng));
      put += pay;
      if (m % 12 === 0) byYear[m / 12][r] = value;
    }
    finals[r] = value; invested = put;
  }
  const curves = byYear.map((col, y) => { const s = [...col].sort((a, b) => a - b); return { year: y, p10: pick(s, 0.1), p50: pick(s, 0.5), p90: pick(s, 0.9) }; });
  const sorted = [...finals].sort((a, b) => a - b);
  return {
    invested, curves, worst: sorted[0], best: sorted[sorted.length - 1],
    p10: pick(sorted, 0.1), p50: pick(sorted, 0.5), p90: pick(sorted, 0.9),
    mean: finals.reduce((a, b) => a + b, 0) / runs,
    lossShare: sorted.filter((v) => v < invested).length / runs,
    targetShare: target > 0 ? sorted.filter((v) => v >= target).length / runs : null,
  };
}

// ─── Money: a share price ─────────────────────────────────────────────────────
/** Made-up price paths (geometric Brownian motion), one step per trading day (252 a year). */
export function pricePaths({ price, drift, volatility, years, paths = 10, runs = 2000 }, rng = bufferedRng) {
  if (!(price > 0)) throw new Error("Start price must be above zero.");
  if (!(volatility >= 0 && volatility <= 3)) throw new Error("Volatility is a share from 0 to 3 (0.3 is 30%).");
  if (!(years > 0 && years <= 30)) throw new Error("Use from 0.1 to 30 years.");
  const n = Math.round(years * 252), dt = 1 / 252;
  const mu = (drift - (volatility * volatility) / 2) * dt, sd = volatility * Math.sqrt(dt);
  const shown = [], finals = [];
  const keep = Math.max(1, Math.floor(n / 200));
  const total = Math.max(paths, runs);
  for (let r = 0; r < total; r++) {
    let p = price;
    const line = r < paths ? [price] : null;
    for (let i = 1; i <= n; i++) {
      p *= Math.exp(mu + sd * normal(rng));
      if (line && (i % keep === 0 || i === n)) line.push(p);
    }
    if (line) shown.push(line);
    finals.push(p);
  }
  const sorted = [...finals].sort((a, b) => a - b);
  return {
    shown, p10: pick(sorted, 0.1), p50: pick(sorted, 0.5), p90: pick(sorted, 0.9),
    mean: finals.reduce((a, b) => a + b, 0) / finals.length,
    upShare: sorted.filter((v) => v > price).length / sorted.length,
    halvedShare: sorted.filter((v) => v < price / 2).length / sorted.length,
    expected: price * Math.exp(drift * years),
  };
}

// ─── Money: paying off several debts ──────────────────────────────────────────
/**
 * Pay the minimum on every debt each month, and put everything extra on one debt. "snowball" aims at the smallest
 * balance first, "avalanche" at the highest rate first, "minimum" pays only the minimums.
 */
export function payOff(debts, extra, strategy, maxMonths = 1200) {
  if (!debts.length) throw new Error("Add at least one debt.");
  for (const d of debts) {
    if (!(d.balance > 0)) throw new Error(`"${d.name}" needs a balance above zero.`);
    if (!(d.apr >= 0)) throw new Error(`"${d.name}" needs a rate of zero or more.`);
    if (!(d.min > 0)) throw new Error(`"${d.name}" needs a minimum payment above zero.`);
  }
  const live = debts.map((d) => ({ ...d, left: d.balance, doneIn: null }));
  const order = () => {
    const open = live.filter((d) => d.left > 0.005);
    if (strategy === "snowball") return open.sort((a, b) => a.left - b.left);
    if (strategy === "avalanche") return open.sort((a, b) => b.apr - a.apr || a.left - b.left);
    return open;
  };
  let month = 0, interest = 0, paid = 0;
  const balances = [live.reduce((a, d) => a + d.left, 0)];
  while (live.some((d) => d.left > 0.005) && month < maxMonths) {
    month++;
    for (const d of live) if (d.left > 0) { const i = (d.left * d.apr) / 1200; d.left += i; interest += i; }
    let pool = live.filter((d) => d.left > 0.005).reduce((a, d) => a + d.min, 0) + (strategy === "minimum" ? 0 : extra);
    // every debt gets its minimum first (or what is left of it), then the rest goes in order
    for (const d of live) { if (d.left <= 0.005) continue; const p = Math.min(d.min, d.left, pool); d.left -= p; pool -= p; paid += p; }
    if (strategy !== "minimum") for (const d of order()) { if (pool <= 0) break; const p = Math.min(d.left, pool); d.left -= p; pool -= p; paid += p; }
    for (const d of live) if (d.left <= 0.005 && d.doneIn === null) { d.left = 0; d.doneIn = month; }
    balances.push(live.reduce((a, d) => a + d.left, 0));
  }
  const done = !live.some((d) => d.left > 0.005);
  return { months: month, done, interest, paid, balances, debts: live.map((d) => ({ name: d.name, doneIn: d.doneIn })) };
}

// ─── Computers: CPU scheduling ────────────────────────────────────────────────
export const CPU_ALGOS = [
  { value: "fcfs", label: "First come, first served (FCFS)" },
  { value: "sjf", label: "Shortest job first (SJF)" },
  { value: "srtf", label: "Shortest remaining time first (SRTF)" },
  { value: "rr", label: "Round robin (RR)" },
  { value: "priority", label: "Priority (lower number first)" },
  { value: "priority-p", label: "Priority, pre-emptive" },
];
/**
 * processes: [{ id, arrival, burst, priority? }], whole numbers. Returns the chart (who ran when), and for each process
 * its completion, turnaround (done - arrival), waiting (turnaround - burst) and response (first run - arrival) times.
 */
export function cpuSchedule(processes, algo, quantum = 2) {
  if (!processes.length) throw new Error("Add at least one process.");
  for (const p of processes) {
    if (!Number.isInteger(p.arrival) || p.arrival < 0) throw new Error(`${p.id}: arrival must be a whole number, 0 or more.`);
    if (!Number.isInteger(p.burst) || p.burst < 1) throw new Error(`${p.id}: burst must be a whole number, 1 or more.`);
  }
  if (algo === "rr" && (!Number.isInteger(quantum) || quantum < 1)) throw new Error("Time quantum must be a whole number, 1 or more.");
  const ps = processes.map((p, i) => ({ ...p, priority: p.priority ?? 0, order: i, left: p.burst, first: null, end: null }));
  const total = ps.reduce((a, p) => a + p.burst, 0);
  const chart = [];
  const mark = (id, t) => { const last = chart[chart.length - 1]; if (last && last.id === id && last.end === t) last.end = t + 1; else chart.push({ id, start: t, end: t + 1 }); };
  let t = 0, running = null, slice = 0, done = 0;
  const queue = []; // round robin ready queue
  const arrived = new Set();
  const preemptive = ["srtf", "priority-p"].includes(algo);
  const better = (a, b) => {
    const key = algo === "sjf" ? (p) => p.burst : algo === "srtf" ? (p) => p.left : (p) => p.priority;
    return key(a) - key(b) || a.arrival - b.arrival || a.order - b.order;
  };
  let guard = 0;
  while (done < ps.length && guard++ < 1000000) {
    for (const p of ps) if (p.arrival <= t && !arrived.has(p)) { arrived.add(p); if (algo === "rr") queue.push(p); }
    const ready = ps.filter((p) => arrived.has(p) && p.left > 0);
    if (!ready.length) { mark("idle", t); t++; running = null; continue; }
    if (algo === "fcfs") { if (!running || running.left === 0) running = [...ready].sort((a, b) => a.arrival - b.arrival || a.order - b.order)[0]; }
    else if (algo === "rr") {
      if (!running || running.left === 0 || slice >= quantum) {
        if (running && running.left > 0) queue.push(running);
        running = queue.shift(); slice = 0;
      }
    } else if (preemptive) running = [...ready].sort(better)[0];
    else if (!running || running.left === 0) running = [...ready].sort(better)[0];
    if (!running) { mark("idle", t); t++; continue; }
    if (running.first === null) running.first = t;
    mark(running.id, t);
    running.left--; slice++; t++;
    // anyone who arrives right now goes into the round robin queue before the running one returns to it
    if (algo === "rr") for (const p of ps) if (p.arrival <= t && !arrived.has(p)) { arrived.add(p); queue.push(p); }
    if (running.left === 0) { running.end = t; done++; }
  }
  const rows = ps.map((p) => ({ id: p.id, arrival: p.arrival, burst: p.burst, priority: p.priority, completion: p.end, turnaround: p.end - p.arrival, waiting: p.end - p.arrival - p.burst, response: p.first - p.arrival }));
  const avg = (k) => rows.reduce((a, r) => a + r[k], 0) / rows.length;
  const busy = chart.filter((c) => c.id !== "idle").reduce((a, c) => a + (c.end - c.start), 0);
  return { chart, rows, avgWaiting: avg("waiting"), avgTurnaround: avg("turnaround"), avgResponse: avg("response"), length: t, utilization: busy / t, totalBurst: total };
}

// ─── Computers: page replacement ──────────────────────────────────────────────
export const PAGE_ALGOS = [
  { value: "fifo", label: "First in, first out (FIFO)" },
  { value: "lru", label: "Least recently used (LRU)" },
  { value: "opt", label: "Optimal (looks into the future)" },
];
/** Walk through a list of page requests with a fixed number of frames. */
export function pageReplace(refs, frames, algo) {
  if (!refs.length) throw new Error("Enter at least one page number.");
  if (!Number.isInteger(frames) || frames < 1 || frames > 20) throw new Error("Use from 1 to 20 frames.");
  const mem = [];
  const loadedAt = new Map(), usedAt = new Map();
  const steps = [];
  let faults = 0;
  refs.forEach((ref, i) => {
    let fault = false, evicted = null;
    if (!mem.includes(ref)) {
      fault = true; faults++;
      if (mem.length === frames) {
        let victim;
        if (algo === "fifo") victim = mem.reduce((a, b) => (loadedAt.get(b) < loadedAt.get(a) ? b : a));
        else if (algo === "lru") victim = mem.reduce((a, b) => (usedAt.get(b) < usedAt.get(a) ? b : a));
        else {
          const nextUse = (pg) => { const k = refs.indexOf(pg, i + 1); return k === -1 ? Infinity : k; };
          victim = mem.reduce((a, b) => (nextUse(b) > nextUse(a) ? b : a));
        }
        evicted = victim;
        mem[mem.indexOf(victim)] = ref;
      } else mem.push(ref);
      loadedAt.set(ref, i);
    }
    usedAt.set(ref, i);
    steps.push({ ref, frames: [...mem], fault, evicted });
  });
  return { steps, faults, hits: refs.length - faults, faultRate: faults / refs.length };
}

// ─── Computers: disk scheduling ───────────────────────────────────────────────
export const DISK_ALGOS = [
  { value: "fcfs", label: "First come, first served (FCFS)" },
  { value: "sstf", label: "Shortest seek time first (SSTF)" },
  { value: "scan", label: "SCAN (elevator)" },
  { value: "cscan", label: "C-SCAN (circular)" },
  { value: "look", label: "LOOK" },
  { value: "clook", label: "C-LOOK" },
];
/**
 * The head starts at `head` on a disk of cylinders 0 to cylinders-1. `dir` is "up" or "down" for the sweeping methods.
 * A jump back across the disk (C-SCAN, C-LOOK) counts as head movement. Returns the visiting order and the total.
 */
export function diskSchedule({ requests, head, cylinders, dir = "up" }, algo) {
  if (!requests.length) throw new Error("Enter at least one request.");
  if (!Number.isInteger(cylinders) || cylinders < 2) throw new Error("The disk needs at least 2 cylinders.");
  for (const c of [head, ...requests]) if (!Number.isInteger(c) || c < 0 || c >= cylinders) throw new Error(`Every cylinder must be a whole number from 0 to ${cylinders - 1}.`);
  const last = cylinders - 1;
  let path = [head];
  const go = (c) => path.push(c);
  const sorted = [...requests].sort((a, b) => a - b);
  const up = sorted.filter((c) => c >= head), down = sorted.filter((c) => c < head).reverse();
  if (algo === "fcfs") requests.forEach(go);
  else if (algo === "sstf") {
    const left = [...requests]; let cur = head;
    while (left.length) { let bi = 0; left.forEach((c, i) => { if (Math.abs(c - cur) < Math.abs(left[bi] - cur)) bi = i; }); cur = left.splice(bi, 1)[0]; go(cur); }
  } else if (algo === "scan") {
    if (dir === "up") { up.forEach(go); if (down.length) { if (path[path.length - 1] !== last) go(last); down.forEach(go); } else if (path[path.length - 1] !== last && up.length) go(last); }
    else { down.forEach(go); if (up.length) { if (path[path.length - 1] !== 0) go(0); up.forEach(go); } else if (down.length && path[path.length - 1] !== 0) go(0); }
  } else if (algo === "look") {
    if (dir === "up") { up.forEach(go); down.forEach(go); } else { down.forEach(go); up.forEach(go); }
  } else if (algo === "cscan") {
    if (dir === "up") { up.forEach(go); if (down.length) { go(last); go(0); [...down].reverse().forEach(go); } }
    else { down.forEach(go); if (up.length) { go(0); go(last); [...up].reverse().forEach(go); } }
  } else if (algo === "clook") {
    if (dir === "up") { up.forEach(go); [...down].reverse().forEach(go); } else { down.forEach(go); [...up].reverse().forEach(go); }
  } else throw new Error("Unknown method.");
  let total = 0;
  for (let i = 1; i < path.length; i++) total += Math.abs(path[i] - path[i - 1]);
  return { path, total, average: total / requests.length };
}

// ─── Computers: sorting, step by step ─────────────────────────────────────────
export const SORT_ALGOS = [
  { value: "bubble", label: "Bubble sort" },
  { value: "selection", label: "Selection sort" },
  { value: "insertion", label: "Insertion sort" },
  { value: "merge", label: "Merge sort" },
  { value: "quick", label: "Quick sort" },
  { value: "heap", label: "Heap sort" },
];
/**
 * Sort a copy of the list and record every move: ["c", i, j] compare, ["s", i, j] swap, ["w", i, value] write.
 * Replaying the moves on the start list gives the sorted list.
 */
export function sortMoves(list, algo) {
  const a = [...list], n = a.length, ops = [];
  let cmp = 0, swaps = 0, writes = 0;
  const lt = (i, j) => { cmp++; ops.push(["c", i, j]); return a[i] < a[j]; };
  const swap = (i, j) => { if (i === j) return; [a[i], a[j]] = [a[j], a[i]]; swaps++; ops.push(["s", i, j]); };
  const write = (i, v) => { a[i] = v; writes++; ops.push(["w", i, v]); };
  if (algo === "bubble") {
    for (let end = n - 1; end > 0; end--) { let moved = false; for (let i = 0; i < end; i++) if (lt(i + 1, i)) { swap(i, i + 1); moved = true; } if (!moved) break; }
  } else if (algo === "selection") {
    for (let i = 0; i < n - 1; i++) { let m = i; for (let j = i + 1; j < n; j++) if (lt(j, m)) m = j; swap(i, m); }
  } else if (algo === "insertion") {
    for (let i = 1; i < n; i++) for (let j = i; j > 0 && lt(j, j - 1); j--) swap(j, j - 1);
  } else if (algo === "merge") {
    const rec = (lo, hi) => {
      if (hi - lo < 1) return;
      const mid = (lo + hi) >> 1; rec(lo, mid); rec(mid + 1, hi);
      const left = a.slice(lo, mid + 1), right = a.slice(mid + 1, hi + 1);
      let i = 0, j = 0, k = lo;
      while (i < left.length && j < right.length) {
        cmp++; ops.push(["c", lo + i, mid + 1 + j]);
        write(k++, right[j] < left[i] ? right[j++] : left[i++]);
      }
      while (i < left.length) write(k++, left[i++]);
      while (j < right.length) write(k++, right[j++]);
    };
    rec(0, n - 1);
  } else if (algo === "quick") {
    const rec = (lo, hi) => {
      if (lo >= hi) return;
      let i = lo;
      for (let j = lo; j < hi; j++) if (lt(j, hi)) { swap(i, j); i++; }
      swap(i, hi); rec(lo, i - 1); rec(i + 1, hi);
    };
    rec(0, n - 1);
  } else if (algo === "heap") {
    const sift = (root, size) => {
      for (;;) {
        let big = root; const l = 2 * root + 1, r = l + 1;
        if (l < size && lt(big, l)) big = l;
        if (r < size && lt(big, r)) big = r;
        if (big === root) return;
        swap(root, big); root = big;
      }
    };
    for (let i = (n >> 1) - 1; i >= 0; i--) sift(i, n);
    for (let end = n - 1; end > 0; end--) { swap(0, end); sift(0, end); }
  } else throw new Error("Unknown method.");
  return { sorted: a, ops, comparisons: cmp, swaps, writes };
}
/** Apply moves to a list, one at a time. */
export function applyMove(list, op) {
  if (op[0] === "s") [list[op[1]], list[op[2]]] = [list[op[2]], list[op[1]]];
  else if (op[0] === "w") list[op[1]] = op[2];
  return list;
}
