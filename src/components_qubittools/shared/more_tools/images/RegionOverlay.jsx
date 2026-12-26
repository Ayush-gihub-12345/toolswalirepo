import React, { useRef, useState } from 'react';
import { rectFromDrag } from '../lib/image-ops.js';

const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);
const round = (r) => ({ x: Math.round(r.x), y: Math.round(r.y), w: Math.max(1, Math.round(r.w)), h: Math.max(1, Math.round(r.h)) });
const HANDLES = { nw: 'left-0 top-0 -translate-x-1/2 -translate-y-1/2 cursor-nwse-resize', ne: 'right-0 top-0 translate-x-1/2 -translate-y-1/2 cursor-nesw-resize', sw: 'bottom-0 left-0 -translate-x-1/2 translate-y-1/2 cursor-nesw-resize', se: 'bottom-0 right-0 translate-x-1/2 translate-y-1/2 cursor-nwse-resize' };

/**
 * Lays a selection over a picture (the child, which should fill the width). Coordinates are in image pixels.
 * Edit mode: one rectangle you can draw, move and resize from its corners (`rect` / `onChange`), held to `ratio` if given.
 * Draw mode: every drag reports a finished rectangle through `onDraw`; `rects` (already applied) are shown as outlines.
 */
export default function RegionOverlay({ width, height, rect, onChange, ratio = 0, draw = false, onDraw, rects = [], children }) {
  const box = useRef(null);
  const drag = useRef(null);
  const [live, setLive] = useState(null);
  const liveRef = useRef(null);

  const point = (event) => {
    const r = box.current.getBoundingClientRect();
    return { x: clamp(((event.clientX - r.left) * width) / r.width, 0, width), y: clamp(((event.clientY - r.top) * height) / r.height, 0, height) };
  };

  const down = (event) => {
    if (event.button > 0) return;
    event.preventDefault();
    box.current.setPointerCapture?.(event.pointerId);
    const p = point(event);
    const handle = event.target.dataset?.handle;
    if (!draw && handle && rect) {
      drag.current = { kind: 'anchor', anchor: { x: handle.includes('w') ? rect.x + rect.w : rect.x, y: handle.includes('n') ? rect.y + rect.h : rect.y } };
    } else if (!draw && rect && p.x >= rect.x && p.x <= rect.x + rect.w && p.y >= rect.y && p.y <= rect.y + rect.h) {
      drag.current = { kind: 'move', dx: p.x - rect.x, dy: p.y - rect.y };
    } else {
      drag.current = { kind: 'anchor', anchor: p };
    }
  };

  const move = (event) => {
    const d = drag.current;
    if (!d) return;
    const p = point(event);
    if (d.kind === 'move') {
      onChange?.({ ...rect, x: Math.round(clamp(p.x - d.dx, 0, width - rect.w)), y: Math.round(clamp(p.y - d.dy, 0, height - rect.h)) });
      return;
    }
    const next = rectFromDrag(d.anchor, p, ratio, { w: width, h: height });
    if (draw) {
      liveRef.current = next;
      setLive(next);
    }
    else if (next.w >= 1 && next.h >= 1) onChange?.(round(next));
  };

  const up = () => {
    const finished = liveRef.current;
    if (draw && finished && finished.w > 3 && finished.h > 3) onDraw?.(round(finished));
    liveRef.current = null;
    setLive(null);
    drag.current = null;
  };

  const pct = (r) => ({ left: `${(r.x / width) * 100}%`, top: `${(r.y / height) * 100}%`, width: `${(r.w / width) * 100}%`, height: `${(r.h / height) * 100}%` });

  return (
    <div
      ref={box}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      data-testid="region-overlay"
      className="relative inline-block max-w-full cursor-crosshair select-none overflow-hidden rounded-lg border border-[var(--line)] [touch-action:none]"
    >
      {children}
      {rects.map((r, i) => <span key={i} style={pct(r)} className="pointer-events-none absolute border border-dashed border-[var(--tool)]" />)}
      {!draw && rect && (
        <div style={{ ...pct(rect), boxShadow: '0 0 0 9999px rgba(0,0,0,.55)' }} className="absolute border border-white" data-testid="crop-rect">
          {Object.entries(HANDLES).map(([key, cls]) => (
            <span key={key} data-handle={key} className={`absolute h-3.5 w-3.5 rounded-lg border border-white bg-[var(--tool)] ${cls}`} />
          ))}
        </div>
      )}
      {draw && live && <span style={pct(live)} className="pointer-events-none absolute border border-white bg-white/20" />}
    </div>
  );
}
