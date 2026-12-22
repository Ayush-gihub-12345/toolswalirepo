import React, { useEffect, useState } from 'react';
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const CATEGORIES = [
  { key: 'all', label: 'All Categories' },
  { key: 'motivation', label: 'Motivation' },
  { key: 'success', label: 'Success' },
  { key: 'life', label: 'Life' },
  { key: 'wisdom', label: 'Wisdom' },
];

const SAMPLE = { category: 'all', count: '3' };

const QUOTES = [
  { text: 'The only way to do great work is to love what you do.', author: 'Steve Jobs', category: 'motivation' },
  { text: 'Success is not final, failure is not fatal: it is the courage to continue that counts.', author: 'Winston Churchill', category: 'success' },
  { text: 'Life is what happens when you\'re busy making other plans.', author: 'John Lennon', category: 'life' },
  { text: 'The unexamined life is not worth living.', author: 'Socrates', category: 'wisdom' },
  { text: 'It does not matter how slowly you go as long as you do not stop.', author: 'Confucius', category: 'motivation' },
  { text: 'The way to get started is to quit talking and begin doing.', author: 'Walt Disney', category: 'motivation' },
  { text: 'Success is walking from failure to failure with no loss of enthusiasm.', author: 'Winston Churchill', category: 'success' },
  { text: 'In the end, it\'s not the years in your life that count. It\'s the life in your years.', author: 'Abraham Lincoln', category: 'life' },
  { text: 'Knowing yourself is the beginning of all wisdom.', author: 'Aristotle', category: 'wisdom' },
  { text: 'Believe you can and you\'re halfway there.', author: 'Theodore Roosevelt', category: 'motivation' },
  { text: 'The road to success and the road to failure are almost exactly the same.', author: 'Colin R. Davis', category: 'success' },
  { text: 'Life is really simple, but we insist on making it complicated.', author: 'Confucius', category: 'life' },
  { text: 'Turn your wounds into wisdom.', author: 'Oprah Winfrey', category: 'wisdom' },
  { text: 'You miss 100% of the shots you don\'t take.', author: 'Wayne Gretzky', category: 'motivation' },
  { text: 'I have not failed. I\'ve just found 10,000 ways that won\'t work.', author: 'Thomas Edison', category: 'success' },
  { text: 'The purpose of our lives is to be happy.', author: 'Dalai Lama', category: 'life' },
  { text: 'The only true wisdom is in knowing you know nothing.', author: 'Socrates', category: 'wisdom' },
  { text: 'What we think, we become.', author: 'Buddha', category: 'motivation' },
  { text: 'Opportunities don\'t happen. You create them.', author: 'Chris Grosser', category: 'success' },
  { text: 'Life is 10% what happens to us and 90% how we react to it.', author: 'Charles R. Swindoll', category: 'life' },
  { text: 'It is the mark of an educated mind to be able to entertain a thought without accepting it.', author: 'Aristotle', category: 'wisdom' },
  { text: 'The future belongs to those who believe in the beauty of their dreams.', author: 'Eleanor Roosevelt', category: 'motivation' },
  { text: 'Don\'t watch the clock; do what it does. Keep going.', author: 'Sam Levenson', category: 'success' },
  { text: 'Get busy living or get busy dying.', author: 'Stephen King', category: 'life' },
  { text: 'The wise man does not lay up his own treasures. The more he gives to others, the more he has for his own.', author: 'Lao Tzu', category: 'wisdom' },
];

function computeQuotes({ category, count }) {
  const n = Math.round(Number(count));
  if (!count || isNaN(n) || n <= 0) return { error: 'Enter how many quotes to generate.' };
  const pool = category === 'all' ? QUOTES : QUOTES.filter(q => q.category === category);
  if (pool.length === 0) return { error: 'No quotes found for that category.' };
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  const picked = shuffled.slice(0, Math.min(n, pool.length, 10));
  return { quotes: picked };
}

export default function RandomQuoteGenerator({ onResult, initialInputs, resultActions }) {
  const [category, setCategory] = useState(initialInputs?.category || 'all');
  const [count, setCount] = useState(initialInputs?.count || '3');
  const { output: result, calculating, calculate } = useManualCalculate();

  const handleCalculate = () => calculate(() => computeQuotes({ category, count }));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setCategory(SAMPLE.category); setCount(SAMPLE.count);
    calculate(() => computeQuotes(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeQuotes({ category: initialInputs.category || 'all', count: initialInputs.count || '3' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.({ category, count }, {
      Quotes: result.quotes.map(q => `"${q.text}" — ${q.author}`).join(' | '),
    });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <OptionDropdown label="Category" options={CATEGORIES} value={category} onChange={setCategory} />
          <div>
            <label className={labelClass}>Number of quotes</label>
            <input type="number" min="1" max="10" value={count} onChange={e => setCount(e.target.value)} placeholder="3" className={inputClass} />
          </div>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-3">
            {result.quotes.map((q, i) => (
              <div key={i} className="rounded-xl bg-[var(--surface-2)] p-4">

                <p className="text-sm text-[var(--fg)] italic leading-relaxed">"{q.text}"</p>
                <p className="text-xs text-muted mt-2">— {q.author}</p>
              </div>
            ))}
            <p className="text-xs text-muted px-1">Click Calculate again for a fresh random set.</p>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Choose a category, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
