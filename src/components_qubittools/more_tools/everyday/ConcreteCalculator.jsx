import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { length: '5', width: '3', thickness: '10' };

function computeConcrete({ length, width, thickness }) {
  const l = Number(length), w = Number(width), t = Number(thickness);
  if (!length || l <= 0) return { error: 'Enter a slab length greater than 0.' };
  if (!width || w <= 0) return { error: 'Enter a slab width greater than 0.' };
  if (!thickness || t <= 0) return { error: 'Enter a slab thickness greater than 0.' };
  const volumeM3 = l * w * (t / 100);
  const volumeYd3 = volumeM3 * 1.30795;
  const bags = Math.ceil(volumeM3 / 0.0125);
  return { volumeM3, volumeYd3, bags };
}

export default function ConcreteCalculator({ onResult, initialInputs, resultActions }) {
  const [length, setLength] = useState(initialInputs?.length ?? '');
  const [width, setWidth] = useState(initialInputs?.width ?? '');
  const [thickness, setThickness] = useState(initialInputs?.thickness ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ length, width, thickness });
  const handleCalculate = () => calculate(() => computeConcrete(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setLength(SAMPLE.length); setWidth(SAMPLE.width); setThickness(SAMPLE.thickness);
    calculate(() => computeConcrete(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeConcrete({ length: initialInputs.length ?? '', width: initialInputs.width ?? '', thickness: initialInputs.thickness ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { Volume: `${result.volumeM3.toFixed(2)} m3`, 'Bags (25kg)': String(result.bags) });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Length (m)</label>
              <input type="number" value={length} onChange={e => setLength(e.target.value)} placeholder="5" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Width (m)</label>
              <input type="number" value={width} onChange={e => setWidth(e.target.value)} placeholder="3" className={inputClass} />
            </div>
          </div>
          <div>
            <label className={labelClass}>Thickness (cm)</label>
            <input type="number" value={thickness} onChange={e => setThickness(e.target.value)} placeholder="10" className={inputClass} />
          </div>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[var(--surface-2)] p-5">
              <p className="mb-1 text-sm text-muted">Concrete volume</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.volumeM3.toFixed(2)} <span className="text-base font-normal text-muted">m3</span></p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-xs text-muted mb-1">Cubic yards</p>
                <p className="text-lg font-bold text-[var(--fg)] tabular-nums">{result.volumeYd3.toFixed(2)}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-xs text-muted mb-1">25kg Bags</p>
                <p className="text-lg font-bold text-[var(--fg)] tabular-nums">{result.bags}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter slab dimensions, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
