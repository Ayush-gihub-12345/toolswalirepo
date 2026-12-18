"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CopyButton, ErrorNote, Panel, Toggle } from "../kit.jsx";
import * as P from "@/lib/qubit/probability.js";
import { Result } from "./prob-kit.jsx";

// The probability tools you play with: flip, roll, draw, simulate and quiz. All random numbers come from the browser's
// secure generator. Nothing is sent anywhere.

const { fmt, pct, oneIn } = P;
const share = (x) => (Number.isNaN(x) ? "n/a" : pct(x, 5));
const Lab = ({ label, hint, children }) => (
  <label className="grid gap-1.5 text-sm">
    <span className="font-semibold">{label}</span>
    {children}
    {hint && <span className="text-muted text-xs">{hint}</span>}
  </label>
);
const toInt = (s) => { const n = P.parseNum(s); return Number.isInteger(n) ? n : NaN; };

// ─── Coin flipper ──────────────────────────────────────────────────────────────
const longestRun = (flips) => { let best = 0, run = 0, prev = null; for (const f of flips) { run = f === prev ? run + 1 : 1; prev = f; best = Math.max(best, run); } return best; };

export function CoinFlipper() {
  const [n, setN] = useState("1");
  const [flips, setFlips] = useState(null);
  const [spin, setSpin] = useState(false);
  const [tally, setTally] = useState({ heads: 0, tails: 0, batches: 0 });
  const [err, setErr] = useState("");
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  const flip = () => {
    const count = toInt(n);
    if (!(count >= 1 && count <= 100000)) { setErr("Flip 1 to 100,000 coins at a time."); return; }
    setErr("");
    const result = P.flipCoins(count);
    setSpin(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setSpin(false);
      setFlips(result);
      const h = result.filter(Boolean).length;
      setTally((t) => ({ heads: t.heads + h, tails: t.tails + (count - h), batches: t.batches + 1 }));
    }, 450);
  };
  const reset = () => { setFlips(null); setTally({ heads: 0, tails: 0, batches: 0 }); setErr(""); };
  const heads = flips ? flips.filter(Boolean).length : 0;
  const total = tally.heads + tally.tails;
  const shown = flips && flips.length <= 40 ? flips : null;

  return (
    <div className="grid gap-5 lg:grid-cols-2 lg:items-start">
      <style>{`@keyframes qt-flip{0%{transform:rotateY(0) translateY(0)}50%{transform:rotateY(900deg) translateY(-18px)}100%{transform:rotateY(1800deg) translateY(0)}}.qt-coin{animation:qt-flip .45s ease-in-out}@media (prefers-reduced-motion:reduce){.qt-coin{animation:none}}`}</style>
      <Panel title="Flip">
        <div className="grid gap-4">
          <Lab label="Coins to flip" hint="Up to 100,000 at once. Each one is heads or tails with the same chance."><input className="input" value={n} onChange={(e) => setN(e.target.value)} inputMode="numeric" /></Lab>
          <div className="flex flex-wrap gap-2">{["1", "2", "5", "10", "100", "1000"].map((x) => <button key={x} type="button" className="pill" data-active={n === x} onClick={() => setN(x)}>{x}</button>)}</div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-primary btn-lg" onClick={flip} disabled={spin}>{spin ? "Flipping…" : "Flip"}</button>
            <button type="button" className="btn btn-soft btn-lg" onClick={reset}>Reset</button>
          </div>
          <ErrorNote>{err}</ErrorNote>
          <div className="flex min-h-[7rem] flex-wrap items-center justify-center gap-3 rounded-2xl bg-[var(--line)]/30 p-4" aria-live="polite">
            {spin && <span className="qt-coin grid h-20 w-20 place-items-center rounded-full border-4 border-[#d97706] bg-[#fbbf24] text-2xl font-extrabold text-[#78350f]" aria-hidden>?</span>}
            {!spin && shown && shown.map((f, i) => <span key={i} className={`grid ${shown.length > 10 ? "h-11 w-11 text-base" : "h-20 w-20 text-2xl"} place-items-center rounded-full border-4 font-extrabold ${f ? "border-[#d97706] bg-[#fbbf24] text-[#78350f]" : "border-[#64748b] bg-[#cbd5e1] text-[#1e293b]"}`}>{f ? "H" : "T"}</span>)}
            {!spin && flips && !shown && <p className="text-center text-lg font-bold">{heads.toLocaleString("en-US")} heads and {(flips.length - heads).toLocaleString("en-US")} tails</p>}
            {!spin && !flips && <p className="text-muted text-sm">Press Flip.</p>}
          </div>
        </div>
      </Panel>
      <Panel title="Results">
        <div className="grid gap-3 text-sm">
          {flips ? <p><b>This flip:</b> {heads.toLocaleString("en-US")} heads ({share(heads / flips.length)}) and {(flips.length - heads).toLocaleString("en-US")} tails. Longest run: {longestRun(flips)}.</p> : <p className="text-muted">Nothing flipped yet.</p>}
          <dl className="grid gap-y-1.5">
            {[["Flips so far", total.toLocaleString("en-US")], ["Heads", `${tally.heads.toLocaleString("en-US")} (${total ? share(tally.heads / total) : "n/a"})`], ["Tails", `${tally.tails.toLocaleString("en-US")} (${total ? share(tally.tails / total) : "n/a"})`], ["Times you pressed Flip", String(tally.batches)]].map(([l, v]) => (
              <div key={l} className="flex flex-wrap justify-between gap-x-4 border-b border-[var(--line)] pb-1.5 last:border-0"><dt className="text-muted">{l}</dt><dd className="font-semibold tabular-nums">{v}</dd></div>
            ))}
          </dl>
          <p className="text-muted">The share of heads gets closer to 50% as you flip more, but the gap between the counts keeps growing. Each flip stays independent of the last one.</p>
          {total > 0 && <div><CopyButton text={`Flips: ${total}\nHeads: ${tally.heads}\nTails: ${tally.tails}`} label="Copy tally" /></div>}
        </div>
      </Panel>
    </div>
  );
}

