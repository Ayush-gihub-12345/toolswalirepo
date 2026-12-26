"use client";

// ZIP, GZIP, TAR, encryption, splitting, duplicates, renaming and file types. Each screen says where the work happens,
// how much memory the files take and how long the work takes.
import { useEffect, useRef, useState } from "react";
import { CopyButton, Dropzone, ErrorNote, Field, Panel, ResultCard, Segmented, Toggle, textareaCls } from "../../kit.jsx";
import { saveBlob, uid } from "../../utils.js";
import { formatBytes } from "@/lib/qubit/image-math.js";
import { Fold } from "../excel_tools/shared.jsx";
import { Done, Working, useTimed } from "../word_tools/fx.jsx";
import { CHECKSUMS, baseName, checksum, decryptFile, duplicates, editZip, encryptFile, fileType, gunzip, gzip, join, listZip, makeTar, mergeZips, partsOrder, readTar, renameFiles, splitBytes, splitZip, uniqueNames, unpack, zipFiles } from "@/lib/qubit/files.js";

const enc = new TextEncoder(), dec = new TextDecoder();
const MB = 1024 * 1024;
const blob = (data, type = "application/octet-stream") => new Blob([data], { type });
const zipBlob = (data) => blob(data, "application/zip");
const stemOf = (name) => name.replace(/\.[^.]+$/, "") || name;
const onPhone = () => /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const LIMITS = { mobile: { warn: 200 * MB, max: 600 * MB }, computer: { warn: 800 * MB, max: 1900 * MB } };

// Small files made on the spot for "Load example".
const PNG = "iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAEklEQVR4nGMQL/bEihiGlgQA+SBDgRsqzUsAAAAASUVORK5CYII=";
export const sample = () => [
  { name: "notes.txt", data: enc.encode("Meeting notes\n".repeat(40)) },
  { name: "sales.csv", data: enc.encode("month,sales\nJan,120\nFeb,140\nMar,165\n") },
  { name: "square.png", data: Uint8Array.from(atob(PNG), (c) => c.charCodeAt(0)) },
];
const entry = (f) => ({ id: uid(), name: f.name, data: f.data, date: f.date || new Date() });

/** The files chosen for a tool, read into memory. */
export function usePicked(single = false) {
  const [files, setFiles] = useState([]);
  const job = useTimed();
  const [kind, setKind] = useState("computer");
  useEffect(() => { setKind(onPhone() ? "mobile" : "computer"); }, []);
  const total = files.reduce((n, f) => n + f.data.length, 0);
  const add = async (list) => {
    const read = await job.run("Reading your files…", async () => {
      const max = LIMITS[kind].max;
      if (list.reduce((n, f) => n + f.size, single ? 0 : total) > max) throw new Error(`That is more than ${formatBytes(max)}, which would likely freeze this ${kind}. Use smaller or fewer files.`);
      const out = [];
      for (const f of list) out.push(entry({ name: f.name, data: new Uint8Array(await f.arrayBuffer()), date: new Date(f.lastModified) }));
      return out;
    });
    if (read) setFiles((old) => (single ? read.slice(0, 1) : [...old, ...read]));
  };
  const set = (list) => { setFiles(list.map(entry)); job.reset(); };
  return { files, add, set, total, kind, job, single, remove: (id) => setFiles((l) => l.filter((f) => f.id !== id)), clear: () => { setFiles([]); job.reset(); } };
}

/** Seconds counting up while work runs. */
function Busy({ label, bar }) {
  const [s, setS] = useState(0);
  useEffect(() => {
    const start = performance.now();
    const t = setInterval(() => setS((performance.now() - start) / 1000), 200);
    return () => clearInterval(t);
  }, []);
  return <Working label={`${label} ${s.toFixed(1)} s`} bar={bar} />;
}

