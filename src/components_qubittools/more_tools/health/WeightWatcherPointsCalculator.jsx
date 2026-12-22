import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { DonutChart } from './HealthVisuals.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { calories: '250', sugar: '10', satFat: '3', protein: '8' };

function computePoints({ calories, sugar, satFat, protein }) {
  const cal = Number(calories) || 0;
  const sug = Number(sugar) || 0;
  const sf = Number(satFat) || 0;
  const pro = Number(protein) || 0;
  if (cal <= 0) return { error: 'Enter the calories.' };
  const points = Math.max(Math.round((cal * 0.0305) + (sug * 0.12) + (sf * 0.275) - (pro * 0.098)), 0);
  return { points, cal, sug, sf, pro };
}

export default function WeightWatcherPointsCalculator({ onResult, initialInputs, resultActions }) {
  const [calories, setCalories] = useState(initialInputs?.calories ?? '');
  const [sugar, setSugar] = useState(initialInputs?.sugar ?? '');
  const [satFat, setSatFat] = useState(initialInputs?.satFat ?? '');
  const [protein, setProtein] = useState(initialInputs?.protein ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ calories, sugar, satFat, protein });
  const handleCalculate = () => calculate(() => computePoints(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setCalories(SAMPLE.calories); setSugar(SAMPLE.sugar); setSatFat(SAMPLE.satFat); setProtein(SAMPLE.protein);
    calculate(() => computePoints(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computePoints({ calories: initialInputs.calories ?? '', sugar: initialInputs.sugar ?? '', satFat: initialInputs.satFat ?? '', protein: initialInputs.protein ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Estimated Points': result.points, Note: 'Unofficial estimate — not affiliated with WeightWatchers®' });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>Calories</label>
            <input type="number" value={calories} onChange={e => setCalories(e.target.value)} placeholder="250" className={inputClass} />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className={labelClass}>Sugar (g)</label>
              <input type="number" value={sugar} onChange={e => setSugar(e.target.value)} placeholder="10" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Sat fat (g)</label>
              <input type="number" value={satFat} onChange={e => setSatFat(e.target.value)} placeholder="3" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Protein (g)</label>
              <input type="number" value={protein} onChange={e => setProtein(e.target.value)} placeholder="8" className={inputClass} />
            </div>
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
              <p className="mb-1 text-sm text-muted">Estimated points</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.points}</p>
            </div>
            <DonutChart
              title="Contributing factors"
              centerValue={result.points}
              centerLabel="points"
              segments={[
                { label: 'Calories', value: result.cal * 0.0305, color: '#3b82f6' },
                { label: 'Sugar', value: result.sug * 0.12, color: '#f59e0b' },
                { label: 'Sat Fat', value: result.sf * 0.275, color: '#ef4444' },
              ]}
            />
            <p className="text-xs text-muted px-1">Unofficial estimate — not affiliated with WeightWatchers®</p>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter food details, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
