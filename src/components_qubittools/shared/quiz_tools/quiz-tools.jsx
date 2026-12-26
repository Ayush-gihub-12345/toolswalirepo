"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CopyButton, Field, Panel, Segmented } from "../../kit.jsx";
import { LIKERT, PERSONALITY, TYPES, levelOf, scoreTest, typeMatch } from "@/lib/qubit/personality.js";
import { QUIZZES } from "@/lib/qubit/quizzes.js";
import { RoadSign } from "../../tools/vehicle_tools/RoadSign.jsx";
import "./quiz.css";

const DOTS = ["#dc2626", "#f97316", "#94a3b8", "#22c55e", "#15803d"];

function Radar({ list }) {
  const n = list.length, at = (i, r) => { const a = (2 * Math.PI * i) / n - Math.PI / 2; return [150 + r * Math.cos(a), 130 + r * Math.sin(a)]; }, path = (f) => `${list.map((s, i) => at(i, f(s)).map((v) => v.toFixed(1)).join(",")).join(" ")}`;
  return (
    <svg viewBox="0 0 300 260" className="mx-auto w-full max-w-md" role="img" aria-label={list.map((s) => `${s.name} ${s.pct} percent`).join(", ")}>
      {[25, 50, 75, 100].map((r) => <polygon key={r} points={path(() => r * 0.9)} fill="none" stroke="var(--line)" />)}
      <polygon points={path((s) => Math.max(4, s.pct * 0.9))} fill="color-mix(in srgb, var(--tool) 30%, transparent)" stroke="var(--tool)" strokeWidth="2.5" strokeLinejoin="round" />
      {list.map((s, i) => { const [x, y] = at(i, 104); return <text key={s.k} x={x} y={y + 4} textAnchor={x > 160 ? "start" : x < 140 ? "end" : "middle"} fontSize="10.5" fontWeight="700" fill="var(--fg)">{s.name.replace(/^\w: /, "").split(" ")[0]}</text>; })}
    </svg>
  );
}
const Bar = ({ s, text }) => <li><div className="mb-1 flex justify-between gap-3 text-sm"><b>{s.name}</b><span className="tabular-nums">{s.pct}%</span></div><div className="qz-bar" style={{ "--c": s.tone, "--w": `${s.pct}%` }}><i /></div>{text && <p className="text-muted mt-1.5 text-sm">{text}</p>}</li>;

function Outcome({ id, answers, again }) {
  const t = PERSONALITY[id], r = scoreTest(id, answers), one = r.scores.length === 1 && r.scores[0], top = r.order?.[0], two = r.order?.[1];
  const say = r.type ? `${r.type}: ${TYPES[r.type][0]}` : t.how === "top" ? `${r.code ? `Code ${r.code}. ` : ""}${top.name} (${top.pct}%), then ${two.name} (${two.pct}%)` : r.scores.map((s) => `${s.name} ${s.pct}%`).join(", ");
  return (
    <div className="grid gap-5" aria-live="polite">
      {r.type && <><div className="qz-type" aria-label={r.type}>{r.pairs.map((p, i) => <b key={p.a} style={{ "--c": t.scales[p.letter][1], "--i": i }}>{p.letter}</b>)}</div><div className="text-center"><h2 className="text-2xl font-extrabold">{TYPES[r.type][0]}</h2><p className="mx-auto mt-2 max-w-xl leading-relaxed">{TYPES[r.type][1]}</p><p className="text-muted mt-2 text-sm">Often at home in: {TYPES[r.type][2]}</p></div>
        <Panel title="Your four pairs" out><ul className="grid gap-5">{r.pairs.map((p) => <li key={p.a}><div className="mb-2 flex justify-between text-sm font-semibold"><span>{p.a}: {t.scales[p.a][0]}</span><span>{t.scales[p.b][0]} :{p.b}</span></div><div className="qz-pair" style={{ "--a": t.scales[p.a][1], "--b": t.scales[p.b][1], "--x": `${100 - p.lean}%` }}><i /></div><p className="text-muted mt-2 text-sm">{p.by < 15 ? "Very close to the middle" : p.by < 40 ? `A light lean to ${t.scales[p.letter][0].toLowerCase()}` : `A clear lean to ${t.scales[p.letter][0].toLowerCase()}`}</p></li>)}</ul></Panel></>}
      {t.how === "top" && <div className="qt-out p-5 text-center"><p className="text-muted text-sm">{r.code ? `Your code is ${r.code}, and your strongest is` : "Your strongest is"}</p><h2 className="mt-1 text-3xl font-extrabold" style={{ color: top.tone }}>{top.name}</h2><p className="mx-auto mt-2 max-w-xl leading-relaxed">{t.scales[top.k][2]}</p><p className="mt-3 text-sm"><b>Close behind: {two.name}.</b> {t.scales[two.k][2]}</p></div>}
      {one && <div className="qt-out p-5 text-center"><h2 className="text-5xl font-extrabold tabular-nums" style={{ color: one.tone }}>{one.pct}%</h2><p className="mx-auto mt-2 max-w-xl leading-relaxed">{levelOf(one.pct) === "Middle" ? t.mid : t.scales[one.k][one.pct >= 65 ? 2 : 3]}</p></div>}
      {!r.type && !one && <Panel title="Your scores" out><div className={t.radar ? "grid items-center gap-6 md:grid-cols-2" : ""}>{t.radar && <Radar list={r.scores} />}<ul className="grid gap-4">{(t.how === "top" ? r.order : r.scores).map((s) => <Bar key={s.k} s={s} text={t.how === "all" ? (s.pct >= 65 ? t.scales[s.k][2] : s.pct < 36 ? t.scales[s.k][3] : `In the middle: a bit of both.`) : ""} />)}</ul></div></Panel>}
      <p className="text-muted text-sm leading-relaxed">{t.note} This is for thinking and talking, not a diagnosis, and it should not decide who gets a job.</p>
      <div className="flex flex-wrap gap-2"><button type="button" className="btn btn-primary" onClick={again}>Take it again</button><CopyButton text={say} label="Copy my result" />{r.type && <a className="btn btn-soft btn-sm" href="/16-types-compatibility">Compare with a friend</a>}</div>
    </div>
  );
}

