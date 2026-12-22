import React, { useEffect, useState } from 'react';
import { Blank, Download, Loader2 } from "../icons.jsx";
import { MIME, cropFromAspect, fitDims, outputName, searchQuality } from '../lib/image-ops.js';
import { canvasToBlob, downloadBlob, drawScaled, renderShape } from '../lib/image-canvas.js';
import { drawTransformed } from './ImageTransform.jsx';
import { FILTER_PRESETS, applyFilters } from './ImageFilters.jsx';
import { drawWatermark } from './Watermark.jsx';
import RegionOverlay from './RegionOverlay.jsx';
import { Btn, Check, Dropzone, Field, Num, Panel, ResultCard, Select, Slider, SourceBar, Text, useAsyncValue, useBlobUrl, useImages } from './shared.jsx';

const TABS = [['crop', 'Crop'], ['rotate', 'Rotate'], ['adjust', 'Adjust'], ['resize', 'Resize'], ['shape', 'Shape'], ['text', 'Watermark'], ['export', 'Export']];
const RATIOS = [['0', 'Free'], ['1', '1:1'], ['1.3333', '4:3'], ['1.7778', '16:9'], ['0.8', '4:5'], ['0.5625', '9:16']];

const START = {
  crop: null, ratio: '0', angle: 0, flipH: false, flipV: false,
  ...FILTER_PRESETS.none, sharpen: 0, warmth: 0, maxW: '', maxH: '',
  shape: 'none', radius: 20, border: 0, borderColor: '#ffffff', padding: 0, bgOn: false, bg: '#ffffff', square: '', squareColor: '#ffffff',
  wmText: '', wmSize: 6, wmOpacity: 65, wmPos: 'br', wmTile: false,
  format: 'jpg', quality: 85, useTarget: false, targetKb: 200,
};

/**
 * The studio pipeline: crop, rotate and flip, resize, filters, watermark. `previewMax` renders a smaller copy fast;
 * without it the picture is produced at full resolution for export.
 */
export function renderStudio(item, s, { previewMax = 0 } = {}) {
  const crop = s.crop || { x: 0, y: 0, w: item.width, h: item.height };
  const rad = (s.angle * Math.PI) / 180;
  const fullW = Math.abs(crop.w * Math.cos(rad)) + Math.abs(crop.h * Math.sin(rad));
  const fullH = Math.abs(crop.w * Math.sin(rad)) + Math.abs(crop.h * Math.cos(rad));
  const limit = fitDims(fullW, fullH, Number(s.maxW) || 0, Number(s.maxH) || 0, false);
  let total = Number(s.maxW) || Number(s.maxH) ? limit.w / fullW : 1;
  if (previewMax) total *= Math.min(1, previewMax / Math.max(fullW * total, fullH * total));
  const base = drawScaled(item.img, Math.max(1, crop.w * total), Math.max(1, crop.h * total), crop);
  const canvas = drawTransformed(base, s.angle, s.flipH, s.flipV, s.format === 'jpg' ? '#ffffff' : null);
  applyFilters(canvas, { ...s, blur: s.blur * total });
  drawWatermark(canvas, { text: s.wmText, size: s.wmSize, opacity: s.wmOpacity, position: s.wmPos, tile: s.wmTile });
  if (s.shape === 'none' && !s.border && !s.padding && !s.bgOn && !s.square) return canvas;
  return renderShape(canvas, {
    shape: s.shape,
    radius: s.radius,
    border: s.border * total,
    borderColor: s.borderColor,
    padding: s.padding * total,
    bg: s.bgOn ? s.bg : '',
    square: s.square || false,
    squareColor: s.squareColor,
  });
}

