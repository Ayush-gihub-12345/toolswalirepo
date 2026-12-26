"use client";

import "./panchang.css";
import { useEffect, useMemo, useState } from "react";
import Icon from "@/components/Icon";
import { CopyButton, Field, Panel } from "../../kit.jsx";
import { PlacePicker } from "../calendar_tools/calendar-tools.jsx";
import { PLACES, defaultPlaceFor } from "@/lib/qubit/calendars.js";
import { clock, dayText, localParts, when } from "@/lib/qubit/ephem.js";
import { WEEKDAY, dayTimes, panchangDay } from "@/lib/qubit/panchang-day.js";

// Today's panchang and its parts, each on its own page, for the visitor's place. Worked out in this browser; the clock
// moves on by itself.

const KEY = "qt-place", NOTE = "Worked out from the real Sun and Moon with the Lahiri ayanamsa. A printed panchang can differ by a minute or two. It is a tradition, so use it as a guide and not as a rule.";
const HORA_HI = { Sun: "Surya", Moon: "Chandra", Mars: "Mangal", Mercury: "Budh", Jupiter: "Guru", Venus: "Shukra", Saturn: "Shani" }, HORA_FOR = { Sun: "meeting people in charge", Moon: "home, food and travel", Mars: "sport and bold action", Mercury: "study, calls and trade", Jupiter: "prayer, learning and money", Venus: "love, art and shopping", Saturn: "slow, steady work" }, HORA_BG = { Sun: "#ea580c", Moon: "#64748b", Mars: "#dc2626", Mercury: "#16a34a", Jupiter: "#ca8a04", Venus: "#db2777", Saturn: "#334155" };
const PAGES = { "today-panchang": ["all", 0], "tomorrow-panchang": ["all", 1], "rahu-kaal-today": ["rahu", 0], "tithi-today": ["tithi", 0], "vaar-today": ["vaar", 0], "hora-today": ["hora", 0], "karana-today": ["karana", 0], "yoga-today": ["yoga", 0], "nakshatra-today": ["nakshatra", 0], "abhijit-muhurat-today": ["abhijit", 0], "brahma-muhurta-today": ["brahma", 0] };
const LABEL = { tithi: "Tithi", nakshatra: "Nakshatra", yoga: "Yoga", karana: "Karana" }, ICON = { tithi: "moon", nakshatra: "star", yoga: "sparkles", karana: "layers" };
const add = (d, n) => { const t = new Date(Date.UTC(d.y, d.m - 1, d.d + n)); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() }; }, iso = (d) => `${d.y}-${String(d.m).padStart(2, "0")}-${String(d.d).padStart(2, "0")}`;
const inside = (s, t) => t >= s.from && t < s.to, left = (ms) => { const m = Math.max(0, Math.round(ms / 60000)); return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`; };
const Head = ({ icon, children }) => <span className="inline-flex items-center gap-2"><Icon name={icon} size={16} aria-hidden />{children}</span>;

function SunPath({ p, now, tz }) {
  const k = (t) => (t - p.rise) / (p.set - p.rise), xy = (q) => [20 + 260 * q, 105 - 85 * Math.sin(Math.PI * q)], a = k(p.rahu.from), b = k(p.rahu.to), pts = (f, t) => Array.from({ length: 13 }, (_, i) => xy(f + ((t - f) * i) / 12).map((v) => v.toFixed(1)).join(" ")).join("L"), q = k(now), up = q >= 0 && q <= 1, [sx, sy] = xy(Math.max(0, Math.min(1, q)));
  return <svg viewBox="0 0 300 132" className="pn-arc" role="img" aria-label={`Sunrise ${clock(p.rise, tz)}, sunset ${clock(p.set, tz)}, Rahu Kaal ${clock(p.rahu.from, tz)} to ${clock(p.rahu.to, tz)}`}><path d="M6 105H294" stroke="#fff" strokeOpacity=".5" /><path d={`M${pts(0, 1)}`} fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth="2.5" strokeDasharray="4 5" /><path d={`M${pts(a, b)}`} fill="none" stroke="#450a0a" strokeWidth="7" strokeLinecap="round" /><text x={xy((a + b) / 2)[0]} y={xy((a + b) / 2)[1] + 19} textAnchor="middle" fontSize="9" fontWeight="700" fill="#fff">Rahu Kaal</text>{up && <circle className="pn-sun" cx={sx} cy={sy} r="10" fill="#fef3c7" />}<text x="20" y="122" fontSize="10" fontWeight="700" fill="#fff" textAnchor="middle">{clock(p.rise, tz)}</text><text x="280" y="122" fontSize="10" fontWeight="700" fill="#fff" textAnchor="middle">{clock(p.set, tz)}</text></svg>;
}
function Strip({ list, now, colour, name }) {
  const a = +list[0].from, b = +list.at(-1).to, on = now >= a && now < b;
  return <div className="relative py-1" aria-hidden="true"><div className="pn-strip">{list.map((s, i) => <span key={i} style={{ width: `${((s.to - s.from) / (b - a)) * 100}%`, background: colour(s) }}>{name(s)}</span>)}{on && <i className="pn-now" style={{ left: `${((now - a) / (b - a)) * 100}%` }} />}</div></div>;
}
function Rows({ list, now, tz, title, sub }) {
  return <ul className="grid gap-1">{list.map((s, i) => { const on = inside(s, now); return <li key={i} className="pn-row flex flex-wrap items-baseline gap-x-4 gap-y-0.5 px-2 py-2 text-sm" data-on={on} style={{ "--i": i }}><b className="min-w-40" style={{ color: on ? "var(--tool)" : undefined }}>{title(s)}{on ? " (now)" : ""}</b><span className="tabular-nums">{when(s.from, tz).replace(/ \d{4},/, ",")} to {when(s.to, tz).replace(/ \d{4},/, ",")}</span>{sub && <span className="text-muted basis-full">{sub(s)}</span>}</li>; })}</ul>;
}
const Facts = ({ rows }) => <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">{rows.filter(Boolean).map(([k, v]) => <div key={k} className="flex flex-wrap justify-between gap-x-4 border-b border-[var(--line)] pb-1.5"><dt className="text-muted">{k}</dt><dd className="text-end font-semibold tabular-nums">{v}</dd></div>)}</dl>;

export function PanchangToday({ id }) {
  const [view, shift] = PAGES[id], [at, setAt] = useState(PLACES[0]), [now, setNow] = useState(() => new Date()), [pick, setPick] = useState(null);
  useEffect(() => { let p; try { p = JSON.parse(localStorage.getItem(KEY)); } catch { /* nothing kept */ } if (p && Number.isFinite(p.lat) && Number.isFinite(p.lon) && p.tz) setAt(p); else { try { setAt(defaultPlaceFor(Intl.DateTimeFormat().resolvedOptions().timeZone)); } catch { /* keep New Delhi */ } } }, []);
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 30000); return () => clearInterval(t); }, []);
  const place = (p) => { setAt(p); try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* not kept */ } };
  const lp = localParts(now, at.tz), today = iso({ y: lp.y, m: lp.m, d: lp.d }), day = pick || iso(add({ y: lp.y, m: lp.m, d: lp.d }, shift));
  const res = useMemo(() => { const [y, m, d] = day.split("-").map(Number); if (!(y >= 1900 && y <= 2100 && m && d)) return { error: "Pick a date from 1900 to 2100." }; try { const w = Array.from({ length: 7 }, (_, i) => { const q = add({ y, m, d }, i); return { q, ...dayTimes(q, at) }; }); return { d: { y, m, d }, p: panchangDay({ y, m, d }, at), week: w }; } catch (e) { return { error: String(e.message || e) }; } }, [day, at]);
  const { p, week } = res, tz = at.tz, t = p && now >= p.rise && now < p.next ? now : null, ref = t || p?.rise, R = (r) => `${clock(r.from, tz)} to ${clock(r.to, tz)}`, date = p && dayText(p.rise, tz);
  let hero = null;
  if (p) {
    const cur = (l) => l.find((s) => inside(s, ref)) || l[0], span = (label, r, name) => ({ label, value: name || R(r), note: t ? (inside(r, t) ? `On now, ${left(r.to - t)} left` : t < r.from ? `Starts in ${left(r.from - t)}` : "Over for today") : date, seg: r });
    if (LABEL[view]) { const s = cur(p[view]); hero = { label: `${LABEL[view]} ${t ? "right now" : `at sunrise, ${date}`}`, value: s.full || s.name, note: `until ${when(s.to, tz)}${t ? `, ${left(s.to - t)} left` : ""}`, seg: s, text: s.text }; }
    else if (view === "rahu") hero = span(`Rahu Kaal, ${date}`, p.rahu); else if (view === "abhijit") hero = { ...span(`Abhijit Muhurat, ${date}`, p.abhijit), text: p.wd === 3 ? "On Wednesdays most traditions do not use Abhijit, because it overlaps with Rahu Kaal." : "The eighth of the fifteen parts of the day, around local noon. It is read as good for almost any work." };
    else if (view === "brahma") hero = { ...span(`Brahma Muhurta, ${date}`, p.brahma), text: "It runs from 96 to 48 minutes before sunrise. By tradition it is the time for prayer, meditation and study." };
    else if (view === "vaar") hero = { label: date, value: p.vaar.name, note: `${p.vaar.day}, ruled by ${p.vaar.planet}`, text: `Good for ${p.vaar.good}. ${p.vaar.custom}` };
    else if (view === "hora") { const s = cur(p.hora); hero = { label: t ? "Hora right now" : `First hora, ${date}`, value: `${s.lord} (${HORA_HI[s.lord]})`, note: `${R(s)}${t ? `, ${left(s.to - t)} left` : ""}`, seg: s, text: `Suits ${HORA_FOR[s.lord]}.` }; }
    else { const s = cur(p.tithi); hero = { label: `${day === today ? "Today, " : ""}${WEEKDAY[p.wd]}, ${date}`, value: s.full, note: `${p.month}${p.north ? ` (${p.north} in North India)` : ""}, Vikram Samvat ${p.vikram}` }; }
  }
  const till = (l) => `${l[0].full || l[0].name} until ${when(l[0].to, tz).replace(/ \d{4},/, ",")}${l[1] ? `, then ${l[1].full || l[1].name}` : ""}`;
  const main = p && [["Tithi", till(p.tithi)], ["Nakshatra", till(p.nakshatra)], ["Yoga", till(p.yoga)], ["Karana", till(p.karana)], ["Vaar", `${p.vaar.name} (${p.vaar.day})`], ["Moon sign", `${p.moonRashi[0]} (${p.moonRashi[1]})`], ["Sun sign", `${p.sunRashi[0]} (${p.sunRashi[1]})`], ["Shaka Samvat", p.shaka]];
  const times = p && [["Sunrise", clock(p.rise, tz)], ["Sunset", clock(p.set, tz)], ["Moonrise", p.moonrise ? clock(p.moonrise, tz) : "none today"], ["Moonset", p.moonset ? clock(p.moonset, tz) : "none today"]], good = p && [["Brahma Muhurta", R(p.brahma)], ["Abhijit Muhurat", p.wd === 3 ? "not used on Wednesday" : R(p.abhijit)], ["Godhuli (dusk)", R(p.godhuli)]], bad = p && [["Rahu Kaal", R(p.rahu)], ["Yamaganda", R(p.yama)], ["Gulika Kaal", R(p.gulika)], ...p.karana.filter((k) => /Bhadra/.test(k.name)).map((k) => ["Bhadra", `${when(k.from, tz).replace(/ \d{4},/, ",")} to ${when(k.to, tz).replace(/ \d{4},/, ",")}`])];
  const weekOf = (f, name) => <Panel title={<Head icon="calendar">{`${name} for seven days`}</Head>}><ul className="grid gap-1 text-sm">{week.map((w, i) => <li key={i} className="pn-row flex justify-between gap-4 border-b border-[var(--line)] px-2 py-1.5 last:border-0" style={{ "--i": i }}><span>{WEEKDAY[w.wd]}, {dayText(w.rise, tz)}</span><b className="tabular-nums">{f(w)}</b></li>)}</ul></Panel>;
  const tone = (s) => (s.good === false ? "#dc2626" : "#16a34a");
  return (
    <div className="grid gap-5">
      {!p && <p className="text-muted card p-5 text-sm">{res.error}</p>}
      {p && <section className="pn-hero" data-night={now < p.rise || now > p.set} aria-live="polite"><p className="text-sm font-semibold opacity-90">{hero.label}</p><h2 className="mt-1 text-3xl font-extrabold sm:text-4xl">{hero.value}</h2><p className="mt-1 text-sm tabular-nums">{hero.note}</p>{hero.seg && t && inside(hero.seg, t) && <div className="pn-bar mt-3"><i style={{ width: `${((t - hero.seg.from) / (hero.seg.to - hero.seg.from)) * 100}%` }} /></div>}{hero.text && <p className="mt-3 max-w-2xl text-sm">{hero.text}</p>}{/all|rahu|abhijit|brahma/.test(view) && <SunPath p={p} now={+now} tz={tz} />}</section>}
      <Panel title={<Head icon="calendar">Day and place</Head>}><div className="grid gap-4"><div className="flex flex-wrap items-end gap-3"><Field label="Date"><input type="date" className="input" min="1900-01-01" max="2100-12-31" value={day} onChange={(e) => setPick(e.target.value || null)} /></Field>{[["Today", 0], ["Tomorrow", 1]].map(([l, n]) => <button key={l} type="button" className="pill" data-active={day === iso(add({ y: lp.y, m: lp.m, d: lp.d }, n))} onClick={() => setPick(iso(add({ y: lp.y, m: lp.m, d: lp.d }, n)))}>{l}</button>)}</div><PlacePicker place={at} onChange={place} /></div></Panel>
      {p && <>
        {view === "all" && <><Panel title={<Head icon="star">The five parts</Head>}><Facts rows={main} /></Panel><div className="grid gap-5 md:grid-cols-3"><Panel title={<Head icon="eye">Sun and Moon</Head>}><Facts rows={times} /></Panel><Panel title={<Head icon="check">Good times</Head>}><Facts rows={good} /></Panel><Panel title={<Head icon="x">Times to avoid</Head>}><Facts rows={bad} /></Panel></div><Panel title={<Head icon="list">Choghadiya of the day</Head>}><Strip list={p.choghadiya.slice(0, 8)} now={+now} colour={(s) => (/Amrit|Shubh|Labh/.test(s.name) ? "#16a34a" : s.name === "Char" ? "#0284c7" : "#dc2626")} name={(s) => s.name} /><p className="text-muted mt-2 text-xs">Green is good, blue is fine for travel and red is avoided. From sunrise to sunset.</p></Panel></>}
        {LABEL[view] && <Panel title={<Head icon={ICON[view]}>{`${LABEL[view]} from sunrise to sunrise`}</Head>}>{(view === "yoga" || view === "karana") && <Strip list={p[view]} now={+now} colour={tone} name={(s) => s.name.replace(/ \(.*/, "")} />}<Rows list={p[view]} now={now} tz={tz} title={(s) => s.full || s.name} sub={(s) => (view === "nakshatra" ? `Ruler ${s.lord}, deity ${s.god}. ${s.text}` : s.text)} /></Panel>}
        {view === "hora" && <Panel title={<Head icon="list">All 24 horas</Head>}><Strip list={p.hora} now={+now} colour={(s) => HORA_BG[s.lord]} name={(s) => s.lord.slice(0, 2)} /><div className="mt-3"><Rows list={p.hora} now={now} tz={tz} title={(s) => `${s.lord} (${HORA_HI[s.lord]})`} sub={(s) => `${s.day ? "Day" : "Night"}: ${HORA_FOR[s.lord]}`} /></div></Panel>}
        {view === "rahu" && <><Panel title={<Head icon="x">Times to avoid today</Head>}><Facts rows={bad} /><p className="mt-3 text-sm">By tradition new work, journeys and purchases are not started in Rahu Kaal. Work already begun can go on.</p></Panel>{weekOf((w) => R(w.rahu), "Rahu Kaal")}</>}
        {view === "abhijit" && weekOf((w) => (w.wd === 3 ? "not used" : R(w.abhijit)), "Abhijit Muhurat")}{view === "brahma" && weekOf((w) => R(w.brahma), "Brahma Muhurta")}
        {view === "vaar" && <Panel title={<Head icon="calendar">About the day</Head>}><Facts rows={[["Planet", p.vaar.planet], ["Deity", p.vaar.god], ["Colour", p.vaar.colour], ["Runs from", when(p.rise, tz)], ["Until the next sunrise", when(p.next, tz)]]} /><p className="mt-3 text-sm">A vaar runs from sunrise to sunrise, not from midnight.</p></Panel>}
        <div><CopyButton text={[`Panchang for ${WEEKDAY[p.wd]}, ${date}, ${at.name}`, ...[...main, ...times, ...good, ...bad].map(([k, v]) => `${k}: ${v}`)].join("\n")} label="Copy the full panchang" /></div>
      </>}
      <p className="text-muted text-xs leading-relaxed">Times are in {tz}, on a 24-hour clock. {NOTE}</p>
    </div>
  );
}
