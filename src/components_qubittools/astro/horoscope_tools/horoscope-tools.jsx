"use client";

import "./horoscope.css";
import { useEffect, useMemo, useRef, useState } from "react";
import Icon from "@/components/Icon";
import { CopyButton, Field, Panel, Segmented } from "../../kit.jsx";
import { AREAS, birthSign, focusYear, horoscope, SIGN_LABEL, yearGlance } from "@/lib/qubit/horoscope.js";
import { PLACES, defaultPlaceFor } from "@/lib/qubit/calendars.js";
import { SIGN_NAMES, clock, crossings, dayText, gap, instantAt, lon, localParts, place as degree, signOf } from "@/lib/qubit/ephem.js";
import { PlacePicker } from "../calendar_tools/calendar-tools.jsx";
import { ZODIAC } from "@/lib/qubit/astro.js";
import { FLAMES, flames, lettersOf } from "@/lib/qubit/love.js";

// The horoscope screens. Readings are worked out in this browser from where the planets really are (lib/qubit/horoscope.js).

const GLYPH = [..."♈♉♊♋♌♍♎♏♐♑♒♓"], TONE = ["#dc2626", "#15803d", "#b45309", "#1d4ed8"], AREA = { love: ["heart", "#e11d48"], money: ["dollar", "#15803d"], work: ["briefcase", "#0369a1"], mood: ["star", "#d97706"] };
const FUN = "Astrology is a tradition for reflection and fun, not a science. Do not base health, money or legal decisions on it.";
const PAGES = { "daily-horoscope": ["day", null], "weekly-horoscope": ["week", null], "monthly-horoscope": ["month", null], "yearly-horoscope": ["year", null], "new-year-horoscope": ["year", null], "love-horoscope": ["day", "love"], "finance-horoscope": ["day", "money"] };
const two = (n) => String(n).padStart(2, "0"), iso = (d) => `${d.y}-${two(d.m)}-${two(d.d)}`;
const zone = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"; } catch { return "UTC"; } };
const KEY = "qt-sign";

export function Signs({ value, onChange, z = "w" }) {
  return <div role="radiogroup" aria-label="Your sign" className="hs-signs">{SIGN_NAMES.map((n, i) => <button key={n} type="button" role="radio" aria-checked={value === i} className="hs-sign" style={{ "--c": TONE[i % 4] }} onClick={() => onChange(i)}><b aria-hidden="true">{GLYPH[i]}{"\uFE0E"}</b>{SIGN_LABEL(i, z)}</button>)}</div>;
}
function Rings({ scores }) {
  return <ul className="grid grid-cols-4 gap-2">{Object.entries(AREAS).map(([k, l]) => { const v = Math.round(scores[k] * 10) / 10; return <li key={k} className="grid justify-items-center gap-1 text-center"><span className="relative grid place-items-center"><svg viewBox="0 0 80 80" className="hs-ring" role="img" aria-label={`${l}: ${v} out of 5`}><circle cx="40" cy="40" r="34" stroke="var(--line)" /><circle key={v} className="on" cx="40" cy="40" r="34" pathLength="100" stroke={AREA[k][1]} style={{ strokeDasharray: `${v * 20} 100` }} /></svg><span className="absolute" style={{ color: AREA[k][1] }}><Icon name={AREA[k][0]} size={20} aria-hidden /></span></span><span className="text-xs font-bold">{l}</span><span className="text-muted text-xs tabular-nums">{v} / 5</span></li>; })}</ul>;
}

