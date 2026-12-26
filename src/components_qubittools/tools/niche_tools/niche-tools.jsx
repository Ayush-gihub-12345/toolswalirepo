"use client";

// Twenty planners and printables. They answer as you type. Sums are in lib/qubit/niche.js, printing in sheet.jsx.
import { useEffect, useMemo, useRef, useState } from "react";
import "./niche.css";
import Icon from "@/components/Icon";
import * as N from "@/lib/qubit/niche.js";
import { numberToWords } from "@/lib/qubit/convert.js";
import { CopyButton, ErrorNote, Field, Panel, Toggle } from "../../kit.jsx";
import { drawQr } from "../../utils.js";
import Sheet from "./sheet.jsx";

const { lines, niceDay, isoOf, dayNo } = N;
const today = () => { const d = new Date(); return isoOf(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000); };
const money = (x) => x.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const whole = (x, lo, hi) => Math.max(lo, Math.min(hi, Math.round(Number(x)) || lo));
const attempt = (fn) => { try { return [fn(), ""]; } catch (e) { return [null, e.message]; } };
const uniq = (list) => [...new Set(list)];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const Text = ({ label, hint, value, set, type = "text", ...rest }) => <Field label={label} hint={hint}><input className="input" type={type} value={value} onChange={(e) => set(e.target.value)} {...rest} /></Field>;
const Area = ({ label, hint, value, set, ...rest }) => <Field label={label} hint={hint}><textarea className="input" value={value} onChange={(e) => set(e.target.value)} {...rest} /></Field>;
const Pick = ({ label, value, set, options }) => <Field label={label}><select className="input" value={value} onChange={(e) => set(e.target.value)}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></Field>;
const Again = ({ onClick, children }) => <button type="button" className="btn btn-soft" onClick={onClick}><Icon name="refresh" size={16} /> {children}</button>;
const Drop = ({ onClick, label }) => <button type="button" className="btn-icon" aria-label={label} onClick={onClick}><Icon name="x" size={16} /></button>;
const PAGES = [["A4", "A4"], ["letter", "US Letter"]];
const SIZE = { A4: [210, 297], letter: [215.9, 279.4] };

function Schengen() {
  const [on, setOn] = useState(today), [stays, setStays] = useState(() => { const t = dayNo(today()); return [{ from: isoOf(t - 120), to: isoOf(t - 90) }, { from: isoOf(t - 40), to: isoOf(t - 21) }]; });
  const set = (i, k, v) => setStays((l) => l.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  const [r, error] = attempt(() => N.schengen(stays, on));
  return (
    <>
      <div className="grid gap-3">
        <p className="text-sm font-semibold">Your stays, past and booked</p>
        {stays.map((s, i) => <div key={i} className="nx-row nx-item"><Text label="Entered" type="date" value={s.from} set={(v) => set(i, "from", v)} /><Text label="Left" type="date" value={s.to} set={(v) => set(i, "to", v)} /><Drop label={`Remove stay ${i + 1}`} onClick={() => setStays((l) => l.filter((_, j) => j !== i))} /></div>)}
        <button type="button" className="btn btn-soft justify-self-start" onClick={() => setStays((l) => [...l, { from: "", to: "" }])}>+ Add a stay</button>
      </div>
      <div className="nx-ask"><Text label="Check this day (such as your next arrival)" type="date" value={on} set={setOn} /></div>
      <ErrorNote>{error}</ErrorNote>
      {r && (
        <Panel title="Your days" out>
          <div className="grid gap-3">
            <p className="nx-big">{r.used} of 90 days used</p>
            <div className="nx-meter" data-bad={r.used > 90 || undefined}><i style={{ width: `${Math.min(100, (r.used / 90) * 100)}%` }} /></div>
            <p className="text-muted text-sm">In the 180 days from {niceDay(dayNo(on) - 179)} to {niceDay(dayNo(on))}.</p>
            <p className="font-semibold">{r.until ? `Arriving on ${niceDay(dayNo(on))}, you could stay ${r.longest} day${r.longest === 1 ? "" : "s"}, until ${niceDay(r.until)}.` : `You could not enter on that day.${r.back ? ` The first day you could is ${niceDay(r.back)}.` : ""}`}</p>
            {r.over && <ErrorNote>These stays break the rule from {niceDay(r.over)}, which would be day 91.</ErrorNote>}
            <p className="text-muted text-xs">For the general visa-free or short-stay rule. Stays on a residence permit or long-stay visa do not count, so leave those out.</p>
          </div>
        </Panel>
      )}
    </>
  );
}

function RoundRobin() {
  const [text, setText] = useState("Lions\nTigers\nEagles\nSharks\nWolves\nBears"), [twice, setTwice] = useState(false), [date, setDate] = useState(""), [gap, setGap] = useState(7);
  const teams = uniq(lines(text)).slice(0, 40), rounds = teams.length > 1 ? N.roundRobin(teams, twice) : [], start = dayNo(date);
  const head = (i) => `Round ${i + 1}${Number.isNaN(start) ? "" : `, ${niceDay(start + i * whole(gap, 0, 60))}`}`;
  return (
    <>
      <div className="nx-ask"><Area label="Teams or players, one on each line" hint="Up to 40" value={text} set={setText} /><div className="grid gap-3"><Pick label="Each pair plays" value={twice ? "2" : "1"} set={(v) => setTwice(v === "2")} options={[["1", "Once"], ["2", "Home and away"]]} /><Text label="First round on (optional)" type="date" value={date} set={setDate} />{date && <Text label="Days between rounds" type="number" min="0" max="60" value={gap} set={setGap} />}</div></div>
      {!rounds.length ? <ErrorNote>Add at least two teams.</ErrorNote> : (
        <Sheet extra={<CopyButton label="Copy as text" text={rounds.map((r, i) => `${head(i)}\n${r.games.map((g) => `${g[0]} v ${g[1]}`).join("\n")}${r.rest ? `\nRests: ${r.rest}` : ""}`).join("\n\n")} />}>
          <h3>Fixtures: {teams.length} teams, {rounds.length} rounds, {rounds.reduce((s, r) => s + r.games.length, 0)} games</h3>
          <div className="cols" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))" }}>
            {rounds.map((r, i) => <table key={i} className="keep"><thead><tr><th colSpan={3}>{head(i)}</th></tr></thead><tbody>{r.games.map((g) => <tr key={g.join()}><td>{g[0]}</td><td style={{ width: 24 }}>v</td><td>{g[1]}</td></tr>)}{r.rest && <tr><td colSpan={3} className="muted">Rests: {r.rest}</td></tr>}</tbody></table>)}
          </div>
        </Sheet>
      )}
    </>
  );
}

