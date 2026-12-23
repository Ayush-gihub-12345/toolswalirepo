// Simulators for chance, motion and orbits. Pure functions: every random one takes a generator (rng) that returns a
// number from 0 up to 1, so a test can repeat a run exactly and the page can use the browser's secure source.
import { randInt } from "./probability.js";

const TWO_PI = Math.PI * 2;

// The simulators draw millions of random numbers, so the secure source is read in big batches instead of one by one.
const POOL = new Uint32Array(8192);
let at = POOL.length;
/** A number from 0 up to 1, from the browser's secure source, read 4,096 numbers at a time. */
export function bufferedRng() {
  if (at >= POOL.length) { globalThis.crypto.getRandomValues(POOL); at = 0; }
  const a = POOL[at++], b = POOL[at++];
  return ((a >>> 5) * 67108864 + (b >>> 6)) / 9007199254740992;
}

/** A standard normal number (mean 0, spread 1) by the Box-Muller method. */
export function normal(rng = bufferedRng) {
  let u = 0;
  while (u === 0) u = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(TWO_PI * rng());
}
/** An exponential waiting time with the given rate. */
export function exponential(rate, rng = bufferedRng) {
  let u = 0;
  while (u === 0) u = rng();
  return -Math.log(u) / rate;
}

// ─── Random walk ──────────────────────────────────────────────────────────────
/**
 * Walkers who take `steps` steps of length 1. In one dimension each step is left or right; in two it is one of four
 * directions. Returns a few paths to draw, where every walker ended, and how far they got.
 */
export function randomWalk({ dims = 1, steps, walkers, show = 5 }, rng = bufferedRng) {
  if (![1, 2].includes(dims)) throw new Error("Use 1 or 2 dimensions.");
  if (!Number.isInteger(steps) || steps < 1 || steps > 100000) throw new Error("Use from 1 to 100,000 steps.");
  if (!Number.isInteger(walkers) || walkers < 1 || walkers > 5000) throw new Error("Use from 1 to 5,000 walkers.");
  const paths = [], finals = [], dist = [];
  let returned = 0;
  const keep = Math.max(1, Math.ceil(steps / 400)); // at most about 400 points per drawn path
  for (let w = 0; w < walkers; w++) {
    let x = 0, y = 0, back = false;
    const path = w < show ? [[0, 0]] : null;
    for (let s = 1; s <= steps; s++) {
      if (dims === 1) x += rng() < 0.5 ? -1 : 1;
      else {
        const d = randInt(rng, 4);
        if (d === 0) x++; else if (d === 1) x--; else if (d === 2) y++; else y--;
      }
      if (!back && x === 0 && y === 0) back = true;
      if (path && (s % keep === 0 || s === steps)) path.push([x, y]);
    }
    if (back) returned++;
    if (path) paths.push(path);
    finals.push([x, y]);
    dist.push(Math.hypot(x, y));
  }
  const n = walkers;
  const meanDist = dist.reduce((a, b) => a + b, 0) / n;
  const rms = Math.sqrt(dist.reduce((a, b) => a + b * b, 0) / n);
  return { paths, finals, meanDist, rms, maxDist: Math.max(...dist), expectedRms: Math.sqrt(steps), returnedShare: returned / n };
}

