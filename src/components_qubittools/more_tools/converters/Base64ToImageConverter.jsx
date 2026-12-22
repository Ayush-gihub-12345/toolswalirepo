import React, { useEffect, useState } from 'react';
import { Download } from "../icons.jsx";
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';

const textareaClass = 'input min-h-[160px] resize-y font-mono';

const SAMPLE = { base64: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=' };

function computeBase64Image({ base64 }) {
  const trimmed = base64.trim();
  if (!trimmed) return { error: 'Paste a base64-encoded image string.' };
  const isDataUrl = trimmed.startsWith('data:image');
  const dataUrl = isDataUrl ? trimmed : `data:image/png;base64,${trimmed.replace(/\s/g, '')}`;
  const base64Only = dataUrl.split(',')[1] || '';
  if (!/^[A-Za-z0-9+/=]+$/.test(base64Only)) return { error: 'That does not look like valid base64 — check for extra characters or whitespace.' };
  return { dataUrl, sizeBytes: Math.round((base64Only.length * 3) / 4) };
}

export default function Base64ToImageConverter({ onResult, initialInputs, resultActions }) {
  const [base64, setBase64] = useState(initialInputs?.base64 ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computeBase64Image({ base64 }));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setBase64(SAMPLE.base64);
    calculate(() => computeBase64Image(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeBase64Image({ base64: initialInputs.base64 ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ base64 }, { 'Image Size': `${result.sizeBytes} bytes` });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4">
          <textarea value={base64} onChange={e => setBase64(e.target.value)} placeholder="Paste a base64 string or data URL..." className={textareaClass} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className="flex items-center justify-center rounded-xl bg-[var(--surface-2)] p-4">
              <img src={result.dataUrl} alt="Decoded from base64" className="max-w-full max-h-64 h-auto rounded-lg" />
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4 flex items-center justify-between">
              <span className="text-xs text-muted">Approx. size</span>
              <span className="text-sm font-bold text-[var(--fg)]">{result.sizeBytes.toLocaleString()} bytes</span>
            </div>
            <a
              href={result.dataUrl}
              download="image.png"
              className="btn btn-ghost"
            >
              <Download className="w-4 h-4" /> Download Image
            </a>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Paste a base64 image string, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
