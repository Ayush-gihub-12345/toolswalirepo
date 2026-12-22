import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass } from '../ui/field-styles.js';

const SAMPLE = { color: '#6366f1' };

function hexToHsl(hex) {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }
  return { h, s: s * 100, l: l * 100 };
}

function hslToHex(h, s, l) {
  s /= 100; l /= 100;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  const toHex = v => Math.round((v + m) * 255).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function computePalette({ color }) {
  if (!/^#[0-9a-fA-F]{6}$/.test(color)) return { error: 'Enter a valid hex color, like #6366f1.' };
  const { h, s } = hexToHsl(color);
  const lightnesses = [95, 85, 70, 55, 40, 25, 12];
  const shades = lightnesses.map(l => ({ l, hex: hslToHex(h, s, l) }));
  return { shades, base: color };
}

export default function ColorPaletteGenerator({ onResult, initialInputs, resultActions }) {
  const [color, setColor] = useState(initialInputs?.color || '#6366f1');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computePalette({ color }));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setColor(SAMPLE.color);
    calculate(() => computePalette(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computePalette({ color: initialInputs.color || '#6366f1' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ color }, Object.fromEntries(result.shades.map(s => [`${s.l}% Lightness`, s.hex])));
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4">
          <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">Base color</label>
          <input type="color" value={color} onChange={e => setColor(e.target.value)} className={`${inputClass} h-14 p-1`} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2 px-1">
              <p className="text-sm text-muted">Palette — Tap to Copy</p>
            </div>
            {result.shades.map(s => (
              <button
                type="button"
                key={s.l}
                onClick={() => navigator.clipboard?.writeText(s.hex)}
                className="w-full flex items-center gap-3 rounded-xl bg-[var(--surface-2)] p-3 hover:bg-[var(--surface-2)] transition-colors"
                title="Click to copy"
              >
                <span className="w-10 h-10 rounded-lg shrink-0 border border-[var(--line)]" style={{ backgroundColor: s.hex }} />
                <div className="text-left">
                  <p className="text-sm tabular-nums font-semibold text-[var(--fg)]">{s.hex}</p>
                  <p className="text-xs text-muted">{s.l}% lightness</p>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Choose a color, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
