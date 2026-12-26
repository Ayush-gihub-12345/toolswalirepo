// Pure helpers for the Productivity tools (timers, planners, trackers). No React and no network, so they can be tested
// with plain node. Everything here works on values passed in; anything that is saved lives in the components.

const pad = (n, size = 2) => String(Math.trunc(n)).padStart(size, '0');

/** 3723450 ms -> "01:02:03" (or "02:03" under an hour). `centis` adds ".45". */
export function formatClock(ms, { centis = false, forceHours = false } = {}) {
  const total = Math.max(0, Math.floor(ms));
  const s = Math.floor(total / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const body = `${h > 0 || forceHours ? `${pad(h)}:` : ''}${pad(m)}:${pad(s % 60)}`;
  return centis ? `${body}.${pad(Math.floor((total % 1000) / 10))}` : body;
}

/** Minutes as "2 h 05 min" (or "45 min"). */
export function formatMinutes(minutes) {
  const total = Math.max(0, Math.round(minutes));
  const h = Math.floor(total / 60);
  return h > 0 ? `${h} h ${pad(total % 60)} min` : `${total} min`;
}

/** Hours, minutes and seconds typed into three boxes -> milliseconds (blank boxes count as 0). */
export function durationMs(h, m, s) {
  const n = (v) => Math.max(0, Number(v) || 0);
  return Math.round((n(h) * 3600 + n(m) * 60 + n(s)) * 1000);
}

/** Lap rows from a list of cumulative times: each lap's own time and the fastest/slowest. */
export function lapTable(cumulative) {
  const rows = cumulative.map((total, i) => ({ n: i + 1, total, split: total - (i ? cumulative[i - 1] : 0) }));
  if (rows.length < 2) return { rows, fastest: null, slowest: null };
  const splits = rows.map((r) => r.split);
  return { rows, fastest: Math.min(...splits), slowest: Math.max(...splits) };
}

/** Minutes the zone is ahead of UTC at `date` (India = 330). Uses the browser's own time zone data, so DST is right. */
export function zoneOffsetMinutes(timeZone, date = new Date()) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
    timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit',
  }).formatToParts(date).map((p) => [p.type, p.value]));
  const asUtc = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour % 24, +parts.minute, +parts.second);
  return Math.round((asUtc - Math.floor(date.getTime() / 1000) * 1000) / 60000);
}

/**
 * Half-hour slots across one UTC day. A slot is "good" when every zone's local time is inside its working hours.
 * `zones` is [{ timeZone }], hours are 0-24 (for example 9 and 17).
 */
export function meetingSlots(zones, startHour, endHour, date = new Date()) {
  const offsets = zones.map((z) => zoneOffsetMinutes(z.timeZone, date));
  const slots = [];
  for (let i = 0; i < 48; i += 1) {
    const utcMinutes = i * 30;
    const locals = offsets.map((off) => (((utcMinutes + off) % 1440) + 1440) % 1440);
    slots.push({
      utcMinutes,
      locals,
      good: locals.every((m) => m >= startHour * 60 && m < endHour * 60),
    });
  }
  return slots;
}

/**
 * Joins neighbouring good slots into windows: [{ from, to, locals }]. `from` and `to` are UTC minutes, `locals` is each
 * zone's local clock minute at `from`. A window that runs across midnight UTC is joined into one.
 */
export function goodWindows(slots) {
  const out = [];
  for (const slot of slots) {
    if (!slot.good) continue;
    const last = out[out.length - 1];
    if (last && last.to === slot.utcMinutes) last.to += 30;
    else out.push({ from: slot.utcMinutes, to: slot.utcMinutes + 30, locals: slot.locals });
  }
  if (out.length > 1 && out[0].from === 0 && out[out.length - 1].to === 1440) {
    const first = out.shift();
    const last = out[out.length - 1];
    last.to += first.to - first.from;
  }
  return out;
}

export const minutesToClock = (m) => `${pad(Math.floor((((m % 1440) + 1440) % 1440) / 60))}:${pad((((m % 1440) + 1440) % 1440) % 60)}`;

/** Decision matrix: weight x score summed per option, ranked best first. Missing scores count as 0. */
export function rankOptions(options, criteria) {
  const totalWeight = criteria.reduce((t, c) => t + Math.max(0, Number(c.weight) || 0), 0);
  const rows = options.map((o) => {
    const raw = criteria.reduce((t, c, i) => t + Math.max(0, Number(c.weight) || 0) * (Number(o.scores?.[i]) || 0), 0);
    return { name: o.name, total: raw, percent: totalWeight > 0 ? (raw / (totalWeight * 10)) * 100 : 0 };
  });
  return rows.sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));
}

