"use client";

import { useEffect, useMemo, useState } from "react";
import { CopyButton, Field, Panel, Segmented } from "../../kit.jsx";
import {
  CITY_ZONES, COOK_VOLUME, COOK_WEIGHT, FUEL_UNITS, INGREDIENTS, OVEN,
  baseConvert, contrastRatio, cookConvert, fromRoman, fuelConvert, numberToWords, offsetLabel, parseColor, rgbToCmyk, rgbToHex, rgbToHsl, toRoman, wallToInstant, zoneOffset,
} from "@/lib/qubit/convert.js";

// Conversion tools. Everything is worked out in this browser from what you type: nothing is sent or saved.

function Row({ k, v, copy }) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-[var(--line)] py-2 text-sm last:border-0">
      <span className="text-muted font-semibold">{k}</span>
      <span className="flex min-w-0 items-center gap-2">
        <span className="break-all font-mono font-semibold">{v}</span>
        {copy && <CopyButton text={String(copy === true ? v : copy)} />}
      </span>
    </li>
  );
}
function Empty({ children }) {
  return <p className="text-muted card p-5 text-sm">{children}</p>;
}
const Note = ({ children }) => <p className="text-muted text-xs">{children}</p>;
const trim = (n, d = 6) => (Number.isFinite(n) ? String(Number(n.toFixed(Math.abs(n) < 1 && n !== 0 ? d + 3 : d))) : "");
const parseNum = (s) => (String(s).trim() === "" ? NaN : Number(String(s).replace(/,/g, "")));

// ======================================================================================================
// Number base converter
// ======================================================================================================
const BASES = [[2, "Binary (base 2)"], [8, "Octal (base 8)"], [10, "Decimal (base 10)"], [16, "Hexadecimal (base 16)"], [32, "Base 32"], [36, "Base 36"]];
const ALL_BASES = Array.from({ length: 35 }, (_, i) => i + 2);

export function NumberBase() {
  const [text, setText] = useState("255");
  const [from, setFrom] = useState(10);
  const [custom, setCustom] = useState(7);
  const res = useMemo(() => {
    const first = baseConvert(text, from, 10);
    if (!first.ok) return first;
    return { ...first, rows: [...BASES.map(([b, n]) => [n, baseConvert(text, from, b).value]), [`Base ${custom}`, baseConvert(text, from, custom).value]] };
  }, [text, from, custom]);
  return (
    <div className="grid gap-5">
      <Panel title="Number">
        <div className="grid gap-4 sm:grid-cols-[1fr_minmax(0,14rem)]">
          <Field label="Write the number" hint="Whole numbers of any size. Use letters a to z for digits above 9. A 0x, 0b or 0o start is fine.">
            <input className="input w-full font-mono" value={text} spellCheck={false} autoComplete="off" onChange={(e) => setText(e.target.value)} />
          </Field>
          <Field label="It is written in">
            <select className="input w-full" value={from} onChange={(e) => setFrom(Number(e.target.value))}>
              {ALL_BASES.map((b) => <option key={b} value={b}>{BASES.find((x) => x[0] === b)?.[1] || `Base ${b}`}</option>)}
            </select>
          </Field>
        </div>
        <div className="mt-4 max-w-[14rem]">
          <Field label="Your own base for the last line">
            <select className="input w-full" value={custom} onChange={(e) => setCustom(Number(e.target.value))}>{ALL_BASES.map((b) => <option key={b} value={b}>Base {b}</option>)}</select>
          </Field>
        </div>
      </Panel>
      {!res.ok ? <Empty>{res.error || "Type a number to convert it."}</Empty> : (
        <Panel title="Same number in other bases" out><ul>{res.rows.map(([k, v]) => <Row key={k} k={k} v={v} copy />)}</ul></Panel>
      )}
    </div>
  );
}

// ======================================================================================================
// Roman numerals
// ======================================================================================================
const SYMBOLS = [["I", 1], ["V", 5], ["X", 10], ["L", 50], ["C", 100], ["D", 500], ["M", 1000]];

