import React, { useState } from 'react';
import { MIME, outputName } from '../lib/image-ops.js';
import { canvasToBlob, imageToCanvas } from '../lib/image-canvas.js';
import { Dropzone, Panel, ResultList, Select, Slider, SourceBar, useAsyncValue, useImages } from './shared.jsx';

const FORMATS = [
  { value: 'png', label: 'PNG (lossless, keeps transparency)' },
  { value: 'jpg', label: 'JPG (small photos, no transparency)' },
  { value: 'webp', label: 'WebP (smallest, modern)' },
];

/**
 * Converts pictures between PNG, JPG and WebP. With `tool.config.to` the target format is fixed (PNG to JPG and so on);
 * otherwise the visitor chooses. Several files can be converted at once.
 */
export default function ImageConverter({ tool }) {
  const cfg = tool?.config || {};
  const { items, error, busy, add, addSample, clear } = useImages({ multiple: true });
  const [format, setFormat] = useState(cfg.to || 'png');
  const [quality, setQuality] = useState(90);
  const lossy = format !== 'png';

  const { value: results, loading, error: failure } = useAsyncValue(
    () => Promise.all(items.map(async (i) => {
      const blob = await canvasToBlob(imageToCanvas(i.img), MIME[format], quality / 100);
      return { id: i.id, name: outputName(i.name, format), blob, beforeBytes: i.size, width: i.width, height: i.height };
    })),
    [items, format, quality],
  );

  return (
    <div>
      {!items.length ? (
        <Dropzone
          multiple
          busy={busy}
          error={error}
          onFiles={add}
          onSample={() => addSample()}
          accept={cfg.accept || 'image/*'}
          hint={cfg.from ? `Choose ${cfg.from} files, or any image your browser can open.` : undefined}
        />
      ) : (
        <>
          {items.length === 1 ? <SourceBar item={items[0]} onClear={clear} /> : (
            <div className="card mb-5 flex flex-wrap items-center justify-between gap-3 p-3">
              <p className="text-sm font-semibold text-[var(--fg)]">{items.length} images selected</p>
              <button type="button" onClick={clear} className="btn btn-soft btn-sm">Clear all</button>
            </div>
          )}
          <Panel title="Settings">
            <div className="grid gap-4 sm:grid-cols-2">
              {!cfg.to && <Select label="Convert to" value={format} onChange={setFormat} options={FORMATS} />}
              {lossy && <Slider label="Quality" value={quality} onChange={setQuality} min={30} max={100} suffix="%" />}
            </div>
            {format === 'jpg' && <p className="mt-3 text-xs text-muted">JPG has no transparency, so transparent areas become white.</p>}
            <label className="mt-4 inline-block cursor-pointer text-sm font-semibold text-[var(--fg)] underline underline-offset-4">
              Add more images
              <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { add(e.target.files); e.target.value = ''; }} />
            </label>
            {error && <p role="alert" className="mt-3 text-sm font-medium text-[#dc2626]">{error}</p>}
          </Panel>
          <ResultList results={results} loading={loading} error={failure} checker={format !== 'jpg'} />
        </>
      )}
    </div>
  );
}
