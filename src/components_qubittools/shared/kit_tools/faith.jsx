"use client";

import { useEffect, useMemo, useState } from "react";
import { FAITH_YEARS, FESTIVAL_LIST, RUDRAKSHA } from "@/lib/qubit-kits/faith.js";
import { Field, Panel } from "../../kit.jsx";
import { Facts } from "./facts.jsx";

// The astronomy is heavy, so it is loaded and run only when a page needs it, and only in the browser.
const load = () => Promise.all([import("@/lib/qubit/faith-dates.js"), import("@/lib/qubit/calendars.js")]);
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const show = (g) => `${WEEKDAYS[(((g.j + 1) % 7) + 7) % 7]}, ${g.d} ${MONTHS[g.m - 1]} ${g.y}`;

/** Works out the festivals of a year at a place, once, and keeps them. */
function useFaithDays(year, placeId) {
  const [state, setState] = useState({ busy: true, days: null, place: null, error: "" });
  useEffect(() => {
    let live = true;
    setState({ busy: true, days: null, place: null, error: "" });
    load().then(([dates, cal]) => {
      const place = cal.PLACES.find((p) => p.id === placeId) || cal.PLACES[0];
      const list = Object.values(dates.allFaithDays(Number(year), place)).map((d) => ({ ...d, g: { ...cal.jdnToGreg(d.j), j: d.j } }));
      if (live) setState({ busy: false, days: list.sort((a, b) => a.j - b.j), place, error: "" });
    }).catch(() => { if (live) setState({ busy: false, days: null, place: null, error: "The dates could not be worked out in this browser." }); });
    return () => { live = false; };
  }, [year, placeId]);
  return state;
}

function PlacePicker({ value, onChange }) {
  const [places, setPlaces] = useState([]);
  useEffect(() => { import("@/lib/qubit/calendars.js").then((c) => setPlaces(c.PLACES)); }, []);
  if (!places.length) return null;
  return <Field label="Worked out for"><select className="input" value={value} onChange={(e) => onChange(e.target.value)}>{places.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></Field>;
}

/** One festival, in one year. */
export function FestivalDate({ p }) {
  const [year, setYear] = useState(String(p.year));
  const [placeId, setPlaceId] = useState("delhi");
  const { busy, days, place, error } = useFaithDays(year, placeId);
  const festival = days?.find((d) => d.name === p.name);
  const info = FESTIVAL_LIST.find((f) => f.name === p.name);
  const near = days?.filter((d) => festival && Math.abs(d.j - festival.j) <= 10 && d.name !== p.name).slice(0, 8);
  const short = p.name.replace(/\s*\(.*?\)\s*/g, " ").trim();
  return (
    <div className="grid gap-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Year"><select className="input" value={year} onChange={(e) => setYear(e.target.value)}>{FAITH_YEARS.map((y) => <option key={y}>{y}</option>)}</select></Field>
        <PlacePicker value={placeId} onChange={setPlaceId} />
      </div>
      {busy && <p className="card p-5 text-center font-semibold" role="status">Working out the dates…</p>}
      {error && <p className="card p-5 text-sm" role="alert">{error}</p>}
      {festival && (
        <Panel title={`${short} ${year}`} out>
          <p className="text-2xl font-extrabold">{show(festival.g)}</p>
          <div className="mt-4"><Facts rows={[["Festival", p.name], ["Faith", festival.faith], ["What it marks", info?.marks || "—"], ["Worked out for", place?.name || "—"], ...(festival.note ? [["Note", festival.note]] : [])]} /></div>
        </Panel>
      )}
      {!busy && !festival && !error && <p className="card p-5 text-sm">{short} does not fall in {year} by this reckoning. Try another year.</p>}
      {festival && (
        <Panel title={`Other dates for ${short}`}>
          <Facts rows={FAITH_YEARS.filter((y) => Math.abs(y - Number(year)) <= 3).map((y) => [String(y), y === Number(year) ? show(festival.g) : "choose the year above"])} />
        </Panel>
      )}
      {near?.length > 0 && <Panel title="Around the same time"><Facts rows={near.map((d) => [d.name, show(d.g)])} /></Panel>}
      <p className="text-muted text-xs leading-relaxed">
        Hindu and Jain dates depend on the tithi at a particular moment, which differs by city, so the place matters. Muslim dates follow the calculated calendar and can move by a day with the sighting of the Moon.
        Where a committee or a local temple sets the date, follow theirs.
      </p>
    </div>
  );
}

/** Every festival of one faith in one year. */
export function FaithYear({ p }) {
  const [year, setYear] = useState(String(p.year));
  const [placeId, setPlaceId] = useState("delhi");
  const { busy, days, place, error } = useFaithDays(year, placeId);
  const mine = days?.filter((d) => d.faith === p.faith);
  const marks = useMemo(() => Object.fromEntries(FESTIVAL_LIST.map((f) => [f.name, f.marks])), []);
  return (
    <div className="grid gap-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Year"><select className="input" value={year} onChange={(e) => setYear(e.target.value)}>{FAITH_YEARS.map((y) => <option key={y}>{y}</option>)}</select></Field>
        <PlacePicker value={placeId} onChange={setPlaceId} />
      </div>
      {busy && <p className="card p-5 text-center font-semibold" role="status">Working out the dates…</p>}
      {error && <p className="card p-5 text-sm" role="alert">{error}</p>}
      {mine && (
        <Panel title={`${p.faith} festivals in ${year}`} out>
          <ol className="grid gap-2">
            {mine.map((d, i) => (
              <li key={i} className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--line)] pb-2 text-sm">
                <span className="font-semibold">{d.name}</span>
                <span className="tabular-nums">{show(d.g)}</span>
                {marks[d.name] && <span className="text-muted w-full text-xs">{marks[d.name]}</span>}
              </li>
            ))}
          </ol>
          <p className="text-muted mt-3 text-sm">{mine.length} festivals, worked out for {place?.name}.</p>
        </Panel>
      )}
      <p className="text-muted text-xs">Dates that depend on the Moon can move by a day from place to place, and some are set locally. Check with your own temple, mosque, church or community for the day they keep.</p>
    </div>
  );
}