// Original practice passages, plain words and punctuation so they are fair on any keyboard layout.
export const TYPING_PASSAGES = [
  'A good day starts with one clear task. Write it down, set a timer, and work on nothing else until the time is up. Small blocks of focus add up faster than long hours of distraction, and a finished task feels better than ten half started ones.',
  'The best way to learn a new skill is to practise a little every day. Ten minutes of careful work beats a long session once a week. Keep the goal small, notice what goes wrong, fix one thing at a time, and let the habit do the heavy lifting.',
  'When a project feels too big, cut it into pieces you can finish in an afternoon. List the pieces, pick the easiest, and start there. Momentum is easier to build than motivation, and each finished piece shows that the whole thing can be done.',
  'Good notes are short and easy to find later. Write the date, the decision, and the next step, then move on. Nobody rereads a long page of thoughts, but everyone finds a clear list of actions useful when the week gets busy.',
];

/** Typing test result.`typed` is compared with `target` character by character. */
export function typingStats(typed, target, seconds) {
  const minutes = Math.max(seconds, 1) / 60;
  let correct = 0;
  for (let i = 0; i < typed.length; i += 1) if (typed[i] === target[i]) correct += 1;
  const accuracy = typed.length ? (correct / typed.length) * 100 : 100;
  return {
    grossWpm: Math.round(typed.length / 5 / minutes),
    netWpm: Math.round(correct / 5 / minutes),
    accuracy: Math.round(accuracy * 10) / 10,
    errors: typed.length - correct,
  };
}

/** Where the wheel must end up (degrees, always clockwise from `current`) for option `index` to sit under the top pointer. */
export function wheelRotation(index, count, current = 0, spins = 5) {
  const slice = 360 / count;
  const wanted = (((360 - (index + 0.5) * slice) % 360) + 360) % 360;
  const base = Math.ceil(current / 360) * 360;
  return base + spins * 360 + wanted;
}

/** Which option sits under the top pointer after the wheel has turned `rotation` degrees. */
export function wheelWinner(rotation, count) {
  const slice = 360 / count;
  const at = ((360 - (rotation % 360)) % 360 + 360) % 360;
  return Math.min(count - 1, Math.floor(at / slice));
}

export const BREATHING_PATTERNS = {
  box: { label: 'Box breathing (4-4-4-4)', steps: [['Breathe in', 4], ['Hold', 4], ['Breathe out', 4], ['Hold', 4]] },
  relax: { label: '4-7-8 relaxing breath', steps: [['Breathe in', 4], ['Hold', 7], ['Breathe out', 8]] },
  calm: { label: 'Calm breathing (5-5)', steps: [['Breathe in', 5], ['Breathe out', 5]] },
};

/** Which step of a breathing pattern is active `elapsedSec` seconds in, how many seconds are left in it and which round. */
export function breathingPhase(steps, elapsedSec) {
  const cycle = steps.reduce((t, s) => t + s[1], 0);
  const round = Math.floor(elapsedSec / cycle);
  let t = elapsedSec - round * cycle;
  for (let i = 0; i < steps.length; i += 1) {
    if (t < steps[i][1]) return { index: i, label: steps[i][0], remaining: steps[i][1] - t, length: steps[i][1], round: round + 1 };
    t -= steps[i][1];
  }
  return { index: 0, label: steps[0][0], remaining: steps[0][1], length: steps[0][1], round: round + 1 };
}

/** Local date as YYYY-MM-DD. */
export function dayKey(date = new Date()) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** The last `count` days ending today, oldest first, as { key, label }. */
export function lastDays(count, today = new Date()) {
  const out = [];
  for (let i = count - 1; i >= 0; i -= 1) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
    out.push({ key: dayKey(d), label: d.toLocaleDateString(undefined, { weekday: 'short' }), day: d.getDate() });
  }
  return out;
}

/** Current and best streak, given the set of YYYY-MM-DD days a habit was done. Today not being done yet keeps the streak alive. */
export function habitStreaks(doneDays, today = new Date()) {
  const done = new Set(doneDays);
  let current = 0;
  const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (!done.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  while (done.has(dayKey(cursor))) {
    current += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  const sorted = [...done].sort();
  let best = 0;
  let run = 0;
  let prev = null;
  for (const key of sorted) {
    const [y, m, d] = key.split('-').map(Number);
    const stamp = Date.UTC(y, m - 1, d);
    run = prev !== null && stamp - prev === 86400000 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = stamp;
  }
  return { current, best };
}

/** Plays a short beep (for timers). Silent if the browser blocks audio. */
export function beep(times = 3) {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    for (let i = 0; i < times; i += 1) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = 880;
      gain.gain.value = 0.15;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.35);
      osc.stop(ctx.currentTime + i * 0.35 + 0.2);
    }
    setTimeout(() => ctx.close?.(), times * 350 + 400);
  } catch {
    // no sound available: the on-screen message still shows
  }
}

let counter = 0;
/** Short unique id for list items. */
export const uid = () => `${Date.now().toString(36)}${(counter += 1).toString(36)}`;
