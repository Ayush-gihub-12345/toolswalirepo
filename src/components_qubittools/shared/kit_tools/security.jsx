"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ADVICE, CWES, EVENTS, HEADERS, OWASP, PORTS, cidr, portCommands } from "@/lib/qubit-kits/cyber.js";
import { makePassword, entropyBits } from "@/lib/qubit/password.js";
import { formatBytes } from "@/lib/qubit/image-math.js";
import { CopyButton, Dropzone, ErrorNote, Field, Panel, Toggle, textareaCls } from "../../kit.jsx";
import { Code, Facts, Num } from "./facts.jsx";

export function Port({ p }) {
  const port = PORTS.find((x) => x.port === p.port);
  return (
    <div className="grid gap-5">
      <Facts rows={[["Port", port.port], ["Protocol", port.proto], ["Service", port.service], ["Range", port.port < 1024 ? "Well-known (0–1023)" : port.port < 49152 ? "Registered (1024–49151)" : "Dynamic"]]} />
      <Panel title="What to do" out><p className="text-sm">{ADVICE[port.advice]}</p></Panel>
      {portCommands(port).map(([title, text]) => <Code key={title} title={title} text={text} />)}
      <p className="text-muted text-xs">Use these on computers you own or are allowed to manage.</p>
    </div>
  );
}

export function WinEvent({ p }) {
  const e = EVENTS.find((x) => x.id === p.id), log = e.id === 7045 ? "System" : "Security";
  return (
    <div className="grid gap-5">
      <Panel title={e.what} out><p className="text-sm">{e.look}</p></Panel>
      <Facts rows={[["Event ID", e.id], ["Log", log]]} />
      <Code title="PowerShell: show the latest 20" text={`Get-WinEvent -FilterHashtable @{LogName='${log}'; Id=${e.id}} -MaxEvents 20 |\n  Format-List TimeCreated, Message`} />
      <Code title="PowerShell: count the last 24 hours" text={`(Get-WinEvent -FilterHashtable @{LogName='${log}'; Id=${e.id}; StartTime=(Get-Date).AddHours(-24)} -ErrorAction SilentlyContinue).Count`} />
    </div>
  );
}

export function Cwe({ p }) {
  const c = CWES.find((x) => x.id === p.id);
  return (
    <div className="grid gap-5">
      <Facts rows={[["Identifier", `CWE-${c.id}`], ["Weakness", c.name]]} />
      <Panel title="How to prevent it" out><p className="text-sm">{c.fix}</p></Panel>
      <p className="text-sm"><a className="qt-link" href={`https://cwe.mitre.org/data/definitions/${c.id}.html`} target="_blank" rel="noreferrer">Full definition on the CWE site</a></p>
    </div>
  );
}
export function Owasp({ p }) {
  const o = OWASP.find((x) => x.code === p.code);
  return (
    <div className="grid gap-5">
      <Facts rows={[["Code", o.code], ["Risk", o.name], ["List", o.list === "api" ? "API Security Top 10, 2023" : "Top 10, 2021"]]} />
      <Panel title="How to reduce it" out><p className="text-sm">{o.fix}</p></Panel>
      <Panel title="The whole list">
        <ul className="grid gap-1 text-sm">{OWASP.filter((x) => x.list === o.list).map((x) => <li key={x.code}><Link href={`/owasp-${x.code.toLowerCase()}`} prefetch={false} className={x.code === o.code ? "font-bold" : "qt-link"}>{x.code} {x.name}</Link></li>)}</ul>
      </Panel>
    </div>
  );
}

