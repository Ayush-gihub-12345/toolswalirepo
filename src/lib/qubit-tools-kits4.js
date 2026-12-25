// The fourth set of kit tools: festival dates, festival calendars, rudraksha and prayer times, all in Faith and stars.
// The dates are worked out in the visitor's browser by lib/qubit/faith-dates.js. After changing this list run
// node scripts/build-kits.mjs
import { slug } from "./qubit-kits/make.js";
import { FAITHS, FAITH_YEARS, FESTIVAL_LIST, RUDRAKSHA } from "./qubit-kits/faith.js";
import { PLACES } from "./qubit/calendars.js";
import { ALIASES } from "./qubit-tools-alias.js";
import { CALC_IDS } from "./qubit-tools-ids.js";
import { KIT_CATEGORIES4 } from "./qubit-tools-kit-cats4.js";

export { KIT_CATEGORIES4 };
const TARGET = 1000;

// Nothing is built when this file is imported; see qubit-tools-all.js.
let made = null;
export const skipped4 = [];
function build() {
  const tools = [], subs = new Map(), LOOK = Object.fromEntries(KIT_CATEGORIES4.map((c) => [c.id, c]));
  const TAKEN = new Set([...CALC_IDS, ...Object.keys(ALIASES)]);
  function add(cat, sub, subLabel, kit, name, about, p, keywords = "", id = slug(name)) {
    if (TAKEN.has(id)) { skipped4.push(id); return; }
    const key = `${cat}-${sub}`, c = LOOK[cat];
    if (sub && !subs.has(key)) subs.set(key, { id: key, cat, label: subLabel, about: c.about, icon: c.icon });
    tools.push({ id, cat, ...(sub ? { sub: key } : {}), name, about, icon: c.icon, tone: c.tone, keywords, kit, p });
  }

  // Every festival of one faith in one year, in the order they fall.
  for (const faith of FAITHS) for (const year of FAITH_YEARS) {
    const label = faith === "Parsi and Baha'i" ? "Parsi and Baha'i" : faith;
    add("faith-calendars", slug(faith), `${label} festivals`, "faithYear", `${label} festivals in ${year}`, `Every ${label} festival in ${year}, in the order they fall, with the date of each and what it marks.`, { faith, year }, `${label.toLowerCase()} festival calendar list dates`, `${slug(label)}-festivals-${year}`);
  }

  // What each rudraksha bead stands for.
  for (const r of RUDRAKSHA) add("rudraksha", "mukhi", "By the number of faces", "rudraksha", `${r.mukhi} mukhi rudraksha`, `What a ${r.mukhi} mukhi rudraksha stands for, the planet it answers to, who wears it and how it is worn.`, { mukhi: r.mukhi }, "rudraksha mukhi benefits wear mantra planet", `${r.mukhi}-mukhi-rudraksha`);

  // Today's prayer times, city by city.
  for (const place of PLACES) add("prayer-times-cities", "cities", "Cities", "prayerCity", `Prayer times in ${place.name.split(",")[0]}`, `Today's five prayer times for ${place.name}, with the calculation method and the school for Asr.`, { place: place.id }, "namaz salah time fajr dhuhr asr maghrib isha today", `prayer-times-in-${place.id}`);

  // When each festival falls in a given year. These fill the list to the number we aim for.
  fill: for (const year of FAITH_YEARS) for (const f of FESTIVAL_LIST) {
    if (tools.length >= TARGET) break fill;
    const short = f.name.replace(/\s*\(.*?\)\s*/g, " ").replace(/\s+/g, " ").trim();
    const name = `${short} ${year} date`;
    add("festival-dates", slug(f.faith), `${f.faith} festivals`, "festivalDate", name.length > 62 ? `${short.slice(0, 48).trim()} ${year}` : name, `When ${short} falls in ${year}, worked out for your own city, with the days either side and what the festival marks.`, { name: f.name, year }, `${short.toLowerCase()} ${year} date calendar when is`, `${slug(short)}-${year}`);
  }
  return { tools, subs: [...subs.values()] };
}
const once = () => (made ??= build());
export const kitTools4 = () => once().tools;
export const kitSubs4 = () => once().subs;
