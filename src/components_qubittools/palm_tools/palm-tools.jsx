"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "@/components/Icon";
import { CopyButton, Field, Panel, Segmented, Toggle } from "../kit.jsx";
import { saveBlob } from "../utils.js";
import { ELEMENTS, LINES, MOUNTS, QUESTIONS, readPalm } from "@/lib/qubit/palmistry.js";
import { BASE, FINGER_Q, HANDS, LINE_COLOR, MARKS, MOUNT_AT, PLACES, RARE, READERS, THUMB_Q, drawn, fingerprints, handMatch, handShape, palmQuestion } from "@/lib/qubit/palmistry-more.js";
import Hand from "./Hand.jsx";

// The palmistry tools. You look at your own hand and pick what you see; the drawn hand changes with your answers.
// Nothing is sent anywhere, and a photo opened in the tracer stays in this browser.

const FUN = "Palmistry is a tradition for reflection and fun. It cannot show health, life span or the future, and is no substitute for medical, legal or financial advice.";
const Note = ({ children = FUN }) => <p className="text-muted text-xs leading-relaxed">{children}</p>;
const Head = ({ icon, children }) => <span className="inline-flex items-center gap-2"><Icon name={icon} size={16} aria-hidden />{children}</span>;
const ICON = { palm: "grid", fingers: "layers", heart: "heart", head: "lightbulb", life: "activity", fate: "briefcase", sun: "star", thumb: "thumbsUp", mount: "target" };
const ALL_MOUNTS = Object.keys(MOUNT_AT), DRAWN = ["life", "head", "heart", "fate", "sun"];
const ELEMENT_ICON = { Earth: "treePine", Air: "feather", Fire: "flame", Water: "droplet" };

function Options({ q, value, onChange, icon }) {
  return (
    <fieldset className="card min-w-0 p-5">
      <legend className="sr-only">{q.title}</legend>
      <p className="flex items-start gap-2 font-bold"><span className="mt-0.5" style={{ color: "var(--tool)" }}><Icon name={icon} size={18} aria-hidden /></span>{q.title}</p>
      <p className="text-muted mb-3 mt-1 text-xs">{q.hint}</p>
      <div role="radiogroup" aria-label={q.title} className="grid gap-2 sm:grid-cols-2">
        {q.options.map((o) => <button key={o.id} type="button" role="radio" aria-checked={value === o.id} className="ph-opt" onClick={() => onChange(value === o.id ? undefined : o.id)}><span className="ph-dot">{value === o.id && <Icon name="check" size={11} aria-hidden />}</span>{o.label}</button>)}
      </div>
    </fieldset>
  );
}
const Side = ({ right, setRight }) => <Segmented value={right ? "right" : "left"} onChange={(v) => setRight(v === "right")} label="Hand shown" options={[{ value: "left", label: "Left hand" }, { value: "right", label: "Right hand" }]} />;
const Layout = ({ hand, children }) => <div className="grid gap-5 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] lg:items-start"><div className="card grid gap-4 p-5 lg:sticky lg:top-24">{hand}</div><div className="grid min-w-0 gap-5">{children}</div></div>;
function Answers({ items, onReset, empty = "Pick what you see and your reading builds here." }) {
  return (
    <Panel title={<Head icon="message">Your reading</Head>}>
      <div aria-live="polite">
        {!items.length ? <p className="text-muted text-sm">{empty}</p> : <ul className="grid gap-3">{items.map(([k, v]) => <li key={k + v} className="ph-say border-b border-[var(--line)] pb-3 text-sm last:border-0"><p className="font-bold" style={{ color: "var(--tool)" }}>{k}</p><p className="mt-0.5">{v}</p></li>)}</ul>}
        {items.length > 0 && <div className="mt-3 flex flex-wrap gap-2"><CopyButton text={items.map(([k, v]) => `${k}: ${v}`).join("\n")} label="Copy reading" />{onReset && <button type="button" className="btn btn-ghost btn-sm" onClick={onReset}><Icon name="refresh" size={15} aria-hidden /> Start over</button>}</div>}
      </div>
    </Panel>
  );
}
const pickText = (qs, ans) => qs.filter((q) => ans[q.id]).map((q) => { const o = q.options.find((x) => x.id === ans[q.id]); return [o.label, o.text]; });

