"use client";

// Text sharing, chat, calls and screen viewing between two devices on the same network. They pair with a 6-digit code like
// Send files does, but with no relay and no STUN server, so what they say and show only travels over the local network.
import { useEffect, useRef, useState } from "react";
import { makePin, packSecure, roomId, unpackSecure, validPin } from "@/lib/qubit/p2p.js";
import { CopyButton, ErrorNote, Panel, Segmented, Toggle, textareaCls } from "../../kit.jsx";
import { QrScanner } from "../../scanner.jsx";
import { PinCard, api, gathered, roomProblem } from "./share-tools.jsx";

const MAX_TEXT = 10000;
const clock = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

/**
 * One connection between two devices. `media(role)` gives the stream this side shows the other (or nothing),
 * `onData` receives text of up to `max` letters and `onBinary` file bytes. Phases: idle, code, approve, connecting, open, ended.
 */
export function usePair({ media, onData, onBinary, max = MAX_TEXT }) {
  const [state, setState] = useState({ phase: "idle", pin: "", until: 0, joined: false, busy: false, error: "", local: null, remote: null });
  const ref = useRef({});
  const set = (patch) => setState((s) => ({ ...s, ...patch }));
  const data = useRef(onData);
  data.current = onData;
  const binary = useRef(onBinary);
  binary.current = onBinary;

  const stop = () => {
    const c = ref.current;
    clearTimeout(c.timer);
    if (c.room && c.token) api("close", { room: c.room, token: c.token });
    try { c.channel?.close(); c.pc?.close(); } catch { /* already closed */ }
    c.stream?.getTracks().forEach((t) => t.stop());
    ref.current = {};
  };
  useEffect(() => stop, []);
  const reset = () => { stop(); setState({ phase: "idle", pin: "", until: 0, joined: false, busy: false, error: "", local: null, remote: null }); };
  const end = (error = "") => { stop(); set({ phase: "ended", busy: false, error, local: null, remote: null }); };

  /** A fresh connection; `c` stays current until stop() replaces it. */
  const begin = () => {
    stop();
    const c = (ref.current = {});
    const pc = (c.pc = new RTCPeerConnection({ iceServers: [] }));
    pc.ontrack = (e) => set({ remote: e.streams[0] });
    pc.onconnectionstatechange = () => { if (ref.current === c && pc.connectionState === "failed") end("Could not connect. Check that both devices are on the same Wi-Fi. Guest and office networks often block devices from seeing each other."); };
    return c;
  };
  const listen = (c, channel) => {
    c.channel = channel;
    channel.onopen = () => { clearTimeout(c.timer); set({ phase: "open", busy: false }); };
    channel.binaryType = "arraybuffer";
    channel.onmessage = (e) => { if (typeof e.data !== "string") binary.current?.(e.data); else if (e.data.length <= max) data.current?.(e.data); };
    channel.onclose = () => { if (ref.current === c) end("The other device left."); };
  };
  const addMedia = async (c, role) => {
    const stream = await media?.(role);
    if (ref.current !== c) { stream?.getTracks().forEach((t) => t.stop()); throw new Error(""); }
    if (stream) {
      c.stream = stream;
      stream.getTracks().forEach((t) => { c.pc.addTrack(t, stream); t.onended = () => end("Sharing stopped."); });
      set({ local: stream });
    }
  };
  const fail = (c, e) => { if (ref.current !== c) return; stop(); set({ phase: "idle", busy: false, local: null, error: e?.name === "NotAllowedError" ? "Permission was not given, so nothing was started." : e?.name === "NotFoundError" ? "No camera or microphone was found." : e?.message || "Could not start." }); };

  const host = async () => {
    set({ busy: true, error: "" });
    const c = begin();
    try {
      await addMedia(c, "host");
      listen(c, c.pc.createDataChannel("talk", { ordered: true }));
      await c.pc.setLocalDescription(await c.pc.createOffer());
      await gathered(c.pc);
      let pin = "";
      for (let n = 0; n < 6 && !pin; n++) {
        const code = makePin(), room = await roomId(code);
        const r = await api("create", { room, offer: await packSecure(c.pc.localDescription, code) });
        if (r.ok) { pin = code; c.room = room; c.token = r.data.token; c.pin = code; }
        else if (r.status !== 409) throw new Error(roomProblem(r.status));
      }
      if (!pin) throw new Error("Could not get a free code. Please try again.");
      set({ phase: "code", pin, until: Date.now() + 10 * 60 * 1000, joined: false, busy: false });
      const poll = async () => {
        const r = await api("poll", { room: c.room, token: c.token });
        if (ref.current !== c) return;
        if (r.status === 404) { end("The code expired. Start again for a new one."); return; }
        if (r.ok) {
          set({ joined: !!r.data.joined });
          if (r.data.answer) { c.answer = r.data.answer; set({ phase: "approve" }); return; }
        }
        c.timer = setTimeout(poll, 1500);
      };
      poll();
    } catch (e) { fail(c, e); }
  };

  const allow = async () => {
    const c = ref.current;
    try {
      await c.pc.setRemoteDescription(await unpackSecure(c.answer, c.pin));
      api("close", { room: c.room, token: c.token });
      c.token = "";
      set({ phase: "connecting" });
      c.timer = setTimeout(() => end("Could not connect. Check that both devices are on the same Wi-Fi."), 30000);
    } catch { end("Could not read the other device's reply. Start again for a new code."); }
  };

  const join = async (raw) => {
    const digits = String(raw).replace(/\D/g, "");
    if (!validPin(digits)) { set({ error: "Enter the 6-digit code shown on the other device." }); return; }
    set({ busy: true, error: "" });
    const c = begin();
    try {
      const room = await roomId(digits);
      const found = await api("join", { room });
      if (found.status === 404) throw new Error("Nothing is waiting for that code. Check the digits or ask for a new one.");
      if (!found.ok) throw new Error(roomProblem(found.status));
      c.pc.ondatachannel = (e) => listen(c, e.channel);
      await c.pc.setRemoteDescription(await unpackSecure(found.data.offer, digits));
      await addMedia(c, "join");
      await c.pc.setLocalDescription(await c.pc.createAnswer());
      await gathered(c.pc);
      const posted = await api("answer", { room, joinToken: found.data.joinToken, answer: await packSecure(c.pc.localDescription, digits) });
      if (!posted.ok) throw new Error("The code expired. Ask for a new one.");
      set({ phase: "connecting" });
      c.timer = setTimeout(() => end("The other device did not connect. Ask for a new code."), 90000);
    } catch (e) { fail(c, e); }
  };

  const send = (text) => { if (ref.current.channel?.readyState === "open") { ref.current.channel.send(text.slice(0, MAX_TEXT)); return true; } return false; };
  const channel = () => ref.current.channel;
  return { ...state, host, join, allow, reset, end, send, channel };
}

