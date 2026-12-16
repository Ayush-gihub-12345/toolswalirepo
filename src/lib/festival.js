// Festival themes: which one (if any) is showing for a given day. Pure functions, no browser APIs.
// One festival at a time. Each festival shows from 2 days before its day to 2 days after it.
// Eid and Ramzan follow the moon, so their dates are listed by year (see LUNAR_DATES).
// Years not in the table simply have no lunar festival until its dates are added.

export const FESTIVALS = [
  { id: "eid", name: "Eid" },
  { id: "ramzan", name: "Ramzan" },
  { id: "diwali", name: "Diwali" },
  { id: "christmas", name: "Christmas" },
  { id: "newyear", name: "New Year" },
  { id: "horror", name: "Horror" },
];

const NAME = Object.fromEntries(FESTIVALS.map((f) => [f.id, f.name]));

// First day of each moon-based festival, as the local (IST) date. Eid al-Fitr and Eid al-Adha both count as Eid.
// Ramzan is the first day of Ramadan. Sources: Diwali (Lakshmi Puja) dates from several almanacs;
// Eid and Ramadan from the UAE Astronomy Centre and regional forecasts, which can move by a day.
export const LUNAR_DATES = {
  eid: ["2026-03-20", "2026-05-27", "2027-03-09", "2027-05-16"],
  ramzan: ["2026-02-18", "2027-02-08"],
  diwali: ["2026-11-08", "2027-10-29", "2028-10-17"],
};

const DAY = 86400000;
const pad = (n) => String(n).padStart(2, "0");

// "YYYY-MM-DD" for a calendar date plus n days (pure UTC arithmetic, no time zones involved).
export function addDays(ymd, n) {
  const [y, m, d] = ymd.split("-").map(Number);
  const t = Date.UTC(y, m - 1, d) + n * DAY;
  const x = new Date(t);
  return `${x.getUTCFullYear()}-${pad(x.getUTCMonth() + 1)}-${pad(x.getUTCDate())}`;
}

// The window (inclusive, both ends "YYYY-MM-DD") for one festival day: 2 days before, 2 days after.
function windowAround(id, day) {
  return { id, name: NAME[id], start: addDays(day, -2), end: addDays(day, 2) };
}

// Every window, for all years we know. Fixed-date festivals are generated for each year in range.
export function allWindows(years = [2026, 2027, 2028]) {
  const out = [];
  for (const y of years) {
    out.push(windowAround("christmas", `${y}-12-25`));
    out.push(windowAround("horror", `${y}-10-31`));
    // New Year: the window crosses into the next year, so it starts on Dec 29 of year y.
    out.push({ id: "newyear", name: NAME.newyear, start: `${y}-12-29`, end: `${y + 1}-01-03` });
  }
  for (const id of Object.keys(LUNAR_DATES)) {
    if (id === "ramzan") continue; // Ramzan is a whole month, added below
    for (const day of LUNAR_DATES[id]) {
      if (years.includes(Number(day.slice(0, 4)))) out.push(windowAround(id, day));
    }
  }
  // Ramzan runs for the whole month: from 2 days before the first day to 2 days after Eid al-Fitr.
  for (const start of LUNAR_DATES.ramzan) {
    const eid = LUNAR_DATES.eid.find((e) => e > start && e <= addDays(start, 45));
    if (!eid || !years.includes(Number(start.slice(0, 4)))) continue;
    out.push({ id: "ramzan", name: NAME.ramzan, start: addDays(start, -2), end: addDays(eid, 2) });
  }
  return out;
}

// Which festival wins when two windows overlap. Lower index wins: Eid ends Ramzan, Diwali beats Horror.
const RANK = Object.fromEntries(FESTIVALS.map((f, i) => [f.id, i]));

// The festival showing on this "YYYY-MM-DD" (IST day), or null.
export function activeFestival(ymd, windows = allWindows()) {
  let best = null;
  for (const w of windows) {
    if (ymd < w.start || ymd > w.end) continue;
    if (!best || RANK[w.id] < RANK[best.id]) best = w;
  }
  return best ? { id: best.id, name: best.name, start: best.start, end: best.end } : null;
}

// The day as seen in India (Asia/Kolkata), "YYYY-MM-DD". Festival windows follow Indian time for everyone.
export function istYmd(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date);
  const get = (t) => parts.find((p) => p.type === t).value;
  return `${get("year")}-${get("month")}-${get("day")}`;
}

// The key stored when a visitor turns a festival off: it stays off for that festival's window only.
export const offKey = (f) => `${f.id}:${f.start}`;

// The next festival window that starts after this day (for the Preferences hint), or null.
export function nextFestival(ymd, windows = allWindows()) {
  let best = null;
  for (const w of windows) {
    if (w.start <= ymd) continue;
    if (!best || w.start < best.start || (w.start === best.start && RANK[w.id] < RANK[best.id])) best = w;
  }
  return best ? { id: best.id, name: best.name, start: best.start } : null;
}
