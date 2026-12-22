import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { foreground: '#1e293b', background: '#f8fafc' };

function relLuminance(hex) {
  const rgb = [0, 2, 4].map(i => parseInt(hex.slice(1 + i, 3 + i), 16) / 255);
  const [r, g, b] = rgb.map(c => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function computeContrast({ foreground, background }) {
  if (!/^#[0-9a-fA-F]{6}$/.test(foreground) || !/^#[0-9a-fA-F]{6}$/.test(background)) return { error: 'Enter two valid hex colors.' };
  const l1 = relLuminance(foreground);
  const l2 = relLuminance(background);
  const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  return {
    ratio,
    aaNormal: ratio >= 4.5, aaLarge: ratio >= 3, aaaNormal: ratio >= 7, aaaLarge: ratio >= 4.5,
  };
}

export default function ContrastChecker({ onResult, initialInputs, resultActions }) {
  const [foreground, setForeground] = useState(initialInputs?.foreground || '#1e293b');
  const [background, setBackground] = useState(initialInputs?.background || '#f8fafc');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ foreground, background });
  const handleCalculate = () => calculate(() => computeContrast(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setForeground(SAMPLE.foreground); setBackground(SAMPLE.background);
    calculate(() => computeContrast(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeContrast({ foreground: initialInputs.foreground || '#1e293b', background: initialInputs.background || '#f8fafc' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Contrast Ratio': `${result.ratio.toFixed(2)}:1`, 'WCAG AA (normal text)': result.aaNormal ? 'Pass' : 'Fail', 'WCAG AAA (normal text)': result.aaaNormal ? 'Pass' : 'Fail' });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>Text color</label>
            <input type="color" value={foreground} onChange={e => setForeground(e.target.value)} className={`${inputClass} h-12 p-1`} />
          </div>
          <div>
            <label className={labelClass}>Background color</label>
            <input type="color" value={background} onChange={e => setBackground(e.target.value)} className={`${inputClass} h-12 p-1`} />
          </div>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className="rounded-xl p-6 text-center" style={{ backgroundColor: background, color: foreground }}>
              <p className="text-lg font-semibold">Sample text</p>
              <p className="text-sm">The quick brown fox jumps over the lazy dog.</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-5 text-center">
              <div className="flex items-center justify-center gap-2 mb-1">
                <p className="text-sm text-muted">Contrast ratio</p>
              </div>
              <p className="text-3xl font-extrabold text-[var(--tool)]">{result.ratio.toFixed(2)}:1</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[['AA Normal Text', result.aaNormal], ['AA Large Text', result.aaLarge], ['AAA Normal Text', result.aaaNormal], ['AAA Large Text', result.aaaLarge]].map(([label, pass]) => (
                <div key={label} className={`rounded-xl p-3 text-center ${pass ? 'bg-emerald-500/10' : 'bg-red-500/10'}`}>
                  <p className="text-xs text-muted mb-1">{label}</p>
                  <p className={`text-sm font-bold ${pass ? 'text-emerald-500' : 'text-red-500'}`}>{pass ? 'Pass' : 'Fail'}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Choose two colors, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
