"use client";

// The land tools: a converter that knows each state's sizes, and calculators for plots, prices, shares and areas written
// in steps. Sizes and sums are in lib/qubit/land.js.
import { useEffect, useState } from "react";
import "../niche_tools/niche.css";
import "./land.css";
import Icon from "@/components/Icon";
import { LAND_PAIRS, LAND_STATES } from "@/lib/qubit-tools-land.js";
import * as L from "@/lib/qubit/land.js";
import { CopyButton, ErrorNote, Field, Panel, Toggle } from "../../kit.jsx";

const { NAMES, REGIONS, neat, region, unitsOf, word } = L;
const Num = ({ label, value, set, ...rest }) => <Field label={label}><input className="input" type="number" min="0" step="any" inputMode="decimal" value={value} onChange={(e) => set(e.target.value)} {...rest} /></Field>;
const Pick = ({ label, value, set, options }) => <Field label={label}><select className="input" value={value} onChange={(e) => set(e.target.value)}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></Field>;
const Place = ({ value, set, places = REGIONS.map((r) => r.id), label = "State or region" }) => (places.length > 1 ? <Pick label={label} value={value} set={set} options={places.map((id) => [id, region(id).name])} /> : null);
const Units = ({ r, ...rest }) => <Pick options={unitsOf(r).map((k) => [k, NAMES[k]])} {...rest} />;
const attempt = (fn) => { try { return [fn(), ""]; } catch (e) { return [null, e.message]; } };
const amount = (x, k) => `${neat(x)} ${word(k, x)}`;
const Note = ({ r }) => <p className="ld-note"><Icon name="info" size={16} /><span><b>{r.name}.</b> {r.note} Sizes can differ by district, so check the record before you buy or sell.</span></p>;
// The place someone chose last is kept, so they do not have to choose it on every page.
function usePlace(first, places) {
  const [p, setP] = useState(first);
  useEffect(() => { try { const k = localStorage.getItem("qt-land"); if (k && region(k) && places.includes(k)) setP(k); } catch { /* no storage */ } }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return [p, (k) => { setP(k); try { localStorage.setItem("qt-land", k); } catch { /* works for this visit */ } }];
}

/** An area in every unit of a place. */
function Every({ sqft, r, skip }) {
  return <div className="ld-grid">{unitsOf(r).filter((k) => k !== skip).map((k) => <div key={k} data-local={r.local.includes(k) || undefined}><span>{NAMES[k]}</span><b>{neat(sqft / r.units[k])}</b></div>)}</div>;
}

function Converter({ from: from0 = "bigha", to: to0 = "acre", place: place0 = "up", places = REGIONS.map((r) => r.id), pair = false }) {
  const [place, setPlace] = usePlace(place0, places), [x, setX] = useState("1"), [from, setFrom] = useState(from0), [to, setTo] = useState(to0);
  const r = region(place), has = (k, other) => (r.units[k] ? k : other), f = has(from, L.usual(r)), t = has(to, "acre"), n = Number(x), ok = x !== "" && n >= 0;
  const out = L.convert(n, f, t, r), rows = [1, 2, 3, 5, 10, 20, 25, 50, 100];
  return (
    <>
      <div className="nx-ask"><Place value={place} set={setPlace} places={places} /><Num label="Area" value={x} set={setX} /><Units label="From" r={r} value={f} set={setFrom} /><Units label="To" r={r} value={t} set={setTo} /></div>
      <button type="button" className="btn btn-soft justify-self-start" onClick={() => { setFrom(t); setTo(f); }}><Icon name="refresh" size={16} /> Swap</button>
      {!ok ? <ErrorNote>Type an area of zero or more.</ErrorNote> : (
        <Panel title={`${amount(n, f)} is`} out><div className="grid gap-4"><div className="nx-row items-center"><p className="nx-big flex-1">{amount(out, t)}</p><CopyButton text={`${amount(n, f)} = ${amount(out, t)} (${r.name})`} /></div><p className="text-muted text-sm">1 {word(f, 1)} = {amount(L.convert(1, f, t, r), t)}</p><Every sqft={n * r.units[f]} r={r} skip={f} /></div></Panel>
      )}
      <Note r={r} />
      {pair && <table className="qt-table w-full text-left text-sm"><thead><tr><th className="py-1.5">{NAMES[f]}</th><th>{NAMES[t]}</th></tr></thead><tbody>{rows.map((k) => <tr key={k}><td className="py-1.5">{k}</td><td className="tabular-nums">{neat(L.convert(k, f, t, r))}</td></tr>)}</tbody></table>}
    </>
  );
}
// For a pair, only places that have both units are offered.
const PairPage = ({ id }) => { const p = LAND_PAIRS.find((x) => x.id === id), fits = REGIONS.filter((r) => r.units[p.from] && r.units[p.to] && (r.local.includes(p.from) || r.local.includes(p.to))).map((r) => r.id); return <Converter {...p} places={fits.includes(p.place) ? fits : [p.place]} pair />; };
const StatePage = ({ id }) => { const s = LAND_STATES.find((x) => x.id === id); return <Converter from="bigha" to="acre" place={s.places[0]} places={s.places} pair />; };

function Plot() {
  const [place, setPlace] = usePlace("up", REGIONS.map((r) => r.id)), [shape, setShape] = useState("four"), [u, setU] = useState("ft"), [s, setS] = useState({ a: "120", b: "80", c: "110", d: "90", e: "145" }), r = region(place), k = L.LENGTHS[u][1];
  const v = (x, name) => { const n = Number(s[x]); if (!(n > 0)) throw new Error(`Type ${name}.`); return n; };
  const [out, error] = attempt(() => {
    if (shape === "rect") { const a = v("a", "the length"), b = v("b", "the width"); return { area: a * b, exact: true, corners: [[0, 0], [a, 0], [a, b], [0, b]] }; }
    if (shape === "three") { const a = v("a", "side A"), b = v("b", "side B"), c = v("c", "side C"), area = L.threeSides(a, b, c), x = (a * a + c * c - b * b) / (2 * a); return { area, exact: true, corners: [[0, 0], [a, 0], [x, (-2 * area) / a]] }; }
    return L.fourSides(v("a", "side A"), v("b", "side B"), v("c", "side C"), v("d", "side D"), s.e === "" ? 0 : v("e", "the diagonal"));
  });
  const main = out && L.mainUnit(out.area * k * k, r);
  const box = (x, label) => <Num key={x} label={label} value={s[x]} set={(y) => setS((o) => ({ ...o, [x]: y }))} />;
  const pts = out?.corners, xs = pts?.map((p) => p[0]), ys = pts?.map((p) => p[1]), size = pts && Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)), at = (p) => [40 + ((p[0] - Math.min(...xs)) / size) * 240, 30 + ((p[1] - Math.min(...ys)) / size) * 240];
  return (
    <>
      <div className="nx-ask"><Pick label="Shape" value={shape} set={setShape} options={[["four", "Four uneven sides"], ["rect", "Rectangle"], ["three", "Triangle"]]} /><Pick label="Measured in" value={u} set={setU} options={["ft", "m", "gaj", "hath", "karam", "gatha", "jarib", "link", "chain", "rod"].map((x) => [x, L.LENGTHS[x][0]])} /><Place value={place} set={setPlace} label="Show the area for" /></div>
      <div className="nx-ask">{shape === "rect" ? [box("a", "Length"), box("b", "Width")] : shape === "three" ? [box("a", "Side A"), box("b", "Side B"), box("c", "Side C")] : [box("a", "Side A"), box("b", "Side B, next to A"), box("c", "Side C, next to B"), box("d", "Side D, back to the start"), box("e", "Diagonal, start of A to end of B (best to have)")]}</div>
      <ErrorNote>{error}</ErrorNote>
      {out && <Panel title="Area of the plot" out><div className="ld-two">{pts && <svg viewBox="0 0 320 300" role="img" aria-label="The plot, drawn to scale">{shape === "four" && <line x1={at(pts[0])[0]} y1={at(pts[0])[1]} x2={at(pts[2])[0]} y2={at(pts[2])[1]} stroke="currentColor" strokeOpacity=".4" strokeDasharray="6 5" />}<polygon points={pts.map(at).join(" ")} fill="var(--tool)" fillOpacity=".2" stroke="var(--tool)" strokeWidth="3" strokeLinejoin="round" />{pts.map((p, i) => { const a = at(p), b = at(pts[(i + 1) % pts.length]); return <text key={i} x={(a[0] + b[0]) / 2} y={(a[1] + b[1]) / 2 + 5} textAnchor="middle" fontSize="15" fontWeight="800" fill="currentColor" stroke="var(--surface)" strokeWidth="5" paintOrder="stroke">{"ABCD"[i]}</text>; })}</svg>}<div className="grid content-start gap-3"><p className="nx-big">{amount((out.area * k * k) / r.units[main], main)}</p><p>{amount(out.area * k * k, "sqft")}</p>{!out.exact && <ErrorNote>Without a diagonal this is only an estimate. The true area cannot be more than {amount(out.most * k * k, "sqft")}, and is less if the plot leans.</ErrorNote>}</div></div><Every sqft={out.area * k * k} r={r} /></Panel>}
      <Note r={r} />
    </>
  );
}

