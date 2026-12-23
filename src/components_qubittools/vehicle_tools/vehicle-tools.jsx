"use client";

import { useEffect, useMemo, useState } from "react";
import CreatorTool, { csvOf } from "../more_tools/creator/CreatorTool";
import { ErrorNote, Field, Panel, Segmented } from "../kit.jsx";
import { saveBlob } from "../utils.js";
import { LIGHTS, SIGNS, SIGN_KINDS } from "@/lib/qubit/road-signs.js";
import { DashLight, RoadSign } from "./RoadSign.jsx";
import { VEHICLE } from "./vehicle-specs.js";
import "../keyboard_tools/keyboard.css";
import "./vehicle.css";

export default function VehicleTool({ id }) { return <CreatorTool key={id} spec={VEHICLE[id]} />; }

const TONES = { red: "Stop", amber: "Soon", green: "Information", blue: "Information" };
export function DashboardLights() {
  const [q, setQ] = useState(""), [tone, setTone] = useState("all"), [open, setOpen] = useState("engine"), l = LIGHTS.find((x) => x.id === open), list = LIGHTS.filter((x) => (tone === "all" || (tone === "green" ? /green|blue/.test(x.tone) : x.tone === tone)) && (!q.trim() || `${x.name} ${x.means}`.toLowerCase().includes(q.trim().toLowerCase())));
  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-end gap-4"><Segmented label="Colour" value={tone} onChange={setTone} options={[["all", "All"], ["red", "Red: stop"], ["amber", "Amber: soon"], ["green", "Green and blue"]].map(([value, label]) => ({ value, label }))} /><input className="input max-w-60" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search a light" aria-label="Search a light" /></div>
      <div className="dl-panel">{list.length ? list.map((x) => <button key={x.id} type="button" className="dl-lamp" aria-pressed={x.id === open} onClick={() => setOpen(x.id)}><DashLight id={x.id} /><span>{x.name}</span></button>) : <p>No light by that name.</p>}</div>
      <section className="card grid items-center gap-5 p-5 sm:grid-cols-[8rem_1fr]" aria-live="polite"><div className="dl-big"><DashLight id={l.id} /></div><div><p className="dl-tag" data-t={l.tone}>{TONES[l.tone]}</p><h2 className="mt-2 text-2xl font-extrabold">{l.name}</h2><p className="mt-1">{l.means}</p><p className="mt-2 font-semibold">{l.act}</p></div></section>
      <p className="text-muted text-sm">Symbols differ a little between makes. At start-up all lights come on for a few seconds: that is their self-test. The handbook of your car has the last word.</p>
    </div>
  );
}
export function RoadSigns() {
  const [kind, setKind] = useState("all"), [q, setQ] = useState(""), list = SIGNS.filter((s) => (kind === "all" || s.kind === kind) && (!q.trim() || `${s.name} ${s.means}`.toLowerCase().includes(q.trim().toLowerCase())));
  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-end gap-4"><Segmented label="Kind" value={kind} onChange={setKind} options={[{ value: "all", label: "All" }, ...Object.entries(SIGN_KINDS).map(([value, [label]]) => ({ value, label }))]} /><input className="input max-w-60" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search a sign" aria-label="Search a sign" /></div>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{list.map((s) => <li key={s.id} className="rs-card card grid grid-cols-[5.5rem_1fr] items-center gap-4 p-4"><RoadSign id={s.id} /><div><h3 className="font-bold">{s.name}</h3><p className="mt-0.5 text-sm">{s.means}</p><p className="text-muted mt-1 text-sm">{s.tip}</p></div></li>)}</ul>
      {!list.length && <p>No sign by that name.</p>}
      <div className="flex flex-wrap items-center gap-4"><a className="btn btn-primary" href="/road-sign-quiz">Test yourself</a><p className="text-muted text-sm">Signs of this family are used in India, Britain, Europe and much of the world. The USA uses yellow diamonds for warnings.</p></div>
    </div>
  );
}

