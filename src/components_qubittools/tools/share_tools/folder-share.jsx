"use client";

// Share a whole folder with another computer on the same network. The two pair with a 6-digit code, with no relay and no
// STUN server, so the files only travel over the local network. The receiver sees the list, picks what to take and saves
// it into a folder of their own (Chrome and Edge) or as one ZIP file.
import { useEffect, useRef, useState } from "react";
import { MAX_FILES, batches, cleanPath, numbered } from "@/lib/qubit/folder-share.js";
import { CHUNK, chunkRanges, formatEta, formatSpeed } from "@/lib/qubit/p2p.js";
import { makeZip } from "@/lib/qubit/zip.js";
import { formatBytes } from "@/lib/qubit/image-math.js";
import { ErrorNote, Panel } from "../../kit.jsx";
import { saveBlob } from "../../utils.js";
import { Pairing, usePair } from "./link-tools.jsx";

const WINDOW = 16 * 1048576; // bytes that may be on their way before the receiver has saved them
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const parse = (text) => { try { const m = JSON.parse(text); return m && typeof m.t === "string" ? m : null; } catch { return null; } };

function Progress({ p }) {
  if (!p) return null;
  const pct = p.total ? Math.min(100, Math.round((p.done / p.total) * 100)) : 100;
  return (
    <div className="qt-out qt-slip p-4" role="status" aria-live="polite">
      <p className="mb-2 flex flex-wrap justify-between gap-2 text-sm"><b className="break-all">{p.name}</b><span className="text-muted tabular-nums">{formatBytes(p.done)} of {formatBytes(p.total)}{p.speed ? ` · ${formatSpeed(p.speed)} · ${formatEta((p.total - p.done) / p.speed)}` : ""}</span></p>
      <div className="h-3 overflow-hidden rounded-full bg-[var(--surface-3)]"><div className="h-full rounded-full" style={{ width: `${pct}%`, background: "var(--tool)" }} /></div>
    </div>
  );
}

