import React, { useState } from 'react';
import { MIME, outputName } from '../lib/image-ops.js';
import { canvasToBlob, imageToCanvas } from '../lib/image-canvas.js';
import { Dropzone, Field, Panel, ResultCard, Select, Slider, SourceBar, Text, useAsyncValue, useImages } from './shared.jsx';

/** Break text into lines that fit `maxWidth` at the context's current font. */
export function wrapLines(ctx, text, maxWidth) {
  const lines = [];
  for (const paragraph of String(text || '').split('\n')) {
    let line = '';
    for (const word of paragraph.split(/\s+/).filter(Boolean)) {
      const test = line ? `${line} ${word}` : word;
      if (line && ctx.measureText(test).width > maxWidth) {
        lines.push(line);
        line = word;
      } else line = test;
    }
    if (line) lines.push(line);
  }
  return lines;
}

function drawCaption(ctx, text, canvas, fontPx, color, strokeColor, top) {
  const lines = wrapLines(ctx, text.toUpperCase(), canvas.width * 0.92);
  const lineH = fontPx * 1.08;
  const margin = canvas.height * 0.03;
  lines.forEach((line, i) => {
    const y = top ? margin + fontPx + i * lineH : canvas.height - margin - (lines.length - 1 - i) * lineH;
    ctx.strokeText(line, canvas.width / 2, y - (top ? 0 : fontPx * 0.12));
    ctx.fillText(line, canvas.width / 2, y - (top ? 0 : fontPx * 0.12));
  });
  return { color, strokeColor };
}

/** Classic top and bottom caption meme with a heavy outline. */
export default function MemeMaker() {
  const { item, error, busy, add, addSample, clear } = useImages();
  const [top, setTop] = useState('When the tool just works');
  const [bottom, setBottom] = useState('and it only took a minute');
  const [size, setSize] = useState(9);
  const [color, setColor] = useState('#ffffff');
  const [format, setFormat] = useState('jpg');

  const { value: out, error: failure } = useAsyncValue(async () => {
    if (!item) return null;
    const canvas = imageToCanvas(item.img);
    const ctx = canvas.getContext('2d');
    const fontPx = Math.max(14, Math.round((canvas.width * size) / 100));
    ctx.font = `900 ${fontPx}px Impact, "Arial Black", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(3, fontPx / 7);
    ctx.strokeStyle = '#000000';
    ctx.fillStyle = color;
    drawCaption(ctx, top, canvas, fontPx, color, '#000000', true);
    drawCaption(ctx, bottom, canvas, fontPx, color, '#000000', false);
    return { blob: await canvasToBlob(canvas, MIME[format], 0.92), width: canvas.width, height: canvas.height };
  }, [item, top, bottom, size, color, format], { delay: 150 });

  return (
    <div>
      {!item ? (
        <Dropzone busy={busy} error={error} onFiles={add} onSample={() => addSample()} />
      ) : (
        <>
          <SourceBar item={item} onClear={clear} />
          <Panel title="Caption">
            <div className="grid gap-4 sm:grid-cols-2">
              <Text label="Top text" value={top} onChange={setTop} />
              <Text label="Bottom text" value={bottom} onChange={setBottom} />
              <Slider label="Text size" value={size} onChange={setSize} min={4} max={16} suffix="% of width" />
              <Field label="Text colour"><input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="input !p-1 w-full" /></Field>
              <Select label="Save as" value={format} onChange={setFormat} options={[{ value: 'jpg', label: 'JPG' }, { value: 'png', label: 'PNG' }]} />
            </div>
          </Panel>
          {failure && <p role="alert" className="mt-4 text-sm font-medium text-[#dc2626]">{failure}</p>}
          {out && <ResultCard blob={out.blob} name={outputName(item.name, format, '-meme')} width={out.width} height={out.height} />}
        </>
      )}
    </div>
  );
}
