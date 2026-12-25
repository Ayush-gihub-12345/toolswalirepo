"use client";

// The Moon tools. Each is a few boxes and a function that turns them into a picture, some facts and a table.
// Answers change as you type. Sums are in lib/qubit/moon.js and pictures in moon-art.jsx.
import { useEffect, useMemo, useState } from "react";
import "./moon.css";
import * as M from "@/lib/qubit/moon.js";
import { DAY, SIGN_NAMES, clock, dayText, instantAt, localParts, moonQuarters, signOf, utc, when } from "@/lib/qubit/ephem.js";
import { Bars, CraterShadow, Compass, Disc, Dome, Frame, Impact, Jumpers, LunarShadow, Orbit, Ring, Scale, Sky, SolarCover, project, useClock } from "./moon-art.jsx";

const CITIES = [
  ["Delhi", 28.61, 77.21, "Asia/Kolkata"], ["Mumbai", 19.08, 72.88, "Asia/Kolkata"], ["Kolkata", 22.57, 88.36, "Asia/Kolkata"], ["Chennai", 13.08, 80.27, "Asia/Kolkata"], ["Bengaluru", 12.97, 77.59, "Asia/Kolkata"],
  ["Dubai", 25.2, 55.27, "Asia/Dubai"], ["Singapore", 1.35, 103.82, "Asia/Singapore"], ["Tokyo", 35.68, 139.69, "Asia/Tokyo"], ["Sydney", -33.87, 151.21, "Australia/Sydney"],
  ["London", 51.51, -0.13, "Europe/London"], ["Paris", 48.86, 2.35, "Europe/Paris"], ["Moscow", 55.76, 37.62, "Europe/Moscow"], ["Cairo", 30.04, 31.24, "Africa/Cairo"], ["Nairobi", -1.29, 36.82, "Africa/Nairobi"],
  ["New York", 40.71, -74.01, "America/New_York"], ["Chicago", 41.88, -87.63, "America/Chicago"], ["Los Angeles", 34.05, -118.24, "America/Los_Angeles"], ["São Paulo", -23.55, -46.63, "America/Sao_Paulo"],
];
const myZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
const cityOf = (n) => { const [name, lat, lon, tz] = CITIES.find((c) => c[0] === n) || CITIES[0]; return { name, lat, lon, tz }; };
const firstPlace = () => { const tz = myZone(), hit = CITIES.find((c) => c[3] === tz || (tz === "Asia/Calcutta" && c[0] === "Delhi")); return cityOf(hit ? hit[0] : "London"); };

const pad = (n) => String(n).padStart(2, "0");
const stamp = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
const num = (x, d = 0) => Number(x).toLocaleString("en-US", { maximumFractionDigits: d });
const pct = (x, d = 1) => `${num(x * 100, d)}%`;
const big = (x) => (x >= 1e6 || (x && Math.abs(x) < 0.001) ? x.toExponential(3) : num(x, 3));
const span = (min) => (min >= 60 ? `${Math.floor(min / 60)} h ${Math.round(min % 60)} min` : `${Math.round(min)} min`);
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const parts = (s) => { const [y, m, d, hh = 12, mm = 0] = String(s).split(/\D/).map(Number); return { y, m, d, hh, mm }; };
const instant = (s, tz) => { const p = parts(s); if (!p.y || !p.m || !p.d) throw new Error("Choose a date."); if (p.y < 1700 || p.y > 2300) throw new Error("Choose a year from 1700 to 2300."); return instantAt(p.y, p.m, p.d, p.hh, p.mm, tz); };
const positive = (x, what) => { const n = Number(x); if (!(n > 0) || !Number.isFinite(n)) throw new Error(`Enter ${what} above zero.`); return n; };

// ─── Boxes ────────────────────────────────────────────────────────────────────
const WHEN = { k: "when", label: "Date and time", t: "datetime-local" };
const DATE = { k: "date", label: "Date", t: "date" };
const FROM = { k: "date", label: "From this date", t: "date" };
const PLACE = { k: "place", label: "Place", t: "place" };
const YEAR = { k: "year", label: "Year", t: "number", d: () => new Date().getFullYear(), min: 1700, max: 2300 };
const n = (k, label, d, extra) => ({ k, label, t: "number", d, ...extra });
const pick = (k, label, options, d) => ({ k, label, t: "pick", options, d: d ?? options[0][0] });
const range = (k, label, d, min, max, step, unit = "") => ({ k, label, t: "range", d, min, max, step, unit });
const same = (list) => list.map((x) => [x, x]);
const startOf = (f) => (typeof f.d === "function" ? f.d() : f.d ?? (f.t === "datetime-local" ? stamp() : f.t === "date" ? stamp().slice(0, 10) : f.t === "place" ? firstPlace() : ""));

function Place({ value, onChange }) {
  const [note, setNote] = useState("");
  const locate = () => {
    setNote("Finding you…");
    navigator.geolocation?.getCurrentPosition(
      ({ coords }) => { setNote(""); onChange({ name: "My location", lat: +coords.latitude.toFixed(3), lon: +coords.longitude.toFixed(3), tz: myZone() }); },
      () => setNote("Location was not shared. Pick a city or type the numbers."),
    );
  };
  const set = (k, v) => onChange({ ...value, name: "Custom", [k]: v === "" ? "" : Number(v) });
  return (
    <fieldset className="qm-wide qm-ask">
      <label className="grid gap-1.5 text-sm"><span className="font-semibold">City</span>
        <select className="input" value={CITIES.some((c) => c[0] === value.name) ? value.name : ""} onChange={(e) => e.target.value && onChange(cityOf(e.target.value))}>
          <option value="">{value.name}</option>
          {CITIES.map((c) => <option key={c[0]} value={c[0]}>{c[0]}</option>)}
        </select>
      </label>
      <label className="grid gap-1.5 text-sm"><span className="font-semibold">Latitude</span><input className="input" type="number" min="-90" max="90" step="0.01" value={value.lat} onChange={(e) => set("lat", e.target.value)} /></label>
      <label className="grid gap-1.5 text-sm"><span className="font-semibold">Longitude (east +)</span><input className="input" type="number" min="-180" max="180" step="0.01" value={value.lon} onChange={(e) => set("lon", e.target.value)} /></label>
      <button type="button" className="btn btn-soft" onClick={locate}>Use my location</button>
      <p className="text-muted qm-wide text-xs">{note || `Times are shown in ${value.tz}.`}</p>
    </fieldset>
  );
}

