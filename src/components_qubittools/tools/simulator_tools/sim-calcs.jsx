"use client";

import { Calc } from "../statistics_tools/prob-kit.jsx";
import { HistPlot, COLOR } from "../statistics_tools/dist-plots.jsx";
import { fmt } from "@/lib/qubit/probability.js";
import {
  randomWalk, estimatePi, simulateQueue, projectile, orbit, collision1D,
} from "@/lib/qubit/sim.js";
import {
  sipMonteCarlo, pricePaths, payOff, cpuSchedule, CPU_ALGOS, pageReplace, PAGE_ALGOS, diskSchedule, DISK_ALGOS,
} from "@/lib/qubit/sim-systems.js";
import { LinePlot, DartBoard, Gantt, DiskPath, CollisionPicture } from "./sim-plots.jsx";

// The simulators that give an answer on the page: the numbers go in, a run happens, and the result and a chart come
// back. Ones that draw random numbers have a button to run again.

const f = (x, d = 5) => fmt(x, d);
const money = (x) => Math.round(x).toLocaleString("en-US");
const share = (x) => `${f(x * 100, 4)}%`;
const opts = (list) => list.map(([value, label]) => ({ value, label }));
const lines = (text) => String(text).split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
const words = (text) => String(text).trim().split(/[\s,;]+/).filter(Boolean);
const intList = (text, what) => words(text).map((w) => { const n = Number(w); if (!Number.isInteger(n) || n < 0) throw new Error(`"${w}" is not a whole number. ${what}`); return n; });
const Stack = ({ children }) => <div className="grid gap-3">{children}</div>;

// ─── Random walk ──────────────────────────────────────────────────────────────
const WALK = [
  { key: "dims", label: "Where do they walk?", type: "select", def: "1", options: opts([["1", "Along a line (left or right)"], ["2", "On a grid (up, down, left or right)"]]) },
  { key: "steps", label: "Steps each", type: "int", def: "400", min: 1, max: 100000 },
  { key: "walkers", label: "Number of walkers", type: "int", def: "300", min: 1, max: 5000 },
];
function walkCompute(p, raw) {
  const dims = Number(raw.dims);
  const r = randomWalk({ dims, steps: p.steps, walkers: p.walkers });
  const keep = Math.max(1, Math.ceil(p.steps / 400));
  const xs = r.finals.map((q) => q[0]);
  let plot;
  if (dims === 1) {
    const lo = Math.min(...xs), hi = Math.max(...xs), a = lo === hi ? lo - 1 : lo, b = lo === hi ? hi + 1 : hi, n = 16;
    const edges = Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n), counts = new Array(n).fill(0);
    xs.forEach((x) => { counts[Math.min(n - 1, Math.floor(((x - a) / (b - a)) * n))]++; });
    plot = (
      <Stack>
        <LinePlot label="Position of five walkers over time" xLabel="Step" yLabel="Position" series={r.paths.map((path) => ({ pts: path.map(([x], i) => [Math.min(i * keep, p.steps), x]), width: 1.6 }))} />
        <HistPlot edges={edges} counts={counts} xLabel="Where the walkers ended" yLabel="Walkers" label="Where every walker ended" />
      </Stack>
    );
  } else {
    plot = <LinePlot equal label="Paths of five walkers on a grid" xLabel="East - West" yLabel="North - South" series={r.paths.map((path) => ({ pts: path, width: 1.4 }))} dots={[{ x: 0, y: 0, r: 5, color: "#f59e0b", label: "start" }, ...r.finals.slice(0, 60).map(([x, y]) => ({ x, y, r: 2.2 }))]} legend={false} />;
  }
  const theoryMean = dims === 1 ? Math.sqrt((2 * p.steps) / Math.PI) : Math.sqrt(Math.PI * p.steps) / 2;
  return {
    headline: { label: "Typical distance from the start", value: f(r.rms, 4), note: `Theory says about the square root of the steps: ${f(r.expectedRms, 4)}. More walkers get closer to it.` },
    rows: [["Average distance", f(r.meanDist, 4)], ["Theory for the average", `about ${f(theoryMean, 4)}`], ["Farthest walker", f(r.maxDist, 4)], ["Walkers who came back to the start", share(r.returnedShare)], ...(dims === 1 ? [["Ended right of the start", share(xs.filter((x) => x > 0).length / xs.length)]] : [])],
    plot, notes: ["Every step is a fair coin flip, so the walkers drift apart slowly: after n steps they are about the square root of n away, not n."],
  };
}
export const RandomWalkSimulator = () => (
  <Calc name="random-walk" fields={WALK} compute={walkCompute} rerun="Walk again" intro="Walkers take random steps. Watch how far they get."
    examples={[{ label: "Short line walk", values: { dims: "1", steps: "100", walkers: "300" } }, { label: "Long grid walk", values: { dims: "2", steps: "2000", walkers: "200" } }]} />
);