export function RomanNumerals() {
  const [num, setNum] = useState("2025");
  const [rom, setRom] = useState("");
  const n = /^\d+$/.test(num.trim()) ? Number(num) : NaN;
  const r = toRoman(n);
  const back = rom.trim() ? fromRoman(rom) : undefined;
  return (
    <div className="grid gap-5">
      <Panel title="Number to Roman numeral">
        <Field label="Number (1 to 3999)"><input className="input w-full sm:max-w-xs" inputMode="numeric" value={num} onChange={(e) => setNum(e.target.value)} /></Field>
        <p className="mt-4 flex flex-wrap items-center gap-3 text-3xl font-extrabold" style={{ color: "var(--tool)" }} aria-live="polite">
          {r ? <>{r} <CopyButton text={r} /></> : <span className="text-muted text-sm font-medium">{num.trim() ? "Roman numerals cover 1 to 3999." : "Type a number."}</span>}
        </p>
      </Panel>
      <Panel title="Roman numeral to number">
        <Field label="Roman numeral"><input className="input w-full font-mono uppercase sm:max-w-xs" value={rom} spellCheck={false} autoComplete="off" onChange={(e) => setRom(e.target.value)} /></Field>
        <p className="mt-4 text-3xl font-extrabold" style={{ color: "var(--tool)" }} aria-live="polite">
          {back === undefined ? <span className="text-muted text-sm font-medium">Type a numeral such as MCMXCIV.</span> : back === null ? <span className="text-muted text-sm font-medium">That is not a standard Roman numeral (for example IIII should be IV).</span> : back}
        </p>
      </Panel>
      <Panel title="Symbols">
        <ul className="grid grid-cols-2 gap-x-6 sm:grid-cols-4">{SYMBOLS.map(([s, v]) => <li key={s} className="flex justify-between border-b border-[var(--line)] py-1.5 text-sm"><b>{s}</b><span>{v}</span></li>)}</ul>
        <Note>Write a smaller symbol before a larger one to subtract it: IV is 4, IX is 9, XL is 40, XC is 90, CD is 400, CM is 900.</Note>
      </Panel>
    </div>
  );
}

// ======================================================================================================
// Number to words
// ======================================================================================================
export function NumberToWords() {
  const [text, setText] = useState("1234567");
  const [system, setSystem] = useState("indian");
  const [mode, setMode] = useState("plain");
  const res = numberToWords(text, { system, currency: mode === "plain" ? "" : mode });
  return (
    <div className="grid gap-5">
      <Panel title="Number">
        <Field label="Type a number" hint="Commas are fine. Up to 21 digits, with a decimal point if you like."><input className="input w-full font-mono" inputMode="decimal" value={text} autoComplete="off" onChange={(e) => setText(e.target.value)} /></Field>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Grouping"><Segmented value={system} onChange={setSystem} label="Number system" options={[{ value: "indian", label: "Lakh and crore" }, { value: "intl", label: "Million and billion" }]} /></Field>
          <Field label="Write as"><Segmented value={mode} onChange={setMode} label="Write as" options={[{ value: "plain", label: "Plain number" }, { value: "inr", label: "Rupees" }, { value: "usd", label: "Dollars" }, { value: "gbp", label: "Pounds" }]} /></Field>
        </div>
      </Panel>
      {!res.ok ? <Empty>{res.error || "Type a number to see it in words."}</Empty> : (
        <section className="qt-out qt-slip p-5" aria-live="polite">
          <p className="text-xl font-extrabold leading-snug sm:text-2xl" style={{ color: "var(--tool)" }}>{res.text}</p>
          <div className="mt-3"><CopyButton text={res.text} /></div>
          <Note>Amounts in words, like those on a cheque, are rounded down to two decimal places.</Note>
        </section>
      )}
    </div>
  );
}