/** Everything up to the moment the two devices are connected; then `children`. */
export function Pairing({ pair, startLabel, joinLabel, options, warning, children }) {
  const [mode, setMode] = useState("start");
  const [code, setCode] = useState("");
  const [scan, setScan] = useState(false);
  const [left, setLeft] = useState(0);
  const [time, setTime] = useState(0);
  useEffect(() => {
    if (pair.phase !== "code" && pair.phase !== "open") return undefined;
    const from = Date.now();
    const tick = () => { setLeft(pair.until - Date.now()); setTime(Math.floor((Date.now() - from) / 1000)); };
    tick();
    const t = setInterval(tick, 500);
    return () => clearInterval(t);
  }, [pair.phase, pair.until]);

  if (typeof window !== "undefined" && !("RTCPeerConnection" in window && window.crypto?.subtle)) return <ErrorNote>This browser cannot connect two devices. Use a recent Chrome, Edge, Firefox or Safari on an https page.</ErrorNote>;
  return (
    <div className="grid gap-5">
      <p className="card p-4 text-sm" role="note"><b>Both devices must be on the same Wi-Fi or network.</b> After pairing, they talk to each other directly.</p>
      {pair.phase === "idle" && (
        <>
          <Segmented label="Start or join" value={mode} onChange={setMode} options={[{ value: "start", label: startLabel }, { value: "join", label: joinLabel }]} />
          {warning?.(mode)}
          {options?.(mode)}
          {mode === "start" ? (
            <div><button type="button" className="btn btn-primary btn-lg" disabled={pair.busy} onClick={pair.host}>{pair.busy ? "Preparing…" : "Get code"}</button></div>
          ) : (
            <Panel title="Enter the code">
              {scan ? <QrScanner accept={(t) => /^qubit:\d{6}$/.test(t)} onResult={(t) => { setScan(false); setCode(t.slice(6)); pair.join(t.slice(6)); }} onClose={() => setScan(false)} /> : (
                <form className="flex flex-wrap items-center gap-2" onSubmit={(e) => { e.preventDefault(); pair.join(code); }}>
                  <input className="input w-full max-w-[14rem] text-center font-mono text-3xl tracking-[0.2em]" inputMode="numeric" maxLength={6} placeholder="000000" aria-label="6-digit code" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} />
                  <button type="submit" className="btn btn-primary btn-lg" disabled={code.length !== 6 || pair.busy}>{pair.busy ? "Connecting…" : "Join"}</button>
                  <button type="button" className="btn btn-soft btn-lg" onClick={() => setScan(true)}>Scan QR</button>
                </form>
              )}
            </Panel>
          )}
        </>
      )}
      {pair.phase === "code" && <PinCard pin={pair.pin} left={left} joined={pair.joined} tip={`On the other device open this page, choose "${joinLabel}" and type this code, or scan the QR code.`} />}
      {pair.phase === "approve" && (
        <Panel title="A device entered your code">
          <p className="text-sm">Only continue if you expect it.</p>
          <div className="mt-3"><button type="button" className="btn btn-primary" onClick={pair.allow}>Connect this device</button></div>
        </Panel>
      )}
      {pair.phase === "connecting" && <p className="card p-5 text-center font-semibold" role="status">Connecting…</p>}
      {pair.phase === "open" && <p className="font-semibold" role="status">✅ Connected for {clock(time)}</p>}
      {pair.phase === "open" && children}
      <ErrorNote>{pair.error}</ErrorNote>
      {pair.phase !== "idle" && <div><button type="button" className="btn btn-ghost" onClick={pair.reset}>{pair.phase === "open" ? "Disconnect" : pair.phase === "ended" ? "Start again" : "Cancel"}</button></div>}
    </div>
  );
}

