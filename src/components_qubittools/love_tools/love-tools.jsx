"use client";

import { useEffect, useMemo, useState } from "react";
import { CopyButton, Field, Panel } from "../kit.jsx";
import { FLAMES, flames, loveMessage, lovePercent, together } from "@/lib/qubit/love.js";

// Two light-hearted love tools. Names and dates stay in this browser.

const NOTE = "Just for fun. Real relationships are not decided by a calculator.";
const pad = (n) => String(n).padStart(2, "0");
const parseDay = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ""); if (!m) return null; const [y, mo, d] = [+m[1], +m[2], +m[3]]; const t = new Date(Date.UTC(y, mo - 1, d)); return y >= 1900 && y <= 2200 && t.getUTCMonth() === mo - 1 && t.getUTCDate() === d ? { y, m: mo, d } : null; };
const showDate = (d) => new Date(Date.UTC(d.y, d.m - 1, d.d)).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const ordinal = (n) => { const s = ["th", "st", "nd", "rd"], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); };
const plural = (n, w) => `${n.toLocaleString()} ${w}${n === 1 ? "" : "s"}`;

export function LoveCalculator() {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const pct = useMemo(() => lovePercent(a, b), [a, b]);
  const fl = useMemo(() => flames(a, b), [a, b]);
  const summary = pct ? `${a.trim()} and ${b.trim()}: love ${pct}%, FLAMES says ${fl.result.name}` : "";
  return (
    <div className="grid gap-5">
      <Panel title="Two names">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Your name"><input className="input w-full" value={a} onChange={(e) => setA(e.target.value)} placeholder="e.g. Asha" autoComplete="off" /></Field>
          <Field label="Their name"><input className="input w-full" value={b} onChange={(e) => setB(e.target.value)} placeholder="e.g. Ravi" autoComplete="off" /></Field>
        </div>
        <p className="text-muted mt-2 text-xs">Letters A to Z only. The order of the names does not change the answer.</p>
      </Panel>
      {!pct ? <p className="text-muted card p-5 text-sm">Type two names to see your love percentage and your FLAMES result. {NOTE}</p> : (
        <>
          <section className="card p-5 text-center" aria-live="polite">
            <p className="text-muted text-xs font-semibold uppercase tracking-wide">Love percentage</p>
            <p className="mt-1 text-6xl font-extrabold tabular-nums" style={{ color: "var(--tool)" }}><span aria-hidden>♥ </span>{pct}%</p>
            <div className="mx-auto mt-3 h-3 max-w-sm overflow-hidden rounded-full bg-[var(--surface-3,#e5e7eb)]" role="img" aria-label={`${pct} percent`}><div className="h-full rounded-full" style={{ width: `${pct}%`, background: "var(--tool)" }} /></div>
            <p className="mt-3 font-semibold">{loveMessage(pct)}</p>
          </section>
          <section className="card p-5">
            <p className="text-muted text-xs font-semibold uppercase tracking-wide">FLAMES</p>
            <ul className="mt-2 flex flex-wrap gap-2" aria-label="FLAMES letters">
              {FLAMES.map((f) => <li key={f.letter} className="grid h-11 w-11 place-items-center rounded-xl border text-lg font-extrabold" style={f.letter === fl.result.letter ? { background: "var(--tool)", color: "#fff", borderColor: "transparent" } : { borderColor: "var(--border)", color: "var(--muted)" }} title={f.name}>{f.letter}</li>)}
            </ul>
            <p className="mt-3 text-2xl font-extrabold" style={{ color: "var(--tool)" }}>{fl.result.name}</p>
            <p className="mt-1 text-sm">{fl.result.text}</p>
            <p className="text-muted mt-2 text-xs">{fl.count} letters are left after the shared letters of the two names are crossed out.</p>
          </section>
          <div className="flex flex-wrap items-center gap-3"><CopyButton text={summary} label="Copy" /><p className="text-muted text-sm">{NOTE}</p></div>
        </>
      )}
    </div>
  );
}

export function DaysTogether() {
  const [date, setDate] = useState("");
  const [today, setToday] = useState(null);
  useEffect(() => { const n = new Date(); setToday({ y: n.getFullYear(), m: n.getMonth() + 1, d: n.getDate() }); }, []);
  const start = parseDay(date);
  const r = useMemo(() => (start && today ? together(start, today) : null), [start?.y, start?.m, start?.d, today]); // eslint-disable-line react-hooks/exhaustive-deps
  const summary = r && !r.future ? `Together for ${plural(r.days, "day")} (${r.spanYears} years, ${r.spanMonths} months, ${r.spanDays} days)` : "";
  return (
    <div className="grid gap-5">
      <Panel title="The day you started">
        <div className="max-w-xs"><Field label="Date" hint="The day you met, got together or married. A date in the future counts down instead."><input type="date" className="input w-full" value={date} min="1900-01-01" max="2200-12-31" onChange={(e) => setDate(e.target.value)} /></Field></div>
      </Panel>
      {!r ? <p className="text-muted card p-5 text-sm">Pick your date to count the days. Your date is not saved or sent anywhere.</p> : r.future ? (
        <section className="card p-5 text-center"><p className="text-muted text-xs font-semibold uppercase tracking-wide">Countdown</p><p className="mt-1 text-6xl font-extrabold tabular-nums" style={{ color: "var(--tool)" }}>{r.daysUntil.toLocaleString()}</p><p className="mt-1">{r.daysUntil === 1 ? "day to go" : "days to go"} until {showDate(start)}</p></section>
      ) : (
        <>
          <section className="card p-5 text-center" aria-live="polite">
            <p className="text-muted text-xs font-semibold uppercase tracking-wide">Together for</p>
            <p className="mt-1 text-6xl font-extrabold tabular-nums" style={{ color: "var(--tool)" }}><span aria-hidden>♥ </span>{r.days.toLocaleString()}</p>
            <p className="mt-1 font-semibold">{r.days === 1 ? "day" : "days"}</p>
            <p className="text-muted mt-2 text-sm">{plural(r.spanYears, "year")}, {plural(r.spanMonths, "month")} and {plural(r.spanDays, "day")} · {plural(r.weeks, "week")} · {r.hours.toLocaleString()} hours</p>
          </section>
          <div className="grid gap-4 lg:grid-cols-2">
            <Panel title="Next anniversary">
              <p className="text-2xl font-extrabold" style={{ color: "var(--tool)" }}>{r.nextDays === 0 ? "Today!" : plural(r.nextDays, "day")}</p>
              <p className="text-sm">{r.nextDays === 0 ? `Happy ${ordinal(r.nextYears)} anniversary.` : `until your ${ordinal(r.nextYears)} anniversary on ${showDate(r.next)}.`}</p>
            </Panel>
            <Panel title="Milestones">
              <ul className="grid gap-1.5 text-sm">
                {r.milestones.map((m) => (
                  <li key={m.n} className="flex items-center justify-between gap-3">
                    <span className="font-semibold">{m.n.toLocaleString()} days</span>
                    <span className="text-muted">{showDate(m.date)} · {m.passed ? "reached" : `in ${plural(m.daysAway, "day")}`}</span>
                  </li>
                ))}
              </ul>
            </Panel>
          </div>
          <div><CopyButton text={summary} label="Copy" /></div>
        </>
      )}
    </div>
  );
}