function Price() {
  const [place, setPlace] = usePlace("up", REGIONS.map((r) => r.id)), [price, setPrice] = useState("2500000"), [per, setPer] = useState("bigha"), [area, setArea] = useState("2"), [unit, setUnit] = useState("bigha"), [cur, setCur] = useState("₹");
  const r = region(place), p = r.units[per] ? per : "acre", a = r.units[unit] ? unit : "acre", each = Number(price) / r.units[p], money = (x) => `${cur}${x.toLocaleString(cur === "₹" ? "en-IN" : "en-US", { maximumFractionDigits: x < 1000 ? 2 : 0 })}`;
  const total = Number(area) * r.units[a] * each, big = cur === "₹" && total >= 1e5 ? ` (${neat(Math.round(total / (total >= 1e7 ? 1e5 : 1e3)) / 100)} ${total >= 1e7 ? "crore" : "lakh"})` : "";
  return (
    <>
      <div className="nx-ask"><Place value={place} set={setPlace} /><Pick label="Money" value={cur} set={setCur} options={["₹", "$", "£", "€", "৳", "Rs "].map((x) => [x, x])} /><Num label="Price" value={price} set={setPrice} /><Units label="For each" r={r} value={p} set={setPer} /><Num label="Area to buy or sell" value={area} set={setArea} /><Units label="Area is in" r={r} value={a} set={setUnit} /></div>
      {!(each > 0) ? <ErrorNote>Type a price above zero.</ErrorNote> : <Panel title="The same price in other units" out><div className="grid gap-4">{total > 0 && <p><span className="text-muted">{amount(Number(area), a)} comes to</span><br /><b className="nx-big">{money(total)}</b>{big}</p>}<div className="ld-grid">{unitsOf(r).map((k) => <div key={k} data-local={r.local.includes(k) || undefined}><span>Per {word(k, 1)}</span><b>{money(each * r.units[k])}</b></div>)}</div></div></Panel>}
      <Note r={r} />
    </>
  );
}

