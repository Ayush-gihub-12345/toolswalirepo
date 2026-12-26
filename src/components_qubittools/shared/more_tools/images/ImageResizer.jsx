import React, { useEffect, useMemo, useState } from 'react';
import { MIME, containRect, coverRect, fitDims, mmToPx, outputName, scaleByPercent } from '../lib/image-ops.js';
import { canvasToBlob, makeCanvas } from '../lib/image-canvas.js';
import { Check, Dropzone, Num, Panel, ResultList, Select, Slider, SourceBar, useAsyncValue, useImages } from './shared.jsx';

const FORMATS = [{ value: 'jpg', label: 'JPG' }, { value: 'png', label: 'PNG' }, { value: 'webp', label: 'WebP' }];

/** Resize to exact pixels, a percentage or a preset size. Presets (`tool.config.presets`) crop to fill, fit with a border or stretch. */
export default function ImageResizer({ tool }) {
  const cfg = tool?.config || {};
  const presets = cfg.presets || null;
  const usesMm = !!cfg.mm;
  const { items, item, error, busy, add, addSample, clear } = useImages({ multiple: !presets });
  const [mode, setMode] = useState(presets ? 'preset' : 'pixels');
  const [width, setWidth] = useState('');
  const [height, setHeight] = useState('');
  const [lock, setLock] = useState(true);
  const [percent, setPercent] = useState(50);
  const [presetId, setPresetId] = useState(presets?.[0]?.id || '');
  const [dpi, setDpi] = useState(300);
  const [fit, setFit] = useState('cover');
  const [focusX, setFocusX] = useState(50);
  const [focusY, setFocusY] = useState(40);
  const [bg, setBg] = useState('#ffffff');
  const [format, setFormat] = useState(cfg.format || 'jpg');
  const [upscale, setUpscale] = useState(true);

  useEffect(() => {
    if (item) {
      setWidth(item.width);
      setHeight(item.height);
    }
  }, [item]);

  const preset = useMemo(() => presets?.find((p) => p.id === presetId) || null, [presets, presetId]);
  const presetSize = preset ? (usesMm ? { w: mmToPx(preset.mmW, dpi), h: mmToPx(preset.mmH, dpi) } : { w: preset.w, h: preset.h }) : null;

  const onWidth = (v) => {
    setWidth(v);
    if (lock && item && Number(v) > 0) setHeight(Math.round((Number(v) * item.height) / item.width));
  };
  const onHeight = (v) => {
    setHeight(v);
    if (lock && item && Number(v) > 0) setWidth(Math.round((Number(v) * item.width) / item.height));
  };

  const { value: results, loading, error: failure } = useAsyncValue(
    () => Promise.all(items.map(async (i) => {
      let w;
      let h;
      if (mode === 'preset' && presetSize) {
        ({ w, h } = presetSize);
      } else if (mode === 'percent') {
        ({ w, h } = scaleByPercent(i.width, i.height, percent));
      } else {
        const tw = Number(width);
        const th = Number(height);
        if (lock) ({ w, h } = fitDims(i.width, i.height, tw || 0, th || 0, upscale));
        else { w = tw || i.width; h = th || i.height; }
      }
      if (!(w > 0 && h > 0)) throw new Error('Enter a width or a height.');
      if (w * h > 100000000) throw new Error('That size is too large for a browser to draw. Try a smaller one.');
      const canvas = makeCanvas(w, h);
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      if (mode === 'preset' && fit === 'cover') {
        const r = coverRect(i.width, i.height, w, h, focusX / 100, focusY / 100);
        ctx.drawImage(i.img, r.sx, r.sy, r.sw, r.sh, 0, 0, w, h);
      } else if (mode === 'preset' && fit === 'contain') {
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
        const r = containRect(i.width, i.height, w, h);
        ctx.drawImage(i.img, r.dx, r.dy, r.dw, r.dh);
      } else {
        ctx.drawImage(i.img, 0, 0, w, h);
      }
      const blob = await canvasToBlob(canvas, MIME[format], 0.92);
      return { id: i.id, name: outputName(i.name, format, `-${w}x${h}`), blob, beforeBytes: i.size, width: w, height: h };
    })),
    [items, mode, width, height, lock, percent, presetId, dpi, fit, focusX, focusY, bg, format, upscale],
    { delay: 200 },
  );

  return (
    <div>
      {!items.length ? (
        <Dropzone multiple={!presets} busy={busy} error={error} onFiles={add} onSample={() => addSample()} />
      ) : (
        <>
          {items.length === 1 ? <SourceBar item={items[0]} onClear={clear} /> : (
            <div className="card mb-5 flex items-center justify-between p-3">
              <p className="text-sm font-semibold text-[var(--fg)]">{items.length} images selected</p>
              <button type="button" onClick={clear} className="btn btn-soft btn-sm">Clear all</button>
            </div>
          )}
          <Panel title="Size">
            {!presets && (
              <div className="mb-4 inline-flex rounded-xl bg-[var(--surface-2)] p-1" role="group" aria-label="Resize by">
                {[['pixels', 'Pixels'], ['percent', 'Percent']].map(([id, label]) => (
                  <button key={id} type="button" aria-pressed={mode === id} onClick={() => setMode(id)} className="pill" data-active={!!(mode === id)}>{label}</button>
                ))}
              </div>
            )}
            {mode === 'pixels' && (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Num label="Width" value={width} onChange={onWidth} min={1} suffix="px" />
                  <Num label="Height" value={height} onChange={onHeight} min={1} suffix="px" />
                </div>
                <div className="mt-3 flex flex-wrap gap-5">
                  <Check label="Keep the proportions" checked={lock} onChange={setLock} />
                  <Check label="Allow making it larger" checked={upscale} onChange={setUpscale} />
                </div>
              </>
            )}
            {mode === 'percent' && <Slider label="Scale" value={percent} onChange={setPercent} min={5} max={200} suffix="%" />}
            {mode === 'preset' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <Select label={cfg.presetLabel || 'Size'} value={presetId} onChange={setPresetId} options={presets.map((p) => ({ value: p.id, label: usesMm ? `${p.label} (${p.mmW} x ${p.mmH} mm)` : `${p.label} (${p.w} x ${p.h})` }))} />
                {usesMm && <Select label="Print resolution" value={String(dpi)} onChange={(v) => setDpi(Number(v))} options={[{ value: '300', label: '300 DPI (standard)' }, { value: '600', label: '600 DPI (sharper)' }]} />}
                <Select label="How to fit" value={fit} onChange={setFit} options={[{ value: 'cover', label: 'Crop to fill (no borders)' }, { value: 'contain', label: 'Fit inside with a border' }, { value: 'stretch', label: 'Stretch to exact size' }]} />
                {fit === 'contain' && (
                  <label className="block"><span className="mb-1.5 block text-sm font-semibold text-[var(--fg)]">Border colour</span><input type="color" value={bg} onChange={(e) => setBg(e.target.value)} className="input !p-1 w-full" /></label>
                )}
                {fit === 'cover' && (
                  <>
                    <Slider label="Move crop left / right" value={focusX} onChange={setFocusX} suffix="%" />
                    <Slider label="Move crop up / down" value={focusY} onChange={setFocusY} suffix="%" />
                  </>
                )}
                {presetSize && <p className="tabular-nums text-sm text-muted sm:col-span-2">Output: {presetSize.w} x {presetSize.h} px</p>}
              </div>
            )}
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Select label="Save as" value={format} onChange={setFormat} options={FORMATS} />
            </div>
          </Panel>
          <ResultList results={results} loading={loading} error={failure} />
        </>
      )}
    </div>
  );
}