/** Where the work happens and what it is using. */
function Info({ p }) {
  return (
    <div className="card grid gap-1 p-4 text-sm" role="note">
      <b>This work happens on your {p.kind}. Your files stay on this device.</b>
      <p className="text-muted">
        {p.files.length ? `${p.files.length} ${p.files.length === 1 ? "file" : "files"} using ${formatBytes(p.total)} of memory.` : "No files added yet."}
      </p>
      {p.total > LIMITS[p.kind].warn && <p className="font-semibold">These files are big for a {p.kind}. It may be slow, so keep this tab open.</p>}
    </div>
  );
}

export function Pick({ p, title, accept, hint = "Any file", example, onExample, list = true }) {
  const load = async () => { p.set(await (example ? example() : p.single ? sample().slice(0, 1) : sample())); onExample?.(); };
  const full = p.single && p.files.length > 0;
  return (
    <>
      <Info p={p} />
      {!full && <Dropzone multiple={!p.single} accept={accept} onFiles={p.add} title={title} hint={hint} icon="layers" compact={p.files.length > 0} />}
      {p.job.busy && <Busy label="Uploading and reading…" bar />}
      <ErrorNote>{p.job.error}</ErrorNote>
      {!p.files.length && <div><button type="button" className="btn btn-soft" data-example onClick={load}>Load example</button></div>}
      {p.files.length > 0 && (
        <>
          {p.job.took !== null && <Done ms={p.job.took} label="Files ready" />}
          <div><button type="button" className="btn btn-ghost btn-sm" onClick={p.clear}>{p.files.length === 1 ? "Remove file" : "Remove all files"}</button></div>
          {list && (
            <Fold>
              <ul className="card grid divide-y divide-[var(--line)] p-3" aria-label="Chosen files">
                {p.files.slice(0, 200).map((f) => (
                  <li key={f.id} className="flex items-center gap-3 py-2 text-sm">
                    <span className="min-w-0 flex-1 truncate font-semibold">{f.name}</span>
                    <span className="text-muted text-xs">{formatBytes(f.data.length)}</span>
                    <button type="button" className="btn btn-ghost btn-sm" aria-label={`Remove ${f.name}`} onClick={() => p.remove(f.id)}>✕</button>
                  </li>
                ))}
              </ul>
            </Fold>
          )}
        </>
      )}
    </>
  );
}

/** The result of one job, dropped when the files change. */
export function useResult(p) {
  const job = useTimed();
  const [result, setResult] = useState(null);
  const clear = () => { setResult(null); job.reset(); };
  useEffect(clear, [p.files]); // eslint-disable-line react-hooks/exhaustive-deps
  const run = async (label, fn) => {
    setResult(null);
    const out = await job.run(label, fn);
    if (out !== undefined) setResult(out);
  };
  return { job, result, run, clear };
}

export function Go({ r, label, onClick, disabled }) {
  return (
    <>
      <div><button type="button" className="btn btn-primary btn-lg" disabled={disabled || !!r.job.busy} onClick={onClick}>{label}</button></div>
      {r.job.busy && <Busy label={r.job.busy} />}
      <ErrorNote>{r.job.error}</ErrorNote>
      {r.job.took !== null && <Done ms={r.job.took} />}
    </>
  );
}
/** Files to download; `made` is [{ name, data }]. */
export function Out({ r, made, title, note, type }) {
  const names = uniqueNames(made.map((f) => f.name));
  return <ResultCard title={title} note={note} files={made.slice(0, 500).map((f, i) => ({ name: names[i], blob: blob(f.data, type) }))} onReset={r.clear} />;
}
const Table = ({ head, rows, label }) => (
  <div className="card overflow-x-auto p-3">
    <table className="w-full text-sm" aria-label={label}>
      <thead><tr>{head.map((h) => <th key={h} className="px-2 py-1 text-left">{h}</th>)}</tr></thead>
      <tbody>{rows.map((row, i) => <tr key={i} className="border-t border-[var(--line)]">{row.map((c, k) => <td key={k} className="px-2 py-1 break-all">{c}</td>)}</tr>)}</tbody>
    </table>
  </div>
);
const zipSample = async () => [{ name: "example.zip", data: await zipFiles(sample()) }];

