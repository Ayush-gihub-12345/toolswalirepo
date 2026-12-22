import React, { useState } from 'react';
import { MIME, outputName } from '../lib/image-ops.js';
import { canvasToBlob, imageToCanvas } from '../lib/image-canvas.js';
import { Check, Dropzone, Field, Panel, ResultCard, Select, Slider, SourceBar, Text, useAsyncValue, useImages } from './shared.jsx';

const POSITIONS = [
  ['tl', 'Top left'], ['tc', 'Top centre'], ['tr', 'Top right'],
  ['ml', 'Middle left'], ['mc', 'Centre'], ['mr', 'Middle right'],
  ['bl', 'Bottom left'], ['bc', 'Bottom centre'], ['br', 'Bottom right'],
];

/** Draw a text watermark onto a canvas. Exported so the Pro studio can reuse it. */
export function drawWatermark(canvas, { text, size = 6, opacity = 60, color = '#ffffff', position = 'br', tile = false, angle = -30, shadow = true }) {
  if (!text) return canvas;
  const ctx = canvas.getContext('2d');
  const fontPx = Math.max(10, Math.round((canvas.width * size) / 100));
  ctx.save();
  ctx.globalAlpha = opacity / 100;
  ctx.font = `700 ${fontPx}px system-ui, sans-serif`;
  ctx.fillStyle = color;
  ctx.textBaseline = 'middle';
  if (shadow) {
    ctx.shadowColor = 'rgba(0,0,0,.55)';
    ctx.shadowBlur = Math.max(2, fontPx / 8);
  }
  if (tile) {
    const stepX = ctx.measureText(text).width + fontPx * 2;
    const stepY = fontPx * 3.2;
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate((angle * Math.PI) / 180);
    const reach = Math.hypot(canvas.width, canvas.height);
    ctx.textAlign = 'center';
    for (let y = -reach; y < reach; y += stepY) {
      for (let x = -reach; x < reach; x += stepX) ctx.fillText(text, x + (Math.round(y / stepY) % 2 ? stepX / 2 : 0), y);
    }
  } else {
    const margin = Math.round(fontPx * 0.8);
    const col = position[1];
    const row = position[0];
    ctx.textAlign = col === 'l' ? 'left' : col === 'r' ? 'right' : 'center';
    const x = col === 'l' ? margin : col === 'r' ? canvas.width - margin : canvas.width / 2;
    const y = row === 't' ? margin + fontPx / 2 : row === 'b' ? canvas.height - margin - fontPx / 2 : canvas.height / 2;
    ctx.fillText(text, x, y);
  }
  ctx.restore();
  return canvas;
}

/** Add your name or a copyright line to a picture, in one corner or tiled across it. */
export default function Watermark() {
  const { item, error, busy, add, addSample, clear } = useImages();
  const [text, setText] = useState('© Your name');
  const [size, setSize] = useState(6);
  const [opacity, setOpacity] = useState(65);
  const [color, setColor] = useState('#ffffff');
  const [position, setPosition] = useState('br');
  const [tile, setTile] = useState(false);
  const [format, setFormat] = useState('jpg');

  const { value: out, error: failure } = useAsyncValue(async () => {
    if (!item) return null;
    const canvas = drawWatermark(imageToCanvas(item.img), { text, size, opacity, color, position, tile });
    return { blob: await canvasToBlob(canvas, MIME[format], 0.92), width: canvas.width, height: canvas.height };
  }, [item, text, size, opacity, color, position, tile, format], { delay: 150 });

  return (
    <div>
      {!item ? (
        <Dropzone busy={busy} error={error} onFiles={add} onSample={() => addSample()} />
      ) : (
        <>
          <SourceBar item={item} onClear={clear} />
          <Panel title="Watermark">
            <div className="grid gap-4 sm:grid-cols-2">
              <Text label="Text" value={text} onChange={setText} placeholder="© Your name" />
              <Field label="Colour"><input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="input !p-1 w-full" /></Field>
              <Slider label="Size" value={size} onChange={setSize} min={2} max={20} suffix="% of width" />
              <Slider label="Opacity" value={opacity} onChange={setOpacity} min={10} max={100} suffix="%" />
              {!tile && <Select label="Position" value={position} onChange={setPosition} options={POSITIONS.map(([value, label]) => ({ value, label }))} />}
              <Select label="Save as" value={format} onChange={setFormat} options={[{ value: 'jpg', label: 'JPG' }, { value: 'png', label: 'PNG' }, { value: 'webp', label: 'WebP' }]} />
            </div>
            <div className="mt-4"><Check label="Repeat across the whole picture (harder to crop out)" checked={tile} onChange={setTile} /></div>
          </Panel>
          {failure && <p role="alert" className="mt-4 text-sm font-medium text-[#dc2626]">{failure}</p>}
          {out && <ResultCard blob={out.blob} name={outputName(item.name, format, '-watermarked')} width={out.width} height={out.height} />}
        </>
      )}
    </div>
  );
}