// ─── Pi by darts ──────────────────────────────────────────────────────────────
const PI_FIELDS = [{ key: "n", label: "Darts to throw", type: "int", def: "5000", min: 1, max: 20000000, hint: "Up to 20,000,000" }];
function piCompute(p) {
  const r = estimatePi(p.n);
  return {
    headline: { label: "Estimate of pi", value: f(r.estimate, 6), note: `Typical error with this many darts: about ${f(r.spread, 3)}` },
    rows: [["Darts inside the circle", r.inside.toLocaleString("en-US")], ["Darts thrown", r.n.toLocaleString("en-US")], ["Real value of pi", "3.14159265..."], ["Your error", f(r.error, 3)]],
    plot: <DartBoard points={r.points} />,
    notes: ["Darts land anywhere in a square at random. The share that falls inside the quarter circle is pi / 4, so four times that share is pi. The error shrinks slowly: 100 times more darts gives about 10 times less error."],
  };
}
export const PiSimulator = () => <Calc name="pi-darts" fields={PI_FIELDS} compute={piCompute} rerun="Throw again" intro="Estimate pi by throwing random darts at a square."
  examples={[{ label: "100 darts", values: { n: "100" } }, { label: "100,000 darts", values: { n: "100000" } }, { label: "10 million", values: { n: "10000000" } }]} />;

// ─── Queue ────────────────────────────────────────────────────────────────────
const Q_FIELDS = [
  { key: "lam", label: "Customers arriving per minute", type: "num", def: "3", min: 0.001 },
  { key: "mu", label: "Customers one server can serve per minute", type: "num", def: "4", min: 0.001 },
  { key: "c", label: "Servers (tills, counters)", type: "int", def: "1", min: 1, max: 50 },
  { key: "n", label: "Customers to follow", type: "int", def: "20000", min: 10, max: 200000 },
];
function queueCompute(p) {
  const r = simulateQueue({ arrivalRate: p.lam, serviceRate: p.mu, servers: p.c, customers: p.n });
  const t = r.theory;
  return {
    headline: { label: "Average wait before service", value: `${f(r.avgWait, 4)} min`, note: t ? `Theory for a steady queue: ${f(t.wq, 4)} min` : "Arrivals are faster than the servers can manage, so the line keeps growing and the wait only gets longer." },
    rows: [["Share who had to wait", share(r.shareWaited)], ["Longest wait", `${f(r.maxWait, 4)} min`], ["Average time in the shop (wait + service)", `${f(r.avgSystem, 4)} min`], ["Servers busy", share(r.utilization)], ...(t ? [["Theory: chance of waiting", share(t.pWait)], ["Theory: average people waiting", f(t.lq, 4)]] : [])],
    plot: <LinePlot label="Waiting time of the first customers" xLabel="Customer number" yLabel="Wait (min)" series={[{ pts: r.firstWaits.map((w, i) => [i + 1, w]), width: 1.8 }]} legend={false} />,
    notes: ["Customers arrive at random and are served in order by the first free server. Adding one more server often cuts the wait by far more than half."],
  };
}
export const QueueSimulator = () => <Calc name="queue" fields={Q_FIELDS} compute={queueCompute} rerun="Run again" intro="Follow customers through a shop, a bank or a call centre."
  examples={[{ label: "1 till, busy", values: { lam: "3", mu: "4", c: "1" } }, { label: "2 tills", values: { lam: "3", mu: "4", c: "2" } }, { label: "Overloaded", values: { lam: "5", mu: "4", c: "1" } }]} />;

