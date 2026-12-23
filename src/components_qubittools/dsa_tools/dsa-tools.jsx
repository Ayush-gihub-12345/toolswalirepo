"use client";

import "./dsa.css";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Icon from "@/components/Icon";
import { ErrorNote, Field, Panel, Segmented, Slider } from "../kit.jsx";
import { BIG_O, DSA, gridSearch, maze } from "@/lib/qubit/dsa.js";
import { Picture } from "./dsa-views.jsx";

// One screen for every step-by-step tool, one for grids and mazes, and the Big O chart. Everything runs in this browser.

const KEY = [["look", "Being checked"], ["new", "Just changed"], ["done", "Final or found"], ["bad", "Wrong or removed"]];
const SPEEDS = [["Slow", 1500], ["Normal", 800], ["Fast", 300], ["Very fast", 70]];

/** Play, pause and step through `n` frames. */
function usePlayer(n, fresh) {
  const [at, setAt] = useState(0), [on, setOn] = useState(false), [speed, setSpeed] = useState(1);
  useEffect(() => { setAt(0); setOn(false); }, [fresh]);
  useEffect(() => { if (!on) return undefined; const t = setInterval(() => setAt((i) => { if (i >= n - 1) { setOn(false); return i; } return i + 1; }), SPEEDS[speed][1]); return () => clearInterval(t); }, [on, n, speed]);
  return { at: Math.min(at, n - 1), setAt, on, setOn, speed, setSpeed };
}
function Player({ p, n }) {
  const B = ({ icon, label, go, off, main }) => <button type="button" className={`btn ${main ? "btn-primary" : "btn-soft"} btn-sm`} disabled={off} aria-label={label} title={label} onClick={go}><Icon name={icon} size={16} aria-hidden />{main && <span>{label}</span>}</button>;
  return <div className="grid gap-3"><div className="flex flex-wrap items-center gap-2"><B icon="refresh" label="Start again" go={() => { p.setOn(false); p.setAt(0); }} /><B icon="chevronLeft" label="Step back" off={p.at < 1} go={() => { p.setOn(false); p.setAt(p.at - 1); }} /><B main icon={p.on ? "pause" : "play"} label={p.on ? "Pause" : "Play"} go={() => { if (!p.on && p.at >= n - 1) p.setAt(0); p.setOn(!p.on); }} /><B icon="chevronRight" label="Step forward" off={p.at >= n - 1} go={() => { p.setOn(false); p.setAt(p.at + 1); }} /><select className="input ms-auto" aria-label="Speed" value={p.speed} onChange={(e) => p.setSpeed(Number(e.target.value))}>{SPEEDS.map(([l], i) => <option key={l} value={i}>{l}</option>)}</select></div><label className="flex items-center gap-3 text-sm tabular-nums"><input type="range" className="w-full accent-[var(--tool)]" aria-label="Step" min="0" max={Math.max(0, n - 1)} value={p.at} onChange={(e) => { p.setOn(false); p.setAt(Number(e.target.value)); }} />{p.at + 1}/{n}</label></div>;
}

export function DsaScreen({ id }) {
  const t = DSA[id], [q, setQ] = useState(() => Object.fromEntries(t.fields.map((f) => [f.k, f.d])));
  const { frames, error } = useMemo(() => { try { return { frames: t.run(q) }; } catch (e) { return { frames: [], error: String(e.message || e) }; } }, [t, q]);
  const p = usePlayer(frames.length, frames), f = frames[p.at];
  return (
    <div className="ds grid min-w-0 gap-5">
      <Panel title="Your input"><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{t.fields.filter((x) => !x.when || x.when(q)).map((x) => <div key={x.k} className={x.wide ? "sm:col-span-2" : ""}><Field label={x.label}>{x.options ? <select className="input w-full" value={q[x.k]} onChange={(e) => setQ((o) => ({ ...o, [x.k]: e.target.value }))}>{x.options.map(([a, b]) => <option key={a} value={a}>{b}</option>)}</select> : <input className="input w-full" value={q[x.k]} autoComplete="off" spellCheck={false} onChange={(e) => setQ((o) => ({ ...o, [x.k]: e.target.value }))} />}</Field></div>)}</div></Panel>
      {!f ? <ErrorNote>{error}</ErrorNote> : <div className="grid min-w-0 items-start gap-5 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <section className="card grid min-w-0 gap-4 p-4 sm:p-5"><Player p={p} n={frames.length} /><p className="min-h-12 text-base font-semibold" aria-live="polite">{f.say}</p><div className="min-w-0"><Picture v={f.v} /></div><ul className="text-muted flex flex-wrap gap-x-4 gap-y-1 text-xs">{KEY.map(([k, l]) => <li key={k} className="inline-flex items-center gap-1.5"><i className="h-3 w-3 rounded" style={{ background: `var(--${k})` }} />{l}</li>)}</ul></section>
        <div className="grid min-w-0 gap-5">{f.info && <Panel title="So far"><dl className="grid grid-cols-2 gap-3">{f.info.map(([k, v]) => <div key={k}><dt className="text-muted text-xs">{k}</dt><dd className="text-xl font-extrabold tabular-nums">{v}</dd></div>)}</dl></Panel>}<Panel title="The steps"><ol className="ds-code">{t.code.map((l, i) => <li key={i} data-on={i === f.line}>{l}</li>)}</ol></Panel><Panel title="How it grows"><p className="text-sm"><b>Time:</b> {t.time}</p><p className="mt-1 text-sm"><b>Extra memory:</b> {t.space}</p></Panel></div>
      </div>}
    </div>
  );
}