export function PersonalityTest({ id }) {
  const t = PERSONALITY[id], [i, setI] = useState(0), [a, setA] = useState([]), n = t.items.length, set = useRef(null);
  const choose = (v) => { setA((x) => { const y = [...x]; y[i] = v; return y; }); setTimeout(() => setI((k) => (k === i ? k + 1 : k)), 170); }; set.current = choose;
  useEffect(() => { const d = (e) => { if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.ctrlKey || e.metaKey) return; if (i < n && /^[1-5]$/.test(e.key)) set.current(Number(e.key)); }; window.addEventListener("keydown", d); return () => window.removeEventListener("keydown", d); }, [i, n]);
  if (i >= n) return <Outcome id={id} answers={a} again={() => { setA([]); setI(0); }} />;
  return (
    <div className="grid gap-6">
      <div><div className="mb-2 flex justify-between text-sm"><span className="font-semibold">Statement {i + 1} of {n}</span><button type="button" className="qt-link" disabled={!i} onClick={() => setI(i - 1)}>{i ? "Back" : ""}</button></div><div className="qz-bar" style={{ "--c": "var(--tool)", "--w": `${(100 * i) / n}%` }}><i style={{ transition: "width .3s", animation: "none" }} /></div></div>
      <p key={i} className="qz-ask">{t.items[i].text}</p>
      <div className="qz-scale" role="radiogroup" aria-label={t.items[i].text}>{LIKERT.map(([l, v], k) => <button key={v} type="button" role="radio" aria-checked={a[i] === v} aria-label={l} title={`${l} (${v})`} className="qz-dot" data-big={Math.abs(k - 2) === 2 ? 1 : k === 2 ? 0 : undefined} style={{ "--c": DOTS[k] }} onClick={() => choose(v)} />)}</div>
      <div className="mx-auto flex w-full max-w-md justify-between text-sm font-semibold"><span>Disagree</span><span className="text-muted">Neutral</span><span>Agree</span></div>
      <p className="text-muted text-center text-sm">Go with your first thought. There are no wrong answers. Keys 1 to 5 work as well.</p>
    </div>
  );
}