function Santa() {
  const [text, setText] = useState("Asha\nBen\nChloe\nDev\nElena\nFarid"), [pairs, setPairs] = useState("Asha, Ben"), [draw, setDraw] = useState(null), [open, setOpen] = useState(null), [seen, setSeen] = useState([]), [error, setError] = useState("");
  const change = (fn) => (v) => { fn(v); setDraw(null); };
  const go = () => {
    const names = lines(text), low = names.map((x) => x.toLowerCase());
    setDraw(null); setOpen(null); setSeen([]);
    if (names.length < 2) return setError("Add at least two names.");
    if (new Set(low).size < names.length) return setError("Two people have the same name. Add a surname or an initial.");
    const find = (s) => names[low.indexOf(s.trim().toLowerCase())], apart = [];
    for (const l of lines(pairs)) { const p = l.split(",").map(find); if (p.length < 2 || p.some((x) => !x)) return setError(`"${l}" should be two names from the list with a comma between them.`); for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) apart.push([p[i], p[j]]); }
    const got = N.secretSanta(names, apart, crypto.getRandomValues(new Uint32Array(1))[0]);
    if (!got) return setError("No draw is possible with these pairs. Add another person or remove a pair.");
    setError(""); return setDraw(got);
  };
  return (
    <>
      <div className="nx-ask"><Area label="Names, one on each line" value={text} set={change(setText)} /><Area label="Keep apart (optional)" hint="One pair on each line, such as Asha, Ben" value={pairs} set={change(setPairs)} /></div>
      <button type="button" className="btn btn-primary btn-lg justify-self-start" onClick={go}>{draw ? "Draw again" : "Draw names"}</button>
      <ErrorNote>{error}</ErrorNote>
      {draw && (
        <Panel title="Pass the screen round" out>
          <p className="text-muted mb-3 text-sm">Tap your own name to see who you give to. Tap again to hide it, then pass it on.</p>
          <div className="nx-cards">{draw.map(([g, r]) => <button key={g} type="button" className="nx-peek" aria-pressed={open === g} onClick={() => { setOpen(open === g ? null : g); setSeen((l) => uniq([...l, g])); }}><b>{g}</b>{open === g ? <>gives to <b>{r}</b></> : seen.includes(g) ? "✓ Has looked" : "Tap to see"}</button>)}</div>
        </Panel>
      )}
    </>
  );
}

function Chores() {
  const [people, setPeople] = useState("Asha\nBen\nChloe"), [chores, setChores] = useState("Dishes\nVacuum\nBathroom\nRubbish\nLaundry"), [weeks, setWeeks] = useState(6), [from, setFrom] = useState(today);
  const p = lines(people).slice(0, 30), c = lines(chores).slice(0, 14), w = whole(weeks, 1, 26), start = dayNo(from), rows = p.length && c.length ? N.choreRota(p, c, w) : null;
  return (
    <>
      <div className="nx-ask"><Area label="People, one on each line" value={people} set={setPeople} /><Area label="Chores, one on each line" value={chores} set={setChores} /><div className="grid gap-3"><Text label="Weeks" type="number" min="1" max="26" value={weeks} set={setWeeks} /><Text label="Starting on" type="date" value={from} set={setFrom} /></div></div>
      {!rows ? <ErrorNote>Add at least one person and one chore.</ErrorNote> : <Sheet page="A4 landscape"><h3>Our chores</h3><table><thead><tr><th>Week of</th>{c.map((x, i) => <th key={i}>{x}</th>)}</tr></thead><tbody>{rows.map((r, i) => <tr key={i}><th>{Number.isNaN(start) ? `Week ${i + 1}` : niceDay(start + i * 7, false)}</th>{r.map((x, j) => <td key={j}>☐ {x}</td>)}</tr>)}</tbody></table></Sheet>}
    </>
  );
}

function Staff() {
  const [text, setText] = useState("Asha: Sun, Mon\nBen: Wed\nChloe\nDev: Sat, Sun\nElena"), [need, setNeed] = useState([2, 3, 3, 3, 3, 4, 3]), [most, setMost] = useState(5);
  const [data, error] = attempt(() => {
    const staff = lines(text).slice(0, 60).map((l) => { const [name, off = ""] = l.split(":"); return { name: name.trim(), off: off.split(/[,\s]+/).filter(Boolean).map((d) => { const i = DAYS.findIndex((x) => d.toLowerCase().startsWith(x.toLowerCase())); if (i < 0) throw new Error(`"${d}" is not a day. Write days off like Mon, Tue.`); return i; }) }; });
    if (!staff.length) throw new Error("Add at least one person.");
    return { staff, ...N.staffRota(staff, need.map((x) => whole(x, 0, 60)), whole(most, 1, 7)) };
  });
  const order = [1, 2, 3, 4, 5, 6, 0], short = data ? order.filter((d) => data.short[d]) : [];
  return (
    <>
      <div className="nx-ask"><Area label="Staff, with days off after a colon" hint="Such as Asha: Sun, Mon" value={text} set={setText} /><div className="grid gap-3"><Text label="Most days one person works" type="number" min="1" max="7" value={most} set={setMost} /></div>
        <fieldset className="nx-wide"><legend className="mb-1.5 text-sm font-semibold">People needed each day</legend><div className="nx-row">{order.map((d) => <label key={d} className="grid gap-1 text-xs font-semibold" style={{ flex: "1 1 4rem" }}>{DAYS[d]}<input className="input" type="number" min="0" max="60" value={need[d]} onChange={(e) => setNeed((l) => l.map((x, i) => (i === d ? e.target.value : x)))} /></label>)}</div></fieldset></div>
      <ErrorNote>{error}</ErrorNote>
      {data && <ErrorNote>{short.length ? `Not enough people on ${short.map((d) => `${DAYS[d]} (${data.short[d]} short)`).join(", ")}.` : ""}</ErrorNote>}
      {data && <Sheet page="A4 landscape"><h3>Staff rota, week of ____________</h3><table><thead><tr><th>Name</th>{order.map((d) => <th key={d}>{DAYS[d]}</th>)}<th>Days</th></tr></thead><tbody>{data.staff.map((s, i) => <tr key={i}><th>{s.name}</th>{order.map((d) => <td key={d} style={data.days[i][d] ? { background: "#bbf7d0", fontWeight: 700 } : { color: "#777" }}>{data.days[i][d] ? "Work" : s.off.includes(d) ? "Day off" : "–"}</td>)}<td>{data.days[i].filter(Boolean).length}</td></tr>)}</tbody></table></Sheet>}
    </>
  );
}