// ─── Projectile ───────────────────────────────────────────────────────────────
const AIR = { none: 0, light: 0.002, heavy: 0.01, thick: 0.05 };
const PROJ = [
  { key: "speed", label: "Launch speed (m/s)", type: "num", def: "25", min: 0 },
  { key: "angle", label: "Launch angle (degrees above flat)", type: "num", def: "45", min: -90, max: 90 },
  { key: "height", label: "Start height (m)", type: "num", def: "0", min: 0 },
  { key: "gravity", label: "Where?", type: "select", def: "9.81", options: opts([["9.81", "Earth (9.81 m/s²)"], ["1.62", "Moon (1.62 m/s²)"], ["3.71", "Mars (3.71 m/s²)"], ["24.79", "Jupiter (24.79 m/s²)"]]) },
  { key: "air", label: "Air resistance", type: "select", def: "none", options: opts([["none", "None (a vacuum)"], ["light", "Light (a dense ball)"], ["heavy", "Heavy (a football)"], ["thick", "Very heavy (a shuttlecock)"]]) },
];
function projCompute(p, raw) {
  const g = Number(raw.gravity), k = AIR[raw.air] ?? 0;
  const r = projectile({ speed: p.speed, angle: p.angle, height: p.height, gravity: g, drag: k });
  const free = k ? projectile({ speed: p.speed, angle: p.angle, height: p.height, gravity: g }) : null;
  return {
    headline: { label: "Distance travelled", value: `${f(r.range, 5)} m`, note: free ? `Without air it would be ${f(free.range, 5)} m (${f((1 - r.range / free.range) * 100, 3)}% farther)` : undefined },
    rows: [["Time in the air", `${f(r.time, 4)} s`], ["Highest point", `${f(r.maxHeight, 4)} m`], ["Speed when it lands", `${f(r.impactSpeed, 4)} m/s`], ...(free ? [["Range with no air", `${f(free.range, 5)} m`]] : [])],
    plot: <LinePlot label="Path of the throw" xLabel="Distance (m)" yLabel="Height (m)" series={[...(free ? [{ pts: free.path, dash: "6 4", name: "No air", color: "#94a3b8" }] : []), { pts: r.path, name: free ? "With air" : undefined }]} legend={!!free} />,
    notes: ["Without air the best angle from flat ground is 45 degrees. Air resistance lowers the best angle and shortens every throw."],
  };
}
export const ProjectileSimulator = () => <Calc name="projectile" fields={PROJ} compute={projCompute} intro="Throw something and see where it lands."
  examples={[{ label: "Football kick", values: { speed: "25", angle: "35", height: "0", air: "heavy", gravity: "9.81" } }, { label: "Cliff throw", values: { speed: "12", angle: "20", height: "30", air: "none", gravity: "9.81" } }, { label: "On the Moon", values: { speed: "25", angle: "45", height: "0", air: "none", gravity: "1.62" } }]} />;

// ─── Orbit ────────────────────────────────────────────────────────────────────
const AU_YR_KMS = 4.740470446;
const ORB = [
  { key: "r", label: "Start distance from the star (AU)", type: "num", def: "1", min: 0.01, hint: "1 AU is the distance of Earth from the Sun" },
  { key: "v", label: "Start speed, compared with a circular orbit", type: "num", def: "0.9", min: 0, hint: "1 = a circle, 1.414 or more = escape" },
  { key: "m", label: "Star mass (Suns)", type: "num", def: "1", min: 0.01 },
  { key: "y", label: "Years to simulate", type: "num", optional: true, min: 0.01, max: 500, hint: "Leave blank for two orbits" },
];
function orbCompute(p) {
  const o = orbit({ distance: p.r, speedShare: p.v, starMass: p.m, years: Number.isNaN(p.y) ? undefined : p.y });
  const shape = !o.bound ? (Math.abs(o.energy) < 1e-9 ? "Parabola: just escapes" : "Hyperbola: escapes the star") : o.eccentricity < 0.005 ? "Circle" : "Ellipse";
  return {
    headline: { label: shape, value: o.bound ? `${f(o.period, 4)} years per orbit` : "No closed orbit", note: o.crashed ? "The planet fell into the star." : undefined },
    rows: [["Eccentricity", f(o.eccentricity, 4)], ["Closest to the star", `${f(o.nearest, 4)} AU`], ["Farthest from the star", Number.isFinite(o.farthest) ? `${f(o.farthest, 4)} AU` : "no limit"], ["Circular speed here", `${f(o.circularSpeed * AU_YR_KMS, 4)} km/s`], ["Start speed", `${f(o.speed * AU_YR_KMS, 4)} km/s`], ["Simulated", `${f(o.simulated, 4)} years`]],
    plot: <LinePlot equal label="The orbit" xLabel="AU" yLabel="AU" series={[{ pts: o.path, width: 2 }]} dots={[{ x: 0, y: 0, r: 7, color: "#f59e0b", label: "star" }, { x: p.r, y: 0, r: 4, color: "#16a34a", label: "start" }]} legend={false} />,
    notes: ["Gravity falls with the square of the distance. A planet that starts slower than a circle swings in closer and speeds up; faster, and it swings out wide. Fast enough, and it never returns."],
  };
}
export const OrbitSimulator = () => <Calc name="orbit" fields={ORB} compute={orbCompute} intro="Start a planet and watch gravity bend its path."
  examples={[{ label: "Earth", values: { r: "1", v: "1", m: "1", y: "1" } }, { label: "Halley's comet", values: { r: "35", v: "0.18", m: "1", y: "80" } }, { label: "Escaping comet", values: { r: "1", v: "1.45", m: "1", y: "3" } }]} />;