// ======================================================================================================
// Colour converter
// ======================================================================================================
export function ColorConverter() {
  const [text, setText] = useState("#2563EB");
  const rgb = parseColor(text);
  const hsl = rgb && rgbToHsl(rgb), cmyk = rgb && rgbToCmyk(rgb), hex = rgb && rgbToHex(rgb);
  const white = rgb && contrastRatio(rgb, { r: 255, g: 255, b: 255 }), black = rgb && contrastRatio(rgb, { r: 0, g: 0, b: 0 });
  const grade = (c) => (c >= 7 ? "AAA" : c >= 4.5 ? "AA" : c >= 3 ? "AA large text only" : "Fails");
  return (
    <div className="grid gap-5">
      <Panel title="Colour">
        <div className="flex flex-wrap items-end gap-4">
          <div className="min-w-[14rem] flex-1">
            <Field label="Type a colour" hint="HEX such as #2563EB or #26e, rgb(37, 99, 235) or hsl(221, 83%, 53%).">
              <input className="input w-full font-mono" value={text} spellCheck={false} autoComplete="off" onChange={(e) => setText(e.target.value)} />
            </Field>
          </div>
          <label className="grid gap-1.5 text-sm font-semibold">Or pick one
            <input type="color" aria-label="Pick a colour" className="h-11 w-20 cursor-pointer rounded-lg border border-[var(--line)] bg-transparent p-1" value={hex || "#000000"} onChange={(e) => setText(e.target.value)} />
          </label>
        </div>
      </Panel>
      {!rgb ? <Empty>Not a colour I can read yet. Try #2563EB, rgb(37, 99, 235) or hsl(221, 83%, 53%).</Empty> : (
        <>
          <div className="card flex items-center gap-4 p-4">
            <span aria-hidden className="h-20 w-28 shrink-0 rounded-xl border border-[var(--line)]" style={{ background: hex }} />
            <p className="text-2xl font-extrabold" style={{ color: "var(--tool)" }}>{hex}</p>
          </div>
          <Panel title="Formats" out>
            <ul>
              <Row k="HEX" v={hex} copy />
              <Row k="RGB" v={`rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`} copy />
              <Row k="HSL" v={`hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`} copy />
              <Row k="CMYK" v={`cmyk(${cmyk.c}%, ${cmyk.m}%, ${cmyk.y}%, ${cmyk.k}%)`} copy />
            </ul>
            <Note>CMYK here is the simple screen formula. A printer's own colour profile will give slightly different numbers.</Note>
          </Panel>
          <Panel title="Text contrast">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl p-4" style={{ background: hex, color: "#fff" }}><b>White text</b><p className="text-sm">{white.toFixed(2)} : 1 · {grade(white)}</p></div>
              <div className="rounded-xl p-4" style={{ background: hex, color: "#000" }}><b>Black text</b><p className="text-sm">{black.toFixed(2)} : 1 · {grade(black)}</p></div>
            </div>
            <Note>WCAG asks for at least 4.5 : 1 for normal text (AA) and 3 : 1 for large text.</Note>
          </Panel>
        </>
      )}
    </div>
  );
}