export function TypeCompare() {
  const [a, setA] = useState("INFP"), [b, setB] = useState("ENTJ"), m = typeMatch(a, b), S = PERSONALITY["16-personality-types-test"].scales, Pick = ({ v, set, l }) => <Field label={l}><select className="input" value={v} onChange={(e) => set(e.target.value)}>{Object.entries(TYPES).map(([k, [n]]) => <option key={k} value={k}>{k}: {n}</option>)}</select></Field>;
  const Card = ({ k }) => <div className="card p-5"><div className="qz-type" style={{ zoom: 0.6 }}>{[...k].map((c, i) => <b key={i} style={{ "--c": S[c][1], "--i": i }}>{c}</b>)}</div><h3 className="mt-3 text-center text-lg font-extrabold">{TYPES[k][0]}</h3><p className="text-muted mt-1 text-sm">{TYPES[k][1]}</p></div>;
  return (
    <div className="grid gap-5">
      <div className="grid gap-4 sm:grid-cols-2">{Pick({ v: a, set: setA, l: "You" })}{Pick({ v: b, set: setB, l: "The other person" })}</div>
      <div className="grid gap-4 sm:grid-cols-2"><Card key={`a${a}`} k={a} /><Card key={`b${b}`} k={b} /></div>
      <Panel title={`${m.same} of 4 letters the same`} out><p className="text-lg font-bold">{m.text}</p>{m.alike.length > 0 && <p className="mt-3">You are alike in {m.alike.join(", ")}.</p>}{m.apart.length > 0 && <ul className="mt-3 grid gap-2">{m.apart.map(([n, x]) => <li key={n}><b>{n[0].toUpperCase() + n.slice(1)}:</b> {x}</li>)}</ul>}</Panel>
      <p className="text-muted text-sm">Studies have not found that some pairs of types are happier than others. Kindness and how you argue matter far more. No letters yet? <a className="qt-link" href="/16-personality-types-test">Take the test</a>.</p>
    </div>
  );
}

const shuffle = (l) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** A quiz with one right answer out of four. */
export function KnowledgeQuiz({ id }) {
  const z = QUIZZES[id], [len, setLen] = useState("10"), [set, setSet] = useState(null), [i, setI] = useState(0), [pick, setPick] = useState(null), [score, setScore] = useState(0), [wrong, setWrong] = useState([]), [round, setRound] = useState(0);
  useEffect(() => { setSet(shuffle(z.list).slice(0, len === "all" ? undefined : Number(len)).map((q) => ({ ...q, options: shuffle(q.options) }))); setI(0); setPick(null); setScore(0); setWrong([]); }, [z, len, round]);
  const q = set?.[i] || (set ? null : { ...z.list[0] }), sum = useMemo(() => (set ? Math.round((100 * score) / set.length) : 0), [set, score]);
  if (!q) return (
    <div className="grid gap-5"><div className="qt-out p-6 text-center"><p className="text-6xl font-extrabold tabular-nums" style={{ color: "var(--tool)" }}>{score}/{set.length}</p><p className="mt-2 text-lg font-bold">{sum === 100 ? "All right!" : sum >= 80 ? "Very good." : sum >= 60 ? "Not bad. One more round?" : "A good start. Read the answers below and try again."}</p></div>
      {wrong.length > 0 && <Panel title="Look at these again"><ul className="grid gap-3">{wrong.map((w) => <li key={w.pic || w.q} className="flex items-center gap-3 text-sm">{w.pic && <span className="w-14 shrink-0"><RoadSign id={w.pic} /></span>}<span><b className="block">{w.pic ? w.right : w.q}</b>{w.pic ? "" : `${w.right}. `}<span className="text-muted">{w.why}</span></span></li>)}</ul></Panel>}
      <button type="button" className="btn btn-primary justify-self-start" onClick={() => setRound(round + 1)}>New round</button></div>
  );
  const answer = (o) => { if (pick || !set) return; setPick(o); if (o === q.right) setScore(score + 1); else setWrong([...wrong, q]); };
  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3"><Segmented label="Questions" value={len} onChange={setLen} options={[["10", "10 questions"], ["all", `All ${z.list.length}`]].map(([value, label]) => ({ value, label }))} /><span className="text-sm font-semibold tabular-nums">{i + 1} of {set?.length || 10}, {score} right</span></div>
      {q.pic && <div className="qz-pic"><RoadSign id={q.pic} hide /></div>}
      <p key={i} className="qz-ask" style={{ minHeight: "4rem" }}>{q.q}</p>
      <div className="grid gap-2.5 sm:grid-cols-2">{q.options.map((o) => <button key={o} type="button" className="qz-opt" disabled={!!pick} data-r={pick ? (o === q.right ? "good" : o === pick ? "bad" : "") : ""} onClick={() => answer(o)}>{o}</button>)}</div>
      <div className="min-h-24" aria-live="polite">{pick && <div className="grid gap-3"><p><b>{pick === q.right ? "Right. " : `No, it is: ${q.right}. `}</b>{q.why}</p><button type="button" className="btn btn-primary justify-self-start" onClick={() => { setI(i + 1); setPick(null); }}>{i + 1 < set.length ? "Next" : "See my score"}</button></div>}</div>
    </div>
  );
}
