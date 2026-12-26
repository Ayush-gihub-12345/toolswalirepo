"use client";

import { useState } from "react";
import { DXF_VERSIONS, UNITS, dxfToSvg, extent, fileVersion, flatten, measure, readDxf, toGcode, writeDxf } from "@/lib/qubit-kits/dxf.js";
import { makeZip } from "@/lib/qubit/zip.js";
import { formatBytes } from "@/lib/qubit/image-math.js";
import { trim } from "@/lib/qubit-kits/make.js";
import { CopyButton, Dropzone, ErrorNote, Field, Panel, Toggle } from "../../kit.jsx";
import { saveBlob } from "../../utils.js";
import { Facts, Num } from "./facts.jsx";
import { printHtml, savePng, saveText } from "./output.js";

const LAYER_COLOURS = ["#111827", "#dc2626", "#2563eb", "#16a34a", "#ca8a04", "#9333ea", "#0891b2", "#be185d"];

export default function Dxf({ p }) {
  const [file, setFile] = useState(null);
  const [dxf, setDxf] = useState(null);
  const [shapes, setShapes] = useState(null);
  const [version, setVersion] = useState(null);
  const [hidden, setHidden] = useState(() => new Set());
  const [blocks, setBlocks] = useState(true);
  const [scale, setScale] = useState("1");
  const [error, setError] = useState("");
  const tool = p.tool;
  const wantsSvg = tool === "svg-to-dxf";

  const take = async ([f]) => {
    setError(""); setFile(f); setDxf(null); setShapes(null); setVersion(null); setHidden(new Set());
    try {
      const bytes = new Uint8Array(await f.arrayBuffer());
      if (wantsSvg) {
        const text = new TextDecoder().decode(bytes);
        const doc = new DOMParser().parseFromString(text, "image/svg+xml");
        if (doc.querySelector("parsererror")) throw new Error("That is not a valid SVG file.");
        const out = [];
        for (const el of doc.querySelectorAll("line,polyline,polygon,rect,circle,ellipse,path")) {
          const tag = el.tagName.toLowerCase();
          const n = (name) => Number(el.getAttribute(name) || 0);
          if (tag === "line") out.push({ kind: "path", layer: "0", points: [[n("x1"), -n("y1")], [n("x2"), -n("y2")]] });
          else if (tag === "circle") out.push({ kind: "circle", layer: "0", centre: [n("cx"), -n("cy")], r: n("r") });
          else if (tag === "rect") out.push({ kind: "path", layer: "0", closed: true, points: [[n("x"), -n("y")], [n("x") + n("width"), -n("y")], [n("x") + n("width"), -n("y") - n("height")], [n("x"), -n("y") - n("height")], [n("x"), -n("y")]] });
          else if (tag === "polyline" || tag === "polygon") {
            const pts = (el.getAttribute("points") || "").trim().split(/\s+|,/).map(Number).reduce((all, v, i, arr) => (i % 2 === 0 ? [...all, [v, -arr[i + 1]]] : all), []);
            if (pts.length > 1) out.push({ kind: "path", layer: "0", closed: tag === "polygon", points: tag === "polygon" ? [...pts, pts[0]] : pts });
          } else if (tag === "ellipse") {
            const pts = Array.from({ length: 49 }, (_, i) => { const a = (i / 48) * Math.PI * 2; return [n("cx") + n("rx") * Math.cos(a), -(n("cy") + n("ry") * Math.sin(a))]; });
            out.push({ kind: "path", layer: "0", closed: true, points: pts });
          } else if (tag === "path") {
            // Only straight-line path commands are taken; curves are not converted.
            const d = el.getAttribute("d") || "";
            const pts = [...d.matchAll(/[ML]\s*(-?[\d.]+)[ ,]+(-?[\d.]+)/gi)].map((m) => [Number(m[1]), -Number(m[2])]);
            if (pts.length > 1) out.push({ kind: "path", layer: "0", points: pts, closed: /z/i.test(d) });
          }
        }
        if (!out.length) throw new Error("No straight lines or simple shapes were found in that SVG. Curves and text are not converted.");
        setShapes(out);
        return;
      }
      const found = fileVersion(bytes);
      setVersion(found);
      if (/dwg/i.test(f.name) || (found && found.kind !== "DXF")) {
        if (tool !== "dwg-version" && tool !== "dxf-version") setError("This looks like a DWG file. DWG is a closed binary format, so it cannot be opened here: save it as DXF from your CAD program, or use the DWG version checker.");
        return;
      }
      const text = new TextDecoder("latin1").decode(bytes);
      const parsed = readDxf(text);
      if (!parsed || !parsed.entities.length) throw new Error("No drawing objects were found. If this is a binary DXF, save it as an ASCII DXF instead.");
      setDxf(parsed);
      setShapes(flatten(parsed, { blocks }));
    } catch (e) { setError(e.message || "That file could not be read."); }
  };

  const shown = shapes ? shapes.filter((s) => !hidden.has(s.layer)) : null;
  const scaled = shown && Number(scale) !== 1 ? shown.map((s) => ({ ...s, points: s.points?.map(([x, y]) => [x * Number(scale), y * Number(scale)]), centre: s.centre ? [s.centre[0] * Number(scale), s.centre[1] * Number(scale)] : undefined, r: s.r ? s.r * Number(scale) : undefined })) : shown;
  const byLayer = dxf ? Object.fromEntries(dxf.layers.map((l, i) => [l.name, LAYER_COLOURS[i % LAYER_COLOURS.length]])) : {};
  const svg = scaled?.length ? dxfToSvg(scaled, { byLayer }) : null;
  const box = scaled?.length ? extent(scaled) : null;
  const sums = scaled?.length ? measure(scaled) : null;
  const counts = dxf ? dxf.entities.reduce((m, e) => ({ ...m, [e.type]: (m[e.type] || 0) + 1 }), {}) : null;
  const layerCounts = dxf ? dxf.entities.reduce((m, e) => ({ ...m, [e.layer]: (m[e.layer] || 0) + 1 }), {}) : null;
  const unit = dxf ? dxf.unitName : "";
  const base = (file?.name || "drawing").replace(/\.[^.]+$/, "");

  return (
    <div className="grid gap-5">
      <Dropzone multiple={false} accept={wantsSvg ? ".svg,image/svg+xml" : tool === "dwg-version" ? ".dwg,.dxf" : ".dxf,.dwg"} onFiles={take} title={wantsSvg ? "Drop an SVG file" : tool === "dwg-version" ? "Drop a DWG or DXF file" : "Drop a DXF drawing"} hint="It is read here in your browser." icon="ruler" />
      <ErrorNote>{error}</ErrorNote>

      {version && /version/.test(tool) && (
        <Panel title="What wrote this file" out>
          <Facts rows={[["File", file.name], ["Size", formatBytes(file.size)], ["Format", version.kind], ["Version code", version.code], ["Written by", version.version], ...(version.kind !== "DXF" ? [["Can it be opened here?", "No: DWG is a closed binary format. Save it as DXF from your CAD program."]] : [["Can it be opened here?", "Yes"]])]} />
          <details className="mt-3"><summary className="cursor-pointer text-sm font-semibold">Every version code</summary><div className="mt-2"><Facts rows={Object.entries(DXF_VERSIONS).map(([k, v]) => [k, v])} /></div></details>
        </Panel>
      )}

      {svg && (
        <>
          <div className="overflow-hidden rounded-2xl border border-[var(--line)] bg-white p-3" role="img" aria-label="The drawing" dangerouslySetInnerHTML={{ __html: svg.replace(/ width="[^"]*" height="[^"]*"/, ' style="width:100%;height:auto;max-height:70vh"') }} />
          <div className="flex flex-wrap gap-2">
            {(tool === "dxf-to-svg" || tool === "dxf-viewer") && <button type="button" className="btn btn-primary" onClick={() => saveText(svg, `${base}.svg`, "image/svg+xml")}>Download SVG</button>}
            {tool === "dxf-to-png" && <button type="button" className="btn btn-primary" onClick={() => savePng(svg, `${base}.png`, 2400)}>Download PNG</button>}
            {tool === "dxf-to-pdf" && <button type="button" className="btn btn-primary" onClick={() => printHtml(svg.replace(/ width="[^"]*" height="[^"]*"/, ' style="width:100%;height:auto;max-height:265mm"'), { margin: "10mm" })}>Print or save as PDF</button>}
            {(tool === "dxf-to-gcode") && <button type="button" className="btn btn-primary" onClick={() => saveText(toGcode(scaled), `${base}.nc`, "text/plain")}>Download G-code</button>}
            {(tool === "svg-to-dxf" || tool === "dxf-scale" || tool === "dxf-clean" || tool === "dxf-viewer") && <button type="button" className="btn btn-primary" onClick={() => saveText(writeDxf(scaled), `${base}${tool === "dxf-scale" ? "-scaled" : tool === "svg-to-dxf" ? "" : "-clean"}.dxf`, "application/dxf")}>Download DXF</button>}
            {tool === "dxf-layer-split" && dxf && <button type="button" className="btn btn-primary" onClick={() => {
              const files = dxf.layers.concat(dxf.layers.length ? [] : [{ name: "0" }]).map((l) => ({ name: `${base}-${l.name.replace(/[^\w.-]+/g, "_")}.dxf`, data: new TextEncoder().encode(writeDxf(shapes.filter((s) => s.layer === l.name))) })).filter((f) => f.data.length > 60);
              if (!files.length) return setError("No layer held any drawable objects.");
              saveBlob(new Blob([makeZip(files)], { type: "application/zip" }), `${base}-layers.zip`);
            }}>Download a DXF for each layer</button>}
            {svg && <button type="button" className="btn btn-soft" onClick={() => printHtml(svg.replace(/ width="[^"]*" height="[^"]*"/, ' style="width:100%;height:auto;max-height:265mm"'), { margin: "10mm" })}>Print</button>}
          </div>
        </>
      )}

      {tool === "dxf-scale" && shapes && <div className="max-w-xs"><Num label="Scale by" value={scale} onChange={setScale} /></div>}

      {dxf && (tool === "dxf-viewer" || tool === "dxf-layers" || tool === "dxf-layer-split" || tool === "dxf-clean") && (
        <Panel title={`${dxf.layers.length} layer${dxf.layers.length === 1 ? "" : "s"}`}>
          <ul className="grid gap-1.5">
            {(dxf.layers.length ? dxf.layers : [{ name: "0" }]).map((l, i) => (
              <li key={l.name} className="flex items-center gap-2 text-sm">
                <span aria-hidden className="h-3 w-3 shrink-0 rounded-full" style={{ background: LAYER_COLOURS[i % LAYER_COLOURS.length] }} />
                <Toggle checked={!hidden.has(l.name)} onChange={(on) => setHidden((old) => { const next = new Set(old); if (on) next.delete(l.name); else next.add(l.name); return next; })}>{l.name}</Toggle>
                <span className="text-muted ml-auto tabular-nums">{layerCounts[l.name] || 0} objects</span>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      {dxf && tool === "dxf-entities" && <Panel title="What is in the drawing" out><Facts rows={[...Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([k, v]) => [k, String(v)]), ["Total", String(dxf.entities.length)], ["Blocks defined", String(dxf.blocks.size)]]} /></Panel>}

      {dxf && tool === "dxf-text-extract" && (() => {
        const texts = shapes.filter((s) => s.kind === "text");
        return <Panel title={`${texts.length} piece${texts.length === 1 ? "" : "s"} of text`} out>{texts.length ? <><Facts rows={texts.slice(0, 200).map((t, i) => [`${t.layer} (${i + 1})`, t.text])} /><div className="mt-3"><CopyButton text={texts.map((t) => t.text).join("\n")} label="Copy all the text" /></div></> : <p className="text-sm">No text was found in this drawing.</p>}</Panel>;
      })()}

      {sums && /measure|bounding|viewer|scale|clean|gcode/.test(tool) && (
        <Panel title="Measured" out>
          <Facts rows={[["Objects drawn", String(scaled.length)], ["Total line length", `${trim(sums.length, 2)} ${unit === "not stated" ? "units" : unit}`], ["Closed shapes", String(sums.closed)], ["Area of closed shapes", `${trim(sums.area, 2)} square ${unit === "not stated" ? "units" : unit}`], ...(box ? [["Width", `${trim(box.width, 3)} ${unit === "not stated" ? "units" : unit}`], ["Height", `${trim(box.height, 3)} ${unit === "not stated" ? "units" : unit}`], ["Bottom left", `${trim(box.x0, 3)}, ${trim(box.y0, 3)}`], ["Top right", `${trim(box.x1, 3)}, ${trim(box.y1, 3)}`]] : [])]} />
        </Panel>
      )}

      {dxf && tool === "dxf-units" && box && (
        <Panel title="Units" out>
          <Facts rows={[["Saved as", dxf.unitName], ["Code in the file", String(dxf.units)], ["Drawing width", `${trim(box.width, 3)} ${dxf.unitName === "not stated" ? "units" : dxf.unitName}`], ["If those are millimetres", `${trim(box.width, 1)} mm, ${trim(box.width / 25.4, 2)} in`], ["If those are inches", `${trim(box.width, 2)} in, ${trim(box.width * 25.4, 1)} mm`], ["If those are metres", `${trim(box.width, 3)} m`]]} />
          <details className="mt-3"><summary className="cursor-pointer text-sm font-semibold">Every unit code</summary><div className="mt-2"><Facts rows={Object.entries(UNITS).map(([k, v]) => [k, v])} /></div></details>
        </Panel>
      )}

      {tool === "dxf-to-gcode" && shapes && (
        <Panel title="Machine settings">
          <div className="grid gap-3 sm:grid-cols-2"><Field label="Note"><p className="text-muted text-sm">The G-code moves along every line and circle at one depth. Set feed, power and depth in your own sender before cutting.</p></Field></div>
        </Panel>
      )}

      {dxf && blocks !== undefined && /viewer|entities/.test(tool) && dxf.blocks.size > 0 && (
        <Toggle checked={blocks} onChange={(on) => { setBlocks(on); setShapes(flatten(dxf, { blocks: on })); }}>Show the contents of blocks</Toggle>
      )}

      <p className="text-muted text-xs leading-relaxed">
        Reads ASCII DXF: lines, polylines, circles, arcs, points, text, solids and blocks. Curves written as splines, dimensions and hatching are not drawn.
        {tool === "svg-to-dxf" ? " SVG curves are not converted; straight segments and simple shapes are." : ""} Check anything you are about to cut against your CAD program first.
      </p>
    </div>
  );
}
