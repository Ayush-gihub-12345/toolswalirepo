"use client";

// Two seconds of a small moving picture in the answer's place, on every calculator: when its first answer appears, and
// each time a change gives a new one. While someone is still typing it keeps going, so one change plays it once.
// It watches the answer sheets (.qt-out) on the page, so no calculator has to know about it.
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { readAnswer } from "@/components/account/panel-values";
import { SCENES } from "./scenes.jsx";

export const LASTS = 2000;
const TYPING = 600; // it does not end sooner than this after the last change
const RECENT = 1500; // a new answer this soon after a change is because of it; a ticking clock is not
const PRESS = /^(calculat|convert|comput|work|find|estimat|solve|load example|example|try|get|show|compare|generate|draw)/i;

export default function AnswerLoader({ scene, words }) {
  const [host, setHost] = useState(null);
  useEffect(() => {
    const panel = document.querySelector(".qt-panel"), box = document.createElement("div");
    if (!panel) return undefined;
    box.className = "al"; box.setAttribute("aria-hidden", "true"); setHost(box);
    let acted = -Infinity, ends = 0, timer = null, before = null;
    const sheets = () => [...panel.querySelectorAll(".qt-out")].filter((s) => !s.parentElement.closest(".qt-out"));
    const textOf = (s) => [...s.children].filter((c) => c !== box && !c.matches(".qt-out-head")).map((c) => c.textContent).join("|");
    const place = (list) => {
      for (const s of list) if (!s.hasAttribute("data-busy")) s.setAttribute("data-busy", "");
      if (box.parentElement !== list[0]) list[0]?.append(box);
    };
    const stop = () => { clearTimeout(timer); timer = null; box.remove(); if (panel.dataset.gate === "busy") panel.dataset.gate = "open"; for (const s of panel.querySelectorAll("[data-busy]")) s.removeAttribute("data-busy"); };
    const until = () => { clearTimeout(timer); timer = setTimeout(stop, Math.max(0, ends - performance.now())); };
    const look = () => {
      if (panel.dataset.gate === "closed") { if (timer) stop(); return; }
      if (panel.dataset.gate === "busy" && timer) return; // playing under the button until its time is up
      const list = sheets(), now = performance.now(), text = list.length ? list.map(textOf).join("¦") : null;
      if (text !== before) {
        const first = before === null; before = text;
        if (text === null || !readAnswer(panel)) stop();
        else if (timer) { ends = Math.max(ends, now + (now - acted < RECENT ? TYPING : 0)); until(); }
        else if (first || now - acted < RECENT) { ends = now + LASTS; until(); }
      }
      if (timer && list.length) place(list);
    };
    // The button was pressed: it plays, even when the answer is the same as before.
    const go = () => {
      const list = sheets(), under = panel.querySelector(".qt-gate"); acted = performance.now();
      if (list.length ? !readAnswer(panel) : !under) return;
      before = list.length ? list.map(textOf).join("¦") : null; ends = acted + LASTS; until();
      if (list.length) place(list); else { panel.dataset.gate = "busy"; under.after(box); } // no sheet of its own: it plays under the button
    };
    const act = (e) => { if (!e.target.closest(".qt-out")) acted = performance.now(); };
    const click = (e) => { const b = e.target.closest("button,[role=radio],[role=switch]"); if (b && (b.matches("[role],[aria-pressed],[type=submit]") || PRESS.test(b.textContent.trim()))) act(e); };
    // React first puts the answer in, then this runs, still before the screen is drawn: the answer never flashes up.
    const watch = new MutationObserver(() => look());
    watch.observe(panel, { childList: true, subtree: true, characterData: true });
    panel.addEventListener("input", act, true); panel.addEventListener("change", act, true); panel.addEventListener("click", click, true); panel.addEventListener("qt:go", go);
    look();
    return () => { watch.disconnect(); stop(); panel.removeEventListener("input", act, true); panel.removeEventListener("change", act, true); panel.removeEventListener("click", click, true); panel.removeEventListener("qt:go", go); };
  }, []);
  return host && createPortal(
    <>
      <svg viewBox="0 0 128 64" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">{SCENES[scene] || SCENES.sums}</svg>
      <span className="al-words" data-words={words} />
      <span className="al-line" />
    </>, host);
}
