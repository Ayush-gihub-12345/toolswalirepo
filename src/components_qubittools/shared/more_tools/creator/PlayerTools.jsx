"use client";
// Tools that play YouTube videos on the page, with YouTube's own player.
import { useEffect, useId, useRef, useState } from "react";
import { videoId } from "@/lib/qubit/youtube-text.js";
import { shuffled } from "@/lib/qubit/youtube-sums.js";
import { ErrorNote } from "../../../kit.jsx";
import Result, { Waiting } from "../../../Result.jsx";
import { loadScript } from "../../../utils.js";
import { fieldClass, labelClass } from "../ui/field-styles.js";
import { isoSeconds, length, needPlaylist, playlistVideos } from "./yt-api.js";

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
      <form className="card qt-ask grid gap-3" onSubmit={(e) => { e.preventDefault(); open(text); }}><label className={labelClass} htmlFor={id}>Video links, one on each line (up to 9)</label><textarea id={id} rows={4} value={text} onChange={(e) => setText(e.target.value)} className={`${fieldClass} w-full`} placeholder="https://www.youtube.com/watch?v=…" /><div className="flex flex-wrap gap-2"><button className="btn btn-primary">Show the videos</button><button type="button" className="btn btn-ghost" onClick={() => { const t = "https://youtu.be/jNQXAC9IVRw\nhttps://youtu.be/dQw4w9WgXcQ"; setText(t); open(t); }}>Load example</button></div></form>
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
      <form className="card qt-ask grid gap-3" onSubmit={(e) => { e.preventDefault(); open(text); }}><label className={labelClass} htmlFor={id}>Video link</label><input id={id} value={text} onChange={(e) => setText(e.target.value)} className={`${fieldClass} w-full`} placeholder="https://www.youtube.com/watch?v=…" /><div className="flex flex-wrap gap-2"><button className="btn btn-primary">Open the video</button><button type="button" className="btn btn-ghost" onClick={() => { const t = "https://www.youtube.com/watch?v=jNQXAC9IVRw"; setText(t); open(t); }}>Load example</button></div></form>
      <ErrorNote>{err || bad}</ErrorNote>
      {ids.length > 0 && <><div ref={box}>{ids.map((v) => <div key={v} data-video={v} className="mx-auto aspect-video max-w-4xl overflow-hidden rounded-xl bg-black" />)}</div>
        <div className="flex flex-wrap items-center justify-center gap-2">{[[-10, "Back 10"], [-1, "Back 1 frame"], [1, "Next frame"], [10, "On 10"]].map(([n, t]) => <button key={n} type="button" className={`btn ${n === 1 ? "btn-primary" : "btn-soft"}`} onClick={() => step(n)}>{t}</button>)}
          <label className="flex items-center gap-2 text-sm font-semibold">Frames a second <select className={fieldClass} value={fps} onChange={(e) => setFps(Number(e.target.value))}>{[24, 25, 30, 50, 60].map((x) => <option key={x}>{x}</option>)}</select></label>
          <label className="flex items-center gap-2 text-sm font-semibold">Speed <select className={fieldClass} defaultValue="1" onChange={(e) => each((p) => p.setPlaybackRate(Number(e.target.value)))}>{[0.25, 0.5, 1].map((x) => <option key={x} value={x}>{x}×</option>)}</select></label></div>
        <p className="text-center font-semibold tabular-nums" role="status">{at.toFixed(2)} s, about frame {Math.round(at * fps).toLocaleString("en-US")}</p></>}
    </div>
  );
}

