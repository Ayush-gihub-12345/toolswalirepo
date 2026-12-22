import React, { useEffect, useState } from 'react';
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';

const METHODS = {
  GET: { desc: 'Requests a representation of a resource. Should not have side effects (safe and idempotent).', body: 'No', idempotent: 'Yes' },
  POST: { desc: 'Submits data to be processed, often creating a new resource. Not idempotent.', body: 'Yes', idempotent: 'No' },
  PUT: { desc: 'Replaces a resource entirely with the supplied data. Idempotent.', body: 'Yes', idempotent: 'Yes' },
  PATCH: { desc: 'Applies a partial update to a resource. Not guaranteed idempotent.', body: 'Yes', idempotent: 'No' },
  DELETE: { desc: 'Removes the specified resource. Idempotent.', body: 'Optional', idempotent: 'Yes' },
  HEAD: { desc: 'Same as GET but returns only headers, no body — used to check a resource without downloading it.', body: 'No', idempotent: 'Yes' },
  OPTIONS: { desc: 'Describes the communication options for a resource, often used for CORS preflight requests.', body: 'No', idempotent: 'Yes' },
};

const OPTIONS = Object.keys(METHODS).map(key => ({ key, label: key }));
const SAMPLE = { method: 'PATCH' };

function computeMethod({ method }) {
  const info = METHODS[method];
  if (!info) return { error: 'Choose an HTTP method.' };
  return { method, ...info };
}

export default function HttpMethodReference({ onResult, initialInputs, resultActions }) {
  const [method, setMethod] = useState(initialInputs?.method || 'GET');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computeMethod({ method }));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setMethod(SAMPLE.method);
    calculate(() => computeMethod(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeMethod({ method: initialInputs.method || 'GET' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ method }, { Method: result.method, Description: result.desc, 'Has Body': result.body, Idempotent: result.idempotent });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4">
          <OptionDropdown label="HTTP method" options={OPTIONS} value={method} onChange={setMethod} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[var(--surface-2)] p-5">
              <p className="mb-2 text-sm text-muted">{result.method}</p>
              <p className="text-sm text-[var(--fg)] leading-relaxed">{result.desc}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-xs text-muted mb-1">Request body</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.body}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
                <p className="text-xs text-muted mb-1">Idempotent</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.idempotent}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Choose a method, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