// ─── The whole hand ───────────────────────────────────────────────────────────
export function PalmReader() {
  const [ans, setAns] = useState({}), [right, setRight] = useState(false), r = readPalm(ans);
  const lines = DRAWN.map((id) => (ans[id] ? drawn(id, ans[id]) : { ...BASE.find((b) => b.id === id), dim: true })).filter(Boolean);
  const items = [...(r.element ? [[r.element.name, r.element.text]] : []), ...r.sections.map((s) => [`${s.group}: ${s.you}`, s.text])];
  return (
    <Layout hand={<><Side right={right} setRight={setRight} /><Hand right={right} lines={lines} mounts={ALL_MOUNTS} on={ans.mount ? [ans.mount] : []} long={ans.palm !== "square"} short={ans.fingers === "short"} label="Your palm so far" /><p className="text-muted text-center text-xs tabular-nums">{r.answered} of {QUESTIONS.length} answered. Pale lines are waiting for your answer.</p></>}>
      <Panel title={<Head icon="eye">How this works</Head>}><p className="text-sm">Hold out the hand you write with, palm up, in good light. Pick what you see. The drawing changes to match.</p></Panel>
      {QUESTIONS.map((q) => <Options key={q.id} q={q} icon={ICON[q.id]} value={ans[q.id]} onChange={(v) => setAns((a) => ({ ...a, [q.id]: v }))} />)}
      <Answers items={items} onReset={() => setAns({})} />
      <Note />
    </Layout>
  );
}

// ─── One line at a time ───────────────────────────────────────────────────────
export function LineReading({ id }) {
  const r = READERS[id], [ans, setAns] = useState({}), [right, setRight] = useState(false);
  const picks = r.questions.map((q) => q.options.find((o) => o.id === ans[q.id])).filter(Boolean), gone = picks.some((o) => o.draw === null);
  const me = Object.assign({ id: r.line, d: r.d, color: LINE_COLOR[r.line], w: 5.4, focus: true }, ...picks.map((o) => o.draw || {}), { extra: picks.map((o) => o.draw?.extra).filter(Boolean).join("") || undefined });
  const lines = [...BASE.filter((b) => b.id !== r.line).map((b) => ({ ...b, dim: true })), ...(gone ? [] : [me])];
  return (
    <Layout hand={<><Side right={right} setRight={setRight} /><Hand right={right} lines={lines} label="The line on a palm" /><p className="text-sm"><b>Where to look:</b> {r.where}</p></>}>
      {r.questions.map((q, i) => <Options key={q.id} q={q} icon={["eye", "activity", "target"][i]} value={ans[q.id]} onChange={(v) => setAns((a) => ({ ...a, [q.id]: v }))} />)}
      <Answers items={pickText(r.questions, ans)} onReset={() => setAns({})} />
      <Note />
    </Layout>
  );
}
export function RareLines() {
  const [k, setK] = useState(RARE[0].id), [right, setRight] = useState(false), r = RARE.find((x) => x.id === k);
  return (
    <Layout hand={<><Side right={right} setRight={setRight} /><Hand right={right} lines={[...BASE.filter((b) => !r.hide?.includes(b.id)).map((b) => ({ ...b, dim: true })), { id: r.id, d: r.d, color: LINE_COLOR.rare, w: 5.4, focus: true }]} label={`${r.name} on a palm`} /></>}>
      <Options q={{ title: "Which one are you looking for?", hint: "Most hands have none or one of these.", options: RARE.map((x) => ({ id: x.id, label: x.name })) }} icon="search" value={k} onChange={(v) => v && setK(v)} />
      <Answers items={[["Where it is", r.where], ["Traditionally about", r.means], ...(r.note ? [["Good to know", r.note]] : [])]} />
      <Note />
    </Layout>
  );
}

