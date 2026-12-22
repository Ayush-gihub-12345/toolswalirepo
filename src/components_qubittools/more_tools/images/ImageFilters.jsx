import React, { useState } from 'react';
import { MIME, adjustData, blurData, grayscaleData, fitDims, invertData, outputName, sepiaData, sharpenData, warmthData } from '../lib/image-ops.js';
import { canvasToBlob, drawScaled, getImageData } from '../lib/image-canvas.js';
import { Btn, Dropzone, Panel, ResultCard, Select, Slider, SourceBar, useAsyncValue, useImages } from './shared.jsx';

export const FILTER_PRESETS = {
  none: { label: 'Original', gray: 0, sepia: 0, invert: false, brightness: 0, contrast: 0, saturation: 0, blur: 0 },
  grayscale: { label: 'Black and white', gray: 1, sepia: 0, invert: false, brightness: 0, contrast: 0, saturation: 0, blur: 0 },
  sepia: { label: 'Sepia', gray: 0, sepia: 1, invert: false, brightness: 0, contrast: 0, saturation: 0, blur: 0 },
  invert: { label: 'Invert', gray: 0, sepia: 0, invert: true, brightness: 0, contrast: 0, saturation: 0, blur: 0 },
  punchy: { label: 'High contrast', gray: 0, sepia: 0, invert: false, brightness: 0, contrast: 35, saturation: 25, blur: 0 },
  faded: { label: 'Faded', gray: 0, sepia: 0.25, invert: false, brightness: 10, contrast: -20, saturation: -25, blur: 0 },
  noir: { label: 'Noir', gray: 1, sepia: 0, invert: false, brightness: -5, contrast: 45, saturation: 0, blur: 0 },
};

/** Apply one canvas worth of filters. Exported so the Pro studio uses exactly the same maths. */
export function applyFilters(canvas, s) {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const image = getImageData(canvas);
  const d = image.data;
  if (s.gray) grayscaleData(d, s.gray);
  if (s.sepia) sepiaData(d, s.sepia);
  if (s.invert) invertData(d);
  if (s.brightness || s.contrast || s.saturation) adjustData(d, s);
  if (s.warmth) warmthData(d, s.warmth);
  if (s.blur > 0) blurData(d, canvas.width, canvas.height, { x: 0, y: 0, w: canvas.width, h: canvas.height }, s.blur);
  if (s.sharpen > 0) sharpenData(d, canvas.width, canvas.height, s.sharpen);
  ctx.putImageData(image, 0, 0);
  return canvas;
}

/** One-click looks (black and white, sepia, invert...) plus brightness, contrast, saturation and blur. */
export default function ImageFilters({ tool }) {
  const start = tool?.config?.preset || 'none';
  const { item, error, busy, add, addSample, clear } = useImages();
  const [look, setLook] = useState(start);
  const [s, setS] = useState({ ...FILTER_PRESETS[start] });
  const [format, setFormat] = useState('png');

  const choose = (key) => { setLook(key); setS({ ...FILTER_PRESETS[key] }); };
  const set = (key) => (value) => { setLook('custom'); setS((prev) => ({ ...prev, [key]: value })); };

  const { value: out, error: failure } = useAsyncValue(async () => {
    if (!item) return null;
    const size = fitDims(item.width, item.height, 4000, 4000);
    const canvas = applyFilters(drawScaled(item.img, size.w, size.h), s);
    return { blob: await canvasToBlob(canvas, MIME[format], 0.92), width: size.w, height: size.h };
  }, [item, s, format], { delay: 150 });

  return (
    <div>
      {!item ? (
        <Dropzone busy={busy} error={error} onFiles={add} onSample={() => addSample()} />
      ) : (
        <>
          <SourceBar item={item} onClear={clear} />
          <Panel title="Look">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter looks">
              {Object.entries(FILTER_PRESETS).map(([key, p]) => (
                <button key={key} type="button" aria-pressed={look === key} onClick={() => choose(key)} className="pill" data-active={!!(look === key)}>{p.label}</button>
              ))}
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Slider label="Brightness" value={s.brightness} onChange={set('brightness')} min={-100} max={100} />
              <Slider label="Contrast" value={s.contrast} onChange={set('contrast')} min={-100} max={100} />
              <Slider label="Saturation" value={s.saturation} onChange={set('saturation')} min={-100} max={100} />
              <Slider label="Blur" value={s.blur} onChange={set('blur')} min={0} max={20} suffix=" px" />
              <Slider label="Black and white" value={Math.round(s.gray * 100)} onChange={(v) => set('gray')(v / 100)} suffix="%" />
              <Slider label="Sepia" value={Math.round(s.sepia * 100)} onChange={(v) => set('sepia')(v / 100)} suffix="%" />
              <Select label="Save as" value={format} onChange={setFormat} options={[{ value: 'png', label: 'PNG' }, { value: 'jpg', label: 'JPG' }, { value: 'webp', label: 'WebP' }]} />
              <div className="flex items-end"><Btn variant="outline" onClick={() => choose('none')}>Reset</Btn></div>
            </div>
          </Panel>
          {failure && <p role="alert" className="mt-4 text-sm font-medium text-[#dc2626]">{failure}</p>}
          {out && <ResultCard blob={out.blob} name={outputName(item.name, format, `-${look}`)} width={out.width} height={out.height} />}
        </>
      )}
    </div>
  );
}
