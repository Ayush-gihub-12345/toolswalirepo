// The radio player itself: one audio element for the whole site, kept outside React so the sound carries on while the
// visitor moves from page to page. React reads it through useSyncExternalStore.
// It also tells the operating system what is playing, so the lock screen and headphone buttons work.

const QUIET = { station: null, status: "idle", volume: 80, muted: false, queue: [], at: -1, error: "", keep: true, kept: [], timer: 0 };
const STORE = "qt-radio-favourites";
let state = QUIET;
let audio = null;
const listeners = new Set();

const set = (changes) => { state = { ...state, ...changes }; listeners.forEach((fn) => fn()); };

/** The one audio element, made the first time something is played. */
function element() {
  if (audio || typeof window === "undefined") return audio;
  audio = new Audio();
  audio.preload = "none";
  audio.crossOrigin = null;
  audio.addEventListener("playing", () => { set({ status: "playing", error: "" }); say("playing"); });
  audio.addEventListener("waiting", () => set({ status: "loading" }));
  audio.addEventListener("pause", () => { if (state.status !== "idle") set({ status: "paused" }); say("paused"); });
  audio.addEventListener("error", () => set({ status: "failed", error: "That station did not play. It may be off the air, or it may refuse to play on a secure page." }));
  return audio;
}

/** Tells the operating system what is playing, so its own buttons work. */
function say(playback) {
  if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
  const s = state.station;
  navigator.mediaSession.playbackState = playback;
  if (!s) { navigator.mediaSession.metadata = null; return; }
  try {
    navigator.mediaSession.metadata = new window.MediaMetadata({
      title: s.name,
      artist: [s.country, s.codec].filter(Boolean).join(" · ") || "Live radio",
      album: "QubitTools radio",
      artwork: s.favicon ? [{ src: s.favicon, sizes: "512x512" }] : [],
    });
    navigator.mediaSession.setActionHandler("play", () => resume());
    navigator.mediaSession.setActionHandler("pause", () => pause());
    navigator.mediaSession.setActionHandler("stop", () => stop());
    navigator.mediaSession.setActionHandler("previoustrack", state.queue.length > 1 ? () => step(-1) : null);
    navigator.mediaSession.setActionHandler("nexttrack", state.queue.length > 1 ? () => step(1) : null);
  } catch { /* an older browser may not have all of this */ }
}

function start(station, queue, at) {
  const el = element();
  if (!el || !station) return;
  set({ station, queue, at, status: "loading", error: "" });
  el.pause();
  el.src = station.url;
  el.volume = state.volume / 100;
  el.muted = state.muted;
  el.play().then(() => say("playing")).catch(() => set({ status: "failed", error: "Your browser would not start this stream. Some stations are served without encryption, which a secure page cannot load." }));
}

/** Plays a station. Giving the list it came from makes the next and previous buttons work. */
export function play(station, queue = [station]) {
  if (state.station?.url === station.url) { toggle(); return; }
  const at = Math.max(0, queue.findIndex((x) => x.url === station.url));
  start(station, queue, at);
}
export function toggle() { if (state.status === "playing") pause(); else resume(); }
export function pause() { element()?.pause(); set({ status: "paused" }); }
export function resume() {
  const el = element();
  if (!el || !state.station) return;
  if (!el.src) { start(state.station, state.queue, state.at); return; }
  set({ status: "loading" });
  el.play().catch(() => set({ status: "failed" }));
}
export function step(by) {
  if (state.queue.length < 2 || state.at < 0) return;
  const next = (state.at + by + state.queue.length) % state.queue.length;
  start(state.queue[next], state.queue, next);
}
export function stop() {
  const el = element();
  if (el) { el.pause(); el.removeAttribute("src"); el.load(); }
  set({ station: null, status: "idle", queue: [], at: -1, error: "" });
  say("none");
}
export function setVolume(volume) { if (audio) audio.volume = volume / 100; set({ volume }); }
export function setMuted(muted) { if (audio) audio.muted = muted; set({ muted }); }
/** Whether the sound carries on after the visitor leaves the page. */
export function setKeep(keep) { set({ keep }); }
/* ---------- the stations the visitor keeps, keep on this device ---------- */
let loaded = false;
/** Reads the kept stations once, the first time a page asks for them. */
export function loadKept() {
  if (loaded || typeof localStorage === "undefined") return;
  loaded = true;
  try { set({ kept: JSON.parse(localStorage.getItem(STORE) || "[]") }); } catch { /* nothing kept yet */ }
}
export function toggleKept(station) {
  const kept = state.kept.some((k) => k.url === station.url) ? state.kept.filter((k) => k.url !== station.url) : [...state.kept, station];
  set({ kept });
  try { localStorage.setItem(STORE, JSON.stringify(kept.slice(0, 200))); } catch { /* the browser may refuse */ }
}
export const isKept = (station) => state.kept.some((k) => k.url === station?.url);

/* ---------- the sleep timer, which counts down wherever the visitor goes ---------- */
let ticking = null;
export function setTimer(seconds) {
  if (ticking) { clearInterval(ticking); ticking = null; }
  set({ timer: seconds });
  if (seconds <= 0) return;
  ticking = setInterval(() => {
    const left = state.timer - 1;
    if (left <= 0) { clearInterval(ticking); ticking = null; set({ timer: 0 }); stop(); return; }
    set({ timer: left });
  }, 1000);
}

export const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
export const getState = () => state;
export const getQuiet = () => QUIET;
