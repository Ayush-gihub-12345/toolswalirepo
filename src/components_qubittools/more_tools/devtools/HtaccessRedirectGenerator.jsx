import React, { useEffect, useState } from 'react';
import { ArrowRightLeft } from "../icons.jsx";
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const TYPES = [{ key: '301', label: '301 Permanent Redirect' }, { key: '302', label: '302 Temporary Redirect' }];
const SAMPLE = { type: '301', from: '/old-page', to: '/new-page' };

function computeRedirect({ type, from, to }) {
  if (!from.trim() || !to.trim()) return { error: 'Enter both the old and new paths.' };
  const result = `Redirect ${type} ${from.trim()} ${to.trim()}`;
  return { result };
}

export default function HtaccessRedirectGenerator({ onResult, initialInputs, resultActions }) {
  const [type, setType] = useState(initialInputs?.type || '301');
  const [from, setFrom] = useState(initialInputs?.from ?? '');
  const [to, setTo] = useState(initialInputs?.to ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ type, from, to });
  const handleCalculate = () => calculate(() => computeRedirect(buildArgs()));
  const handleEnter = e => { if (e.key === 'Enter') handleCalculate(); };
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setType(SAMPLE.type); setFrom(SAMPLE.from); setTo(SAMPLE.to);
    calculate(() => computeRedirect(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeRedirect({ type: initialInputs.type || '301', from: initialInputs.from ?? '', to: initialInputs.to ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { '.htaccess Rule': result.result });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <OptionDropdown label="Redirect type" options={TYPES} value={type} onChange={setType} />
          <div>
            <label className={labelClass}>Old path</label>
            <input type="text" value={from} onChange={e => setFrom(e.target.value)} onKeyDown={handleEnter} placeholder="/old-page" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>New path or URL</label>
            <input type="text" value={to} onChange={e => setTo(e.target.value)} onKeyDown={handleEnter} placeholder="/new-page" className={inputClass} />
          </div>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="rounded-xl bg-[var(--surface-2)] p-4">
            <div className="flex items-center gap-2 mb-2">
              <ArrowRightLeft className="w-4 h-4 text-[var(--tool)]" />
              <p className="text-sm text-muted">.htaccess Rule</p>
            </div>
            <pre className="text-sm text-[var(--fg)] font-mono whitespace-pre-wrap break-words">{result.result}</pre>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter old and new paths, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
