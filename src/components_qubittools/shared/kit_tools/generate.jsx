"use client";

import { useState } from "react";
import { FIELDS, PICKS, barcode, BARCODES, fake, tile } from "@/lib/qubit-kits/gen.js";
import { CopyButton, ErrorNote, Field, Panel, Segmented, Slider } from "../../kit.jsx";
import { Code, Num } from "./facts.jsx";
import { savePng, saveText } from "./output.js";

/** A fair whole number from lo to hi, from the browser's secure source. */
const rand = (lo, hi) => {
  const n = hi - lo + 1, limit = Math.floor(4294967296 / n) * n, a = new Uint32Array(1);
  do crypto.getRandomValues(a); while (a[0] >= limit);
  return lo + (a[0] % n);
};

export function Pick({ p }) {
  const list = PICKS.find((x) => x.what === p.what).list;
  const [n, setN] = useState("1"), [got, setGot] = useState([]);
  const draw = () => {
    const pool = [...list], out = [];
    for (let i = Math.min(Math.max(1, Math.floor(Number(n)) || 1), list.length); i > 0; i--) out.push(pool.splice(rand(0, pool.length - 1), 1)[0]);
    setGot(out);
  };
  return (
    <div className="grid gap-5">
      <div className="max-w-[12rem]"><Num label="How many" value={n} onChange={setN} min="1" step="1" /></div>
      <div><button type="button" className="btn btn-primary btn-lg" onClick={draw}>Pick at random</button></div>
      {got.length > 0 && <Panel title="Your pick" out><ul className="grid gap-1 text-xl font-bold" aria-live="polite">{got.map((x) => <li key={x}>{x}</li>)}</ul><div className="mt-3"><CopyButton text={got.join("\n")} /></div></Panel>}
      <details className="card p-4 text-sm"><summary className="cursor-pointer font-semibold">All {list.length} choices</summary><p className="text-muted mt-2">{list.join(" · ")}</p></details>
    </div>
  );
}

export function Fake({ p }) {
  const field = FIELDS.find((f) => f.id === p.field);
  const [n, setN] = useState("10"), [format, setFormat] = useState("lines"), [list, setList] = useState([]);
  const make = () => setList(Array.from({ length: Math.min(5000, Math.max(1, Math.floor(Number(n)) || 1)) }, () => fake(p.field, rand)));
  const key = p.field.replace(/-/g, "_");
  const text = format === "json" ? JSON.stringify(list.map((v) => ({ [key]: v })), null, 2) : format === "csv" ? [key, ...list.map((v) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v))].join("\n") : list.join("\n");
  return (
    <div className="grid gap-5">
      <div className="max-w-[12rem]"><Num label="How many" value={n} onChange={setN} min="1" step="1" /></div>
      <Segmented label="Format" value={format} onChange={setFormat} options={[{ value: "lines", label: "Lines" }, { value: "csv", label: "CSV" }, { value: "json", label: "JSON" }]} />
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-primary btn-lg" onClick={make}>Make {field.name.replace(/ \(.*\)/, "").toLowerCase()} values</button>
        {list.length > 0 && <button type="button" className="btn btn-soft btn-lg" onClick={() => saveText(text, `${p.field}.${format === "lines" ? "txt" : format}`)}>Download</button>}
      </div>
      {list.length > 0 && <Code title={`${list.length} made-up values`} text={text} />}
      <p className="text-muted text-sm">For testing only. Email and web addresses use reserved example domains.</p>
    </div>
  );
}

export function Pattern({ p, id }) {
  const [fg, setFg] = useState("#2563eb"), [bg, setBg] = useState("#eff6ff"), [size, setSize] = useState(40);
  const inner = `<rect width="${size}" height="${size}" fill="${bg}"/>${tile(p.kind, size, fg)}`;
  const one = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${inner}</svg>`;
  const full = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800"><defs><pattern id="t" width="${size}" height="${size}" patternUnits="userSpaceOnUse">${inner}</pattern></defs><rect width="1200" height="800" fill="url(#t)"/></svg>`;
  const css = `background: url("data:image/svg+xml,${encodeURIComponent(one)}") repeat;`;
  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <label className="flex items-center gap-2">Pattern <input type="color" value={fg} onChange={(e) => setFg(e.target.value)} /></label>
        <label className="flex items-center gap-2">Background <input type="color" value={bg} onChange={(e) => setBg(e.target.value)} /></label>
      </div>
      <Field label="Tile size"><Slider value={size} onChange={setSize} min={12} max={160} format={(v) => `${v} px`} /></Field>
      <div className="h-64 rounded-2xl border border-[var(--line)]" style={{ backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(one)}")` }} role="img" aria-label={`${p.kind} pattern preview`} />
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-primary" onClick={() => saveText(one, `${id}-tile.svg`, "image/svg+xml")}>Download SVG tile</button>
        <button type="button" className="btn btn-soft" onClick={() => savePng(full, `${id}.png`, 1200)}>Download PNG 1200 × 800</button>
        <CopyButton text={css} label="Copy CSS" />
      </div>
    </div>
  );
}

const SAMPLE = { "EAN-13": "590123412345", "UPC-A": "03600029145", "EAN-8": "9638507", "ITF-14": "0001234560001" };
export function Barcode({ p, id }) {
  const [value, setValue] = useState(""), code = barcode(p.kind, value || SAMPLE[p.kind]);
  const svg = code && (() => {
    const quiet = 11, w = code.bars.length + quiet * 2;
    const bars = [...code.bars.matchAll(/1+/g)].map((m) => `<rect x="${quiet + m.index}" y="6" width="${m[0].length}" height="50"/>`).join("");
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w * 3}" height="216" viewBox="0 0 ${w} 72" shape-rendering="crispEdges"><rect width="${w}" height="72" fill="#fff"/>${bars}<text x="${w / 2}" y="67" text-anchor="middle" font-size="10" font-family="monospace" letter-spacing="1">${code.text}</text></svg>`;
  })();
  return (
    <div className="grid gap-5">
      <Field label={`Your number: ${BARCODES[p.kind]} digits, the check digit is added`}><input className="input max-w-sm font-mono" inputMode="numeric" value={value} placeholder={SAMPLE[p.kind]} onChange={(e) => setValue(e.target.value)} /></Field>
      {!code && <ErrorNote>Enter exactly {BARCODES[p.kind]} digits, or {BARCODES[p.kind] + 1} with a correct check digit.</ErrorNote>}
      {code && (
        <>
          <div className="w-fit max-w-full overflow-x-auto rounded-2xl border border-[var(--line)] bg-white p-3" role="img" aria-label={`${p.kind} barcode ${code.text}`} dangerouslySetInnerHTML={{ __html: svg }} />
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-primary" onClick={() => savePng(svg, `${id}-${code.text}.png`, 1200)}>Download PNG</button>
            <button type="button" className="btn btn-soft" onClick={() => saveText(svg, `${id}-${code.text}.svg`, "image/svg+xml")}>Download SVG</button>
          </div>
        </>
      )}
      <p className="text-muted text-sm">To sell in shops, the number itself must be issued to you by GS1. Test the printed code with a scanner before a large run.</p>
    </div>
  );
}