// ─── Collision ────────────────────────────────────────────────────────────────
const COL = [
  { key: "m1", label: "Mass of the first (kg)", type: "num", def: "2", min: 0.000001 },
  { key: "v1", label: "Speed of the first (m/s)", type: "num", def: "5", hint: "Right is positive, left is negative" },
  { key: "m2", label: "Mass of the second (kg)", type: "num", def: "1", min: 0.000001 },
  { key: "v2", label: "Speed of the second (m/s)", type: "num", def: "-2" },
  { key: "e", label: "Bounciness (0 to 1)", type: "num", def: "1", min: 0, max: 1, hint: "1 = springy, 0 = they stick together" },
];
function colCompute(p) {
  const c = collision1D({ m1: p.m1, v1: p.v1, m2: p.m2, v2: p.v2, e: p.e });
  const [u1, u2] = c.meets ? [c.u1, c.u2] : [p.v1, p.v2];
  return {
    headline: c.meets ? { label: "Speeds after the collision", value: `${f(u1, 4)} and ${f(u2, 4)} m/s` } : { label: "No collision", value: "They never meet", note: "The first body is not catching up with the second, so nothing changes." },
    rows: c.meets ? [["Total momentum (unchanged)", `${f(c.momentum, 5)} kg·m/s`], ["Energy before", `${f(c.keBefore, 5)} J`], ["Energy after", `${f(c.keAfter, 5)} J`], ["Energy lost as heat and sound", `${f(c.lost, 5)} J (${share(c.lostShare)})`]] : [["Total momentum", `${f(c.momentum, 5)} kg·m/s`]],
    plot: <CollisionPicture m1={p.m1} v1={p.v1} m2={p.m2} v2={p.v2} u1={u1} u2={u2} />,
    notes: ["Momentum is always kept. Energy is only kept when the bodies are perfectly springy; a sticky crash loses the most."],
  };
}
export const CollisionSimulator = () => <Calc name="collision" fields={COL} compute={colCompute} intro="Two bodies on a line hit each other."
  examples={[{ label: "Springy, equal masses", values: { m1: "2", v1: "5", m2: "2", v2: "-1", e: "1" } }, { label: "Sticky crash", values: { m1: "3", v1: "4", m2: "1", v2: "0", e: "0" } }, { label: "Truck hits a ball", values: { m1: "1000", v1: "10", m2: "1", v2: "0", e: "1" } }]} />;

