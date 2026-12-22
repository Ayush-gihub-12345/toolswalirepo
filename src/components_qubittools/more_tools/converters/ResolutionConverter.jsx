import React, { useEffect, useState } from 'react';
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass } from '../ui/field-styles.js';

const MODES = [
  { key: 'px_to_physical', label: 'Pixels → Inches/cm' },
  { key: 'physical_to_px', label: 'Inches/cm → Pixels' },
];

const SAMPLE = { mode: 'px_to_physical', value: '1920', dpi: '96' };

function computeResolution({ mode, value, dpi }) {
  const v = Number(value);
  const d = Number(dpi);
  if (!value || isNaN(v) || v <= 0) return { error: 'Enter a value to convert.' };
  if (!dpi || isNaN(d) || d <= 0) return { error: 'Enter a valid DPI (dots per inch), like 96 for screens or 300 for print.' };
  if (mode === 'px_to_physical') {
    const inches = v / d;
    return { inches, cm: inches * 2.54, px: v };
  }
  const px = v * d;
  return { inches: v, cm: v * 2.54, px };
}

export default function ResolutionConverter({ onResult, initialInputs, resultActions }) {
  const [mode, setMode] = useState(initialInputs?.mode || 'px_to_physical');
  const [value, setValue] = useState(initialInputs?.value ?? '');
  const [dpi, setDpi] = useState(initialInputs?.dpi ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ mode, value, dpi });
  const handleCalculate = () => calculate(() => computeResolution(buildArgs()));
  const handleEnter = e => { if (e.key === 'Enter') handleCalculate(); };
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setMode(SAMPLE.mode); setValue(SAMPLE.value); setDpi(SAMPLE.dpi);
    calculate(() => computeResolution(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeResolution({ mode: initialInputs.mode || 'px_to_physical', value: initialInputs.value ?? '', dpi: initialInputs.dpi ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { Pixels: `${result.px.toFixed(2)}px`, Inches: `${result.inches.toFixed(3)}in`, Centimeters: `${result.cm.toFixed(3)}cm` });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <OptionDropdown label="Direction" options={MODES} value={mode} onChange={setMode} />
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">{mode === 'px_to_physical' ? 'Pixels' : 'Inches'}</label>
            <input type="number" min="0" value={value} onChange={e => setValue(e.target.value)} onKeyDown={handleEnter} placeholder={mode === 'px_to_physical' ? '1920' : '20'} className={inputClass} />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[var(--fg)]">DPI (dots per inch)</label>
            <input type="number" min="1" value={dpi} onChange={e => setDpi(e.target.value)} onKeyDown={handleEnter} placeholder="96" className={inputClass} />
          </div>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2 px-1">
              <p className="text-sm text-muted">Converted sizes</p>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-xs text-muted mb-1">Pixels</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.px.toFixed(1)}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-xs text-muted mb-1">Inches</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.inches.toFixed(3)}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-xs text-muted mb-1">Centimeters</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.cm.toFixed(3)}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter a value and DPI, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