// ─── Dice roller ───────────────────────────────────────────────────────────────
export function DiceRoller() {
  const [text, setText] = useState("2d6");
  const [times, setTimes] = useState("1");
  const [rolls, setRolls] = useState([]);
  const [history, setHistory] = useState([]);
  const [err, setErr] = useState("");

  const avg = useMemo(() => { try { return P.diceAverage(P.parseDice(text)); } catch { return null; } }, [text]);
  const roll = () => {
    try {
      const terms = P.parseDice(text);
      const count = toInt(times);
      if (!(count >= 1 && count <= 20)) throw new Error("Roll 1 to 20 times at once.");
      const out = Array.from({ length: count }, () => P.rollDice(terms));
      setRolls(out); setErr("");
      setHistory((h) => [...out.map((r) => r.total).reverse(), ...h].slice(0, 30));
    } catch (e) { setErr(String(e.message || e)); }
  };

  return (
    <div className="grid gap-5 lg:grid-cols-2 lg:items-start">
      <Panel title="Roll">
        <div className="grid gap-4">
          <Lab label="Dice" hint="Like 2d6, 1d20+5, 4d6kh3 (keep the 3 highest), 2d20kl1 (keep the lowest), or 1d8+1d4+2."><input className="input" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && roll()} spellCheck={false} /></Lab>
          <div className="flex flex-wrap gap-2">{[4, 6, 8, 10, 12, 20, 100].map((s) => <button key={s} type="button" className="pill" onClick={() => setText(`1d${s}`)}>d{s}</button>)}</div>
          <Lab label="Times to roll"><input className="input" value={times} onChange={(e) => setTimes(e.target.value)} inputMode="numeric" /></Lab>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-primary btn-lg" onClick={roll}>Roll</button>
            <button type="button" className="btn btn-soft btn-lg" onClick={() => { setRolls([]); setHistory([]); setErr(""); }}>Clear</button>
          </div>
          <ErrorNote>{err}</ErrorNote>
          {avg && <p className="text-muted text-sm">Average {fmt(avg.mean, 6)}, lowest {fmt(avg.min)}, highest {fmt(avg.max)}.</p>}
        </div>
      </Panel>
      <Panel title="Result">
        <div className="grid gap-4" aria-live="polite">
          {!rolls.length && <p className="text-muted text-sm">Press Roll.</p>}
          {rolls.map((r, i) => (
            <div key={i} className="grid gap-2 rounded-2xl bg-[var(--line)]/30 p-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2"><span className="text-muted text-xs font-semibold">Roll {i + 1}</span><span className="text-3xl font-extrabold tabular-nums">{fmt(r.total)}</span></div>
              {r.parts.map((p, k) => (
                <div key={k} className="flex flex-wrap items-center gap-1.5 text-sm">
                  <span className="text-muted w-16 shrink-0 text-xs">{p.label}</span>
                  {p.dice.map((d, j) => <span key={j} className={`grid h-8 min-w-[2rem] place-items-center rounded-lg border border-[var(--line)] bg-[var(--card,#fff)] px-1.5 font-bold tabular-nums ${d.kept ? "" : "line-through opacity-40"}`}>{d.v}</span>)}
                  {p.dice.length === 0 && <span className="font-semibold tabular-nums">{p.subtotal}</span>}
                </div>
              ))}
            </div>
          ))}
          {history.length > 0 && <div className="grid gap-1.5"><h3 className="text-sm font-bold">Recent totals</h3><p className="flex flex-wrap gap-1.5">{history.map((t, i) => <span key={i} className="pill tabular-nums">{fmt(t)}</span>)}</p></div>}
        </div>
      </Panel>
    </div>
  );
}