function Box({ f, value, onChange }) {
  if (f.t === "place") return <Place value={value} onChange={onChange} />;
  return (
    <label className={`grid gap-1.5 text-sm ${f.t === "range" ? "qm-wide" : ""}`}>
      <span className="font-semibold">{f.label}{f.t === "range" && <span className="text-muted ml-2 tabular-nums">{value}{f.unit}</span>}</span>
      {f.t === "pick" ? (
        <select className="input" value={value} onChange={(e) => onChange(e.target.value)}>{f.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
      ) : f.t === "range" ? (
        <input type="range" className="w-full accent-[var(--tool)]" min={f.min} max={f.max} step={f.step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
      ) : f.t === "date" ? (
        <span className="flex gap-2"><input className="input min-w-0 flex-1" type="date" value={value} onChange={(e) => e.target.value && onChange(e.target.value)} /><button type="button" className="btn btn-soft" onClick={() => onChange(stamp().slice(0, 10))}>Today</button></span>
      ) : (
        <input className="input" type={f.t} min={f.min} max={f.max} step={f.t === "number" ? "any" : undefined} value={value} onChange={(e) => onChange(e.target.value)} />
      )}
    </label>
  );
}

// ─── Shared pieces of answers ─────────────────────────────────────────────────
const moonArt = (i, size = 230) => <Disc angle={i.angle} size={size} label={`${i.name}, ${pct(i.lit, 0)} lit`} />;
const phaseFacts = (i) => [["Phase", `${M.PHASE_EMOJI[M.phaseIndex(i.angle)]} ${i.name}`], ["Lit", pct(i.lit)], ["Age", `${num(i.age, 1)} days`], ["Distance", `${num(i.km)} km`]];
const mini = (date, tz, title, angle) => (
  <div key={+date} style={{ animationDelay: `${(date % 7) * 40}ms` }}><Disc angle={angle} size={72} glow={false} /><b>{title}</b><span>{dayText(date, tz)}</span></div>
);
const upcoming = (target, from, count) => { const out = []; let t = from; for (let i = 0; i < count; i++) { t = M.nextPhase(target, t); out.push(t); t = new Date(t.getTime() + 20 * DAY); } return out; };
const countdown = (date, from) => { const d = (date - from) / DAY; return d < 1 ? `${span(d * 1440)} away` : `${num(d, 1)} days away`; };
const nextOne = (target, name) => ({
  f: [WHEN],
  run: (v) => {
    const tz = myZone(), from = instant(v.when, tz), list = upcoming(target, from, 12);
    return {
      lead: [`Next ${name}`, when(list[0], tz), countdown(list[0], from)],
      art: <><Disc angle={target || 0} size={200} /><Ring share={1 - (list[0] - from) / (M.MOON.synodic * DAY)} big={num((list[0] - from) / DAY, 1)} small="days to go" /></>,
      head: ["Date and time", "Distance", "Note"], rows: list.map((d) => { const km = M.distanceKm(d); return [when(d, tz), `${num(km)} km`, km <= M.SUPER_KM ? `Super ${name}` : km >= 405000 ? `Micro ${name}` : ""]; }),
    };
  },
});

const SIGNS = "♈♉♊♋♌♍♎♏♐♑♒♓";
// The southern hemisphere sees the Moon turned round, so waxing and waning pictures swap.
const emoji = (i, south) => M.PHASE_EMOJI[south ? (8 - i) % 8 : i];
const HEMI = pick("hemi", "Hemisphere", [["n", "Northern"], ["s", "Southern"]]);
const isoDay = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;

/** A month of Moon pictures. A main phase is named only on the day it happens; tap a day to choose it. */
function MonthCalendar({ value, onPick, south }) {
  const tz = myZone(), p = parts(value), { y, m } = p;
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate(), first = utc(y, m, 1, 12).getUTCDay(), today = stamp().slice(0, 10);
  const start = instantAt(y, m, 1, 0, 0, tz), end = instantAt(y, m + 1, 1, 0, 0, tz);
  const quarter = new Map(moonQuarters(start, end).map((q) => [localParts(q.date, tz).d, q.i * 2]));
  const move = (by) => { const d = utc(y, m + by, 1, 12); onPick(isoDay(d.getUTCFullYear(), d.getUTCMonth() + 1, Math.min(p.d, 28))); };
  return (
    <div className="qm-month">
      <div>
        <button type="button" aria-label="Previous month" onClick={() => move(-1)}>‹</button>
        <b>{new Intl.DateTimeFormat("en", { month: "long", year: "numeric", timeZone: "UTC" }).format(utc(y, m, 15, 12))}</b>
        <button type="button" aria-label="Next month" onClick={() => move(1)}>›</button>
      </div>
      <div className="qm-grid">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => <span key={d}>{d}</span>)}
        {Array.from({ length: first }, (_, i) => <i key={`x${i}`} />)}
        {Array.from({ length: days }, (_, k) => {
          const d = k + 1, i = quarter.get(d) ?? Math.floor(M.phaseAngle(instantAt(y, m, d, 12, 0, tz)) / 90) * 2 + 1, iso = isoDay(y, m, d);
          return <button key={d} type="button" title={M.PHASES[i]} aria-pressed={iso === value} data-today={iso === today || undefined} style={{ animationDelay: `${d * 14}ms` }} onClick={() => onPick(iso)}><b>{emoji(i, south)}</b>{d}</button>;
        })}
      </div>
    </div>
  );
}

const riseRows = (p, at, days) => Array.from({ length: days }, (_, i) => {
  const d = utc(p.y, p.m, p.d + i, 12), r = M.moonDayAt(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate(), at);
  return { date: r.start, ...r };
});
const t = (date, tz) => (date ? clock(date, tz) : "none");

function position(v) {
  const at = v.place, date = instant(v.when, at.tz), p = M.skyPosition(date, at), path = M.night(parts(v.when).y, parts(v.when).m, parts(v.when).d - (parts(v.when).hh < 12 ? 1 : 0), at, 30);
  return { at, date, p, path };
}

// Features lit and near the edge of night, for a phase angle.
const nearTerminator = (angle) => M.FEATURES.map((f) => ({ ...f, sun: M.sunHeight(f.lat, f.lon, angle) })).filter((f) => f.sun > 0 && f.sun < 15).sort((a, b) => a.sun - b.sun);
const marks = (list, libLat = 0, libLon = 0) => list.map((f) => { const p = project(f.lat, f.lon, libLat, libLon); return <g key={f.name}><circle cx={p.x * 100} cy={p.y * 100} r="3.5" fill="none" stroke="#fde047" strokeWidth="1.5" /><text x={p.x * 100 + (p.x > 0.4 ? -5 : 5)} y={p.y * 100 + 3} fill="#fef9c3" fontSize="7.5" fontWeight="700" textAnchor={p.x > 0.4 ? "end" : "start"} stroke="#000" strokeWidth="2" paintOrder="stroke">{f.name}</text></g>; });

// A picture that plays a whole cycle by itself until the slider is moved.
function Cycle({ day, playing, children }) {
  const clockT = useClock(playing);
  const d = playing ? (clockT * 3) % M.MOON.synodic : day;
  return children((d / M.MOON.synodic) * 360, d);
}
const PLAY = pick("play", "Animation", [["yes", "Playing"], ["no", "Paused (use the slider)"]]);
const DAYS = range("day", "Day of the cycle", 7, 0, 29.5, 0.5);

