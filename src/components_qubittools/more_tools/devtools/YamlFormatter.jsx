import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';

const textareaClass = 'input min-h-[200px] resize-y font-mono';

const SAMPLE = { yaml: 'name: QubitTools\nversion: "1.0"\nfeatures: [fast, simple, private]\nactive:    true' };

async function computeYamlFormat({ yaml: yamlText }) {
  if (!yamlText.trim()) return { error: 'Paste some YAML to format.' };
  const { parseYaml: load, toYaml: dump } = await import('@/lib/qubit/data-formats.js');
  try {
    const data = load(yamlText);
    return { result: dump(data) };
  } catch (err) {
    return { error: `Invalid YAML: ${err.message}` };
  }
}

export default function YamlFormatter({ onResult, initialInputs, resultActions }) {
  const [yamlText, setYamlText] = useState(initialInputs?.yaml ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computeYamlFormat({ yaml: yamlText }));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setYamlText(SAMPLE.yaml);
    calculate(() => computeYamlFormat(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeYamlFormat({ yaml: initialInputs.yaml ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ yaml: yamlText }, { 'Formatted YAML': result.result });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4">
          <textarea value={yamlText} onChange={e => setYamlText(e.target.value)} placeholder="Paste your YAML here..." className={textareaClass} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="rounded-xl bg-[var(--surface-2)] p-4 max-h-96 overflow-y-auto">
            <p className="mb-2 text-sm text-muted">Formatted YAML</p>
            <pre className="text-xs text-[var(--fg)] font-mono whitespace-pre-wrap break-words">{result.result}</pre>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Paste YAML, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