// ─── Game of Life ─────────────────────────────────────────────────────────────
/** The next generation of a w by h grid (a Uint8Array of 0 and 1). With `wrap` the edges meet; without it beyond is empty. */
export function lifeStep(grid, w, h, wrap = true) {
  const out = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let n = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (!dx && !dy) continue;
          let xx = x + dx, yy = y + dy;
          if (wrap) { xx = (xx + w) % w; yy = (yy + h) % h; } else if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
          n += grid[yy * w + xx];
        }
      }
      const alive = grid[y * w + x];
      out[y * w + x] = n === 3 || (alive && n === 2) ? 1 : 0;
    }
  }
  return out;
}
/** Draw a pattern (rows of "." and "O") into a fresh grid, centred. */
export function lifePattern(rows, w, h) {
  const g = new Uint8Array(w * h);
  const ph = rows.length, pw = Math.max(...rows.map((r) => r.length));
  const ox = Math.floor((w - pw) / 2), oy = Math.floor((h - ph) / 2);
  rows.forEach((r, y) => [...r].forEach((c, x) => {
    const gx = ox + x, gy = oy + y;
    if (c === "O" && gx >= 0 && gy >= 0 && gx < w && gy < h) g[gy * w + gx] = 1;
  }));
  return g;
}
export const LIFE_PRESETS = [
  { id: "glider", label: "Glider", rows: [".O.", "..O", "OOO"] },
  { id: "blinker", label: "Blinker", rows: ["OOO"] },
  { id: "toad", label: "Toad", rows: [".OOO", "OOO."] },
  { id: "pulsar", label: "Pulsar", rows: ["..OOO...OOO..", ".............", "O....O.O....O", "O....O.O....O", "O....O.O....O", "..OOO...OOO..", ".............", "..OOO...OOO..", "O....O.O....O", "O....O.O....O", "O....O.O....O", ".............", "..OOO...OOO.."] },
  { id: "r-pentomino", label: "R-pentomino", rows: [".OO", "OO.", ".O."] },
  { id: "gun", label: "Glider gun", rows: ["........................O...........", "......................O.O...........", "............OO......OO............OO", "...........O...O....OO............OO", "OO........O.....O...OO..............", "OO........O...O.OO....O.O...........", "..........O.....O.......O...........", "...........O...O....................", "............OO......................"] },
];
export const lifeCount = (g) => g.reduce((a, b) => a + b, 0);
export function lifeRandom(w, h, density = 0.3, rng = bufferedRng) {
  const g = new Uint8Array(w * h);
  for (let i = 0; i < g.length; i++) g[i] = rng() < density ? 1 : 0;
  return g;
}

// ─── Pi by darts ──────────────────────────────────────────────────────────────
/** Throw darts at the unit square; the share inside the quarter circle is pi / 4. */
export function estimatePi(n, rng = bufferedRng, keep = 3000) {
  if (!Number.isInteger(n) || n < 1 || n > 20000000) throw new Error("Use from 1 to 20,000,000 darts.");
  let inside = 0;
  const points = [];
  const every = Math.max(1, Math.floor(n / keep));
  for (let i = 0; i < n; i++) {
    const x = rng(), y = rng();
    const hit = x * x + y * y <= 1;
    if (hit) inside++;
    if (i % every === 0 && points.length < keep) points.push([x, y, hit]);
  }
  const estimate = (4 * inside) / n;
  // The estimate is 4 x a share; a share has the spread sqrt(p(1-p)/n), with p = pi / 4.
  const spread = 4 * Math.sqrt((Math.PI / 4) * (1 - Math.PI / 4) / n);
  return { inside, n, estimate, error: estimate - Math.PI, spread, points };
}

// ─── Queue (M/M/c) ────────────────────────────────────────────────────────────
/** The long-run answers for a queue with c servers (Erlang C). Returns null when the queue grows without end. */
export function erlangC(arrivalRate, serviceRate, servers) {
  const a = arrivalRate / serviceRate, rho = a / servers;
  if (rho >= 1) return null;
  let sum = 0, term = 1;
  for (let k = 0; k < servers; k++) { if (k > 0) term *= a / k; sum += term; }
  const last = (term * a / servers) / (1 - rho); // a^c / c! / (1 - rho)
  const pWait = last / (sum + last);
  const wq = pWait / (servers * serviceRate - arrivalRate);
  return { rho, pWait, wq, lq: arrivalRate * wq, w: wq + 1 / serviceRate };
}
/** Follow customers through a queue with c servers, first come first served. */
export function simulateQueue({ arrivalRate, serviceRate, servers, customers }, rng = bufferedRng) {
  if (!(arrivalRate > 0) || !(serviceRate > 0)) throw new Error("Rates must be above zero.");
  if (!Number.isInteger(servers) || servers < 1 || servers > 50) throw new Error("Use from 1 to 50 servers.");
  if (!Number.isInteger(customers) || customers < 10 || customers > 200000) throw new Error("Use from 10 to 200,000 customers.");
  const free = new Array(servers).fill(0); // when each server is next free
  const busy = new Array(servers).fill(0);
  let t = 0, waitSum = 0, maxWait = 0, waited = 0, sysSum = 0, lastEnd = 0;
  const waits = [];
  for (let i = 0; i < customers; i++) {
    t += exponential(arrivalRate, rng);
    let s = 0;
    for (let k = 1; k < servers; k++) if (free[k] < free[s]) s = k;
    const start = Math.max(t, free[s]);
    const service = exponential(serviceRate, rng);
    const wait = start - t;
    free[s] = start + service;
    busy[s] += service;
    lastEnd = Math.max(lastEnd, free[s]);
    waitSum += wait; sysSum += wait + service;
    if (wait > 1e-12) waited++;
    if (wait > maxWait) maxWait = wait;
    if (i < 60) waits.push(wait);
  }
  return {
    avgWait: waitSum / customers, maxWait, avgSystem: sysSum / customers, shareWaited: waited / customers,
    utilization: busy.reduce((a, b) => a + b, 0) / (servers * lastEnd), firstWaits: waits,
    theory: erlangC(arrivalRate, serviceRate, servers),
  };
}

