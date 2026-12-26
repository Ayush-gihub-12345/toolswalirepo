// Page text of the online radio pages, written from the station list.
import { RADIO_TOOLS, list, placeOf, stationOf } from "@/lib/qubit-tools-radio";

const AIR = "All India Radio, also called Akashvani, is India's public broadcaster.";
const SILENT = ["Why is there no sound?", "Stations go off air at night, during repairs or when their server is full. Check your volume first, then press another station in the list."];
const DATA = ["How much data does online radio use?", "Most stations send 32 to 128 kilobits a second, so an hour takes about 15 to 60 MB."];
const FIND = ["Where do the stations come from?", "From the open station list of radio-browser.info. The sound comes straight from each broadcaster."];
const STEPS = (what) => [`Press ${what}.`, "Set the volume, or a sleep timer that stops the radio for you.", "Press another station in the list to switch."];
const KIND_WHAT = {
  air: `${AIR} Its local stations carry news, farming programmes, talks and songs in the language of the region.`,
  vbs: "Vividh Bharati is the entertainment service of All India Radio. It has played film songs and listeners' requests since 1957.",
  rainbow: "FM Rainbow is the younger music channel of All India Radio, with new songs, chat and short news.",
  gold: "FM Gold is the All India Radio channel for older film songs, news and talks.",
  fm: "These are private FM stations. Many well-known ones do not offer a stream that other websites may play, so they are missing here.",
  news: "These stations carry news and talks most of the day.",
  devotional: "These stations play bhajans, kirtan, hymns and prayers.",
  community: "Community stations are run by local people, colleges and charities, often with a small transmitter.",
  classical: "These channels play Hindustani and Carnatic music.",
  world: "These stations serve Indian listeners in other countries.",
};
export const RADIO_SEO = Object.fromEntries(RADIO_TOOLS.map((t) => {
  const s = stationOf(t.id);
  if (!s) {
    const all = t.stations.map(stationOf), kind = t.sub === "radio-kind" && KIND_WHAT[t.of];
    const names = list(all.slice(0, 4).map((x) => x.name)), many = `${all.length} stations`;
    const where = t.sub === "radio-language" ? `in ${t.of}` : kind ? "on this page" : `from ${t.of}`;
    return [t.id, {
      title: `${t.name}: ${many} live`, steps: STEPS("Play beside a station"),
      answer: `You can listen to ${many} ${where} here, live and without an app. ${names} are among them.${kind ? ` ${kind}` : ""}`,
      faq: [[`Which ${t.name.replace(/ live$/, "")} can I hear?`, `${list(all.slice(0, 10).map((x) => x.name))}${all.length > 10 ? `, and ${all.length - 10} more in the list above` : ""}.`], SILENT, DATA, FIND],
    }];
  }
  const air = !["fm", "news", "devotional", "community", "world"].includes(s.kind) || /^Akashvani/.test(s.name), where = placeOf(s);
  return [t.id, {
    title: `${s.name} live`, steps: STEPS("Play"),
    answer: `${s.name} is live on this page: press Play to listen.${where ? ` The station is in ${where}.` : ""}${s.lang.length ? ` It broadcasts in ${list(s.lang)}.` : ""}${air && s.kind !== "air" ? ` ${KIND_WHAT[s.kind] || AIR}` : ""}`,
    faq: [
      [`What can I hear on ${s.name}?`, s.about || KIND_WHAT[s.kind]],
      ...(/^Akashvani/.test(s.name) ? [[`Is ${s.name} the same as ${s.name.replace(/^Akashvani/, "AIR")}?`, `Yes. ${AIR} People use both names, and AIR for short.`]] : []),
      ...(s.lang.length ? [[`Which language is ${s.name} in?`, `Mostly ${list(s.lang)}. Some hours may be in another language.`]] : []),
      SILENT, DATA,
    ],
  }];
}));