// ─── Grids and mazes ──────────────────────────────────────────────────────────
const W = 25, H = 17, HOW = [["astar", "A*"], ["dijkstra", "Dijkstra"], ["bfs", "Breadth first"], ["dfs", "Depth first"], ["greedy", "Greedy best first"]], ABOUT = { astar: "A* counts the steps so far and guesses the rest, so it heads for the goal and still finds the shortest way.", dijkstra: "Dijkstra grows evenly by cost. It always finds the cheapest way, but looks at many cells.", bfs: "Breadth first goes ring by ring. It finds the fewest cells, and pays no attention to mud.", dfs: "Depth first follows one way to its end. It finds a way, and rarely a short one.", greedy: "Greedy runs straight for the goal. It is fast, but the way can be longer." };
const WALLS = new Set([4, 5, 6, 7, 8, 9, 10, 11, 12].map((y) => y * W + 12));

export function GridTool({ id }) {
  const mazeTool = id === "maze-generator-visualizer", [wall, setWall] = useState(WALLS), [mud, setMud] = useState(() => new Set()), [ends, setEnds] = useState([8 * W + 4, 8 * W + 20]), [how, setHow] = useState("astar"), [brush, setBrush] = useState("wall"), [way, setWay] = useState("dfs"), [opening, setOpening] = useState(null), [go, setGo] = useState(0), [ran, setRan] = useState(false), hold = useRef(null);
  const res = useMemo(() => (ran && !opening ? gridSearch({ w: W, h: H, wall, mud, from: ends[0], to: ends[1], how }) : null), [ran, opening, wall, mud, ends, how]);
  const n = opening ? opening.length : res ? res.order.length + res.path.length : 0, [at, setAt] = useState(0);
  useEffect(() => { if (at >= n) { if (opening) setOpening(null); return undefined; } const t = setTimeout(() => setAt((i) => i + (opening ? 2 : 1)), opening ? 14 : 16); return () => clearTimeout(t); }, [at, n, go, opening]);
  const carve = useCallback((kind) => { const open = maze(W, H, Math.random, kind), s = new Set(open); setMud(new Set()); setWall(new Set(Array.from({ length: W * H }, (_, i) => i).filter((i) => !s.has(i)))); setEnds([W + 1, (H - 2) * W + W - 2]); setRan(false); setOpening(open); setAt(0); setGo((x) => x + 1); }, []);
  useEffect(() => { if (mazeTool) carve("dfs"); }, [mazeTool, carve]);
  const paint = (i, first) => { if (opening) return; setRan(false); if (first) { const s = ends.indexOf(i); hold.current = s >= 0 ? s : brush === "clear" || (brush === "wall" ? wall : mud).has(i) ? "off" : "on"; if (s >= 0) return; } if (hold.current === null) return; if (typeof hold.current === "number") { if (i !== ends[1 - hold.current] && !wall.has(i)) setEnds((e) => e.map((x, k) => (k === hold.current ? i : x))); return; } if (ends.includes(i)) return; setWall((s) => { const o = new Set(s); if (hold.current === "on" && brush === "wall") o.add(i); else o.delete(i); return o; }); setMud((s) => { const o = new Set(s); if (hold.current === "on" && brush === "mud") o.add(i); else o.delete(i); return o; }); };
  const cellAt = (e) => { const x = document.elementFromPoint(e.clientX, e.clientY)?.dataset?.i; return x === undefined ? null : Number(x); };
  const seen = useMemo(() => new Set(res ? res.order.slice(0, at) : []), [res, at]), path = useMemo(() => new Set(res ? res.path.slice(0, Math.max(0, at - res.order.length)) : []), [res, at]), dug = useMemo(() => (opening ? new Set(opening.slice(0, at)) : null), [opening, at]);
  const kind = (i) => (dug ? (dug.has(i) ? "open" : "wall") : i === ends[0] ? "from" : i === ends[1] ? "to" : path.has(i) ? "path" : wall.has(i) ? "wall" : seen.has(i) && !mud.has(i) ? "seen" : mud.has(i) ? "mud" : "open");
  const start = () => { setRan(true); setAt(0); setGo((x) => x + 1); };
  return (
    <div className="ds grid min-w-0 gap-5">
      <Panel title={mazeTool ? "Make a maze, then solve it" : "Pick a method and draw"}><div className="grid gap-4">{mazeTool && <div className="flex flex-wrap items-end gap-3"><Field label="How to make it"><select className="input" value={way} onChange={(e) => setWay(e.target.value)}><option value="dfs">Long corridors (depth first)</option><option value="prim">Many short ends (Prim)</option></select></Field><button type="button" className="btn btn-soft" disabled={!!opening} onClick={() => carve(way)}><Icon name="refresh" size={16} aria-hidden /> New maze</button></div>}
        <div><p className="mb-1.5 text-sm font-semibold">Method</p><Segmented label="Method" value={how} onChange={(x) => { setHow(x); setRan(false); }} options={HOW.map(([value, label]) => ({ value, label }))} /></div>
        {!mazeTool && <div><p className="mb-1.5 text-sm font-semibold">Draw with</p><Segmented label="Brush" value={brush} onChange={setBrush} options={[{ value: "wall", label: "Wall" }, { value: "mud", label: "Mud (costs 5)" }, { value: "clear", label: "Rubber" }]} /></div>}
        <div className="flex flex-wrap gap-2"><button type="button" className="btn btn-primary" disabled={!!opening} onClick={start}><Icon name="play" size={16} aria-hidden /> Find the way</button>{!mazeTool && <button type="button" className="btn btn-soft" onClick={() => { setWall(new Set()); setMud(new Set()); setRan(false); }}>Clear all</button>}</div></div></Panel>
      <section className="card grid gap-3 p-3 sm:p-5"><div className="ds-grid" style={{ gridTemplateColumns: `repeat(${W}, 1fr)` }} role="img" aria-label="Grid. Drag to draw walls, or drag the green start and the red goal." onPointerDown={(e) => { const i = cellAt(e); if (i !== null) { e.preventDefault(); paint(i, true); } }} onPointerMove={(e) => { if (e.buttons && hold.current !== null) { const i = cellAt(e); if (i !== null) paint(i, false); } }} onPointerUp={() => { hold.current = null; }} onPointerLeave={() => { hold.current = null; }}>{Array.from({ length: W * H }, (_, i) => <i key={i} data-i={i} data-c={kind(i)} />)}</div>
        <p className="text-sm font-semibold" aria-live="polite">{opening ? "Digging the maze..." : !res ? "Green is the start and red is the goal. Drag them to move them." : at < n ? "Searching..." : res.path.length ? `Looked at ${res.order.length} cells. The way is ${res.path.length - 1} steps long and costs ${res.cost}.` : `Looked at ${res.order.length} cells. There is no way through.`}</p><p className="text-muted text-sm">{ABOUT[how]}</p></section>
    </div>
  );
}

