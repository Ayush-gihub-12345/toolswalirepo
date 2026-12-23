"use client";

import { useEffect, useMemo, useState } from "react";
import Icon from "@/components/Icon";
import { CopyButton, Field, Panel, Segmented, Toggle } from "../kit.jsx";
import TarotCard from "../tarot_tools/TarotCard.jsx";
import { Pile } from "../tarot_tools/tarot-tools.jsx";
import { DECK, SPREADS, SUITS, cardOfTheDay, drawSpread, meaningOf, readSpread } from "@/lib/qubit/tarot.js";

// The first three tarot tools: a reading, the card of the day and the meanings. They are for reflection and fun, not predictions. Everything is worked out in this browser:
// nothing you type or draw is sent or saved.

const Note = ({ children }) => <p className="text-muted text-xs">{children}</p>;
const Empty = ({ children }) => <p className="text-muted card p-5 text-sm">{children}</p>;
const FUN = "Tarot is a tradition for reflection and fun. It cannot predict the future, and it is no substitute for medical, legal or financial advice.";
const pad = (n) => String(n).padStart(2, "0");
const todayKey = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// ======================================================================================================
// Tarot reading
// ======================================================================================================
export function TarotReading() {
  const [question, setQuestion] = useState("");
  const [spreadId, setSpreadId] = useState("three");
  const [reversals, setReversals] = useState(true);
  const [drawn, setDrawn] = useState(null);
  const [shown, setShown] = useState([]);
  const spread = SPREADS.find((s) => s.id === spreadId);
  const draw = () => { setDrawn(drawSpread(spreadId, { reversals })); setShown([]); };
  const flip = (i) => setShown((s) => (s.includes(i) ? s : [...s, i]));
  const all = drawn && shown.length === drawn.length;
  const reading = all ? readSpread(drawn) : null;
  const textToCopy = reading ? `${question.trim() ? `Question: ${question.trim()}\n` : ""}${reading.lines.join("\n")}${reading.summary ? `\n${reading.summary}` : ""}` : "";
  return (
    <div className="grid gap-5">
      <Panel title="Your question and spread">
        <Field label="Your question (optional)" hint="Think of one open question, such as 'What should I focus on this month?'."><input className="input w-full" value={question} maxLength={160} onChange={(e) => setQuestion(e.target.value)} /></Field>
        <div className="mt-4"><Field label="Spread" hint={spread.about}><Segmented value={spreadId} onChange={(v) => { setSpreadId(v); setDrawn(null); }} label="Spread" options={SPREADS.map((s) => ({ value: s.id, label: `${s.name} (${s.positions.length})` }))} /></Field></div>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <Toggle checked={reversals} onChange={setReversals}>Allow reversed cards</Toggle>
          <button type="button" className="btn btn-primary" onClick={draw}>{drawn ? "Shuffle and draw again" : "Shuffle and draw"}</button>
        </div>
      </Panel>
      {!drawn ? <div className="card grid gap-5 p-6"><Pile /><p className="text-muted text-center text-sm">Take a breath, hold your question in mind and press the button. The cards are shuffled fairly at random.</p></div> : (
        <>
          <Panel title={question.trim() ? question.trim() : spread.name}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm">{all ? "All cards are turned." : "Tap a card to turn it over."}</p>
              {!all && <button type="button" className="btn btn-soft btn-sm" onClick={() => setShown(drawn.map((_, i) => i))}>Turn all</button>}
            </div>
            <ul className={`grid gap-x-3 gap-y-6 ${drawn.length === 1 ? "grid-cols-1" : drawn.length === 3 ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5"} justify-items-center`}>
              {drawn.map((d, i) => (
                <li key={i} className="tc-deal grid justify-items-center gap-2 text-center" style={{ "--i": i }}>
                  <span className="text-muted text-xs font-bold uppercase tracking-wide">{d.position}</span>
                  <button type="button" onClick={() => flip(i)} aria-label={shown.includes(i) ? `${d.position}: ${d.card.name}${d.reversed ? ", reversed" : ""}` : `Turn over the card for ${d.position}`} className="tc-btn">
                    <TarotCard card={d.card} reversed={d.reversed} up={shown.includes(i)} size={drawn.length === 1 ? "lg" : "md"} />
                  </button>
                  {shown.includes(i) && <span className="text-xs font-semibold">{d.card.name}{d.reversed ? " (reversed)" : ""}</span>}
                </li>
              ))}
            </ul>
          </Panel>
          {shown.length > 0 && (
            <Panel title="What the cards say">
              <ul className="grid gap-3">
                {drawn.map((d, i) => shown.includes(i) && (
                  <li key={i} className="border-b border-[var(--line)] pb-3 text-sm last:border-0">
                    <p className="font-bold">{d.position}: <span style={{ color: "var(--tool)" }}>{d.card.name}{d.reversed ? " (reversed)" : ""}</span></p>
                    <p className="text-muted mt-0.5">{cap(meaningOf(d))}.</p>
                  </li>
                ))}
              </ul>
              {reading?.summary && <p className="mt-3 text-sm font-semibold">{reading.summary}</p>}
              {all && <div className="mt-3"><CopyButton text={textToCopy} label="Copy reading" /></div>}
            </Panel>
          )}
        </>
      )}
      <Note>{FUN}</Note>
    </div>
  );
}