export function Header({ p }) {
  const h = HEADERS.find((x) => x.name === p.name), value = h.value.replace(/"/g, '\\"');
  return (
    <div className="grid gap-5">
      <p>{h.does}</p>
      <Code title="Header" text={`${h.name}: ${h.value}`} />
      <Code title="nginx" text={`add_header ${h.name} "${value}" always;`} />
      <Code title="Apache" text={`Header always set ${h.name} "${value}"`} />
      <Code title="Cloudflare _headers file" text={`/*\n  ${h.name}: ${h.value}`} />
      <p className="text-muted text-sm">Try a new header on a test copy of your site first; a strict value can stop parts of a page from loading.</p>
    </div>
  );
}

export function Cidr({ p }) {
  const c = cidr(p.bits);
  return (
    <div className="grid gap-5">
      <Panel title={`/${p.bits}`} out><Facts rows={[["Netmask", c.mask], ["Wildcard mask", c.wildcard], ["Addresses", c.total.toLocaleString("en-US")], ["Usable hosts", c.hosts.toLocaleString("en-US")], ...(c.in24 ? [["Blocks in one /24", c.in24]] : [["Number of /24 blocks", (2 ** (24 - p.bits)).toLocaleString("en-US")]]), ["Private example", p.bits >= 16 ? `192.168.0.0/${p.bits}` : p.bits >= 12 ? `172.16.0.0/${p.bits}` : `10.0.0.0/${p.bits}`]]} /></Panel>
      <p className="text-sm">To split a real address block, use the <Link href="/subnet-calculator" prefetch={false} className="qt-link">subnet calculator</Link>.</p>
    </div>
  );
}

export function Password({ p }) {
  const [symbols, setSymbols] = useState(true), [digits, setDigits] = useState(true), [upper, setUpper] = useState(true), [n, setN] = useState("5"), [list, setList] = useState([]), [error, setError] = useState("");
  const options = { length: p.length, lower: true, upper, digits, symbols };
  const make = useCallback(() => {
    try { setList(Array.from({ length: Math.min(50, Math.max(1, Number(n) || 1)) }, () => makePassword({ length: p.length, lower: true, upper, digits, symbols }))); setError(""); }
    catch (e) { setError(e.message); }
  }, [p.length, upper, digits, symbols, n]);
  useEffect(make, [make]);
  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap gap-4"><Toggle checked={upper} onChange={setUpper}>Capital letters</Toggle><Toggle checked={digits} onChange={setDigits}>Digits</Toggle><Toggle checked={symbols} onChange={setSymbols}>Symbols</Toggle></div>
      <div className="max-w-[12rem]"><Num label="How many" value={n} onChange={setN} min="1" step="1" /></div>
      <div><button type="button" className="btn btn-primary btn-lg" onClick={make}>Make new ones</button></div>
      <Panel title={`${p.length} characters, about ${Math.round(entropyBits(options))} bits`} out>
        <ul className="grid gap-2">{list.map((x, i) => <li key={i} className="flex items-center justify-between gap-3"><code className="break-all font-mono">{x}</code><CopyButton text={x} /></li>)}</ul>
      </Panel>
      <ErrorNote>{error}</ErrorNote>
      <p className="text-muted text-sm">Use a different password for every account and keep them in a password manager.</p>
    </div>
  );
}

const hex = (buf) => Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
export function Checksum({ p }) {
  const [out, setOut] = useState(""), [info, setInfo] = useState(""), [expect, setExpect] = useState(""), [message, setMessage] = useState(""), [secret, setSecret] = useState(""), [error, setError] = useState("");
  const file = async ([f]) => {
    setError(""); setOut(""); setInfo(`Reading ${f.name}…`);
    try { setOut(hex(await crypto.subtle.digest(p.algo, await f.arrayBuffer()))); setInfo(`${f.name}, ${formatBytes(f.size)}`); }
    catch { setInfo(""); setError("This file is too large for the browser to read at once."); }
  };
  useEffect(() => {
    if (p.mode !== "hmac") return undefined;
    let live = true;
    (async () => {
      if (!secret) { setOut(""); return; }
      const enc = new TextEncoder(), key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: p.algo }, false, ["sign"]);
      const signed = hex(await crypto.subtle.sign("HMAC", key, enc.encode(message)));
      if (live) setOut(signed);
    })();
    return () => { live = false; };
  }, [p.mode, p.algo, message, secret]);
  const wanted = expect.trim().toLowerCase();
  return (
    <div className="grid gap-5">
      {p.mode === "file" ? (
        <>
          <Dropzone multiple={false} onFiles={file} title="Drop a file to check" hint={info || "The file is read in your browser."} />
          <Field label="Checksum from the publisher (optional)"><input className="input font-mono" value={expect} onChange={(e) => setExpect(e.target.value)} /></Field>
        </>
      ) : (
        <>
          <Field label="Secret key"><input className="input font-mono" type="password" autoComplete="off" value={secret} onChange={(e) => setSecret(e.target.value)} /></Field>
          <Field label="Message"><textarea className={textareaCls} value={message} onChange={(e) => setMessage(e.target.value)} /></Field>
        </>
      )}
      {out && <Code title={p.mode === "file" ? p.algo : `HMAC-${p.algo}`} text={out} />}
      {out && wanted && <p role="status" className="font-bold">{out === wanted ? "✅ The checksums match." : "❌ The checksums do not match. Do not trust this file."}</p>}
      <ErrorNote>{error}</ErrorNote>
    </div>
  );
}
