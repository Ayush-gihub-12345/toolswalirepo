"use client";

import { useState, useCallback, useRef, useEffect } from "react";

/* ------------------------------------------------------------------ */
/*  Safe expression evaluator (no eval)                                */
/* ------------------------------------------------------------------ */
function factorial(n) {
  if (n < 0 || !Number.isInteger(n)) return NaN;
  if (n > 170) return Infinity;
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}

function toRad(x, deg) {
  return deg ? (x * Math.PI) / 180 : x;
}

function evaluate(expr, deg) {
  let s = expr
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/−/g, "-")
    .replace(/π/g, "Math.PI")
    .replace(/e(?![a-zA-Z])/g, "Math.E")
    .replace(/√\(/g, "Math.sqrt(")
    .replace(/∛\(/g, "Math.cbrt(")
    .replace(/sin⁻¹\(/g, "__asin(")
    .replace(/cos⁻¹\(/g, "__acos(")
    .replace(/tan⁻¹\(/g, "__atan(")
    .replace(/sin\(/g, "__sin(")
    .replace(/cos\(/g, "__cos(")
    .replace(/tan\(/g, "__tan(")
    .replace(/ln\(/g, "Math.log(")
    .replace(/log\(/g, "Math.log10(")
    .replace(/abs\(/g, "Math.abs(")
    .replace(/exp\(/g, "Math.exp(")
    .replace(/\^/g, "**")
    .replace(/(\d+(?:\.\d+)?)!/g, "factorial($1)");

  const open = (s.match(/\(/g) || []).length;
  const close = (s.match(/\)/g) || []).length;
  s += ")".repeat(Math.max(0, open - close));

  const scope = {
    __sin: (x) => Math.sin(toRad(x, deg)),
    __cos: (x) => Math.cos(toRad(x, deg)),
    __tan: (x) => Math.tan(toRad(x, deg)),
    __asin: (x) => (deg ? (Math.asin(x) * 180) / Math.PI : Math.asin(x)),
    __acos: (x) => (deg ? (Math.acos(x) * 180) / Math.PI : Math.acos(x)),
    __atan: (x) => (deg ? (Math.atan(x) * 180) / Math.PI : Math.atan(x)),
    factorial,
    Math,
  };

  // eslint-disable-next-line no-new-func
  const fn = new Function(
    ...Object.keys(scope),
    `"use strict"; return (${s});`,
  );
  return fn(...Object.values(scope));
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
/*  Key definitions                                                     */
/* ------------------------------------------------------------------ */
const SCI_KEYS = [
  { label: "sin", ins: "sin(", cls: "fn" },
  { label: "cos", ins: "cos(", cls: "fn" },
  { label: "tan", ins: "tan(", cls: "fn" },
  { label: "ln", ins: "ln(", cls: "fn" },
  { label: "log", ins: "log(", cls: "fn" },

  { label: "sin⁻¹", ins: "sin⁻¹(", cls: "fn" },
  { label: "cos⁻¹", ins: "cos⁻¹(", cls: "fn" },
  { label: "tan⁻¹", ins: "tan⁻¹(", cls: "fn" },
  { label: "x!", ins: "!", cls: "fn", post: true },
  { label: "abs", ins: "abs(", cls: "fn" },

  { label: "x²", ins: "^2", cls: "fn", post: true },
  { label: "xʸ", ins: "^", cls: "fn" },
  { label: "√", ins: "√(", cls: "fn" },
  { label: "∛", ins: "∛(", cls: "fn" },
  { label: "1/x", ins: "1/(", cls: "fn" },

  { label: "π", ins: "π", cls: "const" },
  { label: "e", ins: "e", cls: "const" },
  { label: "exp", ins: "exp(", cls: "fn" },
  { label: "(", ins: "(", cls: "fn" },
  { label: ")", ins: ")", cls: "fn" },
];

const NUM_KEYS = [
  "7",
  "8",
  "9",
  "÷",
  "4",
  "5",
  "6",
  "×",
  "1",
  "2",
  "3",
  "−",
  "0",
  ".",
  "%",
  "+",
];

/* ------------------------------------------------------------------ */
/*  Component                                                           */
/* ------------------------------------------------------------------ */
export default function ScientificCalculator() {
  const [expr, setExpr] = useState("");
  const [result, setResult] = useState("0");
  const [deg, setDeg] = useState(true);
  const [memory, setMemory] = useState(0);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState("");
  const [showHistory, setShowHistory] = useState(false);
  const inputRef = useRef(null);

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
      const value = evaluate(expr, deg);
      const out = formatResult(value);
      setResult(out);
      if (out !== "Error" && out !== "∞" && out !== "-∞") {
        setHistory((h) => [{ expr, result: out }, ...h].slice(0, 30));
      }
    } catch {
      setResult("Error");
      setError("Invalid expression");
    }
  }, [expr, deg]);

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
      } else if (k === "^") {
        insert("^");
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
    <div className="mx-auto w-full max-w-md">
      <div className="rounded-2xl border border-[var(--line,#e5e7eb)] bg-[var(--surface,#ffffff)] shadow-xl overflow-hidden">
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-[var(--line,#e5e7eb)] bg-[var(--surface-2,#f9fafb)] px-4 py-2">
          <div className="flex items-center gap-1">
            <button
              onClick={() => setDeg(true)}
              className={`rounded-md px-2 py-1 text-xs font-semibold transition ${
                deg
                  ? "bg-indigo-600 text-white"
                  : "bg-transparent text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700"
              }`}
            >
              DEG
            </button>
            <button
              onClick={() => setDeg(false)}
              className={`rounded-md px-2 py-1 text-xs font-semibold transition ${
                !deg
                  ? "bg-indigo-600 text-white"
                  : "bg-transparent text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700"
              }`}
            >
              RAD
            </button>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500">
              {memory !== 0 ? `M=${memory}` : "M=0"}
            </span>
            <button
              onClick={() => setShowHistory((s) => !s)}
              className="rounded-md px-2 py-1 text-xs font-semibold text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700"
            >
              History
            </button>
          </div>
        </div>

        {/* Display */}
        <div className="px-4 py-4 text-right">
          <div
            ref={inputRef}
            className="min-h-[2rem] truncate text-lg font-medium text-gray-700 dark:text-gray-200"
            aria-live="polite"
          >
            {expr || <span className="text-gray-400">0</span>}
          </div>
          <div
            className={`mt-1 truncate text-3xl font-bold ${error ? "text-red-500" : "text-gray-900 dark:text-white"}`}
          >
            {error ? error : result}
          </div>
        </div>

        {/* History */}
        {showHistory && (
          <div className="max-h-40 overflow-y-auto border-t border-[var(--line,#e5e7eb)] bg-[var(--surface-2,#f9fafb)] px-4 py-2 text-sm">
            {history.length === 0 ? (
              <p className="text-gray-400">No history yet</p>
            ) : (
              history.map((h, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setExpr(h.expr);
                    setResult(h.result);
                    setShowHistory(false);
                  }}
                  className="block w-full rounded px-2 py-1 text-left hover:bg-gray-200 dark:hover:bg-gray-700"
                >
                  <span className="text-gray-500">{h.expr}</span>
                  <span className="mx-2 text-gray-400">=</span>
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {h.result}
                  </span>
                </button>
              ))
            )}
          </div>
        )}

        {/* Scientific keypad */}
        <div className="grid grid-cols-5 gap-1 px-3 pt-3">
          {SCI_KEYS.map((k) => (
            <button
              key={k.label}
              onClick={() => insert(k.ins)}
              className={`rounded-lg py-2 text-xs font-semibold transition active:scale-95 ${
                k.cls === "const"
                  ? "bg-amber-100 text-amber-800 hover:bg-amber-200 dark:bg-amber-900/40 dark:text-amber-300"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
              }`}
            >
              {k.label}
            </button>
          ))}
        </div>

        {/* Numeric keypad */}
        <div className="mt-2 grid grid-cols-4 gap-1 p-3">
          {NUM_KEYS.map((k) => {
            const isOp = ["÷", "×", "−", "+"].includes(k);
            return (
              <button
                key={k}
                onClick={() => insert(k)}
                className={`rounded-lg py-3 text-lg font-semibold transition active:scale-95 ${
                  isOp
                    ? "bg-indigo-600 text-white hover:bg-indigo-700"
                    : "bg-gray-100 text-gray-900 hover:bg-gray-200 dark:bg-gray-800 dark:text-white dark:hover:bg-gray-700"
                }`}
              >
                {k}
              </button>
            );
          })}

          <button
            onClick={clear}
            className="rounded-lg bg-red-100 py-3 text-base font-bold text-red-600 hover:bg-red-200 active:scale-95 dark:bg-red-900/40 dark:text-red-300"
          >
            AC
          </button>
          <button
            onClick={backspace}
            className="rounded-lg bg-gray-200 py-3 text-base font-bold text-gray-700 hover:bg-gray-300 active:scale-95 dark:bg-gray-700 dark:text-gray-200"
          >
            ⌫
          </button>
          <button
            onClick={() => setMemory(parseFloat(result) || 0)}
            className="rounded-lg bg-gray-200 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-300 active:scale-95 dark:bg-gray-700 dark:text-gray-200"
          >
            M+
          </button>
          <button
            onClick={() => insert(String(memory))}
            className="rounded-lg bg-gray-200 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-300 active:scale-95 dark:bg-gray-700 dark:text-gray-200"
          >
            MR
          </button>

          <button
            onClick={() => insert("(")}
            className="rounded-lg bg-gray-100 py-3 text-lg font-semibold text-gray-700 hover:bg-gray-200 active:scale-95 dark:bg-gray-800 dark:text-gray-200"
          >
            (
          </button>
          <button
            onClick={() => insert(")")}
            className="rounded-lg bg-gray-100 py-3 text-lg font-semibold text-gray-700 hover:bg-gray-200 active:scale-95 dark:bg-gray-800 dark:text-gray-200"
          >
            )
          </button>
          <button
            onClick={calculate}
            className="col-span-2 rounded-lg bg-emerald-600 py-3 text-lg font-bold text-white hover:bg-emerald-700 active:scale-95"
          >
            =
          </button>
        </div>
      </div>

      <p className="mt-3 text-center text-xs text-gray-400">
        Tip: use your keyboard — numbers, + − × ÷, Enter to evaluate, Esc to
        clear
      </p>
    </div>
  );
}
