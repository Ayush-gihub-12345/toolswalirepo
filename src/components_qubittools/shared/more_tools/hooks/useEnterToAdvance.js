import { useCallback } from 'react';

const FOCUSABLE_SELECTOR = 'input:not([type=checkbox]):not([type=radio]):not([type=range])';

export function useEnterToAdvance(onComplete) {
  return useCallback((e) => {
    if (e.key !== 'Enter') return;
    const target = e.target;
    if (target.tagName !== 'INPUT') return;
    if (!String(target.value ?? '').trim()) {
      e.preventDefault();
      return;
    }
    e.preventDefault();
    const container = e.currentTarget;
    const focusables = Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
      el => !el.disabled && el.offsetParent !== null
    );
    const idx = focusables.indexOf(target);
    if (idx === -1) return;
    const next = focusables[idx + 1];
    if (next) {
      next.focus();
      if (typeof next.select === 'function') next.select();
    } else {
      onComplete?.();
    }
  }, [onComplete]);
}
