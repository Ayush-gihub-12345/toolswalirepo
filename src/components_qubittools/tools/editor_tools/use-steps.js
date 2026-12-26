import { useCallback, useState } from "react";

/** A value with undo and redo: { now, set(next), swap(next) (no new step), undo, redo, canUndo, canRedo, reset(first) }. */
export function useSteps(first, most = 60) {
  const [s, setS] = useState({ past: [], now: first, next: [] });
  const set = useCallback((v) => setS((x) => { const now = typeof v === "function" ? v(x.now) : v; return now === x.now ? x : { past: [...x.past.slice(1 - most), x.now], now, next: [] }; }), [most]);
  const swap = useCallback((v) => setS((x) => ({ ...x, now: typeof v === "function" ? v(x.now) : v })), []);
  const undo = useCallback(() => setS((x) => (x.past.length ? { past: x.past.slice(0, -1), now: x.past.at(-1), next: [x.now, ...x.next] } : x)), []);
  const redo = useCallback(() => setS((x) => (x.next.length ? { past: [...x.past, x.now], now: x.next[0], next: x.next.slice(1) } : x)), []);
  const reset = useCallback((v) => setS({ past: [], now: v, next: [] }), []);
  return { now: s.now, set, swap, undo, redo, canUndo: s.past.length > 0, canRedo: s.next.length > 0, reset };
}