function Shares() {
  const [place, setPlace] = usePlace("up", REGIONS.map((r) => r.id)), [area, setArea] = useState("5"), [unit, setUnit] = useState("bigha"), [rows, setRows] = useState([["Asha", "1/3"], ["Ben", "1/3"], ["Chloe", "1/6"], ["Dev", "1/6"]]);
  const r = region(place), u = r.units[unit] ? unit : "acre", whole = Number(area) * r.units[u], set = (i, k, x) => setRows((l) => l.map((y, j) => (j === i ? y.map((z, m) => (m === k ? x : z)) : y)));
  const [out, error] = attempt(() => {
    if (!(whole > 0)) throw new Error("Type the whole area.");
    const s = rows.filter((x) => x[1].trim()).map(([name, t]) => ({ name, t, n: L.share(t) })), sum = s.reduce((a, x) => a + x.n, 0);
    if (!(sum > 0)) throw new Error("Give at least one person a share.");
    // Plain whole numbers are parts of their own total. Fractions and percentages are parts of the whole land.
    const parts = s.every((x) => /^\d+$/.test(x.t.trim())), of = parts ? sum : 1;
    if (!parts && sum > 1 + 1e-6) throw new Error(`The shares add up to ${neat(sum * 100)}%, which is more than the whole.`);
    return { list: s.map((x) => ({ ...x, part: x.n / of })), rest: parts ? 0 : Math.max(0, 1 - sum) };
  });
  const hue = (i) => `hsl(${(i * 67 + 140) % 360} 55% 45%)`;
  return (
    <>
      <div className="nx-ask"><Place value={place} set={setPlace} /><Num label="Whole area" value={area} set={setArea} /><Units label="In" r={r} value={u} set={setUnit} /></div>
      <div className="grid gap-2">{rows.map(([n, t], i) => <div key={i} className="nx-row nx-item"><Field label="Name"><input className="input" value={n} onChange={(e) => set(i, 0, e.target.value)} /></Field><Field label="Share, such as 1/3, 25% or 2"><input className="input" value={t} onChange={(e) => set(i, 1, e.target.value)} /></Field><button type="button" className="btn-icon" aria-label={`Remove ${n || "person"}`} onClick={() => setRows((l) => l.filter((_, j) => j !== i))}><Icon name="x" size={16} /></button></div>)}<button type="button" className="btn btn-soft justify-self-start" onClick={() => setRows((l) => [...l, ["", ""]])}>+ Add a person</button></div>
      <ErrorNote>{error}</ErrorNote>
      {out && <Panel title="Each share" out><div className="grid gap-4"><div className="ld-bar">{out.list.map((x, i) => <i key={i} style={{ width: `${x.part * 100}%`, background: hue(i) }} title={x.name} />)}</div><div className="overflow-x-auto"><table className="qt-table w-full text-left text-sm"><thead><tr><th className="py-1.5 pr-3">Name</th><th className="pr-3">Share</th><th className="pr-3">{NAMES[u]}</th><th className="pr-3">Acres</th><th>Square feet</th></tr></thead><tbody>{[...out.list, ...(out.rest > 1e-6 ? [{ name: "Not given to anyone", part: out.rest }] : [])].map((x, i) => <tr key={i}><td className="py-1.5 pr-3 font-semibold">{x.name || `Person ${i + 1}`}</td><td className="pr-3">{neat(Math.round(x.part * 1e4) / 100)}%</td><td className="pr-3 tabular-nums">{neat((x.part * whole) / r.units[u])}</td><td className="pr-3 tabular-nums">{neat((x.part * whole) / L.ACRE)}</td><td className="tabular-nums">{neat(x.part * whole)}</td></tr>)}</tbody></table></div></div></Panel>}
      <Note r={r} />
    </>
  );
}

