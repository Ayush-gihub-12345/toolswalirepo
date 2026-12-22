import React, { useState } from 'react';
import { MIME, outputName, splitGrid } from '../lib/image-ops.js';
import { canvasToBlob, drawScaled } from '../lib/image-canvas.js';
import { Dropzone, Num, Panel, ResultList, Select, SourceBar, useAsyncValue, useImages } from './shared.jsx';

/** Cut a picture into a grid of equal tiles (Instagram grids, sprite sheets, puzzles) and download them. */
export default function ImageSplitter() {
  const { item, error, busy, add, addSample, clear } = useImages();
  const [rows, setRows] = useState(2);
  const [cols, setCols] = useState(3);
  const [format, setFormat] = useState('png');

  const r = Math.min(12, Math.max(1, Math.round(Number(rows) || 1)));
  const c = Math.min(12, Math.max(1, Math.round(Number(cols) || 1)));

  const { value: results, loading, error: failure } = useAsyncValue(async () => {
    if (!item) return null;
    const out = [];
    for (const tile of splitGrid(item.width, item.height, r, c)) {
      const blob = await canvasToBlob(drawScaled(item.img, tile.w, tile.h, tile), MIME[format], 0.92);
      out.push({ id: `${tile.row}-${tile.col}`, name: outputName(item.name, format, `-r${tile.row + 1}c${tile.col + 1}`), blob, width: tile.w, height: tile.h });
    }
    return out;
  }, [item, r, c, format], { delay: 200 });

  return (
    <div>
      {!item ? (
        <Dropzone busy={busy} error={error} onFiles={add} onSample={() => addSample()} />
      ) : (
        <>
          <SourceBar item={item} onClear={clear} />
          <Panel title="Grid">
            <div className="grid gap-4 sm:grid-cols-3">
              <Num label="Rows" value={rows} onChange={setRows} min={1} max={12} />
              <Num label="Columns" value={cols} onChange={setCols} min={1} max={12} />
              <Select label="Save as" value={format} onChange={setFormat} options={[{ value: 'png', label: 'PNG' }, { value: 'jpg', label: 'JPG' }, { value: 'webp', label: 'WebP' }]} />
            </div>
            <div className="relative mx-auto mt-5 inline-block max-w-full" data-testid="split-preview">
              <img src={item.url} alt="Preview with grid lines" className="block max-h-80 max-w-full rounded-lg border border-[var(--line)]" />
              {Array.from({ length: c - 1 }, (_, i) => <span key={`v${i}`} className="pointer-events-none absolute inset-y-0 border-l-2 border-dashed border-white mix-blend-difference" style={{ left: `${((i + 1) / c) * 100}%` }} />)}
              {Array.from({ length: r - 1 }, (_, i) => <span key={`h${i}`} className="pointer-events-none absolute inset-x-0 border-t-2 border-dashed border-white mix-blend-difference" style={{ top: `${((i + 1) / r) * 100}%` }} />)}
            </div>
            <p className="mt-3 tabular-nums text-sm text-muted">{r * c} tiles</p>
          </Panel>
          <ResultList results={results} loading={loading} error={failure} />
        </>
      )}
    </div>
  );
}
