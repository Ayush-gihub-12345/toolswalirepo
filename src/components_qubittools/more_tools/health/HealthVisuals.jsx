import React from 'react';

/**
 * Shared pure-CSS/SVG visual primitives for Health-category calculators.
 * No external chart library — everything is divs, gradients and inline SVG.
 */

// ---------------------------------------------------------------------------
// BandGauge — horizontal colored-segment gauge with a pointer + legend.
// bands: [{ key, min, max, color }]
// ---------------------------------------------------------------------------
export function BandGauge({ value, max, bands, unit = '', activeKey, title }) {
  if (!bands || !bands.length || !isFinite(value)) return null;
  const gaugeMax = max ?? bands[bands.length - 1].max;
  const pointerPct = Math.min(Math.max((value / gaugeMax) * 100, 1), 99);
  const active = activeKey || (bands.find(b => value >= b.min && value < b.max) || bands[bands.length - 1]).key;

  return (
    <div className="qt-part">
      {title && <p className="text-sm text-muted mb-3">{title}</p>}
      <div className="relative mt-2 mb-1">
        <div className="flex h-3 rounded-full overflow-hidden">
          {bands.map(b => (
            <div key={b.key} style={{ width: `${((Math.min(b.max, gaugeMax) - b.min) / gaugeMax) * 100}%`, backgroundColor: b.color }} />
          ))}
        </div>
        <div
          className="absolute -top-1.5 w-1 h-6 rounded-full bg-[var(--fg)] shadow-md duration-300"
          style={{ left: `${pointerPct}%`, transform: 'translateX(-50%)' }}
        />
      </div>
      <div className="relative mt-1.5 h-4 text-xs text-muted">
        {/* Each number stands under the place on the bar it names. */}
        {bands.map((b, i) => (i && (b.min - bands[i - 1].min) / gaugeMax < 0.05 ? null : <span key={b.key} className={`absolute ${i ? '-translate-x-1/2' : ''}`} style={{ left: `${(b.min / gaugeMax) * 100}%` }}>{b.min}{unit}</span>))}
        <span className="absolute end-0">{gaugeMax}{unit}+</span>
      </div>
      <div className="space-y-1.5 mt-3">
        {bands.map(b => (
          <div key={b.key} className={`flex items-center justify-between text-xs rounded-lg px-2.5 py-1.5 ${b.key === active ? 'bg-[var(--surface-2)] font-semibold text-[var(--fg)]' : 'text-muted'}`}>
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: b.color }} />
              {b.key}
            </span>
            <span>{b.min} - {b.max >= gaugeMax ? `${b.max}+` : b.max}{unit}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// SplitBar — stacked horizontal bar with legend. Also used for two-value
// "you vs recommended" comparisons.
// segments: [{ label, value, color }]
// ---------------------------------------------------------------------------
export function SplitBar({ segments, title, unit = '' }) {
  if (!segments || !segments.length) return null;
  const total = segments.reduce((s, x) => s + (Number(x.value) || 0), 0) || 1;
  return (
    <div className="qt-part">
      {title && <p className="text-sm text-muted mb-3">{title}</p>}
      <div className="flex h-3 rounded-full overflow-hidden mb-3">
        {segments.map((s, i) => (
          <div key={i} style={{ width: `${(Number(s.value) / total) * 100}%`, backgroundColor: s.color }} />
        ))}
      </div>
      <div className={`grid gap-3`} style={{ gridTemplateColumns: `repeat(${Math.min(segments.length, 4)}, minmax(0,1fr))` }}>
        {segments.map((s, i) => (
          <div key={i}>
            <p className="text-xs text-muted flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
              {s.label}
            </p>
            <p className="text-sm md:text-base font-bold text-[var(--fg)]">{typeof s.value === 'number' ? s.value.toFixed(1) : s.value}{unit}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// DonutChart — CSS conic-gradient donut for 2-4 category splits.
// segments: [{ label, value, color }]
// ---------------------------------------------------------------------------
export function DonutChart({ segments, centerLabel, centerValue, title, unit = '' }) {
  if (!segments || !segments.length) return null;
  const total = segments.reduce((s, x) => s + (Number(x.value) || 0), 0) || 1;
  let acc = 0;
  const stops = segments.map(s => {
    const from = (acc / total) * 360;
    acc += Number(s.value) || 0;
    const to = (acc / total) * 360;
    return `${s.color} ${from}deg ${to}deg`;
  });
  const gradient = `conic-gradient(${stops.join(', ')})`;

  return (
    <div className="qt-part">
      {title && <p className="text-sm text-muted mb-3">{title}</p>}
      <div className="flex items-center gap-5">
        <div className="relative w-28 h-28 shrink-0 rounded-full" style={{ background: gradient }}>
          <div className="absolute inset-2.5 rounded-full bg-[var(--surface)] flex flex-col items-center justify-center">
            <p className="text-lg font-bold text-[var(--fg)] leading-tight tabular-nums">{centerValue}</p>
            {centerLabel && <p className="text-xs text-muted">{centerLabel}</p>}
          </div>
        </div>
        <div className="space-y-1.5 flex-1 min-w-0">
          {segments.map((s, i) => (
            <div key={i} className="flex items-center justify-between text-xs gap-2">
              <span className="flex items-center gap-1.5 text-muted truncate">
                <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
                {s.label}
              </span>
              <span className="font-semibold text-[var(--fg)] shrink-0">{typeof s.value === 'number' ? s.value.toFixed(0) : s.value}{unit}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// ProgressRing — circular SVG progress ring for a single percentage/value.
// ---------------------------------------------------------------------------
export function ProgressRing({ value, max = 100, label, color = '#10b981', size = 112, sublabel }) {
  const pct = Math.min(Math.max((Number(value) / max) * 100, 0), 100);
  const r = 42;
  const circumference = 2 * Math.PI * r;
  const dash = (pct / 100) * circumference;

  return (
    <div className="qt-part flex items-center gap-5">
      <svg width={size} height={size} viewBox="0 0 100 100" className="shrink-0 -rotate-90">
        <circle cx="50" cy="50" r={r} fill="none" stroke="currentColor" className="text-[var(--surface-2)]" strokeWidth="10" />
        <circle
          cx="50" cy="50" r={r} fill="none" stroke={color} strokeWidth="10" strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference - dash}`}
          style={{ transition: 'stroke-dasharray 0.4s ease' }}
        />
      </svg>
      <div className="min-w-0">
        <p className="text-2xl font-bold text-[var(--fg)] tabular-nums leading-tight">{typeof value === 'number' ? (Number.isInteger(value) ? value : value.toFixed(1)) : value}{max === 100 ? '%' : ''}</p>
        {label && <p className="text-xs text-muted mt-0.5">{label}</p>}
        {sublabel && <p className="text-xs text-muted mt-1">{sublabel}</p>}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Timeline — horizontal dot-and-line timeline for date-based tools.
// events: [{ label, date, highlight }]
// ---------------------------------------------------------------------------
export function Timeline({ events, title }) {
  if (!events || !events.length) return null;
  return (
    <div className="qt-part">
      {title && <p className="text-sm text-muted mb-4">{title}</p>}
      <div className="relative overflow-x-auto">
        <div className="flex items-start min-w-max gap-0">
          {events.map((e, i) => (
            <div key={i} className="flex items-start">
              <div className="flex flex-col items-center w-32">
                <span
                  className={`w-3 h-3 rounded-full shrink-0 ${e.highlight ? 'ring-4 ring-[color-mix(in_srgb,var(--tool)_20%,transparent)]' : ''}`}
                  style={{ backgroundColor: e.highlight ? 'var(--primary, #6366f1)' : '#94a3b8' }}
                />
                <p className={`text-xs mt-2 text-center leading-tight ${e.highlight ? 'font-semibold text-[var(--fg)]' : 'text-muted'}`}>{e.label}</p>
                <p className="text-xs text-muted text-center mt-0.5">{e.date}</p>
              </div>
              {i < events.length - 1 && <div className="h-3 flex items-center w-8 -mx-1"><div className="h-0.5 w-full bg-[var(--line)]" /></div>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