// ─── Shape, fingers, thumb, mounts, marks and prints ──────────────────────────
export function HandShape() {
  const [v, setV] = useState({ l: "10", w: "8.5", f: "8" }), r = handShape(Number(v.l), Number(v.w), Number(v.f)), el = r?.name.split(" ")[0];
  return (
    <Layout hand={<Hand lines={BASE.map((b) => ({ ...b, dim: true }))} long={r ? r.long : true} short={r ? !r.longer : false} label={r ? r.name : "A palm"} />}>
      <Panel title={<Head icon="ruler">Measure your hand</Head>}><div className="grid gap-4 sm:grid-cols-3">{[["l", "Palm length", "Wrist crease to the base of the middle finger"], ["w", "Palm width", "Straight across, below the fingers"], ["f", "Middle finger", "Base crease to the tip"]].map(([k, l, h]) => <Field key={k} label={l} hint={h}><input className="input w-full" inputMode="decimal" value={v[k]} onChange={(e) => setV((o) => ({ ...o, [k]: e.target.value }))} /></Field>)}</div><p className="text-muted mt-3 text-xs">Use centimetres or inches, the same for all three.</p></Panel>
      {r ? <Panel title={<Head icon={ELEMENT_ICON[el]}>Your hand type</Head>}><div key={r.name} className="ph-say" aria-live="polite"><p className="text-3xl font-extrabold" style={{ color: "var(--tool)" }}>{r.name}</p><p className="mt-2 text-sm">{r.text}</p><p className="text-muted mt-3 text-sm">{r.long ? "Rectangular" : "Square"} palm ({r.palm.toFixed(2)} times as long as wide) with {r.longer ? "long" : "short"} fingers ({Math.round(r.fingers * 100)}% of the palm).{r.close ? " You are close to the edge between two types, so read both." : ""}</p></div></Panel> : <p className="text-muted card p-5 text-sm">Enter three numbers above zero.</p>}
      <Note>A palm counts as rectangular from 1.1 times as long as it is wide, and fingers as long from 85% of the palm. Readers use slightly different limits. {FUN}</Note>
    </Layout>
  );
}
function Quizlike({ qs, icon, hand }) {
  const [ans, setAns] = useState({}), [right, setRight] = useState(false);
  return <Layout hand={<><Side right={right} setRight={setRight} />{hand(ans, right)}</>}>{qs.map((q, i) => <Options key={q.id} q={q} icon={icon[i]} value={ans[q.id]} onChange={(v) => setAns((a) => ({ ...a, [q.id]: v }))} />)}<Answers items={pickText(qs, ans)} onReset={() => setAns({})} /><Note /></Layout>;
}
export const FingerReading = () => <Quizlike qs={FINGER_Q} icon={["barChart", "message", "layers", "feather"]} hand={(a, right) => <Hand right={right} lines={BASE.map((b) => ({ ...b, dim: true }))} tops={{ ...({ ring: { ring: 56, index: 80 }, index: { ring: 80, index: 56 }, same: { ring: 66, index: 66 } }[a.ratio] || {}), ...({ past: { little: 92 }, to: { little: 108 }, below: { little: 126 } }[a.little] || {}) }} label="Finger lengths as you described them" />} />;
const THUMB_TO = { narrow: [[74, 292], [56, 204]], mid: [[72, 300], [46, 232]], wide: [[78, 320], [32, 288]] };
export const ThumbReading = () => <Quizlike qs={THUMB_Q} icon={["compass", "refresh", "ruler", "thumbsUp"]} hand={(a, right) => {
  const [c, to] = THUMB_TO[a.angle || "mid"], bend = a.flex === "flex" ? 16 : 0, k = a.length === "short" ? 0.14 : 0;
  return <Hand right={right} lines={BASE.map((b) => ({ ...b, dim: true }))} thumb={{ c: [c[0] + bend, c[1] + bend], to: [to[0] - bend / 2 + (c[0] - to[0]) * k, to[1] + bend / 2 + (c[1] - to[1]) * k], joint: { top: 0.52, low: 0.74 }[a.part] || 0.64 }} label="The thumb as you described it" />;
}} />;
export function MountReading() {
  const [v, setV] = useState({}), [right, setRight] = useState(false), up = ALL_MOUNTS.filter((m) => v[m] === "high"), low = ALL_MOUNTS.filter((m) => v[m] === "flat"), of = (id) => MOUNTS.find((m) => m.id === id);
  const items = [...up.map((m) => [`${of(m).name} is full`, `It stands out in you: ${of(m).means.toLowerCase()}.`]), ...low.map((m) => [`${of(m).name} is flat`, `A quieter side of you: ${of(m).means.toLowerCase()}. You can still build it.`])];
  if (up.length > 1) items.unshift(["Your strongest pair", `${up.slice(0, 2).map((m) => PLACES[m][1]).join(", together with ")}.`]);
  return (
    <Layout hand={<><Side right={right} setRight={setRight} /><Hand right={right} lines={BASE.map((b) => ({ ...b, dim: true }))} mounts={ALL_MOUNTS} on={up} label="The mounts of the palm" /><p className="text-muted text-xs">Cup your hand slightly and look from the side. Press each pad with a finger.</p></>}>
      <Panel title={<Head icon="target">How full is each pad?</Head>}><ul className="grid gap-4">{MOUNTS.map((m) => <li key={m.id} className="grid gap-2 border-b border-[var(--line)] pb-4 last:border-0 last:pb-0 sm:grid-cols-[1fr_auto] sm:items-center"><span className="text-sm"><b>{m.name}</b><br /><span className="text-muted">{m.where}</span></span><Segmented value={v[m.id] || "mid"} onChange={(x) => setV((o) => ({ ...o, [m.id]: x }))} label={m.name} options={[{ value: "flat", label: "Flat" }, { value: "mid", label: "Normal" }, { value: "high", label: "Full" }]} /></li>)}</ul></Panel>
      <Answers items={items} onReset={() => setV({})} empty="Mark the pads that look full or flat. If all are normal, that is read as an even temper." />
      <Note />
    </Layout>
  );
}
export function PalmMarks() {
  const [m, setM] = useState("star"), [p, setP] = useState("apollo"), [right, setRight] = useState(false), mk = MARKS.find((x) => x.id === m);
  return (
    <Layout hand={<><Side right={right} setRight={setRight} /><Hand right={right} lines={BASE.map((b) => ({ ...b, dim: true }))} mark={{ d: mk.d, at: MOUNT_AT[p] }} label={`${mk.name} on ${PLACES[p][0]}`} /></>}>
      <Panel title={<Head icon="sparkles">Which mark?</Head>}><div className="grid grid-cols-4 gap-2">{MARKS.map((x) => <button key={x.id} type="button" className="ph-opt justify-items-center !grid !px-1 text-center" role="radio" aria-checked={x.id === m} onClick={() => setM(x.id)}><svg viewBox="-13 -13 26 26" className="mx-auto h-9 w-9" aria-hidden="true"><path d={x.d} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg><span className="text-xs">{x.name}</span></button>)}</div></Panel>
      <Options q={{ title: "Where is it?", hint: "Pick the closest pad.", options: Object.entries(PLACES).map(([id, [l]]) => ({ id, label: l.replace(/^the m/, "M") })) }} icon="target" value={p} onChange={(v) => v && setP(v)} />
      <Answers items={[[`${mk.name} on ${PLACES[p][0]}`, `By tradition: ${mk.means}, in matters of ${PLACES[p][1]}.`], [mk.tone === "good" ? "A welcome mark" : "A mark to learn from", mk.tone === "good" ? "Enjoy it as encouragement and not as a promise." : "Read it as something to notice. It is never a sign of illness or bad luck to come."]]} />
      <Note>Lines cross all the time, so most small marks are just skin. {FUN}</Note>
    </Layout>
  );
}
const PRINTS = { loop: ["M20 88C22 40 40 18 60 20S88 44 74 92", "M32 92C32 52 44 32 58 33S76 52 62 94", "M43 94C43 62 50 46 58 47S66 60 52 94"], whorl: ["M50 54a4 4 0 1 1 .1 0", "M50 66a15 15 0 1 1 .1 0", "M50 77a26 26 0 1 1 .1 0", "M50 89a38 38 0 1 1 .1 0"], arch: ["M12 88C34 84 38 58 50 58S66 84 88 88", "M12 72C34 68 38 40 50 40S66 68 88 72", "M14 55C34 50 38 22 50 22S66 50 86 55"] };
export function Fingerprints() {
  const [w, setW] = useState("3"), [a, setA] = useState("0"), r = fingerprints(Number(w), Number(a)), nums = Array.from({ length: 11 }, (_, i) => String(i));
  return (
    <div className="grid gap-5">
      <Panel title={<Head icon="search">Count your patterns</Head>}>
        <p className="mb-4 text-sm">Look at all ten fingertips in good light, or press them on a pencil smudge and then on clear tape.</p>
        <ul className="grid grid-cols-3 gap-3 text-center">{[["loop", "Loop", "Goes in and comes back out"], ["whorl", "Whorl", "Circles or a spiral"], ["arch", "Arch", "A hill from side to side"]].map(([k, l, h]) => <li key={k} className="rounded-2xl border border-[var(--line)] p-3" style={{ color: r?.lead.includes(k) ? "var(--tool)" : undefined }}><svg viewBox="0 0 100 100" className="ph-print mx-auto h-20 w-20" aria-hidden="true">{PRINTS[k].map((d, i) => <path key={d} d={d} pathLength="1" style={{ "--i": i }} />)}</svg><b className="text-sm">{l}{r ? `: ${r.counts[k]}` : ""}</b><p className="text-muted text-xs">{h}</p></li>)}</ul>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">{[["Fingers with a whorl", w, setW], ["Fingers with an arch", a, setA]].map(([l, x, set]) => <Field key={l} label={l}><select className="input w-full" value={x} onChange={(e) => set(e.target.value)}>{nums.map((n) => <option key={n}>{n}</option>)}</select></Field>)}</div>
      </Panel>
      {r ? <Answers items={[[r.lead.length > 1 ? "A mix of patterns" : `Mostly ${r.lead[0] === "arch" ? "arches" : `${r.lead[0]}s`}`, `Loops ${r.counts.loop}, whorls ${r.counts.whorl}, arches ${r.counts.arch}.`], ...r.texts.map((t) => [t.split(" ")[0], t])]} /> : <p className="text-muted card p-5 text-sm">That is more than ten fingers. Lower one of the numbers.</p>}
      <Note>Your prints form before birth and stay the same for life. Nothing about character has been proven from them. {FUN}</Note>
    </div>
  );
}

