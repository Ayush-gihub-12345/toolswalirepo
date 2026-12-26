import React, { useState } from 'react';
import { Check, Copy } from "../icons.jsx";
import { extractPalette, fitDims, outputName } from '../lib/image-ops.js';
import { canvasToBlob, drawScaled, getImageData, makeCanvas } from '../lib/image-canvas.js';
import { Btn, DownloadButton, Dropzone, Panel, Slider, SourceBar, useAsyncValue, useImages } from './shared.jsx';

/** The main colours of a picture, with how much of it each covers. Copy as HEX, CSS variables or save a swatch image. */
export default function PaletteExtractor() {
  const { item, error, busy, add, addSample, clear } = useImages();
  const [count, setCount] = useState(6);
  const [copied, setCopied] = useState('');

  const { value: palette } = useAsyncValue(async () => {
    if (!item) return null;
    const size = fitDims(item.width, item.height, 240, 240);
    return extractPalette(getImageData(drawScaled(item.img, size.w, size.h)).data, count);
  }, [item, count], { delay: 100 });

  const { value: sheet } = useAsyncValue(async () => {
    if (!palette?.length) return null;
    const canvas = makeCanvas(palette.length * 160, 200);
    const ctx = canvas.getContext('2d');
    palette.forEach((c, i) => {
      ctx.fillStyle = c.hex;
      ctx.fillRect(i * 160, 0, 160, 200);
      ctx.fillStyle = c.r * 0.299 + c.g * 0.587 + c.b * 0.114 > 150 ? '#111111' : '#ffffff';
      ctx.font = '700 22px system-ui, sans-serif';
      ctx.fillText(c.hex, i * 160 + 16, 176);
    });
    return canvasToBlob(canvas, 'image/png');
  }, [palette]);

  const copy = async (key, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied(''), 1200);
    } catch {
      setCopied('');
    }
  };

  return (
    <div>
      {!item ? (
        <Dropzone busy={busy} error={error} onFiles={add} onSample={() => addSample()} />
      ) : (
        <>
          <SourceBar item={item} onClear={clear} />
          <Panel title="Palette" out>
            <Slider label="Number of colours" value={count} onChange={setCount} min={3} max={10} />
            {palette?.length > 0 && (
              <>
                <div className="mt-5 flex h-20 overflow-hidden rounded-xl border border-[var(--line)]" aria-hidden="true">
                  {palette.map((c) => <span key={c.hex} style={{ background: c.hex, flexGrow: c.share }} className="min-w-[8px]" />)}
                </div>
                <ul className="mt-4 grid gap-2 sm:grid-cols-2" data-testid="palette-list">
                  {palette.map((c) => (
                    <li key={c.hex}>
                      <button type="button" onClick={() => copy(c.hex, c.hex)} className="flex w-full items-center gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-2 text-left hover:border-[var(--line-strong)]" title="Copy HEX">
                        <span className="h-10 w-10 shrink-0 rounded-lg border border-[var(--line)]" style={{ background: c.hex }} aria-hidden="true" />
                        <span className="flex-1 tabular-nums text-sm text-[var(--fg)]">{c.hex}</span>
                        <span className="tabular-nums text-xs text-muted">{Math.round(c.share * 100)}%</span>
                        {copied === c.hex ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4 text-muted" />}
                      </button>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Btn variant="outline" icon={copied === 'css' ? Check : Copy} onClick={() => copy('css', `:root {\n${palette.map((c, i) => `  --color-${i + 1}: ${c.hex};`).join('\n')}\n}`)}>Copy as CSS variables</Btn>
                  <Btn variant="outline" icon={copied === 'list' ? Check : Copy} onClick={() => copy('list', palette.map((c) => c.hex).join(', '))}>Copy all HEX codes</Btn>
                  <DownloadButton blob={sheet} name={outputName(item.name, 'png', '-palette')} label="Download swatch image" />
                </div>
              </>
            )}
          </Panel>
        </>
      )}
    </div>
  );
}
