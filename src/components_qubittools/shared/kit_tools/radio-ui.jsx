"use client";

// The pieces the radio player is made of: the cover art, the bar that docks at the foot of the page, and the
// full-screen view. They are kept apart from the station pages so the player can also sit in the site layout and
// carry on playing while the visitor reads something else.
import { useEffect, useState, useSyncExternalStore } from "react";
import { getQuiet, getState, isKept, play, setKeep, setMuted, setTimer, setVolume, step, stop, subscribe, toggle, toggleKept } from "@/lib/qubit/radio-player.js";
import { Slider } from "../../kit.jsx";

/** Everything the player is doing, kept up to date as it changes. */
export const usePlayer = () => useSyncExternalStore(subscribe, getState, getQuiet);
export const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/* ---------- the look of a station ---------- */
const PAIRS = [["#2563eb", "#7c3aed"], ["#db2777", "#f59e0b"], ["#0f766e", "#22c55e"], ["#b45309", "#db2777"], ["#4338ca", "#06b6d4"], ["#be123c", "#7c3aed"], ["#0369a1", "#14b8a6"], ["#4d7c0f", "#eab308"]];
const hashOf = (text) => [...String(text || "?")].reduce((n, c) => n + c.charCodeAt(0), 0);
export const letterOf = (name) => (String(name || "?").replace(/[^\p{L}\p{N}]/gu, "").charAt(0) || "?").toUpperCase();
export const coverOf = (station) => { const [a, b] = PAIRS[hashOf(station?.name) % PAIRS.length]; return { background: `linear-gradient(145deg, ${a}, ${b})` }; };

/** The station's own picture when there is one, and a coloured cover when there is not. */
export function Cover({ station, className = "", style, big = false, withPicture = false }) {
  const [broken, setBroken] = useState(false);
  useEffect(() => { setBroken(false); }, [station?.favicon]);
  // Only the station being played is asked for its picture: that is the one server the sound already comes from.
  if (withPicture && station?.favicon && !broken) {
    return <img src={station.favicon} alt="" onError={() => setBroken(true)} className={`object-cover ${className}`} style={style} />;
  }
  return (
    <span aria-hidden="true" className={`grid place-items-center font-black text-white ${className}`} style={{ ...coverOf(station), ...style, fontSize: big ? "4.5rem" : undefined }}>
      {letterOf(station?.name)}
    </span>
  );
}

/** The three bars that show a station is playing. */
export const Equaliser = ({ tall = false }) => (
  <span aria-hidden="true" className={`flex items-end gap-[2px] ${tall ? "h-5" : "h-4"}`}>
    {[0, 0.3, 0.15].map((delay, i) => <span key={i} className="eq-bar block w-[3px] rounded-sm bg-current" style={{ height: "100%", animationDelay: `${delay}s` }} />)}
  </span>
);

export const ICONS = {
  prev: "M6 5h2v14H6zm12 0v14l-9-7z", next: "M16 5h2v14h-2zM6 5l9 7-9 7z", play: "M8 5v14l11-7z", pause: "M7 5h3.5v14H7zm6.5 0H17v14h-3.5z",
  stop: "M6 6h12v12H6z", grow: "M4 9V4h5v2H6v3zm11-5h5v5h-2V6h-3zM6 15v3h3v2H4v-5zm12 3v-3h2v5h-5v-2z", shrink: "M9 4h2v5H6V7h3zm4 0h2v3h3v2h-5zm0 11h5v2h-3v3h-2zM6 15h5v5H9v-3H6z",
  star: "M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.3l6.1-.7z", close: "M6 6l12 12M18 6L6 18",
};
export const Glyph = ({ d, size = 20, stroke = false }) => <svg viewBox="0 0 24 24" width={size} height={size} fill={stroke ? "none" : "currentColor"} stroke={stroke ? "currentColor" : "none"} strokeWidth={stroke ? 2 : 0} strokeLinecap="round" aria-hidden="true"><path d={d} /></svg>;

/* ---------- the player ---------- */
function Buttons({ player, size = "normal" }) {
  const on = player.status === "playing";
  const big = size === "big";
  return (
    <div className="flex items-center gap-1">
      <button type="button" className={`btn-icon ${big ? "!h-12 !w-12" : "!h-10 !w-10"} !min-h-0`} onClick={() => step(-1)} disabled={player.queue.length < 2} aria-label="The station before this one"><Glyph d={ICONS.prev} size={big ? 24 : 20} /></button>
      <button type="button" className={`btn btn-primary !rounded-full !p-0 ${big ? "!h-16 !w-16" : "!h-12 !w-12"} !min-h-0`} onClick={toggle} aria-label={on ? "Pause" : "Play"}><Glyph d={on ? ICONS.pause : ICONS.play} size={big ? 30 : 22} /></button>
      <button type="button" className={`btn-icon ${big ? "!h-12 !w-12" : "!h-10 !w-10"} !min-h-0`} onClick={() => step(1)} disabled={player.queue.length < 2} aria-label="The next station"><Glyph d={ICONS.next} size={big ? 24 : 20} /></button>
      <button type="button" className={`btn-icon ${big ? "!h-12 !w-12" : "!h-10 !w-10"} !min-h-0`} onClick={stop} aria-label="Stop"><Glyph d={ICONS.stop} size={big ? 18 : 16} /></button>
    </div>
  );
}
const Sound = ({ player }) => (
  <div className="flex min-w-[9rem] flex-1 items-center gap-2 sm:max-w-[14rem]">
    <button type="button" className="btn-icon !h-9 !min-h-0 !w-9" onClick={() => setMuted(!player.muted)} aria-label={player.muted ? "Sound on" : "Sound off"} aria-pressed={player.muted}>{player.muted ? "🔇" : "🔊"}</button>
    <span className="flex-1"><Slider value={player.volume} onChange={setVolume} min={0} max={100} format={(v) => `${v}%`} /></span>
  </div>
);
function SleepTimer({ timer, up = false }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button type="button" className="btn btn-soft btn-sm" onClick={() => setOpen((x) => !x)} aria-expanded={open}>{timer > 0 ? `Stops in ${clock(timer)}` : "Sleep timer"}</button>
      {open && (
        <div className={`player-in absolute right-0 z-10 flex gap-1 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-2 shadow-lg ${up ? "bottom-full mb-2" : "top-full mt-2"}`}>
          {[15, 30, 45, 60, 90].map((m) => <button key={m} type="button" className="btn btn-ghost btn-sm" onClick={() => { setTimer(m * 60); setOpen(false); }}>{m}m</button>)}
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setTimer(0); setOpen(false); }}>Off</button>
        </div>
      )}
    </div>
  );
}
const stateWords = (player) => (player.status === "playing" ? "Playing" : player.status === "loading" ? "Connecting…" : player.status === "failed" ? "Would not play" : "Paused");