function LongWeekend() {
  const y = new Date().getFullYear() + (new Date().getMonth() > 9 ? 1 : 0);
  const [text, setText] = useState(`${y}-01-01 New Year\n${y}-05-01 Labour Day\n${y}-12-25 Christmas`), [from, setFrom] = useState(`${y}-01-01`), [to, setTo] = useState(`${y}-12-31`), [leave, setLeave] = useState(8), [weekend, setWeekend] = useState([0, 6]);
  const [r, error] = attempt(() => {
    const names = new Map(lines(text).map((l) => { const m = /^(\d{4}-\d\d-\d\d)\s*(.*)$/.exec(l); if (!m || isoOf(dayNo(m[1])) !== m[1]) throw new Error(`"${l}" should start with a date like ${y}-01-26.`); return [dayNo(m[1]), m[2]]; }));
    if (!names.size) throw new Error("Add at least one public holiday.");
    const a = dayNo(from), b = dayNo(to); if (!(b > a) || b - a > 800) throw new Error("Choose a start and an end date up to two years apart.");
    return { names, ...N.longBreaks({ from, to, holidays: [...names.keys()], weekend, leave: whole(leave, 0, 60) }) };
  });
  const text2 = (x) => `${niceDay(x.from)} to ${niceDay(x.to)}: ${x.days} days off. ${x.leave.length ? `Take ${x.leave.map((d) => niceDay(d)).join(", ")}` : "No leave needed"}`;
  return (
    <>
      <div className="nx-ask"><Area label="Public holidays, one on each line" hint={`Write ${y}-01-26 and a name`} value={text} set={setText} /><div className="grid gap-3"><Text label="From" type="date" value={from} set={setFrom} /><Text label="To" type="date" value={to} set={setTo} /><Text label="Leave days you can use" type="number" min="0" max="60" value={leave} set={setLeave} /></div>
        <fieldset className="nx-wide"><legend className="mb-1.5 text-sm font-semibold">Your weekend</legend><div className="nx-checks">{DAYS.map((d, i) => <Toggle key={d} checked={weekend.includes(i)} onChange={(on) => setWeekend((l) => (on ? [...l, i] : l.filter((x) => x !== i)))}>{d}</Toggle>)}</div></fieldset></div>
      <ErrorNote>{error}</ErrorNote>
      {r && <Panel title="Your best breaks" out>{!r.best.length ? <p>No longer breaks found. Add more holidays or leave days.</p> : <div className="grid gap-3"><p className="nx-big">{r.best.reduce((s, x) => s + x.days, 0)} days off for {r.best.reduce((s, x) => s + x.leave.length, 0)} days of leave</p>{r.best.map((x) => <div key={x.from} className="nx-item"><p className="font-bold">{x.days} days: {niceDay(x.from)} to {niceDay(x.to)}</p><p className="text-sm">{x.leave.length ? <>Ask for <b>{x.leave.map((d) => niceDay(d)).join(", ")}</b></> : "No leave needed"}</p><p className="text-muted text-xs">Around {[...r.names].filter(([d]) => d >= x.from && d <= x.to).map(([d, n]) => n || niceDay(d)).join(", ")}</p></div>)}<div className="nx-row"><CopyButton text={r.best.map(text2).join("\n")} /><span className="text-muted text-sm">{r.left} leave days left over.</span></div></div>}</Panel>}
    </>
  );
}

function Settler() {
  const [people, setPeople] = useState("Asha, Ben, Chloe, Dev"), [rows, setRows] = useState([{ what: "Hotel", by: "Asha", amount: "240", out: [] }, { what: "Dinner", by: "Ben", amount: "86.50", out: ["Dev"] }, { what: "Taxi", by: "Chloe", amount: "32", out: [] }]);
  const names = uniq(people.split(/[,\n]/).map((s) => s.trim()).filter(Boolean)).slice(0, 30), set = (i, x) => setRows((l) => l.map((r, j) => (j === i ? { ...r, ...x } : r)));
  const used = rows.map((r) => ({ by: names.includes(r.by) ? r.by : names[0], amount: Math.max(0, Number(r.amount) || 0), among: names.filter((n) => !r.out.includes(n)) }));
  const r = names.length > 1 ? N.settleUp(names, used) : null, empty = rows.find((x, i) => used[i].amount && !used[i].among.length);
  return (
    <>
      <Text label="People, with commas between them" value={people} set={setPeople} />
      <div className="grid gap-3">
        {rows.map((x, i) => (
          <div key={i} className="nx-item grid gap-3">
            <div className="nx-row"><Text label="What for" value={x.what} set={(v) => set(i, { what: v })} /><Text label="Amount" type="number" min="0" step="0.01" value={x.amount} set={(v) => set(i, { amount: v })} /><Pick label="Paid by" value={used[i].by || ""} set={(v) => set(i, { by: v })} options={names.map((n) => [n, n])} /><Drop label={`Remove ${x.what || "expense"}`} onClick={() => setRows((l) => l.filter((_, j) => j !== i))} /></div>
            <div className="nx-checks"><span className="text-sm font-semibold">Shared by</span>{names.map((n) => <Toggle key={n} checked={!x.out.includes(n)} onChange={(on) => set(i, { out: on ? x.out.filter((o) => o !== n) : [...x.out, n] })}>{n}</Toggle>)}</div>
          </div>
        ))}
        <button type="button" className="btn btn-soft justify-self-start" onClick={() => setRows((l) => [...l, { what: "", by: names[0], amount: "", out: [] }])}>+ Add an expense</button>
      </div>
      <ErrorNote>{!r ? "Add at least two people." : empty ? `Nobody shares ${empty.what || "one expense"}, so it is left out.` : ""}</ErrorNote>
      {r && (
        <Panel title="Settle up" out>
          <div className="grid gap-3">
            <p className="text-muted">Total spent: <b>{money(r.total)}</b></p>
            {r.pays.length ? r.pays.map((p, i) => <p key={i} className="nx-item"><b>{p.from}</b> pays <b>{p.to}</b> <b className="float-right tabular-nums">{money(p.amount)}</b></p>) : <p className="nx-big">All square</p>}
            <table className="qt-table w-full text-left text-sm"><thead><tr><th className="py-1.5">Person</th><th>Balance</th></tr></thead><tbody>{r.balance.map((b) => <tr key={b.name}><td className="py-1.5">{b.name}</td><td className="tabular-nums">{b.amount > 0 ? `gets back ${money(b.amount)}` : b.amount < 0 ? `owes ${money(-b.amount)}` : "even"}</td></tr>)}</tbody></table>
            <CopyButton text={r.pays.map((p) => `${p.from} pays ${p.to} ${money(p.amount)}`).join("\n")} />
          </div>
        </Panel>
      )}
    </>
  );
}