// ─── SIP with random returns ──────────────────────────────────────────────────
const SIP = [
  { key: "monthly", label: "Invested every month", type: "num", def: "10000", min: 0.01 },
  { key: "years", label: "Years", type: "int", def: "15", min: 1, max: 60 },
  { key: "mean", label: "Average return per year (%)", type: "num", def: "12", min: -99, max: 199 },
  { key: "vol", label: "Ups and downs: volatility per year (%)", type: "num", def: "16", min: 0, max: 200, hint: "Share markets are often 15 to 20" },
  { key: "step", label: "Raise the monthly amount each year by (%)", type: "num", def: "0", min: 0, max: 100 },
  { key: "target", label: "Goal to reach (optional)", type: "num", optional: true, min: 0 },
  { key: "runs", label: "Made-up futures to run", type: "int", def: "2000", min: 100, max: 20000 },
];
function sipCompute(p) {
  const r = sipMonteCarlo({ monthly: p.monthly, years: p.years, meanReturn: p.mean / 100, volatility: p.vol / 100, stepUp: p.step / 100, runs: p.runs, target: Number.isNaN(p.target) ? 0 : p.target });
  const put = [0]; let total = 0;
  for (let m = 1; m <= p.years * 12; m++) { total += p.monthly * Math.pow(1 + p.step / 100, Math.floor((m - 1) / 12)); if (m % 12 === 0) put.push(total); }
  return {
    headline: { label: "Typical result (the middle future)", value: money(r.p50), note: `You put in ${money(r.invested)}` },
    rows: [["Bad luck (1 in 10 do worse)", money(r.p10)], ["Good luck (1 in 10 do better)", money(r.p90)], ["Worst of all runs", money(r.worst)], ["Best of all runs", money(r.best)], ["Average of all runs", money(r.mean)], ["Chance of ending below what you put in", share(r.lossShare)], ...(r.targetShare !== null ? [["Chance of reaching your goal", share(r.targetShare)]] : [])],
    plot: <LinePlot label="Value of the investment over the years" xLabel="Year" yLabel="Value" series={[{ pts: r.curves.map((c) => [c.year, c.p90]), dash: "6 4", name: "Good luck", color: "#16a34a" }, { pts: r.curves.map((c) => [c.year, c.p50]), name: "Middle", width: 2.6 }, { pts: r.curves.map((c) => [c.year, c.p10]), dash: "6 4", name: "Bad luck", color: "#dc2626" }, { pts: put.map((v, i) => [i, v]), name: "You put in", color: "#94a3b8", width: 1.8 }]} />,
    notes: ["Each run draws random monthly returns that average to your yearly figure. This is a what-if, not a forecast: real markets can do better or worse than any of these runs."],
  };
}
export const SipSimulator = () => <Calc name="sip-monte-carlo" fields={SIP} compute={sipCompute} rerun="Run again" intro="Invest a fixed amount every month, with returns that go up and down at random."
  examples={[{ label: "Steady 12%", values: { vol: "0" } }, { label: "Bumpy market", values: { vol: "25" } }, { label: "With yearly raise", values: { step: "10" } }]} />;

// ─── Share price paths ────────────────────────────────────────────────────────
const PRICE = [
  { key: "price", label: "Start price", type: "num", def: "100", min: 0.0001 },
  { key: "drift", label: "Average growth per year (%)", type: "num", def: "8" },
  { key: "vol", label: "Volatility per year (%)", type: "num", def: "25", min: 0, max: 300 },
  { key: "years", label: "Years", type: "num", def: "3", min: 0.1, max: 30 },
  { key: "paths", label: "Paths to draw", type: "int", def: "10", min: 1, max: 30 },
];
function priceCompute(p) {
  const r = pricePaths({ price: p.price, drift: p.drift / 100, volatility: p.vol / 100, years: p.years, paths: p.paths, runs: 2000 });
  const n = r.shown[0].length;
  return {
    headline: { label: "Typical end price (the middle future)", value: f(r.p50, 5), note: `Started at ${f(p.price, 5)}` },
    rows: [["Bad luck (1 in 10 end lower)", f(r.p10, 5)], ["Good luck (1 in 10 end higher)", f(r.p90, 5)], ["Average end price", f(r.mean, 5)], ["Growth alone would give", f(r.expected, 5)], ["Chance of ending above the start", share(r.upShare)], ["Chance of losing half or more", share(r.halvedShare)]],
    plot: <LinePlot label="Made-up price paths" xLabel="Years" yLabel="Price" series={[...r.shown.map((line) => ({ pts: line.map((v, i) => [(i / (n - 1)) * p.years, v]), width: 1.5, opacity: 0.85 })), { pts: [[0, p.price], [p.years, p.price]], dash: "5 4", color: "#94a3b8", width: 1.2 }]} legend={false} />,
    notes: ["The paths are made up from random daily moves, so none of them is a prediction. The statistics use 2,000 paths."],
  };
}
export const PricePathSimulator = () => <Calc name="price-paths" fields={PRICE} compute={priceCompute} rerun="New paths" intro="Draw made-up share price paths from a growth rate and a volatility."
  examples={[{ label: "Calm", values: { vol: "12", drift: "7" } }, { label: "Wild", values: { vol: "60", drift: "10" } }]} />;

