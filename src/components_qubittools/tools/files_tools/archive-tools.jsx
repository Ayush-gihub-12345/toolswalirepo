"use client";

// 7z, RAR and other archives, opened and made by 7-Zip running in a worker.
import { useState } from "react";
import { Panel, ResultCard, Segmented } from "../../kit.jsx";
import { Fold } from "../excel_tools/shared.jsx";
import { Go, Out, Password, Pick, sample, usePicked, useResult } from "./file-tools.jsx";
import { gzip, makeTar, zipFiles } from "@/lib/qubit/files.js";
import { makeRar } from "@/lib/qubit/rar-sample.js";

const MAX = 500 * 1024 * 1024;

function seven(job) {
  return new Promise((resolve, reject) => {
    const worker = new Worker("/vendor/qubit/7z-worker.js");
    const end = (fn, value) => { worker.terminate(); fn(value); };
    worker.onmessage = (e) => (e.data.ok ? end(resolve, e.data.out) : end(reject, new Error(e.data.error)));
    worker.onerror = () => end(reject, new Error("Could not run 7-Zip. Check your connection and try again."));
    worker.postMessage(job);
  });
}
const fits = (p) => { if (p.total > MAX) throw new Error("7-Zip in a browser works up to 500 MB."); };
const make = (files, format, password) => seven({ op: "create", files: files.map(({ name, data }) => ({ name, data })), format, password });
const stem = (name) => name.replace(/(\.tar)?\.[^.]+$/i, "") || name;
const asType = (format) => (format === "7z" ? "application/x-7z-compressed" : "application/zip");
const sevenSample = async () => [{ name: "example.7z", data: await make(sample(), "7z") }];

/** An optional password; the files do not change when it does, so the result is cleared here. */
function Lock({ value, onChange, label }) {
  const [show, setShow] = useState(false);
  return (
    <Panel title={label}>
      <div className="grid gap-3">
        <Password value={value} onChange={onChange} show={show} />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} /> Show password</label>
      </div>
    </Panel>
  );
}

export function SevenZipCreator() {
  const p = usePicked(), r = useResult(p);
  const [password, setPassword] = useState("");
  return (
    <div className="grid gap-5">
      <Pick p={p} title="Drop the files to put in a 7z" />
      {p.files.length > 0 && (
        <>
          <Lock label="Password (optional)" value={password} onChange={(v) => { setPassword(v); r.clear(); }} />
          <Go r={r} label="Create 7z" onClick={() => r.run("Creating your 7z…", () => { fits(p); return make(p.files, "7z", password); })} />
          {r.result && <ResultCard title="Your 7z is ready" files={[{ name: "files.7z", blob: new Blob([r.result], { type: asType("7z") }) }]} onReset={r.clear} />}
        </>
      )}
    </div>
  );
}

function Extract({ title, accept, hint, example }) {
  const p = usePicked(true), r = useResult(p);
  const [password, setPassword] = useState("");
  return (
    <div className="grid gap-5">
      <Pick p={p} title={title} accept={accept} hint={hint} example={example} />
      {p.files.length > 0 && (
        <>
          <Lock label="Password, if it has one" value={password} onChange={(v) => { setPassword(v); r.clear(); }} />
          <Go r={r} label="Extract all" onClick={() => r.run("Extracting…", () => { fits(p); return seven({ op: "extract", archive: p.files[0].data, password }); })} />
          {r.result && (
            <Fold what="files">
              <Out r={r} made={r.result} title={`${r.result.length} ${r.result.length === 1 ? "file" : "files"} extracted`} note={r.result.length > 500 ? "Only the first 500 are listed." : undefined} />
            </Fold>
          )}
        </>
      )}
    </div>
  );
}

export const SevenZipExtractor = () => <Extract title="Drop a 7z file to extract it" accept=".7z,.001" hint=".7z files" example={sevenSample} />;
export const RarExtractor = () => <Extract title="Drop a RAR file to extract it" accept=".rar" hint=".rar files" example={async () => [{ name: "example.rar", data: makeRar(sample()) }]} />;
export const ArchiveExtractor = () => <Extract title="Drop any archive to extract it" hint="7z, RAR, ZIP, TAR, GZ, XZ, BZ2 and more" example={async () => [{ name: "example.tar.gz", data: await gzip(makeTar(sample())) }]} />;

export function ArchiveConverter() {
  const p = usePicked(true), r = useResult(p);
  const [to, setTo] = useState("zip");
  return (
    <div className="grid gap-5">
      <Pick p={p} title="Drop a 7z, RAR, ZIP or TAR to convert it" hint="Any archive" example={async () => [{ name: "example.zip", data: await zipFiles(sample()) }]} onExample={() => setTo("7z")} />
      {p.files.length > 0 && (
        <>
          <Panel title="Convert to"><Segmented label="Format" value={to} onChange={(v) => { setTo(v); r.clear(); }} options={[{ value: "zip", label: "ZIP" }, { value: "7z", label: "7z" }]} /></Panel>
          <Go r={r} label="Convert" onClick={() => r.run("Converting…", async () => { fits(p); return { to, data: await make(await seven({ op: "extract", archive: p.files[0].data }), to) }; })} />
          {r.result && <ResultCard title="Your new archive is ready" files={[{ name: `${stem(p.files[0].name)}.${r.result.to}`, blob: new Blob([r.result.data], { type: asType(r.result.to) }) }]} onReset={r.clear} />}
        </>
      )}
    </div>
  );
}