export function ZipCreator() {
  const p = usePicked(), r = useResult(p);
  const [name, setName] = useState("files"), [compress, setCompress] = useState(true);
  return (
    <div className="grid gap-5">
      <Pick p={p} title="Drop the files to put in a ZIP" />
      {p.files.length > 0 && (
        <>
          <Panel title="ZIP options">
            <div className="grid gap-4">
              <Field label="ZIP name"><input className="input" aria-label="ZIP name" value={name} onChange={(e) => { setName(e.target.value); r.clear(); }} /></Field>
              <Toggle checked={compress} onChange={(v) => { setCompress(v); r.clear(); }}>Compress the files</Toggle>
            </div>
          </Panel>
          <Go r={r} label="Create ZIP" onClick={() => r.run("Creating your ZIP…", () => zipFiles(p.files, { compress }))} />
          {r.result && <ResultCard title="Your ZIP is ready" note={`${formatBytes(p.total)} became ${formatBytes(r.result.length)}.`} files={[{ name: `${baseName(name.trim()) || "files"}.zip`, blob: zipBlob(r.result) }]} onReset={r.clear} />}
        </>
      )}
    </div>
  );
}

/** The list of what one ZIP holds, or why it cannot be read. */
function useListing(p) {
  const file = p.files[0];
  if (!file) return {};
  try { return { list: listZip(file.data).filter((e) => !e.folder) }; } catch (e) { return { error: e.message }; }
}
const ZIP_PICK = { accept: ".zip,.docx,.xlsx,.pptx,.jar,.apk,.epub", hint: ".zip files", example: zipSample };

export function ZipExtractor() {
  const p = usePicked(true), r = useResult(p), z = useListing(p);
  return (
    <div className="grid gap-5">
      <Pick p={p} title="Drop a ZIP to extract it" list={false} {...ZIP_PICK} />
      <ErrorNote>{z.error}</ErrorNote>
      {z.list && (
        <>
          <Fold><Table label="Files in the ZIP" head={["File", "Size"]} rows={z.list.slice(0, 500).map((e) => [e.name, formatBytes(e.size)])} /></Fold>
          <Go r={r} label="Extract all" onClick={() => r.run("Extracting…", async () => {
            if (z.list.reduce((n, e) => n + e.size, 0) > LIMITS[p.kind].max) throw new Error(`This ZIP unpacks to more than this ${p.kind} can hold.`);
            const out = [];
            for (const e of z.list) out.push({ name: e.name, data: await unpack(e) });
            return out;
          })} />
          {r.result && <Out r={r} made={r.result} title={`${r.result.length} ${r.result.length === 1 ? "file" : "files"} extracted`} note={r.result.length > 500 ? "Only the first 500 are listed." : undefined} />}
        </>
      )}
    </div>
  );
}

export function ZipViewer() {
  const p = usePicked(true), z = useListing(p);
  const [seen, setSeen] = useState(null);
  const url = useRef("");
  useEffect(() => { setSeen(null); return () => URL.revokeObjectURL(url.current); }, [p.files]);
  const open = async (e) => {
    try {
      if (e.size > 5 * MB) throw new Error("Files over 5 MB are not previewed. Use ZIP Extractor to save it.");
      const data = await unpack(e);
      URL.revokeObjectURL(url.current);
      if (/\.(png|jpe?g|gif|webp|bmp)$/i.test(e.name)) { url.current = URL.createObjectURL(blob(data, "image/*")); setSeen({ name: e.name, image: url.current }); }
      else if (!data.subarray(0, 4096).includes(0)) setSeen({ name: e.name, text: dec.decode(data.subarray(0, 100000)) });
      else throw new Error("This kind of file cannot be previewed.");
    } catch (err) { setSeen({ name: e.name, error: err.message }); }
  };
  return (
    <div className="grid gap-5">
      <Pick p={p} title="Drop a ZIP to look inside" list={false} {...ZIP_PICK} />
      <ErrorNote>{z.error}</ErrorNote>
      {z.list && (
        <>
          <p className="font-semibold" role="status">{z.list.length} files, {formatBytes(z.list.reduce((n, e) => n + e.size, 0))} unpacked, {formatBytes(p.total)} as a ZIP.</p>
          <Fold>
            <Table label="Files in the ZIP" head={["File", "Size", "In ZIP", "Changed", ""]} rows={z.list.slice(0, 500).map((e) => [e.name + (e.locked ? " 🔒" : ""), formatBytes(e.size), formatBytes(e.packedSize), e.date.toLocaleDateString(), <button key="v" type="button" className="btn btn-ghost btn-sm" aria-label={`View ${e.name}`} onClick={() => open(e)}>View</button>])} />
          </Fold>
          {seen && (
            <Panel title={seen.name}>
              <ErrorNote>{seen.error}</ErrorNote>
              {seen.image && <img src={seen.image} alt={seen.name} className="max-h-96 rounded" />}
              {seen.text !== undefined && <pre className="max-h-96 overflow-auto whitespace-pre-wrap text-sm">{seen.text}</pre>}
            </Panel>
          )}
        </>
      )}
    </div>
  );
}

