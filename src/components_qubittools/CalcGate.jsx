"use client";

// What every calculator shares: its boxes start empty, a button works the answer out, and Enter goes from box to box and
// presses that button in the last one. It works on the page's own boxes, so no calculator has to know about it.
//
// Calculators that answer while you type get the button from here, and the answer stays put away until it is pressed
// (data-gate="closed" on the panel). Those that already have such a button keep their own.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { isWork, labelOf, put, readAnswer } from "@/components/account/panel-values";

const BOX = "input:not([type=hidden]):not([type=file]):not([type=search]):not([type=password]):not([type=submit]):not([type=button]):not([readonly]):not(:disabled),textarea:not([readonly]):not(:disabled),select:not(:disabled)";
const CHOICE = "[role=radio],[role=switch],button[aria-pressed]";
const OPTIONAL = /\boptional\b|only if|leave (it |this )?(blank|empty)|^or\b/i;
const ASIDE = /select|choose|browse|upload|open|copy|download|save|share|print|add (a|an|another|more|row|item|person|line|field|bet|group|course)\b|^\s*(\+|add\s*$)|clear|reset|try\b|step by step/i; // buttons beside the answer
const EXAMPLE = /^\s*(load (an )?example|example|sample)/i;
const typedIn = (b) => b.tagName !== "SELECT" && !["checkbox", "radio", "range", "color"].includes(b.type);
const today = () => new Date().toLocaleDateString("en-CA");
const seen = (b) => b.getClientRects().length > 0;

