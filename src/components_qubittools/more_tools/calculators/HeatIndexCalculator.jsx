import React, { useEffect, useState } from 'react';
import CalculateButton from './CalculateButton.jsx';
import CalculatorResultSkeleton from './CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from './CalculatorInputHeader.jsx';
import CalculatorResultPanel from './CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { tempF: '95', humidity: '60' };

function computeHeatIndex({ tempF, humidity }) {
  const T = Number(tempF);
  const R = Number(humidity);
  if (tempF === '' || isNaN(T)) return { error: 'Enter the air temperature.' };
  if (humidity === '' || isNaN(R) || R < 0 || R > 100) return { error: 'Enter relative humidity (0-100%).' };
  if (T < 80) return { error: 'Heat index applies at 80°F and above.' };

  let hi = -42.379 + 2.04901523 * T + 10.14333127 * R - 0.22475541 * T * R
    - 0.00683783 * T * T - 0.05481717 * R * R + 0.00122874 * T * T * R
    + 0.00085282 * T * R * R - 0.00000199 * T * T * R * R;

  const hiC = (hi - 32) * 5 / 9;
  let risk = 'Caution';
  if (hi >= 125) risk = 'Extreme Danger';
  else if (hi >= 105) risk = 'Danger';
  else if (hi >= 90) risk = 'Extreme Caution';

  return { hi, hiC, risk };
}

export default function HeatIndexCalculator({ onResult, initialInputs, resultActions }) {
  const [tempF, setTempF] = useState(initialInputs?.tempF ?? '');
  const [humidity, setHumidity] = useState(initialInputs?.humidity ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computeHeatIndex({ tempF, humidity }));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setTempF(SAMPLE.tempF); setHumidity(SAMPLE.humidity);
    calculate(() => computeHeatIndex(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeHeatIndex({ tempF: initialInputs.tempF ?? '', humidity: initialInputs.humidity ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ tempF, humidity }, { 'Heat Index (°F)': result.hi.toFixed(1), 'Heat Index (°C)': result.hiC.toFixed(1), 'Risk Level': result.risk });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div>
            <label className={labelClass}>Air temperature (°F)</label>
            <input type="number" value={tempF} onChange={e => setTempF(e.target.value)} placeholder="95" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Relative humidity (%)</label>
            <input type="number" min="0" max="100" value={humidity} onChange={e => setHumidity(e.target.value)} placeholder="60" className={inputClass} />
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
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm text-muted">Feels like</p>
                </div>
                <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-amber-500/15 text-amber-500">{result.risk}</span>
              </div>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.hi.toFixed(1)}°F</p>
              <p className="text-xs text-muted mt-1">{result.hiC.toFixed(1)}°C</p>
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