// ─── Debts ────────────────────────────────────────────────────────────────────
const DEBT = [
  { key: "debts", label: "Your debts: name, balance, yearly rate %, minimum payment", type: "area", def: "Credit card, 5000, 24, 150\nCar loan, 8000, 6, 200\nShop card, 800, 18, 40", hint: "One debt per line" },
  { key: "extra", label: "Extra money each month on top of the minimums", type: "num", def: "300", min: 0 },
];
function debtCompute(p, raw) {
  const debts = lines(raw.debts).map((l, i) => {
    const c = l.split(/[,;\t]+/).map((x) => x.trim());
    const [name, balance, apr, min] = [c[0], Number(c[1]), Number(c[2]), Number(c[3])];
    if (c.length < 4 || [balance, apr, min].some(Number.isNaN)) throw new Error(`Line ${i + 1}: write "name, balance, rate %, minimum payment".`);
    return { name, balance, apr, min };
  });
  const runs = { minimum: payOff(debts, p.extra, "minimum"), snowball: payOff(debts, p.extra, "snowball"), avalanche: payOff(debts, p.extra, "avalanche") };
  const label = { minimum: "Minimums only", snowball: "Snowball (smallest balance first)", avalanche: "Avalanche (highest rate first)" };
  const when = (r, name) => { const d = r.debts.find((x) => x.name === name); return d?.doneIn ? `month ${d.doneIn}` : "not paid off"; };
  const ya = runs.avalanche, ym = runs.minimum;
  const maxLen = Math.max(...Object.values(runs).map((r) => r.balances.length));
  return {
    headline: ym.done && ya.done ? { label: "Avalanche saves in interest", value: money(ym.interest - ya.interest), note: `and finishes ${ym.months - ya.months} months sooner than paying the minimums only` } : { label: "Minimums only", value: "never pays it off", note: "At these minimums the interest is as big as the payment, so the balance does not fall. Extra money is what clears it." },
    rows: [],
    tables: [
      { title: "The three plans", head: ["Plan", "Months", "Years", "Interest paid", "Total paid"], rows: Object.keys(runs).map((k) => [label[k], runs[k].done ? runs[k].months : "over 100 years", runs[k].done ? f(runs[k].months / 12, 3) : "-", money(runs[k].interest), money(runs[k].paid)]) },
      { title: "When each debt is cleared", head: ["Debt", "Snowball", "Avalanche", "Minimums only"], rows: debts.map((d) => [d.name, when(runs.snowball, d.name), when(runs.avalanche, d.name), when(runs.minimum, d.name)]) },
    ],
    plot: <LinePlot label="Total debt left over the months" xLabel="Month" yLabel="Debt left" series={Object.keys(runs).map((k, i) => ({ pts: runs[k].balances.map((b, m) => [m, b]), name: ["Minimums", "Snowball", "Avalanche"][i], color: ["#94a3b8", "#2563eb", "#16a34a"][i] })).filter((s) => s.pts.length <= maxLen)} />,
    notes: ["Avalanche pays the least interest. Snowball clears small debts quickly, which some people find easier to stick with. Money freed by a cleared debt rolls into the next one."],
  };
}
export const DebtSimulator = () => <Calc name="debt-payoff-plans" fields={DEBT} compute={debtCompute} intro="Compare paying off several debts with the snowball and avalanche methods."
  examples={[{ label: "No extra money", values: { extra: "0" } }, { label: "Extra 500", values: { extra: "500" } }]} />;

