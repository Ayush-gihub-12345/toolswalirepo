import React, { useEffect, useState } from 'react';
import { MIME, clampRect, cropFromAspect, outputName } from '../lib/image-ops.js';
import { canvasToBlob, drawScaled } from '../lib/image-canvas.js';
import RegionOverlay from './RegionOverlay.jsx';
import { Dropzone, Num, Panel, ResultCard, Select, SourceBar, useAsyncValue, useImages } from './shared.jsx';

const RATIOS = [
  { value: '0', label: 'Free (any shape)' },
  { value: '1', label: '1:1 square' },
  { value: '1.3333', label: '4:3' },
  { value: '1.5', label: '3:2' },
  { value: '1.7778', label: '16:9' },
  { value: '0.8', label: '4:5 portrait' },
  { value: '0.5625', label: '9:16 story' },
];

/** Drag a box on the picture (or type exact numbers) and save the cropped part. */
export default function ImageCropper() {
  const { item, error, busy, add, addSample, clear } = useImages();
  const [rect, setRect] = useState(null);
  const [ratio, setRatio] = useState('0');
  const [format, setFormat] = useState('png');

  useEffect(() => {
    if (item) setRect(cropFromAspect(item.width, item.height, 4, 3));
    else setRect(null);
  }, [item]);

  const pickRatio = (value) => {
    setRatio(value);
    const r = Number(value);
    if (item && r > 0) setRect(cropFromAspect(item.width, item.height, r, 1));
  };

  const edit = (key, value) => {
    if (!item || !rect || value === '') return;
    let next = { ...rect, [key]: Number(value) };
    const r = Number(ratio);
    if (r > 0 && key === 'w') next.h = Math.round(next.w / r);
    if (r > 0 && key === 'h') next.w = Math.round(next.h * r);
    next = clampRect(next, item.width, item.height);
    setRect(next);
  };

  const { value: out, error: failure } = useAsyncValue(async () => {
    if (!item || !rect) return null;
    const canvas = drawScaled(item.img, rect.w, rect.h, rect);
    return { blob: await canvasToBlob(canvas, MIME[format], 0.92), width: rect.w, height: rect.h };
  }, [item, rect, format], { delay: 150 });

  return (
    <div>
      {!item ? (
        <Dropzone busy={busy} error={error} onFiles={add} onSample={() => addSample()} />
      ) : (
        <>
          <SourceBar item={item} onClear={clear} />
          <Panel title="Choose the area">
            <p className="mb-3 text-sm text-muted">Drag on the picture to draw a new box, drag inside the box to move it, or drag a corner to resize it.</p>
            <div className="flex justify-center">
              {rect && (
                <RegionOverlay width={item.width} height={item.height} rect={rect} onChange={setRect} ratio={Number(ratio)}>
                  <img src={item.url} alt="Picture to crop" draggable={false} className="block max-h-[28rem] max-w-full" />
                </RegionOverlay>
              )}
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              <Select label="Shape" value={ratio} onChange={pickRatio} options={RATIOS} />
              <Select label="Save as" value={format} onChange={setFormat} options={[{ value: 'png', label: 'PNG' }, { value: 'jpg', label: 'JPG' }, { value: 'webp', label: 'WebP' }]} />
            </div>
            {rect && (
              <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                <Num label="Left" value={rect.x} onChange={(v) => edit('x', v)} min={0} suffix="px" />
                <Num label="Top" value={rect.y} onChange={(v) => edit('y', v)} min={0} suffix="px" />
                <Num label="Width" value={rect.w} onChange={(v) => edit('w', v)} min={1} suffix="px" />
                <Num label="Height" value={rect.h} onChange={(v) => edit('h', v)} min={1} suffix="px" />
              </div>
            )}
          </Panel>
          {failure && <p role="alert" className="mt-4 text-sm font-medium text-[#dc2626]">{failure}</p>}
          {out && <ResultCard blob={out.blob} name={outputName(item.name, format, '-cropped')} width={out.width} height={out.height} />}
        </>
      )}
    </div>
  );
}