function MapView({ libLat = 0, libLon = 0, angle, zoom }) {
  const [on, setOn] = useState("Tycho");
  const f = M.FEATURES.find((x) => x.name === on), at = project(f.lat, f.lon, libLat, libLon);
  const spot = (p) => ({ left: `${50 + (p.x * 100 / 208) * 100}%`, top: `${50 + (p.y * 100 / 208) * 100}%` });
  return (
    <div className="grid justify-items-center gap-3">
      <div className="qm-map"><div><div style={{ transform: `scale(${zoom})`, transformOrigin: `${spot(at).left} ${spot(at).top}` }}>
        <Disc angle={angle} libLat={libLat} libLon={libLon} size={416} glow={false} />
        {M.FEATURES.map((x) => <button key={x.name} type="button" aria-pressed={x.name === on} aria-label={x.name} title={x.name} style={spot(project(x.lat, x.lon, libLat, libLon))} onClick={() => setOn(x.name)} />)}
      </div></div></div>
      <p className="max-w-md text-center text-sm"><b className="text-[#fde68a]">{f.name}</b> ({f.kind}{f.km > 1 ? `, ${num(f.km)} km` : ""}). {f.note}</p>
    </div>
  );
}

const SPEEDS = [["apollo", "Apollo spacecraft", 5300], ["walk", "Walking", 5], ["bike", "Cycling", 20], ["car", "Car on a motorway", 100], ["train", "Bullet train", 320], ["plane", "Airliner", 900], ["probe", "Fastest launch (New Horizons)", 58000], ["light", "Light", 1.079e9]];
const hoursText = (h) => (h < 1 / 60 ? `${num(h * 3600, 2)} seconds` : h < 48 ? span(h * 60) : h < 24 * 730 ? `${num(h / 24, 1)} days` : `${num(h / 8766, 1)} years`);
const SENSORS = [["full", "Full frame (36 × 24 mm)", 36, 24, 6000], ["apsc", "APS-C (23.5 × 15.6 mm)", 23.5, 15.6, 6000], ["canon", "Canon APS-C (22.3 × 14.9 mm)", 22.3, 14.9, 6000], ["mft", "Micro Four Thirds (17.3 × 13 mm)", 17.3, 13, 5200], ["one", "1 inch (13.2 × 8.8 mm)", 13.2, 8.8, 5472], ["phone", "Phone main camera (9.8 × 7.4 mm)", 9.8, 7.4, 8000]];
const SENSOR = pick("sensor", "Camera sensor", SENSORS.map((s) => [s[0], s[1]]), "apsc");
const sensorOf = (k) => { const [, , w, h, px] = SENSORS.find((s) => s[0] === k); return { w, h, px }; };
const FOCAL = n("focal", "Focal length (mm)", 400, { min: 1 });
function frameFacts(v, km = M.MOON.meanDist) {
  const s = sensorOf(v.sensor), f = positive(v.focal, "a focal length"), size = M.angularSize(km), wide = M.fieldOfView(s.w, f), tall = M.fieldOfView(s.h, f);
  const share = size / wide, pixels = share * s.px;
  return { s, f, size, wide, tall, share, pixels, facts: [["Field of view", `${num(wide, 2)}° × ${num(tall, 2)}°`], ["Moon fills", `${pct(share)} of the width`], ["Moon across", `${num(pixels)} pixels`], ["Moon on sensor", `${num(share * s.w, 2)} mm`]] };
}

const WORLDS = [["Moon", M.MOON.mass, M.MOON.radius], ["Earth", M.EARTH.mass, M.EARTH.radius], ["Mars", 6.417e23, 3389.5], ["Mercury", 3.301e23, 2439.7], ["Jupiter", 1.898e27, 69911]];
const WORLD = [n("mass", "Mass (kg)", M.MOON.mass), n("radius", "Radius (km)", M.MOON.radius)];
const conj = (names, v) => { const tz = myZone(), from = instant(v.date, tz); return { tz, list: names.flatMap((x) => M.conjunctions(x, from, names.length > 1 ? 4 : 10)).sort((a, b) => a.date - b.date) }; };
const PLANET = pick("body", "Planet or star", same(M.TARGETS), "Jupiter");

function eclipseLunar(v, count = 8) {
  const tz = myZone(), list = M.lunarEclipses(instant(v.date, tz), count), e = list[0];
  return {
    lead: ["Next lunar eclipse", when(e.date, tz), `${cap(e.kind)} eclipse`],
    art: <LunarShadow kind={e.kind} />,
    head: ["Greatest eclipse", "Kind", "Partial phase", "Total phase"], rows: list.map((x) => [when(x.date, tz), cap(x.kind), x.partial ? span(x.partial) : "–", x.total ? span(x.total) : "–"]),
    note: "A lunar eclipse looks the same from everywhere the Moon is up at that moment, and is safe to watch with your eyes.",
  };
}

