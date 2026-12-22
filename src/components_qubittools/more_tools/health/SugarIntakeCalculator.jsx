import React, { useEffect, useState } from 'react';
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { SplitBar } from './HealthVisuals.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SEX = [{ key: 'Male', label: 'Male' }, { key: 'Female', label: 'Female' }];
const SAMPLE = { dailyCalories: '2000', sex: 'Male' };

function computeSugarLimits({ dailyCalories, sex }) {
  const cal = Number(dailyCalories);
  if (!dailyCalories || cal <= 0) return { error: 'Enter your daily calorie intake.' };
  const whoModerateG = (cal * 0.10) / 4;
  const whoIdealG = (cal * 0.05) / 4;
  const ahaG = sex === 'Female' ? 25 : 36;
  return { whoModerateG, whoIdealG, ahaG, sex };
}

export default function SugarIntakeCalculator({ onResult, initialInputs, resultActions }) {
  const [dailyCalories, setDailyCalories] = useState(initialInputs?.dailyCalories ?? '');
  const [sex, setSex] = useState(initialInputs?.sex || 'Male');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ dailyCalories, sex });
  const handleCalculate = () => calculate(() => computeSugarLimits(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setDailyCalories(SAMPLE.dailyCalories); setSex(SAMPLE.sex);
    calculate(() => computeSugarLimits(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeSugarLimits({ dailyCalories: initialInputs.dailyCalories ?? '', sex: initialInputs.sex || 'Male' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'WHO Moderate Limit': `${result.whoModerateG.toFixed(0)} g`, 'AHA Limit': `${result.ahaG} g` });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <OptionDropdown label="Sex" options={SEX} value={sex} onChange={setSex} />
          <div>
            <label className={labelClass}>Daily calories</label>
            <input type="number" value={dailyCalories} onChange={e => setDailyCalories(e.target.value)} placeholder="2000" className={inputClass} />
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
              <p className="mb-1 text-sm text-muted">WHO guideline (10% of calories)</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.whoModerateG.toFixed(0)} <span className="text-base font-normal text-muted">g/day added sugar</span></p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">WHO ideal limit (5% of calories)</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.whoIdealG.toFixed(0)} g/day</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">AHA Flat Limit ({result.sex})</p>
              <p className="text-lg font-bold text-[var(--fg)]">{result.ahaG} g/day (~{result.ahaG * 4} cal)</p>
            </div>
            <SplitBar
              title="Sugar limit comparison"
              unit=" g"
              segments={[
                { label: 'WHO Ideal (5%)', value: result.whoIdealG, color: '#10b981' },
                { label: 'WHO Moderate (10%)', value: result.whoModerateG, color: '#f59e0b' },
                { label: `AHA (${result.sex})`, value: result.ahaG, color: '#ef4444' },
              ]}
            />
            <p className="text-xs text-muted px-1">WHO recommends added sugar under 10% of daily calories (ideally under 5%); AHA suggests flat limits by sex. General dietary guidance, not personalized medical advice.</p>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter your daily calories, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