const KEY = "qubit-fuel-log", EMPTY = { day: "", km: "", litres: "", paid: "", full: true };
/** Litres for the way between two full tanks, the only fair way to work out what a car uses. */
export function fuelRows(log) {
  const l = [...log].sort((a, b) => a.km - b.km); let sum = 0, from = null;
  return l.map((x, i) => { if (i) sum += x.litres; const r = { ...x, way: i ? x.km - l[i - 1].km : 0, kml: null }; if (x.full) { if (from != null && x.km > from && sum) r.kml = (x.km - from) / sum; from = x.km; sum = 0; } return r; });
}
export function FuelLog() {
  const [log, setLog] = useState([]), [ready, setReady] = useState(false), [v, setV] = useState(EMPTY), [err, setErr] = useState("");
  useEffect(() => { try { const l = JSON.parse(localStorage.getItem(KEY) || "[]"); if (Array.isArray(l)) setLog(l.filter((x) => x && Number.isFinite(x.km) && Number.isFinite(x.litres))); } catch { /* nothing kept */ } setV((o) => ({ ...o, day: new Date().toLocaleDateString("en-CA") })); setReady(true); }, []);
  useEffect(() => { if (ready) try { localStorage.setItem(KEY, JSON.stringify(log)); } catch { /* the browser does not keep it */ } }, [log, ready]);
  const rows = useMemo(() => fuelRows(log), [log]), good = rows.filter((r) => r.kml), paid = rows.reduce((s, r) => s + (r.paid || 0), 0), way = rows.length > 1 ? rows.at(-1).km - rows[0].km : 0, mean = good.length ? good.reduce((s, r) => s + r.kml, 0) / good.length : 0, most = Math.max(1, ...good.map((r) => r.kml));
  const add = (e) => { e.preventDefault(); const km = Number(v.km), litres = Number(v.litres), p = Number(v.paid || 0); if (!(km > 0) || !(litres > 0) || !(p >= 0) || !v.day) { setErr("Write the date, the kilometres on the clock and the litres."); return; } if (log.some((x) => x.km === km)) { setErr("There is already an entry at these kilometres."); return; } setErr(""); setLog([...log, { day: v.day, km, litres, paid: p, full: v.full }]); setV({ ...EMPTY, day: v.day }); };
  const demo = () => setLog([["2026-09-02", 41200, 32, 3328], ["2026-09-20", 41712, 31.4, 3265], ["2026-10-11", 42198, 30.2, 3141], ["2026-11-03", 42731, 32.6, 3390], ["2026-11-28", 43190, 29.8, 3099]].map(([day, km, litres, p]) => ({ day, km, litres, paid: p, full: true })));
  const set = (k) => (e) => setV({ ...v, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }), n1 = (x) => x.toLocaleString("en-IN", { maximumFractionDigits: 1 });
  return (
    <div className="grid gap-5">
      <form className="card grid items-end gap-4 p-5 sm:grid-cols-5" onSubmit={add}><Field label="Date"><input type="date" className="input" value={v.day} onChange={set("day")} /></Field><Field label="Kilometres on the clock"><input className="input" inputMode="decimal" value={v.km} onChange={set("km")} /></Field><Field label="Litres"><input className="input" inputMode="decimal" value={v.litres} onChange={set("litres")} /></Field><Field label="Paid"><input className="input" inputMode="decimal" value={v.paid} onChange={set("paid")} /></Field><div className="grid gap-2"><label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={v.full} onChange={set("full")} className="h-5 w-5 accent-[var(--tool)]" />Filled to the top</label><button type="submit" className="btn btn-primary">Add</button></div></form>
      <ErrorNote>{err}</ErrorNote>
      {rows.length ? <>
        <div className="ty-stats">{[[good.length ? `${n1(mean)} km/l` : "needs 2 full tanks", "average"], [good.length ? `${n1(100 / mean)} l` : "", "for 100 km"], [way ? (paid / way).toFixed(2) : "", "paid for each km"], [Math.round(paid).toLocaleString("en-IN"), "paid in all"]].filter((x) => x[0] !== "").map(([a, b]) => <div key={b}><b>{a}</b><span>{b}</span></div>)}</div>
        {good.length > 1 && <Panel title="Kilometres for each litre"><div className="fl-bars">{good.map((r, i) => <div key={r.km} style={{ "--h": `${(100 * r.kml) / most}%`, "--i": i }}><i /><b>{n1(r.kml)}</b><small>{r.day.slice(5)}</small></div>)}</div></Panel>}
        <Panel title="Your fill-ups"><div className="overflow-x-auto"><table className="w-full min-w-[34rem] text-sm"><thead><tr className="text-left">{["Date", "Km", "Way", "Litres", "Paid", "Km/l", ""].map((h) => <th key={h} className="py-2 pr-3">{h}</th>)}</tr></thead><tbody>{[...rows].reverse().map((r) => <tr key={r.km} className="border-t border-[var(--line)] tabular-nums"><td className="py-2 pr-3">{r.day}</td><td className="pr-3">{r.km.toLocaleString("en-IN")}</td><td className="pr-3">{r.way || ""}</td><td className="pr-3">{r.litres}{r.full ? "" : " (part)"}</td><td className="pr-3">{r.paid || ""}</td><td className="pr-3 font-bold">{r.kml ? n1(r.kml) : ""}</td><td><button type="button" className="btn btn-ghost btn-sm" aria-label={`Remove the entry at ${r.km} km`} onClick={() => setLog(log.filter((x) => x.km !== r.km))}>Remove</button></td></tr>)}</tbody></table></div>
          <button type="button" className="btn btn-soft btn-sm mt-4" onClick={() => saveBlob(new Blob(["\ufeff", csvOf(["Date", "Km", "Litres", "Paid", "Full tank", "Km per litre"], rows.map((r) => [r.day, r.km, r.litres, r.paid, r.full ? "yes" : "no", r.kml ? r.kml.toFixed(2) : ""]))], { type: "text/csv" }), "fuel-log.csv")}>Save as CSV</button></Panel>
      </> : <p className="text-muted">No entries yet. Add your next fill-up, or <button type="button" className="qt-link" onClick={demo}>see it with sample entries</button>.</p>}
      <p className="text-muted text-sm">The log stays in this browser on this device. Save a CSV now and then, because clearing the browser removes it.</p>
    </div>
  );
}
