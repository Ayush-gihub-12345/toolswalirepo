"use client";

// The online radio: one player and a list of stations. The page's server part hands over the stations, so their names and
// links are in the page before any script runs. `stations` are { id, name, sub, url, native }, `own` is a station's own page.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "@/components/Link";
import Icon from "@/components/Icon";
import { loadScript } from "../utils.js";
import "./radio.css";

const isList = (url) => /\.m3u8(\?|$)/.test(url);
const SLEEP = [0, 15, 30, 60, 90];
const SAY = { idle: "Press Play to listen", wait: "Connecting…", on: "On air", stop: "Stopped" };
const TIRED = "This station is not answering. Try again in a while, or press another one.";
const CANT = "This browser cannot play this station. It works in Chrome on Android and in Safari on iPhone and Mac.";

export default function RadioPlayer({ stations, own = false }) {
  const [now, setNow] = useState(0), [state, setState] = useState("idle"), [error, setError] = useState("");
  const [volume, setVolume] = useState(0.9), [sleep, setSleep] = useState(0), [left, setLeft] = useState(0), [find, setFind] = useState("");
  const audio = useRef(null), hls = useRef(null), turn = useRef(0), wait = useRef(0);
  const st = stations[now], many = stations.length;

  const quiet = useCallback(() => {
    turn.current++; clearTimeout(wait.current);
    hls.current?.destroy(); hls.current = null;
    const a = audio.current; if (a) { a.pause(); a.removeAttribute("src"); a.load(); }
  }, []);
  useEffect(() => quiet, [quiet]);
  const stop = useCallback(() => { quiet(); setState("stop"); setSleep(0); }, [quiet]);

  const play = useCallback(async (i) => {
    quiet();
    const me = turn.current, s = stations[i], a = audio.current, fail = (text) => { if (me !== turn.current) return; quiet(); setState("stop"); setError(text); };
    setNow(i); setError(""); setState("wait");
    wait.current = setTimeout(() => fail(TIRED), 20000);
    try {
      const plain = !isList(s.url), can = a.canPlayType("application/vnd.apple.mpegurl");
      if (!plain && !s.native) {
        // Most browsers need a helper for live playlists; where it cannot run (iPhone), the browser opens them itself.
        await loadScript("/vendor/qubit/hls.light.min.js").catch((e) => { if (!can) throw e; });
        if (me !== turn.current) return;
        if (window.Hls?.isSupported()) {
          const h = hls.current = new window.Hls({ liveSyncDurationCount: 3, manifestLoadingMaxRetry: 2 });
          h.on(window.Hls.Events.ERROR, (_, d) => { if (d.fatal) fail(TIRED); });
          h.loadSource(s.url); h.attachMedia(a);
          await a.play(); return;
        }
      }
      if (!plain && !can) return fail(CANT);
      a.src = s.url;
      await a.play();
    } catch (e) {
      // Pressing another station interrupts the first one: that is not a fault.
      if (e?.name === "AbortError") return;
      fail(e?.name === "NotAllowedError" ? "Press Play once more to start the sound." : TIRED);
    }
  }, [quiet, stations]);

  useEffect(() => { if (audio.current) audio.current.volume = volume; }, [volume]);
  useEffect(() => {
    if (!sleep) { setLeft(0); return undefined; }
    const end = Date.now() + sleep * 60000, tick = () => { const s = Math.round((end - Date.now()) / 1000); if (s <= 0) stop(); else setLeft(s); };
    tick(); const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [sleep, stop]);
  const step = useCallback((d) => play((now + d + many) % many), [now, many, play]);
  // The name and buttons on the lock screen and on headphones.
  useEffect(() => {
    const m = navigator.mediaSession; if (!m || state === "idle") return;
    try {
      m.metadata = new window.MediaMetadata({ title: st.name, artist: st.sub, album: "Online radio" });
      m.setActionHandler("play", () => play(now)); m.setActionHandler("pause", stop); m.setActionHandler("stop", stop);
      m.setActionHandler("nexttrack", () => step(1)); m.setActionHandler("previoustrack", () => step(-1));
    } catch { /* older browsers lack some of these */ }
  }, [st, state, now, play, stop, step]);

  const live = state === "on" || state === "wait";
  const shown = useMemo(() => { const q = find.trim().toLowerCase().split(/\s+/).filter(Boolean); return stations.map((s, i) => [s, i]).filter(([s]) => q.every((w) => `${s.name} ${s.sub}`.toLowerCase().includes(w))); }, [stations, find]);
  return (
    <div className="grid gap-6">
      <div className="rd-deck">
        <div className="rd-dial" aria-hidden="true"><span className="rd-needle" style={{ left: `${many > 1 ? 4 + (now / (many - 1)) * 92 : 50}%` }} /></div>
        <div className="flex items-center gap-4">
          <button type="button" className="rd-play" onClick={() => (live ? stop() : play(now))} aria-label={live ? `Stop ${st.name}` : `Play ${st.name}`}><Icon name={live ? "pause" : "play"} size={26} filled /></button>
          <div className="min-w-0 flex-1">
            <p className="text-xl font-extrabold leading-tight sm:text-2xl">{st.name}</p>
            <p className="text-muted text-sm">{st.sub}</p>
            <p className="mt-1 flex items-center gap-2 text-sm font-semibold" role="status"><span className="rd-bars" data-on={state === "on"} aria-hidden="true"><i /><i /><i /></span>{SAY[state]}</p>
          </div>
        </div>
        {error && <p role="alert" className="text-sm font-medium">{error}</p>}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
          {many > 1 && <span className="flex gap-2"><button type="button" className="btn btn-soft btn-sm" onClick={() => step(-1)}><Icon name="skipPrev" size={15} /> Previous</button><button type="button" className="btn btn-soft btn-sm" onClick={() => step(1)}>Next <Icon name="skipNext" size={15} /></button></span>}
          <label className="flex items-center gap-2 font-semibold">Volume<input type="range" min="0" max="1" step="0.05" value={volume} onChange={(e) => setVolume(Number(e.target.value))} className="w-28 accent-[var(--tool)]" /></label>
          <label className="flex items-center gap-2 font-semibold">Stop after<select className="input !h-9 !w-auto !py-0" value={sleep} onChange={(e) => setSleep(Number(e.target.value))}>{SLEEP.map((m) => <option key={m} value={m}>{m ? `${m} minutes` : "Never"}</option>)}</select></label>
          {left > 0 && <span className="text-muted tabular-nums">{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")} left</span>}
        </div>
        <audio ref={audio} preload="none" onPlaying={() => { clearTimeout(wait.current); setState("on"); }} onWaiting={() => setState((s) => (s === "on" ? "wait" : s))} onError={() => { if (audio.current?.getAttribute("src")) { quiet(); setState("stop"); setError(TIRED); } }} />
      </div>
      <section aria-label="Stations">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-bold">{own ? "More stations like this" : `${many} stations`}</h2>
          {many > 14 && <input type="search" className="input !w-full sm:!w-64" placeholder="Find a station" aria-label="Find a station" value={find} onChange={(e) => setFind(e.target.value)} />}
        </div>
        <ul className="rd-list">
          {shown.filter(([, i]) => !own || i > 0).map(([s, i]) => (
            <li key={s.id} className="rd-row" data-on={i === now && live}>
              <button type="button" className="rd-go" onClick={() => (i === now && live ? stop() : play(i))} aria-label={i === now && live ? `Stop ${s.name}` : `Play ${s.name}`}><Icon name={i === now && live ? "pause" : "play"} size={17} filled /></button>
              <Link href={`/${s.id}`} prefetch={false} className="min-w-0"><span className="block truncate text-sm font-semibold">{s.name}</span><span className="text-muted block truncate text-xs">{s.sub}</span></Link>
            </li>
          ))}
        </ul>
        {!shown.length && <p className="text-muted text-sm">No station with that name here.</p>}
      </section>
    </div>
  );
}