// ─── The tools ────────────────────────────────────────────────────────────────
export const MOON_SPECS = {
  "moon-phase-calculator": { f: [DATE, HEMI], run: (v, set) => {
    const tz = myZone(), now = v.date === stamp().slice(0, 10), d = now ? new Date() : instant(v.date, tz), i = M.moonNow(d), south = v.hemi === "s", sign = signOf(i.lon);
    return {
      lead: ["Moon phase", `${emoji(M.phaseIndex(i.angle), south)} ${i.name}`, now ? when(d, tz) : `${dayText(d, tz)}, at noon`],
      art: <><Disc angle={i.angle} size={230} south={south} label={i.name} /><MonthCalendar value={v.date} south={south} onPick={(x) => set("date", x)} /></>,
      facts: [["Illumination", pct(i.lit)], ["Moon age", `${num(i.age, 1)} days`], ["Distance", `${num(i.km)} km`], ["Zodiac (tropical)", `${SIGNS[sign]} ${SIGN_NAMES[sign]}`]],
      head: ["Upcoming phase", "When"], rows: [[0, 0], [90, 2], [180, 4], [270, 6]].map(([a, k]) => [k, M.nextPhase(a, d)]).sort((x, y) => x[1] - y[1]).map(([k, x]) => [`${emoji(k, south)} ${M.PHASES[k]}`, when(x, tz)]),
    };
  } },
  "next-full-moon-calculator": nextOne(180, "Full Moon"),
  "next-new-moon-calculator": nextOne(0, "New Moon"),
  "full-moon-new-moon-calendar": { f: [YEAR], run: (v) => { const tz = myZone(), y = Math.round(positive(v.year, "a year")); if (y < 1700 || y > 2300) throw new Error("Choose a year from 1700 to 2300."); const list = [...M.phasesInYear(0, y, tz).map((x) => ({ ...x, a: 0 })), ...M.phasesInYear(180, y, tz).map((x) => ({ ...x, a: 180 }))].sort((a, b) => a.date - b.date); return { lead: ["Full and new Moons", String(y), `${list.length} dates`], art: <div className="qm-strip">{list.filter((x) => x.a === 180).map((x) => mini(x.date, tz, "Full", 180))}</div>, head: ["Date and time", "Phase", "Distance"], rows: list.map((x) => [when(x.date, tz), x.a ? "Full Moon 🌕" : "New Moon 🌑", `${num(x.km)} km`]) }; } },
  "moon-phase-simulator": { f: [PLAY, DAYS, HEMI], run: (v) => ({ art: <Cycle day={v.day} playing={v.play === "yes"}>{(a, d) => <><div className="grid justify-items-center gap-2"><Orbit angle={a} /><span>From space</span></div><div className="grid justify-items-center gap-2"><Disc angle={a} south={v.hemi === "s"} /><b>Day {num(d, 1)}: {M.phaseName(a)}, {pct(M.litFraction(a), 0)} lit</b></div></>}</Cycle>, note: "New Moon to new Moon takes 29.53 days, a little longer than one orbit (27.32 days), because the Earth moves round the Sun meanwhile." }) },
  "moon-phase-by-birthday": { f: [{ ...DATE, label: "Your birthday", d: "2000-01-01" }], run: (v) => { const tz = myZone(), d = instant(v.date, tz), i = M.moonNow(d), now = new Date(); let next = null; for (let k = 0, x = now; k < 40 && !next; k++) { const f = M.nextPhase(i.angle, x); if (f > now) next = f; x = new Date(f.getTime() + 20 * DAY); } return { lead: ["You were born under a", i.name, dayText(d, tz)], art: moonArt(i, 260), facts: [["Lit", pct(i.lit)], ["Moon age", `${num(i.age, 1)} days`], ["Moon was in", SIGN_NAMES[signOf(i.lon)]], ["Your birth phase returns", dayText(next, tz)]] }; } },
  "lunar-calendar-converter": { f: [DATE], run: (v) => { const tz = myZone(), d = instant(v.date, tz), i = M.moonNow(d); const cal = (id) => new Intl.DateTimeFormat(`en-u-ca-${id}`, { day: "numeric", month: "long", year: "numeric", timeZone: tz }).format(d); const start = M.lastNewMoon(new Date(d.getTime() + DAY / 2)), day = Math.floor((d - start) / DAY) + 1; return { lead: ["Day of the lunar month", `${Math.max(1, day)}`, `counted from the new Moon of ${dayText(start, tz)}`], art: moonArt(i), head: ["Calendar", "Date"], rows: [["Chinese", cal("chinese")], ["Islamic (civil)", cal("islamic-civil")], ["Islamic (Umm al-Qura)", cal("islamic-umalqura")], ["Hebrew", cal("hebrew")], ["Korean (Dangi)", cal("dangi")]], note: "Religious months can start a day later or earlier where they depend on sighting the crescent." }; } },
  "supermoon-calculator": { f: [YEAR], run: (v) => { const tz = myZone(), y = Math.round(positive(v.year, "a year")), list = M.phasesInYear(180, y, tz), hit = list.filter((x) => x.km <= M.SUPER_KM); return { lead: ["Full supermoons", `${hit.length} in ${y}`, "full Moon within 360,000 km"], art: <><Disc angle={180} size={230} /><Disc angle={180} size={203} /></>, facts: [["Left: supermoon. Right: smallest", "about 12% smaller"]], head: ["Full Moon", "Distance", "Supermoon"], rows: list.map((x) => [when(x.date, tz), `${num(x.km)} km`, x.km <= M.SUPER_KM ? "Yes ✨" : "No"]) }; } },
  "blue-moon-checker": { f: [YEAR], run: (v) => doubleCheck(v, 180, "blue Moon", "Full Moons") },
  "black-moon-checker": { f: [YEAR], run: (v) => doubleCheck(v, 0, "black Moon", "New Moons") },

  "moonrise-moonset-calculator": { f: [FROM, PLACE], run: (v) => { const at = v.place, p = parts(v.date), list = riseRows(p, at, 10), r = list[0]; return { lead: [`Moon over ${at.name}`, `Rise ${t(r.rise, at.tz)} · Set ${t(r.set, at.tz)}`, dayText(r.date, at.tz)], art: <><Compass marks={[r.riseAz != null && ["Rise", r.riseAz, "#fde68a"], r.setAz != null && ["Set", r.setAz, "#f9a8d4"]].filter(Boolean)} />{moonArt(M.moonNow(instant(v.date, at.tz)), 190)}</>, head: ["Date", "Moonrise", "Highest", "Moonset"], rows: list.map((x) => [dayText(x.date, at.tz), t(x.rise, at.tz), t(x.transit, at.tz), t(x.set, at.tz)]), note: "“none” means the event does not happen that calendar day, which is normal about once a month." }; } },
  "moon-altitude-azimuth-calculator": { f: [WHEN, PLACE], run: (v) => { const { at, date, p, path } = position(v), i = M.moonNow(date), sun = M.skyPosition(date, at, "Sun").alt; const verdict = p.alt <= 0 ? "Not visible: below the horizon" : i.lit < 0.02 ? "Not visible: too close to the Sun" : sun > 0 ? (i.lit > 0.15 ? "Visible in daylight" : "Very hard to see in daylight") : p.alt < 5 ? "Low on the horizon" : "Well placed to see"; return { lead: ["The Moon is", `${num(p.alt, 1)}° high, ${M.compass(p.az)}`, when(date, at.tz)], art: <><Dome alt={p.alt} az={p.az} path={path} />{moonArt(i, 170)}</>, facts: [["Can you see it?", verdict], ["Altitude", `${num(p.alt, 2)}°`], ["Azimuth", `${num(p.az, 2)}°`], ["Lit", pct(i.lit)]] }; } },
  "moon-distance-calculator": { f: [WHEN], run: (v) => { const tz = myZone(), d = instant(v.when, tz), km = M.distanceKm(d); return { lead: ["Distance to the Moon", `${num(km)} km`, `${num(km / 1.609344)} miles`], art: <Scale km={km} />, facts: [["Looks this wide", `${num(M.angularSize(km) * 60, 1)} arcminutes`], ["Earth diameters", num(km / 12742, 2)], ["Light time", `${num(km / 299792.458, 3)} s`], ["Against average", `${km > M.MOON.meanDist ? "+" : ""}${pct(km / M.MOON.meanDist - 1)}`]], head: ["Next turning points", "When", "Distance"], rows: M.apsides(d, 6).map((a) => [a.perigee ? "Perigee (nearest)" : "Apogee (farthest)", when(a.date, tz), `${num(a.km)} km`]) }; } },
  "moon-libration-calculator": { f: [WHEN], run: (v) => { const tz = myZone(), d = instant(v.when, tz), l = M.libration(d), i = M.moonNow(d); return { lead: ["Libration", `${num(l.elon, 2)}° east, ${num(l.elat, 2)}° north`, when(d, tz)], art: <><Disc angle={180} libLat={l.elat} libLon={l.elon} size={240} label="The face as tipped now" />{moonArt(i, 160)}</>, facts: [["Longitude", `${num(l.elon, 2)}°`], ["Latitude", `${num(l.elat, 2)}°`], ["Extra edge showing", `${l.elon > 0 ? "East" : "West"} and ${l.elat > 0 ? "north" : "south"}`]], note: "The Moon rocks a little as it orbits, so over time we see about 59% of its surface." }; } },
  "moon-today-dashboard": { f: [PLACE], run: (v) => { const at = v.place, d = new Date(), p = localParts(d, at.tz), i = M.moonNow(d), sky = M.skyPosition(d, at), r = M.moonDayAt(p.y, p.m, p.d, at); return { lead: [`The Moon today in ${at.name}`, i.name, when(d, at.tz)], art: <>{moonArt(i, 210)}<Dome alt={sky.alt} az={sky.az} path={M.night(p.y, p.m, p.d - (p.hh < 12 ? 1 : 0), at, 30)} /></>, facts: [...phaseFacts(i), ["Moonrise", t(r.rise, at.tz)], ["Moonset", t(r.set, at.tz)], ["Height now", `${num(sky.alt, 1)}° ${M.compass(sky.az)}`], ["Next full Moon", dayText(M.nextPhase(180, d), at.tz)]] }; } },
  "best-moon-viewing-time-calculator": { f: [DATE, PLACE], run: (v) => { const at = v.place, p = parts(v.date), list = M.night(p.y, p.m, p.d, at, 10), best = M.bestTime(list), i = M.moonNow(instantAt(p.y, p.m, p.d, 21, 0, at.tz)); return { lead: ["Best time tonight", best ? clock(best.date, at.tz) : "Not in a dark sky", best ? `${num(best.alt, 0)}° high, towards ${M.compass(best.az)}` : "The Moon is not up after dusk on this night"], art: <>{best && <Dome alt={best.alt} az={best.az} path={list} />}{moonArt(i, 190)}</>, head: ["Time", "Moon height", "Direction", "Sky"], rows: list.filter((_, k) => k % 6 === 0).filter((s) => s.alt > 0).map((s) => [clock(s.date, at.tz), `${num(s.alt, 0)}°`, M.compass(s.az), s.sun > 0 ? "Day" : s.sun > -6 ? "Twilight" : "Dark"]) }; } },

  "moon-exposure-calculator": { f: [pick("phase", "Moon", Object.entries(M.BRIGHT).map(([k, x]) => [k, x[0]])), pick("f", "Aperture", same(["2.8", "4", "5.6", "8", "11", "16"]), "8"), pick("iso", "ISO", same(["100", "200", "400", "800", "1600", "3200"]), "100"), FOCAL, SENSOR], run: (v) => { const s = M.moonShutter(+v.f, +v.iso, M.BRIGHT[v.phase][1]), fr = frameFacts(v), limit = 250 / (fr.f * (36 / fr.s.w)); return { lead: ["Start with", `${M.shutterText(s)} at f/${v.f}, ISO ${v.iso}`, M.BRIGHT[v.phase][0]], art: <><Frame share={fr.share} angle={{ full: 180, gibbous: 135, quarter: 90, crescent: 40, eclipse: 180 }[v.phase]} /></>, facts: [["Longest sharp shutter, on a tripod", M.shutterText(Math.min(limit, 1))], ...fr.facts.slice(1)], head: ["Bracket", "Shutter"], rows: [-2, -1, 0, 1, 2].map((k) => [k ? `${k > 0 ? "+" : ""}${k} stop` : "Suggested", M.shutterText(s * 2 ** k)]), note: "Meter readings are fooled by the black sky. Use manual mode, then check the highlights." }; } },
  "moon-fov-simulator": { f: [FOCAL, SENSOR, range("day", "Day of the cycle", 14.5, 0, 29.5, 0.5)], run: (v) => { const fr = frameFacts(v); return { lead: ["The Moon in your frame", pct(fr.share), "of the frame width"], art: <Frame share={fr.share} ratio={fr.s.w / fr.s.h} angle={(v.day / M.MOON.synodic) * 360} />, facts: fr.facts }; } },
  "moon-telescope-magnification-calculator": { f: [n("scope", "Telescope focal length (mm)", 900), n("aperture", "Aperture (mm)", 114), n("eye", "Eyepiece (mm)", 10), n("afov", "Eyepiece apparent field (°)", 52), n("barlow", "Barlow (×)", 1)], run: (v) => { const r = M.telescope(positive(v.scope, "a focal length") * positive(v.barlow, "a Barlow factor"), positive(v.eye, "an eyepiece"), positive(v.afov, "an apparent field"), positive(v.aperture, "an aperture"), 0.518); return { lead: ["Magnification", `${num(r.power, 1)}×`, r.power > r.max ? "More than this aperture can use" : "Within the useful range"], art: <Frame share={Math.min(3, r.fill)} round angle={120} />, facts: [["True field", `${num(r.field, 2)}°`], ["Exit pupil", `${num(r.pupil, 2)} mm`], ["Highest useful", `${num(r.max)}×`], ["Moon fills", pct(r.fill, 0)]] }; } },
  "moon-photography-planner": { f: [FROM, PLACE, pick("want", "I want to shoot", [["craters", "Craters (near the quarters)"], ["full", "A full Moon rising"], ["crescent", "A thin crescent"]])], run: (v) => { const at = v.place, list = riseRows(parts(v.date), at, 30).map((x) => { const a = M.phaseAngle(new Date(x.date.getTime() + DAY / 2 + DAY / 4)); return { ...x, a, lit: M.litFraction(a) }; }); const score = { craters: (x) => Math.abs(x.lit - 0.5), full: (x) => 1 - x.lit, crescent: (x) => Math.abs(x.lit - 0.08) }[v.want]; const good = [...list].sort((a, b) => score(a) - score(b)).slice(0, 6).sort((a, b) => a.date - b.date); return { lead: ["Best nights in the next 30 days", dayText(good[0].date, at.tz), at.name], art: <div className="qm-strip">{good.map((x) => mini(x.date, at.tz, pct(x.lit, 0), x.a))}</div>, head: ["Date", "Lit", "Moonrise", "Moonset"], rows: good.map((x) => [dayText(x.date, at.tz), pct(x.lit, 0), t(x.rise, at.tz), t(x.set, at.tz)]) }; } },
  "moonlight-brightness-calculator": { f: [WHEN, PLACE, pick("sky", "Your sky without the Moon", [["6.5", "Dark countryside"], ["5.5", "Village or rural edge"], ["4.5", "Suburb"], ["3.5", "City"]])], run: (v) => { const at = v.place, d = instant(v.when, at.tz), i = M.moonNow(d), h = M.skyPosition(d, at).alt, lux = h > 0 ? 0.25 * 10 ** (-0.4 * (i.mag + 12.74)) * Math.sin((h * Math.PI) / 180) : 0, limit = Number(v.sky) - Math.max(0, Math.min(3, Math.log10(1 + lux * 100) * 2)) ; return { lead: ["Moonlight on the ground", `${num(lux, 4)} lux`, `Faintest star about magnitude ${num(limit, 1)}`], art: <>{moonArt(i, 190)}<Ring share={lux / 0.25} big={pct(Math.min(1, lux / 0.25), 0)} small="of a high full Moon" /></>, facts: [["Phase", i.name], ["Moon height", `${num(h, 1)}°`], ["Good for faint galaxies", lux < 0.01 ? "Yes" : "No"]], note: "An estimate. Cloud, haze and street lights change the real figure." }; } },
  "moon-terminator-simulator": { f: [range("day", "Day of the cycle", 7.5, 0.5, 29, 0.5)], run: (v) => { const a = (v.day / M.MOON.synodic) * 360, list = nearTerminator(a), east = M.subsolarLon(a) + 90, line = Math.abs(east) <= 90 ? east : M.subsolarLon(a) - 90; return { art: <Disc angle={a} size={420} glow={false}>{marks(list)}</Disc>, facts: [["Phase", M.phaseName(a)], ["Sunrise or sunset line at", `${num(Math.abs(line), 0)}° ${line >= 0 ? "east" : "west"}`], ["Features on the line", list.length ? list.map((f) => f.name).join(", ") : "None from our list"]] }; } },
  "lunar-feature-visibility-calculator": { f: [WHEN, pick("name", "Feature", M.FEATURES.map((f) => [f.name, f.name]), "Copernicus")], run: (v) => { const tz = myZone(), d = instant(v.when, tz), f = M.FEATURES.find((x) => x.name === v.name), a = M.phaseAngle(d), sun = M.sunHeight(f.lat, f.lon, a), l = M.libration(d); const best = []; for (let k = 0; k < 75 && best.length < 4; k++) { const x = new Date(d.getTime() + k * DAY), s = M.sunHeight(f.lat, f.lon, M.phaseAngle(x)), before = M.sunHeight(f.lat, f.lon, M.phaseAngle(new Date(x.getTime() - DAY))); if (s > 3 && s < 16 && !(before > 3 && before < 16)) best.push([dayText(x, tz), s > before ? "Lunar morning" : "Lunar evening"]); } return { lead: [f.name, sun < 0 ? "In darkness" : sun < 15 ? "Excellent: long shadows" : "Lit, but flat", when(d, tz)], art: <Disc angle={a} libLat={l.elat} libLon={l.elon} size={300} glow={false}>{marks([f], l.elat, l.elon)}</Disc>, facts: [["Sun height there", `${num(sun, 1)}°`], ["Width", f.km > 1 ? `${num(f.km)} km` : "A landing site"], ["What to see", f.note]], head: ["Good dates coming", "Light"], rows: best }; } },

  "weight-on-moon-calculator": { f: [n("w", "Your weight on Earth", 70), pick("unit", "Unit", same(["kg", "lb"]))], run: (v) => { const w = positive(v.w, "a weight"), m = M.weightOnMoon(w); return { lead: ["On the Moon you would weigh", `${num(m, 2)} ${v.unit}`, "Your mass stays the same"], art: <Bars rows={[["Moon", m, `${num(m, 1)} ${v.unit}`], ["Mercury", w * 0.378, `${num(w * 0.378, 1)} ${v.unit}`], ["Mars", w * 0.379, `${num(w * 0.379, 1)} ${v.unit}`], ["Venus", w * 0.904, `${num(w * 0.904, 1)} ${v.unit}`], ["Earth", w, `${num(w, 1)} ${v.unit}`], ["Jupiter", w * 2.528, `${num(w * 2.528, 1)} ${v.unit}`]]} />, facts: [["Share of Earth weight", "16.5%"]] }; } },
  "moon-jump-height-calculator": { f: [n("cm", "Your jump on Earth (cm)", 40)], run: (v) => { const cm = positive(v.cm, "a jump height"), e = M.jump(cm, M.EARTH.g), m = M.jump(cm, M.MOON.g); return { lead: ["The same legs on the Moon", `${num(m.height, 2)} m`, `${num(m.air, 1)} seconds in the air`], art: <Jumpers earthM={e.height} earthAir={e.air} moonM={m.height} moonAir={m.air} />, facts: [["Higher by", "about 6 times"], ["Time in the air on Earth", `${num(e.air, 2)} s`]], note: "A simple model with the same take-off speed. A space suit would cut it a lot." }; } },
  "moon-gravity-calculator": { f: [...WORLD, n("drop", "Drop something from (m)", 2)], run: (v) => { const g = M.gravity(positive(v.mass, "a mass"), positive(v.radius, "a radius")), h = positive(v.drop, "a height"), sec = Math.sqrt((2 * h) / g); return { lead: ["Surface gravity", `${num(g, 3)} m/s²`, `${num(g / M.EARTH.g, 3)} of Earth's`], art: <Bars rows={[["This world", g, `${num(g, 2)} m/s²`], ...WORLDS.slice(0, 4).map(([name, m, r]) => [name, M.gravity(m, r), `${num(M.gravity(m, r), 2)} m/s²`])]} />, facts: [["Fall time", `${num(sec, 2)} s`], ["Speed on landing", `${num(g * sec, 2)} m/s`], ["Same fall on Earth", `${num(Math.sqrt((2 * h) / M.EARTH.g), 2)} s`]] }; } },
  "moon-escape-velocity-calculator": { f: WORLD, run: (v) => { const mass = positive(v.mass, "a mass"), r = positive(v.radius, "a radius"), e = M.escapeSpeed(mass, r); return { lead: ["Escape velocity", `${num(e, 3)} km/s`, `${num(e * 3600)} km/h`], art: <Bars rows={[["This world", e, `${num(e, 2)} km/s`], ...WORLDS.map(([name, m, rad]) => [name, M.escapeSpeed(m, rad), `${num(M.escapeSpeed(m, rad), 2)} km/s`])]} log />, facts: [["Low orbit speed", `${num(e / Math.SQRT2, 3)} km/s`]] }; } },
  "moon-travel-time-calculator": { f: [pick("by", "Travel by", SPEEDS.map((s) => [s[0], s[1]])), n("km", "Distance (km)", M.MOON.meanDist)], run: (v) => { const km = positive(v.km, "a distance"), s = SPEEDS.find((x) => x[0] === v.by); return { lead: [s[1], hoursText(km / s[2]), `at ${num(s[2])} km/h`], art: <><Scale km={km} ship={v.by === "walk" ? 0.05 : v.by === "light" ? 0.8 : 0.16} /><Bars rows={SPEEDS.map((x) => [x[1].split(" (")[0], km / x[2], hoursText(km / x[2])])} log /></>, note: "Apollo crews took about three days, on a curved path, coasting most of the way." }; } },
  "age-in-moons-calculator": { f: [{ ...DATE, label: "Your birthday", d: "2000-01-01" }], run: (v) => { const d = instant(v.date, myZone()), days = (Date.now() - d) / DAY; if (days < 0) throw new Error("Choose a date in the past."); const moons = days / M.MOON.synodic; return { lead: ["You are", `${num(moons, 1)} moons old`, `${num(days)} days`], art: <><Ring share={moons % 1} big={num(Math.floor(moons))} small="lunar months lived" /><Disc angle={(moons % 1) * 360} size={150} label="Progress to your next moon" /></>, facts: [["Lunar years (12 moons)", num(moons / 12, 2)], ["Solar years", num(days / 365.2422, 2)], ["Full Moons seen, about", num(Math.floor(moons))], ["Orbits of the Moon", num(days / M.MOON.sidereal, 1)]] }; } },
  "moon-vs-earth-size-comparison": { f: [pick("by", "Compare", [["size", "Width"], ["mass", "Mass"], ["area", "Surface area"], ["volume", "Volume"], ["gravity", "Gravity"]])], run: (v) => { const rows = { size: [12742, 3474.8, "km"], mass: [5.972e24, 7.342e22, "kg"], area: [510.1e6, 37.9e6, "km²"], volume: [1.0832e12, 2.19e10, "km³"], gravity: [9.81, 1.62, "m/s²"] }[v.by]; return { lead: ["Earth against Moon", `${num(rows[0] / rows[1], 2)} times`, "bigger on Earth"], art: <><svg width="100%" viewBox="0 0 420 220" style={{ maxWidth: 480 }} role="img" aria-label="Earth and Moon side by side to scale"><circle cx="120" cy="110" r="100" fill="#2563eb" className="qm-glow" /><g fill="#22c55e"><ellipse cx="90" cy="80" rx="40" ry="26" /><ellipse cx="145" cy="140" rx="26" ry="42" /></g><g transform="translate(330 110) scale(.2727)"><circle r="100" fill="#d9d6cc" /><circle cx="-30" cy="-30" r="30" fill="#8d8c88" /><circle cx="34" cy="10" r="20" fill="#8d8c88" /></g></svg><Bars rows={[["Earth", rows[0], `${big(rows[0])} ${rows[2]}`], ["Moon", rows[1], `${big(rows[1])} ${rows[2]}`]]} /></> }; } },
  "moon-distance-scale-visualizer": { f: [n("cm", "Size of your model Earth (cm)", 22)], run: (v) => { const cm = positive(v.cm, "a size"), k = cm / 12742, gap = M.MOON.meanDist * k; return { lead: ["Place your model Moon", gap >= 100 ? `${num(gap / 100, 2)} m away` : `${num(gap, 1)} cm away`, `with a Moon ${num(3474.8 * k, 1)} cm across`], art: <Scale km={M.MOON.meanDist} />, facts: [["Sun at this scale", `${num((1391400 * k) / 100, 1)} m wide`], ["Sun's distance", `${num((149.6e6 * k) / 100000, 2)} km`]], note: "A basketball and a tennis ball, about 7 m apart, make a good model." }; } },
  "moon-orbital-period-calculator": { f: [n("km", "Orbit radius (km)", M.MOON.meanDist), n("mass", "Central body mass (kg)", M.EARTH.mass), n("small", "Orbiting body mass (kg)", M.MOON.mass)], run: (v) => { const km = positive(v.km, "a radius"), mass = positive(v.mass, "a mass"), days = M.orbitDays(km, mass, Math.max(0, Number(v.small) || 0)), syn = days < 365.25 ? 1 / (1 / days - 1 / 365.25) : null; return { lead: ["Orbital period", `${num(days, 3)} days`, syn ? `new Moon to new Moon: ${num(syn, 2)} days` : ""], art: <Orbiting seconds={Math.min(20, Math.max(2, days / 4))} />, facts: [["Speed", `${num((2 * Math.PI * km) / (days * 86400), 3)} km/s`], ["Hours", num(days * 24, 1)]] }; } },

  "solar-eclipse-visibility-calculator": { f: [FROM, PLACE], run: (v) => { const at = v.place, list = M.solarEclipses(instant(v.date, at.tz), at, 6), e = list[0]; return { lead: [`Next solar eclipse seen from ${at.name}`, dayText(e.date, at.tz), `${cap(e.kind)}, ${pct(e.obscuration, 0)} of the Sun covered`], art: <SolarCover cover={e.obscuration} ring={e.kind === "annular"} />, head: ["Date", "Kind", "Starts", "Peak", "Ends", "Covered"], rows: list.map((x) => [dayText(x.date, at.tz), cap(x.kind), clock(x.start, at.tz), x.alt > 0 ? clock(x.date, at.tz) : "Sun down", clock(x.end, at.tz), pct(x.obscuration, 0)]), note: "Never look at the Sun without certified eclipse glasses, even when most of it is covered." }; } },
  "next-lunar-eclipse-calculator": { f: [FROM], run: (v) => eclipseLunar(v) },
  "moon-occultation-calculator": { f: [PLANET, FROM, PLACE], run: (v) => { const at = v.place, list = M.occultations(v.body, instant(v.date, at.tz), at, 40); return { lead: [`The Moon hides ${v.body}`, list[0] ? when(list[0].date, at.tz) : "Not in the next 3 years", at.name], art: <Cover name={v.body} />, head: ["Middle of the event", "Moon height", "Sky"], rows: list.map((x) => [when(x.date, at.tz), x.alt > 0 ? `${num(x.alt)}°` : "Below horizon", x.sun > 0 ? "Daylight" : "Dark"]), note: "Times are for the middle of the hiding. A grazing event near the edge may differ for places a short drive away." }; } },
  "moon-planet-conjunction-calculator": { f: [FROM], run: (v) => { const { tz, list } = conj(M.PLANETS.slice(1, 5), v), c = list[0]; return { lead: ["Next meeting", `Moon and ${c.name}`, `${when(c.date, tz)}, ${num(c.sep, 1)}° apart`], art: <Cover name={c.name} gap={c.sep} />, head: ["When", "Planet", "Gap"], rows: list.slice(0, 14).map((x) => [when(x.date, tz), x.name, `${num(x.sep, 2)}°`]) }; } },
  "moon-meteor-impact-calculator": { f: [n("size", "Rock width (m)", 1), pick("density", "Rock type", [["3000", "Stony"], ["7800", "Iron"], ["1000", "Icy"]]), n("speed", "Speed (km/s)", 20)], run: (v) => { const r = M.impact(positive(v.size, "a width"), +v.density, positive(v.speed, "a speed")); return { lead: ["Impact energy", `${big(r.joules)} J`, `${big(r.tons)} tonnes of TNT`], art: <Impact run={`${v.size}-${v.density}-${v.speed}`} />, facts: [["Rock mass", `${big(r.mass)} kg`], ["Crater, roughly", `${num(r.crater, 1)} m wide`]], note: "The Moon has no air, so even small rocks arrive at full speed. The crater size is an order-of-magnitude estimate." }; } },

  "moon-surface-viewer": { f: [range("zoom", "Zoom", 1, 1, 5, 0.25, "×"), range("day", "Day of the cycle", 14.5, 0, 29.5, 0.5)], run: (v) => ({ art: <MapView zoom={v.zoom} angle={(v.day / M.MOON.synodic) * 360} />, note: "Tap a yellow ring to read about that place." }) },
  "moonrise-direction-simulator": { f: [PLACE, FROM, range("after", "Days after that date", 0, 0, 29, 1)], run: (v) => { const at = v.place, p = parts(v.date), x = riseRows({ ...p, d: p.d + v.after }, at, 1)[0], a = M.phaseAngle(new Date(x.date.getTime() + DAY / 2)); return { lead: [`Moonrise on ${dayText(x.date, at.tz)}`, x.rise ? `${clock(x.rise, at.tz)}, ${M.compass(x.riseAz)} (${num(x.riseAz)}°)` : "No moonrise that day", at.name], art: <><Compass marks={[x.riseAz != null && ["Rise", x.riseAz, "#fde68a"], x.setAz != null && ["Set", x.setAz, "#f9a8d4"]].filter(Boolean)} /><Disc angle={a} size={160} /></>, facts: [["Moonset", x.set ? `${clock(x.set, at.tz)}, ${M.compass(x.setAz)}` : "none"], ["Phase", M.phaseName(a)]] }; } },
  "moon-crater-shadow-simulator": { f: [range("sun", "Sun height above the crater", 15, 1, 89, 1, "°"), n("width", "Crater width (km)", 93), n("depth", "Crater depth (km)", 3.8)], run: (v) => { const depth = positive(v.depth, "a depth"), width = positive(v.width, "a width"), len = depth / Math.tan((v.sun * Math.PI) / 180); return { lead: ["Shadow length", `${num(Math.min(len, width), 2)} km`, len >= width ? "The floor is fully in shadow" : `${pct(len / width, 0)} of the floor in shadow`], art: <CraterShadow sun={v.sun} depth={depth} width={width} />, note: "Astronomers measure the depth of a crater the other way round, from the length of this shadow. The drawing exaggerates depth." }; } },
};

