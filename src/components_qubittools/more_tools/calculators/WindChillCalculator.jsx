import React, { useEffect, useState } from 'react';
import CalculateButton from './CalculateButton.jsx';
import CalculatorResultSkeleton from './CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from './CalculatorInputHeader.jsx';
import CalculatorResultPanel from './CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { tempF: '20', windMph: '15' };

function computeWindChill({ tempF, windMph }) {
  const t = Number(tempF);
  const v = Number(windMph);
  if (tempF === '' || isNaN(t)) return { error: 'Enter the air temperature.' };
  if (windMph === '' || isNaN(v) || v < 0) return { error: 'Enter the wind speed.' };
  if (t > 50 || v < 3) return { error: 'Wind chill only applies below 50°F with wind over 3 mph.' };

  const chill = 35.74 + 0.6215 * t - 35.75 * Math.pow(v, 0.16) + 0.4275 * t * Math.pow(v, 0.16);
  const chillC = (chill - 32) * 5 / 9;
  return { chill, chillC, tempC: (t - 32) * 5 / 9 };
}

export default function WindChillCalculator({ onResult, initialInputs, resultActions }) {
  const [tempF, setTempF] = useState(initialInputs?.tempF ?? '');
  const [windMph, setWindMph] = useState(initialInputs?.windMph ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computeWindChill({ tempF, windMph }));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setTempF(SAMPLE.tempF); setWindMph(SAMPLE.windMph);
    calculate(() => computeWindChill(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeWindChill({ tempF: initialInputs.tempF ?? '', windMph: initialInputs.windMph ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ tempF, windMph }, { 'Wind Chill (°F)': result.chill.toFixed(1), 'Wind Chill (°C)': result.chillC.toFixed(1) });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>Air temperature (°F)</label>
            <input type="number" value={tempF} onChange={e => setTempF(e.target.value)} placeholder="20" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Wind speed (mph)</label>
            <input type="number" min="0" value={windMph} onChange={e => setWindMph(e.target.value)} placeholder="15" className={inputClass} />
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
              <p className="mb-1 text-sm text-muted">Feels like</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.chill.toFixed(1)}°F</p>
              <p className="text-xs text-muted mt-1">{result.chillC.toFixed(1)}°C</p>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter temperature and wind speed, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