// ─── Random number generator ───────────────────────────────────────────────────
export function RandomNumberGenerator() {
  const [min, setMin] = useState("1");
  const [max, setMax] = useState("100");
  const [count, setCount] = useState("10");
  const [decimals, setDecimals] = useState("0");
  const [unique, setUnique] = useState(false);
  const [sorted, setSorted] = useState(false);
  const [sep, setSep] = useState(", ");
  const [nums, setNums] = useState(null);
  const [err, setErr] = useState("");

  const make = () => {
    try {
      let out = P.randomNumbers({ min: P.parseNum(min), max: P.parseNum(max), count: toInt(count), unique, decimals: Number(decimals) });
      if (sorted) out = [...out].sort((a, b) => a - b);
      setNums(out); setErr("");
    } catch (e) { setNums(null); setErr(String(e.message || e)); }
  };
  const text = nums ? nums.map((x) => (Number(decimals) ? x.toFixed(Number(decimals)) : String(x))).join(sep.replace("\\n", "\n")) : "";
  const stats = nums && nums.length ? { sum: nums.reduce((a, b) => a + b, 0), lo: Math.min(...nums), hi: Math.max(...nums) } : null;

  return (
    <div className="grid gap-5 lg:grid-cols-2 lg:items-start">
      <Panel title="Settings">
        <div className="grid gap-4 sm:grid-cols-2">
          <Lab label="Lowest"><input className="input" value={min} onChange={(e) => setMin(e.target.value)} inputMode="decimal" /></Lab>
          <Lab label="Highest"><input className="input" value={max} onChange={(e) => setMax(e.target.value)} inputMode="decimal" /></Lab>
          <Lab label="How many"><input className="input" value={count} onChange={(e) => setCount(e.target.value)} inputMode="numeric" /></Lab>
          <Lab label="Decimal places">
            <select className="input" value={decimals} onChange={(e) => setDecimals(e.target.value)}>{[0, 1, 2, 3, 4, 6].map((d) => <option key={d} value={d}>{d === 0 ? "None (whole numbers)" : d}</option>)}</select>
          </Lab>
          <Lab label="Separator">
            <select className="input" value={sep} onChange={(e) => setSep(e.target.value)}><option value=", ">Comma</option><option value=" ">Space</option><option value={"\n"}>New line</option></select>
          </Lab>
          <div className="grid content-end gap-2"><Toggle checked={unique} onChange={setUnique}>No repeats</Toggle><Toggle checked={sorted} onChange={setSorted}>Sort from low to high</Toggle></div>
          <div className="sm:col-span-2"><button type="button" className="btn btn-primary btn-lg" onClick={make}>Generate</button></div>
          <div className="sm:col-span-2"><ErrorNote>{err}</ErrorNote></div>
        </div>
      </Panel>
      <Panel title="Numbers">
        {!nums ? <p className="text-muted text-sm">Press Generate.</p> : (
          <div className="grid gap-3" aria-live="polite">
            <textarea readOnly className="input min-h-[160px] w-full resize-y font-mono text-sm" value={text} aria-label="Random numbers" />
            {stats && <p className="text-muted text-sm">{nums.length.toLocaleString("en-US")} numbers. Sum {fmt(stats.sum, 10)}, average {fmt(stats.sum / nums.length, 8)}, lowest {fmt(stats.lo)}, highest {fmt(stats.hi)}.</p>}
            <div className="flex flex-wrap gap-2"><CopyButton text={text} label="Copy numbers" /><button type="button" className="btn btn-soft btn-sm" onClick={make}>Generate again</button></div>
          </div>
        )}
        <p className="text-muted mt-3 text-xs">Numbers come from your browser's secure random generator, the same source used for encryption keys.</p>
      </Panel>
    </div>
  );
}

