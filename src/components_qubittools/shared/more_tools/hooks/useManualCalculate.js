import { useEffect, useRef, useState } from 'react';

// Only show a "Calculating" state for work that really takes a while. Anything faster just appears.
const SHOW_BUSY_AFTER_MS = 150;

/**
 * Runs a calculator's compute function when the visitor asks (Calculate or Enter) and shows the answer at once.
 * It used to wait a fixed 300 to 700 ms behind a loading skeleton to look busy; that made every tool feel slow, so
 * the answer now appears immediately. `calculating` turns on only if a calculation genuinely runs longer than 150 ms.
 * The old delay argument is still accepted so existing calculators keep working unchanged.
 */
// eslint-disable-next-line no-unused-vars
export function useManualCalculate(_legacyDelay) {
  const [output, setOutput] = useState(null);
  const [calculating, setCalculating] = useState(false);
  const runId = useRef(0);
  const busyTimer = useRef();

  useEffect(() => () => clearTimeout(busyTimer.current), []);

  function calculate(computeFn) {
    const id = ++runId.current;
    clearTimeout(busyTimer.current);
    busyTimer.current = setTimeout(() => {
      if (id === runId.current) setCalculating(true);
    }, SHOW_BUSY_AFTER_MS);

    Promise.resolve()
      .then(computeFn)
      .then(
        (value) => {
          if (id === runId.current) setOutput(value);
        },
        (err) => {
          if (id === runId.current) setOutput({ error: err?.message || 'Something went wrong while calculating.' });
        },
      )
      .finally(() => {
        if (id !== runId.current) return;
        clearTimeout(busyTimer.current);
        setCalculating(false);
      });
  }

  return { output, calculating, calculate };
}
