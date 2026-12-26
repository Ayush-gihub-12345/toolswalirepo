import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy } from "../icons.jsx";
import { rgbToHex, rgbToHsl } from '../lib/image-ops.js';
import { imageToCanvas } from '../lib/image-canvas.js';
import { Dropzone, Panel, SourceBar, useImages } from './shared.jsx';

function CopyChip({ label, value }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setDone(true);
      setTimeout(() => setDone(false), 1200);
    } catch {
      setDone(false);
    }
  };
  return (
    <button type="button" onClick={copy} className="btn btn-ghost" title={`Copy ${label}`}>
      <span className="text-xs text-muted">{label}</span> {value} {done ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5 text-muted" />}
    </button>
  );
}

/** Hover to see a colour, click to keep it. Shows HEX, RGB and HSL ready to copy. */
export default function ColorPicker() {
  const { item, error, busy, add, addSample, clear } = useImages();
  const sampler = useRef(null);
  const [hover, setHover] = useState(null);
  const [saved, setSaved] = useState([]);

  useEffect(() => {
    sampler.current = item ? imageToCanvas(item.img) : null;
    setHover(null);
    setSaved([]);
  }, [item]);

  const read = (event) => {
    if (!sampler.current) return null;
    const r = event.currentTarget.getBoundingClientRect();
    const x = Math.min(item.width - 1, Math.max(0, Math.floor(((event.clientX - r.left) * item.width) / r.width)));
    const y = Math.min(item.height - 1, Math.max(0, Math.floor(((event.clientY - r.top) * item.height) / r.height)));
    const [pr, pg, pb] = sampler.current.getContext('2d').getImageData(x, y, 1, 1).data;
    return { r: pr, g: pg, b: pb, hex: rgbToHex(pr, pg, pb) };
  };

  const current = hover || saved[saved.length - 1] || null;
  const hsl = current ? rgbToHsl(current.r, current.g, current.b) : null;

  return (
    <div>
      {!item ? (
        <Dropzone busy={busy} error={error} onFiles={add} onSample={() => addSample()} />
      ) : (
        <>
          <SourceBar item={item} onClear={clear} />
          <Panel title="Pick a colour">
            <p className="mb-3 text-sm text-muted">Move over the picture to preview a colour. Click to save it.</p>
            <div className="flex justify-center">
              <img
                src={item.url}
                alt="Picture to pick colours from"
                draggable={false}
                data-testid="picker-image"
                onMouseMove={(e) => setHover(read(e))}
                onMouseLeave={() => setHover(null)}
                onClick={(e) => { const c = read(e); if (c) setSaved((prev) => [...prev.filter((p) => p.hex !== c.hex), c].slice(-12)); }}
                className="max-h-[26rem] max-w-full cursor-crosshair rounded-lg border border-[var(--line)]"
              />
            </div>
            {current && (
              <div className="mt-5 flex flex-wrap items-center gap-3" data-testid="color-readout">
                <span className="h-12 w-12 rounded-xl border border-[var(--line)]" style={{ background: current.hex }} aria-hidden="true" />
                <CopyChip label="HEX" value={current.hex} />
                <CopyChip label="RGB" value={`rgb(${current.r}, ${current.g}, ${current.b})`} />
                <CopyChip label="HSL" value={`hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`} />
              </div>
            )}
          </Panel>
          {saved.length > 0 && (
            <Panel title={`Saved colours (${saved.length})`} className="mt-5">
              <ul className="flex flex-wrap gap-3" data-testid="saved-colors">
                {saved.map((c) => (
                  <li key={c.hex}>
                    <CopyChip label="" value={c.hex} />
                    <span className="mt-1 block h-3 rounded" style={{ background: c.hex }} />
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </>
      )}
    </div>
  );
}