export default function FolderShare() {
  const [mine, setMine] = useState(null); // the folder being shared: { name, files }
  const [theirs, setTheirs] = useState(null); // the folder on offer: { name, files: [[path, size]] }
  const [picked, setPicked] = useState(() => new Set());
  const [progress, setProgress] = useState(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const role = useRef(""), incoming = useRef(null), job = useRef(null), wanted = useRef([]), acked = useRef(0), stopped = useRef(false), chain = useRef(Promise.resolve());

  const say = (m) => pair.send(JSON.stringify(m));

  /* ---------- the side that shares ---------- */
  const sendFiles = async (list) => {
    const ch = pair.channel(), total = list.reduce((n, i) => n + mine.files[i].file.size, 0), from = performance.now();
    let sent = 0, last = 0;
    acked.current = 0; stopped.current = false; setNote(""); setError(""); setBusy(true);
    const open = () => ch.readyState === "open" && !stopped.current;
    try {
      for (const i of list) {
        const { file, path } = mine.files[i];
        if (!open()) return;
        say({ t: "file", i });
        for (let off = 0; off < file.size; off += 1048576) {
          const block = await file.slice(off, off + 1048576).arrayBuffer();
          for (const [s, e] of chunkRanges(block.byteLength, CHUNK)) {
            while (open() && (ch.bufferedAmount > 4 * 1048576 || sent - acked.current > WINDOW)) await pause(20);
            if (!open()) return;
            ch.send(block.slice(s, e));
            sent += e - s;
          }
          if (performance.now() - last > 200) { last = performance.now(); setProgress({ name: path, done: sent, total, speed: sent / ((last - from) / 1000) }); }
        }
      }
      say({ t: "done" });
      setProgress(null);
      setNote(`Sent ${list.length} file${list.length === 1 ? "" : "s"}.`);
    } catch {
      say({ t: "fail", why: "A file could not be read on the sharing computer. It may have been moved or changed." });
      setError("A file could not be read. It may have been moved or changed.");
    } finally { setBusy(false); }
  };

  /* ---------- the side that receives ---------- */
  const fail = (why) => { job.current = null; setBusy(false); setProgress(null); setError(why); say({ t: "stop" }); };
  const queue = (work) => { chain.current = chain.current.then(work).catch((e) => fail(e?.name === "QuotaExceededError" ? "There is not enough space on the disk." : "Could not save a file. Check that the folder still exists and is not read only.")); };

  const openFile = async (j, i) => {
    const [path, size] = theirs.files[i], parts = cleanPath(path), name = parts.pop() || "file";
    j.current = { i, size, got: 0, path, parts, name, chunks: [] };
    if (j.root) {
      let dir = j.root;
      for (const part of parts) dir = await dir.getDirectoryHandle(part, { create: true });
      let handle = null;
      for (let n = 1; !handle; n++) {
        const next = numbered(name, n);
        try { await dir.getFileHandle(next); } catch (e) {
          if (e.name === "NotFoundError") handle = await dir.getFileHandle(next, { create: true });
          else if (e.name !== "TypeMismatchError") throw e;
        }
      }
      j.current.writer = await handle.createWritable();
    }
    if (size === 0) await closeFile(j);
  };
  const closeFile = async (j) => {
    const f = j.current;
    j.current = null;
    if (f.writer) await f.writer.close();
    else {
      const data = new Uint8Array(f.size);
      let at = 0;
      for (const c of f.chunks) { data.set(new Uint8Array(c), at); at += c.byteLength; }
      j.zip.push({ name: [j.name, ...f.parts, f.name].join("/"), data });
    }
    j.files++;
  };

  const onBinary = (buffer) => queue(async () => {
    const j = job.current, f = j?.current;
    if (!f || f.got + buffer.byteLength > f.size) return; // never more than was announced
    if (f.writer) await f.writer.write(buffer); else f.chunks.push(buffer);
    f.got += buffer.byteLength; j.done += buffer.byteLength;
    if (j.done - j.acked >= 1048576 || j.done === j.total) { j.acked = j.done; say({ t: "ack", n: j.done }); }
    const now = performance.now();
    if (now - j.shown > 200) { j.shown = now; setProgress({ name: f.path, done: j.done, total: j.total, speed: j.done / ((now - j.from) / 1000) }); }
    if (f.got === f.size) await closeFile(j);
  });

  const onData = (text) => {
    const m = parse(text);
    if (!m) return;
    if (role.current === "host") {
      if (m.t === "want" && Array.isArray(m.i)) {
        wanted.current.push(...m.i.filter((i) => Number.isInteger(i) && mine.files[i]));
        if (m.last) { const list = wanted.current.slice(0, MAX_FILES); wanted.current = []; sendFiles(list); }
      } else if (m.t === "ack") acked.current = Number(m.n) || 0;
      else if (m.t === "stop") { stopped.current = true; setBusy(false); setProgress(null); setNote("The other computer stopped the copy."); }
    } else if (m.t === "list" && Array.isArray(m.files)) {
      const have = (incoming.current ||= { name: cleanPath(m.name).join(" ") || "Shared folder", files: [] });
      have.files.push(...m.files.slice(0, MAX_FILES - have.files.length).map(([p, s]) => [String(p), Math.max(0, Number(s) || 0)]));
      if (m.last) { setTheirs(have); setPicked(new Set(have.files.map((_, i) => i))); incoming.current = null; }
    } else if (m.t === "file") queue(async () => { if (job.current && theirs?.files[m.i]) await openFile(job.current, m.i); });
    else if (m.t === "done") queue(async () => {
      const j = job.current;
      if (!j) return;
      job.current = null;
      if (!j.root) saveBlob(new Blob([makeZip(j.zip)], { type: "application/zip" }), `${j.name}.zip`);
      setBusy(false); setProgress(null);
      setNote(j.root ? `Saved ${j.files} file${j.files === 1 ? "" : "s"} in the “${j.name}” folder.` : `Saved ${j.files} file${j.files === 1 ? "" : "s"} as ${j.name}.zip.`);
    });
    else if (m.t === "fail") fail(String(m.why).slice(0, 200));
  };

  const pair = usePair({ onData, onBinary, max: 20000 });

  // When the two are connected, the sharing side sends the list of its files.
  useEffect(() => {
    if (pair.phase !== "open" || role.current !== "host" || !mine) return;
    const parts = batches(mine.files.map((f) => [f.path, f.file.size]));
    parts.forEach((files, i) => say({ t: "list", name: mine.name, files, last: i === parts.length - 1 }));
  }, [pair.phase]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (pair.phase === "open") return;
    stopped.current = true; job.current = null; incoming.current = null; wanted.current = []; chain.current = Promise.resolve();
    setTheirs(null); setProgress(null); setBusy(false); setNote("");
  }, [pair.phase]);

  const take = (list) => {
    const all = Array.from(list || []);
    if (!all.length) return;
    if (all.length > MAX_FILES) { setError(`That folder has more than ${MAX_FILES.toLocaleString("en-US")} files. Share a smaller one.`); return; }
    const root = (all[0].webkitRelativePath || "").split("/")[0];
    setError("");
    setMine({ name: root || "Shared folder", files: all.map((file) => ({ file, path: (file.webkitRelativePath || file.name).split("/").slice(root ? 1 : 0).join("/") })) });
  };

  const receive = async (toFolder) => {
    setError(""); setNote("");
    const list = [...picked].sort((a, b) => a - b), total = list.reduce((n, i) => n + theirs.files[i][1], 0);
    let root = null;
    if (toFolder) {
      try {
        const chosen = await window.showDirectoryPicker({ mode: "readwrite" });
        root = await chosen.getDirectoryHandle(theirs.name, { create: true });
      } catch (e) { if (e.name !== "AbortError") setError("Could not open that folder. Choose another one."); return; }
    } else if (total > 1e9) { setError("That is too much for one ZIP file. Pick fewer files, or use Chrome or Edge on a computer to save into a folder."); return; }
    chain.current = Promise.resolve();
    job.current = { root, name: theirs.name, total, done: 0, acked: 0, files: 0, zip: [], from: performance.now(), shown: 0 };
    setBusy(true);
    const parts = batches(list, 6000);
    parts.forEach((i, n) => say({ t: "want", i, last: n === parts.length - 1 }));
  };

  const controls = { ...pair, host: () => { if (!mine) { setError("Choose a folder to share first."); return; } role.current = "host"; pair.host(); }, join: (code) => { role.current = "guest"; pair.join(code); } };
  const canPick = typeof window !== "undefined" && "showDirectoryPicker" in window;
  const size = (files) => formatBytes(files.reduce((n, f) => n + (f.file ? f.file.size : f[1]), 0));
  const chosen = theirs ? theirs.files.reduce((n, f, i) => n + (picked.has(i) ? f[1] : 0), 0) : 0;
  return (
    <div className="grid gap-5">
      <Pairing pair={controls} startLabel="Share a folder" joinLabel="Get a folder" options={(mode) => mode === "start" && (
        <Panel title="The folder to share">
          <label className="btn btn-soft btn-lg cursor-pointer">{mine ? "Choose another folder" : "Choose folder"}<input type="file" hidden multiple ref={(el) => el?.setAttribute("webkitdirectory", "")} onChange={(e) => { take(e.target.files); e.target.value = ""; }} /></label>
          {mine && <p className="mt-3 text-sm"><b>{mine.name}</b>: {mine.files.length.toLocaleString("en-US")} files, {size(mine.files)}</p>}
          <p className="text-muted mt-2 text-xs">Nothing is copied until the other computer asks. Your browser may call this an upload; the files are only read here.</p>
        </Panel>
      )}>
        {role.current === "host" && mine && <p className="card p-4 text-sm">Sharing <b>{mine.name}</b> ({mine.files.length.toLocaleString("en-US")} files, {size(mine.files)}). Keep this page open while the other computer copies.</p>}
        {role.current === "guest" && !theirs && <p className="card p-4 text-sm" role="status">Waiting for the list of files…</p>}
        {role.current === "guest" && theirs && (
          <Panel title={`${theirs.name}: ${theirs.files.length.toLocaleString("en-US")} files, ${size(theirs.files)}`}>
            <div className="mb-2 flex flex-wrap gap-2">
              <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={() => setPicked(new Set(theirs.files.map((_, i) => i)))}>Select all</button>
              <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={() => setPicked(new Set())}>Select none</button>
            </div>
            <ul className="grid max-h-80 gap-1 overflow-auto">
              {theirs.files.slice(0, 1000).map(([path, bytes], i) => (
                <li key={i}><label className="flex cursor-pointer items-center gap-2 rounded-lg bg-[var(--surface-2)] px-3 py-1.5 text-sm"><input type="checkbox" disabled={busy} checked={picked.has(i)} onChange={(e) => setPicked((s) => { const next = new Set(s); if (e.target.checked) next.add(i); else next.delete(i); return next; })} /><span className="min-w-0 flex-1 break-all">{path}</span><span className="text-muted shrink-0">{formatBytes(bytes)}</span></label></li>
              ))}
            </ul>
            {theirs.files.length > 1000 && <p className="text-muted mt-2 text-xs">The first 1,000 are listed. “Select all” includes the rest.</p>}
            <div className="mt-3 flex flex-wrap gap-2">
              {canPick && <button type="button" className="btn btn-primary btn-lg" disabled={busy || !picked.size} onClick={() => receive(true)}>Save {picked.size} to a folder ({formatBytes(chosen)})</button>}
              <button type="button" className={`btn btn-lg ${canPick ? "btn-soft" : "btn-primary"}`} disabled={busy || !picked.size} onClick={() => receive(false)}>Download as ZIP</button>
            </div>
            <p className="text-muted mt-2 text-xs">Files already in the folder are kept; a new copy gets a number. Only take files from someone you trust.</p>
          </Panel>
        )}
        <Progress p={progress} />
        {note && <p className="font-semibold" role="status">{note}</p>}
      </Pairing>
      <ErrorNote>{error}</ErrorNote>
    </div>
  );
}
