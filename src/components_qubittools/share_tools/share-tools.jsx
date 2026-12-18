"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Icon from "@/components/Icon";
import { baseName, formatBytes } from "@/lib/qubit/image-math.js";
import { CHUNK, STUN_SERVERS, chunkRanges, formatEta, formatSpeed, iceWithRelay, makePin, packSecure, parseMessage, roomId, safeName, unpackSecure, validPin } from "@/lib/qubit/p2p.js";
import { CopyButton, Dropzone, ErrorNote, FileList, Panel, Segmented } from "../kit.jsx";
import { QrScanner } from "../scanner.jsx";
import { asBlob, drawQr, saveBlob, uid } from "../utils.js";

// Send files with a 6-digit code. The sender's browser prepares a connection offer, locks it with the code and parks it
// at our meeting point for ten minutes; the receiver types the code, picks it up and replies the same way. After that the
// two browsers talk directly (or through an encrypted relay when they cannot reach each other) and the files never touch
// our server. A public STUN server is only asked "what is my network address?".

const ROOM_MS = 10 * 60 * 1000;

async function api(action, body) {
  try {
    const res = await fetch("/api/qubit/room", { method: "POST", headers: { "Content-Type": "application/json" }, cache: "no-store", body: JSON.stringify({ action, ...body }) });
    let data = null;
    try { data = await res.json(); } catch { /* no body */ }
    return { ok: res.ok, status: res.status, data };
  } catch {
    return { ok: false, status: 0, data: null };
  }
}
const roomProblem = (status) => (status === 503 ? "Sending by code is not available right now. Please try again later." : status === 429 ? "Too many tries. Wait a few minutes and try again." : status === 0 ? "Could not reach the server. Check your connection and try again." : "Something went wrong. Please try again.");
const clock = (ms) => `${Math.floor(Math.max(0, ms) / 60000)}:${String(Math.floor((Math.max(0, ms) % 60000) / 1000)).padStart(2, "0")}`;

function gathered(pc, ms = 5000) {
  return new Promise((resolve) => {
    if (pc.iceGatheringState === "complete") return resolve();
    const done = () => { pc.removeEventListener("icegatheringstatechange", on); clearTimeout(timer); resolve(); };
    const on = () => { if (pc.iceGatheringState === "complete") done(); };
    const timer = setTimeout(done, ms);
    pc.addEventListener("icegatheringstatechange", on);
  });
}

function PinCard({ pin, left, joined }) {
  const qr = useRef(null);
  useEffect(() => { if (pin && qr.current) drawQr(qr.current, `qubit:${pin}`, { size: 360 }); }, [pin]);
  return (
    <Panel title="Your code">
      <div className="grid gap-5 sm:grid-cols-[1fr_auto] sm:items-center">
        <div className="grid gap-3">
          <p className="font-mono text-5xl font-bold tracking-[0.18em] tabular-nums" data-testid="pin" aria-label={`Your code is ${pin.split("").join(" ")}`}>{pin}</p>
          <div className="flex flex-wrap items-center gap-2"><CopyButton text={pin} label="Copy code" /><span className="text-muted text-sm tabular-nums">Expires in {clock(left)}</span></div>
          <p className="text-muted text-sm" role="status">{joined ? "A device is connecting…" : "On the other device open this page, choose Receive files and type this code, or scan the QR code."}</p>
        </div>
        <canvas ref={qr} className="aspect-square w-[min(100%,200px)] justify-self-center rounded-xl border border-[var(--line)] [image-rendering:pixelated]" aria-label="QR code of your code" />
      </div>
    </Panel>
  );
}