function Chart() {
  const [u, setU] = useState("sqft"), list = REGIONS.filter((r) => r.units.bigha).sort((a, b) => b.units.bigha - a.units.bigha), top = list[0].units.bigha;
  return (
    <>
      <div className="nx-ask"><Pick label="Show one bigha in" value={u} set={setU} options={["sqft", "gaj", "sqm", "acre", "hectare", "decimal"].map((k) => [k, NAMES[k]])} /></div>
      <Panel title={`One bigha in ${word(u)}`} out><div className="ld-bars">{list.map((r) => { const page = LAND_STATES.find((s) => s.places.includes(r.id)); return <div key={r.id}>{page ? <a className="qt-link" href={`/${page.id}`}>{r.name}</a> : <span>{r.name}</span>}<i><b style={{ width: `${(r.units.bigha / top) * 100}%` }} /></i><em>{neat(r.units.bigha / r.units[u])}</em></div>; })}</div></Panel>
      <p className="text-muted text-sm">These are the sizes in common use. Districts can differ, so check your own land record.</p>
    </>
  );
}

const THINGS = [["Tennis court", 2808, "#0ea5e9"], ["Cricket pitch strip", 660, "#f59e0b"], ["Football pitch", 7140 / L.SQM, "#22c55e"], ["One acre", L.ACRE, "#a855f7"], ["One hectare", 10000 / L.SQM, "#ec4899"]];
function Visual() {
  const [place, setPlace] = usePlace("up", REGIONS.map((r) => r.id)), [x, setX] = useState("1"), [unit, setUnit] = useState("bigha"), r = region(place), u = r.units[unit] ? unit : "acre", sq = Number(x) * r.units[u], ok = sq > 0;
  const all = ok ? [["Your land", sq, "var(--tool)"], ...THINGS] : [], top = Math.sqrt(Math.max(1, ...all.map((a) => a[1])));
  return (
    <>
      <div className="nx-ask"><Place value={place} set={setPlace} /><Num label="Area" value={x} set={setX} /><Units label="Unit" r={r} value={u} set={setUnit} /></div>
      {!ok ? <ErrorNote>Type an area above zero.</ErrorNote> : <Panel title={amount(Number(x), u)} out><div className="grid gap-4"><p>As a square it is <b>{neat(Math.round(Math.sqrt(sq) * 10) / 10)} feet</b> ({neat(Math.round(Math.sqrt(sq) * 3.048) / 10)} metres) on each side.</p><div className="ld-squares">{all.map(([n, a, tone]) => <div key={n}><i style={{ width: `${Math.max(1.5, (Math.sqrt(a) / top) * 100)}%`, background: tone }} /><b>{n}</b>{n !== "Your land" && <span>{neat(Math.round((sq / a) * 100) / 100)} would fit in your land</span>}</div>)}</div></div></Panel>}
    </>
  );
}

