import React, { useEffect, useState } from 'react';
import { AlertCircle } from "../icons.jsx";
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { SplitBar } from './HealthVisuals.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';

const YES_NO = [{ key: 'No', label: 'No' }, { key: 'Yes', label: 'Yes' }];
const SAMPLE = { hasHighBloodPressure: 'No' };

function computeSodiumLimit({ hasHighBloodPressure }) {
  const hasHbp = hasHighBloodPressure === 'Yes';
  return { generalLimit: 2300, idealLimit: 1500, hasHbp };
}

export default function SodiumIntakeCalculator({ onResult, initialInputs, resultActions }) {
  const [hasHighBloodPressure, setHasHighBloodPressure] = useState(initialInputs?.hasHighBloodPressure || 'No');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ hasHighBloodPressure });
  const handleCalculate = () => calculate(() => computeSodiumLimit(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setHasHighBloodPressure(SAMPLE.hasHighBloodPressure);
    calculate(() => computeSodiumLimit(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeSodiumLimit({ hasHighBloodPressure: initialInputs.hasHighBloodPressure || 'No' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), result.hasHbp
      ? { 'General Limit': `${result.generalLimit} mg`, 'AHA Ideal Limit': `${result.idealLimit} mg` }
      : { 'General Limit': `${result.generalLimit} mg` });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <OptionDropdown label="Do you have high blood pressure?" options={YES_NO} value={hasHighBloodPressure} onChange={setHasHighBloodPressure} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[var(--surface-2)] p-5">
              <div className="flex items-center gap-2 mb-1">
                <AlertCircle className="w-4 h-4 text-[var(--tool)]" />
                <p className="text-sm text-muted">General daily limit</p>
              </div>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.generalLimit} <span className="text-base font-normal text-muted">mg</span></p>
            </div>
            {result.hasHbp && (
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">AHA ideal limit (high blood pressure)</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.idealLimit} mg/day</p>
              </div>
            )}
            <SplitBar
              title="Sodium limit comparison"
              unit=" mg"
              segments={[
                { label: 'AHA Ideal', value: result.idealLimit, color: '#10b981' },
                { label: 'General Limit', value: result.generalLimit, color: '#f59e0b' },
              ]}
            />
            <p className="text-xs text-muted px-1">USDA/AHA general guideline is under 2300 mg/day (about 1 teaspoon of salt); AHA suggests an ideal limit of 1500 mg/day for most adults, especially those with high blood pressure. General dietary guidance, not personalized medical advice.</p>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Select an option, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
