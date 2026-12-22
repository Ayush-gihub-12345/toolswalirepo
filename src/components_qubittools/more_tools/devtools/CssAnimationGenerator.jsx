import React, { useEffect, useState } from 'react';
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const PRESETS = [
  { key: 'fade', label: 'Fade In' }, { key: 'slide-up', label: 'Slide Up' },
  { key: 'bounce', label: 'Bounce' }, { key: 'spin', label: 'Spin' }, { key: 'pulse', label: 'Pulse' },
];

const KEYFRAMES = {
  fade: '0% { opacity: 0; }\n  100% { opacity: 1; }',
  'slide-up': '0% { transform: translateY(20px); opacity: 0; }\n  100% { transform: translateY(0); opacity: 1; }',
  bounce: '0%, 100% { transform: translateY(0); }\n  50% { transform: translateY(-20px); }',
  spin: '0% { transform: rotate(0deg); }\n  100% { transform: rotate(360deg); }',
  pulse: '0%, 100% { transform: scale(1); }\n  50% { transform: scale(1.1); }',
};

const SAMPLE = { preset: 'fade', duration: '0.6', timing: 'ease-out', iteration: '1' };

function computeAnimation({ preset, duration, timing, iteration }) {
  if (!duration) return { error: 'Enter a duration in seconds.' };
  const finalTiming = timing || 'ease-out';
  const finalIteration = iteration || '1';
  const name = `qt-${preset}`;
  const css = `@keyframes ${name} {\n  ${KEYFRAMES[preset]}\n}\n\n.element {\n  animation: ${name} ${duration}s ${finalTiming} ${finalIteration};\n}`;
  return { css, preset, duration, timing: finalTiming, iteration: finalIteration, name };
}

export default function CssAnimationGenerator({ onResult, initialInputs, resultActions }) {
  const [preset, setPreset] = useState(initialInputs?.preset || 'fade');
  const [duration, setDuration] = useState(initialInputs?.duration ?? '');
  const [timing, setTiming] = useState(initialInputs?.timing ?? '');
  const [iteration, setIteration] = useState(initialInputs?.iteration ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ preset, duration, timing, iteration });
  const handleCalculate = () => calculate(() => computeAnimation(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setPreset(SAMPLE.preset); setDuration(SAMPLE.duration); setTiming(SAMPLE.timing); setIteration(SAMPLE.iteration);
    calculate(() => computeAnimation(SAMPLE));
  };
  const [playKey, setPlayKey] = useState(0);

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeAnimation({ preset: initialInputs.preset || 'fade', duration: initialInputs.duration ?? '', timing: initialInputs.timing ?? '', iteration: initialInputs.iteration ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { CSS: result.css });
    setPlayKey(k => k + 1);
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <style>{`@keyframes qt-fade { 0% { opacity: 0; } 100% { opacity: 1; } } @keyframes qt-slide-up { 0% { transform: translateY(20px); opacity: 0; } 100% { transform: translateY(0); opacity: 1; } } @keyframes qt-bounce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-20px); } } @keyframes qt-spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } } @keyframes qt-pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.1); } }`}</style>
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <OptionDropdown label="Preset" options={PRESETS} value={preset} onChange={setPreset} />
          <div>
            <label className={labelClass}>Duration (seconds)</label>
            <input type="number" step="0.1" min="0.1" value={duration} onChange={e => setDuration(e.target.value)} placeholder="0.6" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Timing function</label>
            <input type="text" value={timing} onChange={e => setTiming(e.target.value)} placeholder="ease-out" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Iteration count</label>
            <input type="text" value={iteration} onChange={e => setIteration(e.target.value)} placeholder="1 or infinite" className={inputClass} />
          </div>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className="flex items-center justify-center h-32 rounded-xl bg-[var(--surface-2)]">
              <div key={playKey} className="w-16 h-16 rounded-xl bg-[var(--tool)]" style={{ animation: `${result.name} ${result.duration}s ${result.timing} ${result.iteration}` }} />
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="mb-2 text-sm text-muted">CSS</p>
              <pre className="text-xs text-[var(--fg)] font-mono whitespace-pre-wrap break-words">{result.css}</pre>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Choose a preset, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