function doubleCheck(v, target, name, plural) {
  const tz = myZone(), y = Math.round(positive(v.year, "a year"));
  if (y < 1700 || y > 2300) throw new Error("Choose a year from 1700 to 2300.");
  const list = M.phasesInYear(target, y, tz), hit = M.doubled(list);
  let next = null;
  for (let k = y + 1; k <= y + 6 && !next; k++) next = M.doubled(M.phasesInYear(target, k, tz))[0] || null;
  return {
    lead: [`Is there a ${name} in ${y}?`, hit.length ? `Yes: ${hit.map((x) => dayText(x.date, tz)).join(" and ")}` : "No", next ? `The next one after ${y} is ${dayText(next.date, tz)}` : ""],
    art: <Disc angle={target || 25} shade={target ? "#93c5fd" : "#1f2937"} />,
    head: [plural, "Same month twice"], rows: list.map((x) => [when(x.date, tz), hit.includes(x) ? `Yes, ${name}` : ""]),
    note: `Here a ${name} is the second of two in one calendar month, in your time zone.`,
  };
}

function Orbiting({ seconds }) {
  const s = useClock();
  return <Orbit angle={(s / seconds) * 360} />;
}
function Cover({ name, gap = null }) {
  const s = useClock(), x = gap == null ? -130 + ((s * 40) % 260) : -20 - Math.min(12, gap) * 8;
  return (
    <svg width="100%" viewBox="-150 -70 300 140" style={{ maxWidth: 420 }} role="img" aria-label={`The Moon and ${name}`}>
      <circle cx="40" r="7" fill="#fdba74" className="qm-ping" /><circle cx="40" r="5" fill="#fef3c7" />
      <text x="40" y="24" fill="#cbd5e1" fontSize="11" textAnchor="middle">{name}</text>
      <circle cx={gap == null ? x : Math.max(-120, 40 + x)} r="34" fill="#d9d6cc" />
    </svg>
  );
}