// ─── Monty Hall ────────────────────────────────────────────────────────────────
export function MontyHallProblem() {
  const [doors, setDoors] = useState("3");
  const [opened, setOpened] = useState("1");
  const [knows, setKnows] = useState(true);
  const [trials, setTrials] = useState("10000");
  const [sim, setSim] = useState(null);
  const [busy, setBusy] = useState(false);

  const theory = useMemo(() => {
    try { return { r: P.montyHall({ doors: toInt(doors), opened: toInt(opened), knows }) }; } catch (e) { return { error: String(e.message || e) }; }
  }, [doors, opened, knows]);

  const run = async () => {
    if (!theory.r) return;
    setBusy(true);
    await new Promise((r) => setTimeout(r, 30));
    setSim(P.simulateMonty({ doors: toInt(doors), opened: toInt(opened), trials: Number(trials), knows }));
    setBusy(false);
  };
  const res = theory.r && {
    headline: { label: "Chance of winning by switching", value: share(theory.r.switchAll), note: `Staying wins ${share(theory.r.stay)} of the time.` },
    rows: [["If you stay", share(theory.r.stay)], ["If you switch to one particular closed door", share(theory.r.perDoor)], ["Closed doors left to switch to", String(theory.r.remaining)], ["Switching is better by", `${fmt(theory.r.switchAll / theory.r.stay, 4)} times`],
      ...(sim ? [[`Simulation: stay (${sim.rounds.toLocaleString("en-US")} rounds)`, share(sim.stay)], ["Simulation: switch", share(sim.switchAll)]] : [])],
    notes: [knows ? "The host knows where the car is and always opens doors with goats. Your first pick was right 1 time in " + toInt(doors) + ", and opening doors does not change that, so the rest of the chance moves to the doors left." : "Here the host opens doors at random and happens to show goats. Rounds where the host shows the car do not count. Now staying and switching are equally likely, which is why what the host knows matters."],
  };
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-start">
      <Panel title="The game">
        <div className="grid gap-4 sm:grid-cols-2">
          <Lab label="Doors" hint="3 in the classic game."><input className="input" value={doors} onChange={(e) => setDoors(e.target.value)} inputMode="numeric" /></Lab>
          <Lab label="Doors the host opens" hint="1 in the classic game."><input className="input" value={opened} onChange={(e) => setOpened(e.target.value)} inputMode="numeric" /></Lab>
          <div className="sm:col-span-2"><Toggle checked={knows} onChange={setKnows}>The host knows where the car is</Toggle></div>
          <Lab label="Simulated games"><select className="input" value={trials} onChange={(e) => setTrials(e.target.value)}>{[1000, 10000, 100000, 1000000].map((t) => <option key={t} value={t}>{t.toLocaleString("en-US")}</option>)}</select></Lab>
          <div className="grid content-end"><button type="button" className="btn btn-primary btn-lg" onClick={run} disabled={busy || !theory.r}>{busy ? "Playing…" : "Simulate"}</button></div>
        </div>
      </Panel>
      <div className="grid gap-4">{theory.error && <ErrorNote>{theory.error}</ErrorNote>}{res && <Result res={res} name="monty-hall" />}</div>
    </div>
  );
}