const seconds = (t) => { const p = String(t).trim().split(":").map(Number); return t.trim() && p.length < 4 && p.every((x) => Number.isFinite(x) && x >= 0) ? p.reduce((s, x) => s * 60 + x, 0) : null; };
export function LoopPlayer() {
  const id = useId(), [text, setText] = useState(""), [ids, setIds] = useState([]), [from, setFrom] = useState("0:00"), [to, setTo] = useState(""), [times, setTimes] = useState(0), [err, setErr] = useState(""), { box, list, each, err: bad } = usePlayers(ids);
  const a = seconds(from) ?? 0, b = seconds(to), part = useRef([0, null]); part.current = [a, b != null && b > a ? b : null];
  useEffect(() => {
    if (!ids.length) return undefined; let rest = 0;
    const t = setInterval(() => { const p = list.current[0]; if (!p?.getCurrentTime || Date.now() < rest) return; const [start, end] = part.current, ended = p.getPlayerState() === 0; if (ended || (end != null && p.getCurrentTime() >= end)) { rest = Date.now() + 900; p.seekTo(start, true); p.playVideo(); setTimes((n) => n + 1); } }, 150);
    return () => clearInterval(t);
  }, [ids, list]);
  const open = (t) => { const v = videoId(t); setErr(v ? "" : "Paste the link of a YouTube video."); setTimes(0); setIds(v ? [v] : []); };
  const here = (set) => () => { const s = list.current[0]?.getCurrentTime?.() || 0; set(length(s)); };
  const input = (k, l, v, set, ph) => <div><label className={labelClass} htmlFor={id + k}>{l}</label><span className="flex gap-2"><input id={id + k} value={v} onChange={(e) => set(e.target.value)} placeholder={ph} className={`${fieldClass} w-full min-w-0`} /><button type="button" className="btn btn-soft shrink-0" onClick={here(set)}>Now</button></span></div>;
  return (
    <div className="qt-flow">
      <form className="card qt-ask grid gap-3" onSubmit={(e) => { e.preventDefault(); open(text); }}><label className={labelClass} htmlFor={id}>Video link</label><input id={id} value={text} onChange={(e) => setText(e.target.value)} className={`${fieldClass} w-full`} placeholder="https://www.youtube.com/watch?v=…" /><div className="flex flex-wrap gap-2"><button className="btn btn-primary">Open the video</button><button type="button" className="btn btn-ghost" onClick={() => { const t = "https://www.youtube.com/watch?v=jNQXAC9IVRw"; setText(t); setFrom("0:03"); setTo("0:09"); open(t); }}>Load example</button></div></form>
      <ErrorNote>{err || bad}</ErrorNote>
      {ids.length > 0 ? <Result title="On repeat"><div className="grid gap-5"><div ref={box}>{ids.map((v) => <div key={v} data-video={v} className="mx-auto aspect-video max-w-4xl overflow-hidden rounded-xl bg-black" />)}</div>
        <div className="qt-fields">{input("a", "Start at", from, setFrom, "0:00")}{input("b", "Go back at", to, setTo, "End of the video")}
          <div><label className={labelClass} htmlFor={`${id}s`}>Speed</label><select id={`${id}s`} className={`${fieldClass} w-full`} defaultValue="1" onChange={(e) => each((p) => p.setPlaybackRate(Number(e.target.value)))}>{[0.25, 0.5, 0.75, 1, 1.25, 1.5, 2].map((x) => <option key={x} value={x}>{x}×</option>)}</select></div></div>
        {b != null && b <= a && <ErrorNote>The end must come after the start.</ErrorNote>}
        <div className="flex flex-wrap items-center gap-3"><button type="button" className="btn btn-primary" onClick={() => each((p) => { p.seekTo(a, true); p.playVideo(); })}>Play from the start point</button><p className="font-semibold tabular-nums" role="status">Played again {times} {times === 1 ? "time" : "times"}</p></div></div></Result> : <Waiting>The video will play here, over and over.</Waiting>}
    </div>
  );
}
export function PlaylistShuffler() {
  const id = useId(), [text, setText] = useState(""), [songs, setSongs] = useState([]), [at, setAt] = useState(0), [busy, setBusy] = useState(""), [err, setErr] = useState(""), move = useRef(null), first = songs.length ? [songs[0].id] : [];
  const { box, list, err: bad } = usePlayers(first, () => { if (list.current[0]?.getPlayerState?.() === 0) move.current(1); }), key = first[0];
  const go = (i) => { if (!songs[i]) return; setAt(i); list.current[0]?.loadVideoById?.(songs[i].id); }; move.current = (n) => go((at + n + songs.length) % songs.length);
  const open = async (t) => { setErr(""); setBusy("Reading the playlist…"); try { const { videos } = await playlistVideos("youtube-playlist-shuffler", needPlaylist(t), 500, (n) => setBusy(`Read ${n} videos so far…`)); if (!videos.length) throw new Error("This playlist is empty or private."); setAt(0); setSongs(shuffled(videos)); } catch (e) { setSongs([]); setErr(e.message); } setBusy(""); };
  return (
    <div className="qt-flow">
      <form className="card qt-ask grid gap-3" onSubmit={(e) => { e.preventDefault(); open(text); }}><label className={labelClass} htmlFor={id}>Playlist link</label><input id={id} value={text} onChange={(e) => setText(e.target.value)} className={`${fieldClass} w-full`} placeholder="https://www.youtube.com/playlist?list=…" /><div className="flex flex-wrap gap-2"><button className="btn btn-primary" disabled={Boolean(busy)}>Shuffle it</button><button type="button" className="btn btn-ghost" disabled={Boolean(busy)} onClick={() => { const t = "https://www.youtube.com/playlist?list=PLFgquLnL59alCl_2TQvOiD5Vgm1hCaGSI"; setText(t); open(t); }}>Load example</button></div></form>
      <ErrorNote>{err || (bad && "This video cannot be played on other sites. Press Next.")}</ErrorNote>
      {busy ? <Waiting>{busy}</Waiting> : songs.length ? <Result title={`${songs.length} videos in a new order`}><div className="grid gap-5"><div ref={box}><div key={key} data-video={key} className="mx-auto aspect-video max-w-4xl overflow-hidden rounded-xl bg-black" /></div>
        <div className="flex flex-wrap gap-2"><button type="button" className="btn btn-primary" onClick={() => move.current(1)}>Next</button><button type="button" className="btn btn-soft" onClick={() => move.current(-1)}>Previous</button><button type="button" className="btn btn-soft" onClick={() => { setAt(0); setSongs(shuffled(songs)); }}>Shuffle again</button></div>
        <ol className="qt-lines max-h-[28rem] overflow-y-auto">{songs.map((v, i) => <li key={v.id}><button type="button" aria-current={i === at || undefined} className={`flex w-full justify-between gap-4 py-1 text-start ${i === at ? "font-bold text-[var(--tool)]" : ""}`} onClick={() => go(i)}><span className="min-w-0 break-words">{i + 1}. {v.snippet.title}</span><span className="text-muted shrink-0 tabular-nums">{length(isoSeconds(v.contentDetails.duration))}</span></button></li>)}</ol></div></Result> : <Waiting>The shuffled playlist will play here.</Waiting>}
    </div>
  );
}
