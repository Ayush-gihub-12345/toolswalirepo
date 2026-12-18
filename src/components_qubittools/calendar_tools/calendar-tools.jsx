"use client";

import { useEffect, useMemo, useState } from "react";
import { Field, Panel, Segmented } from "../kit.jsx";
import {
  GREG_MONTHS, HIJRI_MONTHS, PLACES, REVERSIBLE, WEEKDAYS, WORLD_CALENDARS,
  addDays, addMonths, dayOfYear, daysBetween, daysInMonth, defaultPlaceFor, gregToJdn, hasUmmAlQura, hijriMonth, hijriToJdn, hinduMonth,
  isHijriLeap, isLeapYear, isoWeek, islamicEventsInYear, jdnToGreg, jdnToHijri, panchang, weekdayOf, weekdayOfJdn, weekdaysBetween,
  worldDateText, worldToJdn, ymdDiff,
} from "@/lib/qubit/calendars.js";

// Calendar tools: Hijri, the Vedic panchang and Hindu calendar, a converter and date maths. Everything is worked out in
// this browser from the date you pick: nothing is sent or saved.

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
      <p className="text-muted text-xs font-semibold uppercase tracking-wide">{label}</p>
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

// ----- time in a place's own zone -----
function localYmd(date, tz) {
  const o = {};
  for (const p of new Intl.DateTimeFormat("en-US", { timeZone: tz, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) if (p.type !== "literal") o[p.type] = Number(p.value);
  return { y: o.year, m: o.month, d: o.day };
}
function timeIn(date, tz, day) {
  if (!date) return "-";
  const t = date.toLocaleTimeString("en-US", { timeZone: tz, hour: "numeric", minute: "2-digit" });
  const g = localYmd(date, tz);
  if (!day || (g.y === day.y && g.m === day.m && g.d === day.d)) return t;
  return `${WEEKDAYS[weekdayOf(g.y, g.m, g.d)].slice(0, 3)} ${g.d} ${GREG_MONTHS[g.m - 1].slice(0, 3)}, ${t}`;
}
const range = (r, tz, day) => (r ? `${timeIn(r.from, tz, day)} to ${timeIn(r.to, tz, day)}` : "-");

// ----- place picker (for sunrise based tools) -----
const CUSTOM = "custom";
export function usePlace() {
  const [place, setPlace] = useState(PLACES[0]);
  useEffect(() => {
    try { setPlace(defaultPlaceFor(Intl.DateTimeFormat().resolvedOptions().timeZone)); } catch { /* keep New Delhi */ }
  }, []);
  return [place, setPlace];
}
export function PlacePicker({ place, onChange }) {
  const zones = useMemo(() => {
    try { return Intl.supportedValuesOf("timeZone"); } catch { return [...new Set(PLACES.map((p) => p.tz))]; }
  }, []);
  const custom = place.id === CUSTOM;
  const [lat, setLat] = useState(String(place.lat));
  const [lon, setLon] = useState(String(place.lon));
  const [locErr, setLocErr] = useState("");
  useEffect(() => {
    if (Number(lat) !== place.lat) setLat(String(place.lat));
    if (Number(lon) !== place.lon) setLon(String(place.lon));
  }, [place.lat, place.lon]); // eslint-disable-line react-hooks/exhaustive-deps
  const locate = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) { setLocErr("This browser cannot share your location. Choose a city instead."); return; }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        let tz = "UTC";
        try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || tz; } catch { /* keep UTC */ }
        setLocErr("");
        onChange({ id: CUSTOM, name: "Your location", lat: Math.round(pos.coords.latitude * 1e4) / 1e4, lon: Math.round(pos.coords.longitude * 1e4) / 1e4, tz });
      },
      () => setLocErr("Could not get your location. Choose a city instead."),
      { timeout: 10000, maximumAge: 600000 },
    );
  };
  const apply = (la, lo, tz) => {
    const a = Number(la), b = Number(lo);
    if (Number.isFinite(a) && Number.isFinite(b) && Math.abs(a) <= 80 && Math.abs(b) <= 180) onChange({ id: CUSTOM, name: "Your place", lat: a, lon: b, tz });
  };
  return (
    <div className="grid gap-3">
      <Field label="Place" hint="Sunrise, and so the panchang day, depends on where you are.">
        <select
          className="input w-full"
          value={place.id}
          onChange={(e) => {
            if (e.target.value === CUSTOM) { setLat(String(place.lat)); setLon(String(place.lon)); onChange({ ...place, id: CUSTOM, name: "Your place" }); return; }
            onChange(PLACES.find((p) => p.id === e.target.value) || PLACES[0]);
          }}
        >
          {PLACES.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          <option value={CUSTOM}>Another place (enter latitude and longitude)</option>
        </select>
      </Field>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className="btn btn-soft btn-sm" onClick={locate}>Use my location</button>
        <span className="text-muted text-xs">{locErr || "Your browser asks first. The position stays on this device."}</span>
      </div>
      {custom && (
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Latitude (north +)"><input className="input w-full" inputMode="decimal" value={lat} onChange={(e) => { setLat(e.target.value); apply(e.target.value, lon, place.tz); }} /></Field>
          <Field label="Longitude (east +)"><input className="input w-full" inputMode="decimal" value={lon} onChange={(e) => { setLon(e.target.value); apply(lat, e.target.value, place.tz); }} /></Field>
          <Field label="Time zone">
            <select className="input w-full" value={place.tz} onChange={(e) => apply(lat, lon, e.target.value)}>
              {zones.map((z) => <option key={z} value={z}>{z}</option>)}
            </select>
          </Field>
        </div>
      )}
    </div>
  );
}

