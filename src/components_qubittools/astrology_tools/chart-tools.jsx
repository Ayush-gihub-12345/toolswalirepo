"use client";

import { useMemo, useState } from "react";
import { ErrorNote, Field, Panel, Toggle } from "../kit.jsx";
import { Result } from "../statistics_tools/prob-kit.jsx";
import { PlacePicker } from "../calendar_tools/calendar-tools.jsx";
import { PLACES, defaultPlaceFor, daysInMonth } from "@/lib/qubit/calendars.js";
import { instantAt, localParts } from "@/lib/qubit/ephem.js";
import { WEST } from "@/lib/qubit/charts-west.js";
import { VEDIC } from "@/lib/qubit/charts-vedic.js";
import { CHINA } from "@/lib/qubit/charts-china.js";
import { MATRIX } from "@/lib/qubit/destiny-matrix.js";
import { YEARLY } from "@/lib/qubit/charts-year.js";
import { PANCHANG_DATES } from "@/lib/qubit/panchang-day.js";
import { focusYear } from "@/lib/qubit/horoscope.js";
import { Kundli, Star, Wheel } from "./chart-plots.jsx";
import { TarotFan } from "../tarot_tools/TarotCard.jsx";

// One screen for every chart calculator. lib/qubit/charts-*.js says what each one asks for and works out the answer;
// this file draws the form and the result. Birth details never leave this browser.
export const CHARTS = { ...WEST, ...VEDIC, ...CHINA, ...MATRIX, ...YEARLY, ...PANCHANG_DATES };

const two = (n) => String(n).padStart(2, "0"), iso = (p) => `${String(p.y).padStart(4, "0")}-${two(p.m)}-${two(p.d)}`;
const readDate = (s, what = "date") => { const [y, m, d] = String(s).split("-").map(Number); if (!(y && m && d) || d > daysInMonth(y, m)) throw new Error(`Enter a full ${what}.`); if (y < 1800 || y > 2199) throw new Error("Use a year from 1800 to 2199."); return { y, m, d }; };
const home = () => { try { return defaultPlaceFor(Intl.DateTimeFormat().resolvedOptions().timeZone); } catch { return PLACES[0]; } };
const SAMPLE = [{ date: "1990-03-14", time: "06:30" }, { date: "1992-07-28", time: "18:10" }];
const DRAW = { wheel: Wheel, kundli: Kundli, star: Star, cards: (p) => <TarotFan {...p} size="md" /> };

function Birth({ label, v, set }) {
  return (
    <fieldset className="grid min-w-0 gap-4 rounded-xl border border-[var(--line)] p-3">
      <legend className="px-1 text-sm font-bold">{label}</legend>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Date of birth"><input type="date" className="input w-full" min="1800-01-01" max="2199-12-31" value={v.date} onChange={(e) => set({ ...v, date: e.target.value })} /></Field>
        {!v.unknown && <Field label="Time of birth"><input type="time" className="input w-full" value={v.time} onChange={(e) => set({ ...v, time: e.target.value })} /></Field>}
      </div>
      <Toggle checked={v.unknown} onChange={(x) => set({ ...v, unknown: x })}>I do not know the time</Toggle>
      <PlacePicker place={v.at} onChange={(at) => set({ ...v, at })} />
    </fieldset>
  );
}
function person(v) {
  const d = readDate(v.date, "date of birth");
  if (!v.unknown && !/^\d\d:\d\d/.test(v.time)) throw new Error("Enter the time of birth, or tick that you do not know it.");
  const [hh, mm] = v.unknown ? [12, 0] : v.time.split(":").map(Number);
  return { ...d, hh, mm, at: v.at, unknown: v.unknown, date: instantAt(d.y, d.m, d.d, hh, mm, v.at.tz) };
}
function value(f, x) {
  if (f.type === "date") return readDate(x);
  if (f.type !== "int" && f.type !== "num") return x;
  const n = Number(x);
  if (String(x).trim() === "" || !Number.isFinite(n) || (f.type === "int" && !Number.isInteger(n)) || n < f.min || n > f.max) throw new Error(`${f.label}: use a ${f.type === "int" ? "whole " : ""}number from ${f.min} to ${f.max}.`);
  return n;
}

export function ChartScreen({ id }) {
  const tool = CHARTS[id];
  const [now] = useState(() => new Date());
  const [at] = useState(home);
  const today = useMemo(() => { const p = localParts(now, at.tz); return { y: p.y, m: p.m, d: p.d }; }, [now, at]);
  const [people, setPeople] = useState(() => (tool?.people || []).map((_, i) => ({ ...SAMPLE[i], at, unknown: false })));
  const [f, setF] = useState(() => Object.fromEntries((tool?.fields || []).map((q) => [q.key, q.type === "place" ? at : q.def === "today" ? iso(today) : q.def === "month" ? iso(today).slice(0, 7) : q.def === "year" ? String(q.soon ? focusYear(now) : today.y) : q.def])));
  const out = useMemo(() => {
    if (!tool) return null;
    try { return { res: tool.run({ p: people.map(person), f: Object.fromEntries(tool.fields.map((q) => [q.key, value(q, f[q.key])])), now, today, at }) }; } catch (e) { return { error: String(e.message || e) }; }
  }, [tool, people, f, now, today, at]);
  if (!tool) return null;
  const Draw = out.res?.draw && DRAW[out.res.draw.kind], res = out.res && (Draw ? { ...out.res, plot: <Draw {...out.res.draw} /> } : out.res);
  const plain = tool.fields.filter((q) => q.type !== "place");
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:items-start">
      <Panel title="Your details">
        <div className="grid gap-4">
          {people.map((v, i) => <Birth key={i} label={tool.people[i]} v={v} set={(x) => setPeople((l) => l.map((o, j) => (j === i ? x : o)))} />)}
          {plain.length > 0 && <div className="grid gap-4 sm:grid-cols-2">{plain.map((q) => (
            <Field key={q.key} label={q.label}>
              {q.type === "select" ? <select className="input w-full" value={f[q.key]} onChange={(e) => setF((o) => ({ ...o, [q.key]: e.target.value }))}>{q.options.map(([a, b]) => <option key={a} value={a}>{b}</option>)}</select>
                : <input className="input w-full" type={q.type === "date" || q.type === "month" ? q.type : "text"} inputMode={q.type === "int" ? "numeric" : q.type === "num" ? "decimal" : undefined} value={f[q.key]} onChange={(e) => setF((o) => ({ ...o, [q.key]: e.target.value }))} />}
            </Field>
          ))}</div>}
          {tool.fields.filter((q) => q.type === "place").map((q) => <fieldset key={q.key} className="grid min-w-0 gap-3 rounded-xl border border-[var(--line)] p-3"><legend className="px-1 text-sm font-bold">{q.label}</legend><PlacePicker place={f[q.key]} onChange={(x) => setF((o) => ({ ...o, [q.key]: x }))} /></fieldset>)}
          {people.length > 0 && <p className="text-muted text-xs">Example details are filled in. Change them to yours. Summer time is added by itself for the place and date.</p>}
        </div>
      </Panel>
      {res ? <Result res={res} name={id} /> : <Panel title="Result"><ErrorNote>{out.error}</ErrorNote></Panel>}
    </div>
  );
}
