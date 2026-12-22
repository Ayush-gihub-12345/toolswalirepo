import React, { useEffect, useState } from 'react';
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const DIRECTIONS = [
  { key: 'up', label: 'Pointing Up' }, { key: 'down', label: 'Pointing Down' },
  { key: 'left', label: 'Pointing Left' }, { key: 'right', label: 'Pointing Right' },
];

const SAMPLE = { direction: 'up', size: '50', color: '#6366f1' };

function computeTriangle({ direction, size, color }) {
  const s = Math.round(Number(size));
  if (!size || isNaN(s) || s <= 0) return { error: 'Enter a triangle size.' };
  const borders = {
    up: `border-width: 0 ${s / 2}px ${s}px ${s / 2}px;\nborder-color: transparent transparent ${color} transparent;`,
    down: `border-width: ${s}px ${s / 2}px 0 ${s / 2}px;\nborder-color: ${color} transparent transparent transparent;`,
    left: `border-width: ${s / 2}px ${s}px ${s / 2}px 0;\nborder-color: transparent ${color} transparent transparent;`,
    right: `border-width: ${s / 2}px 0 ${s / 2}px ${s}px;\nborder-color: transparent transparent transparent ${color};`,
  };
  const css = `width: 0;\nheight: 0;\nborder-style: solid;\n${borders[direction]}`;
  return { css, direction, size: s, color };
}

const PREVIEW_STYLE = {
  up: (s, c) => ({ borderWidth: `0 ${s / 2}px ${s}px ${s / 2}px`, borderColor: `transparent transparent ${c} transparent` }),
  down: (s, c) => ({ borderWidth: `${s}px ${s / 2}px 0 ${s / 2}px`, borderColor: `${c} transparent transparent transparent` }),
  left: (s, c) => ({ borderWidth: `${s / 2}px ${s}px ${s / 2}px 0`, borderColor: `transparent ${c} transparent transparent` }),
  right: (s, c) => ({ borderWidth: `${s / 2}px 0 ${s / 2}px ${s}px`, borderColor: `transparent transparent transparent ${c}` }),
};

export default function CssTriangleGenerator({ onResult, initialInputs, resultActions }) {
  const [direction, setDirection] = useState(initialInputs?.direction || 'up');
  const [size, setSize] = useState(initialInputs?.size || '50');
  const [color, setColor] = useState(initialInputs?.color || '#6366f1');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ direction, size, color });
  const handleCalculate = () => calculate(() => computeTriangle(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setDirection(SAMPLE.direction); setSize(SAMPLE.size); setColor(SAMPLE.color);
    calculate(() => computeTriangle(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeTriangle({ direction: initialInputs.direction || 'up', size: initialInputs.size || '50', color: initialInputs.color || '#6366f1' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { CSS: result.css });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <OptionDropdown label="Direction" options={DIRECTIONS} value={direction} onChange={setDirection} />
          <div>
            <label className={labelClass}>Size (px)</label>
            <input type="number" min="1" value={size} onChange={e => setSize(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Color</label>
            <input type="color" value={color} onChange={e => setColor(e.target.value)} className={`${inputClass} h-12 p-1`} />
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
              <div style={{ width: 0, height: 0, borderStyle: 'solid', ...PREVIEW_STYLE[result.direction](result.size, result.color) }} />
            </div>
            <div className="rounded-xl bg-[var(--surface-2)] p-4">
              <p className="mb-2 text-sm text-muted">CSS</p>
              <pre className="text-sm text-[var(--fg)] font-mono whitespace-pre-wrap break-words">{result.css}</pre>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Set your options, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
