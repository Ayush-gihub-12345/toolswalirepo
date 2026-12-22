import React, { useEffect, useState } from 'react';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';

const textareaClass = 'input min-h-[160px] resize-y font-mono';

const SAMPLE = { sql: 'select id, name, email from users where status = \'active\' and created_at > \'2025-01-01\' order by created_at desc limit 20;' };

const MAJOR_CLAUSES = ['SELECT', 'FROM', 'WHERE', 'GROUP BY', 'ORDER BY', 'HAVING', 'LIMIT', 'INSERT INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE FROM', 'LEFT JOIN', 'RIGHT JOIN', 'INNER JOIN', 'JOIN', 'ON', 'UNION ALL', 'UNION'];
const KEYWORDS = ['SELECT', 'FROM', 'WHERE', 'AND', 'OR', 'NOT', 'IN', 'AS', 'ON', 'JOIN', 'LEFT', 'RIGHT', 'INNER', 'OUTER', 'GROUP BY', 'ORDER BY', 'BY', 'HAVING', 'LIMIT', 'OFFSET', 'INSERT INTO', 'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE FROM', 'DELETE', 'CREATE TABLE', 'CREATE', 'TABLE', 'ALTER', 'DROP', 'DISTINCT', 'UNION ALL', 'UNION', 'ASC', 'DESC', 'NULL', 'IS', 'LIKE', 'BETWEEN', 'EXISTS'];

function formatSql(sql) {
  let formatted = sql.trim().replace(/\s+/g, ' ');
  const sorted = [...KEYWORDS].sort((a, b) => b.length - a.length);
  for (const kw of sorted) {
    const re = new RegExp(`\\b${kw.replace(/ /g, '\\s+')}\\b`, 'gi');
    formatted = formatted.replace(re, kw);
  }
  for (const clause of MAJOR_CLAUSES) {
    const re = new RegExp(`\\s${clause}\\b`, 'g');
    formatted = formatted.replace(re, `\n${clause}`);
  }
  formatted = formatted.replace(/\bAND\b/g, '\n  AND').replace(/\bOR\b/g, '\n  OR');
  formatted = formatted.replace(/,\s*/g, ',\n  ');
  return formatted.split('\n').map(line => line.trim()).filter(Boolean).join('\n');
}

function computeSql({ sql }) {
  if (!sql.trim()) return { error: 'Paste a SQL query to format.' };
  return { formatted: formatSql(sql) };
}

export default function SqlFormatter({ onResult, initialInputs, resultActions }) {
  const [sql, setSql] = useState(initialInputs?.sql ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computeSql({ sql }));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setSql(SAMPLE.sql);
    calculate(() => computeSql(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeSql({ sql: initialInputs.sql ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ sql }, { 'Formatted SQL': result.formatted });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="mt-4">
          <textarea value={sql} onChange={e => setSql(e.target.value)} placeholder="Paste a raw SQL query here..." className={textareaClass} />
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="rounded-xl bg-[var(--surface-2)] p-4 max-h-96 overflow-y-auto">
            <p className="mb-2 text-sm text-muted">Formatted SQL</p>
            <pre className="text-xs text-[var(--fg)] font-mono whitespace-pre-wrap break-words">{result.formatted}</pre>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Paste a SQL query, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
