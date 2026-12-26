"use client";

import { useCallback, useMemo, useState } from "react";
import { COMPONENTS, FORMULA_GROUP, MONEY } from "./registry";
import { CONFIGS } from "./configs";
import { useCurrency } from "./lib/currency-context.jsx";
import ResultActions from "./ResultActions";
import FormulaTool from "./FormulaTool";

/** One of the tools listed in lib/qubit-tools-more.js: a component of its own, or a form drawn from its formula. */
export default function MoreTool({ id }) {
  const { currency, curSymbol } = useCurrency();
  const rule = MONEY[id];
  const symbol = !rule || rule === "auto" ? curSymbol : rule;
  const [result, setResult] = useState(null);
  const onResult = useCallback((_, next) => setResult(next), []);
  const tool = useMemo(() => ({ id, slug: id, ...CONFIGS[id] }), [id]);
  const Tool = COMPONENTS[id];
  return (
    <div>
      {rule && <p className="mb-4 text-sm text-muted">{rule === "auto" ? <>Amounts are in <b className="text-[var(--fg)]">{currency}</b>. To change it, pick your country in Preferences.</> : rule === "US$" ? <>The rates behind this estimate are in US dollars, so amounts are in <b className="text-[var(--fg)]">$</b>.</> : <>This one follows {RULES[rule]} rules, so amounts are in <b className="text-[var(--fg)]">{rule}</b>.</>}</p>}
      {FORMULA_GROUP[id] ? <FormulaTool id={id} symbol={symbol} /> : Tool ? (
        <Tool tool={tool} currency={currency} curSymbol={symbol} onResult={onResult} initialInputs={null}
          resultActions={result ? <div className="mt-5 border-t border-[var(--line)] pt-5"><ResultActions result={result} name={id} /></div> : null} />
      ) : null}
    </div>
  );
}
const RULES = { $: "US", CA$: "Canadian", "£": "UK" };