const webLink = (t) => /^https?:\/\/\S+$/i.test(t.trim());

/** Text in both directions, as a chat or as things to copy. */
function Talk({ chat }) {
  const [items, setItems] = useState([]);
  const [draft, setDraft] = useState("");
  const add = (mine, text) => setItems((l) => [...l.slice(-199), { mine, text, at: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) }]);
  const pair = usePair({ onData: (t) => add(false, t) });
  useEffect(() => { if (pair.phase === "idle") setItems([]); }, [pair.phase]);
  const send = () => { const t = draft.trim(); if (t && pair.send(t)) { add(true, t); setDraft(""); } };
  const example = chat ? "Hi! Can you see this message?" : "https://www.qubittools.bookqubit.com/";
  const list = items.length > 0 && (
    <ul className="card grid max-h-[420px] gap-2 overflow-auto p-3" aria-label={chat ? "Messages" : "Shared text"} aria-live="polite">
      {items.map((m, i) => (
        <li key={i} className={`grid gap-1 rounded-xl p-3 ${m.mine ? "justify-self-end bg-[color-mix(in_srgb,var(--tool)_14%,transparent)]" : "justify-self-start bg-[var(--surface-2)]"}`} style={{ maxWidth: "90%" }}>
          <span className="text-muted text-xs">{m.mine ? "You" : "Other device"} · {m.at}</span>
          <span className="whitespace-pre-wrap break-words">{m.text}</span>
          {!chat && <span className="flex gap-2"><CopyButton text={m.text} />{webLink(m.text) && <a className="btn btn-soft btn-sm" href={m.text.trim()} target="_blank" rel="noreferrer noopener">Open link</a>}</span>}
        </li>
      ))}
    </ul>
  );
  return (
    <Pairing pair={pair} startLabel={chat ? "Start a chat" : "Start sharing"} joinLabel={chat ? "Join a chat" : "Join"}>
      {chat && list}
      <form className="grid gap-2" onSubmit={(e) => { e.preventDefault(); send(); }}>
        <textarea className={textareaCls} style={{ minHeight: chat ? 70 : 140 }} maxLength={MAX_TEXT} aria-label={chat ? "Message" : "Text or link"} placeholder={chat ? "Type a message" : "Type or paste text or a link"} value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (chat && e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }} />
        <div className="flex gap-2">
          <button type="submit" className="btn btn-primary" disabled={!draft.trim()}>Send</button>
          <button type="button" className="btn btn-soft btn-sm" data-example onClick={() => setDraft(example)}>Load example</button>
          <button type="button" className="btn btn-ghost btn-sm" disabled={!draft} onClick={() => setDraft("")}>Remove</button>
        </div>
      </form>
      {!chat && list}
    </Pairing>
  );
}
export const TextShare = () => <Talk />;
export const LocalChat = () => <Talk chat />;