export function Horoscope({ id }) {
  const [period0, focus] = PAGES[id], ny = id === "new-year-horoscope", tz = useMemo(zone, []);
  const today = useMemo(() => { const p = localParts(new Date(), tz); return { y: p.y, m: p.m, d: p.d }; }, [tz]);
  const [sign, setSign] = useState(0), [z, setZ] = useState("w"), [period, setPeriod] = useState(period0), [day, setDay] = useState(iso(today)), [yr, setYr] = useState(String(ny ? focusYear() : today.y)), [dob, setDob] = useState("");
  useEffect(() => { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.sign >= 0 && s.sign < 12) { setSign(s.sign); if (s.z === "v") setZ("v"); } } catch { /* nothing kept */ } }, []);
  const keep = (s, y) => { setSign(s); setZ(y); try { localStorage.setItem(KEY, JSON.stringify({ sign: s, z: y })); } catch { /* not kept */ } };
  const d = useMemo(() => { if (period === "year") { const y = Number(yr); return y >= 1900 && y <= 2150 ? { y, m: 1, d: 1 } : null; } const [y, m, dd] = day.split("-").map(Number); return y >= 1900 && y <= 2150 && m && dd ? { y, m, d: dd } : null; }, [period, yr, day]);
  const r = useMemo(() => (d ? horoscope({ sign, z, period, focus, d, tz }) : null), [sign, z, period, focus, d, tz]);
  const glance = useMemo(() => (ny && d ? yearGlance(d.y, z, tz) : null), [ny, d, z, tz]);
  const shift = (n) => { const t = period === "month" && n ? new Date(Date.UTC(today.y, today.m - 1 + Math.sign(n), 1)) : new Date(Date.UTC(today.y, today.m - 1, today.d + n)); setDay(t.toISOString().slice(0, 10)); };
  const step = period === "month" ? 30 : period === "week" ? 7 : 1, name = SIGN_LABEL(sign, z), other = z === "v" ? SIGN_NAMES[sign] : null;
  const quick = period === "day" ? [["Yesterday", -1], ["Today", 0], ["Tomorrow", 1]] : [[`Last ${period}`, -step], [`This ${period}`, 0], [`Next ${period}`, step]];
  const guess = (v) => { setDob(v); const [y, m, dd] = v.split("-").map(Number); if (y > 1800 && m && dd) keep(birthSign(y, m, dd, z, tz), z); };
  const text = r ? [`${name} horoscope, ${r.title}`, ...r.parts.map((p) => `${p.head}: ${p.text}`)].join("\n") : "";
  return (
    <div className="grid gap-5">
      <Panel title="Your sign"><div className="grid gap-4"><Signs value={sign} onChange={(i) => keep(i, z)} z={z} /><div className="flex flex-wrap items-end gap-x-6 gap-y-4"><Field label="Zodiac"><Segmented value={z} onChange={(v) => keep(sign, v)} label="Zodiac" options={[{ value: "w", label: "Western (Sun sign)" }, { value: "v", label: "Vedic (Moon sign)" }]} /></Field><Field label="Not sure? Enter your birthday"><input type="date" className="input" value={dob} onChange={(e) => guess(e.target.value)} /></Field></div>{z === "v" && <p className="text-muted text-xs">For Vedic readings use your Moon sign. From a birthday alone it is taken at noon, so check it with your birth time in the Moon sign tool.</p>}</div></Panel>
      <Panel title="When"><div className="flex flex-wrap items-center gap-3">
        {focus && <Segmented value={period} onChange={setPeriod} label="Period" options={[["day", "Day"], ["week", "Week"], ["month", "Month"]].map(([value, label]) => ({ value, label }))} />}
        {period === "year" ? <Field label="Year"><input className="input w-28" inputMode="numeric" value={yr} onChange={(e) => setYr(e.target.value.replace(/\D/g, "").slice(0, 4))} /></Field> : <>{quick.map(([l, n]) => <button key={l} type="button" className="pill" onClick={() => shift(n)}>{l}</button>)}<input type="date" aria-label="Date" className="input" value={day} onChange={(e) => setDay(e.target.value)} /></>}
      </div></Panel>
      {!r ? <p className="text-muted card p-5 text-sm">Enter a full date from 1900 to 2150.</p> : (
        <div key={`${sign}${z}${r.title}${period}`} className="grid gap-5">
          <section className="hs-hero"><span className="hs-big" aria-hidden="true">{GLYPH[sign]}{"\uFE0E"}</span><h2 className="text-2xl font-extrabold">{name}{other ? ` (${other})` : ""}</h2><p className="mt-1 opacity-90">{r.title}</p>{r.extras && <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">{r.extras.map(([k, v]) => <div key={k}><dt className="inline opacity-80">{k}: </dt><dd className="inline font-bold">{v}</dd></div>)}</dl>}{r.best && <p className="mt-3 text-sm">Best for love: <b>{r.best.love}</b>. Money: <b>{r.best.money}</b>. Work: <b>{r.best.work}</b>.</p>}</section>
          <section className="card p-5"><Rings scores={r.scores} /></section>
          <ul className="grid gap-3 md:grid-cols-2">{r.parts.map((p, i) => <li key={i} className="hs-in card flex gap-3 p-4" style={{ "--i": i }}><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl" style={{ color: "var(--tool)", background: "color-mix(in srgb, var(--tool) 12%, transparent)" }}><Icon name={p.icon} size={20} aria-hidden /></span><span className="min-w-0 text-sm"><b>{p.head}</b><br />{p.text}<br /><span className="text-muted text-xs">{p.why}</span></span></li>)}</ul>
          {r.times?.length > 0 && <Panel title="Times to know"><ul className="grid gap-3">{r.times.map((t, i) => <li key={i} className="hs-in flex gap-3 text-sm" style={{ "--i": i }}><b className="w-20 shrink-0 tabular-nums" style={{ color: "var(--tool)" }}>{t.time}</b><span>{t.text} <span className="text-muted text-xs">({t.why})</span></span></li>)}</ul></Panel>}
          {r.rows && <Panel title={period === "year" ? "Month by month" : "Day by day"}><ul className="grid gap-3">{r.rows.map((x, i) => <li key={x.label} className="grid gap-x-4 gap-y-2 border-b border-[var(--line)] pb-3 text-sm last:border-0 sm:grid-cols-[6rem_1fr_9rem] sm:items-center"><b>{x.label}</b><span>{x.text}</span><span className="grid gap-1" role="img" aria-label={Object.entries(AREAS).slice(0, 3).map(([k, l]) => `${l} ${x.scores[k].toFixed(1)} of 5`).join(", ")}>{["love", "money", "work"].map((k) => <span key={k} className="flex items-center gap-2"><span style={{ color: AREA[k][1] }}><Icon name={AREA[k][0]} size={12} aria-hidden /></span><span className="hs-bar flex-1" style={{ "--b": AREA[k][1], "--i": i }}><i style={{ width: `${x.scores[k] * 20}%` }} /></span></span>)}</span></li>)}</ul></Panel>}
          {glance && <Panel title={`${d.y} for all 12 signs`}><ul className="grid gap-3 sm:grid-cols-2">{glance.map((g) => <li key={g.sign} className="flex gap-3 text-sm"><b className="text-xl" style={{ color: TONE[g.sign % 4] }} aria-hidden="true">{GLYPH[g.sign]}{"\uFE0E"}</b><span><b>{SIGN_LABEL(g.sign, z)}:</b> {g.text}</span></li>)}</ul></Panel>}
          <div className="flex flex-wrap items-center gap-3"><CopyButton text={text} label="Copy horoscope" /></div>
        </div>
      )}
      <p className="text-muted text-xs leading-relaxed">How it works: your sign is house 1, and each planet speaks through the house it is in on that date. The scores are our own, from the same positions. Times are in {tz}. {FUN}</p>
    </div>
  );
}

// ─── Sun sign with the exact degree ───────────────────────────────────────────
export function SunSign() {
  const [v, setV] = useState({ date: "1990-03-14", time: "", at: PLACES[0] });
  useEffect(() => { setV((o) => ({ ...o, at: defaultPlaceFor(zone()) })); }, []);
  const [y, m, d] = v.date.split("-").map(Number), ok = y >= 1800 && y <= 2199 && m && d, [hh, mm] = v.time ? v.time.split(":").map(Number) : [12, 0], t = ok ? instantAt(y, m, d, hh, mm, v.at.tz) : null, x = ok ? lon("Sun", t) : 0, s = signOf(x), z = ZODIAC[s];
  const a = ok ? instantAt(y, m, d, 0, 0, v.at.tz) : null, change = ok ? Array.from({ length: 12 }, (_, i) => crossings((q) => gap(lon("Sun", q), i * 30), a, new Date(+a + 86400000), 21600000).map((c) => ({ ...c, i }))).flat()[0] : null;
  return (
    <div className="grid gap-5">
      <Panel title="Your birthday"><div className="grid gap-4"><div className="grid gap-4 sm:grid-cols-2"><Field label="Date of birth"><input type="date" className="input w-full" value={v.date} onChange={(e) => setV((o) => ({ ...o, date: e.target.value }))} /></Field><Field label="Time (only matters near a sign change)"><input type="time" className="input w-full" value={v.time} onChange={(e) => setV((o) => ({ ...o, time: e.target.value }))} /></Field></div><PlacePicker place={v.at} onChange={(p) => setV((o) => ({ ...o, at: p }))} /></div></Panel>
      {!ok ? <p className="text-muted card p-5 text-sm">Enter a full date.</p> : <><section key={s} className="hs-hero hs-in" aria-live="polite"><span className="hs-big" aria-hidden="true">{GLYPH[s]}{"\uFE0E"}</span><p className="opacity-90">Your Sun sign</p><h2 className="text-4xl font-extrabold">{z.name}</h2><p className="mt-1">Sun at {degree(x)}</p></section>
        <Panel title="About your sign"><p className="text-sm">{z.text}</p><dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">{[["Element", z.element], ["Mode", z.modality], ["Ruler", z.ruler], ["Usual dates", z.dates]].map(([k, q]) => <div key={k}><dt className="text-muted inline">{k}: </dt><dd className="inline font-semibold">{q}</dd></div>)}</dl><p className="mt-3 text-sm">{change ? <><b>You were born on a cusp day.</b> The Sun moved into {SIGN_NAMES[change.i]} at {clock(change.date, v.at.tz)} on {dayText(change.date, v.at.tz)}. {v.time ? "Your time settles it." : "Add your birth time to be sure."}</> : "The Sun stayed in this sign all day, so your birth time does not change the answer."}</p></Panel></>}
      <p className="text-muted text-xs">This is the Western (tropical) sign. {FUN}</p>
    </div>
  );
}

// ─── FLAMES with the letters crossed out ──────────────────────────────────────
export function FlamesGame() {
  const [a, setA] = useState("Asha"), [b, setB] = useState("Rohan"), [step, setStep] = useState(99), timer = useRef(0), la = [...lettersOf(a)], lb = [...lettersOf(b)], ok = la.length > 0 && lb.length > 0;
  const outA = la.map(() => false), outB = lb.map(() => false);
  la.forEach((c, i) => { const j = lb.findIndex((x, k) => x === c && !outB[k]); if (j >= 0) { outA[i] = true; outB[j] = true; } });
  const r = ok ? flames(a, b) : null, order = [];
  if (r && r.count) { const pool = [...FLAMES]; let at = 0; while (pool.length > 1) { at = (at + r.count - 1) % pool.length; order.push(pool.splice(at, 1)[0]); if (at >= pool.length) at = 0; } } else if (r) FLAMES.forEach((x) => { if (x !== r.result) order.push(x); });
  useEffect(() => { clearInterval(timer.current); if (step < order.length) timer.current = setInterval(() => setStep((s) => s + 1), 600); return () => clearInterval(timer.current); }, [step, order.length]);
  const done = step >= order.length;
  return (
    <div className="grid gap-5">
      <Panel title="Two names"><div className="grid gap-4 sm:grid-cols-2">{[["First name", a, setA], ["Second name", b, setB]].map(([l, x, set]) => <Field key={l} label={l}><input className="input w-full" value={x} maxLength={40} onChange={(e) => { set(e.target.value); setStep(99); }} /></Field>)}</div><button type="button" className="btn btn-primary mt-4" disabled={!ok} onClick={() => setStep(0)}><Icon name="play" size={16} aria-hidden /> Play it step by step</button></Panel>
      {!ok ? <p className="text-muted card p-5 text-sm">Type two names with letters from A to Z.</p> : <><Panel title={`1. Cross out the letters they share: ${r.count} left`}><div className="grid gap-2">{[[la, outA], [lb, outB]].map(([l, o], k) => <p key={k} className="flex flex-wrap gap-1 uppercase">{l.map((c, i) => <span key={i} className="fl-c" data-out={o[i]}>{c}</span>)}</p>)}</div></Panel>
        <Panel title={r.count ? `2. Count ${r.count} round FLAMES until one is left` : "2. Nothing is left to count"}><ul className="flex flex-wrap gap-2">{FLAMES.map((f, i) => { const k = order.indexOf(f), out = k >= 0 && step > k; return <li key={f.letter} className="grid justify-items-center gap-1 text-xs font-semibold"><span className="fl-l" style={{ "--i": i }} data-out={out} data-win={done && f === r.result}>{f.letter}</span>{f.name || f.label}</li>; })}</ul><p className="mt-4 min-h-14 text-sm" aria-live="polite">{done ? <><b className="text-2xl" style={{ color: "var(--tool)" }}>{r.result.name || r.result.label}</b><br />{r.result.text}</> : "Counting..."}</p></Panel></>}
      <p className="text-muted text-xs">A school game from paper and pencil days. It is only for fun and says nothing about real people.</p>
    </div>
  );
}
