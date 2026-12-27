"use client";

import { useEffect, useState } from "react";
import { Field, Panel, Segmented } from "../../kit.jsx";
import { GREG_MONTHS, WEEKDAYS, addDays, addMonths, dayOfYear, daysBetween, daysInMonth, gregToJdn, isLeapYear, isoWeek, weekdayOf, weekdaysBetween, ymdDiff } from "@/lib/qubit/calendars.js";

// Days between two dates, a date some time away, and the facts of one date. Worked out in this browser.

const pad = (n) => String(n).padStart(2, "0");
const iso = (d) => `${d.y}-${pad(d.m)}-${pad(d.d)}`;
function parseIso(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || "");
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  return y >= 1900 && y <= 2100 && mo >= 1 && mo <= 12 && d >= 1 && d <= daysInMonth(y, mo) ? { y, m: mo, d } : null;
}
const today = () => { const n = new Date(); return { y: n.getFullYear(), m: n.getMonth() + 1, d: n.getDate() }; };
const longDate = (g) => `${WEEKDAYS[weekdayOf(g.y, g.m, g.d)]}, ${g.d} ${GREG_MONTHS[g.m - 1]} ${g.y}`;
const num = (v, lo, hi) => { const n = Math.trunc(Number(v)); return Number.isFinite(n) && n >= lo && n <= hi ? n : null; };
function DateField({ label = "Date", value, onChange }) {
  return (
    <Field label={label}>
      <input type="date" className="input w-full" value={value} min="1900-01-01" max="2100-12-31" onChange={(e) => onChange(e.target.value)} />
    </Field>
  );
}
function Empty({ children }) {
  return <p className="text-muted card p-5 text-sm">{children}</p>;
}
function Stat({ label, value, sub }) {
  return (
    <div className="card p-4">
      <p className="text-muted text-sm font-semibold">{label}</p>
      <p className="mt-1 text-xl font-extrabold leading-tight" style={{ color: "var(--tool)" }}>{value}</p>
      {sub && <p className="text-muted mt-1 text-sm">{sub}</p>}
    </div>
  );
}
function Row({ k, v }) {
  return (
    <li className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 border-b border-[var(--line)] py-2 text-sm last:border-0">
      <span className="text-muted font-semibold">{k}</span>
      <span className="font-semibold">{v}</span>
    </li>
  );
}
const NumInput = ({ value, onChange, min, max, label, className = "" }) => (
  <input type="number" inputMode="numeric" aria-label={label} className={`input w-full ${className}`} value={value} min={min} max={max} onChange={(e) => onChange(e.target.value)} />
);