// ─── Projectile ───────────────────────────────────────────────────────────────
/**
 * A thrown object. `drag` is the air resistance as k in a = -k |v| v (per metre; 0 means none). With no drag the answer
 * is exact; with drag the path is followed in small steps.
 */
export function projectile({ speed, angle, height = 0, gravity = 9.81, drag = 0 }) {
  if (!(speed >= 0)) throw new Error("Speed cannot be negative.");
  if (!(gravity > 0)) throw new Error("Gravity must be above zero.");
  if (!(height >= 0)) throw new Error("Start height cannot be negative.");
  if (!(angle >= -90 && angle <= 90)) throw new Error("Use an angle from -90 to 90 degrees.");
  if (!(drag >= 0)) throw new Error("Drag cannot be negative.");
  const a = (angle * Math.PI) / 180;
  const vx0 = speed * Math.cos(a), vy0 = speed * Math.sin(a);
  if (drag === 0) {
    const disc = vy0 * vy0 + 2 * gravity * height;
    const time = (vy0 + Math.sqrt(disc)) / gravity;
    const top = vy0 > 0 ? height + (vy0 * vy0) / (2 * gravity) : height;
    const n = 120, path = [];
    for (let i = 0; i <= n; i++) { const t = (time * i) / n; path.push([vx0 * t, height + vy0 * t - 0.5 * gravity * t * t]); }
    return { range: vx0 * time, time, maxHeight: top, impactSpeed: Math.hypot(vx0, Math.sqrt(disc)), path, drag: false };
  }
  // Semi-implicit steps of 1 ms, stopping when the object comes down to the ground.
  const dt = 0.001;
  let x = 0, y = height, vx = vx0, vy = vy0, t = 0, top = height;
  const path = [[0, height]];
  const keepEvery = 20;
  for (let i = 1; i < 3000000; i++) {
    const v = Math.hypot(vx, vy);
    vx += -drag * v * vx * dt;
    vy += (-gravity - drag * v * vy) * dt;
    const px = x, py = y;
    x += vx * dt; y += vy * dt; t += dt;
    if (y > top) top = y;
    if (y <= 0 && vy < 0) {
      const f = py / (py - y); // where between the two steps it touched the ground
      x = px + (x - px) * f; t -= dt * (1 - f); y = 0;
      path.push([x, 0]);
      return { range: x, time: t, maxHeight: top, impactSpeed: Math.hypot(vx, vy), path, drag: true };
    }
    if (i % keepEvery === 0) path.push([x, y]);
  }
  throw new Error("The object never lands with these numbers.");
}

// ─── Pendulum ─────────────────────────────────────────────────────────────────
/** The period of a pendulum of length L swinging from an angle, exactly (arithmetic-geometric mean), in seconds. */
export function pendulumPeriod(length, gravity, amplitudeDeg) {
  const th = (amplitudeDeg * Math.PI) / 360;
  let a = 1, b = Math.cos(th);
  for (let i = 0; i < 40; i++) { const na = (a + b) / 2; b = Math.sqrt(a * b); a = na; }
  return (2 * Math.PI * Math.sqrt(length / gravity)) / a;
}
/** One step of a pendulum: angle (rad), angular speed. `damping` is the resistance per second. Fourth-order Runge-Kutta. */
export function pendulumStep(theta, omega, dt, { length, gravity, damping = 0 }) {
  const f = (th, om) => [om, -(gravity / length) * Math.sin(th) - damping * om];
  const [k1a, k1b] = f(theta, omega);
  const [k2a, k2b] = f(theta + (dt / 2) * k1a, omega + (dt / 2) * k1b);
  const [k3a, k3b] = f(theta + (dt / 2) * k2a, omega + (dt / 2) * k2b);
  const [k4a, k4b] = f(theta + dt * k3a, omega + dt * k3b);
  return [theta + (dt / 6) * (k1a + 2 * k2a + 2 * k3a + k4a), omega + (dt / 6) * (k1b + 2 * k2b + 2 * k3b + k4b)];
}
export const pendulumEnergy = (theta, omega, { length, gravity }) => 0.5 * length * length * omega * omega + gravity * length * (1 - Math.cos(theta)); // per unit mass

