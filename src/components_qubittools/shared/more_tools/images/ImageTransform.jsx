import React, { useState } from 'react';
import { Blank } from "../icons.jsx";
import { MIME, outputName } from '../lib/image-ops.js';
import { canvasToBlob, makeCanvas } from '../lib/image-canvas.js';
import { Btn, Dropzone, Panel, ResultCard, Select, Slider, SourceBar, useAsyncValue, useImages } from './shared.jsx';

/** Canvas holding `img` rotated by `angle` degrees (any angle) and optionally mirrored. */
export function drawTransformed(img, angle, flipH, flipV, background = null) {
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  const rad = (angle * Math.PI) / 180;
  const cos = Math.abs(Math.cos(rad));
  const sin = Math.abs(Math.sin(rad));
  const canvas = makeCanvas(Math.round(w * cos + h * sin), Math.round(w * sin + h * cos));
  const ctx = canvas.getContext('2d');
  if (background) {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate(rad);
  ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
  ctx.drawImage(img, -w / 2, -h / 2);
  return canvas;
}

/** Rotate in 90 degree steps or by any angle, and flip horizontally or vertically. */
export default function ImageTransform() {
  const { item, error, busy, add, addSample, clear } = useImages();
  const [angle, setAngle] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [format, setFormat] = useState('png');

  const turn = (delta) => setAngle((a) => {
    const next = (((a + delta) % 360) + 540) % 360 - 180;
    return next === -180 ? 180 : next;
  });
  const reset = () => { setAngle(0); setFlipH(false); setFlipV(false); };

  const { value: out, error: failure } = useAsyncValue(async () => {
    if (!item) return null;
    const canvas = drawTransformed(item.img, angle, flipH, flipV, format === 'jpg' ? '#ffffff' : null);
    return { blob: await canvasToBlob(canvas, MIME[format], 0.92), width: canvas.width, height: canvas.height };
  }, [item, angle, flipH, flipV, format], { delay: 120 });

  return (
    <div>
      {!item ? (
        <Dropzone busy={busy} error={error} onFiles={add} onSample={() => addSample()} />
      ) : (
        <>
          <SourceBar item={item} onClear={clear} />
          <Panel title="Rotate and flip">
            <div className="flex flex-wrap gap-2">
              <Btn variant="outline" icon={Blank} onClick={() => turn(-90)} aria-label="Rotate left 90 degrees">Left 90°</Btn>
              <Btn variant="outline" icon={Blank} onClick={() => turn(90)} aria-label="Rotate right 90 degrees">Right 90°</Btn>
              <Btn variant="outline" onClick={() => turn(180)}>180°</Btn>
              <Btn variant="outline" icon={Blank} onClick={() => setFlipH((v) => !v)} aria-pressed={flipH}>Flip horizontal</Btn>
              <Btn variant="outline" icon={Blank} onClick={() => setFlipV((v) => !v)} aria-pressed={flipV}>Flip vertical</Btn>
              <Btn variant="ghost" onClick={reset}>Reset</Btn>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Slider label="Exact angle" value={angle} onChange={setAngle} min={-180} max={180} suffix="°" />
              <Select label="Save as" value={format} onChange={setFormat} options={[{ value: 'png', label: 'PNG (corners stay transparent)' }, { value: 'jpg', label: 'JPG (corners become white)' }, { value: 'webp', label: 'WebP' }]} />
            </div>
          </Panel>
          {failure && <p role="alert" className="mt-4 text-sm font-medium text-[#dc2626]">{failure}</p>}
          {out && <ResultCard blob={out.blob} name={outputName(item.name, format, '-rotated')} width={out.width} height={out.height} checker={format !== 'jpg'} />}
        </>
      )}
    </div>
  );
}