export function ZipEditor() {
  const p = usePicked(true), r = useResult(p), z = useListing(p);
  const more = usePicked();
  const [gone, setGone] = useState(new Set());
  useEffect(() => { setGone(new Set()); more.clear(); }, [p.files]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(r.clear, [more.files]); // eslint-disable-line react-hooks/exhaustive-deps
  const toggle = (name) => { setGone((s) => { const n = new Set(s); if (!n.delete(name)) n.add(name); return n; }); r.clear(); };
  return (
    <div className="grid gap-5">
      <Pick p={p} title="Drop a ZIP to change it" list={false} {...ZIP_PICK} />
      <ErrorNote>{z.error}</ErrorNote>
      {z.list && (
        <>
          <Fold><Table label="Files in the ZIP" head={["Remove", "File", "Size"]} rows={z.list.slice(0, 500).map((e) => [<input key="c" type="checkbox" aria-label={`Remove ${e.name}`} checked={gone.has(e.name)} onChange={() => toggle(e.name)} />, e.name, formatBytes(e.size)])} /></Fold>
          <Dropzone onFiles={more.add} title="Drop files to add" hint="A file with the same name replaces the old one" icon="layers" compact />
          {more.files.length > 0 && <p className="text-sm">Adding: {more.files.map((f) => f.name).join(", ")} <button type="button" className="btn btn-ghost btn-sm" onClick={more.clear}>Undo</button></p>}
          <Go r={r} label="Save ZIP" disabled={!gone.size && !more.files.length} onClick={() => r.run("Saving your ZIP…", () => editZip(p.files[0].data, { remove: gone, add: more.files }))} />
          {r.result && <ResultCard title="Your new ZIP is ready" files={[{ name: `${stemOf(p.files[0].name)}-changed.zip`, blob: zipBlob(r.result) }]} onReset={r.clear} />}
        </>
      )}
    </div>
  );
}

export function ZipMerge() {
  const p = usePicked(), r = useResult(p);
  return (
    <div className="grid gap-5">
      <Pick p={p} title="Drop the ZIP files to join" accept=".zip" hint=".zip files" example={async () => [{ name: "first.zip", data: await zipFiles(sample().slice(0, 2)) }, { name: "second.zip", data: await zipFiles(sample().slice(2)) }]} />
      {p.files.length > 0 && <Go r={r} label={p.files.length < 2 ? "Add one more ZIP" : "Merge ZIPs"} disabled={p.files.length < 2} onClick={() => r.run("Merging…", () => mergeZips(p.files.map((f) => f.data)))} />}
      {r.result && <ResultCard title="Your merged ZIP is ready" files={[{ name: "merged.zip", blob: zipBlob(r.result) }]} onReset={r.clear} />}
    </div>
  );
}

function Size({ value, unit, onChange }) {
  return (
    <div className="flex flex-wrap items-end gap-3">
      <Field label="Largest size of each part"><input className="input" type="number" min="1" aria-label="Part size" value={value} onChange={(e) => onChange(e.target.value, unit)} /></Field>
      <Segmented label="Unit" value={unit} onChange={(u) => onChange(value, u)} options={[{ value: "B", label: "bytes" }, { value: "KB", label: "KB" }, { value: "MB", label: "MB" }]} />
    </div>
  );
}
const UNIT = { B: 1, KB: 1024, MB };

export function ZipSplitter() {
  const p = usePicked(true), r = useResult(p);
  const [size, setSize] = useState(["10", "MB"]);
  return (
    <div className="grid gap-5">
      <Pick p={p} title="Drop a ZIP to split into smaller ZIPs" accept=".zip" hint=".zip files" example={zipSample} onExample={() => setSize(["250", "B"])} />
      {p.files.length > 0 && (
        <>
          <Panel title="Part size"><Size value={size[0]} unit={size[1]} onChange={(v, u) => { setSize([v, u]); r.clear(); }} /></Panel>
          <Go r={r} label="Split ZIP" onClick={() => r.run("Splitting…", () => splitZip(p.files[0].data, Number(size[0]) * UNIT[size[1]]))} />
          {r.result && <Out r={r} title={`${r.result.length} smaller ZIPs`} note="Each one opens on its own. A single file larger than the limit gets a ZIP to itself." type="application/zip" made={r.result.map((data, i) => ({ name: `${stemOf(p.files[0].name)}-${i + 1}.zip`, data }))} />}
        </>
      )}
    </div>
  );
}

export function GzipCompress() {
  const p = usePicked(), r = useResult(p);
  return (
    <div className="grid gap-5">
      <Pick p={p} title="Drop files to compress with GZIP" />
      {p.files.length > 0 && <Go r={r} label="Compress" onClick={() => r.run("Compressing…", async () => { const out = []; for (const f of p.files) out.push({ name: `${f.name}.gz`, data: await gzip(f.data) }); return out; })} />}
      {r.result && <Out r={r} made={r.result} title="Compressed files" note={`${formatBytes(p.total)} became ${formatBytes(r.result.reduce((n, f) => n + f.data.length, 0))}.`} />}
    </div>
  );
}

export function GzipDecompress() {
  const p = usePicked(), r = useResult(p);
  return (
    <div className="grid gap-5">
      <Pick p={p} title="Drop .gz files to decompress" accept=".gz,.tgz" hint=".gz files" example={async () => [{ name: "notes.txt.gz", data: await gzip(sample()[0].data) }]} />
      {p.files.length > 0 && <Go r={r} label="Decompress" onClick={() => r.run("Decompressing…", async () => { const out = []; for (const f of p.files) out.push({ name: f.name.replace(/\.tgz$/i, ".tar").replace(/\.gz$/i, "") || "file", data: await gunzip(f.data, LIMITS[p.kind].max) }); return out; })} />}
      {r.result && <Out r={r} made={r.result} title="Decompressed files" />}
    </div>
  );
}

export function TarExtractor() {
  const p = usePicked(true), r = useResult(p);
  return (
    <div className="grid gap-5">
      <Pick p={p} title="Drop a .tar or .tar.gz to extract it" accept=".tar,.gz,.tgz" hint=".tar, .tar.gz or .tgz" example={async () => [{ name: "example.tar.gz", data: await gzip(makeTar(sample())) }]} />
      {p.files.length > 0 && <Go r={r} label="Extract all" onClick={() => r.run("Extracting…", () => readTar(p.files[0].data))} />}
      {r.result && <Out r={r} made={r.result} title={`${r.result.length} files extracted`} />}
    </div>
  );
}

export function Password({ value, onChange, show, label = "Password" }) {
  return <Field label={label}><input className="input" type={show ? "text" : "password"} autoComplete="off" aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} /></Field>;
}

