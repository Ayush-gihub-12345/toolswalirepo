import React, { useEffect, useState } from 'react';
import { ArrowLeftRight } from "../icons.jsx";
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const DIRECTIONS = [
  { key: 'act-to-sat', label: 'ACT → SAT' },
  { key: 'sat-to-act', label: 'SAT → ACT' },
];
const SAMPLE = { score: '28', direction: 'act-to-sat' };

const ACT_TO_SAT = { 36: 1600, 35: 1590, 34: 1560, 33: 1530, 32: 1500, 31: 1470, 30: 1440, 29: 1410, 28: 1380, 27: 1350, 26: 1320, 25: 1280, 24: 1250, 23: 1220, 22: 1180, 21: 1140, 20: 1100, 19: 1060, 18: 1020, 17: 980, 16: 940, 15: 900, 14: 860, 13: 830, 12: 800, 11: 760, 10: 730, 9: 700 };

function computeConversion({ score, direction }) {
  const s = Number(score);
  if (!isFinite(s)) return { error: 'Enter a score to convert.' };
  if (direction === 'act-to-sat') {
    const act = Math.max(9, Math.min(36, Math.round(s)));
    return { input: s, output: ACT_TO_SAT[act], from: 'ACT', to: 'SAT', usedInput: act };
  } else {
    let bestAct = 9, bestDiff = Infinity;
    for (const [act, sat] of Object.entries(ACT_TO_SAT)) {
      const diff = Math.abs(sat - s);
      if (diff < bestDiff) { bestDiff = diff; bestAct = Number(act); }
    }
    return { input: s, output: bestAct, from: 'SAT', to: 'ACT', usedInput: s };
  }
}

export default function SatActScoreConverter({ onResult, initialInputs, resultActions }) {
  const [score, setScore] = useState(initialInputs?.score ?? '');
  const [direction, setDirection] = useState(initialInputs?.direction || 'act-to-sat');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ score, direction });
  const handleCalculate = () => calculate(() => computeConversion(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setScore(SAMPLE.score); setDirection(SAMPLE.direction);
    calculate(() => computeConversion(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeConversion({ score: initialInputs.score ?? '', direction: initialInputs.direction || 'act-to-sat' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { [`${result.to} Score`]: String(result.output) });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4 space-y-4">
          <OptionDropdown label="Conversion direction" options={DIRECTIONS} value={direction} onChange={setDirection} />
          <div>
            <label className={labelClass}>{direction === 'act-to-sat' ? 'ACT Score (9-36)' : 'SAT Score (400-1600)'}</label>
            <input type="number" value={score} onChange={e => setScore(e.target.value)} placeholder={direction === 'act-to-sat' ? '28' : '1380'} className={inputClass} />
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
              <p className="text-sm text-muted mb-1">Equivalent {result.to} Score</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.output}</p>
            </div>
            <p className="text-xs text-muted px-1">Based on a standard ACT/SAT concordance table. Actual official concordance tables may vary slightly by test year.</p>
          </div>
        ) : (
          <div className="text-muted text-sm">
            <ArrowLeftRight className="w-6 h-6 opacity-30" />
            {result?.error || 'Enter a score and direction, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