export default function CalcGate({ verb }) {
  const [host, setHost] = useState(null), [ask, setAsk] = useState(""), press = useRef(() => {});
  useEffect(() => {
    const panel = document.querySelector(".qt-panel"); if (!panel) return undefined;
    const box = document.createElement("div"); box.className = "qt-gate"; setHost(box);
    const first = (panel.qtFirst ||= new WeakMap()), asked = (b) => !b.closest(".qt-out") && !box.contains(b);
    const boxes = () => [...panel.querySelectorAll(BOX)].filter(asked), choices = () => [...panel.querySelectorAll(CHOICE)].filter(asked);
    const sheet = () => panel.querySelector(".qt-out");
    let own = false, filled = false, again = null; // own: the calculator has a button itself. filled: someone typed something or asked for an example

    const empty = (late) => {
      for (const b of boxes()) {
        // Some calculators put their starting values in a moment after their boxes are there.
        if (first.has(b) && !(late && !filled && !first.get(b) && b.value)) continue;
        if (!first.has(b)) { clearTimeout(again); again = setTimeout(() => empty(true), 80); }
        first.set(b, b.value);
        if (filled || panel.dataset.filled || !typedIn(b) || !b.value || b.closest("[data-keep]") || (b.type === "date" && b.value === today())) continue;
        const was = b.value;
        put(b, "");
        if (!b.placeholder && b.type !== "date" && b.type !== "time") b.placeholder = was === "0" ? "0" : `e.g. ${was}`;
      }
    };
    /** The calculator's own button: "Calculate", "Roll", "Flip". */
    const worker = () => { const all = [...panel.querySelectorAll("button.btn-primary,button[type=submit]")].filter((b) => asked(b) && !ASIDE.test(b.textContent)); return all.find(isWork) || all[0]; };
    const shut = () => { if (own || panel.dataset.gate === "closed") return; panel.dataset.gate = "closed"; };
    /** The button goes under the last box; what comes after it belongs to the answer. */
    const place = () => {
      own = Boolean(worker());
      const all = boxes(), list = all.length ? all : choices(), out = sheet();
      if (own || !list.length) { box.remove(); delete panel.dataset.gate; return; }
      const before = out ? list.filter((b) => b.compareDocumentPosition(out) & 4) : list, last = (before.length ? before : list).at(-1);
      let a = last; while (a.parentElement !== panel && !(out && a.parentElement.contains(out))) a = a.parentElement;
      const card = last.closest(".qt-ask,.card"), into = card && a.contains(card) ? card : null;
      if (into ? into.lastElementChild !== box : a.nextElementSibling !== box) { if (into) into.append(box); else a.after(box); }
      const later = new Set();
      for (let el = out ? a : into || a; el && el !== panel; el = el.parentElement) for (let n = el.nextElementSibling; n; n = n.nextElementSibling) if (n !== box && !n.matches(".qt-out,.qt-steps-host,.al") && !n.querySelector(".qt-out") && !list.some((b) => n.contains(b))) later.add(n);
      for (const n of panel.querySelectorAll("[data-after]")) if (!later.has(n)) n.removeAttribute("data-after");
      for (const n of later) n.setAttribute("data-after", "");
      out?.setAttribute("data-hint", `Fill in your values, then press ${verb}.`);
      if (!panel.dataset.gate) shut();
    };
    const look = () => { empty(); place(); };

    const optional = (b) => OPTIONAL.test([labelOf(b), b.placeholder, ...(b.getAttribute("aria-describedby") || "").split(" ").map((x) => x && document.getElementById(x)?.textContent)].join(" ")) || /^0(\.0+)?$/.test(first.get(b) || "0");
    const go = () => {
      const missing = boxes().filter((b) => seen(b) && typedIn(b) && !b.value.trim() && !optional(b));
      if (missing.length) {
        shut(); missing[0].focus();
        const names = [...new Set(missing.map((b) => labelOf(b).replace(/\s*\([^)]*\)\s*$/, "").replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase())).filter(Boolean))];
        setAsk(names.length && names.length < 5 ? `Fill in ${names.join(", ")} first.` : "Fill in the empty boxes first."); return;
      }
      setAsk(""); panel.dataset.gate = "open";
      panel.dispatchEvent(new Event("qt:go"));
      if (!readAnswer(panel)) { boxes().find((b) => seen(b) && typedIn(b) && !b.value.trim())?.focus(); return; }
      const out = sheet();
      if (out && out.getBoundingClientRect().top > window.innerHeight * 0.6) out.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    };
    press.current = go;

    const change = (e) => { if (!asked(e.target)) return; if (e.isTrusted && e.target.matches(BOX)) { if (typedIn(e.target)) filled = true; setAsk(""); } shut(); };
    const click = (e) => {
      const b = e.target.closest?.("button,[role=radio],[role=switch]"); if (!b) return;
      if (b.matches("[data-example]")) { filled = true; return; } // the button beside the name; it presses ours when it is done
      if (!panel.contains(b) || !asked(b)) return;
      if (own) { if (b === worker()) setTimeout(() => panel.dispatchEvent(new Event("qt:go")), 40); return; }
      if (EXAMPLE.test(b.textContent)) { filled = true; setTimeout(go, 60); return; }
      if (!b.matches(CHOICE)) filled = true;
      setAsk(""); shut();
    };
    const steps = () => boxes().filter((b) => seen(b) && !["checkbox", "radio", "range", "color"].includes(b.type) && !(b.tagName === "SELECT" && /^unit\b|\bunit$/i.test(b.getAttribute("aria-label") || "")));
    const after = (b) => steps().find((x) => x !== b && b.compareDocumentPosition(x) & 4);
    const key = (e) => {
      const b = e.target;
      if (e.key !== "Enter" || e.isComposing || e.shiftKey || e.altKey || !b.matches?.(BOX) || !asked(b)) return;
      const run = e.ctrlKey || e.metaKey;
      if (b.tagName === "TEXTAREA" && !run) return; // a new line
      if (b.tagName === "SELECT" && b.matches(":open")) return;
      const work = worker();
      if (own ? !work : !box.isConnected) return;
      e.preventDefault(); e.stopPropagation();
      if (e.repeat) return;
      const next = !run && after(b);
      if (next) { next.focus(); if (next.tagName === "INPUT") next.select?.(); } else if (own) { if (!work.disabled) work.click(); } else go();
    };
    // Phones show "next" or "go" on the Enter key.
    const focus = (e) => { const b = e.target; if (b.tagName === "INPUT" && b.matches(BOX) && asked(b)) b.enterKeyHint = after(b) ? "next" : "go"; };

    const watch = new MutationObserver((l) => { if (l.some((m) => !box.contains(m.target))) look(); });
    watch.observe(panel, { childList: true, subtree: true });
    panel.addEventListener("input", change, true); panel.addEventListener("change", change, true); document.addEventListener("click", click, true);
    panel.addEventListener("keydown", key, true); panel.addEventListener("focusin", focus);
    look();
    return () => {
      watch.disconnect(); clearTimeout(again); box.remove(); delete panel.dataset.gate; delete panel.dataset.filled; panel.querySelectorAll("[data-after]").forEach((n) => n.removeAttribute("data-after"));
      panel.removeEventListener("input", change, true); panel.removeEventListener("change", change, true); document.removeEventListener("click", click, true);
      panel.removeEventListener("keydown", key, true); panel.removeEventListener("focusin", focus);
    };
  }, [verb]);
  return host && createPortal(
    <>
      <button type="button" data-go className="btn btn-primary" onClick={() => press.current()}>{verb}</button>
      <p role="status" className="qt-gate-ask">{ask}</p>
    </>, host);
}