export function FileEncryptor() {
  const p = usePicked(), r = useResult(p);
  const [pass, setPass] = useState(""), [again, setAgain] = useState(""), [show, setShow] = useState(false);
  const edit = (set) => (v) => { set(v); r.clear(); };
  return (
    <div className="grid gap-5">
      <Pick p={p} title="Drop files to lock with a password" onExample={() => { setPass("example123"); setAgain("example123"); setShow(true); }} />
      {p.files.length > 0 && (
        <>
          <Panel title="Password">
            <div className="grid gap-4">
              <Password value={pass} onChange={edit(setPass)} show={show} />
              <Password value={again} onChange={edit(setAgain)} show={show} label="Type it again" />
              <Toggle checked={show} onChange={setShow}>Show password</Toggle>
              <p className="text-muted text-sm">At least 8 characters. A forgotten password cannot be recovered. Locked files open only with File Decryptor.</p>
            </div>
          </Panel>
          <Go r={r} label="Encrypt" onClick={() => r.run("Encrypting…", async () => {
            if (pass !== again) throw new Error("The two passwords are different.");
            const out = [];
            for (const f of p.files) out.push({ name: `${f.name}.qtenc`, data: await encryptFile(f.name, f.data, pass) });
            return out;
          })} />
          {r.result && <Out r={r} made={r.result} title="Locked files" />}
        </>
      )}
    </div>
  );
}