function RentReceipt() {
  const [v, setV] = useState({ tenant: "Rahul Sharma", landlord: "Meera Iyer", pan: "", address: "12 Lake Road, Pune 411001", rent: "18000", from: today().slice(0, 7), count: "3", by: "bank transfer" }), f = (k) => ({ value: v[k], set: (x) => setV((o) => ({ ...o, [k]: x })) });
  const [months, error] = attempt(() => { if (!(Number(v.rent) > 0)) throw new Error("Enter the monthly rent."); return N.rentMonths(v.from, whole(v.count, 1, 24)); });
  const words = numberToWords(v.rent, { system: "indian", currency: "inr" }), amount = Number(v.rent).toLocaleString("en-IN");
  const say = words.ok ? words.text : "";
  return (
    <>
      <div className="nx-ask"><Text label="Tenant" {...f("tenant")} /><Text label="Landlord" {...f("landlord")} /><Text label="Landlord's PAN (optional)" {...f("pan")} /><Text label="Address of the home" {...f("address")} /><Text label="Rent for a month (₹)" type="number" min="1" {...f("rent")} /><Pick label="Paid by" {...f("by")} options={["bank transfer", "UPI", "cash", "cheque"].map((x) => [x, x])} /><Text label="First month" type="month" {...f("from")} /><Text label="How many receipts" type="number" min="1" max="24" {...f("count")} /></div>
      <ErrorNote>{error}</ErrorNote>
      {months && <Sheet><div className="cols">{months.map((m, i) => (
        <div key={m.from} className="keep" style={{ border: "1.5px solid #333", padding: 18 }}>
          <h3>Rent receipt</h3>
          <p style={{ display: "flex", justifyContent: "space-between" }}><span>No. {i + 1}</span><span>Date: ______________</span></p>
          <p>Received from <b>{v.tenant}</b> the sum of <b>₹{amount}</b>{say && ` (${say})`} by {v.by}, as rent for <b>{m.name}</b> ({niceDay(m.from, false)} to {niceDay(m.to, false)}) for the home at <b>{v.address}</b>.</p>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "end", marginTop: 22 }}><span>Landlord: <b>{v.landlord}</b>{v.pan && <><br />PAN: <b>{v.pan.toUpperCase()}</b></>}</span><span style={{ border: "1px dashed #777", width: 70, height: 56, fontSize: 10, textAlign: "center", paddingTop: 18, color: "#777" }}>Revenue stamp</span><span>______________________<br />Landlord's signature</span></div>
        </div>
      ))}</div></Sheet>}
      <p className="text-muted text-xs">Only make receipts for rent that was really paid. The landlord has to sign each one.</p>
    </>
  );
}

