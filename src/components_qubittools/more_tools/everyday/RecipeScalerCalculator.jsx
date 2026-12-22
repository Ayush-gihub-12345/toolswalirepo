import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { originalServings: '4', desiredServings: '6', ingredients: '2 cups flour\n1.5 tsp salt\n3 eggs\n½ cup butter\n1 1/2 cups milk\nSalt to taste' };

const UNICODE_FRACTIONS = { '½': 0.5, '¼': 0.25, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3, '⅛': 0.125, '⅜': 0.375, '⅝': 0.625, '⅞': 0.875 };

function normalizeFractionChars(str) {
  return str.replace(/(\d)?([½¼¾⅓⅔⅛⅜⅝⅞])/g, (m, whole, frac) => {
    const val = UNICODE_FRACTIONS[frac];
    return whole ? `${whole} ${val}` : `${val}`;
  });
}

function parseNumOrFrac(s) {
  if (s.includes('/')) {
    const [a, b] = s.split('/').map(Number);
    return b ? a / b : 0;
  }
  return Number(s);
}

function formatQty(n) {
  let s = n.toFixed(2);
  s = s.replace(/0+$/, '').replace(/\.$/, '');
  return s;
}

function parseLine(line) {
  const normalized = normalizeFractionChars(line);
  const m = normalized.match(/^\s*(\d+(?:\.\d+)?)(?:\s+(\d+\/\d+|\d+(?:\.\d+)?))?\s*(.*)$/s);
  if (!m) return { qty: null, rest: line };
  let qty = parseNumOrFrac(m[1]);
  if (m[2]) qty += parseNumOrFrac(m[2]);
  return { qty, rest: m[3] ?? '' };
}

function computeRecipe({ originalServings, desiredServings, ingredients }) {
  const o = Number(originalServings), d = Number(desiredServings);
  if (!originalServings || o <= 0) return { error: 'Enter the original number of servings.' };
  if (!desiredServings || d <= 0) return { error: 'Enter the desired number of servings.' };
  if (!ingredients || !ingredients.trim()) return { error: 'Enter at least one ingredient, one per line.' };
  const factor = d / o;
  const lines = ingredients.split('\n').filter(l => l.trim().length > 0);
  const scaled = lines.map(line => {
    const { qty, rest } = parseLine(line);
    if (qty === null) return line;
    const scaledQty = qty * factor;
    return `${formatQty(scaledQty)} ${rest}`.trim();
  });
  return { scaled, factor };
}

export default function RecipeScalerCalculator({ onResult, initialInputs, resultActions }) {
  const [originalServings, setOriginalServings] = useState(initialInputs?.originalServings ?? '');
  const [desiredServings, setDesiredServings] = useState(initialInputs?.desiredServings ?? '');
  const [ingredients, setIngredients] = useState(initialInputs?.ingredients ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ originalServings, desiredServings, ingredients });
  const handleCalculate = () => calculate(() => computeRecipe(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setOriginalServings(SAMPLE.originalServings); setDesiredServings(SAMPLE.desiredServings); setIngredients(SAMPLE.ingredients);
    calculate(() => computeRecipe(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeRecipe({ originalServings: initialInputs.originalServings ?? '', desiredServings: initialInputs.desiredServings ?? '', ingredients: initialInputs.ingredients ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), { 'Scale Factor': `${result.factor.toFixed(2)}x`, 'Ingredients Scaled': String(result.scaled.length) });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Original servings</label>
              <input type="number" value={originalServings} onChange={e => setOriginalServings(e.target.value)} placeholder="4" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Desired servings</label>
              <input type="number" value={desiredServings} onChange={e => setDesiredServings(e.target.value)} placeholder="6" className={inputClass} />
            </div>
          </div>
          <div>
            <label className={labelClass}>Ingredients (one per line)</label>
            <textarea value={ingredients} onChange={e => setIngredients(e.target.value)} placeholder={'2 cups flour\n1.5 tsp salt\n3 eggs'} rows={6} className={inputClass} />
          </div>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <p className="mb-1 text-sm text-muted">Scaled Ingredients ({result.factor.toFixed(2)}x)</p>
            <ul className="space-y-2">
              {result.scaled.map((line, i) => (
                <li key={i} className="rounded-lg bg-[var(--surface-2)] px-4 py-2.5 text-sm text-[var(--fg)]">{line}</li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter servings and ingredients, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
