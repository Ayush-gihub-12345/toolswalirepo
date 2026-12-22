import React, { useEffect, useRef, useState } from 'react';
import { hexToRgb, outputName, removeColorData, rgbToHex } from '../lib/image-ops.js';
import { canvasToBlob, getImageData, imageToCanvas, makeCanvas } from '../lib/image-canvas.js';
import { Dropzone, Panel, ResultCard, Slider, SourceBar, useAsyncValue, useImages } from './shared.jsx';

/** Make a solid background (white, a studio colour, a green screen) transparent. Click the picture to choose the colour. */
export default function TransparentBackground() {
  const { item, error, busy, add, addSample, clear } = useImages();
  const [color, setColor] = useState('#FFFFFF');
  const [tolerance, setTolerance] = useState(40);
  const [feather, setFeather] = useState(25);
  const sampler = useRef(null);

  useEffect(() => {
    if (!item) return;
    const canvas = imageToCanvas(item.img);
    sampler.current = canvas;
    const px = canvas.getContext('2d').getImageData(0, 0, 1, 1).data;
    setColor(rgbToHex(px[0], px[1], px[2]));
  }, [item]);

  const pick = (event) => {
    if (!sampler.current) return;
    const r = event.currentTarget.getBoundingClientRect();
    const x = Math.min(item.width - 1, Math.max(0, Math.floor(((event.clientX - r.left) * item.width) / r.width)));
    const y = Math.min(item.height - 1, Math.max(0, Math.floor(((event.clientY - r.top) * item.height) / r.height)));
    const px = sampler.current.getContext('2d').getImageData(x, y, 1, 1).data;
    setColor(rgbToHex(px[0], px[1], px[2]));
  };

  const { value: out, error: failure } = useAsyncValue(async () => {
    if (!item) return null;
    const canvas = makeCanvas(item.width, item.height);
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(item.img, 0, 0);
    const data = getImageData(canvas);
    removeColorData(data.data, hexToRgb(color) || { r: 255, g: 255, b: 255 }, tolerance, feather);
    ctx.putImageData(data, 0, 0);
    return canvasToBlob(canvas, 'image/png');
  }, [item, color, tolerance, feather], { delay: 150 });

  return (
    <div>
      {!item ? (
        <Dropzone busy={busy} error={error} onFiles={add} onSample={() => addSample({ plainBackground: true, width: 900, height: 600 })} sampleLabel="Try a sample (white background)" />
      ) : (
        <>
          <SourceBar item={item} onClear={clear} />
          <Panel title="Pick the colour to remove">
            <p className="mb-3 text-sm text-muted">Click the background in the picture. The colour you click is removed everywhere it appears.</p>
            <div className="flex justify-center">
              <img src={item.url} alt="Click the background colour" onClick={pick} draggable={false} className="max-h-72 max-w-full cursor-crosshair rounded-lg border border-[var(--line)]" data-testid="picker-image" />
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold text-[var(--fg)]">Colour to remove</span>
                <span className="flex items-center gap-3">
                  <input type="color" value={color.toLowerCase()} onChange={(e) => setColor(e.target.value.toUpperCase())} className="input !p-1 w-16" />
                  <span className="tabular-nums text-sm text-[var(--fg)]" data-testid="picked-color">{color}</span>
                </span>
              </label>
              <Slider label="How similar" value={tolerance} onChange={setTolerance} min={0} max={120} />
              <Slider label="Soft edge" value={feather} onChange={setFeather} min={0} max={80} />
            </div>
          </Panel>
          {failure && <p role="alert" className="mt-4 text-sm font-medium text-[#dc2626]">{failure}</p>}
          {out && <ResultCard blob={out} name={outputName(item.name, 'png', '-transparent')} width={item.width} height={item.height} checker />}
        </>
      )}
    </div>
  );
}