// ======================================================================================================
// Fuel economy converter
// ======================================================================================================
export function FuelEconomy() {
  const [value, setValue] = useState("18");
  const [from, setFrom] = useState("kmpl");
  const n = parseNum(value);
  const ok = Number.isFinite(n) && n > 0;
  return (
    <div className="grid gap-5">
      <Panel title="Mileage">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Value"><input className="input w-full" inputMode="decimal" value={value} onChange={(e) => setValue(e.target.value)} /></Field>
          <Field label="Unit"><select className="input w-full" value={from} onChange={(e) => setFrom(e.target.value)}>{FUEL_UNITS.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select></Field>
        </div>
      </Panel>
      {!ok ? <Empty>Type a number greater than zero.</Empty> : (
        <Panel title="The same economy in every unit" out>
          <ul>{FUEL_UNITS.map((u) => { const v = trim(fuelConvert(n, from, u.id), 2); return <Row key={u.id} k={u.name} v={v} copy />; })}</ul>
          <Note>Litres per 100 km goes down as a car gets better; km/l and mpg go up. A US gallon is 3.785 litres and a UK gallon is 4.546 litres.</Note>
        </Panel>
      )}
    </div>
  );
}

// ======================================================================================================
// Cooking converter
// ======================================================================================================
const COOK_UNITS = [...COOK_VOLUME.map((u) => ({ id: u.id, name: u.name, kind: "Volume" })), ...COOK_WEIGHT.map((u) => ({ id: u.id, name: u.name, kind: "Weight" }))];

export function CookingConverter() {
  const [amount, setAmount] = useState("1");
  const [from, setFrom] = useState("cup");
  const [to, setTo] = useState("g");
  const [ing, setIng] = useState("flour");
  const [temp, setTemp] = useState("180");
  const kind = (id) => COOK_UNITS.find((u) => u.id === id)?.kind;
  const mixed = kind(from) !== kind(to);
  const a = parseNum(amount);
  const out = Number.isFinite(a) && a >= 0 ? cookConvert(a, from, to, ing) : null;
  const c = parseNum(temp);
  return (
    <div className="grid gap-5">
      <Panel title="Measure">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Amount"><input className="input w-full" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} /></Field>
          <Field label="From"><select className="input w-full" value={from} onChange={(e) => setFrom(e.target.value)}>{COOK_UNITS.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select></Field>
          <Field label="To"><select className="input w-full" value={to} onChange={(e) => setTo(e.target.value)}>{COOK_UNITS.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select></Field>
        </div>
        {mixed && (
          <div className="mt-4 max-w-sm">
            <Field label="Ingredient" hint="Going between cups and grams depends on what you are measuring."><select className="input w-full" value={ing} onChange={(e) => setIng(e.target.value)}>{INGREDIENTS.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}</select></Field>
          </div>
        )}
        <p className="mt-4 text-2xl font-extrabold" style={{ color: "var(--tool)" }} aria-live="polite">
          {out == null ? <span className="text-muted text-sm font-medium">Type an amount.</span> : <>{trim(out, 3)} {COOK_UNITS.find((u) => u.id === to).name.split(" (")[0].toLowerCase()}</>}
        </p>
        {mixed && <Note>Weights per cup are typical values. Flour especially changes with how you scoop, so weigh it when a recipe needs to be exact.</Note>}
      </Panel>
      <Panel title="Oven temperature">
        <div className="max-w-xs"><Field label="Degrees Celsius"><input className="input w-full" inputMode="decimal" value={temp} onChange={(e) => setTemp(e.target.value)} /></Field></div>
        <p className="mt-3 text-lg font-bold" style={{ color: "var(--tool)" }} aria-live="polite">{Number.isFinite(c) ? `${trim(c, 1)} °C = ${trim((c * 9) / 5 + 32, 1)} °F` : ""}</p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[20rem] border-collapse text-left text-sm">
            <thead><tr className="text-muted"><th className="py-1.5 pe-3 font-semibold">Gas mark</th><th className="pe-3 font-semibold">°C</th><th className="pe-3 font-semibold">°F</th><th className="font-semibold">Oven</th></tr></thead>
            <tbody>{OVEN.map((o) => <tr key={o.gas} className="border-t border-[var(--line)]"><td className="py-1.5 pe-3 font-semibold">{o.gas}</td><td className="pe-3">{o.c}</td><td className="pe-3">{o.f}</td><td>{o.feel}</td></tr>)}</tbody>
          </table>
        </div>
        <Note>Gas marks are rounded to the usual recipe values. A fan oven usually needs about 20 °C less.</Note>
      </Panel>
    </div>
  );
}

// ======================================================================================================
// Time zone converter
// ======================================================================================================
const DEFAULT_TARGETS = ["UTC", "America/New_York", "Europe/London", "Asia/Dubai", "Asia/Singapore"];

export function TimeZoneConverter() {
  const [dateStr, setDateStr] = useState("");
  const [timeStr, setTimeStr] = useState("");
  const [zone, setZone] = useState("Asia/Kolkata");
  const [targets, setTargets] = useState(DEFAULT_TARGETS);
  const [deviceZone, setDeviceZone] = useState("");
  const setNow = (z) => {
    const n = new Date();
    const p = {};
    for (const x of new Intl.DateTimeFormat("en-CA", { timeZone: z, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(n)) if (x.type !== "literal") p[x.type] = x.value;
    setDateStr(`${p.year}-${p.month}-${p.day}`);
    setTimeStr(`${p.hour}:${p.minute}`);
  };
  useEffect(() => {
    let z = "Asia/Kolkata";
    try { z = Intl.DateTimeFormat().resolvedOptions().timeZone || z; } catch { /* keep India */ }
    setDeviceZone(z);
    setZone(z);
    setNow(z);
    setTargets(DEFAULT_TARGETS.filter((t) => t !== z));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const zones = useMemo(() => {
    const list = [...CITY_ZONES];
    if (deviceZone && !list.some((c) => c[1] === deviceZone)) list.unshift([`Your device (${deviceZone})`, deviceZone]);
    return list;
  }, [deviceZone]);
  const label = (tz) => zones.find((c) => c[1] === tz)?.[0] || tz;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr), t = /^(\d{2}):(\d{2})$/.exec(timeStr);
  const instant = useMemo(() => {
    if (!m || !t) return null;
    try { const d = wallToInstant(Number(m[1]), Number(m[2]), Number(m[3]), Number(t[1]), Number(t[2]), zone); return Number.isNaN(d.getTime()) ? null : d; } catch { return null; }
  }, [dateStr, timeStr, zone]); // eslint-disable-line react-hooks/exhaustive-deps
  const show = (tz) => {
    const date = instant.toLocaleDateString("en-GB", { timeZone: tz, weekday: "short", day: "numeric", month: "short", year: "numeric" });
    const time = instant.toLocaleTimeString("en-US", { timeZone: tz, hour: "numeric", minute: "2-digit" });
    const dayDiff = Math.round((Date.UTC(...ymdIn(instant, tz)) - Date.UTC(...ymdIn(instant, zone))) / 86400000);
    return { date, time, dayDiff, off: offsetLabel(zoneOffset(instant, tz)) };
  };
  const addable = zones.filter((c) => c[1] !== zone && !targets.includes(c[1]));
  return (
    <div className="grid gap-5">
      <Panel title="Date, time and place">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Date"><input type="date" className="input w-full" value={dateStr} min="1900-01-01" max="2100-12-31" onChange={(e) => setDateStr(e.target.value)} /></Field>
          <Field label="Time"><input type="time" className="input w-full" value={timeStr} onChange={(e) => setTimeStr(e.target.value)} /></Field>
          <Field label="In this place"><select className="input w-full" value={zone} onChange={(e) => setZone(e.target.value)}>{zones.map(([n, z]) => <option key={z} value={z}>{n}</option>)}</select></Field>
        </div>
        <div className="mt-4"><button type="button" className="btn btn-soft btn-sm" onClick={() => setNow(zone)}>Use the time now in this place</button></div>
      </Panel>
      {!instant ? <Empty>Pick a date and a time.</Empty> : (
        <Panel title="The same moment elsewhere" out>
          <ul>
            {targets.map((tz) => {
              const s = show(tz);
              return (
                <li key={tz} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-[var(--line)] py-2.5 text-sm last:border-0">
                  <span><b>{label(tz)}</b> <span className="text-muted text-xs">{s.off}</span></span>
                  <span className="flex items-center gap-3">
                    <span className="text-end"><b className="text-base" style={{ color: "var(--tool)" }}>{s.time}</b><span className="text-muted block text-xs">{s.date}{s.dayDiff ? ` (${s.dayDiff > 0 ? "+" : ""}${s.dayDiff} day${Math.abs(s.dayDiff) > 1 ? "s" : ""})` : ""}</span></span>
                    <button type="button" className="btn btn-ghost btn-sm" aria-label={`Remove ${label(tz)}`} onClick={() => setTargets((l) => l.filter((x) => x !== tz))}>Remove</button>
                  </span>
                </li>
              );
            })}
          </ul>
          {addable.length > 0 && (
            <div className="mt-3 max-w-xs">
              <Field label="Add a place">
                <select className="input w-full" value="" onChange={(e) => e.target.value && setTargets((l) => [...l, e.target.value])}>
                  <option value="">Choose a city…</option>
                  {addable.map(([n, z]) => <option key={z} value={z}>{n}</option>)}
                </select>
              </Field>
            </div>
          )}
          <Note>Daylight saving time is taken from your browser's time zone data, so offsets change with the date you pick.</Note>
        </Panel>
      )}
    </div>
  );
}
function ymdIn(date, tz) {
  const o = {};
  for (const p of new Intl.DateTimeFormat("en-US", { timeZone: tz, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) if (p.type !== "literal") o[p.type] = Number(p.value);
  return [o.year, o.month - 1, o.day];
}
