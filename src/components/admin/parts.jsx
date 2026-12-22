"use client";

import { useCallback, useEffect, useState } from "react";
import Icon from "@/components/Icon";

export const num = (n) => Number(n || 0).toLocaleString("en-US");
export const dayName = (d, opts = { day: "numeric", month: "short" }) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { ...opts, timeZone: "UTC" });

/** Loads one admin view. `again` asks for it once more and keeps what is on screen meanwhile. */
export function useView(call, view) {
  const [state, setState] = useState({ data: null, error: "", busy: true });
  const again = useCallback(async () => {
    setState((s) => ({ ...s, busy: true, error: "" }));
    try { const data = await call({ view }); setState({ data, error: "", busy: false }); }
    catch (e) { setState((s) => ({ ...s, error: e.message, busy: false })); }
  }, [call, view]);
  useEffect(() => { again(); }, [again]);
  return { ...state, again };
}

export function Switch({ on, onChange, label, disabled }) {
  return <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled} onClick={() => onChange(!on)} className="ad-switch"><span /></button>;
}

/** What a view shows until its data is here, or when it could not be loaded. */
export function Waiting({ error, again }) {
  if (!error) return <div role="status" className="ad-wait"><span className="sr-only">Loading</span><i /><i /><i /></div>;
  return <div role="alert" className="ad-empty"><Icon name="alertTriangle" size={24} /><p>{error}</p><button type="button" className="ad-btn" onClick={again}>Try again</button></div>;
}

export const Panel = ({ title, note, side, children, id }) => (
  <section className="ad-panel" aria-labelledby={id}>
    <header><div><h2 id={id}>{title}</h2>{note && <p>{note}</p>}</div>{side}</header>
    {children}
  </section>
);
