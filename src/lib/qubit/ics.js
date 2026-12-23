// Calendar files (.ics) that Google Calendar, Outlook and phones can open. Days only, or a time in the visitor's own clock.
const esc = (s) => String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
const fold = (l) => { const out = []; let s = l; while (new TextEncoder().encode(s).length > 73) { let n = Math.min(s.length, 73); while (new TextEncoder().encode(s.slice(0, n)).length > 73) n--; out.push(s.slice(0, n)); s = ` ${s.slice(n)}`; } return [...out, s].join("\r\n"); };
const p2 = (n) => String(n).padStart(2, "0"), stamp = (d) => `${d.getUTCFullYear()}${p2(d.getUTCMonth() + 1)}${p2(d.getUTCDate())}`;
/** events: [{ day: "2027-01-31", time?: "09:00", mins?, title, note?, rule?, alarm?: days before }] */
export function toIcs(events, name = "QubitTools", now = new Date()) {
  const made = `${stamp(now)}T${p2(now.getUTCHours())}${p2(now.getUTCMinutes())}00Z`, lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//QubitTools//Calendar//EN", "CALSCALE:GREGORIAN", `X-WR-CALNAME:${esc(name)}`];
  events.forEach((e, i) => {
    const d = e.day.replaceAll("-", ""), next = stamp(new Date(Date.parse(`${e.day}T00:00:00Z`) + 864e5)); lines.push("BEGIN:VEVENT", `UID:${d}-${i}-${[...e.title].reduce((s, c) => (s * 31 + c.codePointAt(0)) >>> 0, 7).toString(36)}@qubittools`, `DTSTAMP:${made}`);
    if (e.time) lines.push(`DTSTART:${d}T${e.time.replace(":", "")}00`, `DURATION:PT${e.mins || 30}M`); else lines.push(`DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${next}`);
    if (e.rule) lines.push(`RRULE:${e.rule}`); lines.push(`SUMMARY:${esc(e.title)}`); if (e.note) lines.push(`DESCRIPTION:${esc(e.note)}`);
    if (e.alarm != null) lines.push("BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${esc(e.title)}`, `TRIGGER:${e.alarm ? `-P${e.alarm}D` : "PT0S"}`, "END:VALARM");
    lines.push("END:VEVENT");
  });
  return `${[...lines, "END:VCALENDAR"].map(fold).join("\r\n")}\r\n`;
}
const DAYS = ["MO", "TU", "WE", "TH", "FR", "SA", "SU"], NAMES = { MO: "Monday", TU: "Tuesday", WE: "Wednesday", TH: "Thursday", FR: "Friday", SA: "Saturday", SU: "Sunday" };
/** The first dates of a repeat rule: { freq, every, days: ["MO"], monthDay | nth: [1, "MO"], count, until }. Days as "YYYY-MM-DD". */
export function repeatDates(start, r, max = 12) {
  const s = new Date(`${start}T00:00:00Z`), out = [], step = Math.max(1, r.every || 1), end = r.until ? Date.parse(`${r.until}T00:00:00Z`) : Infinity, limit = Math.min(max, r.count || Infinity), iso = (d) => d.toISOString().slice(0, 10), add = (d) => { if (d >= s && d.getTime() <= end && out.length < limit) out.push(iso(d)); };
  for (let i = 0; i < 4000 && out.length < limit; i++) {
    if (r.freq === "DAILY") add(new Date(s.getTime() + i * step * 864e5));
    else if (r.freq === "WEEKLY") { const mon = s.getTime() - ((s.getUTCDay() + 6) % 7) * 864e5; for (const d of (r.days?.length ? DAYS.filter((x) => r.days.includes(x)) : [DAYS[(s.getUTCDay() + 6) % 7]])) add(new Date(mon + (i * step * 7 + DAYS.indexOf(d)) * 864e5)); }
    else if (r.freq === "MONTHLY") { const y = s.getUTCFullYear(), m = s.getUTCMonth() + i * step, last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); if (r.nth) { const [n, d] = r.nth, all = []; for (let k = 1; k <= last; k++) if ((new Date(Date.UTC(y, m, k)).getUTCDay() + 6) % 7 === DAYS.indexOf(d)) all.push(k); const k = n < 0 ? all.at(n) : all[n - 1]; if (k) add(new Date(Date.UTC(y, m, k))); } else { const k = r.monthDay === -1 ? last : r.monthDay || s.getUTCDate(); if (k <= last) add(new Date(Date.UTC(y, m, k))); } }
    else { const d = new Date(Date.UTC(s.getUTCFullYear() + i * step, s.getUTCMonth(), s.getUTCDate())); if (d.getUTCDate() === s.getUTCDate()) add(d); }
    if (s.getTime() + i * step * 864e5 > end) break;
  }
  return out;
}
export function repeatRule(r) { const p = [`FREQ=${r.freq}`]; if (r.every > 1) p.push(`INTERVAL=${r.every}`); if (r.freq === "WEEKLY" && r.days?.length) p.push(`BYDAY=${DAYS.filter((d) => r.days.includes(d)).join(",")}`); if (r.freq === "MONTHLY") p.push(r.nth ? `BYDAY=${r.nth.join("")}` : r.monthDay ? `BYMONTHDAY=${r.monthDay}` : ""); if (r.count) p.push(`COUNT=${r.count}`); else if (r.until) p.push(`UNTIL=${r.until.replaceAll("-", "")}`); return p.filter(Boolean).join(";"); }
export function repeatText(r) { const n = r.every > 1 ? `Every ${r.every} ` : "Every ", unit = { DAILY: "day", WEEKLY: "week", MONTHLY: "month", YEARLY: "year" }[r.freq]; return `${n}${unit}${r.every > 1 ? "s" : ""}${r.freq === "WEEKLY" && r.days?.length ? ` on ${DAYS.filter((d) => r.days.includes(d)).map((d) => NAMES[d]).join(", ")}` : ""}${r.freq === "MONTHLY" ? (r.nth ? ` on the ${{ 1: "first", 2: "second", 3: "third", 4: "fourth", "-1": "last" }[r.nth[0]]} ${NAMES[r.nth[1]]}` : r.monthDay === -1 ? " on the last day" : r.monthDay ? ` on day ${r.monthDay}` : "") : ""}${r.count ? `, ${r.count} times` : r.until ? `, until ${r.until}` : ""}`; }