function Video({ stream, muted, label, full }) {
  const ref = useRef(null);
  useEffect(() => { if (ref.current) ref.current.srcObject = stream; }, [stream]);
  return (
    <figure className="grid gap-1">
      <video ref={ref} autoPlay playsInline muted={muted} className="w-full rounded-xl bg-black" style={{ aspectRatio: "16 / 9" }} aria-label={label} />
      <figcaption className="text-muted flex justify-between text-xs">{label}{full && <button type="button" className="btn btn-soft btn-sm" onClick={() => (ref.current.requestFullscreen || ref.current.webkitEnterFullscreen)?.call(ref.current)}>Full screen</button>}</figcaption>
    </figure>
  );
}

export function VideoCall() {
  const [camera, setCamera] = useState(true);
  const [off, setOff] = useState({ audio: false, video: false });
  const pair = usePair({
    media: () => {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("The camera and microphone need an https page.");
      return navigator.mediaDevices.getUserMedia({ audio: true, video: camera ? { facingMode: "user" } : false });
    },
  });
  useEffect(() => { setOff({ audio: false, video: false }); }, [pair.local]);
  const flip = (kind) => { pair.local?.getTracks().filter((t) => t.kind === kind).forEach((t) => { t.enabled = off[kind]; }); setOff((o) => ({ ...o, [kind]: !o[kind] })); };
  return (
    <Pairing pair={pair} startLabel="Start a call" joinLabel="Join a call" options={() => <Toggle checked={camera} onChange={setCamera}>Use my camera (off for a voice call)</Toggle>} warning={() => <p className="text-muted text-sm">Your browser will ask to use the microphone{camera ? " and camera" : ""}. Use headphones if both devices are in one room.</p>}>
      <div className="grid gap-3 sm:grid-cols-[2fr_1fr]">
        <Video stream={pair.remote} label="Other device" full />
        <Video stream={pair.local} muted label="You" />
      </div>
      <div className="flex gap-2">
        <button type="button" className="btn btn-soft" aria-pressed={off.audio} onClick={() => flip("audio")}>{off.audio ? "Unmute" : "Mute"}</button>
        {pair.local?.getVideoTracks().length > 0 && <button type="button" className="btn btn-soft" aria-pressed={off.video} onClick={() => flip("video")}>{off.video ? "Camera on" : "Camera off"}</button>}
      </div>
    </Pairing>
  );
}

export function ScreenShare() {
  const can = typeof navigator !== "undefined" && !!navigator.mediaDevices?.getDisplayMedia;
  const pair = usePair({
    media: (role) => {
      if (role !== "host") return null;
      if (!can) throw new Error("This browser cannot share its screen. Share from a computer and watch here.");
      return navigator.mediaDevices.getDisplayMedia({ video: true, audio: false });
    },
  });
  return (
    <Pairing pair={pair} startLabel="Share my screen" joinLabel="Watch a screen" warning={(mode) => mode === "start" && <p className="text-muted text-sm">{can ? "You choose the screen, window or tab. Everything in it is visible to the other device." : "This browser cannot share its screen. Most phones cannot; use a computer to share."}</p>}>
      {pair.local ? <><p className="text-sm">The other device can see what you chose.</p><Video stream={pair.local} muted label="What you are sharing" /></> : <Video stream={pair.remote} muted label="Shared screen" full />}
    </Pairing>
  );
}
