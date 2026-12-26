"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Icon from "@/components/Icon";
import { CopyButton, Field, Panel, Segmented, Toggle } from "../../kit.jsx";
import { DECK, SPREADS, SUITS, meaningOf, readSpread, shuffled } from "@/lib/qubit/tarot.js";
import { READINGS, combine, drawFor, lensOf, memoryDeck, quizQuestion, yesNo, zodiacCards } from "@/lib/qubit/tarot-more.js";
import { sunLongitude } from "@/lib/qubit/astro.js";
import { AstroPage } from "../astrology_tools/astro-pages.jsx";
import TarotCard, { TarotFan } from "./TarotCard.jsx";

// The tarot tools with moving cards: readings for a subject, pick a card, a quiz, a memory game and the card pages.
// Cards are shuffled in this browser and nothing you type is sent or saved.

const FUN = "Tarot is a tradition for reflection and fun. It cannot predict the future and is no substitute for medical, legal or financial advice.";
const Note = ({ children = FUN }) => <p className="text-muted text-xs">{children}</p>;
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const SUIT_ICON = { wands: "flame", cups: "heart", swords: "zap", pentacles: "star" };
const Head = ({ icon, children }) => <span className="inline-flex items-center gap-2"><Icon name={icon} size={16} aria-hidden />{children}</span>;

export function Pile({ mix }) { return <div className="tc-pile tc-spin" data-mix={mix} aria-hidden="true">{Array.from({ length: 7 }, (_, i) => <TarotCard key={i} up={false} size="fill" style={{ "--i": i, width: "8.2rem" }} />)}</div>; }

/** Draw cards for named positions, turn them over one by one and read them. Give it a `key` so new positions start afresh. */
export function Reading({ positions, lens, answer, label = "Shuffle and draw" }) {
  const [reversals, setReversals] = useState(true), [drawn, setDrawn] = useState(null), [up, setUp] = useState([]), [mix, setMix] = useState(false);
  const timer = useRef(0);
  const draw = () => { setDrawn(null); setUp([]); setMix(true); clearTimeout(timer.current); timer.current = setTimeout(() => { setMix(false); setDrawn(drawFor(positions, { reversals })); }, 1000); };
  const all = drawn && up.length === drawn.length, reading = all && readSpread(drawn), big = positions.length === 1, yes = answer && all ? yesNo(drawn[0].card, drawn[0].reversed) : null;
  return (
    <div className="grid gap-5">
      <Panel title={<Head icon="layers">The cards</Head>}>
        <div className="flex flex-wrap items-center gap-4">
          <button type="button" className="btn btn-primary" onClick={draw} disabled={mix}><Icon name={drawn ? "refresh" : "sparkles"} size={18} aria-hidden /> {mix ? "Shuffling..." : drawn ? "Shuffle and draw again" : label}</button>
          <Toggle checked={reversals} onChange={setReversals}>Allow reversed cards</Toggle>
          {drawn && !all && <button type="button" className="btn btn-soft btn-sm" onClick={() => setUp(drawn.map((_, i) => i))}><Icon name="eye" size={16} aria-hidden /> Turn all</button>}
        </div>
        <div className="mt-6 min-h-56" aria-busy={mix}>
          {!drawn ? <Pile mix={mix} /> : (
            <ul className="flex flex-wrap justify-center gap-x-4 gap-y-6">
              {drawn.map((d, i) => { const open = up.includes(i); return (
                <li key={i} className="tc-deal grid w-min justify-items-center gap-2 text-center" style={{ "--i": i }}>
                  <span className="text-muted grid min-h-8 place-items-end text-xs font-bold leading-tight">{d.position}</span>
                  <button type="button" className="tc-btn" disabled={open} onClick={() => setUp((u) => [...u, i])} aria-label={open ? `${d.position}: ${d.card.name}${d.reversed ? ", reversed" : ""}` : `Turn over the card for ${d.position}`}><TarotCard card={d.card} reversed={d.reversed} up={open} size={big ? "lg" : "md"} /></button>
                </li>); })}
            </ul>
          )}
          {drawn && !up.length && <p className="text-muted mt-4 text-center text-sm">Tap a card to turn it over.</p>}
        </div>
      </Panel>
      {up.length > 0 && drawn && (
        <Panel title={<Head icon="message">What they say</Head>}>
          <div aria-live="polite">
            {yes && <p className="tc-done mb-3 text-4xl font-extrabold" style={{ color: { Yes: "#16a34a", No: "#dc2626", Maybe: "#d97706" }[yes] }}>{yes}</p>}
            <ul className="grid gap-3">
              {drawn.map((d, i) => up.includes(i) && <li key={i} className="border-b border-[var(--line)] pb-3 text-sm last:border-0"><p className="font-bold">{d.position}: <span style={{ color: "var(--tool)" }}>{d.card.name}{d.reversed ? " (reversed)" : ""}</span></p><p className="text-muted mt-0.5">{cap(meaningOf(d))}. {lensOf(lens, d.card)}</p></li>)}
            </ul>
            {reading?.summary && <p className="mt-3 text-sm font-semibold">{reading.summary}</p>}
            {all && <div className="mt-3"><CopyButton text={[yes, ...reading.lines, reading.summary].filter(Boolean).join("\n")} label="Copy reading" /></div>}
          </div>
        </Panel>
      )}
    </div>
  );
}

