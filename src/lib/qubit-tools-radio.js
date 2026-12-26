// The online radio pages: one page per station, and one per language, state, town and kind with every station of it.
// The stations are in qubit-radio-stations.js, their sound in qubit/radio-streams.js.
import { STATIONS } from "./qubit-radio-stations.js";

export const RADIO_CATEGORIES = [
  { id: "online-radio", label: "Online radio", about: "Live Indian radio: Akashvani, Vividh Bharati and FM stations by language, state and town", icon: "headphones", tone: "#b91c1c" },
];
export const RADIO_SUBS = [
  ["radio-language", "By language", "Every station that speaks your language", "languages"],
  ["radio-kind", "By kind", "Akashvani, private FM, news, devotional and community radio", "headphones"],
  ["radio-state", "By state", "The stations of one state", "compass"],
  ["radio-city", "By town", "The stations of one town", "building"],
  ["radio-network", "Vividh Bharati, FM Gold and FM Rainbow", "The music channels of All India Radio", "star"],
  ["radio-other", "FM, news, devotional and community stations", "Stations outside All India Radio", "play"],
  ["radio-air", "Akashvani stations", "The local stations of All India Radio", "headphones"],
].map(([id, label, about, icon]) => ({ id, cat: "online-radio", label, about, icon }));

export const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const TONE = "#b91c1c";
export const list = (a) => (a.length < 2 ? a[0] || "" : `${a.slice(0, -1).join(", ")} and ${a.at(-1)}`);

export const RADIO_KINDS = {
  air: ["all-india-radio-live", "All India Radio live", "local Akashvani stations"],
  vbs: ["vividh-bharati-stations", "Vividh Bharati stations", "Vividh Bharati stations"],
  rainbow: ["fm-rainbow-stations", "FM Rainbow stations", "FM Rainbow stations"],
  gold: ["fm-gold-stations", "FM Gold stations", "FM Gold stations"],
  fm: ["private-fm-stations", "Private FM stations", "private FM stations"],
  news: ["news-radio", "News radio", "news stations"],
  devotional: ["devotional-radio", "Devotional radio", "devotional stations"],
  community: ["community-radio-stations", "Community radio stations", "community stations"],
  classical: ["classical-music-radio", "Indian classical music radio", "classical music stations"],
  world: ["indian-radio-abroad", "Indian radio from abroad", "stations from other countries"],
};
const by = (pick) => {
  const m = new Map();
  for (const s of STATIONS) for (const k of [pick(s)].flat()) if (k) m.set(k, [...(m.get(k) || []), s.id]);
  return [...m].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
};
// A list page needs a few stations to be worth a visit.
const page = (id, sub, name, about, stations, keywords, extra) => ({ id, sub, name, about, stations, keywords, ...extra });
const pages = [
  ...by((s) => s.lang).filter(([, x]) => x.length > 1).map(([l, x]) => page(`${slug(l)}-fm-radio`, "radio-language", `${l} FM radio`, `Listen to ${x.length} ${l} radio stations live, one press each.`, x, `${l} radio online live ${l} songs fm station`, { of: l })),
  ...by((s) => s.kind).map(([k, x]) => page(RADIO_KINDS[k][0], "radio-kind", RADIO_KINDS[k][1], `Listen to ${x.length} ${RADIO_KINDS[k][2]} live.`, x, `${RADIO_KINDS[k][1]} online live air akashvani`, { of: k })),
  ...by((s) => s.state).filter(([, x]) => x.length > 2).map(([l, x]) => page(`${slug(l)}-fm-radio`, "radio-state", `${l} FM radio`, `Listen to ${x.length} radio stations from ${l} live.`, x, `${l} radio stations online live`, { of: l })),
  ...by((s) => s.place).filter(([p, x]) => x.length > 2 && !STATIONS.some((s) => s.state === p)).map(([l, x]) => page(`${slug(l)}-fm-radio`, "radio-city", `${l} FM radio`, `Listen to ${x.length} radio stations from ${l} live.`, x, `${l} fm stations online live radio`, { of: l })),
];

