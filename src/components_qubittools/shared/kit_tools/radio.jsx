"use client";

// Internet radio: a wall of station cards, a player that docks at the foot of the page, and a full-screen view.
// The sound itself is handled by lib/qubit/radio-player.js, which sits outside React so it carries on playing while
// the visitor moves around the site.
import { useEffect, useState } from "react";
import { DIRECTORY, INDIA_CITIES, INDIA_LANGUAGES, INDIA_NETWORKS, INDIA_STATES, RADIO_COUNTRIES, RADIO_GENRES } from "@/lib/qubit-kits/radio.js";
import { getState, isKept, loadKept, play, setKeep, stop, toggleKept } from "@/lib/qubit/radio-player.js";
import { trim } from "@/lib/qubit-kits/make.js";
import { ErrorNote, Field, Panel, Toggle } from "../../kit.jsx";
import { Cover, Equaliser, Glyph, ICONS, usePlayer } from "./radio-ui.jsx";
import { Facts } from "./facts.jsx";


/* ---------- the stations, as cards ---------- */
function StationCards({ stations, player }) {
  if (!stations) return null;
  if (!stations.length) return <p className="card p-5 text-sm">No stations came back for this. The directory may be busy, or there may be none listed.</p>;
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {stations.map((s) => {
        const here = player.station?.url === s.url, on = here && player.status === "playing";
        const saved = isKept(s);
        return (
          <li key={s.id}>
            <article className="radio-card" data-on={here || undefined}>
              <button type="button" className="radio-cover" onClick={() => play(s, stations)} aria-label={on ? `Pause ${s.name}` : `Play ${s.name}`}>
                <Cover station={s} className="absolute inset-0 h-full w-full rounded-[inherit] text-5xl" />
                <span className="radio-go">{on ? <Equaliser tall /> : <Glyph d={ICONS.play} size={22} />}</span>
              </button>
              <div className="flex items-start gap-1.5 px-1 pt-2">
                <span className="min-w-0 flex-1">
                  <span className="radio-name block truncate text-sm font-bold" title={s.name}>{s.name}</span>
                  <span className="text-muted block truncate text-xs">{[s.country, s.bitrate ? `${s.bitrate} kbit/s` : s.codec].filter(Boolean).join(" · ") || "No details given"}</span>
                </span>
                <button type="button" className={`radio-star ${saved ? "is-on" : ""}`} aria-label={saved ? `Remove ${s.name}` : `Keep ${s.name}`} aria-pressed={saved} onClick={() => toggleKept(s)}>
                  <Glyph d={ICONS.star} size={16} />
                </button>
              </div>
            </article>
          </li>
        );
      })}
    </ul>
  );
}

/** Asks the directory for stations. The browser does this itself; nothing passes through this site. */
async function fetchStations({ country, tag, state, language, name, search, limit = 60 }) {
  const query = new URLSearchParams({ limit: String(limit), hidebroken: "true", order: "clickcount", reverse: "true" });
  if (country) query.set("countrycode", country);
  if (tag) query.set("tagExact", "true"), query.set("tag", tag);
  if (state) query.set("stateExact", "true"), query.set("state", state);
  if (language) query.set("languageExact", "true"), query.set("language", language);
  // The page may fix part of the name (a network or a city); anything typed in the box is added to it.
  const words = [name, search].filter(Boolean).join(" ");
  if (words) query.set("name", words);
  const res = await fetch(`${DIRECTORY.api}/stations/search?${query}`, { cache: "no-store" });
  if (!res.ok) throw new Error("The station directory did not answer. Try again in a moment.");
  const list = await res.json();
  return list
    .filter((s) => s.url_resolved || s.url)
    .map((s) => ({ id: s.stationuuid, name: s.name?.trim() || "Unnamed station", url: s.url_resolved || s.url, country: s.country, tags: s.tags, codec: s.codec, bitrate: s.bitrate, homepage: s.homepage, votes: s.votes, favicon: s.favicon }))
    .filter((s, i, all) => all.findIndex((x) => x.url === s.url) === i);
}