// ─── Parrondo's paradox ────────────────────────────────────────────────────────
const STRATS = [["A", "Game A only", "#e5484d"], ["B", "Game B only", "#d97706"], ["mix", "Random A or B", "#16a34a"], ["AABB", "Pattern AABB", "#2563eb"]];

function Chart({ series }) {
  const W = 640, H = 300, pad = 36;
  const all = series.flatMap((s) => s.path.map((p) => p.mean));
  const lo = Math.min(0, ...all), hi = Math.max(0, ...all), span = hi - lo || 1;
  const maxT = Math.max(...series[0].path.map((p) => p.turn)) || 1;
  const X = (t) => pad + (t / maxT) * (W - pad - 8), Y = (m) => H - pad - ((m - lo) / span) * (H - pad - 12);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Average money over time for each way of playing" className="w-full rounded-xl border border-[var(--line)]">
      <line x1={pad} x2={W - 8} y1={Y(0)} y2={Y(0)} stroke="currentColor" opacity="0.3" strokeDasharray="4 4" />
      <text x={4} y={Y(0) + 4} fontSize="11" fill="currentColor">0</text>
      <text x={4} y={Y(hi) + 10} fontSize="11" fill="currentColor">{fmt(hi, 3)}</text>
      <text x={4} y={Y(lo) - 2} fontSize="11" fill="currentColor">{fmt(lo, 3)}</text>
      <text x={W - 70} y={H - 10} fontSize="11" fill="currentColor">{maxT} turns</text>
      {series.map((s) => <polyline key={s.id} fill="none" stroke={s.color} strokeWidth="2.2" points={s.path.map((p) => `${X(p.turn).toFixed(1)},${Y(p.mean).toFixed(1)}`).join(" ")} />)}
    </svg>
  );
}

export function ParrondoParadox() {
  const [eps, setEps] = useState("0.005");
  const [turns, setTurns] = useState("1000");
  const [trials, setTrials] = useState("300");
  const [out, setOut] = useState(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const run = async () => {
    const e = P.parseNum(eps), t = toInt(turns), n = toInt(trials);
    if (!(e >= 0 && e < 0.1)) return setErr("Use a small loss per game from 0 up to 0.1, such as 0.005.");
    if (!(t >= 10 && t <= 5000)) return setErr("Use 10 to 5,000 turns.");
    if (!(n >= 10 && n <= 5000)) return setErr("Use 10 to 5,000 players.");
    if (t * n > 2500000) return setErr("Turns × players is too big. Keep it at 2.5 million or less.");
    setErr(""); setBusy(true);
    await new Promise((r) => setTimeout(r, 30));
    const series = [];
    for (const [id, label, color] of STRATS) { series.push({ id, label, color, ...P.simulateParrondo({ eps: e, turns: t, trials: n, strategy: id }) }); await new Promise((r) => setTimeout(r)); }
    setOut({ series, turns: t, trials: n });
    setBusy(false);
  };
  const res = out && {
    headline: { label: "Random mix of A and B ends with", value: `${fmt(out.series.find((x) => x.id === "mix").mean, 4)}`, note: `Game A alone: ${fmt(out.series[0].mean, 4)}. Game B alone: ${fmt(out.series[1].mean, 4)}. Average money after ${out.turns.toLocaleString("en-US")} turns, ${out.trials.toLocaleString("en-US")} players each.` },
    rows: out.series.map((s) => [s.label, `${fmt(s.mean, 5)} (${fmt(s.mean / out.turns, 3)} per turn)`]),
    notes: ["Game A is a coin that loses slightly. Game B pays well when your money is not a multiple of 3 and badly when it is. Each loses on its own, yet switching between them can win, because A nudges your money away from the multiples of 3 where B is bad."],
  };
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-start">
      <Panel title="Settings">
        <div className="grid gap-4 sm:grid-cols-2">
          <Lab label="Bias against you (ε)" hint="Both games lose by this much on every win chance."><input className="input" value={eps} onChange={(e) => setEps(e.target.value)} inputMode="decimal" /></Lab>
          <Lab label="Turns"><input className="input" value={turns} onChange={(e) => setTurns(e.target.value)} inputMode="numeric" /></Lab>
          <Lab label="Players averaged"><input className="input" value={trials} onChange={(e) => setTrials(e.target.value)} inputMode="numeric" /></Lab>
          <div className="grid content-end"><button type="button" className="btn btn-primary btn-lg" onClick={run} disabled={busy}>{busy ? "Playing…" : "Play"}</button></div>
          <div className="sm:col-span-2"><ErrorNote>{err}</ErrorNote></div>
          <ul className="text-muted grid gap-1 text-sm sm:col-span-2"><li>Game A: win with chance ½ − ε.</li><li>Game B: win with chance 1/10 − ε if your money is a multiple of 3, otherwise 3/4 − ε.</li></ul>
        </div>
      </Panel>
      <div className="grid gap-4">
        {!out && <Panel title="Result"><p className="text-muted text-sm">Press Play to run the games.</p></Panel>}
        {out && (
          <Panel title="Average money over time">
            <Chart series={out.series} />
            <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">{out.series.map((s) => <li key={s.id} className="flex items-center gap-1.5"><span aria-hidden className="inline-block h-1 w-5 rounded" style={{ background: s.color }} />{s.label}</li>)}</ul>
          </Panel>
        )}
        {res && <Result res={res} name="parrondo-paradox" />}
      </div>
    </div>
  );
}