export function BigOChart() {
  const [n, setN] = useState(16), [hot, setHot] = useState(4), C = ["#16a34a", "#0891b2", "#2563eb", "#7c3aed", "#ea580c", "#dc2626", "#831843"], TOP = 200, y = (v) => 210 - (190 * Math.min(v, TOP * 1.05)) / TOP, fmt = (x) => (x < 1e6 ? Math.round(x).toLocaleString("en-US") : x < 1e15 ? `${(x / 10 ** (3 * Math.floor(Math.log10(x) / 3))).toFixed(1)} ${["", "", "million", "billion", "trillion"][Math.floor(Math.log10(x) / 3)]}` : `about 10^${Math.floor(Math.log10(x))}`);
  return (
    <div className="ds grid gap-5"><Panel title="How the work grows with the size"><svg viewBox="0 0 340 235" className="ds-svg" role="img" aria-label="Lines for seven kinds of growth"><path d="M30 10V210H330" fill="none" stroke="var(--line-strong, #94a3b8)" />{BIG_O.map((b, i) => <path key={b.o} d={`M${Array.from({ length: 101 }, (_, k) => { const x = 1 + (k / 100) * 19; return `${(30 + (k / 100) * 295).toFixed(1)} ${y(b.f(b.o === "O(n!)" ? Math.max(1, x) : x)).toFixed(1)}`; }).join("L")}`} fill="none" stroke={C[i]} strokeWidth={hot === i ? 4 : 1.8} opacity={hot === i ? 1 : 0.55} />)}<line x1={30 + ((Math.min(n, 20) - 1) / 19) * 295} x2={30 + ((Math.min(n, 20) - 1) / 19) * 295} y1="10" y2="210" stroke="var(--fg)" strokeDasharray="3 4" /><text x="180" y="230" textAnchor="middle" fontSize="11" fill="var(--muted)">size n</text><text x="34" y="18" fontSize="11" fill="var(--muted)">steps</text></svg><div className="mt-3"><p className="mb-1 text-sm font-semibold">Size n</p><Slider value={n} min={1} max={100} onChange={setN} /></div></Panel>
      <ul className="grid gap-2">{BIG_O.map((b, i) => <li key={b.o}><button type="button" aria-pressed={hot === i} onClick={() => setHot(i)} className="card flex w-full flex-wrap items-center gap-x-4 gap-y-1 p-3 text-start" style={hot === i ? { borderColor: C[i] } : undefined}><i className="h-4 w-4 rounded" style={{ background: C[i] }} /><b className="w-24">{b.o}</b><span className="w-28 text-sm">{b.name}</span><span className="text-sm font-bold tabular-nums">{fmt(b.f(n))} steps</span><span className="text-muted basis-full text-sm">{b.eg}</span></button></li>)}</ul></div>
  );
}
