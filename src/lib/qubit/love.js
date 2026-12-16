// Love tools for QubitTools: a love percentage, FLAMES, and a days-together counter. The percentage and FLAMES are
// light-hearted games: the same two names always give the same answer, and it means nothing real.

export const lettersOf = (name) => String(name || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z]/g, "");

const digits = (n) => [...String(n)].map(Number);

// The classic "LOVES" method: count L, O, V, E, S in both names, then keep adding the outer pairs until two digits are left.
// The names are put in alphabetical order first, so "Asha and Ravi" and "Ravi and Asha" agree.
export function lovePercent(a, b) {
  const x = lettersOf(a), y = lettersOf(b);
  if (!x || !y) return null;
  const joined = [x, y].sort().join("");
  let d = [..."loves"].flatMap((ch) => digits([...joined].filter((c) => c === ch).length));
  for (let guard = 0; d.length > 2 && guard < 40; guard++) {
    const next = [];
    for (let i = 0; i < Math.floor(d.length / 2); i++) next.push(...digits(d[i] + d[d.length - 1 - i]));
    if (d.length % 2) next.push(d[Math.floor(d.length / 2)]);
    d = next;
  }
  const value = d.length <= 2 ? Number(d.join("")) : d.reduce((s, n) => s + n, 0) % 100;
  return Math.max(1, value);
}

export function loveMessage(p) {
  if (p >= 90) return "A perfect spark, on paper!";
  if (p >= 75) return "Very strong. Hold on to each other.";
  if (p >= 55) return "A good match with lots of promise.";
  if (p >= 35) return "A match that grows with time and effort.";
  return "Opposites sometimes attract. Real love is not a number.";
}

export const FLAMES = [
  { letter: "F", name: "Friends", text: "A warm friendship, easy and honest." },
  { letter: "L", name: "Love", text: "Romance is in the air." },
  { letter: "A", name: "Affection", text: "Deep care and fondness for each other." },
  { letter: "M", name: "Marriage", text: "A match made for a lifetime together." },
  { letter: "E", name: "Enemies", text: "Sparks fly, though not always happy ones." },
  { letter: "S", name: "Siblings", text: "Close like family." },
];

// Cross out the letters the two names share, count the rest, then count round FLAMES crossing out letters until one stays.
export function flames(a, b) {
  const x = [...lettersOf(a)], y = [...lettersOf(b)];
  if (!x.length || !y.length) return null;
  const rest = [...y];
  let left = 0;
  for (const ch of x) {
    const i = rest.indexOf(ch);
    if (i >= 0) rest.splice(i, 1); else left++;
  }
  const count = left + rest.length;
  const pool = [...FLAMES];
  if (count === 0) return { count, result: FLAMES[4] }; // two identical names: nothing is left to count
  let at = 0;
  while (pool.length > 1) {
    at = (at + count - 1) % pool.length;
    pool.splice(at, 1);
    if (at >= pool.length) at = 0;
  }
  return { count, result: pool[0] };
}

// ---- days together ----
const dayNumber = (y, m, d) => Date.UTC(y, m - 1, d) / 86400000;
export const addDays = (y, m, d, n) => { const t = new Date(Date.UTC(y, m - 1, d + n)); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() }; };

// The span between two calendar dates as years, months and days.
export function ymd(a, b) {
  let months = (b.y - a.y) * 12 + (b.m - a.m);
  if (b.d < a.d) months--;
  if (months < 0) months = 0;
  // The day after adding whole months to the start, held to the end of a shorter month (31 Jan + 1 month = 28 Feb).
  const t = a.m - 1 + months, y = a.y + Math.floor(t / 12), m = (t % 12) + 1;
  const d = Math.min(a.d, new Date(Date.UTC(y, m, 0)).getUTCDate());
  return { years: Math.floor(months / 12), months: months % 12, days: dayNumber(b.y, b.m, b.d) - dayNumber(y, m, d) };
}

export const MILESTONE_DAYS = [100, 200, 300, 500, 1000, 1500, 2000, 2500, 3000, 5000, 7500, 10000];

// start and today are { y, m, d }. Dates only, so daylight saving cannot shift a day.
export function together(start, today) {
  const days = dayNumber(today.y, today.m, today.d) - dayNumber(start.y, start.m, start.d);
  if (days < 0) {
    return { future: true, daysUntil: -days };
  }
  const span = ymd(start, today);
  // next anniversary of the day (29 Feb moves to 28 Feb in other years)
  const fixDay = (y) => (start.m === 2 && start.d === 29 && !(new Date(Date.UTC(y, 1, 29)).getUTCMonth() === 1) ? 28 : start.d);
  let y = today.y;
  let next = { y, m: start.m, d: fixDay(y) };
  if (dayNumber(next.y, next.m, next.d) < dayNumber(today.y, today.m, today.d)) { y++; next = { y, m: start.m, d: fixDay(y) }; }
  const nextDays = dayNumber(next.y, next.m, next.d) - dayNumber(today.y, today.m, today.d);
  const all = MILESTONE_DAYS.map((n) => ({ n, date: addDays(start.y, start.m, start.d, n), passed: n <= days, daysAway: n - days }));
  const milestones = [all.filter((m) => m.passed).pop(), ...all.filter((m) => !m.passed).slice(0, 4)].filter(Boolean); // the latest one reached, then what is coming
  return { future: false, days, weeks: Math.floor(days / 7), hours: days * 24, spanYears: span.years, spanMonths: span.months, spanDays: span.days, next, nextDays, nextYears: next.y - start.y, milestones };
}
