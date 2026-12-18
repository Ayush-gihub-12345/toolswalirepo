"use client";

import { useEffect, useMemo, useState } from "react";
import Icon from "@/components/Icon";
import { CopyButton, Field, Panel, Segmented, Toggle } from "../kit.jsx";
import { DECK, SPREADS, SUITS, cardOfTheDay, drawSpread, meaningOf, readSpread } from "@/lib/qubit/tarot.js";
import { LINES, MOUNTS, QUESTIONS, readPalm } from "@/lib/qubit/palmistry.js";

// Tarot and palmistry tools. They are for reflection and fun, not predictions. Everything is worked out in this browser:
// nothing you type or draw is sent or saved.

const Note = ({ children }) => <p className="text-muted text-xs">{children}</p>;
const Empty = ({ children }) => <p className="text-muted card p-5 text-sm">{children}</p>;
const FUN = "Tarot and palmistry are traditions for reflection and fun. They cannot predict the future, and they are no substitute for medical, legal or financial advice.";
const SUIT_ICON = { wands: "flame", cups: "heart", swords: "zap", pentacles: "star" };
const pad = (n) => String(n).padStart(2, "0");
const todayKey = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// A card face. Reversed cards are turned upside down, as in a real spread; the words next to it stay readable.
function CardFace({ card, reversed, size = "md" }) {
  const w = size === "sm" ? "w-20" : size === "lg" ? "w-40 sm:w-44" : "w-28 sm:w-32";
  return (
    <div className={`${w} aspect-[2/3] shrink-0 select-none`} role="img" aria-label={`${card.name}${reversed ? ", reversed" : ""}`}>
      <div className="grid h-full w-full grid-rows-[auto_1fr_auto] justify-items-center rounded-xl border-2 p-1.5 text-center shadow-md" style={{ borderColor: "var(--tool)", background: "linear-gradient(160deg, #fffaf0, #f3e8d0)", color: "#3b2a14", transform: reversed ? "rotate(180deg)" : undefined }}>
        <span className="text-xs font-extrabold tracking-wide">{card.numeral}</span>
        <span className="grid place-items-center" style={{ color: "var(--tool)" }}><Icon name={card.suit ? SUIT_ICON[card.suit] : "sparkles"} size={size === "sm" ? 22 : 34} /></span>
        <span className="text-[10px] font-bold leading-tight sm:text-[11px]">{card.name}</span>
      </div>
    </div>
  );
}
function CardBack({ size = "md" }) {
  const w = size === "lg" ? "w-40 sm:w-44" : "w-28 sm:w-32";
  return (
    <div className={`${w} grid aspect-[2/3] shrink-0 place-items-center rounded-xl border-2 text-white shadow-md`} style={{ borderColor: "var(--tool)", background: "linear-gradient(160deg, var(--tool), #1e1b4b)" }} aria-hidden>
      <Icon name="sparkles" size={34} />
    </div>
  );
}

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
        <Field label="Your question (optional)" hint="Think of one open question, such as 'What should I focus on this month?'. It stays on this page."><input className="input w-full" value={question} maxLength={160} onChange={(e) => setQuestion(e.target.value)} /></Field>
        <div className="mt-4"><Field label="Spread" hint={spread.about}><Segmented value={spreadId} onChange={(v) => { setSpreadId(v); setDrawn(null); }} label="Spread" options={SPREADS.map((s) => ({ value: s.id, label: `${s.name} (${s.positions.length})` }))} /></Field></div>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <Toggle checked={reversals} onChange={setReversals}>Allow reversed cards</Toggle>
          <button type="button" className="btn btn-primary" onClick={draw}>{drawn ? "Shuffle and draw again" : "Shuffle and draw"}</button>
        </div>
      </Panel>
      {!drawn ? <Empty>Take a breath, hold your question in mind and press the button. The cards are shuffled fairly at random in your browser.</Empty> : (
        <>
          <Panel title={question.trim() ? question.trim() : spread.name}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm">{all ? "All cards are turned." : "Tap a card to turn it over."}</p>
              {!all && <button type="button" className="btn btn-soft btn-sm" onClick={() => setShown(drawn.map((_, i) => i))}>Turn all</button>}
            </div>
            <ul className={`grid gap-x-3 gap-y-6 ${drawn.length === 1 ? "grid-cols-1" : drawn.length === 3 ? "grid-cols-3" : "grid-cols-2 sm:grid-cols-3 md:grid-cols-5"} justify-items-center`}>
              {drawn.map((d, i) => (
                <li key={i} className="grid justify-items-center gap-2 text-center">
                  <span className="text-muted text-xs font-bold uppercase tracking-wide">{d.position}</span>
                  <button type="button" onClick={() => flip(i)} aria-label={shown.includes(i) ? `${d.position}: ${d.card.name}${d.reversed ? ", reversed" : ""}` : `Turn over the card for ${d.position}`} className="rounded-xl">
                    {shown.includes(i) ? <CardFace card={d.card} reversed={d.reversed} size={drawn.length === 1 ? "lg" : "md"} /> : <CardBack size={drawn.length === 1 ? "lg" : "md"} />}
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
          <Field label="Your name (optional)" hint="With a name you get a card of your own for the day. It is not saved or sent anywhere."><input className="input w-full" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} /></Field>
        </div>
        <div className="mt-3"><button type="button" className="btn btn-soft btn-sm" onClick={() => setDateKey(todayKey())}>Today</button></div>
      </Panel>
      {!d ? <Empty>Pick a date.</Empty> : (
        <section className="card grid items-center gap-6 p-5 sm:grid-cols-[auto_1fr]" aria-live="polite">
          <div className="justify-self-center"><CardFace card={d.card} reversed={d.reversed} size="lg" /></div>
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
        <div className="justify-self-center"><CardFace card={c} size="lg" /></div>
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

// ======================================================================================================
// Palm reader (guided)
// ======================================================================================================
export function PalmReader() {
  const [ans, setAns] = useState({});
  const r = readPalm(ans);
  const set = (id, v) => setAns((a) => ({ ...a, [id]: v }));
  const text = r.element || r.sections.length ? [r.element ? `${r.element.name}: ${r.element.text}` : "", ...r.sections.map((s) => `${s.group}: ${s.text}`)].filter(Boolean).join("\n") : "";
  return (
    <div className="grid gap-5">
      <Panel title="How this works">
        <p className="text-sm">Hold out your <b>dominant hand</b> (the one you write with) in good light, palm up. Answer each question by looking at your own palm. Nothing is uploaded: the tool never sees your hand. See the Palmistry guide tool for a picture of the lines.</p>
      </Panel>
      {QUESTIONS.map((q) => (
        <fieldset key={q.id} className="card p-5">
          <legend className="sr-only">{q.title}</legend>
          <p className="text-muted text-xs font-semibold uppercase tracking-wide">{q.group}</p>
          <p className="mt-1 font-bold">{q.title}</p>
          <p className="text-muted mb-3 text-xs">{q.hint}</p>
          <div role="radiogroup" aria-label={q.title} className="grid gap-2 sm:grid-cols-2">
            {q.options.map((o) => (
              <button key={o.id} type="button" role="radio" aria-checked={ans[q.id] === o.id} onClick={() => set(q.id, ans[q.id] === o.id ? undefined : o.id)} className={`rounded-xl border px-3 py-2.5 text-start text-sm font-semibold ${ans[q.id] === o.id ? "border-transparent text-white" : "border-[var(--line)]"}`} style={ans[q.id] === o.id ? { background: "var(--tool)" } : undefined}>
                {o.label}
              </button>
            ))}
          </div>
        </fieldset>
      ))}
      <section className="card p-5" aria-live="polite">
        <p className="text-muted text-xs font-semibold uppercase tracking-wide">Your reading · {r.answered} of {QUESTIONS.length} answered</p>
        {!text ? <p className="text-muted mt-2 text-sm">Answer the questions above and your reading builds here.</p> : (
          <>
            {r.element && <div className="mt-3"><p className="text-lg font-extrabold" style={{ color: "var(--tool)" }}>{r.element.name}</p><p className="mt-1 text-sm">{r.element.text}</p></div>}
            <ul className="mt-3">
              {r.sections.map((s) => (
                <li key={s.id} className="border-t border-[var(--line)] py-3 text-sm first:border-0">
                  <p className="font-bold">{s.group}: <span className="text-muted font-medium">{s.you}</span></p>
                  <p className="mt-1">{s.text}</p>
                </li>
              ))}
            </ul>
            <div className="mt-2 flex flex-wrap gap-2"><CopyButton text={text} label="Copy reading" /><button type="button" className="btn btn-ghost btn-sm" onClick={() => setAns({})}>Start over</button></div>
          </>
        )}
        <div className="mt-3"><Note>Many people read both hands: the dominant hand for what you do with your life, the other for what you were born with. {FUN}</Note></div>
      </section>
    </div>
  );
}

// ======================================================================================================
// Palmistry guide
// ======================================================================================================
const LINE_COLOR = { heart: "#dc2626", head: "#2563eb", life: "#16a34a", fate: "#9333ea", sun: "#d97706" };

function PalmDiagram() {
  return (
    <svg viewBox="0 0 240 290" role="img" aria-label="A drawing of a right palm facing you, with the heart, head, life, fate and sun lines and the six mounts marked" className="mx-auto w-full max-w-[20rem]">
      <g fill="#fde7d3" stroke="#c9a27c" strokeWidth="2">
        <rect x="52" y="118" width="136" height="150" rx="30" />
        <rect x="56" y="40" width="26" height="92" rx="13" />
        <rect x="86" y="24" width="26" height="108" rx="13" />
        <rect x="116" y="32" width="26" height="100" rx="13" />
        <rect x="146" y="52" width="24" height="80" rx="12" />
        <ellipse cx="38" cy="196" rx="16" ry="50" transform="rotate(-28 38 196)" />
      </g>
      <g fill="none" strokeWidth="3.5" strokeLinecap="round">
        <path d="M184 160 C 158 140, 112 138, 84 152" stroke={LINE_COLOR.heart} />
        <path d="M56 182 C 92 178, 132 188, 174 210" stroke={LINE_COLOR.head} />
        <path d="M62 170 C 46 206, 62 238, 94 256" stroke={LINE_COLOR.life} />
        <path d="M112 262 C 108 224, 112 184, 100 150" stroke={LINE_COLOR.fate} />
        <path d="M140 240 C 138 208, 140 176, 142 152" stroke={LINE_COLOR.sun} />
      </g>
      <g fontSize="10" fontWeight="700" textAnchor="middle" fill="#6b4a2b">
        {[["J", 69, 124], ["S", 99, 124], ["A", 129, 124], ["M", 158, 124]].map(([l, x, y]) => <g key={l}><circle cx={x} cy={y} r="8" fill="#fff" stroke="#c9a27c" /><text x={x} y={y + 3.5}>{l}</text></g>)}
        <g><circle cx="76" cy="226" r="8" fill="#fff" stroke="#c9a27c" /><text x="76" y="229.5">V</text></g>
        <g><circle cx="172" cy="238" r="8" fill="#fff" stroke="#c9a27c" /><text x="172" y="241.5">Mo</text></g>
      </g>
    </svg>
  );
}

export function PalmistryGuide() {
  return (
    <div className="grid gap-5">
      <section className="card grid items-center gap-5 p-5 md:grid-cols-2">
        <PalmDiagram />
        <div>
          <p className="font-bold">Lines</p>
          <ul className="mt-2 grid gap-2 text-sm">
            {LINES.map((l) => <li key={l.id} className="flex items-center gap-2"><span aria-hidden className="h-1.5 w-8 shrink-0 rounded-full" style={{ background: LINE_COLOR[l.id] }} />{l.name}</li>)}
          </ul>
          <p className="mt-4 font-bold">Mounts</p>
          <p className="text-muted mt-1 text-sm">J Jupiter · S Saturn · A Apollo · M Mercury · V Venus · Mo Moon</p>
          <Note>A simple drawing of a right palm, thumb on the left. Real palms vary a lot.</Note>
        </div>
      </section>
      <Panel title="The main lines">
        <ul className="grid gap-4">
          {LINES.map((l) => (
            <li key={l.id} className="text-sm">
              <p className="font-bold"><span aria-hidden className="me-2 inline-block h-2 w-2 rounded-full align-middle" style={{ background: LINE_COLOR[l.id] }} />{l.name}</p>
              <p className="text-muted mt-0.5"><b>Where:</b> {l.where}</p>
              <p className="mt-0.5"><b>Traditionally about:</b> {l.means}</p>
            </li>
          ))}
        </ul>
      </Panel>
      <Panel title="The mounts">
        <ul>{MOUNTS.map((m) => <li key={m.id} className="flex flex-wrap justify-between gap-x-4 border-b border-[var(--line)] py-2 text-sm last:border-0"><span><b>{m.name}</b> <span className="text-muted">· {m.where}</span></span><span>{m.means}</span></li>)}</ul>
      </Panel>
      <Panel title="Hand types">
        <ul className="grid gap-2 text-sm sm:grid-cols-2">
          <li><b>Earth:</b> square palm, short fingers</li>
          <li><b>Air:</b> square palm, long fingers</li>
          <li><b>Fire:</b> long palm, short fingers</li>
          <li><b>Water:</b> long palm, long fingers</li>
        </ul>
        <p className="mt-3 text-sm">Try the <b>Palm reader</b> tool to get a reading from your own palm.</p>
      </Panel>
      <Note>{FUN} A short life line does not mean a short life, and no line shows illness.</Note>
    </div>
  );
}
