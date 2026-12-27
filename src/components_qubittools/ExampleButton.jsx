"use client";

import { useEffect, useState } from "react";

// "Load example" for tools that have no example button of their own. It shows once the tool has something to fill in,
// and puts in sample values or a small sample file (see example-fill.js, loaded only when someone presses it).
const OWN = /\b(example|sample)\b/i, BOX = "input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=search]):not([readonly]):not(:disabled),textarea:not([readonly]):not(:disabled),select:not(:disabled)";
// In a typing test or a quiz the answers are for the visitor to give.
const NONE = /typing-(speed-)?(test|lessons|game)|quiz|flashcard/;
// The Excel, Word, PowerPoint and file tools have their own button, beside the file it loads.
const HAS_OWN = /excel|^xls-|^word-(viewer|to-|stats|find|compare|merge|case|extract|template)|^(text|markdown|html)-to-word$|powerpoint|^(zip|gzip|tar|file)-|^duplicate-file|^bulk-file|^7z-|^rar-|^archive-|^(text-share|local-chat|video-call|screen-share)$/;
const panelOf = () => document.querySelector(".qt-panel");

export default function ExampleButton({ id }) {
  const [on, setOn] = useState(false), [busy, setBusy] = useState(false);
  useEffect(() => {
    const p = panelOf(); if (!p || NONE.test(id) || HAS_OWN.test(id)) return undefined;
    const first = (p.qtFirst ||= new WeakMap()); let frame = 0; // CalcGate notes the starting values there too
    const look = () => {
      frame = 0; const boxes = [...p.querySelectorAll(BOX)];
      for (const b of boxes) if (b.type !== "file" && !first.has(b)) first.set(b, b.value);
      const choices = !boxes.length && [...p.querySelectorAll("[role=radiogroup],fieldset")].some((g) => g.querySelector("[role=radio],input[type=radio]") && !g.querySelector("[aria-checked=true],input:checked"));
      setOn(!p.querySelector("[data-editor=open], .qm, .vl, .vx, .nx") && (boxes.length > 0 || choices) && ![...p.querySelectorAll("button")].some((b) => OWN.test(b.textContent)));
    };
    look();
    const watch = new MutationObserver(() => { frame ||= requestAnimationFrame(look); });
    watch.observe(p, { childList: true, subtree: true });
    return () => { watch.disconnect(); cancelAnimationFrame(frame); };
  }, [id]);
  if (!on) return null;
  const load = async () => { setBusy(true); try { const { fillExample } = await import("./example-fill.js"); await fillExample(panelOf(), id); } catch { /* the tool says itself what it could not read */ } setBusy(false); };
  return (
    <button type="button" onClick={load} disabled={busy} data-example className="btn-ghost inline-flex h-9 items-center gap-2 rounded-full px-3.5 text-sm font-semibold">
      <span className="qt-dot" aria-hidden="true" />{busy ? "Loading…" : "Load example"}
    </button>
  );
}