// ======================================================================================================
// Hijri calendar
// ======================================================================================================
const SIGHTING = [-2, -1, 0, 1, 2];

export function HijriCalendar() {
  const [dateStr, setDateStr] = useState("");
  const [method, setMethod] = useState("umalqura");
  const [adjust, setAdjust] = useState(0);
  const [view, setView] = useState(null);
  const [rev, setRev] = useState({ y: "", m: 9, d: "1" });
  useEffect(() => { setDateStr(iso(today())); }, []);
  const uqOk = hasUmmAlQura();
  const opts = useMemo(() => ({ method: uqOk ? method : "civil", adjust }), [method, adjust, uqOk]);
  const day = parseIso(dateStr);
  const jdn = day ? gregToJdn(day.y, day.m, day.d) : null;
  const h = jdn != null ? jdnToHijri(jdn, opts) : null;
  useEffect(() => { if (h) setView({ y: h.y, m: h.m }); }, [h?.y, h?.m]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (h && rev.y === "") setRev((r) => ({ ...r, y: String(h.y) })); }, [h?.y]); // eslint-disable-line react-hooks/exhaustive-deps
  const month = view ? hijriMonth(view.y, view.m, opts) : null;
  const shift = (n) => setView((v) => { const t = v.y * 12 + (v.m - 1) + n; return { y: Math.floor(t / 12), m: (t % 12) + 1 }; });
  const events = useMemo(() => (day ? islamicEventsInYear(day.y, opts) : []), [day?.y, opts]); // eslint-disable-line react-hooks/exhaustive-deps
  const revJdn = (() => { const y = num(rev.y, 1318, 1500), d = num(rev.d, 1, 30); return y && d ? hijriToJdn(y, Number(rev.m), d, opts) : null; })();
  const cells = [];
  if (month) {
    for (let i = 0; i < weekdayOfJdn(month.start); i++) cells.push(null);
    for (let i = 0; i < month.days; i++) cells.push(month.start + i);
    while (cells.length % 7) cells.push(null);
  }
  const rows = [];
  for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));
  const t = today();
  const todayJdn = gregToJdn(t.y, t.m, t.d);
  const monthRange = month ? `${(g => `${GREG_MONTHS[g.m - 1].slice(0, 3)} ${g.y}`)(jdnToGreg(month.start))} to ${(g => `${GREG_MONTHS[g.m - 1].slice(0, 3)} ${g.y}`)(jdnToGreg(month.start + month.days - 1))}` : "";
  return (
    <div className="grid gap-5">
      <Panel title="Date and method">
        <div className="grid items-end gap-4 sm:grid-cols-[minmax(0,12rem)_auto]">
          <DateField label="Gregorian date" value={dateStr} onChange={setDateStr} />
          <button type="button" className="btn btn-soft" onClick={() => setDateStr(iso(today()))}>Today</button>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Method" hint={uqOk ? "Umm al-Qura is Saudi Arabia's official calendar. The tabular civil calendar follows a fixed rule." : "This browser has no Umm al-Qura table, so the tabular civil calendar is used."}>
            <Segmented value={opts.method} onChange={setMethod} label="Hijri method" options={[{ value: "umalqura", label: "Umm al-Qura" }, { value: "civil", label: "Tabular civil" }]} />
          </Field>
          <Field label="Moon sighting adjustment (days)" hint="Many places start a month a day after Saudi Arabia. Use -1 to follow that.">
            <select className="input w-full" value={adjust} onChange={(e) => setAdjust(Number(e.target.value))}>
              {SIGHTING.map((n) => <option key={n} value={n}>{n > 0 ? `+${n}` : n}{n === 0 ? " (none)" : ""}</option>)}
            </select>
          </Field>
        </div>
      </Panel>
      {!h || !day ? <Empty>Pick a date between 1900 and 2100.</Empty> : (
        <>
          <section className="card flex flex-wrap items-center gap-x-6 gap-y-2 p-5" aria-live="polite">
            <div>
              <p className="text-3xl font-extrabold sm:text-4xl" style={{ color: "var(--tool)" }}>{h.d} {HIJRI_MONTHS[h.m - 1]} {h.y} AH</p>
              <p className="mt-1 text-sm">{longDate(day)}</p>
            </div>
            <p className="text-muted max-w-md text-sm">Hijri months begin when the new moon is sighted, so the date where you live can differ by a day or two. {isHijriLeap(h.y) && opts.method === "civil" ? `${h.y} AH is a leap year (Dhu al-Hijjah has 30 days).` : ""}</p>
          </section>
          {month && view && (
            <Panel title="Hijri month">
              <div className="mb-3 flex items-center justify-between gap-2">
                <button type="button" className="btn btn-soft btn-sm" onClick={() => shift(-1)} aria-label="Previous month">Prev</button>
                <p className="text-center font-bold">{HIJRI_MONTHS[view.m - 1]} {view.y} AH <span className="text-muted block text-xs font-semibold sm:inline sm:ms-2">{monthRange}</span></p>
                <button type="button" className="btn btn-soft btn-sm" onClick={() => shift(1)} aria-label="Next month">Next</button>
              </div>
              <table className="w-full table-fixed border-collapse text-center text-sm">
                <thead><tr>{WEEKDAYS.map((w) => <th key={w} scope="col" className="text-muted py-1 text-xs font-semibold"><abbr title={w} className="no-underline">{w.slice(0, 3)}</abbr></th>)}</tr></thead>
                <tbody>
                  {rows.map((r, i) => (
                    <tr key={i}>
                      {r.map((j, k) => {
                        if (j == null) return <td key={k} />;
                        const g = jdnToGreg(j);
                        const hd = jdnToHijri(j, opts);
                        const sel = j === jdn, isToday = j === todayJdn;
                        return (
                          <td key={k} className="p-0.5">
                            <button type="button" onClick={() => setDateStr(iso(g))} aria-current={isToday ? "date" : undefined} aria-pressed={sel}
                              className={`w-full rounded-xl border px-1 py-2 leading-tight ${sel ? "border-transparent text-white" : isToday ? "border-[var(--tool)]" : "border-[var(--line)]"}`} style={sel ? { background: "var(--tool)" } : undefined}>
                              <span className="block text-base font-extrabold">{hd.d}</span>
                              <span className={`block text-[11px] ${sel ? "text-white/85" : "text-muted"}`}>{g.d}{g.d === 1 ? ` ${GREG_MONTHS[g.m - 1].slice(0, 3)}` : ""}</span>
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="text-muted mt-2 text-xs">Big number: Hijri day. Small number: Gregorian day.</p>
            </Panel>
          )}
          <Panel title={`Islamic dates in ${day.y}`}>
            <ul>
              {events.map((e) => <Row key={`${e.hy}-${e.id}`} k={e.name} v={`${WEEKDAYS[e.weekday].slice(0, 3)}, ${e.greg.d} ${GREG_MONTHS[e.greg.m - 1]}`} />)}
            </ul>
            <p className="text-muted mt-3 text-xs">Dates follow the method above. Eid and Ramadan are confirmed by moon sighting where you live, so check with your local mosque or committee. Night-based events (Shab-e-Barat, Shab-e-Meraj, Laylat al-Qadr) start the evening before.</p>
          </Panel>
        </>
      )}
      <Panel title="Hijri date to Gregorian">
        <div className="grid items-end gap-3 sm:grid-cols-3">
          <Field label="Hijri year"><NumInput label="Hijri year" value={rev.y} min={1318} max={1500} onChange={(v) => setRev((r) => ({ ...r, y: v }))} /></Field>
          <Field label="Month">
            <select className="input w-full" value={rev.m} onChange={(e) => setRev((r) => ({ ...r, m: Number(e.target.value) }))}>
              {HIJRI_MONTHS.map((n, i) => <option key={n} value={i + 1}>{i + 1}. {n}</option>)}
            </select>
          </Field>
          <Field label="Day"><NumInput label="Hijri day" value={rev.d} min={1} max={30} onChange={(v) => setRev((r) => ({ ...r, d: v }))} /></Field>
        </div>
        <p className="mt-4 text-lg font-extrabold" style={{ color: "var(--tool)" }} aria-live="polite">
          {revJdn != null ? longDate(jdnToGreg(revJdn)) : <span className="text-muted text-sm font-medium">That Hijri date does not exist. Check the year (1318 to 1500) and the day (months have 29 or 30 days).</span>}
        </p>
      </Panel>
    </div>
  );
}

// ======================================================================================================
// Vedic panchang
// ======================================================================================================
const nameOf = (r) => `${r[0]} (${r[1]})`;

export function VedicPanchang() {
  const [dateStr, setDateStr] = useState("");
  const [place, setPlace] = usePlace();
  useEffect(() => { setDateStr(iso(today())); }, []);
  const day = parseIso(dateStr);
  const p = useMemo(() => (day ? panchang(day.y, day.m, day.d, place) : null), [day?.y, day?.m, day?.d, place]); // eslint-disable-line react-hooks/exhaustive-deps
  const tz = place.tz;
  const at = (d) => timeIn(d, tz, day);
  return (
    <div className="grid gap-5">
      <Panel title="Date and place">
        <div className="grid items-end gap-4 sm:grid-cols-[minmax(0,12rem)_auto]">
          <DateField label="Date" value={dateStr} onChange={setDateStr} />
          <button type="button" className="btn btn-soft" onClick={() => setDateStr(iso(today()))}>Today</button>
        </div>
        <div className="mt-4"><PlacePicker place={place} onChange={setPlace} /></div>
      </Panel>
      {!day ? <Empty>Pick a date between 1900 and 2100.</Empty> : !p ? <Empty>The Sun does not rise or set on this date at this place, so there is no panchang day. Pick another place.</Empty> : (
        <>
          <section className="card p-5" aria-live="polite">
            <p className="text-muted text-xs font-semibold uppercase tracking-wide">Hindu date at sunrise, {longDate(day)}</p>
            <p className="mt-1 text-2xl font-extrabold sm:text-3xl" style={{ color: "var(--tool)" }}>
              {p.month.adhika ? "Adhika " : ""}{p.month.name} {p.paksha} {p.tithi.name}
            </p>
            <p className="mt-2 text-sm">Vikram Samvat {p.vikram} · Shaka Samvat {p.shaka} · {p.vara}</p>
            <p className="text-muted mt-1 text-sm">
              Month in the Amanta system (Gujarat, Maharashtra, the South): {p.month.name}{p.month.adhika ? " (an extra month)" : ""}.
              {p.paksha === "Krishna" && !p.month.adhika ? ` In the Purnimanta system (North India) this dark fortnight is already in ${p.month.purnimanta}.` : ""}
            </p>
          </section>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Stat label="Tithi" value={`${p.paksha} ${p.tithi.name}`} sub={`${p.tithi.number <= 15 ? p.tithi.number : p.tithi.number - 15} of 15 · until ${at(p.tithi.ends)}`} />
            <Stat label="Nakshatra" value={p.nakshatra.name} sub={`Pada ${p.nakshatra.pada} · until ${at(p.nakshatra.ends)}`} />
            <Stat label="Yoga" value={p.yoga.name} sub={`until ${at(p.yoga.ends)}`} />
            <Stat label="Karana" value={p.karana.name} sub={`until ${at(p.karana.ends)}${p.karana.next ? `, then ${p.karana.next}` : ""}`} />
            <Stat label="Vara (weekday)" value={p.vara} sub={WEEKDAYS[p.weekday]} />
            <Stat label="Sun and Moon signs" value={nameOf(p.moonRashi)} sub={`Moon sign at sunrise · Sun in ${nameOf(p.sunRashi)}`} />
          </div>
          <Panel title={`Times in ${place.name}`}>
            <ul>
              <Row k="Sunrise" v={at(p.sunrise)} />
              <Row k="Sunset" v={at(p.sunset)} />
              <Row k="Brahma Muhurta" v={range(p.brahma, tz, day)} />
              <Row k="Abhijit Muhurta" v={p.abhijit ? range(p.abhijit, tz, day) : "None on Wednesday"} />
              <Row k="Rahu Kalam (avoid new work)" v={range(p.rahuKalam, tz, day)} />
              <Row k="Yamaganda" v={range(p.yamaganda, tz, day)} />
              <Row k="Gulika Kalam" v={range(p.gulika, tz, day)} />
            </ul>
          </Panel>
          <p className="text-muted text-sm">Calculated in your browser from the Sun and Moon with the Lahiri ayanamsa, for the sunrise at the place you chose. It can differ from a printed panchang by a few minutes, and traditions differ on some details. For religious observance, follow your family priest or local panchang.</p>
        </>
      )}
    </div>
  );
}

// ======================================================================================================
// Hindu calendar (a month at a time)
// ======================================================================================================
export function HinduCalendar() {
  const [ym, setYm] = useState("");
  const [place, setPlace] = usePlace();
  const [pick, setPick] = useState(null);
  useEffect(() => { const t = today(); setYm(`${t.y}-${pad(t.m)}`); }, []);
  const m = /^(\d{4})-(\d{2})$/.exec(ym);
  const y = m ? Number(m[1]) : 0, mo = m ? Number(m[2]) : 0;
  const ok = y >= 1900 && y <= 2100 && mo >= 1 && mo <= 12;
  const days = useMemo(() => (ok ? hinduMonth(y, mo, place) : []), [y, mo, ok, place]);
  useEffect(() => { setPick(null); }, [ym]);
  const shift = (n) => { const g = addMonths({ y, m: mo, d: 1 }, n); setYm(`${g.y}-${pad(g.m)}`); };
  const first = ok ? weekdayOf(y, mo, 1) : 0;
  const cells = [...Array(first).fill(null), ...days];
  while (cells.length % 7) cells.push(null);
  const rows = [];
  for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));
  const t = today();
  const listed = days.filter((d) => d.festivals?.length || d.marks?.length);
  const chosen = pick != null ? days.find((d) => d.d === pick) : null;
  const tz = place.tz;
  const short = (d) => (d.tithi ? `${d.paksha[0]}${d.tithi.inPaksha}` : "");
  return (
    <div className="grid gap-5">
      <Panel title="Month and place">
        <div className="grid items-end gap-4 sm:grid-cols-[minmax(0,12rem)_1fr]">
          <Field label="Month"><input type="month" className="input w-full" value={ym} min="1900-01" max="2100-12" onChange={(e) => setYm(e.target.value)} /></Field>
          <div />
        </div>
        <div className="mt-4"><PlacePicker place={place} onChange={setPlace} /></div>
      </Panel>
      {!ok ? <Empty>Pick a month between 1900 and 2100.</Empty> : (
        <>
          <Panel title={`${GREG_MONTHS[mo - 1]} ${y}`}>
            <div className="mb-3 flex items-center justify-between gap-2">
              <button type="button" className="btn btn-soft btn-sm" onClick={() => shift(-1)} aria-label="Previous month">Prev</button>
              <p className="text-center text-sm font-semibold">Tithi at sunrise in {place.name}</p>
              <button type="button" className="btn btn-soft btn-sm" onClick={() => shift(1)} aria-label="Next month">Next</button>
            </div>
            <table className="w-full table-fixed border-collapse text-center text-sm">
              <thead><tr>{WEEKDAYS.map((w) => <th key={w} scope="col" className="text-muted py-1 text-xs font-semibold"><abbr title={w} className="no-underline">{w.slice(0, 3)}</abbr></th>)}</tr></thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={i}>
                    {r.map((d, k) => {
                      if (!d) return <td key={k} />;
                      const isToday = y === t.y && mo === t.m && d.d === t.d;
                      const sel = pick === d.d;
                      const special = d.festivals.length > 0;
                      return (
                        <td key={k} className="p-0.5 align-top">
                          <button type="button" onClick={() => setPick(d.d)} aria-pressed={sel} aria-current={isToday ? "date" : undefined}
                            className={`h-full w-full rounded-xl border px-1 py-1.5 text-start leading-tight ${sel ? "border-transparent text-white" : isToday ? "border-[var(--tool)]" : "border-[var(--line)]"}`} style={sel ? { background: "var(--tool)" } : undefined}>
                            <span className="flex items-baseline justify-between gap-1">
                              <span className="text-base font-extrabold">{d.d}</span>
                              <span className={`text-[11px] font-semibold ${sel ? "text-white/90" : "text-muted"}`}>{short(d)}</span>
                            </span>
                            {special && <span className={`mt-0.5 hidden truncate text-[10px] font-bold sm:block ${sel ? "text-white" : ""}`} style={sel ? undefined : { color: "var(--tool)" }}>{d.festivals[0].name.split(" (")[0]}</span>}
                            {special && <span aria-hidden className="mt-0.5 block h-1.5 w-1.5 rounded-full sm:hidden" style={{ background: sel ? "#fff" : "var(--tool)" }} />}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="text-muted mt-2 text-xs">S = Shukla (waxing) and K = Krishna (waning) fortnight, then the tithi number. S15 is Purnima and K15 is Amavasya.</p>
          </Panel>
          {chosen && !chosen.none && (
            <section className="card p-5" aria-live="polite">
              <p className="text-muted text-xs font-semibold uppercase tracking-wide">{longDate({ y, m: mo, d: chosen.d })}</p>
              <p className="mt-1 text-xl font-extrabold" style={{ color: "var(--tool)" }}>{chosen.month.adhika ? "Adhika " : ""}{chosen.month.name} {chosen.paksha} {chosen.tithi.name}</p>
              <p className="mt-1 text-sm">Nakshatra {chosen.nakshatra.name} · tithi until {timeIn(chosen.tithi.ends, tz, { y, m: mo, d: chosen.d })} · sunrise {timeIn(chosen.sunrise, tz)}</p>
              {[...chosen.festivals.map((f) => f.name), ...chosen.marks].length > 0 && <p className="mt-2 text-sm font-semibold">{[...chosen.festivals.map((f) => f.name), ...chosen.marks].join(" · ")}</p>}
            </section>
          )}
          <Panel title="Festivals and observances this month">
            {listed.length === 0 ? <p className="text-muted text-sm">None of the listed festivals fall in this month.</p> : (
              <ul>
                {listed.map((d) => <Row key={d.d} k={`${WEEKDAYS[d.weekday].slice(0, 3)}, ${d.d} ${GREG_MONTHS[mo - 1].slice(0, 3)}`} v={[...d.festivals.map((f) => f.name), ...d.marks].join(", ")} />)}
              </ul>
            )}
            <p className="text-muted mt-3 text-xs">Each festival is placed by the usual rule for it (the tithi at sunrise, midday, afternoon, sunset or midnight). Traditions and regions sometimes choose the neighbouring day, so check your local panchang for observance.</p>
          </Panel>
        </>
      )}
    </div>
  );
}

// ======================================================================================================
// Calendar converter
// ======================================================================================================
const REV_OPTIONS = [
  { id: "umalqura", name: "Islamic (Hijri, Umm al-Qura)" },
  { id: "civil", name: "Islamic (Hijri, tabular civil)" },
  ...Object.entries(REVERSIBLE).map(([id, v]) => ({ id, name: v.name })),
];
const SHOWN_WORLD = WORLD_CALENDARS.filter((c) => !c.id.startsWith("islamic"));

export function CalendarConverter() {
  const [dateStr, setDateStr] = useState("");
  const [place, setPlace] = usePlace();
  const [from, setFrom] = useState({ cal: "persian", y: "", m: "1", d: "1" });
  useEffect(() => { setDateStr(iso(today())); }, []);
  const day = parseIso(dateStr);
  const jdn = day ? gregToJdn(day.y, day.m, day.d) : null;
  const uqOk = hasUmmAlQura();
  const hindu = useMemo(() => (day ? panchang(day.y, day.m, day.d, place) : null), [day?.y, day?.m, day?.d, place]); // eslint-disable-line react-hooks/exhaustive-deps
  const hij = (method) => { const h = jdnToHijri(jdn, { method }); return `${h.d} ${HIJRI_MONTHS[h.m - 1]} ${h.y} AH`; };
  const back = useMemo(() => {
    const y = num(from.y, 1, 3000), m = num(from.m, 1, 13), d = num(from.d, 1, 31);
    if (!y || !m || !d) return { jdn: null, empty: true };
    let j = null;
    if (from.cal === "umalqura" || from.cal === "civil") j = hijriToJdn(y, m, d, { method: from.cal });
    else j = worldToJdn(from.cal, y, m, d);
    return { jdn: j, empty: false };
  }, [from]);
  return (
    <div className="grid gap-5">
      <Panel title="Gregorian date">
        <div className="grid items-end gap-4 sm:grid-cols-[minmax(0,12rem)_auto]">
          <DateField label="Date" value={dateStr} onChange={setDateStr} />
          <button type="button" className="btn btn-soft" onClick={() => setDateStr(iso(today()))}>Today</button>
        </div>
      </Panel>
      {!day ? <Empty>Pick a date between 1900 and 2100.</Empty> : (
        <Panel title={longDate(day)}>
          <ul>
            <Row k="Julian Day Number" v={String(jdn)} />
            <Row k="ISO week · day of year" v={`Week ${isoWeek(day.y, day.m, day.d).week} · day ${dayOfYear(day.y, day.m, day.d)}`} />
            <Row k="Hijri (Umm al-Qura)" v={uqOk ? hij("umalqura") : "Not in this browser"} />
            <Row k="Hijri (tabular civil)" v={hij("civil")} />
            <Row k={`Hindu lunisolar (Vikram, ${place.name.split(",")[0]})`} v={hindu ? `${hindu.month.adhika ? "Adhika " : ""}${hindu.month.name} ${hindu.paksha} ${hindu.tithi.name}, VS ${hindu.vikram}` : "-"} />
            <Row k="Shaka Samvat" v={hindu ? String(hindu.shaka) : "-"} />
            {SHOWN_WORLD.map((c) => <Row key={c.id} k={c.name} v={worldDateText(jdn, c.id) || "Not in this browser"} />)}
          </ul>
          <details className="mt-3 text-sm">
            <summary className="cursor-pointer font-semibold">Place for the Hindu date</summary>
            <div className="mt-3"><PlacePicker place={place} onChange={setPlace} /></div>
          </details>
          <p className="text-muted mt-3 text-xs">The Hindu date is the one at sunrise in that place. Hijri follows the moon, so the local date can differ by a day. Other calendars come from your browser.</p>
        </Panel>
      )}
      <Panel title="Convert to Gregorian from another calendar">
        <div className="grid items-end gap-3 sm:grid-cols-4">
          <Field label="Calendar">
            <select className="input w-full" value={from.cal} onChange={(e) => setFrom((f) => ({ ...f, cal: e.target.value }))}>
              {REV_OPTIONS.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
            </select>
          </Field>
          <Field label="Year"><NumInput label="Year" value={from.y} min={1} max={3000} onChange={(v) => setFrom((f) => ({ ...f, y: v }))} /></Field>
          <Field label="Month (number)"><NumInput label="Month number" value={from.m} min={1} max={13} onChange={(v) => setFrom((f) => ({ ...f, m: v }))} /></Field>
          <Field label="Day"><NumInput label="Day" value={from.d} min={1} max={31} onChange={(v) => setFrom((f) => ({ ...f, d: v }))} /></Field>
        </div>
        <p className="mt-4 text-lg font-extrabold" style={{ color: "var(--tool)" }} aria-live="polite">
          {back.empty ? <span className="text-muted text-sm font-medium">Enter a year, month number and day.</span> : back.jdn != null ? longDate(jdnToGreg(back.jdn)) : <span className="text-muted text-sm font-medium">No such date in that calendar, or it is outside 1900 to 2100.</span>}
        </p>
      </Panel>
    </div>
  );
}

// ======================================================================================================
// Date calculator
// ======================================================================================================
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
              <section className="card p-5" aria-live="polite">
                <p className="text-3xl font-extrabold sm:text-4xl" style={{ color: "var(--tool)" }}>{between.total.toLocaleString()} days</p>
                <p className="mt-1 text-sm">{between.ymd.years} years, {between.ymd.months} months, {between.ymd.days} days{inclusive ? " (the last day not included in this split)" : ""}</p>
                {between.reversed && <p className="text-muted mt-1 text-sm">The second date is earlier, so the days are counted backwards.</p>}
              </section>
              <div className="grid gap-3 sm:grid-cols-3">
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
            <section className="card p-5" aria-live="polite">
              <p className="text-muted text-xs font-semibold uppercase tracking-wide">Result</p>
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
            <Panel title={longDate(da)}>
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
