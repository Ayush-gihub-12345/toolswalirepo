"use client";

// The moving bar while a file is read, the spinner while work runs, and the tick with the time it took.
import { useCallback, useState } from "react";
import { ErrorNote } from "../../kit.jsx";

const CSS = `.wfx-row{display:flex;align-items:center;gap:.75rem}
.wfx-spin{width:22px;height:22px;border-radius:50%;border:3px solid var(--line,#d0d7de);border-top-color:var(--tool);animation:wfx-turn .8s linear infinite}
.wfx-bar{height:6px;border-radius:99px;background:var(--surface-3,#eee);overflow:hidden}
.wfx-bar i{display:block;height:100%;width:40%;border-radius:99px;background:var(--tool);animation:wfx-slide 1.1s ease-in-out infinite}
.wfx-done{animation:wfx-pop .35s ease-out}
.wfx-done path{stroke-dasharray:30;stroke-dashoffset:30;animation:wfx-draw .5s .15s ease-out forwards}
@keyframes wfx-turn{to{transform:rotate(360deg)}}
@keyframes wfx-slide{0%{transform:translateX(-110%)}100%{transform:translateX(260%)}}
@keyframes wfx-pop{from{opacity:0;transform:translateY(6px) scale(.96)}to{opacity:1;transform:none}}
@keyframes wfx-draw{to{stroke-dashoffset:0}}
@media (prefers-reduced-motion:reduce){.wfx-spin,.wfx-bar i,.wfx-done{animation:none}.wfx-done path{animation:none;stroke-dashoffset:0}.wfx-bar i{width:100%}}`;

export const seconds = (ms) => (ms < 100 ? "less than 0.1 seconds" : ms < 60000 ? `${(ms / 1000).toFixed(1)} seconds` : `${Math.floor(ms / 60000)} min ${Math.round((ms % 60000) / 1000)} s`);

export function Working({ label, bar }) {
  return (
    <div className="card grid gap-3 p-4" role="status">
      <style>{CSS}</style>
      <div className="wfx-row"><span className="wfx-spin" aria-hidden /><b>{label}</b></div>
      {bar && <div className="wfx-bar" aria-hidden><i /></div>}
    </div>
  );
}

export function Done({ ms, label = "Task completed" }) {
  return (
    <div className="card wfx-done wfx-row p-4" role="status">
      <style>{CSS}</style>
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden><circle cx="14" cy="14" r="13" fill="#15803d" /><path d="M8 14.5l4 4 8-9" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
      <p><b>{label}.</b> Completed in {seconds(ms)}.</p>
    </div>
  );
}

/** What a job is doing, what went wrong, or how long it took. */
export function Status({ job }) {
  return (
    <>
      {job.busy && <Working label={job.busy} />}
      <ErrorNote>{job.error}</ErrorNote>
      {job.took !== null && <Done ms={job.took} />}
    </>
  );
}

/** Runs one job at a time, saying what it is doing and how long it took. */
export function useTimed() {
  const [state, setState] = useState({ busy: "", error: "", took: null });
  const run = useCallback(async (label, fn) => {
    setState({ busy: label, error: "", took: null });
    // Let the animation be drawn before heavy work holds the page.
    await new Promise((r) => setTimeout(r, 40));
    const start = performance.now();
    try {
      const out = await fn();
      setState({ busy: "", error: "", took: performance.now() - start });
      return out;
    } catch (e) {
      setState({ busy: "", error: String(e?.message || e), took: null });
      return undefined;
    }
  }, []);
  const reset = useCallback(() => setState({ busy: "", error: "", took: null }), []);
  return { ...state, run, reset };
}