// ─── CPU scheduling ───────────────────────────────────────────────────────────
const CPU = [
  { key: "procs", label: "Processes: name, arrival time, burst time, priority (optional)", type: "area", def: "P1, 0, 5\nP2, 1, 3\nP3, 2, 8\nP4, 3, 6", hint: "One process per line, whole numbers" },
  { key: "algo", label: "Method", type: "select", def: "fcfs", options: CPU_ALGOS },
  { key: "q", label: "Time quantum", type: "int", def: "2", min: 1, show: (v) => v.algo === "rr" },
];
function cpuCompute(p, raw) {
  const procs = lines(raw.procs).map((l, i) => {
    const c = l.split(/[\s,;]+/).filter(Boolean);
    const [id, arrival, burst] = [c[0], Number(c[1]), Number(c[2])];
    if (c.length < 3 || Number.isNaN(arrival) || Number.isNaN(burst)) throw new Error(`Line ${i + 1}: write "name, arrival, burst".`);
    return { id, arrival, burst, priority: c[3] === undefined ? 0 : Number(c[3]) };
  });
  if (new Set(procs.map((x) => x.id)).size !== procs.length) throw new Error("Each process needs its own name.");
  const q = Number.isNaN(p.q) ? 2 : p.q;
  const r = cpuSchedule(procs, raw.algo, q);
  const name = CPU_ALGOS.find((a) => a.value === raw.algo).label;
  return {
    headline: { label: "Average waiting time", value: f(r.avgWaiting, 4), note: name },
    rows: [["Average turnaround time", f(r.avgTurnaround, 4)], ["Average response time", f(r.avgResponse, 4)], ["Total time", r.length], ["CPU busy", share(r.utilization)]],
    plot: <Gantt chart={r.chart} label="Which process ran when" />,
    tables: [
      { title: "Each process", head: ["Process", "Arrival", "Burst", "Done at", "Turnaround", "Waiting", "Response"], rows: r.rows.map((x) => [x.id, x.arrival, x.burst, x.completion, x.turnaround, x.waiting, x.response]) },
      { title: "All methods on the same processes", head: ["Method", "Avg waiting", "Avg turnaround", "Avg response"], rows: CPU_ALGOS.map((a) => { const o = cpuSchedule(procs, a.value, q); return [a.label, f(o.avgWaiting, 4), f(o.avgTurnaround, 4), f(o.avgResponse, 4)]; }) },
    ],
    notes: ["Turnaround = done at - arrival. Waiting = turnaround - burst. Response = first run - arrival."],
  };
}
export const CpuSchedulingSimulator = () => <Calc name="cpu-scheduling" fields={CPU} compute={cpuCompute} intro="See which process the CPU runs when, and who waits."
  examples={[{ label: "Textbook SRTF", values: { procs: "P1, 0, 8\nP2, 1, 4\nP3, 2, 9\nP4, 3, 5", algo: "srtf" } }, { label: "Round robin", values: { procs: "P1, 0, 24\nP2, 0, 3\nP3, 0, 3", algo: "rr", q: "4" } }, { label: "With priorities", values: { procs: "P1, 0, 10, 3\nP2, 0, 1, 1\nP3, 0, 2, 4\nP4, 0, 1, 5\nP5, 0, 5, 2", algo: "priority" } }]} />;

