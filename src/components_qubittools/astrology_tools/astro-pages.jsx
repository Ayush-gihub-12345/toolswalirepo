"use client";

import { useMemo, useState } from "react";
import { Panel, Field, CopyButton } from "../kit.jsx";
import { ZODIAC, sunSign, chineseZodiac } from "@/lib/qubit/astro.js";
import { lifePath, mulank, bhagyank, personalYear, nameNumbers, MEANINGS } from "@/lib/qubit/numerology.js";
import { DAY_SIGNS, MONTHS, TONES, ANIMALS, NUMBERS } from "@/lib/qubit/astro-index.js";
import { MDAY } from "@/lib/qubit/astro-text.js";
import { astroPage, buildPage, choices, jdn, tzolkin, haab, longCount, mayanNumerals, numeralText, monthStarts, pinnacles, maturity } from "@/lib/qubit/astro-build.js";

// One screen for every astrology page. The page's own short entry says which kind it is; the text comes from
// buildPage, a tarot page gets its pictures through `Art`, and a picker switches to another sign, animal, card or number without leaving the page.

const DEFAULT_DATE = "1990-03-14";
const parts = (v) => { const [y, m, d] = String(v).split("-").map(Number); return Number.isFinite(y + m + d) && y > 0 && m > 0 && d > 0 ? { y, m, d } : null; };
const Select = ({ value, onChange, list, label }) => (
  <select aria-label={label} className="input" value={value} onChange={(e) => onChange(Number(e.target.value))}>
    {list.map((t, n) => <option key={n} value={n}>{t}</option>)}
  </select>
);
const Stat = ({ k, v }) => (<div className="rounded-xl border border-[var(--line)] p-3"><dt className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">{k}</dt><dd className="mt-1 text-sm font-medium">{v}</dd></div>);
const DateField = ({ value, onChange, label = "Date" }) => (<Field label={label}><input type="date" className="input" value={value} onChange={(e) => onChange(e.target.value)} /></Field>);
const Answer = ({ children }) => <div role="status" className="rounded-xl bg-[var(--tool-soft,rgba(124,58,237,0.08))] p-4 text-sm leading-relaxed">{children}</div>;

// ─── Calculators ──────────────────────────────────────────────────────────────
function DatePick({ children }) {
  const [v, setV] = useState(DEFAULT_DATE);
  const p = parts(v);
  return (<Panel title="Your date"><div className="grid gap-4"><DateField value={v} onChange={setV} />{p ? children(p) : <Answer>Pick a valid date.</Answer>}</div></Panel>);
}
export function TzolkinCalc() {
  return <DatePick>{({ y, m, d }) => { const t = tzolkin(jdn(y, m, d)), s = MDAY[t.sign]; return (
    <Answer><p className="text-lg font-bold">{t.number} {DAY_SIGNS[t.sign]}</p><p className="mt-1">{TONES[t.number - 1]} tone. {s[0]}: {s[1]}</p></Answer>); }}</DatePick>;
}
export function HaabCalc() {
  return <DatePick>{({ y, m, d }) => { const h = haab(jdn(y, m, d)), starts = monthStarts(h.month, y); return (
    <Answer><p className="text-lg font-bold">{h.day} {MONTHS[h.month]}</p><p className="mt-1">Month {h.month + 1} of 19. In {y} {MONTHS[h.month]} begins on {starts.join(" and ") || "a date in the next year"}.</p></Answer>); }}</DatePick>;
}
export function LongCountCalc() {
  return <DatePick>{({ y, m, d }) => { const jd = jdn(y, m, d), lc = longCount(jd), t = tzolkin(jd), h = haab(jd); const text = lc.join("."); return (
    <Answer><p className="text-lg font-bold tabular-nums">{text}</p><p className="mt-1">{t.number} {DAY_SIGNS[t.sign]} {h.day} {MONTHS[h.month]}</p><div className="mt-2"><CopyButton text={`${text} ${t.number} ${DAY_SIGNS[t.sign]} ${h.day} ${MONTHS[h.month]}`} /></div></Answer>); }}</DatePick>;
}
export function NumeralsCalc() {
  const [v, setV] = useState("2026");
  const n = Number(v), ok = Number.isInteger(n) && n >= 0 && n <= 999999;
  const rows = ok ? mayanNumerals(n) : [];
  return (
    <Panel title="Your number"><div className="grid gap-4">
      <Field label="A whole number from 0 to 999,999"><input inputMode="numeric" className="input" value={v} onChange={(e) => setV(e.target.value.replace(/[^\d]/g, ""))} /></Field>
      {ok ? <Answer><p className="mb-2">Written in base 20, top place first:</p>
        {rows.map((r, k) => (<div key={k} className="flex items-center justify-between gap-3 border-b border-[var(--line)] py-1.5 last:border-0"><span className="text-xl tracking-widest">{numeralText(r)}</span><span className="tabular-nums text-muted">{r.value} × 20<sup>{rows.length - 1 - k}</sup></span></div>))}
      </Answer> : <Answer>Enter a whole number from 0 to 999,999.</Answer>}
    </div></Panel>
  );
}
export function PinnacleCalc() {
  return <DatePick>{({ y, m, d }) => { const r = pinnacles(y, m, d); const ages = r.ages.map(([a, b]) => (b == null ? `${a} onward` : `${a} to ${b}`)); return (
    <Answer><p>Life path {r.lp}.</p><div className="mt-2 grid gap-2 sm:grid-cols-2">
      {r.pinnacles.map((p, k) => <div key={k} className="rounded-lg border border-[var(--line)] p-2">Pinnacle {k + 1}: <b>{p}</b> <span className="text-muted">(ages {ages[k]})</span><br />Challenge {k + 1}: <b>{r.challenges[k]}</b></div>)}
    </div></Answer>); }}</DatePick>;
}
export function MaturityCalc() {
  const [v, setV] = useState(DEFAULT_DATE), [name, setName] = useState("Asha Rao");
  const p = parts(v), ok = p && name.trim().length > 0;
  let body = <Answer>Enter a date and your full birth name.</Answer>;
  if (ok) { const lp = lifePath(p.y, p.m, p.d), ex = nameNumbers(name, "pythagorean").expression.number, mat = maturity(lp, ex);
    body = <Answer><p>Life path {lp} + expression {ex} = maturity number <b className="text-lg">{mat}</b></p><p className="mt-1">{MEANINGS[mat]?.title}. {MEANINGS[mat]?.text}</p></Answer>; }
  return (<Panel title="Your details"><div className="grid gap-4"><DateField value={v} onChange={setV} label="Birth date" /><Field label="Full birth name"><input className="input" value={name} onChange={(e) => setName(e.target.value)} /></Field>{body}</div></Panel>);
}
const CALCS = { "m-tzolkin": TzolkinCalc, "m-haab": HaabCalc, "m-long": LongCountCalc, "m-num": NumeralsCalc, "n-pinnacle": PinnacleCalc, "n-maturity": MaturityCalc };

// ─── Finders: from a date, name or year to an item of the picker ──────────────
function Finder({ kind, setI }) {
  const [v, setV] = useState(DEFAULT_DATE), [name, setName] = useState("Asha Rao"), [year, setYear] = useState("2026");
  const p = parts(v);
  const go = (n) => { const at = NUMBERS.indexOf(n); return at; };
  let result = null;
  if (["w-sign", "w-love", "w-career"].includes(kind) && p) { const z = sunSign(p.m, p.d); result = { text: `Your sun sign is ${z.name}.`, to: ZODIAC.findIndex((x) => x.id === z.id) }; }
  else if (["c-animal", "c-love", "c-career"].includes(kind) && p) { const c = chineseZodiac(p.y, p.m, p.d); result = { text: `Chinese new year ${c.year}: ${c.element.name || c.element} ${c.animal.name}.`, to: ANIMALS.indexOf(c.animal.name) }; }
  else if (kind === "n-life" && p) { const n = lifePath(p.y, p.m, p.d); result = { text: `Your life path number is ${n}.`, to: go(n) }; }
  else if (kind === "n-compat" && p) { const n = lifePath(p.y, p.m, p.d); result = { text: `Your life path number is ${n}.`, to: ({ 11: 2, 22: 4, 33: 6 }[n] || n) - 1 }; }
  else if (kind === "n-mulank" && p) { const n = mulank(p.d); result = { text: `Your mulank is ${n}.`, to: n - 1 }; }
  else if (kind === "n-bhagya" && p) { const n = bhagyank(p.y, p.m, p.d); result = { text: `Your bhagyank is ${n}.`, to: n - 1 }; }
  else if (kind === "n-year" && p && Number(year) > 0) { const n = personalYear(p.m, p.d, Number(year)); result = { text: `Your personal year in ${year} is ${n}.`, to: n - 1 }; }
  else if (["n-expr", "n-soul", "n-pers"].includes(kind) && name.trim()) { const r = nameNumbers(name, "pythagorean"); const n = (kind === "n-expr" ? r.expression : kind === "n-soul" ? r.soulUrge : r.personality).number; result = { text: `Your ${kind === "n-expr" ? "expression" : kind === "n-soul" ? "soul urge" : "personality"} number is ${n}.`, to: go(n) }; }
  const needsName = ["n-expr", "n-soul", "n-pers"].includes(kind);
  return (
    <Panel title="Find yours">
      <div className="grid gap-3 sm:grid-cols-2">
        {needsName ? <Field label="Full birth name"><input className="input" value={name} onChange={(e) => setName(e.target.value)} /></Field> : <DateField value={v} onChange={setV} label="Birth date" />}
        {kind === "n-year" && <Field label="Year"><input inputMode="numeric" className="input" value={year} onChange={(e) => setYear(e.target.value.replace(/[^\d]/g, ""))} /></Field>}
      </div>
      {result && result.to >= 0 && (<div className="mt-3 flex flex-wrap items-center gap-3"><span className="text-sm font-semibold">{result.text}</span><button type="button" className="pill" onClick={() => setI(result.to)}>Show it</button></div>)}
    </Panel>
  );
}
const FINDS = new Set(["w-sign", "w-love", "w-career", "c-animal", "c-love", "c-career", "n-life", "n-compat", "n-mulank", "n-bhagya", "n-year", "n-expr", "n-soul", "n-pers"]);

// ─── The page ─────────────────────────────────────────────────────────────────
export function AstroPage({ id, Art }) {
  const spec = astroPage(id);
  const [i, setI] = useState(spec ? spec.i : 0);
  const [j, setJ] = useState(spec && spec.j != null ? spec.j : 0);
  const picks = spec ? choices(spec.kind) : null;
  const page = useMemo(() => (spec && !CALCS[spec.kind] ? buildPage(spec, i, j) : null), [spec, i, j]);
  if (!spec) return null;
  const Calc = CALCS[spec.kind];
  if (Calc) return <div className="grid gap-4"><Calc /><Panel title="About this"><p className="text-sm leading-relaxed">{spec.about}</p><p className="mt-2 text-xs text-muted">{buildNote(spec.kind)}</p></Panel></div>;
  return (
    <div className="grid gap-4">
      {picks && (
        <Panel title={picks.second ? "Pick two" : "Pick one"}>
          <div className={`grid gap-3 ${picks.second ? "sm:grid-cols-2" : ""}`}>
            <Select label="First" value={i} onChange={setI} list={picks.first} />
            {picks.second && <Select label="Second" value={j} onChange={setJ} list={picks.second} />}
          </div>
        </Panel>
      )}
      {FINDS.has(spec.kind) && <Finder kind={spec.kind} setI={setI} />}
      {Art && <Art kind={spec.kind} i={i} />}
      <Panel title={picks ? `${picks.first[i]}${picks.second ? ` and ${picks.second[j]}` : ""}` : "Summary"}>
        {page.lead && <p className="text-sm leading-relaxed">{page.lead}</p>}
        {page.facts.length > 0 && <dl className="mt-4 grid gap-2 sm:grid-cols-2">{page.facts.map(([k, v]) => <Stat key={k} k={k} v={v} />)}</dl>}
        {page.sections.map((s) => <section key={s.h} className="mt-4"><h3 className="text-sm font-bold">{s.h}</h3><p className="mt-1 text-sm leading-relaxed">{s.p}</p></section>)}
        <p className="mt-4 text-xs text-muted">{page.note}</p>
      </Panel>
    </div>
  );
}
function buildNote(kind) { return kind.startsWith("m-") ? "Uses the standard GMT correlation, 584,283. Other correlations shift the dates by a few days." : "Numerology is a belief system, not a science. Use it as a prompt for reflection."; }
