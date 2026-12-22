import React, { useRef, useState } from 'react';
import { wheelRotation } from '../lib/productivity.js';
import { usePersistentState } from '../hooks/usePersistentState.js';
import { fieldClass, labelClass } from '../ui/field-styles.js';
import { Card, Note, btnPrimary } from './ui.jsx';

const COLORS = ['#f97316', '#3b82f6', '#10b981', '#e11d48', '#8b5cf6', '#eab308', '#06b6d4', '#ec4899'];
const polar = (r, deg) => [100 + r * Math.sin((deg * Math.PI) / 180), 100 - r * Math.cos((deg * Math.PI) / 180)];

function slicePath(i, n) {
  const a0 = (360 / n) * i;
  const a1 = (360 / n) * (i + 1);
  const [x0, y0] = polar(98, a0);
  const [x1, y1] = polar(98, a1);
  return n === 1 ? 'M100 2 A98 98 0 1 1 99.99 2 Z' : `M100 100 L${x0} ${y0} A98 98 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1} Z`;
}

export default function DecisionWheel() {
  const [text, setText] = usePersistentState('qt_prod_wheel', 'Pizza\nTacos\nSushi\nCurry');
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState(null);
  const timer = useRef(null);
  const options = text.split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 24);

  const spin = () => {
    if (options.length < 2 || spinning) return;
    const pick = (window.crypto?.getRandomValues ? window.crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32 : Math.random());
    const index = Math.floor(pick * options.length);
    setWinner(null);
    setSpinning(true);
    setRotation((r) => wheelRotation(index, options.length, r));
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setSpinning(false);
      setWinner(options[index]);
    }, 4200);
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <Card>
        <label htmlFor="dw-options" className={labelClass}>Options, one per line (2 to 24)</label>
        <textarea id="dw-options" value={text} onChange={(e) => { setText(e.target.value); setWinner(null); }} rows={9} className={`${fieldClass} resize-y`} />
        <p className="mt-2 text-xs text-muted">{options.length} {options.length === 1 ? 'option' : 'options'}{options.length < 2 ? ' - add at least two' : ''}</p>
      </Card>
      <Card>
        <div className="relative mx-auto aspect-square w-full max-w-sm">
          <div className="absolute left-1/2 top-0 z-10 -translate-x-1/2 -translate-y-1 text-2xl text-[var(--fg)]" aria-hidden="true">▼</div>
          <svg viewBox="0 0 200 200" className="h-full w-full" style={{ transform: `rotate(${rotation}deg)`, transition: spinning ? 'transform 4s cubic-bezier(0.12, 0.6, 0.1, 1)' : 'none' }} role="img" aria-label="Decision wheel">
            {options.length < 2 ? <circle cx="100" cy="100" r="98" fill="var(--surface-2)" /> : options.map((o, i) => {
              const mid = (360 / options.length) * (i + 0.5);
              const [tx, ty] = polar(62, mid);
              return (
                <g key={`${o}-${i}`}>
                  <path d={slicePath(i, options.length)} fill={COLORS[i % COLORS.length]} stroke="white" strokeWidth="1" />
                  <text x={tx} y={ty} fill="white" fontSize={options.length > 12 ? 6 : 9} fontWeight="700" textAnchor="middle" dominantBaseline="middle" transform={`rotate(${mid - 90} ${tx} ${ty})`}>{o.length > 14 ? `${o.slice(0, 13)}…` : o}</text>
                </g>
              );
            })}
            <circle cx="100" cy="100" r="6" fill="white" />
          </svg>
        </div>
        <div className="mt-6 flex flex-col items-center gap-3">
          <button type="button" className={btnPrimary} onClick={spin} disabled={options.length < 2 || spinning}>{spinning ? 'Spinning...' : 'Spin the wheel'}</button>
          <p className="min-h-[2rem] text-center text-2xl font-bold text-[var(--fg)]" role="status" aria-live="polite">{winner ? `Result: ${winner}` : ''}</p>
        </div>
      </Card>
    </div>
  );
}
