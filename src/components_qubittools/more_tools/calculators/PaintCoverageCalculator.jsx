import React, { useEffect, useState } from 'react';
import CalculateButton from './CalculateButton.jsx';
import CalculatorResultSkeleton from './CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from './CalculatorInputHeader.jsx';
import CalculatorResultPanel from './CalculatorResultPanel.jsx';
import CurrencyInput from './CurrencyInput.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { width: '4', height: '2.4', doors: '1', windows: '2', coats: '2', coverage: '10', pricePerLiter: '12' };

function computePaint({ width, height, doors, windows, coats, coverage, pricePerLiter }) {
  const w = Number(width), h = Number(height);
  if (!width || !height || isNaN(w) || isNaN(h) || w <= 0 || h <= 0) return { error: 'Enter wall width and height.' };
  const cov = Number(coverage);
  if (!coverage || isNaN(cov) || cov <= 0) return { error: 'Enter paint coverage per liter.' };

  const doorArea = (Number(doors) || 0) * 1.98 * 0.9;
  const windowArea = (Number(windows) || 0) * 1.2 * 1.2;
  const wallArea = Math.max(w * h - doorArea - windowArea, 0);
  const coatCount = Math.max(Number(coats) || 1, 1);
  const litersNeeded = (wallArea * coatCount) / cov;
  const price = Number(pricePerLiter) || 0;
  const cost = litersNeeded * price;

  return { wallArea, litersNeeded, cost, coatCount };
}

export default function PaintCoverageCalculator({ onResult, initialInputs, resultActions, curSymbol = '$' }) {
  const [width, setWidth] = useState(initialInputs?.width ?? '');
  const [height, setHeight] = useState(initialInputs?.height ?? '');
  const [doors, setDoors] = useState(initialInputs?.doors ?? '');
  const [windows, setWindows] = useState(initialInputs?.windows ?? '');
  const [coats, setCoats] = useState(initialInputs?.coats ?? '');
  const [coverage, setCoverage] = useState(initialInputs?.coverage ?? '');
  const [pricePerLiter, setPricePerLiter] = useState(initialInputs?.pricePerLiter ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ width, height, doors, windows, coats, coverage, pricePerLiter });
  const handleCalculate = () => calculate(() => computePaint(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setWidth(SAMPLE.width); setHeight(SAMPLE.height); setDoors(SAMPLE.doors); setWindows(SAMPLE.windows);
    setCoats(SAMPLE.coats); setCoverage(SAMPLE.coverage); setPricePerLiter(SAMPLE.pricePerLiter);
    calculate(() => computePaint(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computePaint({ width: initialInputs.width ?? '', height: initialInputs.height ?? '', doors: initialInputs.doors ?? '', windows: initialInputs.windows ?? '', coats: initialInputs.coats ?? '', coverage: initialInputs.coverage ?? '', pricePerLiter: initialInputs.pricePerLiter ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), {
      'Paint Needed': `${result.litersNeeded.toFixed(1)} L`,
      'Wall Area': `${result.wallArea.toFixed(1)} m²`,
      'Estimated Cost': `${curSymbol}${result.cost.toFixed(2)}`,
    });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Wall width (m)</label>
              <input type="number" value={width} onChange={e => setWidth(e.target.value)} placeholder="4" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Wall height (m)</label>
              <input type="number" value={height} onChange={e => setHeight(e.target.value)} placeholder="2.4" className={inputClass} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Doors</label>
              <input type="number" min="0" value={doors} onChange={e => setDoors(e.target.value)} placeholder="0" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Windows</label>
              <input type="number" min="0" value={windows} onChange={e => setWindows(e.target.value)} placeholder="0" className={inputClass} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Coats</label>
              <input type="number" min="1" value={coats} onChange={e => setCoats(e.target.value)} placeholder="2" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Coverage (m²/L)</label>
              <input type="number" value={coverage} onChange={e => setCoverage(e.target.value)} placeholder="10" className={inputClass} />
            </div>
          </div>
          <div>
            <label className={labelClass}>Paint price (per liter)</label>
            <CurrencyInput curSymbol={curSymbol} value={pricePerLiter} onChange={e => setPricePerLiter(e.target.value)} placeholder="12" />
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
              <p className="mb-1 text-sm text-muted">Paint needed</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.litersNeeded.toFixed(1)} L</p>
              <p className="text-xs text-muted mt-1">{result.coatCount} coat{result.coatCount > 1 ? 's' : ''}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">Wall area</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.wallArea.toFixed(1)} m²</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">Estimated cost</p>
                <p className="text-lg font-bold text-[var(--fg)]">{curSymbol}{result.cost.toFixed(2)}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter wall dimensions, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