// ─── Two envelopes ─────────────────────────────────────────────────────────────
export function TwoEnvelopesParadox() {
  const [max, setMax] = useState("100");
  const [trials, setTrials] = useState("100000");
  const [thr, setThr] = useState("");
  const [out, setOut] = useState(null);
  const [err, setErr] = useState("");

  const run = () => {
    const m = toInt(max), t = Number(trials), th = thr.trim() ? P.parseNum(thr) : undefined;
    if (!(m >= 1 && m <= 1000000)) return setErr("The largest smaller amount must be a whole number from 1 to 1,000,000.");
    if (th !== undefined && Number.isNaN(th)) return setErr("The threshold must be a number, or empty.");
    setErr("");
    setOut(P.simulateEnvelopes({ trials: t, maxAmount: m, threshold: th }));
  };
  const res = out && {
    headline: { label: "Average prize", value: `Keep ${fmt(out.keep, 5)} · Swap ${fmt(out.swap, 5)}`, note: "The two are the same, apart from luck in the simulation." },
    rows: [["Average if you keep", fmt(out.keep, 6)], ["Average if you always swap", fmt(out.swap, 6)], [`Average with the rule: swap only if you see less than ${fmt(out.threshold, 4)}`, fmt(out.rule, 6)], ["Times you hold the bigger envelope: keep", share(out.keepBig)], ["Times you hold the bigger envelope: the rule", share(out.ruleBig)]],
    notes: ["The 'paradox' says: if my envelope holds X, the other holds 2X or X/2, so swapping is worth 1.25X on average. That argument gives the other envelope's chances as 50/50 whatever X is, and no real way of filling envelopes can do that for every amount. In the simulation, swapping gains nothing.", "A rule that swaps when you see a small amount and keeps when you see a large one does hold the bigger envelope more than half the time, because small amounts are more often the smaller envelope."],
  };
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-start">
      <Panel title="Settings">
        <div className="grid gap-4 sm:grid-cols-2">
          <Lab label="Smaller amount is from 1 up to" hint="One envelope holds x, the other 2x. x is picked evenly from 1 to this number."><input className="input" value={max} onChange={(e) => setMax(e.target.value)} inputMode="numeric" /></Lab>
          <Lab label="Games"><select className="input" value={trials} onChange={(e) => setTrials(e.target.value)}>{[10000, 100000, 1000000].map((t) => <option key={t} value={t}>{t.toLocaleString("en-US")}</option>)}</select></Lab>
          <Lab label="Swap-if-less-than rule" hint="Optional. Empty uses 1.5 × the largest amount."><input className="input" value={thr} onChange={(e) => setThr(e.target.value)} inputMode="decimal" /></Lab>
          <div className="grid content-end"><button type="button" className="btn btn-primary btn-lg" onClick={run}>Simulate</button></div>
          <div className="sm:col-span-2"><ErrorNote>{err}</ErrorNote></div>
        </div>
      </Panel>
      <div className="grid gap-4">{res ? <Result res={res} name="two-envelopes" /> : <Panel title="Result"><p className="text-muted text-sm">Press Simulate.</p></Panel>}</div>
    </div>
  );
}