// ─── Two hands ────────────────────────────────────────────────────────────────
export function TwoHands() {
  const qs = QUESTIONS.filter((q) => ["heart", "head", "life", "fate"].includes(q.id)), [l, setL] = useState({}), [r, setR] = useState({}), [lefty, setLefty] = useState(false);
  const show = (a, right) => <Hand right={right} lines={qs.map((q) => (a[q.id] ? drawn(q.id, a[q.id]) : { ...BASE.find((b) => b.id === q.id), dim: true })).filter(Boolean)} label={right ? "Right hand" : "Left hand"} />;
  const items = qs.filter((q) => l[q.id] && r[q.id]).map((q) => { const born = lefty ? r : l, now = lefty ? l : r, t = (x) => readPalm({ [q.id]: x[q.id] }).sections[0].text; return [q.group, l[q.id] === r[q.id] ? `The same on both hands, so this side of you has stayed steady. ${t(now)}` : `Born with: ${t(born)} Grown into: ${t(now)}`]; });
  return (
    <div className="grid gap-5">
      <section className="card grid gap-4 p-5"><div className="mx-auto grid w-full max-w-xl grid-cols-2 gap-4 text-center text-sm font-bold"><div>{show(l, false)}Left: {lefty ? "grown into" : "born with"}</div><div>{show(r, true)}Right: {lefty ? "born with" : "grown into"}</div></div><Toggle checked={lefty} onChange={setLefty}>I write with my left hand</Toggle></section>
      {qs.map((q) => <fieldset key={q.id} className="card min-w-0 p-5"><legend className="sr-only">{q.group}</legend><p className="flex items-center gap-2 font-bold"><span style={{ color: LINE_COLOR[q.id] }}><Icon name={ICON[q.id]} size={18} aria-hidden /></span>{q.title}</p><div className="mt-3 grid gap-4 sm:grid-cols-2">{[["Left hand", l, setL], ["Right hand", r, setR]].map(([n, a, set]) => <Field key={n} label={n}><select className="input w-full" value={a[q.id] || ""} onChange={(e) => set((o) => ({ ...o, [q.id]: e.target.value || undefined }))}><option value="">Choose</option>{q.options.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}</select></Field>)}</div></fieldset>)}
      <Answers items={items} empty="Fill in a line for both hands to compare them." onReset={() => { setL({}); setR({}); }} />
      <Note>The hand you write with is read as what you have made of your life, and the other as what you started with. {FUN}</Note>
    </div>
  );
}
export function HandMatch() {
  const names = Object.keys(HANDS), [a, setA] = useState("Earth"), [b, setB] = useState("Water"), m = handMatch(a, b);
  return (
    <div className="grid gap-5">
      <section className="card grid gap-5 p-5"><div className="mx-auto grid w-full max-w-xl grid-cols-2 gap-4">{[[a, setA, "Your hand", false], [b, setB, "Their hand", true]].map(([v, set, l, right]) => <div key={l} className="grid content-between gap-3"><Hand right={right} lines={BASE} long={HANDS[v].long} short={HANDS[v].short} label={`${l}: ${v}`} /><Field label={l}><select className="input w-full" value={v} onChange={(e) => set(e.target.value)}>{names.map((n) => <option key={n}>{n}</option>)}</select></Field></div>)}</div></section>
      <Panel title={<Head icon="heart">Together</Head>}><div key={a + b} className="ph-say" aria-live="polite"><p className="text-4xl font-extrabold tabular-nums" style={{ color: "var(--tool)" }}>{m.score} / 100</p><p className="mt-2 text-sm">{m.text}</p><ul className="mt-4 grid gap-2 text-sm">{[...new Set([a, b])].map((n) => <li key={n} className="flex gap-2"><span style={{ color: "var(--tool)" }}><Icon name={ELEMENT_ICON[n]} size={18} aria-hidden /></span><span><b>{n} hand:</b> {HANDS[n].text}</span></li>)}</ul></div></Panel>
      <Note>Not sure of the type? Square palm and short fingers is Earth, square and long is Air, long palm and short fingers is Fire, long and long is Water. The score is our own and just for fun. {FUN}</Note>
    </div>
  );
}

