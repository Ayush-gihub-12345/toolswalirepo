import React, { useMemo, useRef, useState } from 'react';
import { AlertCircle, ArrowRight, Blank, CheckCircle2, Download, Loader2, Play, Trash2 } from "../icons.jsx";
import { HUB_MAX_FILES, MIME, buildIco, buildZip, containRect, encodeBmp, extForMime, fitDims, formatBytes, outputName, scaleByPercent } from '../lib/image-ops.js';
import { canvasToBlob, downloadBlob, drawScaled, getImageData, makeCanvas } from '../lib/image-canvas.js';
import { Btn, Check, Dropzone, Field, Num, Panel, Select, Slider, useImages } from './shared.jsx';

const FORMATS = [
  { value: 'jpg', label: 'JPG', note: 'Photos, smallest common format' },
  { value: 'png', label: 'PNG', note: 'Lossless, keeps transparency' },
  { value: 'webp', label: 'WebP', note: 'Small files for websites' },
  { value: 'bmp', label: 'BMP', note: 'Uncompressed bitmap' },
  { value: 'ico', label: 'ICO', note: 'Windows icon and favicon' },
  { value: 'pdf', label: 'PDF', note: 'One page per picture' },
];

const inLabel = (type) => (type ? type.replace('image/', '').replace('jpeg', 'jpg').replace('svg+xml', 'svg').replace('x-icon', 'ico').toUpperCase() : '?');

/** One canvas for a picture after the dashboard's resize option. */
function sized(item, o) {
  let w = item.width;
  let h = item.height;
  if (o.resize === 'width' && Number(o.maxWidth) > 0) ({ w, h } = fitDims(item.width, item.height, Number(o.maxWidth), 0, false));
  if (o.resize === 'percent') ({ w, h } = scaleByPercent(item.width, item.height, o.percent));
  return drawScaled(item.img, w, h);
}

async function jpegBytes(canvas, quality) {
  return new Uint8Array(await (await canvasToBlob(canvas, 'image/jpeg', quality)).arrayBuffer());
}

async function pdfFrom(pages) {
  const { PDFDocument } = await import('pdf-lib');
  const doc = await PDFDocument.create();
  for (const p of pages) {
    const image = await doc.embedJpg(p.bytes);
    const page = doc.addPage([(p.width * 72) / 96, (p.height * 72) / 96]);
    page.drawImage(image, { x: 0, y: 0, width: page.getWidth(), height: page.getHeight() });
  }
  return new Blob([await doc.save()], { type: 'application/pdf' });
}

/** Convert one picture to `format`. Returns { blob, name, width, height }. */
async function convertOne(item, format, o) {
  const canvas = sized(item, o);
  const q = o.quality / 100;
  let blob;
  if (format === 'bmp') {
    blob = new Blob([encodeBmp(getImageData(canvas).data, canvas.width, canvas.height)], { type: 'image/bmp' });
  } else if (format === 'ico') {
    const sizes = o.icoSize === 'set' ? [16, 32, 48, 256] : [Number(o.icoSize)];
    const parts = [];
    for (const size of sizes) {
      const square = makeCanvas(size, size);
      const r = containRect(canvas.width, canvas.height, size, size);
      square.getContext('2d').drawImage(canvas, r.dx, r.dy, r.dw, r.dh);
      parts.push({ size, bytes: new Uint8Array(await (await canvasToBlob(square, 'image/png')).arrayBuffer()) });
    }
    blob = new Blob([buildIco(parts)], { type: 'image/x-icon' });
  } else if (format === 'pdf') {
    blob = await pdfFrom([{ bytes: await jpegBytes(canvas, q), width: canvas.width, height: canvas.height }]);
  } else {
    blob = await canvasToBlob(canvas, MIME[format], q);
  }
  return { blob, name: outputName(item.name, format === 'ico' ? 'ico' : format === 'pdf' ? 'pdf' : extForMime(blob.type) || format), width: canvas.width, height: canvas.height };
}