function Bingo() {
  const [kind, setKind] = useState("numbers"), [text, setText] = useState("Sun\nMoon\nStar\nPlanet\nComet\nOrbit\nGalaxy\nRocket\nMars\nVenus\nEarth\nSaturn\nJupiter\nNeptune\nUranus\nMercury\nAsteroid\nMeteor\nEclipse\nGravity\nTelescope\nAstronaut\nSatellite\nCrater\nNebula\nCosmos"), [title, setTitle] = useState("Bingo"), [count, setCount] = useState(8), [seed, setSeed] = useState(1);
  const words = uniq(lines(text)), n = whole(count, 1, 100), ok = kind === "numbers" || words.length >= 24;
  const cards = useMemo(() => (ok ? N.bingoCards({ words: kind === "words" ? words : null, count: n, seed }) : []), [ok, kind, text, n, seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const calls = kind === "words" ? words : Array.from({ length: 75 }, (_, i) => `${"BINGO"[Math.floor(i / 15)]}${i + 1}`);
  const pages = Array.from({ length: Math.ceil(cards.length / 4) }, (_, i) => cards.slice(i * 4, i * 4 + 4));
  return (
    <>
      <div className="nx-ask"><Pick label="Cards with" value={kind} set={setKind} options={[["numbers", "Numbers 1 to 75"], ["words", "My own words"]]} /><Text label="Title" value={title} set={setTitle} /><Text label="Number of cards" type="number" min="1" max="100" value={count} set={setCount} />{kind === "words" && <div className="nx-wide"><Area label={`Words, one on each line (${words.length}, at least 24)`} value={text} set={setText} /></div>}</div>
      {!ok ? <ErrorNote>Add {24 - words.length} more word{words.length === 23 ? "" : "s"}. A card has 24 squares and a middle one that is open.</ErrorNote> : (
        <Sheet extra={<Again onClick={() => setSeed((s) => s + 1)}>New cards</Again>}>
          {pages.map((p, i) => <div key={i} className="page cols" style={{ gridTemplateColumns: "1fr 1fr" }}>{p.map((c, j) => <table key={j} className={`bingo keep ${kind === "words" ? "words" : ""}`}><thead><tr><th colSpan={5}>{title || "Bingo"}</th></tr>{kind === "numbers" && <tr>{[..."BINGO"].map((x) => <th key={x}>{x}</th>)}</tr>}</thead><tbody>{[0, 1, 2, 3, 4].map((r) => <tr key={r}>{c.slice(r * 5, r * 5 + 5).map((x, k) => <td key={k}>{x ?? "★"}</td>)}</tr>)}</tbody></table>)}</div>)}
          <div className="page"><h3>Call list</h3><div className="cols" style={{ gridTemplateColumns: "repeat(5,1fr)", gap: 6 }}>{calls.map((c) => <span key={c}>☐ {c}</span>)}</div></div>
        </Sheet>
      )}
    </>
  );
}

function WordSearch() {
  const [text, setText] = useState("planet\ncomet\nrocket\ngalaxy\norbit\nstar\nmoon\neclipse\ngravity"), [title, setTitle] = useState("Space word search"), [size, setSize] = useState("12"), [level, setLevel] = useState("medium"), [seed, setSeed] = useState(1);
  const words = uniq(lines(text)).slice(0, 40), w = useMemo(() => N.wordSearch(words, +size, level, seed), [text, size, level, seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const hits = new Set(w.placed.flatMap((p) => p.cells.map(String)));
  const Grid = ({ show }) => <table className="ws"><tbody>{w.grid.map((r, y) => <tr key={y}>{r.map((c, x) => <td key={x} className={show && hits.has(`${x},${y}`) ? "hit" : undefined}>{c}</td>)}</tr>)}</tbody></table>;
  return (
    <>
      <div className="nx-ask"><Area label="Words, one on each line" hint="Up to 40" value={text} set={setText} /><div className="grid gap-3"><Text label="Title" value={title} set={setTitle} /><Pick label="Grid" value={size} set={setSize} options={[8, 10, 12, 15, 18, 20].map((n) => [`${n}`, `${n} × ${n}`])} /><Pick label="Level" value={level} set={setLevel} options={[["easy", "Easy: across and down"], ["medium", "Medium: slanted too"], ["hard", "Hard: backwards too"]]} /></div></div>
      <ErrorNote>{!words.length ? "Add some words." : w.left.length ? `No room for: ${w.left.join(", ")}. Choose a larger grid or shuffle.` : ""}</ErrorNote>
      {w.placed.length > 0 && <Sheet extra={<Again onClick={() => setSeed((s) => s + 1)}>Shuffle</Again>}><div className="page"><h3>{title}</h3><Grid /><div className="cols" style={{ gridTemplateColumns: "repeat(4,1fr)", gap: 6 }}>{w.placed.map((p) => p.word).sort().map((x) => <span key={x}>☐ {x}</span>)}</div></div><div className="page"><h3>Answers</h3><Grid show /></div></Sheet>}
    </>
  );
}

function MathsSheet() {
  const [ops, setOps] = useState(["+", "−"]), [max, setMax] = useState("20"), [count, setCount] = useState("30"), [title, setTitle] = useState("Maths practice"), [seed, setSeed] = useState(1);
  const q = ops.length ? N.mathsSheet({ ops, max: +max, count: +count, seed }) : [];
  const grid = { gridTemplateColumns: "repeat(3,1fr)", gap: "16px 24px", fontSize: 18 };
  return (
    <>
      <div className="nx-ask"><fieldset><legend className="mb-1.5 text-sm font-semibold">Kinds of sum</legend><div className="nx-checks">{[["+", "Add"], ["−", "Take away"], ["×", "Multiply"], ["÷", "Divide"]].map(([o, l]) => <Toggle key={o} checked={ops.includes(o)} onChange={(on) => setOps((x) => (on ? [...x, o] : x.filter((y) => y !== o)))}>{o} {l}</Toggle>)}</div></fieldset><Pick label="Largest number" value={max} set={setMax} options={["10", "20", "50", "100", "1000"].map((x) => [x, x])} /><Pick label="Questions" value={count} set={setCount} options={["15", "30", "45", "60"].map((x) => [x, x])} /><Text label="Title" value={title} set={setTitle} /></div>
      {!q.length ? <ErrorNote>Tick at least one kind of sum.</ErrorNote> : <Sheet extra={<Again onClick={() => setSeed((s) => s + 1)}>New questions</Again>}><div className="page"><h3>{title}</h3><p>Name: ______________________ Date: ______________ Score: ____ / {q.length}</p><br /><div className="cols" style={grid}>{q.map((x, i) => <span key={i} className="keep"><span className="muted">{i + 1}.</span> {x.a} {x.op} {x.b} = ____</span>)}</div></div><div className="page"><h3>Answers</h3><div className="cols" style={{ ...grid, gap: "8px 24px", fontSize: 14 }}>{q.map((x, i) => <span key={i}>{i + 1}. {x.a} {x.op} {x.b} = <b>{x.answer}</b></span>)}</div></div></Sheet>}
    </>
  );
}

function Handwriting() {
  const [text, setText] = useState("The quick brown fox\njumps over the lazy dog"), [mm, setMm] = useState("12"), [font, setFont] = useState("print"), [mode, setMode] = useState("grey"), [blank, setBlank] = useState(true), [page, setPage] = useState("A4");
  const [W, H] = SIZE[page], h = +mm, words = lines(text), rows = [], step = h * 1.55;
  // Each line of text is followed by an empty one to try alone, over and over to the end of the page.
  for (let y = 14, i = 0; y + h * 1.3 < H - 10 && words.length; y += step, i++) rows.push({ y, text: blank ? (i % 2 ? "" : words[(i / 2) % words.length]) : words[i % words.length] });
  const family = font === "print" ? "'Comic Sans MS','Comic Neue','Chalkboard SE',sans-serif" : "'Segoe Script','Brush Script MT','Snell Roundhand',cursive";
  const longest = Math.max(1, ...words.map((w) => w.length)), tight = longest * h * 0.62 > W - 24;
  return (
    <>
      <div className="nx-ask"><Area label="What to write, one line at a time" value={text} set={setText} /><div className="grid gap-3"><Pick label="Letter size" value={mm} set={setMm} options={[["18", "Large (first letters)"], ["12", "Medium"], ["8", "Small"]]} /><Pick label="Style" value={font} set={setFont} options={[["print", "Printed letters"], ["cursive", "Joined letters"]]} /><Pick label="Letters shown" value={mode} set={setMode} options={[["grey", "Light grey"], ["outline", "Dotted outline"]]} /><Pick label="Paper" value={page} set={setPage} options={PAGES} /><Toggle checked={blank} onChange={setBlank}>An empty line after each one</Toggle></div></div>
      {tight && <p className="text-muted text-sm">The longest line is squeezed to fit. Use shorter lines or smaller letters.</p>}
      {!words.length ? <ErrorNote>Type something to trace.</ErrorNote> : <Sheet page={page} full><svg viewBox={`0 0 ${W} ${H}`}>{rows.map((r) => <g key={r.y}><line x1="10" x2={W - 10} y1={r.y} y2={r.y} stroke="#93c5fd" strokeWidth=".25" /><line x1="10" x2={W - 10} y1={r.y + h * 0.5} y2={r.y + h * 0.5} stroke="#93c5fd" strokeWidth=".25" strokeDasharray="1.5 1.5" /><line x1="10" x2={W - 10} y1={r.y + h} y2={r.y + h} stroke="#ef4444" strokeWidth=".3" />{r.text && <text x="12" y={r.y + h} fontFamily={family} fontSize={h * 1.33} fill={mode === "grey" ? "#c4c8d0" : "none"} stroke={mode === "outline" ? "#666" : "none"} strokeWidth=".3" strokeDasharray=".6 .6" {...(r.text.length * h * 0.62 > W - 24 && { textLength: W - 24, lengthAdjust: "spacingAndGlyphs" })}>{r.text}</text>}</g>)}</svg></Sheet>}
    </>
  );
}

function GraphPaper() {
  const [kind, setKind] = useState("square"), [gap, setGap] = useState("5"), [page, setPage] = useState("A4"), [tone, setTone] = useState("#7aa5d8");
  const [W, H] = SIZE[page], p = N.paper(kind, W, H, +gap);
  return (
    <>
      <div className="nx-ask"><Pick label="Paper" value={kind} set={setKind} options={[["square", "Squared"], ["dots", "Dotted"], ["isometric", "Isometric"], ["lined", "Lined"], ["music", "Music"]]} /><Pick label="Spacing" value={gap} set={setGap} options={[["2", "2 mm"], ["5", "5 mm"], ["6.35", "¼ inch"], ["7", "7 mm"], ["8", "8 mm"], ["10", "10 mm"], ["12.7", "½ inch"]]} /><Pick label="Page" value={page} set={setPage} options={PAGES} /><Field label="Colour"><input type="color" className="input h-11" value={tone} onChange={(e) => setTone(e.target.value)} /></Field></div>
      <Sheet page={page} full><svg viewBox={`0 0 ${W} ${H}`}><path d={p.L.filter((l) => !l[4]).map(([a, b, c, d]) => `M${a.toFixed(2)} ${b.toFixed(2)}L${c.toFixed(2)} ${d.toFixed(2)}`).join("")} stroke={tone} strokeWidth=".15" fill="none" /><path d={p.L.filter((l) => l[4]).map(([a, b, c, d]) => `M${a.toFixed(2)} ${b.toFixed(2)}L${c.toFixed(2)} ${d.toFixed(2)}`).join("")} stroke={tone} strokeWidth=".35" fill="none" />{p.dots.length > 0 && <path d={p.dots.map(([x, y]) => `M${x.toFixed(2)} ${y.toFixed(2)}h0`).join("")} stroke={tone} strokeWidth=".6" strokeLinecap="round" />}</svg></Sheet>
      <p className="text-muted text-sm">Print at 100 percent, or Actual size, so the spacing comes out right.</p>
    </>
  );
}

function Teleprompter() {
  const [text, setText] = useState("Hello, and welcome.\n\nToday I want to show you something small that saves me an hour every week.\n\nLook at the camera, breathe, and let the words come to you. If you stumble, pause, smile and carry on.\n\nThank you for watching."), [wpm, setWpm] = useState(130), [size, setSize] = useState(44), [flip, setFlip] = useState(false), [run, setRun] = useState(false);
  const box = useRef(null), inner = useRef(null), y = useRef(0), sec = N.readSeconds(text, wpm);
  useEffect(() => {
    if (!run) return undefined;
    let frame, last = performance.now();
    const tick = (now) => {
      const el = inner.current; if (!el) return;
      const pad = parseFloat(getComputedStyle(el).paddingTop) + parseFloat(getComputedStyle(el).paddingBottom), length = Math.max(1, el.offsetHeight - pad);
      y.current += (length / Math.max(1, sec)) * ((now - last) / 1000); last = now;
      el.style.transform = `translateY(${-y.current}px)${flip ? " scaleX(-1)" : ""}`;
      if (y.current >= length) { setRun(false); return; }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [run, sec, flip]);
  const back = () => { y.current = 0; if (inner.current) inner.current.style.transform = flip ? "scaleX(-1)" : "none"; };
  useEffect(() => { if (inner.current) inner.current.style.transform = `translateY(${-y.current}px)${flip ? " scaleX(-1)" : ""}`; }, [flip]);
  const toggle = () => { if (!run && inner.current && y.current >= inner.current.offsetHeight - 368) back(); setRun(!run); };
  useEffect(() => {
    const key = (e) => { if (e.code === "Space" && !/INPUT|TEXTAREA|SELECT|BUTTON/.test(e.target.tagName)) { e.preventDefault(); toggle(); } };
    addEventListener("keydown", key); return () => removeEventListener("keydown", key);
  });
  return (
    <>
      <Area label="Your script" value={text} set={(v) => { setText(v); setRun(false); back(); }} />
      <div className="nx-ask"><Field label={`Speed: ${wpm} words a minute`}><input type="range" className="w-full accent-[var(--tool)]" min="60" max="260" step="5" value={wpm} onChange={(e) => setWpm(+e.target.value)} /></Field><Field label={`Text size: ${size}`}><input type="range" className="w-full accent-[var(--tool)]" min="20" max="110" value={size} onChange={(e) => setSize(+e.target.value)} /></Field><Toggle checked={flip} onChange={setFlip}>Mirror for teleprompter glass</Toggle></div>
      <div className="nx-actions"><button type="button" className="btn btn-primary" onClick={toggle}>{run ? "Pause" : "Start"}</button><button type="button" className="btn btn-soft" onClick={() => { setRun(false); back(); }}>Back to the top</button><button type="button" className="btn btn-soft" onClick={() => box.current?.requestFullscreen?.()}>Full screen</button><span className="text-muted self-center text-sm">About {Math.floor(sec / 60)} min {Math.round(sec % 60)} s</span></div>
      <div ref={box} className="nx-prompt" onClick={toggle}><div ref={inner} style={{ fontSize: size }}>{text}</div></div>
    </>
  );
}

function WifiCard() {
  const [name, setName] = useState(""), [pass, setPass] = useState(""), [type, setType] = useState("WPA"), [hidden, setHidden] = useState(false), [show, setShow] = useState(true), [title, setTitle] = useState("Welcome! Join our Wi-Fi"), [pic, setPic] = useState("");
  const error = !name ? "Type the network name to make the card." : type !== "nopass" && !pass ? "Type the password." : type === "WPA" && pass.length < 8 ? "A WPA password has at least 8 characters." : "";
  useEffect(() => {
    let gone = false; setPic("");
    if (error) return undefined;
    const c = document.createElement("canvas");
    drawQr(c, N.wifiText({ name, password: pass, type, hidden }), { size: 600, level: "M" }).then((ok) => { if (!gone) setPic(ok ? c.toDataURL("image/png") : ""); });
    return () => { gone = true; };
  }, [name, pass, type, hidden, error]);
  return (
    <>
      <div className="nx-ask"><Text label="Network name" value={name} set={setName} autoComplete="off" /><Pick label="Security" value={type} set={setType} options={[["WPA", "WPA, WPA2 or WPA3"], ["WEP", "WEP (old)"], ["nopass", "None, open network"]]} />{type !== "nopass" && <Text label="Password" value={pass} set={setPass} autoComplete="off" spellCheck={false} />}<Text label="Heading" value={title} set={setTitle} /><div className="grid gap-2"><Toggle checked={show} onChange={setShow}>Print the password too</Toggle><Toggle checked={hidden} onChange={setHidden}>The network is hidden</Toggle></div></div>
      {error ? <p className="qt-wait">{error}</p> : pic && <Sheet><div className="keep" style={{ maxWidth: 380, margin: "auto", border: "2px solid #111", borderRadius: 18, padding: 24, textAlign: "center" }}><h3 style={{ fontSize: 24 }}>{title}</h3><img src={pic} alt="QR code that joins the Wi-Fi network" style={{ width: "100%", maxWidth: 260, margin: "0 auto", display: "block" }} /><p style={{ margin: "8px 0" }}>Point your camera at the code and tap Join.</p><p style={{ margin: 0, fontSize: 17, overflowWrap: "anywhere" }}>Network: <b>{name}</b>{show && type !== "nopass" && <><br />Password: <b style={{ fontFamily: "monospace" }}>{pass}</b></>}</p></div></Sheet>}
    </>
  );
}

function Ruler() {
  const [px, setPx] = useState(323.5), [unit, setUnit] = useState("cm");
  useEffect(() => { try { const k = Number(localStorage.getItem("qt-ruler")); if (k > 150 && k < 900) setPx(k); } catch { /* no storage: it starts at the usual size */ } }, []);
  const change = (v) => { setPx(v); try { localStorage.setItem("qt-ruler", String(v)); } catch { /* works for this visit */ } };
  const mm = px / 85.6, n = unit === "cm" ? 300 : 12 * 16, gap = unit === "cm" ? mm : (mm * 25.4) / 16, big = unit === "cm" ? 10 : 16, mid = unit === "cm" ? 5 : 8;
  return (
    <>
      <div className="grid gap-3"><p className="font-semibold">1. Hold a bank card against this outline and move the slider until they match.</p><div style={{ overflowX: "auto" }}><div className="nx-bank" style={{ width: px, height: (px * 53.98) / 85.6 }} /></div>
        <div className="nx-row"><button type="button" className="btn btn-soft" aria-label="Smaller" onClick={() => change(Math.max(160, px - 0.5))}>−</button><input type="range" aria-label="Card width on screen" className="min-w-0 flex-1 accent-[var(--tool)]" min="160" max="800" step="0.5" value={px} onChange={(e) => change(+e.target.value)} /><button type="button" className="btn btn-soft" aria-label="Larger" onClick={() => change(Math.min(800, px + 0.5))}>+</button></div></div>
      <div className="nx-row"><p className="flex-1 font-semibold">2. Measure along the ruler.</p><Pick label="Units" value={unit} set={setUnit} options={[["cm", "Centimetres"], ["in", "Inches"]]} /></div>
      <div className="nx-ruler"><svg width={n * gap + 24} height="90" role="img" aria-label={`A ruler in ${unit}`}>{Array.from({ length: n + 1 }, (_, i) => { const x = 10 + i * gap; return <g key={i}><line x1={x} x2={x} y1="0" y2={i % big === 0 ? 44 : i % mid === 0 ? 32 : i % 2 === 0 || unit === "cm" ? 20 : 12} stroke="#111" strokeWidth={i % big === 0 ? 1.5 : 1} />{i % big === 0 && <text x={x} y="62" textAnchor="middle" fontSize="14" fontWeight="700" fill="#111">{i / big}</text>}</g>; })}<text x="10" y="82" fontSize="11" fill="#555">{unit}</text></svg></div>
      <p className="text-muted text-sm">Zooming the page or moving it to another screen changes the size, so match the card again after that.</p>
    </>
  );
}

function Packing() {
  const [v, setV] = useState({ days: 7, weather: "mild", kind: [], abroad: true, baby: false, laundry: false }), [done, setDone] = useState([]), [own, setOwn] = useState(""), [mine, setMine] = useState([]);
  const put = (x) => setV((o) => ({ ...o, ...x })), groups = [...N.packingList({ ...v, days: whole(v.days, 1, 60) }), ...(mine.length ? [{ title: "Your own", items: mine }] : [])], bare = (x) => x.replace(/ × \d+$/, ""), all = groups.flatMap((g) => g.items), packed = all.filter((x) => done.includes(bare(x))).length;
  return (
    <>
      <div className="nx-ask"><Text label="Days away" type="number" min="1" max="60" value={v.days} set={(x) => put({ days: x })} /><Pick label="Weather" value={v.weather} set={(x) => put({ weather: x })} options={[["mild", "Mild"], ["hot", "Hot"], ["cold", "Cold"], ["rain", "Wet"]]} /><fieldset><legend className="mb-1.5 text-sm font-semibold">This trip has</legend><div className="nx-checks">{[["beach", "Beach"], ["hike", "Hiking"], ["work", "Work"]].map(([k, l]) => <Toggle key={k} checked={v.kind.includes(k)} onChange={(on) => put({ kind: on ? [...v.kind, k] : v.kind.filter((x) => x !== k) })}>{l}</Toggle>)}<Toggle checked={v.abroad} onChange={(x) => put({ abroad: x })}>Another country</Toggle><Toggle checked={v.baby} onChange={(x) => put({ baby: x })}>A baby</Toggle><Toggle checked={v.laundry} onChange={(x) => put({ laundry: x })}>I can wash clothes</Toggle></div></fieldset></div>
      <form className="nx-row" onSubmit={(e) => { e.preventDefault(); if (own.trim()) { setMine((l) => uniq([...l, own.trim()])); setOwn(""); } }}><Text label="Add your own" value={own} set={setOwn} /><button type="submit" className="btn btn-soft">Add</button></form>
      <div className="nx-meter"><i style={{ width: `${(packed / all.length) * 100}%` }} /></div><p className="text-muted text-sm">{packed} of {all.length} packed</p>
      <div className="nx-cards">{groups.map((g) => <div key={g.title} className="nx-item grid content-start gap-2"><b>{g.title}</b>{g.items.map((x) => <Toggle key={bare(x)} checked={done.includes(bare(x))} onChange={(on) => setDone((l) => (on ? [...l, bare(x)] : l.filter((y) => y !== bare(x))))}>{x}</Toggle>)}</div>)}</div>
      <Sheet extra={<CopyButton label="Copy the list" text={groups.map((g) => `${g.title}\n${g.items.map((x) => `- ${x}`).join("\n")}`).join("\n\n")} />}><h3>Packing list</h3><div style={{ columns: 2 }}>{groups.map((g) => <div key={g.title} className="keep" style={{ marginBottom: 14 }}><b>{g.title}</b>{g.items.map((x) => <div key={x}>{done.includes(bare(x)) ? "☑" : "☐"} {x}</div>)}</div>)}</div></Sheet>
    </>
  );
}

function Raffle() {
  const [title, setTitle] = useState("School Summer Raffle"), [prize, setPrize] = useState("First prize: a new bicycle"), [price, setPrice] = useState("$2"), [when, setWhen] = useState("Draw: 20 June, 4 pm, main hall"), [from, setFrom] = useState(1), [count, setCount] = useState(40), [tone, setTone] = useState("#be185d");
  const a = whole(from, 0, 999999), n = whole(count, 1, 500), wide = Math.max(3, String(a + n - 1).length), no = (i) => String(a + i).padStart(wide, "0");
  return (
    <>
      <div className="nx-ask"><Text label="Event" value={title} set={setTitle} /><Text label="Prize" value={prize} set={setPrize} /><Text label="When and where" value={when} set={setWhen} /><Text label="Price" value={price} set={setPrice} /><Text label="First number" type="number" min="0" value={from} set={setFrom} /><Text label="How many tickets" hint="Up to 500" type="number" min="1" max="500" value={count} set={setCount} /><Field label="Colour"><input type="color" className="input h-11" value={tone} onChange={(e) => setTone(e.target.value)} /></Field></div>
      <Sheet><div>{Array.from({ length: n }, (_, i) => <div key={i} className="keep" style={{ display: "flex", border: "1px dashed #888", marginTop: -1, minHeight: 104 }}><div style={{ width: "34%", borderRight: "1px dashed #888", padding: 9, fontSize: 11 }}><b style={{ color: tone, fontSize: 16 }}>No. {no(i)}</b><div>Name ______________</div><div>Phone _____________</div></div><div style={{ flex: 1, padding: 9, borderLeft: `7px solid ${tone}`, minWidth: 0 }}><div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}><b style={{ fontSize: 16 }}>{title}</b><b style={{ color: tone, fontSize: 18, whiteSpace: "nowrap" }}>No. {no(i)}</b></div><div>{prize}</div><div className="muted">{when}</div><div className="muted">{price && `Ticket ${price}`}</div></div></div>)}</div></Sheet>
    </>
  );
}

function Badges() {
  const [text, setText] = useState("Asha Rao, Speaker\nBen Clark, Volunteer\nChloe Martin, Acme Ltd\nDev Patel"), [event, setEvent] = useState("Community Day"), [tone, setTone] = useState("#0f766e"), [blank, setBlank] = useState(0);
  const people = [...lines(text).slice(0, 400).map((l) => { const [name, ...rest] = l.split(/[,\t]/); return { name: name.trim(), role: rest.map((x) => x.trim()).filter(Boolean).join(", ") }; }), ...Array.from({ length: whole(blank, 0, 50) }, () => ({ name: "", role: "" }))];
  return (
    <>
      <div className="nx-ask"><Area label="People, one on each line" hint="Name, then a role or company after a comma" value={text} set={setText} /><div className="grid gap-3"><Text label="Event" value={event} set={setEvent} /><Text label="Empty badges to fill in by hand" type="number" min="0" max="50" value={blank} set={setBlank} /><Field label="Colour"><input type="color" className="input h-11" value={tone} onChange={(e) => setTone(e.target.value)} /></Field></div></div>
      {!people.length ? <ErrorNote>Add at least one name.</ErrorNote> : <Sheet><div style={{ display: "flex", flexWrap: "wrap" }}>{people.map((p, i) => <div key={i} className="keep" style={{ width: "90mm", height: "55mm", border: "1px dashed #999", display: "flex", flexDirection: "column", margin: "-1px 0 0 -1px", overflow: "hidden", textAlign: "center" }}><div style={{ background: tone, color: "#fff", padding: 7, fontWeight: 700 }}>{event}</div><div style={{ flex: 1, display: "grid", alignContent: "center", padding: "4px 10px" }}><b style={{ fontSize: p.name.length > 22 ? 19 : p.name.length > 14 ? 25 : 32, lineHeight: 1.1, overflowWrap: "anywhere" }}>{p.name || "______________"}</b><span style={{ fontSize: 15, marginTop: 5 }}>{p.role}</span></div></div>)}</div></Sheet>}
    </>
  );
}

function Family() {
  const [up, setUp] = useState("3"), [down, setDown] = useState("2"), [half, setHalf] = useState(false);
  const a = +up, b = +down, r = N.kinship(a, b, half && a > 0 && b > 0), back = N.kinship(b, a, half && a > 0 && b > 0), who = ["You", "Parent", "Grandparent", "Great-grandparent"], rank = (i) => who[i] || `${i - 2}× great-grandparent`;
  const x = (side, i, n) => (n ? 200 + side * (30 + (i / n) * 100) : 200), top = 30, step = 46, h = top + Math.max(a, b) * step + 44;
  const chain = (side, n, tone, end) => Array.from({ length: n }, (_, k) => { const i = k + 1, px = i === 1 ? 200 : x(side, i - 1, n), qx = x(side, i, n); return <g key={i}><line x1={px} y1={top + (i - 1) * step} x2={qx} y2={top + i * step} stroke={tone} strokeWidth="3" /><circle cx={qx} cy={top + i * step} r={i === n ? 13 : 8} fill={tone} />{i === n && <text x={qx} y={top + i * step + 32} textAnchor="middle" fontSize="14" fontWeight="800" fill="currentColor">{end}</text>}</g>; });
  const NUM = Array.from({ length: 8 }, (_, i) => String(i));
  return (
    <>
      <div className="nx-ask"><Pick label="From you up to the shared ancestor" value={up} set={setUp} options={NUM.map((n) => [n, n === "0" ? "0: it is you" : `${n}: your ${rank(+n).toLowerCase()}`])} /><Pick label="From that ancestor down to them" value={down} set={setDown} options={NUM.map((n) => [n, n === "0" ? "0: it is them" : `${n}: their ${rank(+n).toLowerCase()}`])} /><Toggle checked={half} onChange={setHalf}>Only one of the two ancestors is shared (half)</Toggle></div>
      <Panel title="They are your" out>
        <div className="grid gap-3"><p className="nx-big">{r.name}</p>{a + b > 0 && <p>You are their <b>{back.name}</b>.</p>}
          <svg className="nx-tree" viewBox={`0 0 400 ${h}`} role="img" aria-label="Family tree from the shared ancestor">{chain(-1, a, "var(--tool)", "You")}{chain(1, b, "#0ea5e9", "Them")}<circle cx="200" cy={top} r="15" fill="#f59e0b" /><text x="200" y="11" textAnchor="middle" fontSize="12" fontWeight="700" fill="currentColor">{!a && !b ? "You" : !a ? "You" : !b ? "Them" : "Shared ancestor"}</text></svg>
          <p className="text-muted text-sm">On average you share about {Number((r.share * 100).toPrecision(3))}% of your DNA.</p></div>
      </Panel>
    </>
  );
}

export const SCREENS = {
  "schengen-90-180-calculator": Schengen, "round-robin-schedule-maker": RoundRobin, "secret-santa-generator": Santa, "chore-rota-maker": Chores, "staff-rota-maker": Staff, "long-weekend-planner": LongWeekend, "group-expense-settler": Settler, "rent-receipt-generator": RentReceipt, "bingo-card-maker": Bingo, "word-search-maker": WordSearch,
  "maths-worksheet-maker": MathsSheet, "handwriting-sheet-maker": Handwriting, "graph-paper-maker": GraphPaper, teleprompter: Teleprompter, "wifi-card-maker": WifiCard, "online-ruler": Ruler, "packing-list-maker": Packing, "raffle-ticket-maker": Raffle, "name-badge-maker": Badges, "family-relationship-finder": Family,
};
export default function NicheTool({ id }) { const Screen = SCREENS[id]; return <div className="nx"><Screen /></div>; }
