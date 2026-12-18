"use client";

import { useEffect, useMemo, useState } from "react";
import { CopyButton, Field, Panel, Segmented } from "../kit.jsx";
import { birthInstant, chineseZodiac, compatibility, moonPhase, nextPhase, sunSign, vedicChart, ZODIAC } from "@/lib/qubit/astro.js";
import { MULANK_TRAITS, PLANETS, bhagyank, fullReport, letterValues, meaning, mulank, nameNumbers } from "@/lib/qubit/numerology.js";

// Numerology and astrology tools. Names and birth dates never leave the browser: every number comes from a small function in /lib/qubit.
// Results are for fun and reflection. They are not predictions, and not advice.

const NOTE = "For fun and reflection, not advice or a prediction.";

function parseDay(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || "");
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (y < 1800 || y > 2200) return null;
  const t = new Date(Date.UTC(y, mo - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === mo - 1 && t.getUTCDate() === d ? { y, m: mo, d } : null;
}
const pad = (n) => String(n).padStart(2, "0");
const isoLocal = (dt) => `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;

function Stat({ label, value, sub, big }) {
  return (
    <div className="card p-4">
      <p className="text-muted text-xs font-semibold uppercase tracking-wide">{label}</p>
      <p className={`mt-1 font-extrabold ${big ? "text-4xl" : "text-2xl"}`} style={{ color: "var(--tool)" }}>{value}</p>
      {sub && <p className="text-muted mt-1 text-sm">{sub}</p>}
    </div>
  );
}

function NumberMeaning({ label, n }) {
  const m = meaning(n);
  if (!m) return null;
  return (
    <li className="card flex gap-4 p-4">
      <span aria-hidden className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-2xl font-extrabold text-white" style={{ background: "var(--tool)" }}>{n}</span>
      <div className="min-w-0">
        <p className="text-muted text-xs font-semibold uppercase tracking-wide">{label}</p>
        <p className="font-bold">{m.title}</p>
        <p className="text-sm leading-relaxed">{m.text}</p>
      </div>
    </li>
  );
}

function DateField({ value, onChange, label = "Date of birth" }) {
  return (
    <Field label={label}>
      <input type="date" className="input w-full" value={value} min="1800-01-01" max="2200-12-31" onChange={(e) => onChange(e.target.value)} />
    </Field>
  );
}

function Empty({ children }) {
  return <p className="text-muted card p-5 text-sm">{children}</p>;
}

export function NumerologyCalculator() {
  const [name, setName] = useState("");
  const [dob, setDob] = useState("");
  const [year, setYear] = useState("");
  useEffect(() => { setYear(String(new Date().getFullYear())); }, []);
  const day = parseDay(dob);
  const yr = Number(year) >= 1800 && Number(year) <= 2200 ? Number(year) : null;
  const r = useMemo(() => (day ? fullReport({ name, ...day, year: yr }) : null), [name, day?.y, day?.m, day?.d, yr]); // eslint-disable-line react-hooks/exhaustive-deps
  const items = r ? [
    ["Life path", r.lifePath], ["Birthday", r.birthday], ["Expression (destiny)", r.expression], ["Soul urge", r.soulUrge], ["Personality", r.personality], ["Maturity", r.maturity], [`Personal year ${yr || ""}`, r.personalYear],
  ].filter(([, n]) => n) : [];
  const summary = r ? `Numerology${name.trim() ? ` for ${name.trim()}` : ""}\n${items.map(([l, n]) => `${l}: ${n}`).join("\n")}` : "";
  return (
    <div className="grid gap-5">
      <Panel title="Your details">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Full name" hint="As on your birth record. Optional: it adds the name numbers."><input className="input w-full" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Asha Rao" autoComplete="off" /></Field>
          <DateField value={dob} onChange={setDob} />
          <Field label="Year to look at" hint="For your personal year."><input className="input w-full" inputMode="numeric" value={year} onChange={(e) => setYear(e.target.value.replace(/\D/g, "").slice(0, 4))} /></Field>
        </div>
      </Panel>
      {!r ? <Empty>Pick your date of birth to see your numbers. {NOTE}</Empty> : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Stat big label="Life path" value={r.lifePath} sub={meaning(r.lifePath)?.title} />
            <Stat big label="Birthday number" value={r.birthday} sub={meaning(r.birthday)?.title} />
            {r.expression ? <Stat big label="Expression" value={r.expression} sub={meaning(r.expression)?.title} /> : <Stat label="Expression" value="Add a name" sub="Needs your full name" />}
            {r.personalYear ? <Stat big label={`Personal year ${yr}`} value={r.personalYear} sub={meaning(r.personalYear)?.title} /> : <Stat label="Personal year" value="Add a year" />}
          </div>
          <ul className="grid gap-3 lg:grid-cols-2">{items.map(([l, n]) => <NumberMeaning key={l} label={l} n={n} />)}</ul>
          <div className="flex flex-wrap items-center gap-3"><CopyButton text={summary} label="Copy my numbers" /><p className="text-muted text-sm">{NOTE} Name numbers use the Pythagorean letter chart.</p></div>
        </>
      )}
    </div>
  );
}

export function NameNumber() {
  const [name, setName] = useState("");
  const [system, setSystem] = useState("pythagorean");
  const n = useMemo(() => nameNumbers(name, system), [name, system]);
  const letters = useMemo(() => letterValues(name, system), [name, system]);
  const rows = [["Name number (all letters)", n.expression], ["Soul urge (vowels)", n.soulUrge], ["Personality (consonants)", n.personality]];
  const summary = n.expression.total ? `Name numerology (${system}) for ${name.trim()}\n${rows.map(([l, v]) => `${l}: ${v.total} -> ${v.number}`).join("\n")}` : "";
  return (
    <div className="grid gap-5">
      <Panel title="Your name">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name" hint="Use the letters A to Z. Spaces, digits and other scripts are skipped."><input className="input w-full" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Asha Rao" autoComplete="off" /></Field>
          <Field label="Letter chart"><Segmented label="Letter chart" value={system} onChange={setSystem} options={[{ value: "pythagorean", label: "Pythagorean" }, { value: "chaldean", label: "Chaldean" }]} /></Field>
        </div>
      </Panel>
      {!n.expression.total ? <Empty>Type a name to see its number. {NOTE}</Empty> : (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            {rows.map(([l, v]) => <Stat key={l} big label={l} value={v.number || "-"} sub={v.total ? `Total ${v.total}${v.total > 9 ? ` → ${v.number}` : ""} · ${meaning(v.number)?.title || ""}` : "No letters"} />)}
          </div>
          <Panel title="Letter by letter">
            <ul className="flex flex-wrap gap-2" aria-label="Letter values">
              {letters.map((l, i) => (
                <li key={i} className="grid w-10 place-items-center rounded-lg border border-[var(--line)] py-1 text-center" style={l.vowel ? { background: "color-mix(in srgb, var(--tool) 14%, transparent)" } : undefined}>
                  <span className="text-base font-bold">{l.ch}</span><span className="text-muted text-xs">{l.value}</span>
                </li>
              ))}
            </ul>
            <p className="text-muted mt-3 text-xs">Tinted letters are vowels (A, E, I, O, U). Y counts as a consonant.{system === "chaldean" ? " The Chaldean chart gives no letter the number 9, and it does not keep master numbers." : " Master numbers 11, 22 and 33 are kept."}</p>
          </Panel>
          <ul className="grid gap-3 lg:grid-cols-2">{n.expression.number ? <NumberMeaning label="Name number" n={n.expression.number} /> : null}{n.soulUrge.number ? <NumberMeaning label="Soul urge" n={n.soulUrge.number} /> : null}</ul>
          <div className="flex flex-wrap items-center gap-3"><CopyButton text={summary} label="Copy" /><p className="text-muted text-sm">{NOTE}</p></div>
        </>
      )}
    </div>
  );
}

export function MulankBhagyank() {
  const [dob, setDob] = useState("");
  const day = parseDay(dob);
  const mu = day ? mulank(day.d) : 0;
  const bh = day ? bhagyank(day.y, day.m, day.d) : 0;
  const card = (label, n, how) => (
    <div className="card p-5">
      <p className="text-muted text-xs font-semibold uppercase tracking-wide">{label}</p>
      <p className="mt-1 text-5xl font-extrabold" style={{ color: "var(--tool)" }}>{n}</p>
      <p className="mt-2 font-bold">Ruled by {PLANETS[n].en} ({PLANETS[n].hi})</p>
      <p className="mt-1 text-sm">{MULANK_TRAITS[n]}</p>
      <p className="text-muted mt-2 text-xs">{how}</p>
    </div>
  );
  const summary = day ? `Mulank ${mu} (${PLANETS[mu].en}), Bhagyank ${bh} (${PLANETS[bh].en})` : "";
  return (
    <div className="grid gap-5">
      <Panel title="Date of birth"><div className="max-w-xs"><DateField value={dob} onChange={setDob} /></div></Panel>
      {!day ? <Empty>Pick your date of birth. Mulank is your birth day number, Bhagyank is the number of your whole date of birth. {NOTE}</Empty> : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            {card("Mulank (birth number)", mu, `Day ${day.d} added down to one digit.`)}
            {card("Bhagyank (destiny number)", bh, `All digits of ${pad(day.d)}-${pad(day.m)}-${day.y} added down to one digit.`)}
          </div>
          <div className="flex flex-wrap items-center gap-3"><CopyButton text={summary} label="Copy" /><p className="text-muted text-sm">{NOTE} Traditions differ on the finer details.</p></div>
        </>
      )}
    </div>
  );
}

export function ZodiacSign() {
  const [dob, setDob] = useState("");
  const day = parseDay(dob);
  const sign = day ? sunSign(day.m, day.d) : null;
  const cn = useMemo(() => (day ? chineseZodiac(day.y, day.m, day.d) : null), [day?.y, day?.m, day?.d]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="grid gap-5">
      <Panel title="Date of birth"><div className="max-w-xs"><DateField value={dob} onChange={setDob} /></div></Panel>
      {!sign ? <Empty>Pick your date of birth to find your sun sign and Chinese zodiac animal. {NOTE}</Empty> : (
        <div className="grid gap-4 lg:grid-cols-2">
          <section className="card p-5">
            <p className="text-muted text-xs font-semibold uppercase tracking-wide">Sun sign (Western)</p>
            <p className="mt-1 text-4xl font-extrabold" style={{ color: "var(--tool)" }}><span aria-hidden>{sign.symbol}</span> {sign.name}</p>
            <p className="text-muted mt-1 text-sm">{sign.dates}</p>
            <dl className="mt-3 grid grid-cols-3 gap-2 text-sm">
              <div><dt className="text-muted text-xs">Element</dt><dd className="font-semibold">{sign.element}</dd></div>
              <div><dt className="text-muted text-xs">Quality</dt><dd className="font-semibold">{sign.modality}</dd></div>
              <div><dt className="text-muted text-xs">Ruler</dt><dd className="font-semibold">{sign.ruler}</dd></div>
            </dl>
            <p className="mt-3 text-sm leading-relaxed">{sign.text}</p>
            <p className="text-muted mt-3 text-xs">Born near the first or last day of a sign? The change-over day moves by a day from year to year, so the exact time matters.</p>
          </section>
          <section className="card p-5">
            <p className="text-muted text-xs font-semibold uppercase tracking-wide">Chinese zodiac</p>
            <p className="mt-1 text-4xl font-extrabold" style={{ color: "var(--tool)" }}>{cn.element} {cn.animal.name}</p>
            <p className="text-muted mt-1 text-sm">{cn.polarity} · Chinese year {cn.year}</p>
            <p className="mt-3 text-sm leading-relaxed">{cn.animal.text}</p>
            <p className="text-muted mt-3 text-xs">{cn.exact ? "The Chinese year starts at the lunar new year (late January to mid February), so early-year birthdays may belong to the year before." : "This browser has no Chinese calendar, so the result uses the calendar year and may be off for January and February births."}</p>
          </section>
        </div>
      )}
      {sign && <p className="text-muted text-sm">{NOTE}</p>}
    </div>
  );
}

const offsetLabel = (min) => `UTC${min < 0 ? "-" : "+"}${pad(Math.floor(Math.abs(min) / 60))}:${pad(Math.abs(min) % 60)}`;
const OFFSETS = [-720, -660, -600, -540, -480, -420, -360, -300, -240, -210, -180, -120, -60, 0, 60, 120, 180, 210, 240, 270, 300, 330, 345, 360, 390, 420, 480, 525, 540, 570, 600, 660, 720, 780].map((v) => ({ v, label: v === 330 ? `${offsetLabel(v)} (India)` : v === 0 ? `${offsetLabel(v)} (UK, winter)` : offsetLabel(v) }));

export function MoonSign() {
  const [dob, setDob] = useState("");
  const [time, setTime] = useState("12:00");
  const [off, setOff] = useState(330);
  const day = parseDay(dob);
  const t = /^(\d{2}):(\d{2})$/.exec(time);
  const chart = useMemo(() => (day && t ? vedicChart(birthInstant(day.y, day.m, day.d, Number(t[1]), Number(t[2]), off)) : null), [day?.y, day?.m, day?.d, time, off]); // eslint-disable-line react-hooks/exhaustive-deps
  const deg = (x) => `${Math.floor(x)}° ${pad(Math.floor((x % 1) * 60))}′`;
  const close = chart && (chart.moon.edge.sign < 0.6 || chart.moon.edge.nakshatra < 0.6);
  const summary = chart ? `Moon sign (Rashi): ${chart.moon.rashi.name} (${chart.moon.rashi.english})\nNakshatra: ${chart.moon.nakshatra.name}, pada ${chart.moon.nakshatra.pada}\nSun sign (sidereal): ${chart.sun.rashi.name} (${chart.sun.rashi.english})` : "";
  return (
    <div className="grid gap-5">
      <Panel title="Birth details">
        <div className="grid gap-4 sm:grid-cols-3">
          <DateField value={dob} onChange={setDob} />
          <Field label="Time of birth" hint="Local clock time. The moon moves about 13° a day, so the time matters."><input type="time" className="input w-full" value={time} onChange={(e) => setTime(e.target.value)} /></Field>
          <Field label="Time zone at birth" hint="Use the offset in force at birth, daylight saving included."><select className="input w-full" value={off} onChange={(e) => setOff(Number(e.target.value))}>{OFFSETS.map((o) => <option key={o.v} value={o.v}>{o.label}</option>)}</select></Field>
        </div>
      </Panel>
      {!chart ? <Empty>Enter your birth date and time to find your Vedic moon sign (Rashi) and nakshatra. {NOTE}</Empty> : (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <Stat big label="Moon sign (Rashi)" value={chart.moon.rashi.name} sub={`${chart.moon.rashi.english} · ${deg(chart.moon.rashi.degree)}`} />
            <Stat big label="Nakshatra" value={chart.moon.nakshatra.name} sub={`Pada ${chart.moon.nakshatra.pada} · ruled by ${chart.moon.nakshatra.lord}`} />
            <Stat big label="Sun sign (sidereal)" value={chart.sun.rashi.name} sub={`${chart.sun.rashi.english} · ${deg(chart.sun.rashi.degree)}`} />
          </div>
          {close && <p role="status" className="card p-4 text-sm" style={{ borderColor: "#b45309" }}>Your moon is very close to the edge of a sign or nakshatra. This tool is accurate to about a third of a degree, so check this one with an astrologer or a full birth chart.</p>}
          <p className="text-muted text-sm">Sidereal zodiac with the Lahiri ayanamsa ({chart.ayanamsa.toFixed(2)}°). Moon accuracy is about 0.3°. This is not a full kundli: there is no ascendant and no houses. {NOTE}</p>
          <div><CopyButton text={summary} label="Copy" /></div>
        </>
      )}
    </div>
  );
}

const PHASE_ICON = ["🌑", "🌒", "🌓", "🌔", "🌕", "🌖", "🌗", "🌘"];
const PHASE_ORDER = ["New Moon", "Waxing Crescent", "First Quarter", "Waxing Gibbous", "Full Moon", "Waning Gibbous", "Last Quarter", "Waning Crescent"];
const fmt = (d) => (d ? d.toLocaleString(undefined, { weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "-");

export function MoonPhase() {
  const [date, setDate] = useState("");
  const [time, setTime] = useState("12:00");
  const setNow = () => { const n = new Date(); setDate(isoLocal(n)); setTime(`${pad(n.getHours())}:${pad(n.getMinutes())}`); };
  useEffect(setNow, []);
  const day = parseDay(date);
  const t = /^(\d{2}):(\d{2})$/.exec(time);
  const info = useMemo(() => {
    if (!day || !t) return null;
    const at = new Date(day.y, day.m - 1, day.d, Number(t[1]), Number(t[2]));
    return { at, phase: moonPhase(at), newMoon: nextPhase(at, 0), fullMoon: nextPhase(at, 180) };
  }, [day?.y, day?.m, day?.d, time]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="grid gap-5">
      <Panel title="Date and time (your device's time zone)">
        <div className="flex flex-wrap items-end gap-4">
          <div className="min-w-[10rem]"><DateField label="Date" value={date} onChange={setDate} /></div>
          <Field label="Time"><input type="time" className="input" value={time} onChange={(e) => setTime(e.target.value)} /></Field>
          <button type="button" className="btn btn-soft" onClick={setNow}>Now</button>
        </div>
      </Panel>
      {!info ? <Empty>Pick a date to see the moon phase.</Empty> : (
        <>
          <section className="card flex flex-wrap items-center gap-5 p-5">
            <span aria-hidden className="text-7xl leading-none">{PHASE_ICON[PHASE_ORDER.indexOf(info.phase.name)]}</span>
            <div>
              <p className="text-3xl font-extrabold" style={{ color: "var(--tool)" }}>{info.phase.name}</p>
              <p className="mt-1 text-sm">{Math.round(info.phase.illumination * 100)}% lit · moon age {info.phase.ageDays.toFixed(1)} days</p>
            </div>
          </section>
          <div className="grid gap-3 sm:grid-cols-3">
            <Stat label="Tithi" value={info.phase.tithi.name} sub={`${info.phase.tithi.number} of 15 · ${info.phase.tithi.paksha}`} />
            <Stat label="Next new moon" value={fmt(info.newMoon)} />
            <Stat label="Next full moon" value={fmt(info.fullMoon)} />
          </div>
          <p className="text-muted text-sm">Calculated in your browser from the positions of the Sun and Moon, accurate to well within an hour. The tithi is the Hindu lunar day, taken at this moment.</p>
        </>
      )}
    </div>
  );
}

export function ZodiacCompatibility() {
  const [a, setA] = useState("aries");
  const [b, setB] = useState("leo");
  const sa = ZODIAC.find((z) => z.id === a);
  const sb = ZODIAC.find((z) => z.id === b);
  const res = compatibility(sa, sb);
  const pick = (value, set, label) => (
    <Field label={label}>
      <select className="input w-full" value={value} onChange={(e) => set(e.target.value)}>{ZODIAC.map((z) => <option key={z.id} value={z.id}>{z.symbol} {z.name}</option>)}</select>
    </Field>
  );
  return (
    <div className="grid gap-5">
      <Panel title="Pick two signs">
        <div className="grid items-end gap-4 sm:grid-cols-[1fr_auto_1fr]">
          {pick(a, setA, "First sign")}
          <button type="button" className="btn btn-soft" onClick={() => { setA(b); setB(a); }} aria-label="Swap the two signs">Swap</button>
          {pick(b, setB, "Second sign")}
        </div>
        <p className="text-muted mt-2 text-xs">Not sure of a sign? Use the Zodiac sign finder.</p>
      </Panel>
      <section className="card p-5">
        <p className="text-muted text-xs font-semibold uppercase tracking-wide">{sa.name} and {sb.name}</p>
        <p className="mt-1 text-5xl font-extrabold" style={{ color: "var(--tool)" }}>{res.score}%</p>
        <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-[var(--surface-3,#e5e7eb)]" role="img" aria-label={`${res.score} percent`}><div className="h-full rounded-full" style={{ width: `${res.score}%`, background: "var(--tool)" }} /></div>
        <p className="mt-3 font-bold">{res.label}</p>
        <p className="mt-1 text-sm leading-relaxed">{res.text}</p>
        {res.note && <p className="mt-2 text-sm leading-relaxed">{res.note}</p>}
        <p className="text-muted mt-3 text-xs">Based on the elements ({sa.element} and {sb.element}) and how far apart the signs are. Real people are much more than their sun signs. {NOTE}</p>
      </section>
    </div>
  );
}
