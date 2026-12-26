"use client";

// The logic and the working under an answer, one step at a time. The steps come from working.js.
import { Fragment } from "react";

// "1.05^{12}" with the raised part raised. Raised parts can hold others.
function raised(text) {
  const out = []; let from = 0;
  for (let i = text.indexOf("^{"); i >= 0; i = text.indexOf("^{", from)) {
    let depth = 1, j = i + 2;
    for (; j < text.length && depth; j++) { if (text[j] === "{") depth++; if (text[j] === "}") depth--; }
    out.push(text.slice(from, i), <sup key={i}>{raised(text.slice(i + 2, j - 1))}</sup>); from = j;
  }
  return [...out, text.slice(from)].map((x, i) => <Fragment key={i}>{x}</Fragment>);
}
const up = (s) => s.replace(/^\p{Ll}(?=\p{Ll}|\s)/u, (c) => c.toUpperCase());

/** given: [[name, value]]; steps: [{ label, words, why, lines, text }], where text is the step's result as the page writes it. */
export default function Working({ given = [], steps, intro }) {
  return (
    <section aria-label="Step by step" className="card qt-steps">
      <h2>Step by step</h2>
      {intro && <p className="qt-steps-intro">{intro}</p>}
      <ol>
        {given.length > 0 && (
          <li style={{ "--i": 0 }}>
            <h3>Start with your values</h3>
            <dl className="qt-given">{given.map(([k, v]) => <div key={k}><dt>{up(k)}</dt><dd>{v}</dd></div>)}</dl>
          </li>
        )}
        {steps.map((s, i) => (
          <li key={s.k} style={{ "--i": i + 1 }} className={i === steps.length - 1 ? "qt-last" : undefined}>
            <h3>{up(s.label)}</h3>
            {s.why.map((w) => <p key={w} className="qt-why">Because {raised(w)}</p>)}
            {s.words && <p className="qt-logic">{raised(up(s.words))}</p>}
            {(s.plain ? s.lines : s.lines.slice(0, -1)).map((l, n) => <p key={n} className="qt-sum">{s.plain ? "" : "= "}{raised(l)}</p>)}
            <p className="qt-got">{s.plain || !(s.words || s.lines.length) ? "" : "= "}<b>{s.text}</b></p>
          </li>
        ))}
      </ol>
    </section>
  );
}
