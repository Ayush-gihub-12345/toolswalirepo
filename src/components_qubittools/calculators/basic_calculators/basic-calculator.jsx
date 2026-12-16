"use client";

import { useState, useCallback, useEffect } from "react";

/* ------------------------------------------------------------------ */
/*  Simple arithmetic evaluator (no eval)                              */
/* ------------------------------------------------------------------ */
function evaluate(expr) {
  let s = expr
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/−/g, "-")
    .replace(/%/g, "/100");

  // Auto-close missing parentheses
  const open = (s.match(/\(/g) || []).length;
  const close = (s.match(/\)/g) || []).length;
  s += ")".repeat(Math.max(0, open - close));

  // eslint-disable-next-line no-new-func
  const fn = new Function(`"use strict"; return (${s});`);
  return fn();
}

function formatResult(n) {
  if (typeof n !== "number" || Number.isNaN(n)) return "Error";
  if (!Number.isFinite(n)) return n > 0 ? "∞" : "-∞";
  if (n === 0) return "0";
  const abs = Math.abs(n);
  if (abs >= 1e12 || abs < 1e-9)
    return n.toExponential(6).replace(/e([+-])/, "e$1");
  const rounded = Math.round(n * 1e10) / 1e10;
  return String(rounded);
}

/* ------------------------------------------------------------------ */
/*  Keypad layout                                                       */
/* ------------------------------------------------------------------ */
const KEYS = [
  { label: "AC", action: "clear", cls: "danger" },
  { label: "⌫", action: "backspace", cls: "muted" },
  { label: "%", ins: "%", cls: "muted" },
  { label: "÷", ins: "÷", cls: "op" },

  { label: "7", ins: "7" },
  { label: "8", ins: "8" },
  { label: "9", ins: "9" },
  { label: "×", ins: "×", cls: "op" },

  { label: "4", ins: "4" },
  { label: "5", ins: "5" },
  { label: "6", ins: "6" },
  { label: "−", ins: "−", cls: "op" },

  { label: "1", ins: "1" },
  { label: "2", ins: "2" },
  { label: "3", ins: "3" },
  { label: "+", ins: "+", cls: "op" },

  { label: "(", ins: "(", cls: "muted" },
  { label: "0", ins: "0" },
  { label: ".", ins: "." },
  { label: "=", action: "equals", cls: "equals" },
];

export default function BasicCalculator() {
  const [expr, setExpr] = useState("");
  const [result, setResult] = useState("0");
  const [error, setError] = useState("");

  const insert = useCallback((text) => {
    setError("");
    setExpr((prev) => prev + text);
  }, []);

  const clear = useCallback(() => {
    setExpr("");
    setResult("0");
    setError("");
  }, []);

  const backspace = useCallback(() => {
    setExpr((prev) => prev.slice(0, -1));
    setError("");
  }, []);

  const calculate = useCallback(() => {
    if (!expr.trim()) return;
    try {
      const value = evaluate(expr);
      const out = formatResult(value);
      setResult(out);
      if (out !== "Error") setExpr(out);
    } catch {
      setResult("Error");
      setError("Invalid expression");
    }
  }, [expr]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")
        return;
      const k = e.key;
      if (/[0-9.]/.test(k)) {
        insert(k);
        e.preventDefault();
      } else if (k === "+") {
        insert("+");
        e.preventDefault();
      } else if (k === "-") {
        insert("−");
        e.preventDefault();
      } else if (k === "*") {
        insert("×");
        e.preventDefault();
      } else if (k === "/") {
        insert("÷");
        e.preventDefault();
      } else if (k === "(") {
        insert("(");
        e.preventDefault();
      } else if (k === ")") {
        insert(")");
        e.preventDefault();
      } else if (k === "%") {
        insert("%");
        e.preventDefault();
      } else if (k === "Enter" || k === "=") {
        calculate();
        e.preventDefault();
      } else if (k === "Backspace") {
        backspace();
        e.preventDefault();
      } else if (k === "Escape") {
        clear();
        e.preventDefault();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [insert, calculate, backspace, clear]);

  return (
    <div className="mx-auto w-full max-w-sm">
      <div className="rounded-2xl border border-[var(--line,#e5e7eb)] bg-[var(--surface,#ffffff)] shadow-xl overflow-hidden">
        {/* Display */}
        <div className="px-4 py-5 text-right">
          <div
            className="min-h-[1.5rem] truncate text-base font-medium text-gray-500 dark:text-gray-400"
            aria-live="polite"
          >
            {expr || <span className="text-gray-300">0</span>}
          </div>
          <div
            className={`mt-1 truncate text-4xl font-bold ${error ? "text-red-500" : "text-gray-900 dark:text-white"}`}
          >
            {error ? error : result}
          </div>
        </div>

        {/* Keypad */}
        <div className="grid grid-cols-4 gap-1.5 p-3">
          {KEYS.map((k) => {
            const base =
              "rounded-xl py-4 text-lg font-semibold transition active:scale-95 select-none";
            let cls;
            if (k.cls === "danger")
              cls =
                "bg-red-100 text-red-600 hover:bg-red-200 dark:bg-red-900/40 dark:text-red-300";
            else if (k.cls === "muted")
              cls =
                "bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200";
            else if (k.cls === "op")
              cls = "bg-indigo-600 text-white hover:bg-indigo-700";
            else if (k.cls === "equals")
              cls = "bg-emerald-600 text-white hover:bg-emerald-700";
            else
              cls =
                "bg-gray-100 text-gray-900 hover:bg-gray-200 dark:bg-gray-800 dark:text-white dark:hover:bg-gray-700";

            return (
              <button
                key={k.label}
                onClick={() => {
                  if (k.action === "clear") clear();
                  else if (k.action === "backspace") backspace();
                  else if (k.action === "equals") calculate();
                  else insert(k.ins);
                }}
                className={`${base} ${cls}`}
              >
                {k.label}
              </button>
            );
          })}
        </div>
      </div>

      <p className="mt-3 text-center text-xs text-gray-400">
        Tip: use your keyboard — numbers, + − × ÷, Enter to evaluate, Esc to
        clear
      </p>
    </div>
  );
}
