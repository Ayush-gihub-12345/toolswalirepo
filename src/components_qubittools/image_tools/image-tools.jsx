"use client";

import { useEffect, useState } from "react";
import { makeZip } from "@/lib/qubit/zip.js";
import { baseName, formatBytes, targetSize } from "@/lib/qubit/image-math.js";
import { ActionBar, Dropzone, ErrorNote, Field, FileList, Panel, ResultCard, Segmented, Slider, Toggle, useJob } from "../kit.jsx";
import { EXT, asBlob, isImage, loadBitmap, makeCanvas, readBytes, sizeOf, toBlob, uid } from "../utils.js";

const OUT_TYPES = { jpeg: "image/jpeg", png: "image/png", webp: "image/webp" };
const FORMATS = [{ value: "same", label: "Same as original" }, { value: "jpeg", label: "JPG" }, { value: "png", label: "PNG" }, { value: "webp", label: "WebP" }];

function pickType(file, format) {
  if (format !== "same") return OUT_TYPES[format];
  return ["image/jpeg", "image/png", "image/webp"].includes(file.type) ? file.type : "image/png";
}

async function encode(file, { width, height, type, quality }) {
  const bmp = await loadBitmap(file);
  const src = sizeOf(bmp);
  const dim = width ? { width, height } : src;
  const c = makeCanvas(dim.width, dim.height);
  const ctx = c.getContext("2d");
  ctx.imageSmoothingQuality = "high";
  if (type === "image/jpeg") { ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height); }
  ctx.drawImage(bmp, 0, 0, c.width, c.height);
  const blob = await toBlob(c, type, quality);
  if (blob.type !== type) throw new Error(`This browser cannot save ${EXT[type].toUpperCase()} files. Choose another format.`);
  return { blob, from: src, to: { width: c.width, height: c.height } };
}