/** Pro: one editor for the whole job. Crop, rotate, adjust, resize, watermark and export at an exact size, all in the browser. */
export default function ImageStudio() {
  const { item, error, busy, add, addSample, clear } = useImages();
  const [s, setS] = useState(START);
  const [tab, setTab] = useState('crop');
  const [showOriginal, setShowOriginal] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exported, setExported] = useState(null);
  const [failure, setFailure] = useState('');
  const [auto, setAuto] = useState(true);
  const set = (patch) => { setExported(null); setS((prev) => ({ ...prev, ...patch })); };

  useEffect(() => {
    setS(START);
    setExported(null);
    setTab('crop');
  }, [item]);

  const { value: preview } = useAsyncValue(async () => {
    if (!item || tab === 'crop' || showOriginal) return null;
    return canvasToBlob(renderStudio(item, s, { previewMax: 900 }), 'image/png');
  }, [item, s, tab, showOriginal], { delay: 120 });
  const previewUrl = useBlobUrl(preview);

  const exportNow = async () => {
    setExporting(true);
    setFailure('');
    try {
      const canvas = renderStudio(item, s);
      const mime = MIME[s.format];
      let blob;
      if (s.useTarget && s.format !== 'png') {
        const found = await searchQuality(async (q) => (await canvasToBlob(canvas, mime, q)).size, Math.max(1, Number(s.targetKb)) * 1024, { min: 0.1, steps: 7 });
        blob = await canvasToBlob(canvas, mime, found.quality);
        if (!found.ok) setFailure('Could not reach the target size at this resolution. Use the Resize tab to make the picture smaller.');
      } else {
        blob = await canvasToBlob(canvas, mime, s.quality / 100);
      }
      setExported({ blob, width: canvas.width, height: canvas.height });
      if (auto) downloadBlob(blob, outputName(item.name, s.format, '-edited'));
    } catch (e) {
      setFailure(e.message || 'Export failed.');
    } finally {
      setExporting(false);
    }
  };

  const pickRatio = (value) => {
    set({ ratio: value, crop: Number(value) > 0 ? cropFromAspect(item.width, item.height, Number(value), 1) : s.crop });
  };

  return (
    <div>
      {!item ? (
        <Dropzone busy={busy} error={error} onFiles={add} onSample={() => addSample()} hint="Open one picture and edit it in one place. Nothing is uploaded." />
      ) : (
        <>
          <SourceBar item={item} onClear={clear} extra={<Btn variant="ghost" icon={Blank} onClick={() => { setS(START); setExported(null); }}>Reset all</Btn>} />
          <div className="grid gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <Panel title="Preview">
              <div className="flex min-h-[16rem] items-center justify-center">
                {tab === 'crop' ? (
                  <RegionOverlay width={item.width} height={item.height} rect={s.crop} onChange={(crop) => set({ crop })} ratio={Number(s.ratio)}>
                    <img src={item.url} alt="Original. Drag to crop." draggable={false} className="block max-h-[26rem] max-w-full" />
                  </RegionOverlay>
                ) : (
                  <img src={showOriginal ? item.url : previewUrl || item.url} alt="Edited preview" className="max-h-[26rem] max-w-full rounded-lg border border-[var(--line)]" data-testid="studio-preview" />
                )}
              </div>
              {tab !== 'crop' && <div className="mt-3"><Check label="Show the original" checked={showOriginal} onChange={setShowOriginal} /></div>}
            </Panel>

            <Panel>
              <div className="mb-4 flex flex-wrap gap-1 rounded-xl bg-[var(--surface-2)] p-1" role="tablist" aria-label="Editor sections">
                {TABS.map(([id, label]) => (
                  <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className="pill flex-1 justify-center" data-active={!!(tab === id)}>{label}</button>
                ))}
              </div>

              {tab === 'crop' && (
                <div className="grid gap-4">
                  <Select label="Shape" value={s.ratio} onChange={pickRatio} options={RATIOS.map(([value, label]) => ({ value, label }))} />
                  <p className="text-sm text-muted">Drag on the picture to choose the area. {s.crop ? `Selected: ${s.crop.w} x ${s.crop.h} px.` : 'No crop yet; the whole picture is used.'}</p>
                  {s.crop && <Btn variant="outline" onClick={() => set({ crop: null })}>Remove crop</Btn>}
                </div>
              )}
              {tab === 'rotate' && (
                <div className="grid gap-4">
                  <div className="flex flex-wrap gap-2">
                    <Btn variant="outline" onClick={() => set({ angle: s.angle <= -90 ? 90 : s.angle - 90 })}>Left 90°</Btn>
                    <Btn variant="outline" onClick={() => set({ angle: s.angle >= 90 ? -90 : s.angle + 90 })}>Right 90°</Btn>
                    <Btn variant="outline" aria-pressed={s.flipH} onClick={() => set({ flipH: !s.flipH })}>Flip horizontal</Btn>
                    <Btn variant="outline" aria-pressed={s.flipV} onClick={() => set({ flipV: !s.flipV })}>Flip vertical</Btn>
                  </div>
                  <Slider label="Exact angle" value={s.angle} onChange={(angle) => set({ angle })} min={-180} max={180} suffix="°" />
                </div>
              )}
              {tab === 'adjust' && (
                <div className="grid gap-4">
                  <div className="flex flex-wrap gap-2" role="group" aria-label="Looks">
                    {Object.entries(FILTER_PRESETS).map(([key, p]) => (
                      <button key={key} type="button" onClick={() => set({ ...p })} className="btn btn-soft btn-sm">{p.label}</button>
                    ))}
                  </div>
                  <Slider label="Brightness" value={s.brightness} onChange={(brightness) => set({ brightness })} min={-100} max={100} />
                  <Slider label="Contrast" value={s.contrast} onChange={(contrast) => set({ contrast })} min={-100} max={100} />
                  <Slider label="Saturation" value={s.saturation} onChange={(saturation) => set({ saturation })} min={-100} max={100} />
                  <Slider label="Blur" value={s.blur} onChange={(blur) => set({ blur })} min={0} max={20} suffix=" px" />
                  <Slider label="Sharpen" value={s.sharpen} onChange={(sharpen) => set({ sharpen })} min={0} max={100} suffix="%" />
                  <Slider label="Warm / cool" value={s.warmth} onChange={(warmth) => set({ warmth })} min={-100} max={100} />
                </div>
              )}
              {tab === 'resize' && (
                <div className="grid gap-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Num label="Maximum width" value={s.maxW} onChange={(maxW) => set({ maxW })} min={1} suffix="px" />
                    <Num label="Maximum height" value={s.maxH} onChange={(maxH) => set({ maxH })} min={1} suffix="px" />
                  </div>
                  <p className="text-sm text-muted">The picture is scaled down to fit inside these limits and never stretched. Leave both empty to keep the size.</p>
                </div>
              )}
              {tab === 'shape' && (
                <div className="grid gap-4">
                  <Select label="Shape" value={s.shape} onChange={(shape) => set({ shape })} options={[{ value: 'none', label: 'Rectangle (no change)' }, { value: 'rounded', label: 'Rounded corners' }, { value: 'circle', label: 'Circle or oval' }]} />
                  {s.shape === 'rounded' && <Slider label="Corner roundness" value={s.radius} onChange={(radius) => set({ radius })} min={0} max={50} suffix="%" />}
                  <Select label="Make it square" value={s.square} onChange={(square) => set({ square })} options={[{ value: '', label: 'No' }, { value: 'blur', label: 'Yes, with a blurred backdrop' }, { value: 'color', label: 'Yes, with a solid colour' }]} />
                  <Slider label="Border" value={s.border} onChange={(border) => set({ border })} min={0} max={150} suffix=" px" />
                  {s.border > 0 && <Field label="Border colour"><input type="color" value={s.borderColor} onChange={(e) => set({ borderColor: e.target.value })} className="input !p-1 w-full" /></Field>}
                  <Slider label="Space around" value={s.padding} onChange={(padding) => set({ padding })} min={0} max={300} suffix=" px" />
                  <Check label="Fill the background with a colour" checked={s.bgOn} onChange={(bgOn) => set({ bgOn })} />
                  {s.bgOn && <Field label="Background colour"><input type="color" value={s.bg} onChange={(e) => set({ bg: e.target.value })} className="input !p-1 w-full" /></Field>}
                  <p className="text-xs text-muted">Use PNG or WebP on the Export tab to keep the corners transparent.</p>
                </div>
              )}
              {tab === 'text' && (
                <div className="grid gap-4">
                  <Text label="Watermark text" value={s.wmText} onChange={(wmText) => set({ wmText })} placeholder="© Your name" />
                  <Slider label="Size" value={s.wmSize} onChange={(wmSize) => set({ wmSize })} min={2} max={20} suffix="%" />
                  <Slider label="Opacity" value={s.wmOpacity} onChange={(wmOpacity) => set({ wmOpacity })} min={10} max={100} suffix="%" />
                  <Select label="Position" value={s.wmPos} onChange={(wmPos) => set({ wmPos })} options={[['tl', 'Top left'], ['tr', 'Top right'], ['mc', 'Centre'], ['bl', 'Bottom left'], ['br', 'Bottom right']].map(([value, label]) => ({ value, label }))} />
                  <Check label="Repeat across the picture" checked={s.wmTile} onChange={(wmTile) => set({ wmTile })} />
                </div>
              )}
              {tab === 'export' && (
                <div className="grid gap-4">
                  <Select label="Format" value={s.format} onChange={(format) => set({ format, useTarget: format === 'png' ? false : s.useTarget })} options={[{ value: 'jpg', label: 'JPG' }, { value: 'png', label: 'PNG' }, { value: 'webp', label: 'WebP' }]} />
                  {s.format !== 'png' && (
                    <>
                      <Check label="Aim for an exact file size" checked={s.useTarget} onChange={(useTarget) => set({ useTarget })} />
                      {s.useTarget ? <Num label="Target size" value={s.targetKb} onChange={(targetKb) => set({ targetKb })} min={1} suffix="KB" /> : <Slider label="Quality" value={s.quality} onChange={(quality) => set({ quality })} min={10} max={100} suffix="%" />}
                    </>
                  )}
                  <Check label="Download automatically after export" checked={auto} onChange={setAuto} />
                  <p className="text-xs text-muted">Exporting always removes camera and location data.</p>
                </div>
              )}
              <div className="mt-5 border-t border-[var(--line)] pt-4">
                <Btn icon={exporting ? Loader2 : Download} onClick={exportNow} disabled={exporting} className="w-full" data-testid="studio-export">
                  {exporting ? 'Exporting...' : 'Export picture'}
                </Btn>
              </div>
            </Panel>
          </div>
          {failure && <p role="alert" className="mt-4 text-sm font-medium text-[#dc2626]">{failure}</p>}
          {exported && <ResultCard blob={exported.blob} name={outputName(item.name, s.format, '-edited')} width={exported.width} height={exported.height} beforeBytes={item.size} checker={s.format !== 'jpg'} />}
        </>
      )}
    </div>
  );
}
