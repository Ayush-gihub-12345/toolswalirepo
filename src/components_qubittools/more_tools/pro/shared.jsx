import React from 'react';
import { fieldClass } from '../ui/field-styles.js';

/** Pro-tier accent — distinct from every category color, signals "flagship". */
export const PRO_ACCENT = '#8B5CF6';

export { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';
const inputClass = fieldClass;
export const textareaClass = `${inputClass} min-h-[140px] font-mono resize-y`;

export function StatCard({ icon: Icon, label, value, tone, sub }) {
  return (
    <div className="rounded-xl bg-[var(--surface-2)] p-4 text-center">
      {Icon && <Icon className="w-4 h-4 mx-auto mb-1" style={{ color: tone || PRO_ACCENT }} />}
      <p className="text-lg font-bold text-[var(--fg)] tabular-nums break-words">{value}</p>
      <p className="text-sm text-muted">{label}</p>
      {sub && <p className="text-xs text-muted mt-0.5">{sub}</p>}
    </div>
  );
}

export function EmptyPanel({ icon: Icon, message }) {
  return (
    <div className="text-muted text-sm">
      {Icon && <Icon className="w-6 h-6 opacity-30" />}
      {message}
    </div>
  );
}

/** Horizontal percentile/value bar chart — used by the Monte Carlo simulator's histogram. */
export function BarRow({ label, value, max, tone }) {
  const pct = max > 0 ? Math.max(2, (value / max) * 100) : 0;
  return (
    <div className="flex items-center gap-2 text-xs">
      <span className="w-20 shrink-0 text-muted text-right tabular-nums">{label}</span>
      <div className="flex-1 h-3 rounded-full bg-[var(--surface-2)] overflow-hidden">
        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: tone || PRO_ACCENT }} />
      </div>
      <span className="w-14 shrink-0 tabular-nums text-[var(--fg)] font-medium">{value}</span>
    </div>
  );
}

/** Plain grouped number formatting — caller prefixes the site's curSymbol. */
export function money(n, digits = 0) {
  const num = Number(n);
  if (!isFinite(num)) return '—';
  return num.toLocaleString(undefined, { minimumFractionDigits: digits, maximumFractionDigits: digits });
}