function Lengths() {
  const [x, setX] = useState("1"), [u, setU] = useState("karam"), n = Number(x), ok = x !== "" && n >= 0;
  return (
    <>
      <div className="nx-ask"><Num label="Length" value={x} set={setX} /><Pick label="Unit" value={u} set={setU} options={Object.entries(L.LENGTHS).map(([k, l]) => [k, l[0]])} /></div>
      {!ok ? <ErrorNote>Type a length of zero or more.</ErrorNote> : <Panel title="The same length" out><div className="ld-grid">{Object.entries(L.LENGTHS).filter(([k]) => k !== u).map(([k, [name, ft]]) => <div key={k}><span>{name}</span><b>{neat((n * L.LENGTHS[u][1]) / ft)}</b></div>)}</div></Panel>}
      <p className="text-muted text-sm">Karam, gatha and jarib have local versions. The sizes used are shown with each name.</p>
    </>
  );
}

function Steps({ id }) {
  const s = L.STEPS[id], [place, setPlace] = usePlace(s.places[0], s.places), empty = () => ({ minus: false, parts: s.units.map(() => "") });
  const [rows, setRows] = useState([{ minus: false, parts: s.units.map((_, i) => ["3", "12", "5", "2"][i]) }, { minus: false, parts: s.units.map((_, i) => ["1", "15", "8", "1"][i]) }]), r = region(place);
  const set = (i, x) => setRows((l) => l.map((y, j) => (j === i ? { ...y, ...x } : y)));
  const small = rows.reduce((a, x) => a + (x.minus ? -1 : 1) * L.toSmall(x.parts, s.per), 0), total = L.toSteps(small, s.per), sqft = small * r.units[s.units.at(-1)], say = total.map((n, i) => `${neat(n)} ${word(s.units[i], n)}`).join(" ");
  return (
    <>
      <div className="nx-ask"><Place value={place} set={setPlace} places={s.places} /></div>
      <div className="grid gap-2">{rows.map((x, i) => <div key={i} className="nx-row nx-item"><button type="button" className="btn btn-soft" aria-label={x.minus ? "Taken away. Press to add" : "Added. Press to take away"} onClick={() => set(i, { minus: !x.minus })}>{x.minus ? "−" : "+"}</button>{s.units.map((u, k) => <Num key={u} label={NAMES[u].split(" (")[0]} value={x.parts[k]} set={(v) => set(i, { parts: x.parts.map((p, j) => (j === k ? v : p)) })} />)}<button type="button" className="btn-icon" aria-label={`Remove line ${i + 1}`} onClick={() => setRows((l) => (l.length > 1 ? l.filter((_, j) => j !== i) : [empty()]))}><Icon name="x" size={16} /></button></div>)}<button type="button" className="btn btn-soft justify-self-start" onClick={() => setRows((l) => [...l, empty()])}>+ Add a line</button></div>
      {small < 0 ? <ErrorNote>You have taken away more land than there is, by {say}.</ErrorNote> : <Panel title="Total" out><div className="grid gap-4"><div className="nx-row items-center"><p className="nx-big flex-1">{say}</p><CopyButton text={say} /></div><Every sqft={sqft} r={r} /></div></Panel>}
      <Note r={r} />
    </>
  );
}

