"use client";

// One format's page of sample files: what is ready to download, and a maker for any size. `files` are { name, size, note }.
import { useState } from "react";
import Icon from "@/components/Icon";
import { ActionBar, CopyButton, ErrorNote, Field, ResultCard, Segmented, useJob } from "../kit.jsx";
import { formatBytes } from "@/lib/qubit/image-math.js";
import { isTextKind, sizedFile } from "@/lib/qubit/sample-size.js";

const UNITS = { B: 1, KB: 1024, MB: 1024 * 1024 };
const EASY = [["100", "KB"], ["1", "MB"], ["5", "MB"], ["10", "MB"], ["50", "MB"]];

export function SizeMaker({ kinds, bases }) {
  const [ext, setExt] = useState(kinds[0].ext), [amount, setAmount] = useState("1"), [unit, setUnit] = useState("MB"), [out, setOut] = useState(null);
  const job = useJob();
  const make = () => job.run(async () => {
    setOut(null);
    const size = Number(amount) * UNITS[unit];
    let base = null;
    if (!isTextKind(ext) && ext !== "zip") {
      const r = await fetch(`/samples/${bases[ext]}`);
      if (!r.ok) throw new Error("The starting file did not load. Check your connection and try again.");
      base = new Uint8Array(await r.arrayBuffer());
    }
    const bytes = sizedFile(ext, size, base);
    setOut([{ name: `sample-${amount.trim()}${unit.toLowerCase()}.${ext}`, blob: new Blob([bytes]), extra: `${bytes.length.toLocaleString("en-US")} bytes` }]);
  });
  return (
    <div className="grid gap-5">
      {kinds.length > 1 && <Field label="Format"><select className="input" value={ext} onChange={(e) => { setExt(e.target.value); setOut(null); }}>{kinds.map((k) => <option key={k.ext} value={k.ext}>{k.label} (.{k.ext})</option>)}</select></Field>}
      <div className="flex flex-wrap items-end gap-3">
        <label className="grid gap-1.5 text-sm"><span className="font-semibold">Size</span><input className="input !w-32" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") make(); }} /></label>
        <Segmented label="Unit" value={unit} onChange={setUnit} options={Object.keys(UNITS).map((u) => ({ value: u, label: u === "B" ? "Bytes" : u }))} />
      </div>
      <div className="flex flex-wrap gap-2">{EASY.map(([a, u]) => <button key={a + u} type="button" className="pill" data-active={amount === a && unit === u} onClick={() => { setAmount(a); setUnit(u); }}>{a} {u}</button>)}</div>
      <ActionBar onClick={make} busy={job.busy}>Make file</ActionBar>
      <ErrorNote>{job.error}</ErrorNote>
      {out && <ResultCard files={out} />}
    </div>
  );
}

export default function SampleFiles({ format, files, sized, origin }) {
  const show = /^(jpg|jpeg|jfif|png|webp|gif|svg|bmp|avif|ico)$/.test(format.ext);
  return (
    <div className="grid gap-8">
      <ul className="grid divide-y divide-[var(--line)]">
        {files.map((f) => (
          <li key={f.name} className="flex flex-wrap items-center gap-x-4 gap-y-3 py-4 first:pt-0">
            {show && f.size < 400000 && <img src={`/samples/${f.name}`} alt="" loading="lazy" className="h-14 w-20 shrink-0 rounded-lg bg-[var(--surface-2)] object-contain" />}
            <span className="min-w-0 flex-1 basis-52"><span className="block break-all font-semibold">{f.name}</span><span className="text-muted text-sm">{formatBytes(f.size)}{f.note ? `, ${f.note}` : ""}</span></span>
            <span className="flex gap-2"><a href={`/samples/${f.name}`} download={f.name} className="btn btn-primary btn-sm"><Icon name="download" size={15} /> Download</a><CopyButton text={`${origin}/samples/${f.name}`} label="Copy link" /></span>
          </li>
        ))}
      </ul>
      {sized && <section className="grid gap-4 border-t border-[var(--line)] pt-6"><h2 className="text-lg font-bold">Make your own size</h2><SizeMaker kinds={[format]} bases={sized} /></section>}
    </div>
  );
}