/** What an Indian state, language, network or city page should say about itself. */
function indiaPage(p) {
  if (p.state) { const x = INDIA_STATES.find((s) => s.state === p.state); return x && { kind: "State", title: x.name, facts: [["Stations listed", `about ${x.stations}`], ["Country", "India"]] }; }
  if (p.language) { const x = INDIA_LANGUAGES.find((l) => l.language === p.language); return x && { kind: "Language", title: x.name, facts: [["Where it is spoken", x.where], ["Stations listed", `about ${x.stations}`]] }; }
  if (p.name) {
    const net = INDIA_NETWORKS.find((n) => n.search === p.name);
    if (net) return { kind: "Network", title: net.name, facts: [["What it is", net.about], ["Country", "India"]] };
    const city = INDIA_CITIES.find((c) => c.search === p.name);
    if (city) return { kind: "City", title: city.name, facts: [["State", city.state], ["How the list is made", "stations with the city in their name"]] };
  }
  return null;
}

/** A page for one country, one kind of station, or one Indian state, language, network or city. */
export function RadioList({ p }) {
  const country = p.country && !p.state && !p.language && !p.name ? RADIO_COUNTRIES.find((c) => c.code === p.country) : null;
  const genre = p.tag ? RADIO_GENRES.find((g) => g.tag === p.tag) : null;
  const indian = indiaPage(p);
  const popular = !country && !genre && !indian;
  const player = usePlayer();
  const [stations, setStations] = useState(null);
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => { loadKept(); }, []);
  // When the visitor has asked for it not to carry on, the sound stops as they leave the page.
  useEffect(() => () => { if (!getState().keep) stop(); }, []);
  useEffect(() => {
    let live = true;
    setBusy(true); setError("");
    fetchStations({ country: p.country, tag: p.tag, state: p.state, language: p.language, name: p.name, search })
      .then((list) => { if (live) { setStations(list); setBusy(false); } })
      .catch((e) => { if (live) { setError(e.message); setBusy(false); } });
    return () => { live = false; };
  }, [p.country, p.tag, p.state, p.language, p.name, search]);

  return (
    <div className="grid gap-5">
      <Field label="Search by name"><input className="input" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={country ? `A station in ${country.name}` : indian ? `A station in ${indian.title}` : "A station name"} /></Field>
      <ErrorNote>{player.error || error}</ErrorNote>
      {busy ? <p className="card p-5 text-center font-semibold" role="status">Asking the directory…</p> : (
        <Panel title={stations?.length ? `${stations.length} stations` : "Stations"}>
          <StationCards stations={stations} player={player} />
        </Panel>
      )}
      {player.kept.length > 0 && (
        <Panel title={`Your stations (${player.kept.length})`}>
          <StationCards stations={player.kept} player={player} />
          <p className="text-muted mt-2 text-xs">Kept on this device only, in this browser&apos;s own storage.</p>
        </Panel>
      )}
      <Panel title="While you listen">
        <Toggle checked={player.keep} onChange={setKeep}>Keep playing when I move to another page</Toggle>
        <p className="text-muted mt-2 text-xs">The sound carries on while you look at other tools, and your phone&apos;s own play and pause buttons work with it.</p>
      </Panel>
      <Panel title={country ? `Radio in ${country.name}` : indian ? `Radio in ${indian.title}` : popular ? "About these stations" : `${genre?.name} stations`}>
        <Facts rows={country
          ? [["Country", country.name], ["Stations listed", `about ${country.stations.toLocaleString("en-US")}`], ["Where the list comes from", DIRECTORY.name], ["What plays", "the sound comes straight from each station to your device"]]
          : indian
            ? [[indian.kind, indian.title], ...indian.facts, ["Where the list comes from", DIRECTORY.name], ["What plays", "the sound comes straight from each station to your device"]]
            : popular
              ? [["What is listed", "the most-played stations in the directory"], ["How many", "sixty at a time, with a search box for the rest"], ["Where the list comes from", DIRECTORY.name], ["What plays", "the sound comes straight from each station to your device"]]
              : [["Kind", genre?.name || "—"], ["What you will hear", genre?.about || "—"], ["Where the list comes from", DIRECTORY.name], ["What plays", "the sound comes straight from each station to your device"]]} />
      </Panel>
      <p className="text-muted text-xs leading-relaxed">
        Station addresses come from <a className="qt-link" href={DIRECTORY.site} target="_blank" rel="noreferrer">{DIRECTORY.name}</a>, a free community directory, which your browser asks directly; it will see your address as any website you visit would.
        The sound then plays from the station itself, and each station belongs to whoever runs it. Some stations are sent without encryption and a secure page cannot play those.
      </p>
    </div>
  );
}
