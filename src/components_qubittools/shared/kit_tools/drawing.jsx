"use client";

import { useMemo, useState } from "react";
import { drawPart, toDxf, toSvg } from "@/lib/qubit-kits/mech.js";
import { HOLES, SHAFTS, fit, limits } from "@/lib/qubit-kits/fits.js";
import { trim } from "@/lib/qubit-kits/make.js";
import { Field, Panel } from "../../kit.jsx";
import { Facts, Num } from "./facts.jsx";
import { printHtml, savePng, saveText } from "./output.js";

export function Drawing({ p, id }) {
  const [bore, setBore] = useState(""), [length, setLength] = useState("");
  const part = useMemo(() => drawPart({ ...p, ...(Number(bore) > 0 ? { bore: Number(bore) } : {}), ...(Number(length) > 0 ? { len: Number(length) } : {}) }), [p, bore, length]);
  const svg = useMemo(() => toSvg(part), [part]);
  return (
    <div className="grid gap-5">
      {(p.shape === "gear" || p.shape === "sprocket") && <div className="max-w-xs"><Num label="Bore diameter (mm)" value={bore} onChange={setBore} min="0" /></div>}
      {p.shape === "key" && <div className="max-w-xs"><Num label="Key length (mm)" value={length} onChange={setLength} min="0" /></div>}
      <div className="overflow-hidden rounded-2xl border border-[var(--line)] bg-white p-3" role="img" aria-label="Dimensioned drawing" dangerouslySetInnerHTML={{ __html: svg.replace(/ width="[^"]*" height="[^"]*"/, ' style="width:100%;height:auto;max-height:70vh"') }} />
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-primary" onClick={() => saveText(toDxf(part), `${id}.dxf`, "application/dxf")}>Download DXF</button>
        <button type="button" className="btn btn-soft" onClick={() => saveText(svg, `${id}.svg`, "image/svg+xml")}>Download SVG</button>
        <button type="button" className="btn btn-soft" onClick={() => savePng(svg, `${id}.png`, 2000)}>Download PNG</button>
        <button type="button" className="btn btn-soft" onClick={() => printHtml(svg.replace(/ width="[^"]*" height="[^"]*"/, ' style="width:100%;height:auto;max-height:260mm"'))}>Print</button>
      </div>
      <Panel title="Sizes"><Facts rows={part.table} /></Panel>
      {part.note && <p className="text-muted text-sm">{part.note}</p>}
      <p className="text-muted text-xs">The DXF is the outline at full size in millimetres, without dimensions, so it can go straight into CAD or CAM. Check important sizes against the current standard before making parts.</p>
    </div>
  );
}


/**
 * One spur gear drawing maker, in place of the 1,646 pages that were the same drawing with the module and the tooth
 * count already filled in. Everything those pages showed is here, and anything between them is here too: a module they
 * did not cover, or a tooth count past the hundred they stopped at.
 */
export function GearMaker({ id = "spur-gear" }) {
  const [m, setM] = useState("2");
  const [z, setZ] = useState("24");
  const [bore, setBore] = useState("");
  const mod = Math.min(50, Math.max(0.1, Number(m) || 1));
  const teeth = Math.min(400, Math.max(6, Math.round(Number(z) || 24)));
  const part = useMemo(() => drawPart({ shape: "gear", m: mod, z: teeth, ...(Number(bore) > 0 ? { bore: Number(bore) } : {}) }), [mod, teeth, bore]);
  const svg = useMemo(() => toSvg(part), [part]);
  const name = `spur-gear-module-${String(mod).replace(".", "-")}-${teeth}-teeth`;
  return (
    <div className="grid gap-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <Num label="Module (mm)" value={m} onChange={setM} min="0.1" step="0.1" />
        <Num label="Number of teeth" value={z} onChange={setZ} min="6" step="1" />
        <Num label="Bore diameter (mm)" value={bore} onChange={setBore} min="0" />
      </div>
      <div className="overflow-hidden rounded-2xl border border-[var(--line)] bg-white p-3" role="img"
        aria-label={`Dimensioned drawing of a module ${mod} spur gear with ${teeth} teeth`}
        dangerouslySetInnerHTML={{ __html: svg.replace(/ width="[^"]*" height="[^"]*"/, ' style="width:100%;height:auto;max-height:70vh"') }} />
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-primary" onClick={() => saveText(toDxf(part), `${name}.dxf`, "application/dxf")}>Download DXF</button>
        <button type="button" className="btn btn-soft" onClick={() => saveText(svg, `${name}.svg`, "image/svg+xml")}>Download SVG</button>
        <button type="button" className="btn btn-soft" onClick={() => savePng(svg, `${name}.png`, 2000)}>Download PNG</button>
        <button type="button" className="btn btn-soft" onClick={() => printHtml(svg.replace(/ width="[^"]*" height="[^"]*"/, ' style="width:100%;height:auto;max-height:260mm"'))}>Print</button>
      </div>
      <Panel title="Sizes"><Facts rows={part.table} /></Panel>
      {part.note && <p className="text-muted text-sm">{part.note}</p>}
      <p className="text-muted text-xs">A 20° pressure angle, the common one. The DXF is the outline at full size in millimetres, without dimensions, so it can go straight into CAD or CAM. Check important sizes against the current standard before making parts.</p>
    </div>
  );
}