// ─── The screen ───────────────────────────────────────────────────────────────
export default function MoonTool({ id }) {
  const spec = MOON_SPECS[id];
  const [v, setV] = useState(null);
  // Filled in after the page appears, so "now" and the visitor's own city are theirs and not the server's.
  useEffect(() => { setV(Object.fromEntries(spec.f.map((f) => [f.k, startOf(f)]))); }, [spec]);
  const [out, error] = useMemo(() => {
    if (!v) return [null, ""];
    try {
      const at = v.place;
      if (at && !(at.lat !== "" && at.lon !== "" && Math.abs(at.lat) <= 90 && Math.abs(at.lon) <= 180)) throw new Error("Enter a latitude from −90 to 90 and a longitude from −180 to 180.");
      return [spec.run(v, (k, x) => setV((old) => ({ ...old, [k]: x }))), ""];
    } catch (e) { return [null, e.message]; }
  }, [v, spec]);
  if (!v) return <div className="skeleton h-64 rounded-2xl" />;
  return (
    <div className="qm">
      <div className="qm-ask">{spec.f.map((f) => <Box key={f.k} f={f} value={v[f.k]} onChange={(x) => setV((old) => ({ ...old, [f.k]: x }))} />)}</div>
      {error && <p role="alert" className="rounded-xl border border-[#e5484d]/40 bg-[#e5484d]/10 px-4 py-3 text-sm font-medium">{error}</p>}
      {out && (
        <>
          {out.art && <Sky>{out.art}</Sky>}
          {(out.lead || out.facts || out.head || out.note) && (
            <section className="qt-out" aria-live="polite">
              <div className="qt-sheet grid gap-4 p-5">
                {out.lead && <div><p className="text-muted text-sm font-semibold">{out.lead[0]}</p><p className="text-2xl font-extrabold tracking-tight sm:text-3xl">{out.lead[1]}</p>{out.lead[2] && <p className="text-muted">{out.lead[2]}</p>}</div>}
                {out.facts && <div className="flex flex-wrap gap-3">{out.facts.map(([k, x]) => <div key={k} className="qt-fact"><p className="text-muted text-xs font-semibold">{k}</p><p className="font-bold">{x}</p></div>)}</div>}
                {out.rows?.length > 0 && (
                  <div className="overflow-x-auto">
                    <table className="qt-table w-full text-left text-sm">
                      <thead><tr>{out.head.map((h) => <th key={h} className="py-2 pr-3">{h}</th>)}</tr></thead>
                      <tbody>{out.rows.map((r, i) => <tr key={i}>{r.map((c, k) => <td key={k} className="py-2 pr-3">{c}</td>)}</tr>)}</tbody>
                    </table>
                  </div>
                )}
                {out.note && <p className="text-muted text-sm">{out.note}</p>}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