function Progress({ p }) {
  if (!p) return null;
  const pct = p.total ? Math.min(100, Math.round((p.done / p.total) * 100)) : 0;
  return (
    <div className="card p-4" role="status" aria-live="polite">
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2 text-sm">
        <span className="font-semibold">{p.name || "Transferring"} {p.count > 1 ? `(${p.index + 1} of ${p.count})` : ""}</span>
        <span className="text-muted tabular-nums">{formatBytes(p.done)} of {formatBytes(p.total)}{p.speed ? ` · ${formatSpeed(p.speed)}` : ""}{p.eta ? ` · ${formatEta(p.eta)}` : ""}</span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-[var(--surface-3)]"><div className="h-full rounded-full transition-[width]" style={{ width: `${pct}%`, background: "var(--tool)" }} /></div>
    </div>
  );
}

// ---------------- Sender ----------------
function Sender({ getIce }) {
  const [items, setItems] = useState([]);
  const [phase, setPhase] = useState("pick"); // pick | code | approve | connecting | waiting | sending | done
  const [error, setError] = useState("");
  const [pin, setPin] = useState("");
  const [joined, setJoined] = useState(false);
  const [expires, setExpires] = useState(0);
  const [tick, setTick] = useState(0);
  const [progress, setProgress] = useState(null);
  const [busy, setBusy] = useState(false);
  const pcRef = useRef(null);
  const chRef = useRef(null);
  const pinRef = useRef("");
  const roomRef = useRef(null);
  const answerRef = useRef("");
  const pollRef = useRef(0);
  const alive = useRef(true);
  const itemsRef = useRef(items);
  itemsRef.current = items;

  const leaveRoom = () => { const r = roomRef.current; roomRef.current = null; if (r) api("close", r); };
  const close = () => { clearTimeout(pollRef.current); leaveRoom(); try { chRef.current?.close(); pcRef.current?.close(); } catch { /* ignore */ } pcRef.current = chRef.current = null; };
  useEffect(() => { alive.current = true; return () => { alive.current = false; close(); }; }, []);
  useEffect(() => { if (phase !== "code") return undefined; const t = setInterval(() => setTick((n) => n + 1), 1000); return () => clearInterval(t); }, [phase]);
  void tick;

  const sendAll = useCallback(async (ch) => {
    const list = itemsRef.current;
    const total = list.reduce((n, i) => n + i.file.size, 0);
    let sentAll = 0;
    const started = performance.now();
    setPhase("sending");
    for (let idx = 0; idx < list.length; idx++) {
      const file = list[idx].file;
      ch.send(JSON.stringify({ t: "start", i: idx }));
      let sentFile = 0;
      for (let off = 0; off < file.size; off += 1048576) {
        const block = await file.slice(off, Math.min(file.size, off + 1048576)).arrayBuffer();
        for (const [s, e] of chunkRanges(block.byteLength, CHUNK)) {
          if (ch.readyState !== "open") throw new Error("The other device disconnected.");
          if (ch.bufferedAmount > 4 * 1048576) await new Promise((r) => { ch.onbufferedamountlow = () => { ch.onbufferedamountlow = null; r(); }; });
          ch.send(block.slice(s, e));
          sentFile += e - s;
          sentAll += e - s;
        }
        const secs = (performance.now() - started) / 1000;
        const speed = secs > 0.5 ? sentAll / secs : 0;
        setProgress({ name: file.name, index: idx, count: list.length, done: sentAll, total, speed, eta: speed ? (total - sentAll) / speed : 0 });
      }
      if (file.size === 0) setProgress({ name: file.name, index: idx, count: list.length, done: sentAll, total });
    }
    while (ch.bufferedAmount > 0 && ch.readyState === "open") await new Promise((r) => setTimeout(r, 100));
    ch.send(JSON.stringify({ t: "done" }));
    setPhase("done");
  }, []);

  const poll = async () => {
    if (!alive.current || !roomRef.current) return;
    const r = await api("poll", roomRef.current);
    if (!alive.current || !roomRef.current) return;
    if (r.status === 404) { close(); setError("The code expired. Choose Get code to make a new one."); setPhase("pick"); return; }
    if (r.ok) {
      setJoined(!!r.data.joined);
      if (r.data.answer) { answerRef.current = r.data.answer; setPhase("approve"); return; }
    }
    pollRef.current = setTimeout(poll, 1500);
  };

  const create = async () => {
    setError("");
    setBusy(true);
    try {
      const pc = new RTCPeerConnection({ iceServers: await getIce() });
      pcRef.current = pc;
      const ch = pc.createDataChannel("files", { ordered: true });
      chRef.current = ch;
      ch.binaryType = "arraybuffer";
      ch.bufferedAmountLowThreshold = 1048576;
      ch.onopen = () => {
        setPhase("waiting");
        ch.send(JSON.stringify({ t: "meta", files: itemsRef.current.map((i) => ({ name: i.file.name, size: i.file.size, type: i.file.type })) }));
      };
      ch.onmessage = (e) => {
        const m = parseMessage(e.data);
        if (m?.t === "accept") sendAll(ch).catch((err) => setError(err.message));
        if (m?.t === "decline") { setError("The other device declined the files."); setPhase("pick"); close(); }
      };
      pc.onconnectionstatechange = () => {
        if (pc.connectionState === "failed") setError("Could not connect. If the devices are on different networks the relay may be unavailable; try the same Wi-Fi, then start again.");
      };
      await pc.setLocalDescription(await pc.createOffer());
      await gathered(pc);
      let made = null;
      for (let n = 0; n < 6 && !made; n++) {
        const code = makePin();
        const room = await roomId(code);
        const r = await api("create", { room, offer: await packSecure(pc.localDescription, code) });
        if (r.ok) made = { code, room, token: r.data.token };
        else if (r.status !== 409) throw new Error(roomProblem(r.status));
      }
      if (!made) throw new Error("Could not get a free code. Please try again.");
      pinRef.current = made.code;
      roomRef.current = { room: made.room, token: made.token };
      setPin(made.code);
      setJoined(false);
      setExpires(Date.now() + ROOM_MS);
      setPhase("code");
      poll();
    } catch (e) { setError(e.message || "Could not start. Your browser may not support device-to-device transfer."); close(); }
    setBusy(false);
  };

  // The code was used by a device: let the sender confirm it is the person they expect.
  const allowIt = async () => {
    setError("");
    try {
      const desc = await unpackSecure(answerRef.current, pinRef.current);
      await pcRef.current.setRemoteDescription(desc);
      leaveRoom();
      setPhase("connecting");
    } catch { setError("Could not read the other device's reply. Start again for a new code."); close(); setPhase("pick"); }
  };

  const reset = () => { close(); setItems([]); setPin(""); setJoined(false); setProgress(null); setError(""); setPhase("pick"); };

  return (
    <div className="grid gap-5">
      {phase === "pick" && (
        <>
          {!items.length
            ? <Dropzone filter={() => true} accept="*/*" onFiles={(f) => setItems((p) => [...p, ...f.map((file) => ({ id: uid(), file }))])} title="Drop the files to send" hint="Any file type. They go straight to the other device." icon="share" />
            : (
              <>
                <FileList items={items} onRemove={(i) => setItems((l) => l.filter((_, k) => k !== i))} />
                <Dropzone compact filter={() => true} accept="*/*" onFiles={(f) => setItems((p) => [...p, ...f.map((file) => ({ id: uid(), file }))])} title="Add more files" />
                <div><button type="button" className="btn btn-primary btn-lg" onClick={create} disabled={busy}>{busy ? "Preparing…" : "Get code"}</button></div>
              </>
            )}
        </>
      )}
      {phase === "code" && <PinCard pin={pin} left={expires - Date.now()} joined={joined} />}
      {phase === "approve" && (
        <Panel title="A device entered your code">
          <p className="text-sm">Send {items.length} file{items.length === 1 ? "" : "s"} to it? Only continue if you expect someone to be receiving right now.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className="btn btn-primary" onClick={allowIt}>Send to this device</button>
            <button type="button" className="btn btn-ghost" onClick={() => { setError("Cancelled. Choose Get code for a new code."); close(); setPhase("pick"); }}>Cancel</button>
          </div>
        </Panel>
      )}
      {phase === "connecting" && <p className="card p-5 text-center font-semibold" role="status">Connecting…</p>}
      {phase === "waiting" && <p className="card p-5 text-center font-semibold" role="status">Connected. Waiting for the other device to accept {items.length} file{items.length === 1 ? "" : "s"}…</p>}
      {phase === "sending" && <Progress p={progress} />}
      {phase === "done" && (
        <div className="card animate-pop border-[#16a34a]/50 p-6 text-center">
          <span aria-hidden className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[#16a34a] text-white"><Icon name="check" size={26} /></span>
          <h2 className="mt-3 text-xl font-bold">Sent</h2>
          <p className="text-muted mt-1 text-sm">{items.length} file{items.length === 1 ? "" : "s"} delivered straight to the other device.</p>
          <button type="button" className="btn btn-ghost btn-sm mt-4" onClick={reset}>Send more</button>
        </div>
      )}
      <ErrorNote>{error}</ErrorNote>
      {phase !== "pick" && phase !== "done" && <div><button type="button" className="btn btn-ghost btn-sm" onClick={reset}>Cancel</button></div>}
    </div>
  );
}

// ---------------- Receiver ----------------
function Receiver({ getIce }) {
  const [code, setCode] = useState("");
  const [phase, setPhase] = useState("enter"); // enter | waiting | review | receiving | done
  const [busy, setBusy] = useState(false);
  const [meta, setMeta] = useState([]);
  const [error, setError] = useState("");
  const [progress, setProgress] = useState(null);
  const [got, setGot] = useState([]);
  const [scanning, setScanning] = useState(false);
  const pcRef = useRef(null);
  const chRef = useRef(null);
  const waitRef = useRef(0);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const state = useRef({ meta: [], cur: -1, chunks: [], received: 0, all: 0, total: 0, started: 0, files: [] });

  const close = () => { clearTimeout(waitRef.current); try { chRef.current?.close(); pcRef.current?.close(); } catch { /* ignore */ } pcRef.current = chRef.current = null; };
  useEffect(() => close, []);

  const onMessage = useCallback((e) => {
    const st = state.current;
    if (typeof e.data !== "string") {
      if (st.cur < 0 || !st.meta[st.cur]) return;
      const buf = e.data;
      if (st.received + buf.byteLength > st.meta[st.cur].size) return; // ignore bytes beyond the announced size
      st.chunks.push(buf);
      st.received += buf.byteLength;
      st.all += buf.byteLength;
      const f = st.meta[st.cur];
      const secs = (performance.now() - st.started) / 1000;
      const speed = secs > 0.5 ? st.all / secs : 0;
      setProgress({ name: f.name, index: st.cur, count: st.meta.length, done: st.all, total: st.total, speed, eta: speed ? (st.total - st.all) / speed : 0 });
      if (st.received === f.size) finishFile();
      return;
    }
    const m = parseMessage(e.data);
    if (!m) return;
    if (m.t === "meta") {
      clearTimeout(waitRef.current);
      st.meta = m.files;
      st.total = m.files.reduce((n, f) => n + f.size, 0);
      setMeta(m.files);
      setPhase("review");
    } else if (m.t === "start") {
      st.cur = m.i;
      st.chunks = [];
      st.received = 0;
      if (!st.started) st.started = performance.now();
      if (st.meta[m.i] && st.meta[m.i].size === 0) finishFile();
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  function finishFile() {
    const st = state.current;
    const f = st.meta[st.cur];
    st.files.push({ id: uid(), name: safeName(f.name), blob: new Blob(st.chunks, { type: f.type || "application/octet-stream" }) });
    st.chunks = [];
    setGot([...st.files]);
    if (st.files.length === st.meta.length) setPhase("done");
  }

  const connect = async (raw = code) => {
    setError("");
    setScanning(false);
    const digits = String(raw).replace(/\D/g, "");
    if (!validPin(digits)) { setError("Enter the 6-digit code shown on the sending device."); return; }
    setBusy(true);
    try {
      const room = await roomId(digits);
      const joined = await api("join", { room });
      if (joined.status === 404) throw new Error("No transfer found for that code. Check the digits, or ask the sender for a new code.");
      if (!joined.ok) throw new Error(roomProblem(joined.status));
      const desc = await unpackSecure(joined.data.offer, digits);
      const pc = new RTCPeerConnection({ iceServers: await getIce() });
      pcRef.current = pc;
      pc.ondatachannel = (ev) => {
        const ch = ev.channel;
        chRef.current = ch;
        ch.binaryType = "arraybuffer";
        ch.onmessage = onMessage;
        ch.onclose = () => { if (phaseRef.current === "receiving") { setError("The other device disconnected before the transfer finished."); setPhase("enter"); } };
      };
      pc.onconnectionstatechange = () => { if (pc.connectionState === "failed") setError("Could not connect. If the devices are on different networks the relay may be unavailable; try the same Wi-Fi, then start again."); };
      await pc.setRemoteDescription(desc);
      await pc.setLocalDescription(await pc.createAnswer());
      await gathered(pc);
      const posted = await api("answer", { room, joinToken: joined.data.joinToken, answer: await packSecure(pc.localDescription, digits) });
      if (!posted.ok) throw new Error("The code expired. Ask the sender for a new one.");
      setPhase("waiting");
      waitRef.current = setTimeout(() => {
        if (phaseRef.current === "waiting") { close(); setError("The sender did not connect. Ask them for a new code."); setPhase("enter"); }
      }, 90000);
    } catch (e) { setError(e.message || "Could not connect. Your browser may not support device-to-device transfer."); close(); }
    setBusy(false);
  };

  const accept = () => { state.current.started = 0; chRef.current?.send(JSON.stringify({ t: "accept" })); setPhase("receiving"); };
  const decline = () => { chRef.current?.send(JSON.stringify({ t: "decline" })); reset(); };
  const reset = () => { close(); state.current = { meta: [], cur: -1, chunks: [], received: 0, all: 0, total: 0, started: 0, files: [] }; setCode(""); setScanning(false); setMeta([]); setGot([]); setProgress(null); setError(""); setPhase("enter"); };

  return (
    <div className="grid gap-5">
      {phase === "enter" && (
        <Panel title="Enter the code">
          {scanning
            ? <QrScanner accept={(t) => /^qubit:\d{6}$/.test(t)} onResult={(t) => { const d = t.slice(6); setCode(d); connect(d); }} onClose={() => setScanning(false)} />
            : (
              <form onSubmit={(e) => { e.preventDefault(); connect(); }} className="grid gap-4">
                <input className="input w-full max-w-[16rem] text-center font-mono text-4xl font-bold tracking-[0.2em]" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]*" maxLength={6} placeholder="000000" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} aria-label="6-digit code" />
                <div className="flex flex-wrap gap-2">
                  <button type="submit" className="btn btn-primary btn-lg" disabled={code.length !== 6 || busy}>{busy ? "Connecting…" : "Receive"}</button>
                  <button type="button" className="btn btn-soft btn-lg" onClick={() => setScanning(true)} disabled={busy}><Icon name="target" size={16} /> Scan QR</button>
                </div>
              </form>
            )}
        </Panel>
      )}
      {phase === "waiting" && <p className="card p-5 text-center font-semibold" role="status">Code accepted. Waiting for the sender to start…</p>}
      {phase === "review" && (
        <>
          <Panel title="Incoming files">
            <ul className="grid gap-2">{meta.map((f, i) => <li key={i} className="flex justify-between gap-3 rounded-xl bg-[var(--surface-2)] px-3 py-2 text-sm"><span className="truncate font-semibold">{f.name}</span><span className="text-muted shrink-0">{formatBytes(f.size)}</span></li>)}</ul>
            <p className="text-muted mt-3 text-sm">Only accept files from someone you know. They are held in memory until you save them, so very large files may not fit on a phone.</p>
          </Panel>
          <div className="flex gap-3"><button type="button" className="btn btn-primary btn-lg" onClick={accept}>Accept {meta.length} file{meta.length === 1 ? "" : "s"}</button><button type="button" className="btn btn-ghost btn-lg" onClick={decline}>Decline</button></div>
        </>
      )}
      {phase === "receiving" && <Progress p={progress || { name: "Starting…", done: 0, total: state.current.total, index: 0, count: meta.length }} />}
      {(phase === "receiving" || phase === "done") && got.length > 0 && (
        <section className={`card p-5 ${phase === "done" ? "animate-pop border-[#16a34a]/50" : ""}`}>
          <h2 className="text-lg font-bold">{phase === "done" ? "All files received" : "Received so far"}</h2>
          <ul className="mt-3 grid gap-2">
            {got.map((f) => (
              <li key={f.id} className="flex items-center gap-3 rounded-xl bg-[var(--surface-2)] px-3 py-2">
                <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{f.name}</span><span className="text-muted text-xs">{formatBytes(f.blob.size)}</span></span>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => saveBlob(f.blob, f.name)}>Save</button>
              </li>
            ))}
          </ul>
          {phase === "done" && <button type="button" className="btn btn-ghost btn-sm mt-4" onClick={reset}>Receive more</button>}
        </section>
      )}
      <ErrorNote>{error}</ErrorNote>
      {phase !== "enter" && phase !== "done" && <div><button type="button" className="btn btn-ghost btn-sm" onClick={reset}>Cancel</button></div>}
    </div>
  );
}

export function SendFiles() {
  const [mode, setMode] = useState("send");
  const [relay, setRelay] = useState(null); // null = not asked yet, true = relay ready, false = direct only
  const iceRef = useRef(null);
  // Relay credentials are fetched when a transfer starts, kept in memory for this page only, and renewed after 30 minutes.
  const getIce = useCallback(() => {
    const cached = iceRef.current;
    if (cached && Date.now() - cached.at < 30 * 60 * 1000) return cached.promise;
    const promise = (async () => {
      try {
        const ctl = new AbortController();
        const timer = setTimeout(() => ctl.abort(), 4500);
        const res = await fetch("/api/qubit/turn", { method: "POST", cache: "no-store", signal: ctl.signal }).finally(() => clearTimeout(timer));
        if (!res.ok) throw new Error("no relay");
        const r = iceWithRelay(await res.json());
        setRelay(r.relay);
        if (!r.relay) iceRef.current = null;
        return r.servers;
      } catch {
        setRelay(false);
        iceRef.current = null;
        return STUN_SERVERS;
      }
    })();
    iceRef.current = { at: Date.now(), promise };
    return promise;
  }, []);
  const supported = typeof window !== "undefined" && "RTCPeerConnection" in window && typeof CompressionStream !== "undefined" && !!window.crypto?.subtle;
  if (!supported) return <ErrorNote>This browser cannot do device-to-device transfer. Try a recent Chrome, Edge, Firefox or Safari on an https page.</ErrorNote>;
  return (
    <div className="grid gap-6">
      <Segmented label="Send or receive" value={mode} onChange={setMode} options={[{ value: "send", label: "Send files" }, { value: "receive", label: "Receive files" }]} />
      {mode === "send" ? <Sender getIce={getIce} /> : <Receiver getIce={getIce} />}
      {relay === false && <p className="text-muted text-xs" role="status">The relay is not available right now, so devices on different networks may fail to connect. Devices on the same Wi-Fi still work.</p>}
      <p className="text-muted text-xs leading-relaxed">
        How it works: you get a 6-digit code that works once and expires after 10 minutes. Your browser locks its connection details with that code before they reach our server, and our server only holds the locked data for those 10 minutes. The two browsers then connect and the files travel between them, encrypted, never through our server. When two devices on different networks cannot reach each other directly, the files go through a relay that only carries encrypted data it cannot read. If the relay is not set up, strict networks (some mobile data or office firewalls) may fail to connect; the same Wi-Fi always works.
      </p>
    </div>
  );
}