// ─── Trace the lines on a photo ───────────────────────────────────────────────
export function PalmTracer() {
  const [img, setImg] = useState(null), [tool, setTool] = useState("heart"), [strokes, setStrokes] = useState([]), [err, setErr] = useState(""), cv = useRef(null), now = useRef(null);
  const paint = () => {
    const c = cv.current; if (!c || !img) return;
    const g = c.getContext("2d"); g.drawImage(img, 0, 0, c.width, c.height); g.lineCap = g.lineJoin = "round";
    for (const s of [...strokes, now.current].filter(Boolean)) for (const [w, col] of [[c.width / 75, "#ffffffb0"], [c.width / 120, LINE_COLOR[s.id]]]) { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); s.p.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](x * c.width, y * c.height)); g.stroke(); }
  };
  useEffect(paint); // the picture is redrawn after every change
  const open = (file) => { if (!file) return; const u = URL.createObjectURL(file), i = new Image(); i.onload = () => { URL.revokeObjectURL(u); setErr(""); setStrokes([]); setImg(i); }; i.onerror = () => { URL.revokeObjectURL(u); setErr("This picture could not be opened. Try a JPG or PNG."); }; i.src = u; };
  const at = (e) => { const b = cv.current.getBoundingClientRect(); return [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height]; };
  const end = () => { const s = now.current; now.current = null; if (s?.p.length > 1) setStrokes((l) => [...l, s]); };
  const size = img ? Math.min(1, 1400 / Math.max(img.width, img.height)) : 1, used = LINES.filter((l) => strokes.some((s) => s.id === l.id));
  return (
    <div className="grid gap-5">
      <Panel title={<Head icon="image">Your palm photo</Head>}><label className="btn btn-primary cursor-pointer"><Icon name="image" size={18} aria-hidden /> {img ? "Choose another photo" : "Choose or take a photo"}<input type="file" accept="image/*" className="sr-only" onChange={(e) => { open(e.target.files?.[0]); e.target.value = ""; }} /></label><p className="text-muted mt-3 text-xs">Light from the side makes the lines easier to see. The photo stays on this device. You draw the lines yourself: nothing is detected for you.</p>{err && <p role="alert" className="mt-2 text-sm font-semibold text-red-600">{err}</p>}</Panel>
      {img ? <Panel title={<Head icon="feather">Draw over each line</Head>}>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Line to draw">{LINES.map((l) => <button key={l.id} type="button" role="radio" aria-checked={tool === l.id} data-active={tool === l.id} className="pill" onClick={() => setTool(l.id)}><span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ background: LINE_COLOR[l.id] }} />{l.name}</button>)}</div>
        <canvas ref={cv} width={Math.round(img.width * size)} height={Math.round(img.height * size)} className="mx-auto mt-4 block h-auto max-h-[75vh] max-w-full rounded-xl" style={{ touchAction: "none", cursor: "crosshair" }} aria-label="Your photo. Drag to draw a line." onPointerDown={(e) => { e.currentTarget.setPointerCapture?.(e.pointerId); now.current = { id: tool, p: [at(e)] }; }} onPointerMove={(e) => { if (now.current) { now.current.p.push(at(e)); paint(); } }} onPointerUp={end} onPointerCancel={end} />
        <div className="mt-4 flex flex-wrap gap-2"><button type="button" className="btn btn-soft btn-sm" disabled={!strokes.length} onClick={() => setStrokes((l) => l.slice(0, -1))}>Undo</button><button type="button" className="btn btn-soft btn-sm" disabled={!strokes.length} onClick={() => setStrokes([])}>Clear</button><button type="button" className="btn btn-primary btn-sm" onClick={() => cv.current.toBlob((b) => b && saveBlob(b, "my-palm.png"), "image/png")}><Icon name="download" size={16} aria-hidden /> Save picture</button></div>
      </Panel> : <section className="card p-5"><Hand lines={BASE} label="An example palm with its main lines" /><p className="text-muted mt-2 text-center text-sm">Your photo will show here. This is where the main lines usually are.</p></section>}
      {used.length > 0 && <Answers items={used.map((l) => [l.name, l.means])} />}
      <Note />
    </div>
  );
}