// ======================================================================================================
// Daily tarot
// ======================================================================================================
export function DailyTarot() {
  const [dateKey, setDateKey] = useState("");
  const [name, setName] = useState("");
  useEffect(() => { setDateKey(todayKey()); }, []);
  const ok = /^\d{4}-\d{2}-\d{2}$/.test(dateKey);
  const d = ok ? cardOfTheDay(dateKey, name) : null;
  return (
    <div className="grid gap-5">
      <Panel title="Day">
        <div className="grid items-end gap-4 sm:grid-cols-[minmax(0,12rem)_1fr]">
          <Field label="Date"><input type="date" className="input w-full" value={dateKey} min="1900-01-01" max="2100-12-31" onChange={(e) => setDateKey(e.target.value)} /></Field>
          <Field label="Your name (optional)" hint="With a name you get a card of your own for the day."><input className="input w-full" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} /></Field>
        </div>
        <div className="mt-3"><button type="button" className="btn btn-soft btn-sm" onClick={() => setDateKey(todayKey())}>Today</button></div>
      </Panel>
      {!d ? <Empty>Pick a date.</Empty> : (
        <section className="card grid items-center gap-6 p-5 sm:grid-cols-[auto_1fr]" aria-live="polite">
          <div className="justify-self-center"><TarotCard key={d.card.id} card={d.card} reversed={d.reversed} size="lg" className="tc-deal" /></div>
          <div>
            <p className="text-muted text-xs font-semibold uppercase tracking-wide">Card of the day{name.trim() ? ` for ${name.trim()}` : ""}</p>
            <p className="mt-1 text-2xl font-extrabold" style={{ color: "var(--tool)" }}>{d.card.name}{d.reversed ? " (reversed)" : ""}</p>
            <p className="mt-2 text-sm">{d.reversed ? "Be mindful of" : "Themes for today"}: <b>{meaningOf(d)}</b>.</p>
            <p className="text-muted mt-2 text-sm">{d.reversed ? `Upright, this card stands for ${d.card.upright}. Reversed, it asks you to look at where that energy feels blocked or turned inward.` : `Reversed, this card can mean ${d.card.reversed}. Today, lean into its upright side.`}</p>
            <div className="mt-3"><CopyButton text={`Card of the day: ${d.card.name}${d.reversed ? " (reversed)" : ""} - ${meaningOf(d)}`} /></div>
          </div>
        </section>
      )}
      <Note>The same date always gives the same card, so you can come back to it all day. {FUN}</Note>
    </div>
  );
}

// ======================================================================================================
// Card meanings
// ======================================================================================================
const FILTERS = [{ value: "all", label: "All 78" }, { value: "major", label: "Major arcana" }, ...SUITS.map((s) => ({ value: s.id, label: s.name }))];

export function TarotMeanings() {
  const [filter, setFilter] = useState("all");
  const [q, setQ] = useState("");
  const [sel, setSel] = useState("major-0");
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return DECK.filter((c) => (filter === "all" || (filter === "major" ? c.arcana === "major" : c.suit === filter)) && (!t || c.name.toLowerCase().includes(t) || c.upright.includes(t) || c.reversed.includes(t)));
  }, [filter, q]);
  const c = DECK.find((x) => x.id === sel);
  const suit = c.suit ? SUITS.find((s) => s.id === c.suit) : null;
  return (
    <div className="grid gap-5">
      <Panel title="Find a card">
        <Field label="Search by name or meaning"><input className="input w-full sm:max-w-sm" value={q} placeholder="Try 'love', 'Tower' or 'new beginnings'" onChange={(e) => setQ(e.target.value)} /></Field>
        <div className="mt-4"><Segmented value={filter} onChange={setFilter} label="Show" options={FILTERS} /></div>
      </Panel>
      <section className="card grid items-start gap-5 p-5 sm:grid-cols-[auto_1fr]" aria-live="polite">
        <div className="justify-self-center"><TarotCard key={c.id} card={c} size="lg" className="tc-deal" /></div>
        <div>
          <p className="text-muted text-xs font-semibold uppercase tracking-wide">{c.arcana === "major" ? `Major arcana, ${c.numeral}` : `${suit.name} · ${suit.element}`}</p>
          <p className="mt-1 text-2xl font-extrabold" style={{ color: "var(--tool)" }}>{c.name}</p>
          <p className="mt-3 text-sm"><b>Upright:</b> {cap(c.upright)}.</p>
          <p className="mt-2 text-sm"><b>Reversed:</b> {cap(c.reversed)}.</p>
          {suit && <p className="text-muted mt-3 text-sm">The suit of {suit.name} is about {suit.theme}.</p>}
        </div>
      </section>
      {list.length === 0 ? <Empty>No card matches that. Try another word.</Empty> : (
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
          {list.map((x) => (
            <li key={x.id}>
              <button type="button" onClick={() => { setSel(x.id); window.scrollTo?.({ top: 0, behavior: "smooth" }); }} aria-pressed={x.id === sel} className={`w-full rounded-xl border px-3 py-2 text-start text-sm font-semibold ${x.id === sel ? "border-transparent text-white" : "border-[var(--line)]"}`} style={x.id === sel ? { background: "var(--tool)" } : undefined}>
                <span className="text-xs opacity-70">{x.numeral}</span> {x.name}
              </button>
            </li>
          ))}
        </ul>
      )}
      <Note>Meanings follow the traditional Rider-Waite-Smith tradition. Readers differ, so treat them as starting points. {FUN}</Note>
    </div>
  );
}