export const placeOf = (s) => [s.place, s.state].filter((x, i, a) => x && a.indexOf(x) === i).join(", ");
const KIND_ABOUT = {
  air: (s) => `The All India Radio station of ${placeOf(s) || "India"}, live.`,
  vbs: (s) => `Film songs and listeners' requests from Vividh Bharati${s.place ? ` in ${s.place}` : ""}, live.`,
  rainbow: (s) => `Songs, chat and news from All India Radio's FM Rainbow in ${s.place}, live.`,
  gold: (s) => `Older film songs, news and talks from All India Radio's FM Gold in ${s.place}, live.`,
  classical: (s) => `Classical music from All India Radio${s.place ? ` in ${s.place}` : ""}, live.`,
};
export const stationAbout = (s) => s.about || KIND_ABOUT[s.kind](s);
const subOf = (s) => (s.kind === "air" ? "radio-air" : ["vbs", "rainbow", "gold", "classical"].includes(s.kind) ? "radio-network" : "radio-other");

export const RADIO_TOOLS = [
  ...pages,
  ...STATIONS.map((s) => page(s.id, subOf(s), s.name, stationAbout(s), null, `${s.lang.join(" ")} ${s.state} ${s.name.replace(/^Akashvani/, "AIR All India Radio")} live radio`)),
].map((t) => ({ ...t, cat: "online-radio", icon: RADIO_SUBS.find((s) => s.id === t.sub).icon, tone: TONE }));

const BY_ID = new Map(STATIONS.map((s) => [s.id, s]));
export const stationOf = (id) => BY_ID.get(id) || null;
/** What a radio page plays: its own station first and then ones like it, or all the stations of the list. */
export function stationsFor(id) {
  const me = stationOf(id);
  if (!me) return (RADIO_TOOLS.find((t) => t.id === id)?.stations || []).map(stationOf);
  const score = (s) => (s.place && s.place === me.place ? 8 : 0) + (s.state && s.state === me.state ? 4 : 0) + (s.lang.some((l) => me.lang.includes(l)) ? 2 : 0) + (s.kind === me.kind ? 1 : 0);
  return [me, ...STATIONS.filter((s) => s !== me).map((s) => [score(s), s]).sort((a, b) => b[0] - a[0]).slice(0, 12).map((x) => x[1])];
}

// People look for "AIR Shimla" and "All India Radio Shimla" as often as for the new name.
export const RADIO_ALIASES = Object.fromEntries([
  ...STATIONS.filter((s) => s.id.startsWith("akashvani-")).flatMap((s) => ["air-", "all-india-radio-"].map((p) => [s.id.replace("akashvani-", p), s.id])),
  ...STATIONS.filter((s) => s.id.startsWith("fm-gold-") || s.id.startsWith("fm-rainbow-")).map((s) => [`air-${s.id}`, s.id]),
  ...RADIO_TOOLS.filter((t) => t.id.endsWith("-fm-radio")).flatMap((t) => [[t.id.replace("-fm-radio", "-radio"), t.id], [t.id.replace("-fm-radio", "-radio-stations"), t.id], [t.id.replace("-fm-radio", "-fm"), t.id]]),
  ["air-fm-gold", "fm-gold-delhi"], ["fm-gold", "fm-gold-delhi"], ["fm-rainbow", "fm-rainbow-delhi"], ["all-india-radio", "all-india-radio-live"], ["akashvani", "all-india-radio-live"], ["akashvani-live", "all-india-radio-live"],
  ["bangalore-fm-radio", "bengaluru-fm-radio"], ["bangalore-radio", "bengaluru-fm-radio"], ["radio-mirchi", "radio-mirchi-chennai"], ["bhakti-radio", "devotional-radio"], ["live-kirtan", "sri-darbar-sahib-live-kirtan"], ["golden-temple-live-kirtan", "sri-darbar-sahib-live-kirtan"],
  ["radio", "online-radio"], ["fm-radio", "online-radio"], ["online-fm-radio", "online-radio"], ["live-radio", "online-radio"], ["radio-india", "online-radio"],
]);