const nextDays = () => { const t = new Date(); return Array.from({ length: 7 }, (_, i) => new Date(t.getFullYear(), t.getMonth(), t.getDate() + i).toLocaleDateString("en-US", { weekday: "long", day: "numeric", month: "short" })); };
const nextMonths = () => { const t = new Date(); return Array.from({ length: 12 }, (_, i) => new Date(t.getFullYear(), t.getMonth() + i, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" })); };
export function SubjectReading({ id }) {
  const r = READINGS[id], [kind, setKind] = useState(r.kinds?.[0][0]), [q, setQ] = useState(""), [names, setNames] = useState(["", ""]), [list, setList] = useState((r.positions || []).join("\n"));
  const positions = useMemo(() => {
    if (r.days === 7) return nextDays();
    if (r.days === 12) return nextMonths();
    if (r.kinds) return r.kinds.find((k) => k[0] === kind)[2];
    if (r.custom) return list.split("\n").map((x) => x.trim().slice(0, 60)).filter(Boolean).slice(0, 12);
    if (r.choices) return r.positions.map((p) => p.replace("Choice A", names[0].trim() || "Choice A").replace("Choice B", names[1].trim() || "Choice B"));
    return r.positions;
  }, [r, kind, list, names]);
  return (
    <div className="grid gap-5">
      <Panel title={<Head icon="feather">{r.custom ? "Your spread" : "Before you draw"}</Head>}>
        <div className="grid gap-4">
          {r.kinds && <Segmented value={kind} onChange={setKind} label="Kind of reading" options={r.kinds.map(([value, label]) => ({ value, label }))} />}
          {r.custom ? <Field label="Positions, one on each line (up to 12)"><textarea className="input min-h-32 w-full" value={list} onChange={(e) => setList(e.target.value)} /></Field> : !r.days && <Field label="Your question (optional)" hint="Just for you, to hold in mind. It is not sent anywhere."><input className="input w-full" value={q} maxLength={160} placeholder={r.ask || "What do I need to see?"} onChange={(e) => setQ(e.target.value)} /></Field>}
          {r.choices && <div className="grid gap-4 sm:grid-cols-2">{["Choice A", "Choice B"].map((l, i) => <Field key={l} label={l}><input className="input w-full" value={names[i]} maxLength={30} placeholder={["Take the job", "Stay"][i]} onChange={(e) => setNames((n) => n.map((x, j) => (j === i ? e.target.value : x)))} /></Field>)}</div>}
          {r.days && <p className="text-sm">{r.days === 7 ? "One card for each of the next seven days, starting today." : "One card for each of the next twelve months, starting with this one."}</p>}
          {r.gentle && <p className="text-sm">Go slowly and stop if it feels like too much. If something heavy comes up, talk to someone you trust or a counsellor.</p>}
        </div>
      </Panel>
      {positions.length ? <Reading key={positions.join("|")} positions={positions} lens={r.lens} answer={id === "yes-or-no-tarot"} /> : <p className="text-muted card p-5 text-sm">Write at least one position.</p>}
      <Note />
    </div>
  );
}

export function PickACard() {
  const [n, setN] = useState("3"), [major, setMajor] = useState("major"), [deck, setDeck] = useState(null), [picked, setPicked] = useState([]);
  const mix = () => { const s = shuffled(); setDeck((major === "major" ? s.filter((c) => c.arcana === "major") : s).map((card) => ({ card, reversed: Math.random() < 1 / 3 }))); setPicked([]); };
  useEffect(mix, [major]); // eslint-disable-line react-hooks/exhaustive-deps
  const need = Number(n), done = picked.length >= need, pos = need === 3 ? ["Past", "Present", "Future"] : need === 1 ? ["Your card"] : ["You", "The situation", "The challenge", "Advice", "Outcome"];
  const drawn = deck ? picked.map((k, i) => ({ position: pos[i], ...deck[k] })) : [];
  return (
    <div className="grid gap-5">
      <Panel title={<Head icon="settings">Set up</Head>}><div className="flex flex-wrap items-end gap-x-8 gap-y-4">
        <Field label="Cards to pick"><Segmented value={n} onChange={(v) => { setN(v); setPicked([]); }} label="Cards to pick" options={["1", "3", "5"].map((v) => ({ value: v, label: v }))} /></Field>
        <Field label="Deck"><Segmented value={major} onChange={setMajor} label="Deck" options={[{ value: "major", label: "22 major arcana" }, { value: "all", label: "All 78" }]} /></Field>
        <button type="button" className="btn btn-soft" onClick={mix}><Icon name="refresh" size={16} aria-hidden /> Shuffle</button>
      </div></Panel>
      <Panel title={<Head icon="layers">{done ? "Your cards" : `Pick ${need - picked.length} more`}</Head>}>
        {drawn.length > 0 && <ul className="mb-6 flex flex-wrap justify-center gap-4">{drawn.map((d) => <li key={d.card.id} className="tc-deal grid justify-items-center gap-2 text-center"><span className="text-muted text-xs font-bold">{d.position}</span><TarotCard card={d.card} reversed={d.reversed} size={need > 3 ? "sm" : "md"} /></li>)}</ul>}
        {!done && deck && <ul className="tc-spread" aria-label="Face-down cards">{deck.map((d, k) => <li key={d.card.id} className="relative"><button type="button" className="tc-btn" aria-pressed={picked.includes(k)} disabled={picked.includes(k)} aria-label={`Face-down card ${k + 1}`} onClick={() => setPicked((p) => [...p, k])}><TarotCard up={false} size="xs" /></button></li>)}</ul>}
        {done && <div aria-live="polite"><ul className="grid gap-2 text-sm">{drawn.map((d) => <li key={d.position}><b>{d.position}: {d.card.name}{d.reversed ? " (reversed)" : ""}.</b> {cap(meaningOf(d))}.</li>)}</ul><div className="mt-4 flex flex-wrap gap-2"><button type="button" className="btn btn-primary" onClick={mix}>Start again</button><CopyButton text={readSpread(drawn).lines.join("\n")} label="Copy reading" /></div></div>}
      </Panel>
      <Note />
    </div>
  );
}

const Pick = ({ label, value, onChange, rev, setRev }) => <div className="grid content-start gap-3"><Field label={label}><select className="input w-full" value={value} onChange={(e) => onChange(e.target.value)}>{DECK.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field><Toggle checked={rev} onChange={setRev}>Reversed</Toggle></div>;
export function Combinations() {
  const [a, setA] = useState("major-6"), [b, setB] = useState("cups-2"), [ra, setRa] = useState(false), [rb, setRb] = useState(false);
  const x = DECK.find((c) => c.id === a), y = DECK.find((c) => c.id === b), r = combine(x, y, ra, rb);
  return (
    <div className="grid gap-5">
      <Panel title={<Head icon="gitCompare">Two cards</Head>}><div className="grid gap-5 sm:grid-cols-2"><Pick label="First card" value={a} onChange={setA} rev={ra} setRev={setRa} /><Pick label="Second card" value={b} onChange={setB} rev={rb} setRev={setRb} /></div>
        <div className="mt-6 flex justify-center gap-4"><TarotCard key={`a${a}`} card={x} reversed={ra} className="tc-deal" /><TarotCard key={`b${b}`} card={y} reversed={rb} className="tc-deal" style={{ "--i": 1 }} /></div></Panel>
      <Panel title={<Head icon="message">Read together</Head>} out>{a === b ? <p className="text-sm">A deck has only one of each card. Choose two different ones.</p> : <div className="grid gap-2 text-sm" aria-live="polite"><p><b>{x.name}:</b> {r.first}.</p><p><b>{y.name}:</b> {r.second}.</p>{r.notes.map((n) => <p key={n}>{n}</p>)}</div>}</Panel>
      <Note />
    </div>
  );
}

export function ZodiacCards() {
  const [v, setV] = useState("1990-03-14"), [y, m, d] = v.split("-").map(Number), ok = y > 0 && m > 0 && d > 0, date = new Date(Date.UTC(2000, m - 1, d, 12));
  if (ok) date.setUTCFullYear(y);
  const s = ok ? sunLongitude(date) : 0, z = ok ? zodiacCards(Math.floor(s / 30) % 12, Math.floor((s % 30) / 10)) : null;
  return (
    <div className="grid gap-5">
      <Panel title={<Head icon="calendar">Your birthday</Head>}><Field label="Date of birth"><input type="date" className="input w-full sm:max-w-xs" value={v} onChange={(e) => setV(e.target.value)} /></Field></Panel>
      {!z ? <p className="text-muted card p-5 text-sm">Enter a full date.</p> : <Panel title={<Head icon="star">{z.name}</Head>} out>
        <ul className="grid gap-6 sm:grid-cols-3" aria-live="polite">{[[`${z.name} card`, z.sign], [`Your ten days of ${z.name}`, z.part], [`Ruling planet: ${z.planet}`, z.ruler]].map(([l, c], i) => <li key={l + c.id} className="tc-deal grid justify-items-center gap-2 text-center text-sm" style={{ "--i": i }}><span className="text-muted text-xs font-bold">{l}</span><TarotCard card={c} /><b>{c.name}</b><span>{cap(c.upright)}.</span></li>)}</ul>
      </Panel>}
      <Note>The pairs follow the Golden Dawn system used by most modern readers. If you were born on the day a sign changes, the hour decides, and this uses noon. {FUN}</Note>
    </div>
  );
}

export function TarotQuiz() {
  const [pool, setPool] = useState("major"), cards = pool === "major" ? DECK.slice(0, 22) : DECK, [q, setQ] = useState(() => quizQuestion(undefined, DECK.slice(0, 22))), [pick, setPick] = useState(null), [score, setScore] = useState([0, 0]);
  const next = (p = cards) => { setQ(quizQuestion(undefined, p)); setPick(null); };
  const choose = (c) => { setPick(c.id); setScore(([a, b]) => [a + (c.id === q.card.id ? 1 : 0), b + 1]); };
  return (
    <div className="grid gap-5">
      <Panel title={<Head icon="graduation">Score: {score[0]} of {score[1]}</Head>}><Segmented value={pool} onChange={(v) => { setPool(v); setScore([0, 0]); next(v === "major" ? DECK.slice(0, 22) : DECK); }} label="Cards to learn" options={[{ value: "major", label: "Major arcana" }, { value: "all", label: "All 78" }]} /></Panel>
      <section className="card grid items-center gap-6 p-5 sm:grid-cols-[auto_1fr]">
        <div className="justify-self-center"><TarotCard key={q.card.id + score[1]} card={q.card} size="lg" className="tc-deal" /></div>
        <div className="grid gap-2"><h2 className="font-bold">What does {q.card.name} stand for?</h2>
          {q.options.map((o) => { const right = o.id === q.card.id, state = pick && (right ? "#16a34a" : o.id === pick ? "#dc2626" : null); return <button key={o.id} type="button" disabled={!!pick} onClick={() => choose(o)} className="flex items-center gap-2 rounded-xl border border-[var(--line)] px-3 py-2.5 text-start text-sm font-semibold" style={state ? { borderColor: state, color: state } : undefined}>{state && <Icon name={right ? "check" : "x"} size={16} aria-hidden />}{cap(o.upright)}</button>; })}
          <div className="min-h-10" aria-live="polite">{pick && <div className="flex flex-wrap items-center gap-3"><span className="text-sm font-bold">{pick === q.card.id ? "Right!" : `Not quite. ${q.card.name}: ${q.card.upright}.`}</span><button type="button" className="btn btn-primary btn-sm" onClick={() => next()}>Next card</button></div>}</div>
        </div>
      </section>
    </div>
  );
}

export function MemoryGame() {
  const [pairs, setPairs] = useState("6"), [deck, setDeck] = useState(() => memoryDeck(6)), [open, setOpen] = useState([]), [found, setFound] = useState([]), [moves, setMoves] = useState(0), t = useRef(0);
  useEffect(() => () => clearTimeout(t.current), []);
  const start = (n = pairs) => { clearTimeout(t.current); setPairs(n); setDeck(memoryDeck(Number(n))); setOpen([]); setFound([]); setMoves(0); };
  const turn = (i) => {
    if (open.length === 2 || open.includes(i)) return;
    const now = [...open, i]; setOpen(now);
    if (now.length < 2) return;
    setMoves((m) => m + 1);
    const [a, b] = now.map((k) => deck[k].card.id);
    t.current = setTimeout(() => { if (a === b) setFound((f) => [...f, a]); setOpen([]); }, a === b ? 500 : 1000);
  };
  const won = found.length === deck.length / 2;
  return (
    <div className="grid gap-5">
      <Panel title={<Head icon="gamepad">{won ? "You found them all" : `${found.length} of ${deck.length / 2} pairs`}</Head>}><div className="flex flex-wrap items-center gap-4"><Segmented value={pairs} onChange={start} label="Pairs" options={["6", "8", "12"].map((v) => ({ value: v, label: `${v} pairs` }))} /><button type="button" className="btn btn-soft btn-sm" onClick={() => start()}><Icon name="refresh" size={16} aria-hidden /> New game</button><span className="text-sm font-semibold tabular-nums" aria-live="polite">{moves} {moves === 1 ? "move" : "moves"}{won ? `. Well done, that is ${moves} for ${pairs} pairs!` : ""}</span></div></Panel>
      <ul className="mx-auto grid w-full max-w-2xl grid-cols-4 gap-2 sm:grid-cols-6 sm:gap-3">{deck.map((d, i) => { const up = open.includes(i) || found.includes(d.card.id); return <li key={d.key} className="tc-deal" style={{ "--i": i / 3 }}><button type="button" className={`tc-btn w-full ${found.includes(d.card.id) ? "tc-done" : ""}`} disabled={up} onClick={() => turn(i)} aria-label={up ? d.card.name : `Face-down card ${i + 1}`}><TarotCard card={d.card} up={up} size="fill" /></button></li>; })}</ul>
    </div>
  );
}

// ─── The card, suit, rank and spread pages: the text comes from the shared page, with the cards drawn above it ───────
function PageArt({ kind, i }) {
  const [rev, setRev] = useState(false);
  if (kind === "t-spread") return <Reading key={i} positions={SPREADS[i].positions} />;
  if (kind === "t-card") return <section className="card grid justify-items-center gap-4 p-6"><div className="tc-glow"><button type="button" className="tc-btn" onClick={() => setRev((r) => !r)} aria-label="Turn the card upside down"><TarotCard key={`${i}${rev}`} card={DECK[i]} reversed={rev} size="lg" className="tc-deal" /></button></div><p className="flex items-center gap-2 text-center text-sm font-semibold" aria-live="polite"><Icon name={SUIT_ICON[DECK[i].suit] || "sparkles"} size={16} aria-hidden />{rev ? `Reversed: ${DECK[i].reversed}` : `Upright: ${DECK[i].upright}`}</p><button type="button" className="btn btn-soft btn-sm" onClick={() => setRev((r) => !r)}><Icon name="refresh" size={16} aria-hidden /> {rev ? "Show upright" : "Show reversed"}</button></section>;
  const cards = kind === "t-rank" ? DECK.filter((c) => c.suit && c.number === i + 1) : DECK.filter((c) => c.suit === SUITS[i].id);
  return <section className="card overflow-hidden p-4">{kind === "t-rank" ? <TarotFan key={i} cards={cards} size="md" /> : <ul key={i} className="flex flex-wrap justify-center gap-3">{cards.map((c, n) => <li key={c.id} className="tc-deal" style={{ "--i": n / 2 }}><TarotCard card={c} size="sm" /></li>)}</ul>}</section>;
}
export const TarotPage = ({ id }) => <AstroPage id={id} Art={PageArt} />;
