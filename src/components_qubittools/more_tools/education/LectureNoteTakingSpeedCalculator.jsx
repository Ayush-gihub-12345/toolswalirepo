import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { lectureWpm: '130', yourWpm: '45' };

function computeCapture({ lectureWpm, yourWpm }) {
  const lw = Number(lectureWpm), yw = Number(yourWpm);
  if (!isFinite(lw) || !isFinite(yw) || lw <= 0 || yw < 0) return { error: 'Enter the lecturer\'s speaking speed and your note-taking speed (words per minute).' };
  const captureRate = Math.min(100, (yw / lw) * 100);
  const wordsLostPerMinute = Math.max(0, lw - yw);
  return { captureRate, wordsLostPerMinute };
}

export default function LectureNoteTakingSpeedCalculator({ onResult, initialInputs, resultActions }) {
  const [lectureWpm, setLectureWpm] = useState(initialInputs?.lectureWpm ?? '');
  const [yourWpm, setYourWpm] = useState(initialInputs?.yourWpm ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ lectureWpm, yourWpm });
  const handleCalculate = () => calculate(() => computeCapture(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setLectureWpm(SAMPLE.lectureWpm); setYourWpm(SAMPLE.yourWpm);
    calculate(() => computeCapture(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeCapture({ lectureWpm: initialInputs.lectureWpm ?? '', yourWpm: initialInputs.yourWpm ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Capture Rate': `${result.captureRate.toFixed(1)}%`, 'Words Lost/Min': result.wordsLostPerMinute.toFixed(0) });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>Lecturer's speed (WPM)</label>
            <input type="number" value={lectureWpm} onChange={e => setLectureWpm(e.target.value)} placeholder="130" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Your note-taking speed (WPM)</label>
            <input type="number" value={yourWpm} onChange={e => setYourWpm(e.target.value)} placeholder="45" className={inputClass} />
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
              <p className="text-sm text-muted mb-1">Capture rate</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.captureRate.toFixed(1)}%</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Words missed per minute</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.wordsLostPerMinute.toFixed(0)}</p>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter lecture speed and your typing speed, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