export function FileDecryptor() {
  const p = usePicked(), r = useResult(p);
  const [pass, setPass] = useState(""), [show, setShow] = useState(false);
  return (
    <div className="grid gap-5">
      <Pick p={p} title="Drop locked .qtenc files" accept=".qtenc" hint=".qtenc files from File Encryptor" example={async () => [{ name: "notes.txt.qtenc", data: await encryptFile("notes.txt", sample()[0].data, "example123") }]} onExample={() => { setPass("example123"); setShow(true); }} />
      {p.files.length > 0 && (
        <>
          <Panel title="Password">
            <div className="grid gap-4">
              <Password value={pass} onChange={(v) => { setPass(v); r.clear(); }} show={show} />
              <Toggle checked={show} onChange={setShow}>Show password</Toggle>
            </div>
          </Panel>
          <Go r={r} label="Decrypt" onClick={() => r.run("Decrypting…", async () => { const out = []; for (const f of p.files) out.push(await decryptFile(f.data, pass)); return out; })} />
          {r.result && <Out r={r} made={r.result} title="Unlocked files" />}
        </>
      )}
    </div>
  );
}

export function FileChecksum() {
  const p = usePicked(), r = useResult(p);
  const [algorithm, setAlgorithm] = useState("SHA-256"), [expected, setExpected] = useState("");
  const want = expected.trim().toLowerCase();
  return (
    <div className="grid gap-5">
      <Pick p={p} title="Drop files to get their checksums" />
      {p.files.length > 0 && (
        <>
          <Panel title="Checksum">
            <div className="grid gap-4">
              <Segmented label="Type" value={algorithm} onChange={(v) => { setAlgorithm(v); r.clear(); }} options={CHECKSUMS.map((a) => ({ value: a, label: a }))} />
              <Field label="Compare with (optional)"><input className="input" aria-label="Compare with" value={expected} onChange={(e) => setExpected(e.target.value)} /></Field>
            </div>
          </Panel>
          <Go r={r} label="Get checksum" onClick={() => r.run("Working it out…", async () => { const out = []; for (const f of p.files) out.push([f.name, await checksum(f.data, algorithm)]); return out; })} />
          {r.result && (
            <>
              {want && <p className="font-semibold" role="status">{r.result.some(([, h]) => h === want) ? "✅ Matches." : "❌ Does not match."}</p>}
              <Table label="Checksums" head={["File", algorithm, ""]} rows={r.result.map(([name, hash]) => [name, hash, <CopyButton key="c" text={hash} />])} />
            </>
          )}
        </>
      )}
    </div>
  );
}