// ─── Orbit ────────────────────────────────────────────────────────────────────
// Units: distance in astronomical units, time in years, the star's mass in Suns. Then GM = 4 pi^2 for one Sun.
export const GM_SUN = 4 * Math.PI * Math.PI;
/** A planet started at distance r with speed (as a share of the speed of a circular orbit), moving sideways. */
export function orbit({ distance, speedShare, starMass = 1, years }) {
  if (!(distance > 0)) throw new Error("Distance must be above zero.");
  if (!(speedShare >= 0)) throw new Error("Speed cannot be negative.");
  if (!(starMass > 0)) throw new Error("Star mass must be above zero.");
  const gm = GM_SUN * starMass;
  const vc = Math.sqrt(gm / distance);
  const v = speedShare * vc;
  const energy = 0.5 * v * v - gm / distance;           // per unit mass
  const h = distance * v;                                // angular momentum per unit mass
  const ecc = Math.sqrt(Math.max(0, 1 + (2 * energy * h * h) / (gm * gm)));
  const bound = energy < 0;
  const a = bound ? -gm / (2 * energy) : Infinity;
  const period = bound ? 2 * Math.PI * Math.sqrt((a * a * a) / gm) : Infinity;
  const pHelion = h > 0 ? (h * h) / (gm * (1 + ecc)) : 0;
  const out = { circularSpeed: vc, speed: v, energy, eccentricity: ecc, semiMajor: a, period, bound,
    nearest: pHelion, farthest: bound ? (h > 0 ? (h * h) / (gm * (1 - ecc)) : a * 2) : Infinity, path: [] };
  // Velocity Verlet steps; the step shrinks near the star so a close pass stays accurate.
  let x = distance, y = 0, vx = 0, vy = v, t = 0;
  const end = years ?? (bound ? Math.min(period * 2, 200) : 5);
  const every = Math.max(end / 1200, 1e-9);
  let nextKeep = 0, crashed = false;
  out.path.push([x, y]);
  let guard = 0;
  while (t < end && guard++ < 2000000) {
    const r = Math.hypot(x, y);
    if (r < 0.005) { crashed = true; break; }
    const dt = Math.min(0.002, 0.01 * Math.sqrt((r * r * r) / gm), end - t);
    const ax = (-gm * x) / (r * r * r), ay = (-gm * y) / (r * r * r);
    x += vx * dt + 0.5 * ax * dt * dt; y += vy * dt + 0.5 * ay * dt * dt;
    const r2 = Math.hypot(x, y);
    const ax2 = (-gm * x) / (r2 * r2 * r2), ay2 = (-gm * y) / (r2 * r2 * r2);
    vx += 0.5 * (ax + ax2) * dt; vy += 0.5 * (ay + ay2) * dt;
    t += dt;
    if (t >= nextKeep) { out.path.push([x, y]); nextKeep += every; }
  }
  out.crashed = crashed; out.simulated = t; out.end = [x, y];
  return out;
}

// ─── Collision in one line ────────────────────────────────────────────────────
/** Two bodies on a line. e is the bounciness: 1 springs apart with no loss, 0 sticks together. */
export function collision1D({ m1, v1, m2, v2, e = 1 }) {
  if (!(m1 > 0) || !(m2 > 0)) throw new Error("Masses must be above zero.");
  if (!(e >= 0 && e <= 1)) throw new Error("Bounciness is from 0 to 1.");
  const M = m1 + m2;
  const u1 = (m1 * v1 + m2 * v2 + m2 * e * (v2 - v1)) / M;
  const u2 = (m1 * v1 + m2 * v2 + m1 * e * (v1 - v2)) / M;
  const ke = (a, b, c, d) => 0.5 * a * b * b + 0.5 * c * d * d;
  const before = ke(m1, v1, m2, v2), after = ke(m1, u1, m2, u2);
  return {
    u1, u2, momentum: m1 * v1 + m2 * v2, momentumAfter: m1 * u1 + m2 * u2,
    keBefore: before, keAfter: after, lost: before - after, lostShare: before > 0 ? (before - after) / before : 0,
    meets: v1 > v2, // they only collide if the first is catching up with the second
  };
}