// ─── Learn ────────────────────────────────────────────────────────────────────
export function PalmistryGuide() {
  const [sel, setSel] = useState("heart"), [right, setRight] = useState(false), isLine = LINES.some((l) => l.id === sel), x = isLine ? LINES.find((l) => l.id === sel) : MOUNTS.find((m) => m.id === sel);
  const Btn = ({ i, c }) => <button type="button" className="ph-opt" role="radio" aria-checked={sel === i.id} onClick={() => setSel(i.id)}><span aria-hidden className="h-2 w-6 shrink-0 rounded-full" style={{ background: c }} />{i.name}</button>;
  return (
    <Layout hand={<><Side right={right} setRight={setRight} /><Hand right={right} lines={BASE.map((b) => ({ ...b, dim: b.id !== sel, focus: b.id === sel, w: b.id === sel ? 6.5 : 4.6 }))} mounts={ALL_MOUNTS} on={isLine ? [] : [sel]} label={`A palm with the ${x.name} marked`} /><p className="text-muted text-center text-xs">J Jupiter, S Saturn, A Apollo, M Mercury, V Venus, Mo Moon</p></>}>
      <section className="card p-5" aria-live="polite"><div key={sel} className="ph-say"><p className="text-2xl font-extrabold" style={{ color: "var(--tool)" }}>{x.name}</p><p className="mt-2 text-sm"><b>Where:</b> {x.where}</p><p className="mt-1 text-sm"><b>Traditionally about:</b> {x.means}</p></div></section>
      <Panel title={<Head icon="activity">The main lines</Head>}><div role="radiogroup" aria-label="Lines" className="grid gap-2 sm:grid-cols-2">{LINES.map((l) => <Btn key={l.id} i={l} c={LINE_COLOR[l.id]} />)}</div></Panel>
      <Panel title={<Head icon="target">The mounts</Head>}><div role="radiogroup" aria-label="Mounts" className="grid gap-2 sm:grid-cols-2">{MOUNTS.map((m) => <Btn key={m.id} i={m} c="#be185d" />)}</div></Panel>
      <Panel title={<Head icon="grid">Hand types</Head>}><ul className="grid gap-3 text-sm sm:grid-cols-2">{Object.values(ELEMENTS).map((e) => <li key={e.name} className="flex gap-2"><span style={{ color: "var(--tool)" }}><Icon name={ELEMENT_ICON[e.name.split(" ")[0]]} size={18} aria-hidden /></span><span><b>{e.name}.</b> {e.text}</span></li>)}</ul></Panel>
      <Note>{FUN} A short life line does not mean a short life, and no line shows illness.</Note>
    </Layout>
  );
}
export function PalmQuiz() {
  const [q, setQ] = useState(() => palmQuestion()), [pick, setPick] = useState(null), [score, setScore] = useState([0, 0]), s = q.item.show, key = q.kind;
  return (
    <Layout hand={<Hand key={score[1] + q.item.name} lines={[...BASE.map((b) => ({ ...b, dim: true })).filter((b) => !s.lines?.some((l) => l.id === b.id)), ...(s.lines || []).map((l) => ({ ...l, focus: true, w: 6.5 }))]} mounts={s.mounts || []} on={s.mounts || []} label="A palm with one part marked" />}>
      <Panel title={<Head icon="graduation">Score: {score[0]} of {score[1]}</Head>}>
        <h2 className="font-bold">{key === "name" ? "What is the marked part called?" : "What does the marked part stand for?"}</h2>
        <div className="mt-3 grid gap-2">{q.options.map((o) => { const right = o === q.item, col = pick && (right ? "#16a34a" : o === pick ? "#dc2626" : null); return <button key={o.name} type="button" className="ph-opt" disabled={!!pick} style={col ? { borderColor: col, color: col } : undefined} onClick={() => { setPick(o); setScore(([a, b]) => [a + (right ? 1 : 0), b + 1]); }}>{col && <Icon name={right ? "check" : "x"} size={16} aria-hidden />}{key === "name" ? o.name : o.means[0].toUpperCase() + o.means.slice(1)}</button>; })}</div>
        <div className="mt-4 min-h-10" aria-live="polite">{pick && <div className="ph-say flex flex-wrap items-center gap-3 text-sm"><span><b>{pick === q.item ? "Right!" : "Not quite."}</b> {q.item.name}: {q.item.means}.</span><button type="button" className="btn btn-primary btn-sm" onClick={() => { setQ(palmQuestion(Math.random, q.item.name)); setPick(null); }}>Next</button></div>}</div>
      </Panel>
    </Layout>
  );
}