export function Rudraksha({ p }) {
  const r = RUDRAKSHA.find((x) => x.mukhi === p.mukhi) || RUDRAKSHA[0];
  return (
    <div className="grid gap-5">
      <Panel title={`${r.mukhi} mukhi rudraksha`} out>
        <Facts rows={[["Faces (mukhi)", String(r.mukhi)], ["Planet it answers to", r.planet], ["Said to be for", r.about], ["How common", r.mukhi === 5 ? "the commonest bead of all" : r.mukhi <= 7 ? "easy to find" : r.mukhi <= 14 ? "less common" : "rare, and often faked"]]} />
      </Panel>
      <Panel title="Wearing one">
        <Facts rows={[
          ["Thread or metal", "red or black thread, or silver and gold; it should touch the skin"],
          ["Day to begin", "a Monday, or the day of its own planet, after a bath"],
          ["Mantra", r.mukhi === 1 ? "Om Hreem Namah" : r.mukhi === 5 ? "Om Hreem Namah" : "Om Namah Shivaya, with the bead's own mantra if your priest gives one"],
          ["Care", "take it off when bathing with soap or oiling the hair; wipe it and oil it now and then"],
          ["Spotting a fake", "a real bead sinks in water, has uneven natural lines, and the faces run from end to end without a break"],
        ]} />
      </Panel>
      <Panel title="The other beads"><Facts rows={RUDRAKSHA.filter((x) => x.mukhi !== r.mukhi).map((x) => [`${x.mukhi} mukhi (${x.planet})`, x.about])} /></Panel>
      <p className="text-muted text-xs">Written as the tradition describes it. A rudraksha is a seed, not a medicine, and nothing here is medical advice.</p>
    </div>
  );
}

export function PrayerCity({ p }) {
  const [place, setPlace] = useState(null);
  const [times, setTimes] = useState(null);
  const [method, setMethod] = useState("mwl");
  const [school, setSchool] = useState("standard");
  const [methods, setMethods] = useState([]);
  const [schools, setSchools] = useState([]);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  useEffect(() => {
    let live = true;
    Promise.all([import("@/lib/qubit/islamic.js"), import("@/lib/qubit/calendars.js")]).then(([isl, cal]) => {
      if (!live) return;
      const found = cal.PLACES.find((x) => x.id === p.place) || cal.PLACES[0];
      const [y, m, d] = date.split("-").map(Number);
      setMethods(isl.PRAYER_METHODS);
      setSchools(isl.ASR_SCHOOLS);
      setPlace(found);
      try { setTimes(isl.prayerTimes(y, m, d, found, { method, school })); } catch { setTimes(null); }
    });
    return () => { live = false; };
  }, [p.place, method, school, date]);
  const when = (t) => (t instanceof Date ? new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: place?.tz }).format(t) : typeof t === "string" ? t : "—");
  // The five prayers in order, then the times people also ask for.
  const ORDER = [["fajr", "Fajr"], ["sunrise", "Sunrise"], ["dhuhr", "Dhuhr"], ["asr", "Asr"], ["maghrib", "Maghrib (sunset)"], ["isha", "Isha"], ["midnight", "Islamic midnight"], ["lastThird", "Last third of the night"]];
  const rows = times ? ORDER.filter(([k]) => times[k] instanceof Date || typeof times[k] === "string").map(([k, label]) => [label, when(times[k])]) : [];
  return (
    <div className="grid gap-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label="Date"><input className="input" type="date" value={date} onChange={(e) => setDate(e.target.value)} /></Field>
        <Field label="Method"><select className="input" value={method} onChange={(e) => setMethod(e.target.value)}>{(methods.length ? methods : [{ id: "mwl", name: "Muslim World League" }]).map((m) => <option key={m.id || m[0]} value={m.id || m[0]}>{m.name || m[1]}</option>)}</select></Field>
        <Field label="Asr"><select className="input" value={school} onChange={(e) => setSchool(e.target.value)}>{(schools.length ? schools : [{ id: "standard", name: "Standard" }, { id: "hanafi", name: "Hanafi" }]).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></Field>
      </div>
      <Panel title={place ? `Prayer times in ${place.name}` : "Prayer times"} out>
        {rows.length ? <Facts rows={rows} /> : <p className="text-sm" role="status">Working out the times…</p>}
      </Panel>
      <p className="text-muted text-xs">Worked out from the Sun&apos;s position for this place and date. Mosques round the times and may use a different method, so follow your local mosque where it differs.</p>
    </div>
  );
}
