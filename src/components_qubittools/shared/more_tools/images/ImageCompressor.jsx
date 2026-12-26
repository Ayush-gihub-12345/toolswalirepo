import React, { useState } from 'react';
import { MIME, fitDims, outputName, searchQuality } from '../lib/image-ops.js';
import { canvasToBlob, drawScaled } from '../lib/image-canvas.js';
import { Dropzone, Num, Panel, ResultList, Select, Slider, SourceBar, useAsyncValue, useImages } from './shared.jsx';

const FORMATS = [
  { value: 'webp', label: 'WebP (smallest)' },
  { value: 'jpg', label: 'JPG (works everywhere)' },
  { value: 'png', label: 'PNG (lossless, may stay large)' },
];
const PRESETS = [20, 50, 100, 200, 500, 1000];

/** Shrinks the encoded size of a picture: by quality, or (`tool.config.target`) to land under a size in KB. */
async function compress(item, { format, quality, maxWidth, targetKb, target }) {
  const mime = MIME[format];
  const limit = maxWidth > 0 ? fitDims(item.width, item.height, maxWidth, 0) : { w: item.width, h: item.height };
  let scale = 1;
  const render = (q, s) => canvasToBlob(drawScaled(item.img, Math.max(1, limit.w * s), Math.max(1, limit.h * s)), mime, q);
  if (!target) {
    const blob = await render(quality / 100, 1);
    return { blob, width: Math.round(limit.w), height: Math.round(limit.h) };
  }
  if (format === 'png') throw new Error('PNG is lossless, so it cannot be squeezed to an exact size. Choose JPG or WebP.');
  const goal = Math.max(1, targetKb) * 1024;
  let best = null;
  for (let attempt = 0; attempt < 12; attempt++) {
    const found = await searchQuality(async (q) => (await render(q, scale)).size, goal, { min: 0.1, steps: 7 });
    best = { ...found, scale };
    if (found.ok) break;
    scale *= 0.85;
  }
  const blob = await render(best.quality, best.scale);
  return {
    blob,
    width: Math.round(limit.w * best.scale),
    height: Math.round(limit.h * best.scale),
    note: best.scale < 1 ? `Also reduced to ${Math.round(best.scale * 100)}% of the size to reach the target.` : `Quality ${Math.round(best.quality * 100)}%`,
    missed: blob.size > goal,
  };
}

export default function ImageCompressor({ tool }) {
  const target = !!tool?.config?.target;
  const { items, error, busy, add, addSample, clear } = useImages({ multiple: !target });
  const [format, setFormat] = useState(target ? 'jpg' : 'webp');
  const [quality, setQuality] = useState(75);
  const [maxWidth, setMaxWidth] = useState('');
  const [targetKb, setTargetKb] = useState(100);

  const { value: results, loading, error: failure } = useAsyncValue(
    () => Promise.all(items.map(async (i) => {
      const out = await compress(i, { format, quality, maxWidth: Number(maxWidth) || 0, targetKb: Number(targetKb) || 100, target });
      return { id: i.id, name: outputName(i.name, format, target ? `-${targetKb}kb` : '-compressed'), beforeBytes: i.size, ...out };
    })),
    [items, format, quality, maxWidth, targetKb, target],
    { delay: 250 },
  );
  const missed = results?.some((r) => r.missed);

  return (
    <div>
      {!items.length ? (
        <Dropzone multiple={!target} busy={busy} error={error} onFiles={add} onSample={() => addSample()} />
      ) : (
        <>
          {items.length === 1 ? <SourceBar item={items[0]} onClear={clear} /> : (
            <div className="card mb-5 flex items-center justify-between gap-3 p-3">
              <p className="text-sm font-semibold text-[var(--fg)]">{items.length} images selected</p>
              <button type="button" onClick={clear} className="btn btn-soft btn-sm">Clear all</button>
            </div>
          )}
          <Panel title="Settings">
            <div className="grid gap-4 sm:grid-cols-2">
              <Select label="Output format" value={format} onChange={setFormat} options={FORMATS} />
              {target ? (
                <Num label="Target size" value={targetKb} onChange={setTargetKb} min={1} suffix="KB" />
              ) : (
                <Slider label="Quality" value={quality} onChange={setQuality} min={10} max={100} suffix="%" />
              )}
              {!target && <Num label="Maximum width (optional)" value={maxWidth} onChange={setMaxWidth} min={1} suffix="px" hint="Larger pictures are scaled down to this width." />}
            </div>
            {target && (
              <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Size presets">
                {PRESETS.map((kb) => (
                  <button
                    key={kb}
                    type="button"
                    aria-pressed={Number(targetKb) === kb}
                    onClick={() => setTargetKb(kb)}
                    className="pill" data-active={!!(Number(targetKb) === kb)}
                  >
                    {kb >= 1000 ? `${kb / 1000} MB` : `${kb} KB`}
                  </button>
                ))}
              </div>
            )}
            {!target && items.length > 0 && (
              <label className="mt-4 inline-block cursor-pointer text-sm font-semibold text-[var(--fg)] underline underline-offset-4">
                Add more images
                <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { add(e.target.files); e.target.value = ''; }} />
              </label>
            )}
            {missed && <p role="alert" className="mt-3 text-sm font-medium text-[#dc2626]">Could not reach that size without making the picture very small. Try a larger target.</p>}
          </Panel>
          <ResultList results={results} loading={loading} error={failure} />
        </>
      )}
    </div>
  );
}