/** The bar that sits at the foot of the screen while something is playing, on whatever page the visitor is on. */
export function Dock({ player, onOpen }) {
  const s = player.station;
  if (!s) return null;
  return (
    <div className="player-up" role="region" aria-label="Player">
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[var(--line)] bg-[var(--surface)]/95 p-3 shadow-lg backdrop-blur">
        <button type="button" onClick={onOpen} className="shrink-0 overflow-hidden rounded-xl" aria-label="Open the full-screen player">
          <Cover station={s} withPicture className="h-12 w-12 rounded-xl text-xl" />
        </button>
        <button type="button" onClick={onOpen} className="min-w-0 flex-1 text-left" aria-label="Open the full-screen player">
          <span className="block truncate text-sm font-bold" aria-live="polite">{s.name}</span>
          <span className="text-muted block truncate text-xs">{stateWords(player)}{[s.country, s.codec, s.bitrate ? `${s.bitrate} kbit/s` : ""].filter(Boolean).map((x) => ` · ${x}`).join("")}</span>
        </button>
        <Buttons player={player} />
        <Sound player={player} />
        <SleepTimer timer={player.timer} up />
        <button type="button" className="btn-icon !h-10 !min-h-0 !w-10" onClick={onOpen} aria-label="Full screen"><Glyph d={ICONS.grow} /></button>
      </div>
    </div>
  );
}

/** The whole screen given over to what is playing, with the rest of the stations underneath. */
export function FullPlayer({ player, stations, onClose }) {
  const s = player.station;
  useEffect(() => {
    const key = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", key);
    const had = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", key); document.body.style.overflow = had; };
  }, [onClose]);
  if (!s) return null;
  const queue = player.queue.length > 1 ? player.queue : stations || [];
  return (
    <div className="radio-full player-up" role="dialog" aria-modal="true" aria-label={`Playing ${s.name}`}>
      <div className="radio-full-glow" aria-hidden="true" style={coverOf(s)} />
      <div className="relative flex h-full flex-col gap-5 overflow-y-auto p-4 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <p className="text-muted text-xs font-semibold tracking-wide uppercase">{player.status === "playing" ? "Now playing" : stateWords(player)}</p>
          <button type="button" className="btn-icon !h-10 !min-h-0 !w-10" onClick={onClose} aria-label="Close the full-screen player"><Glyph d={ICONS.close} stroke /></button>
        </div>
        <div className="grid gap-5 sm:grid-cols-[minmax(0,18rem)_1fr] sm:items-center">
          <Cover station={s} withPicture big className="aspect-square w-full rounded-3xl shadow-2xl" />
          <div className="grid gap-4">
            <div>
              <h2 className="text-2xl leading-tight font-black sm:text-4xl">{s.name}</h2>
              <p className="text-muted mt-1 text-sm">{[s.country, s.codec, s.bitrate ? `${s.bitrate} kbit/s` : ""].filter(Boolean).join(" · ") || "Live radio"}</p>
              {s.tags && <p className="text-muted mt-1 truncate text-xs">{s.tags.split(",").slice(0, 6).join(" · ")}</p>}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Buttons player={player} size="big" />
              <button type="button" className={`radio-star ${isKept(s) ? "is-on" : ""}`} aria-label="Keep this station" aria-pressed={isKept(s)} onClick={() => toggleKept(s)}><Glyph d={ICONS.star} size={18} /></button>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Sound player={player} />
              <SleepTimer timer={player.timer} />
            </div>
            {s.homepage && <a className="qt-link text-sm" href={s.homepage} target="_blank" rel="noreferrer noopener">The station&apos;s own website</a>}
          </div>
        </div>
        {queue.length > 1 && (
          <div>
            <h3 className="mb-2 text-sm font-bold">Up next</h3>
            <ul className="grid gap-1">
              {queue.map((x, i) => (
                <li key={x.id || x.url}>
                  <button type="button" onClick={() => play(x, queue)} data-on={x.url === s.url || undefined} className="radio-row flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors hover:bg-[var(--surface-2)]">
                    <span className="text-muted w-6 shrink-0 text-center text-xs tabular-nums">{x.url === s.url ? <Equaliser /> : i + 1}</span>
                    <Cover station={x} className="h-9 w-9 shrink-0 rounded-lg text-sm" />
                    <span className="min-w-0 flex-1">
                      <span className="radio-name block truncate text-sm font-semibold">{x.name}</span>
                      <span className="text-muted block truncate text-xs">{[x.country, x.bitrate ? `${x.bitrate} kbit/s` : ""].filter(Boolean).join(" · ")}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