// ─── Page replacement ─────────────────────────────────────────────────────────
const PAGE = [
  { key: "refs", label: "Page requests", type: "text", def: "7 0 1 2 0 3 0 4 2 3 0 3 2 1 2 0 1 7 0 1", hint: "Whole numbers, separated by spaces or commas" },
  { key: "frames", label: "Frames in memory", type: "int", def: "3", min: 1, max: 20 },
  { key: "algo", label: "Method", type: "select", def: "lru", options: PAGE_ALGOS },
];
function pageCompute(p, raw) {
  const refs = intList(raw.refs, "Use page numbers like 7 0 1 2.");
  const r = pageReplace(refs, p.frames, raw.algo);
  const grid = (
    <div className="overflow-x-auto">
      <table className="min-w-full border-separate border-spacing-1 text-center text-xs tabular-nums">
        <thead><tr><th className="px-1 text-left">Request</th>{r.steps.map((s, i) => <th key={i} className="min-w-[1.8rem] px-1">{s.ref}</th>)}</tr></thead>
        <tbody>
          {Array.from({ length: p.frames }, (_, row) => (
            <tr key={row}>
              <td className="px-1 text-left text-muted">Frame {row + 1}</td>
              {r.steps.map((s, i) => <td key={i} className={`rounded px-1 py-1 font-semibold ${s.frames[row] === undefined ? "opacity-30" : ""} ${s.fault && s.frames[row] === s.ref ? "bg-[#dc2626]/20" : "bg-[var(--line)]/40"}`}>{s.frames[row] ?? "-"}</td>)}
            </tr>
          ))}
          <tr><td className="px-1 text-left text-muted">Result</td>{r.steps.map((s, i) => <td key={i} className={`px-1 font-bold ${s.fault ? "text-[#dc2626]" : "text-[#16a34a]"}`}>{s.fault ? "miss" : "hit"}</td>)}</tr>
        </tbody>
      </table>
    </div>
  );
  return {
    headline: { label: "Page faults", value: `${r.faults} of ${refs.length}`, note: `${PAGE_ALGOS.find((a) => a.value === raw.algo).label}: ${share(r.faultRate)} missed` },
    rows: [["Hits", r.hits], ["Hit rate", share(r.hits / refs.length)]],
    plot: grid, plotSave: false,
    tables: [{ title: "All three methods", head: ["Method", "Faults", "Hits"], rows: PAGE_ALGOS.map((a) => { const o = pageReplace(refs, p.frames, a.value); return [a.label, o.faults, o.hits]; }) }],
    notes: ["A request for a page that is not in memory is a page fault (red); one that is already there is a hit. Try the FIFO example: with these requests, more frames give more faults (Belady's anomaly)."],
  };
}
export const PageReplacementSimulator = () => <Calc name="page-replacement" fields={PAGE} compute={pageCompute} intro="See which page memory throws out when it is full."
  examples={[{ label: "Textbook", values: { refs: "7 0 1 2 0 3 0 4 2 3 0 3 2 1 2 0 1 7 0 1", frames: "3", algo: "lru" } }, { label: "Belady, 3 frames", values: { refs: "1 2 3 4 1 2 5 1 2 3 4 5", frames: "3", algo: "fifo" } }, { label: "Belady, 4 frames", values: { refs: "1 2 3 4 1 2 5 1 2 3 4 5", frames: "4", algo: "fifo" } }]} />;

// ─── Disk scheduling ──────────────────────────────────────────────────────────
const DISK = [
  { key: "reqs", label: "Requested cylinders", type: "text", def: "98 183 37 122 14 124 65 67", hint: "Whole numbers, separated by spaces or commas" },
  { key: "head", label: "Head starts at cylinder", type: "int", def: "53", min: 0 },
  { key: "cyl", label: "Cylinders on the disk", type: "int", def: "200", min: 2, max: 100000 },
  { key: "algo", label: "Method", type: "select", def: "scan", options: DISK_ALGOS },
  { key: "dir", label: "First direction", type: "select", def: "down", options: opts([["up", "Towards higher numbers"], ["down", "Towards lower numbers"]]), show: (v) => ["scan", "cscan", "look", "clook"].includes(v.algo) },
];
function diskCompute(p, raw) {
  const requests = intList(raw.reqs, "Use cylinder numbers like 98 183 37.");
  const base = { requests, head: p.head, cylinders: p.cyl, dir: raw.dir };
  const r = diskSchedule(base, raw.algo);
  return {
    headline: { label: "Total head movement", value: `${r.total} cylinders`, note: `${DISK_ALGOS.find((a) => a.value === raw.algo).label}, ${f(r.average, 4)} per request` },
    rows: [["Order visited", r.path.slice(1).join(", ")]],
    plot: <DiskPath path={r.path} cylinders={p.cyl} />,
    tables: [{ title: "All methods on the same requests", head: ["Method", "Total movement"], rows: DISK_ALGOS.map((a) => [a.label, diskSchedule(base, a.value).total]) }],
    notes: ["The head is the orange dot. SCAN and C-SCAN go all the way to the end of the disk; LOOK and C-LOOK turn back at the last request. A jump back across the disk counts as movement."],
  };
}
export const DiskSchedulingSimulator = () => <Calc name="disk-scheduling" fields={DISK} compute={diskCompute} intro="See how a disk head moves to serve requests."
  examples={[{ label: "Textbook, FCFS", values: { algo: "fcfs" } }, { label: "Textbook, SSTF", values: { algo: "sstf" } }, { label: "Textbook, C-SCAN", values: { algo: "cscan", dir: "up" } }]} />;