// One tool engine for compress / resize / convert: pick pictures, set options, get each one back (zipped when several).
function ImageBatch({ kind }) {
  const job = useJob();
  const [items, setItems] = useState([]);
  const [out, setOut] = useState(null);
  const [format, setFormat] = useState(kind === "convert" ? "jpeg" : "same");
  const [quality, setQuality] = useState(kind === "compress" ? 0.7 : 0.9);
  const [maxWidth, setMaxWidth] = useState("");
  const [mode, setMode] = useState("percent");
  const [percent, setPercent] = useState(50);
  const [width, setWidth] = useState("");
  const [height, setHeight] = useState("");
  const [keepRatio, setKeepRatio] = useState(true);
  useEffect(() => () => items.forEach((i) => URL.revokeObjectURL(i.thumb)), []); // eslint-disable-line react-hooks/exhaustive-deps
  const add = (files) => setItems((p) => [...p, ...files.map((f) => ({ id: uid(), file: f, thumb: URL.createObjectURL(f) }))]);

  const go = () => job.run(async (progress) => {
    const results = [];
    let n = 0;
    for (const it of items) {
      const type = pickType(it.file, format);
      const bmp = await loadBitmap(it.file);
      const { width: w, height: h } = sizeOf(bmp);
      let size = null;
      if (kind === "resize") size = targetSize(w, h, { mode, percent, width: Number(width) || 0, height: Number(height) || 0, keepRatio });
      else if (kind === "compress" && Number(maxWidth) > 0 && w > Number(maxWidth)) size = targetSize(w, h, { mode: "pixels", width: Number(maxWidth) });
      const r = await encode(it.file, { ...(size || {}), type, quality });
      let blob = r.blob;
      let note = `${formatBytes(it.file.size)} → ${formatBytes(blob.size)}`;
      if (kind === "compress") {
        if (blob.size >= it.file.size && type === it.file.type) { blob = it.file; note = `${formatBytes(it.file.size)}: already well compressed, kept as is`; }
        else note += ` (${Math.max(0, Math.round((1 - blob.size / it.file.size) * 100))}% smaller)`;
      }
      if (kind !== "compress") note += ` · ${r.to.width}×${r.to.height}px`;
      const suffix = kind === "compress" ? "-compressed" : kind === "resize" ? `-${r.to.width}x${r.to.height}` : "";
      results.push({ blob, name: `${baseName(it.file.name)}${suffix}.${EXT[blob.type] || EXT[type]}`, extra: note, preview: URL.createObjectURL(blob) });
      progress(++n / items.length);
    }
    // keep names unique inside a ZIP
    const seen = {};
    results.forEach((r) => { seen[r.name] = (seen[r.name] || 0) + 1; if (seen[r.name] > 1) r.name = r.name.replace(/(\.[^.]+)$/, `-${seen[r.name]}$1`); });
    setOut(results);
  });

  const zipAll = async () => {
    const files = [];
    for (const r of out) files.push({ name: r.name, data: await readBytes(r.blob) });
    return { blob: asBlob(makeZip(files), "application/zip"), name: `${kind}-pictures.zip`, extra: `${out.length} pictures` };
  };
  const [zip, setZip] = useState(null);
  useEffect(() => { if (out && out.length > 1) zipAll().then(setZip); else setZip(null); }, [out]); // eslint-disable-line react-hooks/exhaustive-deps
  const reset = () => { out?.forEach((r) => URL.revokeObjectURL(r.preview)); setOut(null); setItems([]); };

  if (out) return (
    <div className="grid gap-5">
      <ResultCard title={out.length > 1 ? `${out.length} pictures are ready` : "Your picture is ready"} files={out.length > 1 && zip ? [zip, ...out] : out} onReset={reset} />
    </div>
  );
  const verb = kind === "compress" ? "Compress" : kind === "resize" ? "Resize" : "Convert";
  return (
    <div className="grid gap-5">
      {!items.length ? <Dropzone accept="image/*" filter={isImage} onFiles={add} title={`Drop pictures to ${verb.toLowerCase()}`} hint="JPG, PNG, WebP and more. Your pictures never leave this device." icon="palette" /> : (
        <>
          <FileList thumbs items={items} onRemove={(i) => setItems((l) => l.filter((_, k) => k !== i))} />
          <Dropzone compact accept="image/*" filter={isImage} onFiles={add} title="Add more pictures" />
          <Panel title="Options">
            <div className="grid gap-4">
              {kind === "resize" && (
                <>
                  <Segmented label="Resize by" value={mode} onChange={setMode} options={[{ value: "percent", label: "Percent" }, { value: "pixels", label: "Pixels" }]} />
                  {mode === "percent"
                    ? <Field label="Scale"><Slider min={5} max={200} value={percent} onChange={setPercent} format={(v) => `${v}%`} /></Field>
                    : (
                      <div className="grid gap-3">
                        <div className="grid gap-4 sm:grid-cols-2">
                          <Field label="Width (px)"><input type="number" min={1} className="input" value={width} onChange={(e) => setWidth(e.target.value)} placeholder="auto" /></Field>
                          <Field label="Height (px)"><input type="number" min={1} className="input" value={height} onChange={(e) => setHeight(e.target.value)} placeholder="auto" /></Field>
                        </div>
                        <Toggle checked={keepRatio} onChange={setKeepRatio}>Keep the proportions</Toggle>
                      </div>
                    )}
                </>
              )}
              {kind === "compress" && <Field label="Shrink big pictures to at most (px wide)" hint="Optional. Phone photos are often 4000 px wide; 1920 is plenty for screens."><input type="number" min={1} className="input max-w-[12rem]" value={maxWidth} onChange={(e) => setMaxWidth(e.target.value)} placeholder="keep size" /></Field>}
              <Field label={kind === "convert" ? "Convert to" : "Save as"}>
                <Segmented label="Format" value={format} onChange={setFormat} options={kind === "convert" ? FORMATS.slice(1) : FORMATS} />
              </Field>
              {format !== "png" && !(format === "same" && items.every((i) => i.file.type === "image/png")) && (
                <Field label="Quality"><Slider min={0.1} max={1} step={0.05} value={quality} onChange={setQuality} format={(v) => `${Math.round(v * 100)}%`} /></Field>
              )}
              {kind === "compress" && format === "same" && items.some((i) => i.file.type === "image/png") && <p className="text-muted text-sm">PNG is lossless, so quality does not shrink it. Choose WebP or JPG to make PNGs much smaller.</p>}
            </div>
          </Panel>
          <ActionBar onClick={go} busy={job.busy} progress={job.progress}>{verb} {items.length > 1 ? `${items.length} pictures` : "picture"}</ActionBar>
        </>
      )}
      <ErrorNote>{job.error}</ErrorNote>
    </div>
  );
}
export const CompressImage = () => <ImageBatch kind="compress" />;
export const ResizeImage = () => <ImageBatch kind="resize" />;
export const ConvertImage = () => <ImageBatch kind="convert" />;

