"use client";

// The step-by-step working for calculators with a screen of their own (SCREEN in older-steps.js). It reads the fields and the
// answer from the page, and shows nothing when its own result is not the one on the page.
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { readInputs } from "@/components/account/panel-values";
import { show } from "./engine.js";
import { SCREEN } from "./older-steps.js";
import { olderWorking } from "./working.js";
import Working from "./Working.jsx";

const answerOf = (panel) => [...panel.querySelectorAll(".qt-out")].map((o) => [...o.querySelectorAll("*")].filter((e) => !e.closest(".al") && !e.childElementCount).map((e) => e.textContent).join(" ") + " " + o.textContent).join(" ");
export function readScreen(id, panel) {
  const def = SCREEN[id], all = readInputs(panel), out = answerOf(panel); if (!def || !out.trim()) return null;
  const boxes = all.filter((f) => f.k !== "b"), values = { on: all.filter((f) => f.k === "b").map((f) => f.l).join(" ") }, inputs = [];
  for (const [i, f] of def.fields.entries()) {
    if (!f) continue; const b = boxes[i]; if (!b) return null;
    const v = b.s || b.v, n = Number(String(v).replace(/,/g, ""));
    if (v === "") { if (i === 0) return null; values[f.k] = 0; } else values[f.k] = Number.isFinite(n) ? n : v;
    inputs.push({ ...f, u: /%/.test(f.l) ? "%" : "" });
  }
  const w = olderWorking(def.steps, inputs, values, out);
  return w && { given: inputs.filter((i) => w.used.includes(i.k)).map((i) => [`${i.l.replace(/ \(%\)$/, "")}${w.letters ? ` (${i.k})` : ""}`, typeof values[i.k] === "number" ? `${show(values[i.k])}${i.u}` : values[i.k]]), steps: w.steps.map((s) => ({ ...s, text: show(s.value) })) };
}

export default function ScreenWorking({ id }) {
  const [host, setHost] = useState(null), [work, setWork] = useState(null);
  useEffect(() => {
    const panel = document.querySelector(".qt-panel"); if (!panel || !SCREEN[id]) return undefined;
    const box = document.createElement("div"); box.className = "qt-steps-host"; setHost(box);
    // Right under the answer, before any long table that comes after it.
    const place = () => { const out = [...panel.querySelectorAll(".qt-out")].filter((o) => !o.parentElement.closest(".qt-out")).at(-1); if (out && out.nextElementSibling !== box) out.after(box); };
    let last = "", timer = null;
    const look = () => { timer = null; place(); const w = readScreen(id, panel), text = JSON.stringify(w); if (text !== last) { last = text; setWork(w); } };
    const soon = () => { if (!timer) timer = setTimeout(look, 60); };
    const watch = new MutationObserver((l) => { if (l.some((m) => !box.contains(m.target))) soon(); });
    watch.observe(panel, { childList: true, subtree: true, characterData: true }); panel.addEventListener("input", soon); soon();
    return () => { watch.disconnect(); clearTimeout(timer); panel.removeEventListener("input", soon); box.remove(); };
  }, [id]);
  return host && work && createPortal(<Working given={work.given} steps={work.steps} />, host);
}
