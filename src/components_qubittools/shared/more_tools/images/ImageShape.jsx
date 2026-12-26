import React, { useEffect, useState } from 'react';
import { MIME, cropFromAspect, outputName } from '../lib/image-ops.js';
import { canvasToBlob, renderShape } from '../lib/image-canvas.js';
import RegionOverlay from './RegionOverlay.jsx';
import { Check, Dropzone, Field, Panel, ResultCard, Select, Slider, SourceBar, useAsyncValue, useImages } from './shared.jsx';

/**
 * What each shaping tool starts with and which controls it shows. One component serves them all:
 * circle crop, rounded corners, border and frame, make square, and background for transparent pictures.
 */
const MODES = {
  circle: { suffix: '-circle', crop: true, shape: 'circle', border: 0, controls: ['border', 'bg', 'size'] },
  rounded: { suffix: '-rounded', shape: 'rounded', radius: 18, controls: ['radius', 'border', 'bg', 'size'] },
  border: { suffix: '-framed', shape: 'none', radius: 0, border: 24, borderColor: '#ffffff', controls: ['border', 'padding', 'radius', 'bg'] },
  square: { suffix: '-square', square: 'blur', controls: ['square', 'size'], format: 'jpg' },
  background: { suffix: '-background', shape: 'none', bgOn: true, bg: '#ffffff', controls: ['bg', 'padding'], format: 'png' },
};

const SIZES = [{ value: '0', label: 'Original size' }, { value: '2048', label: '2048 px' }, { value: '1080', label: '1080 px' }, { value: '512', label: '512 px' }, { value: '256', label: '256 px (avatar)' }, { value: '128', label: '128 px (small icon)' }];

export default function ImageShape({ tool }) {
  const mode = MODES[tool?.config?.mode] || MODES.circle;
  const has = (c) => mode.controls.includes(c);
  const { item, error, busy, add, addSample, clear } = useImages();
  const [crop, setCrop] = useState(null);
  const [radius, setRadius] = useState(mode.radius ?? 20);
  const [border, setBorder] = useState(mode.border ?? 0);
  const [borderColor, setBorderColor] = useState(mode.borderColor || '#ffffff');
  const [padding, setPadding] = useState(0);
  const [bgOn, setBgOn] = useState(!!mode.bgOn);
  const [bg, setBg] = useState(mode.bg || '#ffffff');
  const [square, setSquare] = useState(mode.square || 'blur');
  const [squareColor, setSquareColor] = useState('#ffffff');
  const [size, setSize] = useState('0');
  const [format, setFormat] = useState(mode.format || 'png');

  useEffect(() => {
    setCrop(item && mode.crop ? cropFromAspect(item.width, item.height, 1, 1) : null);
  }, [item, mode.crop]);

  const { value: out, error: failure } = useAsyncValue(async () => {
    if (!item) return null;
    const canvas = renderShape(item.img, {
      crop: mode.crop ? crop : null,
      shape: mode.shape === 'rounded' || (mode.shape === 'none' && has('radius') && radius > 0) ? 'rounded' : mode.shape || 'none',
      radius,
      border,
      borderColor,
      padding,
      bg: has('bg') && bgOn ? bg : '',
      square: mode.square ? square === 'color' ? 'color' : 'blur' : false,
      squareColor,
      maxSize: Number(size) || 0,
    });
    return { blob: await canvasToBlob(canvas, MIME[format], 0.92), width: canvas.width, height: canvas.height };
  }, [item, crop, radius, border, borderColor, padding, bgOn, bg, square, squareColor, size, format], { delay: 150 });

  return (
    <div>
      {!item ? (
        <Dropzone busy={busy} error={error} onFiles={add} onSample={() => addSample({ width: 900, height: 700 })} />
      ) : (
        <>
          <SourceBar item={item} onClear={clear} />
          <Panel title={mode.crop ? 'Choose the area' : 'Options'}>
            {mode.crop && crop && (
              <>
                <p className="mb-3 text-sm text-muted">Drag the box to choose what stays inside the circle. It is always square, so the result is a perfect circle.</p>
                <div className="mb-5 flex justify-center">
                  <RegionOverlay width={item.width} height={item.height} rect={crop} onChange={setCrop} ratio={1}>
                    <img src={item.url} alt="Picture to crop" draggable={false} className="block max-h-[24rem] max-w-full" />
                  </RegionOverlay>
                </div>
              </>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              {has('radius') && <Slider label="Corner roundness" value={radius} onChange={setRadius} min={0} max={50} suffix="%" />}
              {has('border') && <Slider label="Border width" value={border} onChange={setBorder} min={0} max={200} suffix=" px" />}
              {has('border') && border > 0 && <Field label="Border colour"><input type="color" value={borderColor} onChange={(e) => setBorderColor(e.target.value)} className="input !p-1 w-full" /></Field>}
              {has('padding') && <Slider label="Space around the picture" value={padding} onChange={setPadding} min={0} max={300} suffix=" px" />}
              {has('square') && (
                <>
                  <Select label="Fill the extra space with" value={square} onChange={setSquare} options={[{ value: 'blur', label: 'A blurred copy of the picture' }, { value: 'color', label: 'A solid colour' }]} />
                  {square === 'color' && <Field label="Colour"><input type="color" value={squareColor} onChange={(e) => setSquareColor(e.target.value)} className="input !p-1 w-full" /></Field>}
                </>
              )}
              {has('size') && <Select label="Output size" value={size} onChange={setSize} options={SIZES} />}
              <Select label="Save as" value={format} onChange={setFormat} options={[{ value: 'png', label: 'PNG (keeps transparency)' }, { value: 'webp', label: 'WebP (keeps transparency, smaller)' }, { value: 'jpg', label: 'JPG (transparent areas become white)' }]} />
            </div>
            {has('bg') && (
              <div className="mt-4 flex flex-wrap items-center gap-4">
                {mode.bgOn ? <p className="text-sm font-semibold text-[var(--fg)]">Background colour</p> : <Check label="Fill the background with a colour" checked={bgOn} onChange={setBgOn} />}
                {(bgOn || mode.bgOn) && <input type="color" value={bg} onChange={(e) => setBg(e.target.value)} className="input !p-1 w-16" aria-label="Background colour" />}
              </div>
            )}
          </Panel>
          {failure && <p role="alert" className="mt-4 text-sm font-medium text-[#dc2626]">{failure}</p>}
          {out && <ResultCard blob={out.blob} name={outputName(item.name, format, mode.suffix)} width={out.width} height={out.height} checker={format !== 'jpg'} />}
        </>
      )}
    </div>
  );
}