export function FileSplitter() {
  const p = usePicked(true), r = useResult(p);
  const [size, setSize] = useState(["10", "MB"]);
  return (
    <div className="grid gap-5">
      <Pick p={p} title="Drop a file to cut into parts" onExample={() => setSize(["200", "B"])} />
      {p.files.length > 0 && (
        <>
          <Panel title="Part size"><Size value={size[0]} unit={size[1]} onChange={(v, u) => { setSize([v, u]); r.clear(); }} /></Panel>
          <Go r={r} label="Split file" onClick={() => r.run("Splitting…", () => splitBytes(p.files[0].name, p.files[0].data, Math.floor(Number(size[0]) * UNIT[size[1]])))} />
          {r.result && <Out r={r} made={r.result} title={`${r.result.length} parts`} note="Keep all of them. File Joiner puts them back together." />}
        </>
      )}
    </div>
  );
}

export function FileJoiner() {
  const p = usePicked(), r = useResult(p);
  return (
    <div className="grid gap-5">
      <Pick p={p} title="Drop all the parts" hint="Files ending .part001, .part002 …" example={() => splitBytes("notes.txt", sample()[0].data, 200)} />
      {p.files.length > 0 && <Go r={r} label="Join parts" onClick={() => r.run("Joining…", () => { const set = partsOrder(p.files.map((f) => f.name)); return { name: set.name, data: join(set.order.map((i) => p.files[i].data)) }; })} />}
      {r.result && <Out r={r} made={[r.result]} title="Your file is whole again" />}
    </div>
  );
}

export function DuplicateFinder() {
  const p = usePicked(), r = useResult(p);
  return (
    <div className="grid gap-5">
      <Pick p={p} title="Drop files to find the copies" example={() => [...sample(), { name: "notes copy.txt", data: sample()[0].data }]} />
      {p.files.length > 0 && <Go r={r} label="Find duplicates" disabled={p.files.length < 2} onClick={() => r.run("Comparing…", () => duplicates(p.files))} />}
      {r.result && (r.result.length ? (
        <>
          <p className="font-semibold" role="status">{r.result.length} {r.result.length === 1 ? "set" : "sets"} of identical files.</p>
          <Table label="Duplicates" head={["Set", "Files with the same contents", "Size each"]} rows={r.result.map((g, i) => [i + 1, g.map((k) => p.files[k].name).join(", "), formatBytes(p.files[g[0]].data.length)])} />
          <div><button type="button" className="btn btn-soft" onClick={async () => { const extra = new Set(r.result.flatMap((g) => g.slice(1))); saveBlob(zipBlob(await zipFiles(p.files.filter((_, i) => !extra.has(i)))), "without-duplicates.zip"); }}>Download one copy of each (ZIP)</button></div>
        </>
      ) : <p className="card p-4 text-sm" role="status">No two files are the same.</p>)}
    </div>
  );
}

export function BulkRename() {
  const p = usePicked(), r = useResult(p);
  const [o, setO] = useState({ pattern: "{name}", find: "", replace: "", start: 1, letters: "keep" });
  const set = (patch) => { setO((x) => ({ ...x, ...patch })); r.clear(); };
  const names = renameFiles(p.files.map((f) => f.name), { ...o, date: new Date().toISOString().slice(0, 10) });
  const text = (key, label) => <Field label={label}><input className="input" aria-label={label} value={o[key]} onChange={(e) => set({ [key]: e.target.value })} /></Field>;
  return (
    <div className="grid gap-5">
      <Pick p={p} title="Drop the files to rename" list={false} onExample={() => set({ pattern: "report-{n}" })} />
      {p.files.length > 0 && (
        <>
          <Panel title="New names">
            <div className="grid gap-4">
              <Field label="Pattern" hint="{name} is the old name, {n} a number, {date} today."><input className="input" aria-label="Pattern" value={o.pattern} onChange={(e) => set({ pattern: e.target.value })} /></Field>
              {text("find", "Find in the old name")}
              {text("replace", "Replace with")}
              {text("start", "First number")}
              <Segmented label="Letters" value={o.letters} onChange={(letters) => set({ letters })} options={[{ value: "keep", label: "As they are" }, { value: "lower", label: "lower" }, { value: "upper", label: "UPPER" }]} />
            </div>
          </Panel>
          <Fold><Table label="Old and new names" head={["Old name", "New name"]} rows={p.files.slice(0, 500).map((f, i) => [f.name, names[i]])} /></Fold>
          <Go r={r} label="Rename and download ZIP" onClick={() => r.run("Renaming…", () => zipFiles(p.files.map((f, i) => ({ name: names[i], data: f.data }))))} />
          {r.result && <ResultCard title="Your renamed files are ready" files={[{ name: "renamed.zip", blob: zipBlob(r.result) }]} onReset={r.clear} />}
        </>
      )}
    </div>
  );
}

