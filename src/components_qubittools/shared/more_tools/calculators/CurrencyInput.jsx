import React from 'react';

/**
 * Text/number input with a currency-symbol prefix that sizes itself to the
 * symbol's actual width (via flexbox) instead of a fixed left-padding —
 * multi-character symbols like "A$", "HK$", or "Mex$" don't overlap the value.
 */
export default function CurrencyInput({ curSymbol, value, onChange, placeholder, className = '', compact = false, ...rest }) {
  return (
    <div className={`flex items-center w-full rounded-xl border border-[var(--line-strong)] bg-[var(--surface)] shadow-sm transition-all focus-within:outline-none focus-within:ring-2 ${className}`}>
      <span className={`shrink-0 select-none text-muted ${compact ? 'pl-3 pr-0.5 text-xs' : 'pl-3.5 pr-1 text-sm'}`}>{curSymbol}</span>
      <input
        type="number"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`w-full min-w-0 bg-transparent text-[var(--fg)] focus:outline-none ${compact ? 'py-2.5 pr-3 text-xs' : 'py-3 pr-3.5 text-sm'}`}
        {...rest}
      />
    </div>
  );
}
