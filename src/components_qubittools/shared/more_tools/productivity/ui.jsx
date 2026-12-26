import Result from "../../../Result.jsx";
import React from 'react';

// Small building blocks shared by the Productivity tools, so they all look like the rest of the site.

export const btnPrimary = 'btn btn-primary';
export const btnGhost = 'btn btn-ghost';
export const btnDanger = 'btn btn-soft btn-sm';

export function Card({ title, children, className = '', out = false }) {
  if (out) return <Result title={title} className={className}>{children}</Result>;
  return (
    <section className={`card p-5 ${className}`}>
      {title && <h2 className="mb-4 text-lg font-bold text-[var(--fg)]">{title}</h2>}
      {children}
    </section>
  );
}

/** Large readout, for the time on a timer or a headline number. */
export function Big({ children, label, tone = '' }) {
  return (
    <div className="text-center">
      {label && <p className="mb-1 text-sm text-muted">{label}</p>}
      <p className={`font-mono text-5xl font-semibold tabular-nums text-[var(--fg)] sm:text-6xl ${tone}`} aria-live="off">{children}</p>
    </div>
  );
}

export function Stat({ label, value }) {
  return (
    <div className="rounded-xl bg-[var(--surface-2)] p-4">
      <p className="mb-1 text-xs text-muted">{label}</p>
      <p className="text-lg font-bold tabular-nums text-[var(--fg)]">{value}</p>
    </div>
  );
}

export function Note({ children }) {
  return <p className="mt-4 text-xs text-muted">{children}</p>;
}

export const SAVED_NOTE = 'Saved for next time on this device.';