export function DateCalculator() {
  const [mode, setMode] = useState("between");
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [inclusive, setInclusive] = useState(false);
  const [amount, setAmount] = useState("30");
  const [unit, setUnit] = useState("days");
  const [dir, setDir] = useState("add");
  useEffect(() => { const t = today(); setA(iso(t)); setB(iso(addDays(t, 30))); }, []);
  const da = parseIso(a), db = parseIso(b);
  const between = (() => {
    if (!da || !db) return null;
    const [lo, hi] = daysBetween(da, db) >= 0 ? [da, db] : [db, da];
    const total = daysBetween(lo, hi) + (inclusive ? 1 : 0);
    return { total, weeks: Math.floor(total / 7), rest: total % 7, ymd: ymdDiff(lo, hi), weekdays: weekdaysBetween(lo, hi) + (inclusive && weekdayOf(hi.y, hi.m, hi.d) % 6 !== 0 ? 1 : 0), reversed: daysBetween(da, db) < 0 };
  })();
  const n = num(amount, 0, 100000);
  const result = (() => {
    if (!da || n == null) return null;
    const k = dir === "add" ? n : -n;
    if (unit === "days") return addDays(da, k);
    if (unit === "weeks") return addDays(da, k * 7);
    if (unit === "months") return addMonths(da, k);
    return addMonths(da, k * 12);
  })();
  const okResult = result && result.y >= 1 && result.y <= 9999;
  const facts = da ? (() => {
    const wk = isoWeek(da.y, da.m, da.d);
    const doy = dayOfYear(da.y, da.m, da.d);
    const len = isLeapYear(da.y) ? 366 : 365;
    return { wk, doy, left: len - doy, len, quarter: Math.floor((da.m - 1) / 3) + 1, leap: isLeapYear(da.y), jdn: gregToJdn(da.y, da.m, da.d) };
  })() : null;
  return (
    <div className="grid gap-5">
      <Segmented value={mode} onChange={setMode} label="What to work out" options={[{ value: "between", label: "Days between two dates" }, { value: "add", label: "Add or subtract" }, { value: "facts", label: "Facts about a date" }]} />
      {mode === "between" && (
        <>
          <Panel title="Two dates">
            <div className="grid gap-4 sm:grid-cols-2">
              <DateField label="From" value={a} onChange={setA} />
              <DateField label="To" value={b} onChange={setB} />
            </div>
            <label className="mt-4 flex cursor-pointer items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-[var(--tool)]" checked={inclusive} onChange={(e) => setInclusive(e.target.checked)} /> Count both the first and the last day</label>
          </Panel>
          {!between ? <Empty>Pick two dates between 1900 and 2100.</Empty> : (
            <>
              <section className="qt-out qt-slip p-5" aria-live="polite">
                <p className="text-3xl font-extrabold sm:text-4xl" style={{ color: "var(--tool)" }}>{between.total.toLocaleString()} days</p>
                <p className="mt-1 text-sm">{between.ymd.years} years, {between.ymd.months} months, {between.ymd.days} days{inclusive ? " (the last day not included in this split)" : ""}</p>
                {between.reversed && <p className="text-muted mt-1 text-sm">The second date is earlier, so the days are counted backwards.</p>}
              </section>
              <div className="qt-out qt-stats" aria-live="polite">
                <Stat label="Weeks" value={`${between.weeks} weeks`} sub={`and ${between.rest} day${between.rest === 1 ? "" : "s"}`} />
                <Stat label="Weekdays (Mon to Fri)" value={String(between.weekdays)} sub="no holidays removed" />
                <Stat label="Hours" value={(between.total * 24).toLocaleString()} />
              </div>
            </>
          )}
        </>
      )}
      {mode === "add" && (
        <>
          <Panel title="Start date and amount">
            <div className="grid items-end gap-4 sm:grid-cols-4">
              <DateField label="Start date" value={a} onChange={setA} />
              <Field label="Add or subtract">
                <select className="input w-full" value={dir} onChange={(e) => setDir(e.target.value)}><option value="add">Add</option><option value="sub">Subtract</option></select>
              </Field>
              <Field label="Amount"><NumInput label="Amount" value={amount} min={0} max={100000} onChange={setAmount} /></Field>
              <Field label="Unit">
                <select className="input w-full" value={unit} onChange={(e) => setUnit(e.target.value)}><option value="days">Days</option><option value="weeks">Weeks</option><option value="months">Months</option><option value="years">Years</option></select>
              </Field>
            </div>
          </Panel>
          {!da || n == null ? <Empty>Enter a start date (1900 to 2100) and a whole number.</Empty> : !okResult ? <Empty>That lands outside the years this tool covers.</Empty> : (
            <section className="qt-out qt-slip p-5" aria-live="polite">
              <p className="text-muted text-sm font-semibold">Result</p>
              <p className="mt-1 text-2xl font-extrabold sm:text-3xl" style={{ color: "var(--tool)" }}>{longDate(result)}</p>
              <p className="text-muted mt-1 text-sm">{unit === "months" || unit === "years" ? "If the day does not exist in that month, the last day of the month is used." : ""}</p>
            </section>
          )}
        </>
      )}
      {mode === "facts" && (
        <>
          <Panel title="Date"><div className="max-w-xs"><DateField value={a} onChange={setA} /></div></Panel>
          {!facts ? <Empty>Pick a date between 1900 and 2100.</Empty> : (
            <Panel title={longDate(da)} out>
              <ul>
                <Row k="ISO week" v={`Week ${facts.wk.week} of ${facts.wk.year}`} />
                <Row k="Day of the year" v={`${facts.doy} of ${facts.len} (${facts.left} left)`} />
                <Row k="Quarter" v={`Q${facts.quarter}`} />
                <Row k="Leap year" v={facts.leap ? "Yes" : "No"} />
                <Row k="Days in this month" v={String(daysInMonth(da.y, da.m))} />
                <Row k="Julian Day Number" v={String(facts.jdn)} />
              </ul>
            </Panel>
          )}
        </>
      )}
    </div>
  );
}
