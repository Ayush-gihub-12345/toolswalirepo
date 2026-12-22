import React, { useEffect, useState } from 'react';
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';

const SIZES = {
  A0: { mm: [841, 1189] }, A1: { mm: [594, 841] }, A2: { mm: [420, 594] },
  A3: { mm: [297, 420] }, A4: { mm: [210, 297] }, A5: { mm: [148, 210] },
  A6: { mm: [105, 148] }, A7: { mm: [74, 105] },
  Letter: { mm: [215.9, 279.4] }, Legal: { mm: [215.9, 355.6] }, Tabloid: { mm: [279.4, 431.8] },
};

const OPTIONS = Object.keys(SIZES).map(key => ({ key, label: key }));
const SAMPLE = { size: 'A4' };

function computePaperSize({ size }) {
  const dims = SIZES[size];
  if (!dims) return { error: 'Choose a paper size.' };
  const [w, h] = dims.mm;
  return {
    mm: `${w} × ${h} mm`,
    cm: `${(w / 10).toFixed(2)} × ${(h / 10).toFixed(2)} cm`,
    inches: `${(w / 25.4).toFixed(2)} × ${(h / 25.4).toFixed(2)} in`,
    px96: `${Math.round((w / 25.4) * 96)} × ${Math.round((h / 25.4) * 96)} px (96 DPI)`,
    px300: `${Math.round((w / 25.4) * 300)} × ${Math.round((h / 25.4) * 300)} px (300 DPI)`,
  };
}

export default function PaperSizeConverter({ onResult, initialInputs, resultActions }) {
  const [size, setSize] = useState(initialInputs?.size || 'A4');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computePaperSize({ size }));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setSize(SAMPLE.size);
    calculate(() => computePaperSize(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computePaperSize({ size: initialInputs.size || 'A4' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ size }, { Millimeters: result.mm, Centimeters: result.cm, Inches: result.inches, 'Pixels (96 DPI)': result.px96, 'Pixels (300 DPI)': result.px300 });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4">
          <OptionDropdown label="Paper size" options={OPTIONS} value={size} onChange={setSize} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2 px-1">
              <p className="text-sm text-muted">{size} Dimensions</p>
            </div>
            {[['Millimeters', result.mm], ['Centimeters', result.cm], ['Inches', result.inches], ['Pixels (96 DPI)', result.px96], ['Pixels (300 DPI)', result.px300]].map(([label, val]) => (
              <div key={label} className="rounded-xl bg-[var(--surface-2)] p-4 flex items-center justify-between">
                <span className="text-xs text-muted">{label}</span>
                <span className="text-sm font-bold text-[var(--fg)]">{val}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Choose a paper size, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