function uniqueNames(entries) {
  const seen = new Map();
  return entries.map((e) => {
    const n = seen.get(e.name) || 0;
    seen.set(e.name, n + 1);
    if (!n) return e;
    const dot = e.name.lastIndexOf('.');
    return { ...e, name: `${e.name.slice(0, dot)}-${n + 1}${e.name.slice(dot)}` };
  });
}

/** Pro: a conversion dashboard. Queue many pictures, choose a format for all or per file, convert, then download one by one or as a ZIP. */
export default function ImageConvertHub() {
  const { items, error, busy, add, addSample, remove, clear } = useImages({ multiple: true, max: HUB_MAX_FILES });
  const [target, setTarget] = useState('webp');
  const [overrides, setOverrides] = useState({});
  const [quality, setQuality] = useState(88);
  const [resize, setResize] = useState('none');
  const [maxWidth, setMaxWidth] = useState(1920);
  const [percent, setPercent] = useState(50);
  const [icoSize, setIcoSize] = useState('set');
  const [merge, setMerge] = useState(false);
  const [jobs, setJobs] = useState({});
  const [merged, setMerged] = useState(null);
  const [running, setRunning] = useState(false);
  const [stale, setStale] = useState(false);
  const [auto, setAuto] = useState(true);
  const runToken = useRef(0);

  const opts = { quality, resize, maxWidth, percent, icoSize };
  const formatOf = (item) => overrides[item.id] || target;
  const touch = () => setStale(true);
  const setOpt = (setter) => (value) => { setter(value); touch(); };

  const done = useMemo(() => items.map((i) => jobs[i.id]).filter((j) => j?.status === 'done'), [items, jobs]);
  const before = items.reduce((n, i) => n + i.size, 0);
  const after = done.reduce((n, j) => n + j.blob.size, 0) + (merged ? merged.size : 0);

  const run = async () => {
    const token = ++runToken.current;
    setRunning(true);
    setStale(false);
    setMerged(null);
    setJobs(Object.fromEntries(items.map((i) => [i.id, { status: 'queued' }])));
    const pdfPages = [];
    const finished = [];
    for (const item of items) {
      if (token !== runToken.current) return;
      const format = formatOf(item);
      setJobs((prev) => ({ ...prev, [item.id]: { status: 'working' } }));
      try {
        if (format === 'pdf' && merge) {
          const canvas = sized(item, opts);
          pdfPages.push({ bytes: await jpegBytes(canvas, quality / 100), width: canvas.width, height: canvas.height });
          setJobs((prev) => ({ ...prev, [item.id]: { status: 'merged', blob: null, name: 'merged PDF' } }));
        } else {
          const out = await convertOne(item, format, opts);
          finished.push(out);
          setJobs((prev) => ({ ...prev, [item.id]: { status: 'done', ...out, format } }));
        }
      } catch (e) {
        setJobs((prev) => ({ ...prev, [item.id]: { status: 'error', error: e?.message || 'Could not convert this file.' } }));
      }
      await new Promise((r) => setTimeout(r, 0));
    }
    if (token !== runToken.current) return;
    let mergedPdf = null;
    if (pdfPages.length) {
      try {
        mergedPdf = await pdfFrom(pdfPages);
        setMerged(mergedPdf);
      } catch (e) {
        setMerged(null);
        setJobs((prev) => ({ ...prev, merge: { status: 'error', error: e?.message || 'Could not build the PDF.' } }));
      }
    }
    setRunning(false);
    // Like an online file converter: the download starts by itself. One file is saved directly, several arrive as one ZIP.
    if (auto) {
      const files = [...finished.map((f) => ({ name: f.name, blob: f.blob })), ...(mergedPdf ? [{ name: outputName('merged', 'pdf'), blob: mergedPdf }] : [])];
      if (files.length === 1) downloadBlob(files[0].blob, files[0].name);
      else if (files.length > 1) await zipFiles(files);
    }
  };

  const zipFiles = async (files) => {
    const entries = [];
    for (const f of files) entries.push({ name: f.name, bytes: new Uint8Array(await f.blob.arrayBuffer()) });
    downloadBlob(new Blob([buildZip(uniqueNames(entries))], { type: 'application/zip' }), `converted-${entries.length}-files.zip`);
  };

  const zip = () => zipFiles([...items.map((i) => jobs[i.id]).filter((j) => j?.status === 'done').map((j) => ({ name: j.name, blob: j.blob })), ...(merged ? [{ name: outputName('merged', 'pdf'), blob: merged }] : [])]);

  const hasPdf = target === 'pdf' || Object.values(overrides).includes('pdf');
  const lossy = ['jpg', 'webp', 'pdf'].includes(target) || Object.values(overrides).some((f) => ['jpg', 'webp', 'pdf'].includes(f));
  const stats = [['Files', items.length], ['Original', formatBytes(before)], ['Converted', done.length || merged ? formatBytes(after) : '-'], ['Saved', after && before ? `${Math.round((1 - after / before) * 100)}%` : '-']];

  return (
    <div>
      {!items.length ? (
        <Dropzone multiple busy={busy} error={error} onFiles={(f) => { add(f); touch(); }} onSample={async () => { for (const label of ['Alpha', 'Beta', 'Gamma']) await addSample({ width: 640, height: 420, label }); }} sampleLabel="Try 3 sample images" hint={`Drop up to ${HUB_MAX_FILES} images of any kind your browser can open: JPG, PNG, WebP, GIF, BMP, AVIF, SVG.`} />
      ) : (
        <>
          <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4" data-testid="hub-stats">
            {stats.map(([label, value]) => (
              <div key={label} className="card p-4">
                <p className="tabular-nums text-sm text-muted">{label}</p>
                <p className="mt-1 text-2xl font-bold text-[var(--fg)]">{value}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <Panel title="Queue">
              <ul className="grid gap-2" data-testid="hub-queue">
                {items.map((item) => {
                  const job = jobs[item.id];
                  const format = formatOf(item);
                  return (
                    <li key={item.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-[var(--line)] p-2" data-testid="hub-row">
                      <img src={item.url} alt="" className="h-12 w-12 rounded-lg border border-[var(--line)] object-cover" />
                      <div className="min-w-0 flex-1 basis-40">
                        <p className="truncate text-sm font-semibold text-[var(--fg)]">{item.name}</p>
                        <p className="tabular-nums text-xs text-muted">{item.width} x {item.height} · {formatBytes(item.size)}</p>
                      </div>
                      <span className="rounded-xl bg-[var(--surface-2)] px-2 py-1 font-mono text-xs font-semibold text-[var(--fg)]">{inLabel(item.type)}</span>
                      <ArrowRight className="h-4 w-4 text-muted" aria-hidden="true" />
                      <select
                        aria-label={`Convert ${item.name} to`}
                        value={format}
                        onChange={(e) => { setOverrides((prev) => ({ ...prev, [item.id]: e.target.value })); touch(); }}
                        className="input"
                      >
                        {FORMATS.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
                      </select>
                      <span className="flex min-w-[7rem] items-center justify-end gap-2 text-sm" data-testid="hub-status">
                        {job?.status === 'working' && <Loader2 className="h-4 w-4 animate-spin" aria-label="Converting" />}
                        {job?.status === 'queued' && <span className="text-muted">Waiting</span>}
                        {job?.status === 'merged' && <span className="text-muted">In merged PDF</span>}
                        {job?.status === 'error' && <span className="inline-flex items-center gap-1 text-[#dc2626]" title={job.error}><AlertCircle className="h-4 w-4" /> Failed</span>}
                        {job?.status === 'done' && (
                          <>
                            <span className="inline-flex items-center gap-1 tabular-nums text-xs text-[var(--fg)]"><CheckCircle2 className="h-4 w-4 text-[#16a34a]" aria-hidden="true" /> {formatBytes(job.blob.size)}</span>
                            <button type="button" onClick={() => downloadBlob(job.blob, job.name)} aria-label={`Download ${job.name}`} className="btn btn-soft btn-sm" data-testid="hub-download"><Download className="h-4 w-4" /></button>
                          </>
                        )}
                      </span>
                      <button type="button" onClick={() => { remove(item.id); touch(); }} aria-label={`Remove ${item.name}`} className="btn-icon !h-9 !min-h-0 !w-9"><Trash2 className="h-4 w-4" /></button>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <label className="cursor-pointer text-sm font-semibold text-[var(--fg)] underline underline-offset-4">
                  Add more files
                  <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { add(e.target.files); touch(); e.target.value = ''; }} />
                </label>
                <button type="button" onClick={() => { clear(); setJobs({}); setMerged(null); setOverrides({}); }} className="btn btn-soft btn-sm">Clear all</button>
                {error && <span role="alert" className="text-sm font-medium text-[#dc2626]">{error}</span>}
              </div>
            </Panel>

            <Panel title="Convert to">
              <div className="grid grid-cols-3 gap-2" role="group" aria-label="Target format for all files">
                {FORMATS.map((f) => (
                  <button
                    key={f.value}
                    type="button"
                    aria-pressed={target === f.value}
                    title={f.note}
                    onClick={() => { setTarget(f.value); setOverrides({}); touch(); }}
                    className="pill" data-active={!!(target === f.value)}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-xs text-muted">{FORMATS.find((f) => f.value === target)?.note}. You can also pick a format per file in the queue.</p>
              <div className="mt-4 grid gap-4">
                {lossy && <Slider label="Quality" value={quality} onChange={setOpt(setQuality)} min={30} max={100} suffix="%" />}
                <Select label="Resize" value={resize} onChange={setOpt(setResize)} options={[{ value: 'none', label: 'Keep original size' }, { value: 'width', label: 'Limit the width' }, { value: 'percent', label: 'Scale by percent' }]} />
                {resize === 'width' && <Num label="Maximum width" value={maxWidth} onChange={setOpt(setMaxWidth)} min={1} suffix="px" />}
                {resize === 'percent' && <Slider label="Scale" value={percent} onChange={setOpt(setPercent)} min={5} max={200} suffix="%" />}
                {(target === 'ico' || Object.values(overrides).includes('ico')) && (
                  <Field label="Icon sizes"><select value={icoSize} onChange={(e) => setOpt(setIcoSize)(e.target.value)} className="input"><option value="set">16, 32, 48 and 256 px in one file</option><option value="256">256 px</option><option value="64">64 px</option><option value="32">32 px</option><option value="16">16 px</option></select></Field>
                )}
                {hasPdf && <Check label="Merge all PDF pages into one document" checked={merge} onChange={setOpt(setMerge)} />}
              </div>
              <Btn icon={running ? Loader2 : Play} onClick={run} disabled={running || !items.length} className="mt-5 w-full" data-testid="hub-convert">
                {running ? 'Converting...' : `Convert ${items.length} file${items.length === 1 ? '' : 's'}`}
              </Btn>
              <div className="mt-4"><Check label="Download automatically when done" checked={auto} onChange={setAuto} /></div>
              {stale && (done.length > 0 || merged) && <p className="mt-2 text-xs font-medium text-muted">Settings changed. Convert again to update the files.</p>}
              {(done.length > 0 || merged) && (
                <Btn variant="outline" icon={Blank} onClick={zip} className="mt-3 w-full" data-testid="hub-zip">Download all as ZIP</Btn>
              )}
              {merged && (
                <Btn variant="outline" icon={Download} onClick={() => downloadBlob(merged, outputName('merged', 'pdf'))} className="mt-3 w-full" data-testid="hub-merged">Download merged PDF ({formatBytes(merged.size)})</Btn>
              )}
              {jobs.merge?.status === 'error' && <p role="alert" className="mt-2 text-sm font-medium text-[#dc2626]">{jobs.merge.error}</p>}
            </Panel>
          </div>
        </>
      )}
    </div>
  );
}
