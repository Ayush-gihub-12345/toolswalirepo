import React, { useState } from 'react';
import { Blank } from "../icons.jsx";
import { MIME, blurData, outputName, pixelateData } from '../lib/image-ops.js';
import { canvasToBlob, getImageData, imageToCanvas } from '../lib/image-canvas.js';
import RegionOverlay from './RegionOverlay.jsx';
import { Btn, DownloadButton, Dropzone, Panel, Select, Slider, SourceBar, useAsyncValue, useBlobUrl, useImages } from './shared.jsx';

/** Hide faces, plates or text: drag boxes over the picture and blur or pixelate just those areas. */
export default function PixelateBlur() {
  const { item, error, busy, add, addSample, clear } = useImages();
  const [regions, setRegions] = useState([]);
  const [mode, setMode] = useState('pixelate');
  const [strength, setStrength] = useState(50);
  const [format, setFormat] = useState('png');

  const { value: out, error: failure } = useAsyncValue(async () => {
    if (!item) return null;
    const canvas = imageToCanvas(item.img);
    if (regions.length) {
      const image = getImageData(canvas);
      const scale = Math.max(item.width, item.height) / 800;
      for (const r of regions) {
        if (mode === 'blur') blurData(image.data, canvas.width, canvas.height, r, Math.max(2, Math.round((strength / 100) * 24 * scale)));
        else pixelateData(image.data, canvas.width, canvas.height, r, Math.max(3, Math.round((strength / 100) * 36 * scale)));
      }
      canvas.getContext('2d').putImageData(image, 0, 0);
    }
    return canvasToBlob(canvas, MIME[format], 0.92);
  }, [item, regions, mode, strength, format], { delay: 120 });
  const url = useBlobUrl(out);

  return (
    <div>
      {!item ? (
        <Dropzone busy={busy} error={error} onFiles={add} onSample={() => addSample()} />
      ) : (
        <>
          <SourceBar item={item} onClear={() => { clear(); setRegions([]); }} />
          <Panel title="Mark the areas to hide">
            <p className="mb-3 text-sm text-muted">Drag a box over each area. Draw as many as you need; the preview updates straight away.</p>
            <div className="flex justify-center">
              <RegionOverlay width={item.width} height={item.height} draw rects={regions} onDraw={(r) => setRegions((prev) => [...prev, r])}>
                <img src={url || item.url} alt="Preview. Drag to mark an area." draggable={false} className="block max-h-[28rem] max-w-full" data-testid="blur-preview" />
              </RegionOverlay>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              <Select label="Effect" value={mode} onChange={setMode} options={[{ value: 'pixelate', label: 'Pixelate (blocks)' }, { value: 'blur', label: 'Blur (smooth)' }]} />
              <Slider label="Strength" value={strength} onChange={setStrength} min={5} max={100} suffix="%" />
              <Select label="Save as" value={format} onChange={setFormat} options={[{ value: 'png', label: 'PNG' }, { value: 'jpg', label: 'JPG' }, { value: 'webp', label: 'WebP' }]} />
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Btn variant="outline" icon={Blank} disabled={!regions.length} onClick={() => setRegions((r) => r.slice(0, -1))}>Undo last box</Btn>
              <Btn variant="outline" disabled={!regions.length} onClick={() => setRegions([])}>Clear all</Btn>
              <Btn variant="outline" icon={Blank} onClick={() => setRegions((r) => [...r, { x: 0, y: 0, w: item.width, h: item.height }])}>Whole picture</Btn>
              <span className="tabular-nums text-sm text-muted" data-testid="region-count">{regions.length} area{regions.length === 1 ? '' : 's'} marked</span>
            </div>
          </Panel>
          {failure && <p role="alert" className="mt-4 text-sm font-medium text-[#dc2626]">{failure}</p>}
          {out && (
            <div className="mt-5 flex justify-end">
              <DownloadButton blob={out} name={outputName(item.name, format, '-hidden')} label="Download picture" disabled={!regions.length} />
            </div>
          )}
        </>
      )}
    </div>
  );
}