// ─── Quizzes ───────────────────────────────────────────────────────────────────
function Quiz({ make, intro }) {
  const [q, setQ] = useState(null);
  const [answer, setAnswer] = useState("");
  const [fb, setFb] = useState(null);
  const [score, setScore] = useState({ right: 0, total: 0, streak: 0 });
  useEffect(() => { setQ(make()); }, [make]);

  const next = () => { setQ(make()); setAnswer(""); setFb(null); };
  const check = () => {
    if (!q || fb) return;
    const x = P.parseNum(answer);
    if (Number.isNaN(x)) { setFb({ bad: true }); return; }
    const ok = Math.abs(x - q.answer) <= (q.tolerance ?? 0) + 1e-9;
    setFb({ ok });
    setScore((s) => ({ right: s.right + (ok ? 1 : 0), total: s.total + 1, streak: ok ? s.streak + 1 : 0 }));
  };
  const show = () => { if (q && !fb) { setFb({ ok: false, gave: true }); setScore((s) => ({ ...s, total: s.total + 1, streak: 0 })); } };
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-start">
      <Panel title="Question">
        <div className="grid gap-4">
          {intro && <p className="text-muted text-sm">{intro}</p>}
          <p className="text-lg font-semibold leading-snug" aria-live="polite">{q ? q.prompt : "Loading a question…"}</p>
          <Lab label="Your answer"><input className="input" value={answer} onChange={(e) => setAnswer(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (fb ? next() : check())} inputMode="decimal" disabled={!!fb} /></Lab>
          <div className="flex flex-wrap gap-2">
            {!fb && <button type="button" className="btn btn-primary btn-lg" onClick={check} disabled={!q}>Check</button>}
            {!fb && <button type="button" className="btn btn-soft btn-lg" onClick={show} disabled={!q}>Show the answer</button>}
            {fb && <button type="button" className="btn btn-primary btn-lg" onClick={next}>Next question</button>}
          </div>
          {fb?.bad && <ErrorNote>Type a number as your answer.</ErrorNote>}
          {fb && !fb.bad && (
            <p role="status" className={`rounded-xl border px-4 py-3 text-sm font-medium ${fb.ok ? "border-[#16a34a]/50 bg-[#16a34a]/10" : "border-[#e5484d]/40 bg-[#e5484d]/10"}`}>
              {fb.ok ? "Correct." : fb.gave ? "The answer is" : "Not quite. The answer is"} {fb.ok ? `${fmt(q.answer, 8)}.` : `${Number.isInteger(q.answer) ? q.answer.toLocaleString("en-US") : fmt(q.answer, 8)}.`}
            </p>
          )}
        </div>
      </Panel>
      <Panel title="Your score">
        <dl className="grid gap-y-1.5 text-sm">
          {[["Correct", `${score.right} of ${score.total}`], ["Share right", score.total ? share(score.right / score.total) : "n/a"], ["Current streak", String(score.streak)]].map(([l, v]) => (
            <div key={l} className="flex justify-between gap-4 border-b border-[var(--line)] pb-1.5 last:border-0"><dt className="text-muted">{l}</dt><dd className="font-semibold tabular-nums">{v}</dd></div>
          ))}
        </dl>
        <button type="button" className="btn btn-ghost btn-sm mt-3" onClick={() => setScore({ right: 0, total: 0, streak: 0 })}>Reset score</button>
      </Panel>
    </div>
  );
}
const makeDice = () => P.diceQuizQuestion();
const makeLotto = () => P.lotteryQuizQuestion();
export const QuizDiceAverage = () => <Quiz make={makeDice} intro="Work out the average total of the roll. For rolls with kh, keep the highest dice. You may answer to two decimal places." />;
export const QuizLottery = () => <Quiz make={makeLotto} intro="Use combinations: choosing k numbers from n gives n! ÷ (k! × (n − k)!) different tickets." />;