// ---------- Rotate / flip ----------
export function RotateImage() {
  const job = useJob();
  const [file, setFile] = useState(null);
  const [url, setUrl] = useState("");
  const [deg, setDeg] = useState(0);
  const [fx, setFx] = useState(false);
  const [fy, setFy] = useState(false);
  const [out, setOut] = useState(null);
  useEffect(() => { if (!file) return undefined; const u = URL.createObjectURL(file); setUrl(u); return () => URL.revokeObjectURL(u); }, [file]);
  const reset = () => { setFile(null); setDeg(0); setFx(false); setFy(false); setOut(null); };
  const go = () => job.run(async () => {
    const bmp = await loadBitmap(file);
    const { width: w, height: h } = sizeOf(bmp);
    const turned = deg % 180 !== 0;
    const c = makeCanvas(turned ? h : w, turned ? w : h);
    const ctx = c.getContext("2d");
    const type = pickType(file, "same");
    if (type === "image/jpeg") { ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height); }
    ctx.translate(c.width / 2, c.height / 2);
    ctx.rotate((deg * Math.PI) / 180);
    ctx.scale(fx ? -1 : 1, fy ? -1 : 1);
    ctx.drawImage(bmp, -w / 2, -h / 2);
    const blob = await toBlob(c, type, 0.92);
    setOut([{ blob, name: `${baseName(file.name)}-rotated.${EXT[type]}`, preview: URL.createObjectURL(blob), extra: `${c.width}×${c.height}px` }]);
  });
  if (out) return <ResultCard files={out} onReset={reset} />;
  return (
    <div className="grid gap-5">
      {!file ? <Dropzone multiple={false} accept="image/*" filter={isImage} onFiles={(f) => setFile(f[0])} title="Drop a picture to rotate" icon="palette" hint="Your picture never leaves this device." /> : (
        <>
          <div className="card grid place-items-center overflow-hidden bg-[var(--surface-2)] p-6" style={{ minHeight: 320 }}>
            {url && <img src={url} alt="Preview" className="max-h-[300px] max-w-full rounded-lg shadow-lg transition-transform duration-300" style={{ transform: `rotate(${deg}deg) scale(${fx ? -1 : 1}, ${fy ? -1 : 1})`, maxWidth: deg % 180 ? 300 : "100%" }} />}
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-soft" onClick={() => setDeg((d) => (d + 270) % 360)}>↺ Rotate left</button>
            <button type="button" className="btn btn-soft" onClick={() => setDeg((d) => (d + 90) % 360)}>↻ Rotate right</button>
            <button type="button" className="pill" data-active={fx} onClick={() => setFx((v) => !v)}>⇋ Flip horizontal</button>
            <button type="button" className="pill" data-active={fy} onClick={() => setFy((v) => !v)}>⇅ Flip vertical</button>
            <button type="button" className="btn btn-ghost" onClick={() => { setDeg(0); setFx(false); setFy(false); }}>Reset</button>
          </div>
          <ActionBar onClick={go} busy={job.busy} secondary={<button type="button" className="btn btn-ghost" onClick={reset}>Choose another</button>}>Save picture</ActionBar>
        </>
      )}
      <ErrorNote>{job.error}</ErrorNote>
    </div>
  );
}