export function FileTypeChecker() {
  const p = usePicked();
  const found = p.files.map((f) => ({ f, t: fileType(f.name, f.data) }));
  return (
    <div className="grid gap-5">
      <Pick p={p} title="Drop files to see what they really are" list={false} example={() => [...sample(), { name: "holiday.txt", data: sample()[2].data }]} />
      {found.length > 0 && (
        <Fold what="results">
          <Table label="File types" head={["File", "Size", "Really is", "Name ending"]} rows={found.map(({ f, t }) => [f.name, formatBytes(f.data.length), t.type, t.matches ? "Fits" : `Does not fit. Usually .${t.usual}`])} />
        </Fold>
      )}
    </div>
  );
}

const toBase64 = (data) => {
  const chunks = [];
  for (let i = 0; i < data.length; i += 0x8000) chunks.push(String.fromCharCode(...data.subarray(i, i + 0x8000)));
  return btoa(chunks.join(""));
};
function fromBase64(text) {
  const clean = text.replace(/^data:[^,]*,/, "").replace(/\s+/g, "");
  if (!clean) throw new Error("Paste some Base64 first.");
  try { return Uint8Array.from(atob(clean), (c) => c.charCodeAt(0)); } catch { throw new Error("This is not valid Base64."); }
}

export function FileBase64() {
  const [mode, setMode] = useState("encode");
  const p = usePicked(true), r = useResult(p);
  const [text, setText] = useState(""), [name, setName] = useState("file.bin");
  const edit = (v) => { setText(v); r.clear(); };
  return (
    <div className="grid gap-5">
      <Segmented label="Direction" value={mode} onChange={(v) => { setMode(v); p.clear(); edit(""); }} options={[{ value: "encode", label: "File to Base64" }, { value: "decode", label: "Base64 to file" }]} />
      {mode === "encode" ? (
        <>
          <Pick p={p} title="Drop a file to turn into Base64" />
          {p.files.length > 0 && <Go r={r} label="Convert" onClick={() => r.run("Converting…", () => { if (p.total > 20 * MB) throw new Error("Use a file of up to 20 MB."); return toBase64(p.files[0].data); })} />}
          {typeof r.result === "string" && (
            <>
              <Fold><textarea className={textareaCls} readOnly aria-label="Base64" value={r.result.slice(0, 200000)} /></Fold>
              <div className="flex gap-2"><CopyButton text={r.result} label="Copy Base64" /></div>
              <Out r={r} title="Base64 as a text file" made={[{ name: `${p.files[0].name}.base64.txt`, data: r.result }]} />
            </>
          )}
        </>
      ) : (
        <>
          <Info p={p} />
          <Field label="Base64"><textarea className={textareaCls} aria-label="Base64" value={text} onChange={(e) => edit(e.target.value)} spellCheck={false} /></Field>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-soft btn-sm" data-example onClick={() => { edit(toBase64(enc.encode("Hello from QubitTools\n"))); setName("hello.txt"); }}>Load example</button>
            <button type="button" className="btn btn-ghost btn-sm" disabled={!text} onClick={() => edit("")}>Remove</button>
          </div>
          <Field label="File name"><input className="input" aria-label="File name" value={name} onChange={(e) => { setName(e.target.value); r.clear(); }} /></Field>
          <Go r={r} label="Make file" disabled={!text.trim()} onClick={() => r.run("Converting…", () => ({ name: baseName(name) || "file.bin", data: fromBase64(text) }))} />
          {r.result?.data && <Out r={r} title="Your file is ready" made={[r.result]} />}
        </>
      )}
    </div>
  );
}
