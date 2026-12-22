import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass } from '../ui/field-styles.js';

const SAMPLE = { selector: '#nav .menu-item.active > a:hover' };

function computeSpecificity({ selector }) {
  const sel = selector.trim();
  if (!sel) return { error: 'Enter a CSS selector.' };
  let s = sel.replace(/::[a-zA-Z-]+/g, '');
  const ids = (s.match(/#[a-zA-Z0-9_-]+/g) || []).length;
  const classesAttrsPseudo = (s.match(/\.[a-zA-Z0-9_-]+|\[[^\]]+\]|:[a-zA-Z-]+(\([^)]*\))?/g) || []).length;
  const withoutSpecials = s.replace(/#[a-zA-Z0-9_-]+/g, '').replace(/\.[a-zA-Z0-9_-]+/g, '').replace(/\[[^\]]+\]/g, '').replace(/:[a-zA-Z-]+(\([^)]*\))?/g, '');
  const elements = (withoutSpecials.match(/(^|[\s>+~])([a-zA-Z][a-zA-Z0-9-]*)/g) || []).filter(m => m.trim() && m.trim() !== '*').length;
  return { ids, classesAttrsPseudo, elements, score: `${ids}-${classesAttrsPseudo}-${elements}` };
}

export default function CssSpecificityCalculator({ onResult, initialInputs, resultActions }) {
  const [selector, setSelector] = useState(initialInputs?.selector ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computeSpecificity({ selector }));
  const handleEnter = e => { if (e.key === 'Enter') handleCalculate(); };
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setSelector(SAMPLE.selector);
    calculate(() => computeSpecificity(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeSpecificity({ selector: initialInputs.selector ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ selector }, { 'Specificity (IDs-Classes-Elements)': result.score });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4">
          <input type="text" value={selector} onChange={e => setSelector(e.target.value)} onKeyDown={handleEnter} placeholder="#nav .menu-item.active > a:hover" className={`${inputClass} font-mono`} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[var(--surface-2)] p-5 text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <p className="text-sm text-muted">Specificity score</p>
              </div>
              <p className="text-3xl font-extrabold text-[var(--tool)] tabular-nums">{result.score}</p>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-xs text-muted mb-1">IDs</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.ids}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-xs text-muted mb-1">Classes/attrs</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.classesAttrsPseudo}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-xs text-muted mb-1">Elements</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.elements}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter a selector, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