const um = (v) => `${v > 0 ? "+" : ""}${trim(v, 1)} µm`;
export function Fit({ p }) {
  const hole = p.zone[0] === p.zone[0].toUpperCase();
  const [size, setSize] = useState(String(p.size)), [mate, setMate] = useState(hole ? "g6" : "H7");
  const d = Number(size), own = limits(d, p.zone), pair = own && fit(d, hole ? p.zone : mate, hole ? mate : p.zone);
  const span = own ? Math.max(Math.abs(own.upper), Math.abs(own.lower), 1) : 1, y = (v) => 60 - (v / span) * 50;
  return (
    <div className="grid gap-5">
      <div className="max-w-xs"><Num label="Nominal size (mm)" value={size} onChange={setSize} min="0" /></div>
      {!own ? <p className="text-muted text-sm">Enter a size above 0 and up to 500 mm.</p> : (
        <>
          <Panel title={`${size} ${p.zone} ${hole ? "hole" : "shaft"}`} out>
            <Facts rows={[["Upper limit", `${trim(d + own.upper / 1000, 4)} mm`], ["Lower limit", `${trim(d + own.lower / 1000, 4)} mm`], ["Upper deviation", um(own.upper)], ["Lower deviation", um(own.lower)], ["Tolerance", `${trim(own.it, 1)} µm`], ["Middle size", `${trim(d + (own.upper + own.lower) / 2000, 4)} mm`]]} />
            <svg viewBox="0 0 320 120" className="mt-4 w-full max-w-md" role="img" aria-label="Tolerance zone against the zero line">
              <line x1="0" x2="320" y1="60" y2="60" stroke="currentColor" strokeDasharray="6 4" />
              <rect x="110" width="100" y={y(own.upper)} height={Math.max(2, y(own.lower) - y(own.upper))} fill="var(--tool)" opacity="0.6" />
              <text x="4" y="54" fontSize="10" fill="currentColor">zero line</text><text x="216" y={y(own.upper) + 4} fontSize="10" fill="currentColor">{um(own.upper)}</text><text x="216" y={y(own.lower) + 4} fontSize="10" fill="currentColor">{um(own.lower)}</text>
            </svg>
          </Panel>
          <Panel title={`Fit with a ${hole ? "shaft" : "hole"}`}>
            <div className="mb-3 max-w-xs">
              <Field label={hole ? "Shaft class" : "Hole class"}><select className="input" value={mate} onChange={(e) => setMate(e.target.value)}>{(hole ? SHAFTS : HOLES).map((z) => <option key={z}>{z}</option>)}</select></Field>
            </div>
            {pair && <Facts rows={[["Kind of fit", pair.kind], [pair.max >= 0 ? "Largest clearance" : "Smallest interference", um(Math.abs(pair.max))], [pair.min >= 0 ? "Smallest clearance" : "Largest interference", um(Math.abs(pair.min))]]} />}
          </Panel>
          <p className="text-muted text-xs">Values follow ISO 286-1 for sizes up to 500 mm at 20 °C. Check critical parts against the standard itself.</p>
        </>
      )}
    </div>
  );
}