function Aliquot() {
  const [text, setText] = useState("NE1/4 of the SW1/4"), [grid, setGrid] = useState(true), [out, error] = attempt(() => L.aliquot(text)), S = 280;
  return (
    <>
      <Field label="Description, as in the deed" hint="One piece at a time, such as N1/2 of the NW1/4"><input className="input" value={text} onChange={(e) => setText(e.target.value)} /></Field>
      <ErrorNote>{error}</ErrorNote>
      {out && <Panel title="In a standard section" out><div className="ld-two"><svg viewBox="-14 -20 308 312" role="img" aria-label="The part shaded in a one mile square section"><rect width={S} height={S} fill="none" stroke="currentColor" strokeWidth="2.5" />{grid && [1, 2, 3].map((i) => <g key={i} stroke="currentColor" strokeOpacity={i === 2 ? 0.6 : 0.25}><line x1={(S / 4) * i} x2={(S / 4) * i} y2={S} /><line y1={(S / 4) * i} y2={(S / 4) * i} x2={S} /></g>)}<rect x={out.box[0] * S} y={out.box[1] * S} width={out.box[2] * S} height={out.box[3] * S} fill="var(--tool)" fillOpacity=".45" stroke="var(--tool)" strokeWidth="2" /><text x={S / 2} y="-6" textAnchor="middle" fontSize="13" fontWeight="800" fill="currentColor">N</text></svg><div className="grid content-start gap-3"><p className="nx-big">{neat(out.acres)} acres</p><p>{neat(out.box[2] * 5280)} by {neat(out.box[3] * 5280)} feet</p><Toggle checked={grid} onChange={setGrid}>Show the 40 acre squares</Toggle><p className="text-muted text-sm">For a section of exactly 640 acres. The recorded acreage in the deed or plat comes first.</p></div></div></Panel>}
    </>
  );
}

const OWN = {
  "indian-land-unit-converter": () => <Converter places={REGIONS.filter((r) => !["britain", "usa"].includes(r.id)).map((r) => r.id)} />, "land-plot-area-calculator": Plot, "land-price-per-unit-calculator": Price, "land-share-calculator": Shares, "bigha-size-by-state-chart": Chart, "land-size-visualizer": Visual, "land-length-unit-converter": Lengths,
  "british-land-unit-converter": () => <Converter from="acre" to="perch" place="britain" places={["britain"]} />, "american-land-unit-converter": () => <Converter from="section" to="acre" place="usa" places={["usa"]} />, "aliquot-parts-acreage-calculator": Aliquot,
};
export const screenOf = (id) => OWN[id] || (L.STEPS[id] ? Steps : LAND_STATES.some((s) => s.id === id) ? StatePage : LAND_PAIRS.some((p) => p.id === id) ? PairPage : null);
export default function LandTool({ id }) { const Screen = screenOf(id); return <div className="nx"><Screen key={id} id={id} /></div>; }
