// Festival theme choice, as a pure function (no browser APIs). The visitor picks one tile:
// Nothing saved means "off": a festival never starts by itself. "auto" follows the calendar, "off" hides every festival, and a festival id shows that look now, on any day.
import { FESTIVALS, activeFestival, istYmd, nextFestival, offKey } from "@/lib/festival";

export const FESTIVAL_OPTIONS = [
  { id: "auto", name: "Auto", hint: "Follows the calendar", icon: "calendar" },
  { id: "off", name: "Off", hint: "No festival look", icon: "x" },
  { id: "christmas", name: "Christmas", hint: "Red and green", icon: "treePine" },
  { id: "diwali", name: "Diwali", hint: "Gold and diyas", icon: "flame" },
  { id: "eid", name: "Eid", hint: "Green and gold", icon: "moon" },
  { id: "ramzan", name: "Ramzan", hint: "Indigo and stars", icon: "star" },
  { id: "newyear", name: "New Year", hint: "Gold confetti", icon: "gift" },
  { id: "horror", name: "Horror", hint: "Dark red", icon: "ghost" },
];

// What is saved: { mode, dismissed? }. mode is one of the option ids ("off" when nothing is saved). `dismissed` is the key of
// the one festival look the visitor switched off with its toggle in Preferences. Older { off: true } saves mean "off".
export function festivalState(raw, now = new Date()) {
  let mode = "off";
  let saved = "";
  try {
    const v = JSON.parse(raw || "{}") || {};
    if (typeof v.mode === "string") mode = v.mode;
    else if (v.off === true) mode = "off";
    if (typeof v.dismissed === "string") saved = v.dismissed;
  } catch { mode = "off"; }

  const day = istYmd(now);
  const next = nextFestival(day);
  if (mode === "off") {
    // `today` is still told, so Preferences can offer the look on its days.
    const w = activeFestival(day);
    return { mode, showing: false, festival: null, today: w ? { id: w.id, name: w.name } : null, dismissed: false, key: null, next };
  }

  // `today` is the festival the toggle in Preferences controls: the calendar's festival in auto mode, or the picked one.
  let today = null;
  let key = null;
  if (mode === "auto") {
    const w = activeFestival(day);
    if (w) { today = { id: w.id, name: w.name }; key = offKey(w); }
  } else {
    const f = FESTIVALS.find((x) => x.id === mode);
    if (f) { today = { id: f.id, name: f.name }; key = `${f.id}:picked`; }
  }
  const dismissed = !!key && saved === key;
  const showing = !!today && !dismissed;
  return { mode, showing, festival: showing ? today : null, today, dismissed, key, next };
}

const fmt = (ymd) => new Date(`${ymd}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });

// One line on what is showing, or when the next look starts (hidden Festival lab page).
export function festivalHint(state) {
  if (state.mode === "off") return "Off. Pick a look, or Auto to follow the calendar.";
  if (state.mode !== "auto") {
    if (!state.today) return "";
    return state.dismissed ? `${state.today.name} look is switched off. Turn it on in Preferences, or tap Auto.` : `${state.today.name} look is showing now. Tap Auto to follow the calendar.`;
  }
  if (state.today) {
    return state.dismissed
      ? `${state.today.name} look is switched off for this season.`
      : `${state.today.name} look is showing now. It turns off by itself 2 days after the day.`;
  }
  if (!state.next) return "Auto. A festival look shows on its days.";
  return `Auto. ${state.next.name} look starts ${fmt(state.next.start)}, 2 days before the day.`;
}

// Short label.
export function festivalLabel(state) {
  if (state.mode === "auto") return "Auto";
  if (state.mode === "off") return "Off";
  return state.today?.name || "Off";
}
