"use client";

import { useEffect, useMemo, useState } from "react";
import { CITIES, clockAt, difference, hasSummerTime, offsetOf, overlap, sunTimes, zoneName } from "@/lib/qubit-kits/cities.js";
import { trim } from "@/lib/qubit-kits/make.js";
import { Field, Panel } from "../../kit.jsx";
import { Facts, Num } from "./facts.jsx";

const cityOf = (id) => CITIES.find((c) => c.id === id) || CITIES[0];
const hhmm = (minutes) => clockAt(minutes);
/** The wall clock time in a zone right now. */
const nowIn = (zone) => new Intl.DateTimeFormat("en-GB", { timeZone: zone, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).format(new Date());
const dateIn = (zone) => new Intl.DateTimeFormat("en-GB", { timeZone: zone, weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date());
const gapText = (minutes) => (minutes === 0 ? "the same time" : `${trim(Math.abs(minutes) / 60, 2).replace(/\.00$/, "")} hours ${minutes > 0 ? "ahead" : "behind"}`);

function useTick() {
  const [, set] = useState(0);
  useEffect(() => { const t = setInterval(() => set((n) => n + 1), 1000); return () => clearInterval(t); }, []);
}

/** The time in one city when it is a chosen time in another. */
export function ClockPair({ p }) {
  const from = cityOf(p.from), to = cityOf(p.to);
  useTick();
  const [time, setTime] = useState("12:00");
  const gap = difference(from.zone, to.zone);
  const [h, m] = time.split(":").map(Number);
  const minutes = (Number.isFinite(h) ? h : 12) * 60 + (Number.isFinite(m) ? m : 0);
  const there = minutes + gap;
  const dayNote = there >= 1440 ? ", the next day" : there < 0 ? ", the day before" : "";
  const share = overlap(gap);
  const hours = Array.from({ length: 24 }, (_, i) => i * 60);
  return (
    <div className="grid gap-5">
      <Panel title="Right now" out>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><p className="text-muted text-sm">{from.name}</p><p className="font-mono text-3xl font-bold tabular-nums">{nowIn(from.zone)}</p><p className="text-muted text-xs">{dateIn(from.zone)}</p></div>
          <div><p className="text-muted text-sm">{to.name}</p><p className="font-mono text-3xl font-bold tabular-nums">{nowIn(to.zone)}</p><p className="text-muted text-xs">{dateIn(to.zone)}</p></div>
        </div>
      </Panel>
      <Panel title="Any time you like">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={`Time in ${from.name}`}><input className="input" type="time" value={time} onChange={(e) => setTime(e.target.value)} /></Field>
          <Field label={`Time in ${to.name}`}><input className="input font-semibold" readOnly value={`${hhmm(there)}${dayNote}`} /></Field>
        </div>
      </Panel>
      <Facts rows={[
        ["Difference", `${to.name} is ${gapText(gap)} of ${from.name}`],
        [`${from.name} zone`, `${from.zone} (${zoneName(from.zone)})`],
        [`${to.name} zone`, `${to.zone} (${zoneName(to.zone)})`],
        ["Summer time", `${from.name}: ${hasSummerTime(from.zone) ? "yes" : "no"} · ${to.name}: ${hasSummerTime(to.zone) ? "yes" : "no"}`],
        ["Working hours you share", share ? `${hhmm(share.start)} to ${hhmm(share.end)} in ${from.name} (${trim(share.hours, 1)} hours)` : "none between 9 and 5 in both places"],
        ["Best time to call", share ? `${hhmm(Math.round((share.start + share.end) / 2 - 30))} in ${from.name}` : "early morning or late evening for one of you"],
      ]} />
      <Panel title="Through the day">
        <div className="max-h-80 overflow-auto">
          <table className="w-full text-sm tabular-nums">
            <thead><tr><th className="py-1 text-left font-semibold">{from.name}</th><th className="py-1 text-left font-semibold">{to.name}</th></tr></thead>
            <tbody>{hours.map((x) => { const y = x + gap; return <tr key={x} className="border-t border-[var(--line)]"><td className="py-1">{hhmm(x)}</td><td className="py-1">{hhmm(y)}{y >= 1440 ? " next day" : y < 0 ? " day before" : ""}</td></tr>; })}</tbody>
          </table>
        </div>
      </Panel>
      <p className="text-muted text-xs">Worked out from your browser&apos;s own time zone data, so summer time is right for today. The difference changes when either place puts its clocks forward.</p>
    </div>
  );
}

/** One city: the time there now, and how it sits against everywhere else. */
export function CityTime({ p }) {
  const city = cityOf(p.city);
  useTick();
  const gap = difference(Intl.DateTimeFormat().resolvedOptions().timeZone, city.zone);
  const others = useMemo(() => CITIES.filter((c) => c.id !== city.id).slice(0, 24), [city.id]);
  return (
    <div className="grid gap-5">
      <Panel title={`${city.name}, ${city.country}`} out>
        <p className="font-mono text-5xl font-bold tabular-nums">{nowIn(city.zone)}</p>
        <p className="text-muted mt-1">{dateIn(city.zone)}</p>
      </Panel>
      <Facts rows={[
        ["Time zone", city.zone],
        ["Called", zoneName(city.zone)],
        ["Offset from UTC", `${offsetOf(city.zone) >= 0 ? "+" : "−"}${hhmm(Math.abs(offsetOf(city.zone)))}`],
        ["Summer time", hasSummerTime(city.zone) ? "yes, the clocks change here" : "no, the clocks stay the same all year"],
        ["Against your clock", gap === 0 ? "the same as you" : gapText(gap)],
        ["Where it is", `${trim(Math.abs(city.lat), 2)}° ${city.lat >= 0 ? "N" : "S"}, ${trim(Math.abs(city.lon), 2)}° ${city.lon >= 0 ? "E" : "W"}`],
      ]} />
      <Panel title="The time in other cities">
        <div className="max-h-80 overflow-auto"><table className="w-full text-sm"><tbody>{others.map((c) => <tr key={c.id} className="border-t border-[var(--line)]"><td className="py-1">{c.name}</td><td className="py-1 text-right tabular-nums">{nowIn(c.zone)}</td><td className="text-muted py-1 pl-3 text-right text-xs">{difference(city.zone, c.zone) === 0 ? "same" : gapText(difference(city.zone, c.zone))}</td></tr>)}</tbody></table></div>
      </Panel>
    </div>
  );
}

/** Sunrise, sunset and the golden hour for a city. */
export function SunCity({ p }) {
  const city = cityOf(p.city);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const when = new Date(`${date}T12:00:00Z`);
  const sun = sunTimes(city.lat, city.lon, when);
  const local = (utcMinutes) => {
    if (utcMinutes == null) return "—";
    const at = new Date(Date.UTC(when.getUTCFullYear(), when.getUTCMonth(), when.getUTCDate(), 0, Math.round(utcMinutes)));
    return new Intl.DateTimeFormat("en-GB", { timeZone: city.zone, hour: "2-digit", minute: "2-digit", hour12: false }).format(at);
  };
  const months = Array.from({ length: 12 }, (_, i) => {
    const d = new Date(Date.UTC(when.getUTCFullYear(), i, 15, 12));
    const s = sunTimes(city.lat, city.lon, d);
    return { name: new Intl.DateTimeFormat("en-GB", { month: "long", timeZone: "UTC" }).format(d), rise: local(s.sunrise), set: local(s.sunset), length: s.dayLength };
  });
  return (
    <div className="grid gap-5">
      <div className="max-w-xs"><Field label="Date"><input className="input" type="date" value={date} onChange={(e) => setDate(e.target.value)} /></Field></div>
      <Panel title={`The Sun in ${city.name}`} out>
        <Facts rows={[
          ["Sunrise", local(sun.sunrise)],
          ["Sunset", local(sun.sunset)],
          ["Solar noon", local(sun.noon)],
          ["Day length", sun.dayLength != null ? `${Math.floor(sun.dayLength / 60)} hours ${Math.round(sun.dayLength % 60)} minutes` : sun.note || "—"],
          ["Golden hour, morning", sun.sunrise != null ? `${local(sun.sunrise)} to ${local(sun.sunrise + 60)}` : "—"],
          ["Golden hour, evening", sun.sunset != null ? `${local(sun.sunset - 60)} to ${local(sun.sunset)}` : "—"],
          ["Blue hour, evening", sun.sunset != null ? `${local(sun.sunset)} to ${local(sun.sunset + 30)}` : "—"],
        ]} />
        {sun.note && <p className="text-muted mt-3 text-sm">In {city.name}, {sun.note}.</p>}
      </Panel>
      <Panel title="Through the year, on the 15th">
        <table className="w-full text-sm tabular-nums">
          <thead><tr><th className="py-1 text-left font-semibold">Month</th><th className="py-1 text-left font-semibold">Sunrise</th><th className="py-1 text-left font-semibold">Sunset</th><th className="py-1 text-left font-semibold">Day</th></tr></thead>
          <tbody>{months.map((m) => <tr key={m.name} className="border-t border-[var(--line)]"><td className="py-1">{m.name}</td><td className="py-1">{m.rise}</td><td className="py-1">{m.set}</td><td className="py-1">{m.length != null ? `${Math.floor(m.length / 60)}h ${Math.round(m.length % 60)}m` : "—"}</td></tr>)}</tbody>
        </table>
      </Panel>
      <p className="text-muted text-xs">Worked out for {city.name} at {trim(city.lat, 3)}°, {trim(city.lon, 3)}° by the usual solar method, then shown in local time. Times can differ by a minute or two from an almanac, and hills on the horizon change what you actually see.</p>
    </div>
  );
}

/** A meeting planner across several cities, for the city pages. */
export function MeetingPlanner({ p }) {
  const home = cityOf(p.city);
  const [hour, setHour] = useState("14");
  const picked = CITIES.filter((c) => /New York|London|Dubai|Delhi|Singapore|Tokyo|Sydney|San Francisco/.test(c.name) && c.id !== home.id);
  return (
    <div className="grid gap-5">
      <div className="max-w-xs"><Num label={`Hour in ${home.name} (0 to 23)`} value={hour} onChange={setHour} /></div>
      <Panel title="That hour elsewhere" out>
        <Facts rows={picked.map((c) => { const t = Number(hour) * 60 + difference(home.zone, c.zone); return [c.name, `${hhmm(t)}${t >= 1440 ? " next day" : t < 0 ? " day before" : ""}`]; })} />
      </Panel>
    </div>
  );
}
