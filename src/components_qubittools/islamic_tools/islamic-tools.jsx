"use client";

import { useEffect, useMemo, useReducer, useRef, useState } from "react";
import { CopyButton, Field, Panel, Segmented } from "../kit.jsx";
import { PlacePicker, usePlace } from "../calendar_tools/calendar-tools.jsx";
import { GREG_MONTHS, HIJRI_MONTHS, WEEKDAYS, daysInMonth, gregToJdn, hijriMonth, jdnToGreg, jdnToHijri, weekdayOf } from "@/lib/qubit/calendars.js";
import { ASR_SCHOOLS, KAABA, NISAB_GOLD_GRAMS, NISAB_SILVER_GRAMS, PRAYER_METHODS, compassPoint, prayerTimes, qibla, zakat } from "@/lib/qubit/islamic.js";

// Islamic tools. Everything is worked out in this browser from the date and place you give: nothing is sent or saved.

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
const clock = (date, tz) => (date ? date.toLocaleTimeString("en-US", { timeZone: tz, hour: "numeric", minute: "2-digit" }) : "-");
function localYmd(date, tz) {
  const o = {};
  for (const p of new Intl.DateTimeFormat("en-US", { timeZone: tz, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) if (p.type !== "literal") o[p.type] = Number(p.value);
  return { y: o.year, m: o.month, d: o.day };
}
function clockOn(date, tz, day) {
  if (!date) return "-";
  const g = localYmd(date, tz);
  const t = clock(date, tz);
  return g.y === day.y && g.m === day.m && g.d === day.d ? t : `${t} (${g.d} ${GREG_MONTHS[g.m - 1].slice(0, 3)})`;
}
function DateField({ label = "Date", value, onChange }) {
  return <Field label={label}><input type="date" className="input w-full" value={value} min="1900-01-01" max="2100-12-31" onChange={(e) => onChange(e.target.value)} /></Field>;
}
const Empty = ({ children }) => <p className="text-muted card p-5 text-sm">{children}</p>;
const Note = ({ children }) => <p className="text-muted text-xs">{children}</p>;
const money = (n) => Number(n.toFixed(2)).toLocaleString(undefined, { maximumFractionDigits: 2 });
const num = (s) => { const v = Number(String(s).replace(/,/g, "")); return String(s).trim() !== "" && Number.isFinite(v) ? v : 0; };

function Row({ k, v, strong }) {
  return (
    <li className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 border-b border-[var(--line)] py-2 text-sm last:border-0">
      <span className={strong ? "font-bold" : "text-muted font-semibold"}>{k}</span>
      <span className={strong ? "text-base font-extrabold" : "font-semibold"} style={strong ? { color: "var(--tool)" } : undefined}>{v}</span>
    </li>
  );
}

function MethodPicker({ method, setMethod, school, setSchool }) {
  const m = PRAYER_METHODS.find((x) => x.id === method);
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Calculation method" hint={m?.note}>
        <select className="input w-full" value={method} onChange={(e) => setMethod(e.target.value)}>{PRAYER_METHODS.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
      </Field>
      <Field label="Asr (afternoon prayer)">
        <select className="input w-full" value={school} onChange={(e) => setSchool(e.target.value)}>{ASR_SCHOOLS.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
      </Field>
    </div>
  );
}
const TIMES_NOTE = "Calculated from the Sun's position, so it can differ from your local mosque's timetable by a minute or two. Many mosques add a few minutes of caution, so follow your local timetable where there is one.";

// Method that most people near a place would expect.
function defaultMethodFor(place) {
  const tz = place.tz || "";
  if (/^Asia\/(Riyadh|Dubai|Qatar|Kuwait|Bahrain|Muscat)/.test(tz)) return "makkah";
  if (/^Asia\/(Kolkata|Karachi|Dhaka|Kabul|Colombo|Kathmandu)/.test(tz)) return "karachi";
  if (/^America\//.test(tz)) return "isna";
  if (/^Africa\/Cairo/.test(tz)) return "egypt";
  if (/^Asia\/Singapore/.test(tz)) return "singapore";
  return "mwl";
}

// ======================================================================================================
// Prayer times
// ======================================================================================================
const MAIN = [["fajr", "Fajr"], ["sunrise", "Sunrise"], ["dhuhr", "Dhuhr"], ["asr", "Asr"], ["maghrib", "Maghrib"], ["isha", "Isha"]];

export function PrayerTimes() {
  const [dateStr, setDateStr] = useState("");
  const [place, setPlace] = usePlace();
  const [method, setMethod] = useState("karachi");
  const [school, setSchool] = useState("standard");
  const [now, setNow] = useState(null);
  const touched = useRef(false);
  useEffect(() => { setDateStr(iso(today())); setNow(new Date()); const t = setInterval(() => setNow(new Date()), 30000); return () => clearInterval(t); }, []);
  useEffect(() => { if (!touched.current) setMethod(defaultMethodFor(place)); }, [place]);
  const day = parseIso(dateStr);
  const hijri = day ? jdnToHijri(gregToJdn(day.y, day.m, day.d), { method: "umalqura" }) : null;
  const t = useMemo(() => (day ? prayerTimes(day.y, day.m, day.d, place, { method, school, ramadan: hijri?.m === 9 }) : null), [day?.y, day?.m, day?.d, place, method, school, hijri?.m]); // eslint-disable-line react-hooks/exhaustive-deps
  const tz = place.tz;
  const next = (() => {
    if (!t || !now) return null;
    const td = localYmd(now, tz);
    if (!day || td.y !== day.y || td.m !== day.m || td.d !== day.d) return null;
    const hit = MAIN.find(([k]) => t[k] > now);
    if (!hit) return { done: true };
    const mins = Math.max(0, Math.round((t[hit[0]] - now) / 60000));
    return { name: hit[1], key: hit[0], left: mins >= 60 ? `${Math.floor(mins / 60)} h ${mins % 60} min` : `${mins} min` };
  })();
  return (
    <div className="grid gap-5">
      <Panel title="Date and place">
        <div className="grid items-end gap-4 sm:grid-cols-[minmax(0,12rem)_auto]">
          <DateField value={dateStr} onChange={setDateStr} />
          <button type="button" className="btn btn-soft" onClick={() => setDateStr(iso(today()))}>Today</button>
        </div>
        <div className="mt-4"><PlacePicker place={place} onChange={setPlace} /></div>
        <div className="mt-4"><MethodPicker method={method} setMethod={(v) => { touched.current = true; setMethod(v); }} school={school} setSchool={setSchool} /></div>
      </Panel>
      {!day ? <Empty>Pick a date between 1900 and 2100.</Empty> : !t ? <Empty>The Sun does not rise or set on this date at this place, so the usual prayer times cannot be worked out. Pick another place.</Empty> : (
        <>
          <section className="card p-5" aria-live="polite">
            <p className="text-muted text-xs font-semibold uppercase tracking-wide">{longDate(day)}</p>
            <p className="mt-1 text-2xl font-extrabold" style={{ color: "var(--tool)" }}>{hijri.d} {HIJRI_MONTHS[hijri.m - 1]} {hijri.y} AH</p>
            {next && (next.done ? <p className="mt-2 text-sm">All of today's prayers are done. Fajr is next, tomorrow morning.</p> : <p className="mt-2 text-sm"><b>{next.name}</b> in {next.left}</p>)}
          </section>
          <Panel title={`Prayer times in ${place.name}`}>
            <ul>
              {MAIN.map(([k, name]) => (
                <li key={k} className={`flex items-baseline justify-between gap-4 border-b border-[var(--line)] py-2.5 last:border-0 ${next?.key === k ? "rounded-lg bg-[color-mix(in_srgb,var(--tool)_12%,transparent)] px-2" : ""}`}>
                  <span className={`font-bold ${k === "sunrise" ? "text-muted" : ""}`}>{name}</span>
                  <span className="text-lg font-extrabold" style={k === "sunrise" ? undefined : { color: "var(--tool)" }}>{clock(t[k], tz)}</span>
                </li>
              ))}
            </ul>
            <ul className="mt-3">
              <Row k="Islamic midnight" v={clockOn(t.midnight, tz, day)} />
              <Row k="Last third of the night begins" v={clockOn(t.lastThird, tz, day)} />
            </ul>
            <Note>{TIMES_NOTE}</Note>
            <Note>Sunrise is not a prayer time: Fajr ends then. Maghrib is at sunset. In places where the twilight angle is never reached in summer, Fajr and Isha use the angle-based part of the night.</Note>
          </Panel>
        </>
      )}
    </div>
  );
}

// ======================================================================================================
// Ramadan timetable
// ======================================================================================================
export function RamadanTimetable() {
  const [year, setYear] = useState("");
  const [place, setPlace] = usePlace();
  const [method, setMethod] = useState("karachi");
  const [school, setSchool] = useState("standard");
  const [adjust, setAdjust] = useState(-1);
  const touched = useRef(false);
  useEffect(() => {
    const t = today();
    const h = jdnToHijri(gregToJdn(t.y, t.m, t.d), { method: "umalqura" });
    setYear(String(h.m > 9 ? h.y + 1 : h.y));
  }, []);
  useEffect(() => { if (!touched.current) setMethod(defaultMethodFor(place)); }, [place]);
  useEffect(() => { setAdjust(/^Asia\/(Kolkata|Karachi|Dhaka|Colombo|Kathmandu)/.test(place.tz) ? -1 : 0); }, [place.tz]);
  const y = Number(year);
  const okYear = Number.isInteger(y) && y >= 1318 && y <= 1500;
  const rows = useMemo(() => {
    if (!okYear) return null;
    const mo = hijriMonth(y, 9, { method: "umalqura", adjust });
    if (!mo) return null;
    return Array.from({ length: mo.days }, (_, i) => {
      const g = jdnToGreg(mo.start + i);
      return { n: i + 1, g, t: prayerTimes(g.y, g.m, g.d, place, { method, school, ramadan: true }) };
    });
  }, [y, okYear, adjust, place, method, school]);
  const td = today();
  const tz = place.tz;
  return (
    <div className="grid gap-5">
      <Panel title="Year and place">
        <div className="grid items-end gap-4 sm:grid-cols-3">
          <Field label="Hijri year" hint="For example 1448 AH."><input className="input w-full" inputMode="numeric" value={year} onChange={(e) => setYear(e.target.value)} /></Field>
          <Field label="Moon sighting adjustment (days)" hint="India, Pakistan and Bangladesh often start a day after Saudi Arabia, so -1 is the usual choice there.">
            <select className="input w-full" value={adjust} onChange={(e) => setAdjust(Number(e.target.value))}>{[-2, -1, 0, 1, 2].map((n) => <option key={n} value={n}>{n > 0 ? `+${n}` : n}{n === 0 ? " (none)" : ""}</option>)}</select>
          </Field>
        </div>
        <div className="mt-4"><PlacePicker place={place} onChange={setPlace} /></div>
        <div className="mt-4"><MethodPicker method={method} setMethod={(v) => { touched.current = true; setMethod(v); }} school={school} setSchool={setSchool} /></div>
      </Panel>
      {!okYear ? <Empty>Type a Hijri year between 1318 and 1500.</Empty> : !rows ? <Empty>Could not work out that Ramadan. Try another year.</Empty> : (
        <Panel title={`Ramadan ${y} AH in ${place.name}`}>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm">Starts about <b>{longDate(rows[0].g)}</b> and ends about <b>{longDate(rows[rows.length - 1].g)}</b>.</p>
            <button type="button" className="btn btn-soft btn-sm print:hidden" onClick={() => window.print()}>Print</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[26rem] border-collapse text-left text-sm">
              <thead><tr className="text-muted"><th className="py-1.5 pe-2 font-semibold">Day</th><th className="pe-2 font-semibold">Date</th><th className="pe-2 font-semibold">Sehri ends (Fajr)</th><th className="pe-2 font-semibold">Iftar (Maghrib)</th><th className="font-semibold">Isha</th></tr></thead>
              <tbody>
                {rows.map((r) => {
                  const isToday = r.g.y === td.y && r.g.m === td.m && r.g.d === td.d;
                  return (
                    <tr key={r.n} className={`border-t border-[var(--line)] ${isToday ? "bg-[color-mix(in_srgb,var(--tool)_12%,transparent)] font-bold" : ""}`} aria-current={isToday ? "date" : undefined}>
                      <td className="py-1.5 pe-2">{r.n}</td>
                      <td className="pe-2">{WEEKDAYS[weekdayOf(r.g.y, r.g.m, r.g.d)].slice(0, 3)}, {r.g.d} {GREG_MONTHS[r.g.m - 1].slice(0, 3)}</td>
                      <td className="pe-2">{r.t ? clock(r.t.fajr, tz) : "-"}</td>
                      <td className="pe-2">{r.t ? clock(r.t.maghrib, tz) : "-"}</td>
                      <td>{r.t ? clock(r.t.isha, tz) : "-"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Note>The first day of Ramadan depends on moon sighting, so the dates can move by a day. Stop eating at Sehri end (Fajr) and break your fast at Iftar. Many people stop a few minutes before Fajr to be safe.</Note>
          <Note>{TIMES_NOTE}</Note>
        </Panel>
      )}
    </div>
  );
}

// ======================================================================================================
// Qibla direction
// ======================================================================================================
function Compass({ bearing }) {
  const ticks = Array.from({ length: 36 }, (_, i) => i * 10);
  return (
    <svg viewBox="-110 -110 220 220" role="img" aria-label={`Compass: the Qibla is ${Math.round(bearing)} degrees clockwise from north`} className="mx-auto w-full max-w-[18rem]">
      <circle r="100" fill="none" stroke="var(--line)" strokeWidth="2" />
      {ticks.map((a) => <line key={a} x1="0" y1="-100" x2="0" y2={a % 90 === 0 ? -88 : -94} stroke="currentColor" strokeOpacity={a % 90 === 0 ? 0.7 : 0.3} strokeWidth={a % 90 === 0 ? 2 : 1} transform={`rotate(${a})`} />)}
      {[["N", 0, -72], ["E", 72, 5], ["S", 0, 82], ["W", -72, 5]].map(([l, x, y]) => <text key={l} x={x} y={y} textAnchor="middle" fontSize="14" fontWeight="700" fill="currentColor" opacity="0.75">{l}</text>)}
      <g transform={`rotate(${bearing})`}>
        <path d="M0 -84 L9 0 L0 10 L-9 0 Z" fill="var(--tool)" />
        <circle r="5" fill="var(--bg, #fff)" stroke="var(--tool)" strokeWidth="2" />
        <rect x="-8" y="-100" width="16" height="16" rx="2" fill="#111" />
        <path d="M-8 -96 h16" stroke="#d4af37" strokeWidth="2" />
      </g>
    </svg>
  );
}

export function QiblaDirection() {
  const [place, setPlace] = usePlace();
  const q = qibla(place.lat, place.lon);
  const atKaaba = q.km < 0.5;
  return (
    <div className="grid gap-5">
      <Panel title="Where are you?"><PlacePicker place={place} onChange={setPlace} /></Panel>
      <section className="card grid items-center gap-6 p-5 sm:grid-cols-2" aria-live="polite">
        <Compass bearing={atKaaba ? 0 : q.bearing} />
        <div>
          {atKaaba ? <p className="text-xl font-extrabold" style={{ color: "var(--tool)" }}>You are at the Kaaba.</p> : (
            <>
              <p className="text-muted text-xs font-semibold uppercase tracking-wide">Qibla from {place.name}</p>
              <p className="mt-1 text-4xl font-extrabold" style={{ color: "var(--tool)" }}>{q.bearing.toFixed(1)}° {compassPoint(q.bearing)}</p>
              <p className="mt-2 text-sm">Measured clockwise from true north. Stand facing north, then turn {Math.round(q.bearing)}° to the right.</p>
              <p className="mt-3 text-sm"><b>{Math.round(q.km).toLocaleString()} km</b> ({Math.round(q.km * 0.621371).toLocaleString()} miles) from the Kaaba, along the shortest path.</p>
              <div className="mt-3"><CopyButton text={`${q.bearing.toFixed(1)}° ${compassPoint(q.bearing)} from true north`} /></div>
            </>
          )}
        </div>
      </section>
      <Note>The Kaaba is at {KAABA.lat.toFixed(4)}°N, {KAABA.lon.toFixed(4)}°E. Phone compasses point to magnetic north, which can be several degrees from true north where you live, so use a compass app that shows true north or check the direction against a mosque near you.</Note>
    </div>
  );
}

// ======================================================================================================
// Zakat calculator
// ======================================================================================================
const ZAKAT_FIELDS = [
  ["cash", "Cash in hand"], ["bank", "Money in bank accounts"], ["investments", "Shares, funds and other investments"], ["business", "Business stock and trade goods"], ["owedToYou", "Money owed to you that you expect back"],
];

export function ZakatCalculator() {
  const [v, setV] = useState({ cash: "", bank: "", gold: "", silver: "", investments: "", business: "", owedToYou: "", debts: "", goldPrice: "", silverPrice: "" });
  const [basis, setBasis] = useState("silver");
  const [cur, setCur] = useState("");
  const set = (k) => (e) => setV((s) => ({ ...s, [k]: e.target.value }));
  const r = useMemo(() => zakat({ ...Object.fromEntries(Object.entries(v).map(([k, x]) => [k, num(x)])), basis }), [v, basis]);
  const input = (k, label, hint) => <Field key={k} label={label} hint={hint}><input className="input w-full" inputMode="decimal" value={v[k]} onChange={set(k)} placeholder="0" /></Field>;
  const f = (n) => `${cur ? `${cur} ` : ""}${money(n)}`;
  const anything = r.assets > 0;
  return (
    <div className="grid gap-5">
      <Panel title="Prices today">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Currency (optional)"><input className="input w-full" value={cur} onChange={(e) => setCur(e.target.value)} placeholder="₹, $, SAR…" maxLength={6} /></Field>
          {input("goldPrice", "Gold price per gram", "Look up today's price in your currency.")}
          {input("silverPrice", "Silver price per gram")}
        </div>
        <div className="mt-4">
          <Field label="Nisab (the minimum) is worked out from" hint={`Silver nisab is ${NISAB_SILVER_GRAMS} g and gold nisab is ${NISAB_GOLD_GRAMS} g. Many scholars today use silver, because it is lower and protects the poor. Follow your scholar's view.`}>
            <Segmented value={basis} onChange={setBasis} label="Nisab basis" options={[{ value: "silver", label: "Silver (612.36 g)" }, { value: "gold", label: "Gold (87.48 g)" }]} />
          </Field>
        </div>
      </Panel>
      <Panel title="What you own (held for a full lunar year)">
        <div className="grid gap-4 sm:grid-cols-2">
          {ZAKAT_FIELDS.map(([k, l]) => input(k, l))}
          {input("gold", "Gold you own (grams)", "Jewellery counts too.")}
          {input("silver", "Silver you own (grams)")}
        </div>
      </Panel>
      <Panel title="What you owe">
        <div className="max-w-sm">{input("debts", "Debts and bills due now", "Loans and bills you must pay soon, not the full price of long loans.")}</div>
      </Panel>
      {!anything ? <Empty>Fill in what you own to see your zakat.</Empty> : (
        <section className="card p-5" aria-live="polite">
          {!r.nisabKnown ? <p className="mb-3 text-sm font-semibold">Add the {basis} price per gram so the nisab can be worked out.</p> : null}
          <ul>
            <Row k="Total you own" v={f(r.assets)} />
            <Row k="Minus debts" v={f(r.assets - r.net)} />
            <Row k="Net wealth" v={f(r.net)} />
            <Row k={`Nisab (${basis})`} v={r.nisabKnown ? f(r.nisab) : "needs a price"} />
            <Row k="Zakat due (2.5%)" v={r.nisabKnown ? f(r.due) : "-"} strong />
          </ul>
          {r.nisabKnown && !r.aboveNisab && <p className="mt-3 text-sm">Your net wealth is below the nisab, so zakat is not due on it.</p>}
          {r.nisabKnown && r.aboveNisab && <div className="mt-3"><CopyButton text={`Zakat due: ${f(r.due)}`} /></div>}
          <Note>This is a guide, not a fatwa. Zakat applies to wealth held for one lunar year at or above the nisab, and scholars differ on details such as jewellery, retirement funds and property. Ask a scholar if your case is not simple.</Note>
        </section>
      )}
    </div>
  );
}

// ======================================================================================================
// Tasbih counter
// ======================================================================================================
const DHIKR = [
  { id: "free", name: "Free count", ar: "", tr: "", target: 0 },
  { id: "subhan", name: "SubhanAllah", ar: "سُبْحَانَ ٱللَّٰهِ", tr: "Glory be to Allah", target: 33 },
  { id: "alham", name: "Alhamdulillah", ar: "ٱلْحَمْدُ لِلَّٰهِ", tr: "All praise is for Allah", target: 33 },
  { id: "akbar", name: "Allahu Akbar", ar: "ٱللَّٰهُ أَكْبَرُ", tr: "Allah is the Greatest", target: 34 },
  { id: "tahlil", name: "La ilaha illallah", ar: "لَا إِلَٰهَ إِلَّا ٱللَّٰهُ", tr: "There is no god but Allah", target: 100 },
  { id: "istighfar", name: "Astaghfirullah", ar: "أَسْتَغْفِرُ ٱللَّٰهَ", tr: "I ask Allah for forgiveness", target: 100 },
];

export function TasbihCounter() {
  const [id, setId] = useState("subhan");
  const [target, setTarget] = useState(33);
  const [{ count, rounds }, dispatch] = useReducer(
    (st, a) => {
      if (a.type === "reset") return { count: 0, rounds: 0 };
      if (a.type === "undo") return { ...st, count: Math.max(0, st.count - 1) };
      const n = st.count + 1;
      return a.target && n >= a.target ? { count: 0, rounds: st.rounds + 1 } : { ...st, count: n };
    },
    { count: 0, rounds: 0 },
  );
  const [vibrate, setVibrate] = useState(true);
  const d = DHIKR.find((x) => x.id === id);
  const pick = (v) => { const x = DHIKR.find((y) => y.id === v); setId(v); setTarget(x.target); dispatch({ type: "reset" }); };
  const tap = () => {
    dispatch({ type: "tap", target });
    try { if (vibrate && navigator.vibrate) navigator.vibrate(target && count + 1 >= target ? [120, 60, 120] : 15); } catch { /* not supported */ }
  };
  const total = rounds * (target || 0) + count;
  const pct = target ? Math.min(100, (count / target) * 100) : 0;
  return (
    <div className="grid gap-5">
      <Panel title="Dhikr">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Choose a dhikr"><select className="input w-full" value={id} onChange={(e) => pick(e.target.value)}>{DHIKR.map((x) => <option key={x.id} value={x.id}>{x.name}{x.target ? ` (${x.target})` : ""}</option>)}</select></Field>
          <Field label="Count up to (0 for no limit)"><input type="number" min="0" max="100000" className="input w-full" inputMode="numeric" value={target} onChange={(e) => { setTarget(Math.max(0, Math.min(100000, Math.trunc(Number(e.target.value)) || 0))); dispatch({ type: "reset" }); }} /></Field>
        </div>
        {d.ar && (
          <div className="mt-4 text-center">
            <p dir="rtl" lang="ar" className="text-3xl font-bold leading-relaxed" style={{ color: "var(--tool)" }}>{d.ar}</p>
            <p className="text-muted text-sm">{d.tr}</p>
          </div>
        )}
      </Panel>
      <section className="card grid place-items-center gap-4 p-6">
        <button type="button" onClick={tap} aria-label={`Count. Now at ${count}${target ? ` of ${target}` : ""}`} className="grid h-56 w-56 select-none place-items-center rounded-full text-white shadow-lg transition-transform active:scale-95 sm:h-64 sm:w-64" style={{ background: "var(--tool)", touchAction: "manipulation" }}>
          <span className="text-6xl font-extrabold tabular-nums">{count}</span>
          <span className="-mt-8 text-sm font-semibold opacity-90">{target ? `of ${target}` : "tap to count"}</span>
        </button>
        {target > 0 && <div className="h-2 w-full max-w-xs overflow-hidden rounded-full bg-[var(--line)]" role="progressbar" aria-valuemin={0} aria-valuemax={target} aria-valuenow={count}><div className="h-full rounded-full" style={{ width: `${pct}%`, background: "var(--tool)" }} /></div>}
        <p className="text-sm" aria-live="polite"><b>{rounds}</b> round{rounds === 1 ? "" : "s"} done · <b>{total.toLocaleString()}</b> in all</p>
        <div className="flex flex-wrap justify-center gap-2">
          <button type="button" className="btn btn-soft btn-sm" onClick={() => dispatch({ type: "undo" })} disabled={count === 0}>Undo one</button>
          <button type="button" className="btn btn-soft btn-sm" onClick={() => dispatch({ type: "reset" })}>Reset</button>
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-[var(--tool)]" checked={vibrate} onChange={(e) => setVibrate(e.target.checked)} /> Vibrate on phones that support it</label>
      </section>
      <Note>The count lives only on this page. If you reload or leave, it starts again from zero.</Note>
    </div>
  );
}
