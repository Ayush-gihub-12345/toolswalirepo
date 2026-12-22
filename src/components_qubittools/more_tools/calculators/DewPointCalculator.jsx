import React, { useEffect, useState } from 'react';
import CalculateButton from './CalculateButton.jsx';
import CalculatorResultSkeleton from './CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from './CalculatorInputHeader.jsx';
import CalculatorResultPanel from './CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { tempC: '28', humidity: '65' };

function computeDewPoint({ tempC, humidity }) {
  const T = Number(tempC);
  const RH = Number(humidity);
  if (tempC === '' || isNaN(T)) return { error: 'Enter the air temperature.' };
  if (humidity === '' || isNaN(RH) || RH <= 0 || RH > 100) return { error: 'Enter relative humidity (1-100%).' };

  const a = 17.27, b = 237.7;
  const alpha = (a * T) / (b + T) + Math.log(RH / 100);
  const dewC = (b * alpha) / (a - alpha);
  const dewF = dewC * 9 / 5 + 32;

  let comfort = 'Very Comfortable';
  if (dewC >= 24) comfort = 'Severely Humid / Oppressive';
  else if (dewC >= 21) comfort = 'Extremely Uncomfortable';
  else if (dewC >= 18) comfort = 'Very Humid, Uncomfortable';
  else if (dewC >= 16) comfort = 'Somewhat Uncomfortable';
  else if (dewC >= 13) comfort = 'Comfortable';

  return { dewC, dewF, comfort };
}

export default function DewPointCalculator({ onResult, initialInputs, resultActions }) {
  const [tempC, setTempC] = useState(initialInputs?.tempC ?? '');
  const [humidity, setHumidity] = useState(initialInputs?.humidity ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computeDewPoint({ tempC, humidity }));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setTempC(SAMPLE.tempC); setHumidity(SAMPLE.humidity);
    calculate(() => computeDewPoint(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeDewPoint({ tempC: initialInputs.tempC ?? '', humidity: initialInputs.humidity ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ tempC, humidity }, { 'Dew Point (°C)': result.dewC.toFixed(1), 'Dew Point (°F)': result.dewF.toFixed(1), Comfort: result.comfort });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>Air temperature (°C)</label>
            <input type="number" value={tempC} onChange={e => setTempC(e.target.value)} placeholder="28" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Relative humidity (%)</label>
            <input type="number" min="1" max="100" value={humidity} onChange={e => setHumidity(e.target.value)} placeholder="65" className={inputClass} />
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
              <p className="mb-1 text-sm text-muted">Dew point</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.dewC.toFixed(1)}°C</p>
              <p className="text-xs text-muted mt-1">{result.dewF.toFixed(1)}°F</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="text-xs text-muted mb-1">Comfort level</p>
              <p className="text-sm font-semibold text-[var(--fg)]">{result.comfort}</p>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter temperature and humidity, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
