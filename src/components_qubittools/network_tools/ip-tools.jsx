"use client";

import { useMemo, useState } from "react";
import { CopyButton, ErrorNote, Field, Panel, textareaCls } from "../kit.jsx";
import { checkIp, mergeCidrs } from "@/lib/qubit/ip-match.js";

// Two more IP tools. The lists you paste are worked on in this browser only.

export function IpInCidr() {
  const [ip, setIp] = useState("10.1.2.3");
  const [list, setList] = useState("10.0.0.0/8\n172.16.0.0/12\n192.168.0.0/16");
  const r = useMemo(() => checkIp(ip, list), [ip, list]);
  return (
    <div className="grid gap-5">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,18rem)_1fr]">
        <Field label="IP address" hint="IPv4 or IPv6"><input className="input w-full font-mono" value={ip} onChange={(e) => setIp(e.target.value)} spellCheck={false} autoComplete="off" /></Field>
        <Field label="CIDR blocks" hint="One per line, or separated by commas. A single address counts as /32 (IPv6: /128). Anything after # is a note."><textarea className={textareaCls} style={{ minHeight: 160 }} value={list} onChange={(e) => setList(e.target.value)} spellCheck={false} /></Field>
      </div>
      <ErrorNote>{r.error}</ErrorNote>
      {!r.error && r.results.length > 0 && (
        <>
          <section className="card p-5" aria-live="polite">
            <p className="text-3xl font-extrabold" style={{ color: r.matches ? "#16a34a" : "#dc2626" }}>{r.matches ? "Yes, it is inside" : "No, it is not inside"}</p>
            <p className="text-muted mt-1 text-sm">{r.ip} {r.matches ? `matches ${r.matches} of ${r.results.length} entr${r.results.length === 1 ? "y" : "ies"}.` : `matches none of the ${r.results.length} entr${r.results.length === 1 ? "y" : "ies"}.`}</p>
          </section>
          <Panel title="Entry by entry">
            <ul className="divide-y divide-[var(--border)]">
              {r.results.map((x, i) => (
                <li key={i} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                  <span className="break-all font-mono">{x.entry}</span>
                  <span className="font-semibold" style={{ color: !x.valid ? "#b45309" : x.match ? "#16a34a" : "var(--muted)" }}>{!x.valid ? "Not a valid address or block" : x.match ? "Match" : "No match"}</span>
                </li>
              ))}
            </ul>
          </Panel>
        </>
      )}
      {!r.error && r.results.length === 0 && <p className="text-muted card p-5 text-sm">Add at least one CIDR block to check against.</p>}
    </div>
  );
}

export function CidrMerge() {
  const [text, setText] = useState("10.0.0.0/25\n10.0.0.128/25\n10.0.1.0/24\n192.168.1.4\n192.168.1.5");
  const r = useMemo(() => mergeCidrs(text), [text]);
  const out = r.blocks.join("\n");
  return (
    <div className="grid gap-5">
      <div className="grid gap-4 lg:grid-cols-2">
        <Field label="Your list" hint="CIDR blocks or single addresses, IPv4 and IPv6. One per line, or separated by commas."><textarea className={textareaCls} style={{ minHeight: 260 }} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} /></Field>
        <div className="grid gap-1.5">
          <div className="flex items-center justify-between"><span className="text-sm font-semibold">Merged list</span><CopyButton text={out} label="Copy" /></div>
          <textarea className={textareaCls} style={{ minHeight: 260 }} value={out} readOnly aria-label="Merged list" />
        </div>
      </div>
      <ErrorNote>{r.bad.length ? `Skipped, not valid: ${r.bad.slice(0, 5).join(", ")}${r.bad.length > 5 ? ` and ${r.bad.length - 5} more` : ""}` : ""}</ErrorNote>
      {r.before > 0 && (
        <Panel title="Result">
          <p className="text-sm">{r.before} entr{r.before === 1 ? "y" : "ies"} became <strong>{r.after}</strong> block{r.after === 1 ? "" : "s"}. Overlapping and neighbouring blocks are joined, and each is written in its shortest form.</p>
          {r.addresses4 > 0n && <p className="text-muted mt-1 text-sm">IPv4 addresses covered: {r.addresses4.toLocaleString()}</p>}
          {r.addresses6 > 0n && <p className="text-muted mt-1 text-sm">IPv6 addresses covered: {r.addresses6.toLocaleString()}</p>}
        </Panel>
      )}
    </div>
  );
}
