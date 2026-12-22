"use client";
// Tools that play YouTube videos on the page, with YouTube's own player.
import { useEffect, useId, useRef, useState } from "react";
import { videoId } from "@/lib/qubit/youtube-text.js";
import { ErrorNote } from "../../kit.jsx";
import { loadScript } from "../../utils.js";
import { fieldClass, labelClass } from "../ui/field-styles.js";

let api; const player = () => (api ||= new Promise((ok, no) => { if (window.YT?.Player) return ok(window.YT); const was = window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady = () => { was?.(); ok(window.YT); }; loadScript("https://www.youtube.com/iframe_api").catch(() => { api = null; no(new Error("The YouTube player did not load. Check your connection.")); }); }));
/** Players for some videos. `on(event)` hears their changes. */
function usePlayers(ids, on) {
  const box = useRef(null), list = useRef([]), [err, setErr] = useState(""), key = ids.join(",");
  useEffect(() => {
    let live = true; if (!ids.length) return undefined;
    player().then((YT) => { if (!live || !box.current) return; list.current = [...box.current.querySelectorAll("[data-video]")].map((el) => { const hole = document.createElement("div"); el.replaceChildren(hole); return new YT.Player(hole, { videoId: el.dataset.video, host: "https://www.youtube-nocookie.com", width: "100%", height: "100%", playerVars: { rel: 0, playsinline: 1 }, events: { onReady: () => on?.("ready"), onStateChange: () => on?.("state"), onError: () => setErr("One of these videos cannot be played on other sites.") } }); }); }).catch((e) => live && setErr(e.message));
    return () => { live = false; list.current.forEach((p) => { try { p.destroy(); } catch { /* gone */ } }); list.current = []; };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  const each = (f) => list.current.forEach((p) => { try { f(p); } catch { /* not ready */ } });
  return { box, list, each, err };
}
export function MultiView() {
  const id = useId(), [text, setText] = useState(""), [ids, setIds] = useState([]), [err, setErr] = useState(""), { box, list, each, err: bad } = usePlayers(ids);
  const open = (t) => { const v = [...new Set(t.split(/\s+/).map(videoId).filter(Boolean))].slice(0, 9); setErr(v.length ? "" : "Paste at least one YouTube link."); setIds(v); };
  const sync = () => { const at = list.current[0]?.getCurrentTime?.() || 0; each((p) => p.seekTo(at, true)); };
  return (
    <div className="grid gap-5">
      <form className="card grid gap-3 p-5" onSubmit={(e) => { e.preventDefault(); open(text); }}><label className={labelClass} htmlFor={id}>Video links, one on each line (up to 9)</label><textarea id={id} rows={4} value={text} onChange={(e) => setText(e.target.value)} className={`${fieldClass} w-full`} placeholder="https://www.youtube.com/watch?v=…" /><div className="flex flex-wrap gap-2"><button className="btn btn-primary">Show the videos</button><button type="button" className="btn btn-ghost" onClick={() => { const t = "https://youtu.be/jNQXAC9IVRw\nhttps://youtu.be/dQw4w9WgXcQ"; setText(t); open(t); }}>Load example</button></div></form>
      <ErrorNote>{err || bad}</ErrorNote>
      {ids.length > 0 && <><div className="flex flex-wrap gap-2">{[["Play all", () => each((p) => p.playVideo())], ["Pause all", () => each((p) => p.pauseVideo())], ["Mute all", () => each((p) => p.mute())], ["Match times to the first", sync], ["Start again", () => each((p) => p.seekTo(0, true))]].map(([t, f]) => <button key={t} type="button" className="btn btn-soft" onClick={f}>{t}</button>)}</div>
        <div ref={box} className={`grid gap-3 ${ids.length > 1 ? "sm:grid-cols-2" : ""} ${ids.length > 4 ? "lg:grid-cols-3" : ""}`}>{ids.map((v) => <div key={v} data-video={v} className="aspect-video min-w-0 overflow-hidden rounded-xl bg-black" />)}</div></>}
    </div>
  );
}
export function FrameByFrame() {
  const id = useId(), [text, setText] = useState(""), [ids, setIds] = useState([]), [fps, setFps] = useState(30), [at, setAt] = useState(0), [err, setErr] = useState(""), { box, list, each, err: bad } = usePlayers(ids);
  useEffect(() => { if (!ids.length) return undefined; const t = setInterval(() => setAt(list.current[0]?.getCurrentTime?.() || 0), 200); return () => clearInterval(t); }, [ids, list]);
  const open = (t) => { const v = videoId(t); setErr(v ? "" : "Paste the link of a YouTube video."); setIds(v ? [v] : []); };
  const step = (n) => each((p) => { p.pauseVideo(); const t = Math.max(0, p.getCurrentTime() + n / fps); p.seekTo(t, true); setAt(t); });
  return (
    <div className="grid gap-5">
      <form className="card grid gap-3 p-5" onSubmit={(e) => { e.preventDefault(); open(text); }}><label className={labelClass} htmlFor={id}>Video link</label><input id={id} value={text} onChange={(e) => setText(e.target.value)} className={`${fieldClass} w-full`} placeholder="https://www.youtube.com/watch?v=…" /><div className="flex flex-wrap gap-2"><button className="btn btn-primary">Open the video</button><button type="button" className="btn btn-ghost" onClick={() => { const t = "https://www.youtube.com/watch?v=jNQXAC9IVRw"; setText(t); open(t); }}>Load example</button></div></form>
      <ErrorNote>{err || bad}</ErrorNote>
      {ids.length > 0 && <><div ref={box}>{ids.map((v) => <div key={v} data-video={v} className="mx-auto aspect-video max-w-4xl overflow-hidden rounded-xl bg-black" />)}</div>
        <div className="flex flex-wrap items-center justify-center gap-2">{[[-10, "Back 10"], [-1, "Back 1 frame"], [1, "Next frame"], [10, "On 10"]].map(([n, t]) => <button key={n} type="button" className={`btn ${n === 1 ? "btn-primary" : "btn-soft"}`} onClick={() => step(n)}>{t}</button>)}
          <label className="flex items-center gap-2 text-sm font-semibold">Frames a second <select className={fieldClass} value={fps} onChange={(e) => setFps(Number(e.target.value))}>{[24, 25, 30, 50, 60].map((x) => <option key={x}>{x}</option>)}</select></label>
          <label className="flex items-center gap-2 text-sm font-semibold">Speed <select className={fieldClass} defaultValue="1" onChange={(e) => each((p) => p.setPlaybackRate(Number(e.target.value)))}>{[0.25, 0.5, 1].map((x) => <option key={x} value={x}>{x}×</option>)}</select></label></div>
        <p className="text-center font-semibold tabular-nums" role="status">{at.toFixed(2)} s, about frame {Math.round(at * fps).toLocaleString("en-US")}</p></>}
    </div>
  );
}
