"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Icon from "@/components/Icon";
import { STUN_SERVERS, iceWithRelay } from "@/lib/qubit/p2p.js";
import {
  DNS_TYPES, SIZE_UNIT_LIST, SPEED_UNIT_LIST, classifyCandidates, connectionVerdict, formatDuration, formatMac, formatMbps, ipConvert, macFlags, mbps, parseMac, parseUrl, parseUserAgent, pingQuality, pingStats, randomMac, rangeToCidrs, searchPorts, searchStatus, speedRows, splitSubnet, statusGroup, subnetInfo, toBitsPerSecond, toBytes, transferSeconds, withQuery,
} from "@/lib/qubit/net.js";
import { CopyButton, ErrorNote, Field, Panel, Segmented, textareaCls } from "../kit.jsx";

// ---------- small shared pieces ----------
function Stat({ label, value, unit, sub, tone }) {
  return (
    <div className="card p-4 text-center">
      <div className="text-muted text-xs font-bold uppercase tracking-wide">{label}</div>
      <div className="mt-1 text-3xl font-extrabold tabular-nums" style={tone ? { color: tone } : undefined}>{value}<span className="text-muted ml-1 text-sm font-bold">{unit}</span></div>
      {sub && <div className="text-muted mt-0.5 text-xs">{sub}</div>}
    </div>
  );
}

// rows: [label, value, copy?]  A row with an empty value is left out.
function Rows({ rows, title }) {
  const shown = rows.filter((r) => r && r[1] !== "" && r[1] != null);
  if (!shown.length) return null;
  return (
    <Panel title={title}>
      <dl className="divide-y divide-[var(--border)]">
        {shown.map(([label, value, copy = true]) => (
          <div key={label} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2">
            <dt className="text-muted text-sm font-semibold">{label}</dt>
            <dd className="flex min-w-0 items-center gap-2">
              <span className="break-all text-right font-mono text-sm">{String(value)}</span>
              {copy && <CopyButton text={String(value)} label="" />}
            </dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
}

async function getJson(url, options) {
  const res = await fetch(url, { cache: "no-store", ...options });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || `HTTP ${res.status}`), { status: res.status, code: data.error });
  return data;
}

const SPEED_HOST = "https://speed.cloudflare.com";

// ---------- 1. Speed test ----------
async function latencyTest(signal) {
  const samples = [];
  for (let i = 0; i < 9 && !signal.aborted; i++) {
    const t = performance.now();
    try { await fetch(`${SPEED_HOST}/__down?bytes=0&r=${Math.random()}`, { cache: "no-store", signal }); samples.push(i === 0 ? null : performance.now() - t); } catch { if (signal.aborted) break; samples.push(null); }
  }
  return pingStats(samples.slice(1));
}

// Several streams at once, measured after a one second warm-up so TCP slow start does not drag the number down.
async function downloadTest(onLive, signal, ms = 8000) {
  const ctl = new AbortController();
  const stop = () => ctl.abort();
  signal.addEventListener("abort", stop);
  const timer = setTimeout(stop, ms);
  const t0 = performance.now();
  let bytes = 0, warmAt = 0, warmBytes = 0;
  const tick = setInterval(() => {
    const now = performance.now();
    if (!warmAt && now - t0 > 1000) { warmAt = now; warmBytes = bytes; }
    onLive(warmAt ? mbps(bytes - warmBytes, now - warmAt) : mbps(bytes, now - t0));
  }, 150);
  try {
    await Promise.all(Array.from({ length: 4 }, async () => {
      while (!ctl.signal.aborted) {
        const res = await fetch(`${SPEED_HOST}/__down?bytes=25000000&r=${Math.random()}`, { cache: "no-store", signal: ctl.signal });
        const reader = res.body.getReader();
        for (;;) { const { done, value } = await reader.read(); if (done) break; bytes += value.length; }
      }
    }));
  } catch (e) { if (!ctl.signal.aborted) throw e; }
  finally { clearTimeout(timer); clearInterval(tick); signal.removeEventListener("abort", stop); }
  const now = performance.now();
  const value = warmAt && now - warmAt > 1500 ? mbps(bytes - warmBytes, now - warmAt) : mbps(bytes, now - t0);
  return { mbps: value, bytes };
}

async function uploadTest(onLive, signal, ms = 6000) {
  const body = new Blob([new Uint8Array(250_000)]);
  const t0 = performance.now();
  let done = 0, warmAt = 0, warmBytes = 0, total = 0, expired = false;
  const live = new Set();
  const loadedOf = new Map();
  const sum = () => done + [...loadedOf.values()].reduce((a, b) => a + b, 0);
  const tick = setInterval(() => {
    const now = performance.now();
    total = sum();
    if (!warmAt && now - t0 > 1000) { warmAt = now; warmBytes = total; }
    onLive(warmAt ? mbps(total - warmBytes, now - warmAt) : mbps(total, now - t0));
  }, 150);
  const worker = () => new Promise((resolve, reject) => {
    const run = () => {
      if (expired || signal.aborted) return resolve();
      const xhr = new XMLHttpRequest();
      live.add(xhr);
      xhr.open("POST", `${SPEED_HOST}/__up?r=${Math.random()}`);
      xhr.upload.onprogress = (e) => loadedOf.set(xhr, e.loaded);
      xhr.onload = () => { done += loadedOf.get(xhr) ?? body.size; loadedOf.delete(xhr); live.delete(xhr); run(); };
      xhr.onerror = () => { live.delete(xhr); reject(new Error("upload failed")); };
      xhr.onabort = () => { live.delete(xhr); resolve(); };
      xhr.send(body);
    };
    run();
  });
  const onAbort = () => live.forEach((x) => x.abort());
  signal.addEventListener("abort", onAbort);
  // On a slow link a request may not finish in time, so the clock stops them rather than waiting for them.
  const timer = setTimeout(() => { expired = true; onAbort(); }, ms);
  try { await Promise.all([worker(), worker(), worker(), worker()]); }
  finally { clearTimeout(timer); clearInterval(tick); signal.removeEventListener("abort", onAbort); }
  total = sum();
  const now = performance.now();
  const value = warmAt && now - warmAt > 1500 ? mbps(total - warmBytes, now - warmAt) : mbps(total, now - t0);
  return { mbps: value, bytes: total };
}

export function SpeedTest() {
  const [phase, setPhase] = useState("idle"); // idle | latency | download | upload | done
  const [live, setLive] = useState(0);
  const [res, setRes] = useState({});
  const [err, setErr] = useState("");
  const ctl = useRef(null);
  useEffect(() => () => ctl.current?.abort(), []);
  const run = async () => {
    ctl.current?.abort();
    const c = new AbortController();
    ctl.current = c;
    setErr(""); setRes({}); setLive(0);
    const out = {};
    try {
      setPhase("latency");
      const lat = await latencyTest(c.signal);
      if (c.signal.aborted) return;
      if (!lat.received) throw new Error("no connection");
      out.latency = lat; setRes({ ...out });
      setPhase("download"); setLive(0);
      const dl = await downloadTest(setLive, c.signal);
      if (c.signal.aborted) return;
      out.download = dl.mbps; out.bytes = dl.bytes; setRes({ ...out });
      setPhase("upload"); setLive(0);
      const ul = await uploadTest(setLive, c.signal);
      if (c.signal.aborted) return;
      out.upload = ul.mbps; out.bytes += ul.bytes; setRes({ ...out });
      setPhase("done");
    } catch {
      if (c.signal.aborted) return;
      setErr("Could not reach the test servers. Check your connection, or an ad blocker or VPN that blocks speed.cloudflare.com, then try again.");
      setPhase("idle");
    }
  };
  const stop = () => { ctl.current?.abort(); setPhase(res.download != null ? "done" : "idle"); };
  const running = phase === "latency" || phase === "download" || phase === "upload";
  const shown = phase === "download" || phase === "upload" ? live : phase === "done" ? res.download ?? 0 : 0;
  return (
    <div className="grid gap-5">
      <section className="card grid place-items-center gap-3 p-8 text-center" aria-live="polite">
        <div className="text-muted text-sm font-bold uppercase tracking-wide">{{ idle: "Ready", latency: "Checking delay…", download: "Testing download…", upload: "Testing upload…", done: "Your download speed" }[phase]}</div>
        <div className="text-6xl font-extrabold tabular-nums sm:text-7xl" data-testid="speed-now">{phase === "idle" || phase === "latency" ? "–" : formatMbps(shown)}<span className="text-muted ml-2 text-2xl font-bold">Mbps</span></div>
        {running ? (
          <button type="button" className="btn btn-ghost" onClick={stop}>Stop</button>
        ) : (
          <button type="button" className="btn btn-primary btn-lg min-w-[12rem]" onClick={run}>{phase === "done" ? "Test again" : "Start test"}</button>
        )}
      </section>
      <ErrorNote>{err}</ErrorNote>
      <div className="grid gap-3 sm:grid-cols-4">
        <Stat label="Download" value={res.download != null ? formatMbps(res.download) : "–"} unit="Mbps" />
        <Stat label="Upload" value={res.upload != null ? formatMbps(res.upload) : "–"} unit="Mbps" />
        <Stat label="Delay" value={res.latency ? Math.round(res.latency.avg) : "–"} unit="ms" sub="unloaded" />
        <Stat label="Jitter" value={res.latency ? res.latency.jitter.toFixed(1) : "–"} unit="ms" />
      </div>
      {phase === "done" && <p className="text-muted text-center text-sm">This test used about {Math.round((res.bytes || 0) / 1e6)} MB of data. Results change with Wi-Fi signal, other devices and the time of day.</p>}
    </div>
  );
}

// ---------- 2. My IP ----------
export function MyIp() {
  const [info, setInfo] = useState(null);
  const [err, setErr] = useState("");
  const load = useCallback(async () => {
    setErr(""); setInfo(null);
    try { setInfo(await getJson("/api/qubit/ip")); } catch { setErr("Could not look up your IP address. Try again."); }
  }, []);
  useEffect(() => { load(); }, [load]);
  const ip = info?.ip || info?.fallback || "";
  const kind = ip ? ipConvert(ip) : null;
  const place = [info?.city, info?.region, info?.country].filter(Boolean).join(", ");
  return (
    <div className="grid gap-5">
      <section className="card grid place-items-center gap-3 p-8 text-center" aria-live="polite">
        <div className="text-muted text-sm font-bold uppercase tracking-wide">Your public IP address</div>
        <div className="break-all text-3xl font-extrabold sm:text-5xl" data-testid="my-ip">{ip || (info ? "Not available" : "Looking up…")}</div>
        <div className="flex gap-2"><CopyButton text={ip} label="Copy IP" /><button type="button" className="btn btn-ghost btn-sm" onClick={load}><Icon name="refresh" size={15} /> Refresh</button></div>
      </section>
      <ErrorNote>{err}</ErrorNote>
      {info && (
        <Rows title="What websites can see" rows={[
          ["IP version", kind?.kind || "", false], ["Address type", kind?.type || "", false], ["Approximate location", place, false], ["Time zone", info.timezone, false],
          ["Network (ISP)", info.org ? `${info.org}${info.asn ? ` (AS${info.asn})` : ""}` : "", false], ["Connected through", info.colo ? `Cloudflare ${info.colo}` : "", false], ["Protocol", [info.protocol, info.tls].filter(Boolean).join(" · "), false],
        ]} />
      )}
      <p className="text-muted text-sm">Location comes from your IP address and is only approximate, usually your city or your provider&apos;s hub. A VPN or proxy shows the VPN&apos;s address instead. This page shows your IP back to you; it is not saved.</p>
    </div>
  );
}

// ---------- 3. Ping test ----------
const PING_TARGETS = {
  site: { label: "This site (nearest Cloudflare)", url: () => `/api/qubit/ping?r=${Math.random()}` },
  speed: { label: "Cloudflare speed server", url: () => `${SPEED_HOST}/__down?bytes=0&r=${Math.random()}` },
};
export function PingTest() {
  const [target, setTarget] = useState("site");
  const [count, setCount] = useState(15);
  const [samples, setSamples] = useState([]);
  const [busy, setBusy] = useState(false);
  const ctl = useRef(null);
  useEffect(() => () => ctl.current?.abort(), []);
  const run = async () => {
    const c = new AbortController();
    ctl.current = c;
    setSamples([]); setBusy(true);
    const url = PING_TARGETS[target].url;
    try { await fetch(url(), { cache: "no-store", signal: c.signal }); } catch { /* warm-up, not counted */ }
    const got = [];
    for (let i = 0; i < count && !c.signal.aborted; i++) {
      const t = performance.now();
      const timer = setTimeout(() => c.abort(), 20000);
      try {
        const one = new AbortController();
        const to = setTimeout(() => one.abort(), 3000);
        c.signal.addEventListener("abort", () => one.abort(), { once: true });
        await fetch(url(), { cache: "no-store", signal: one.signal }).finally(() => clearTimeout(to));
        got.push(performance.now() - t);
      } catch { if (c.signal.aborted) break; got.push(null); }
      clearTimeout(timer);
      setSamples([...got]);
      await new Promise((r) => setTimeout(r, 250));
    }
    setBusy(false);
  };
  const stats = pingStats(samples);
  const quality = samples.length ? pingQuality(stats) : "";
  return (
    <div className="grid gap-5">
      <Panel title="Test">
        <div className="grid gap-4">
          <Field label="Test against"><Segmented label="Target" value={target} onChange={setTarget} options={Object.entries(PING_TARGETS).map(([value, t]) => ({ value, label: t.label }))} /></Field>
          <Field label="Number of pings"><Segmented label="Pings" value={count} onChange={setCount} options={[10, 15, 30].map((n) => ({ value: n, label: String(n) }))} /></Field>
          <div className="flex gap-3">
            {busy ? <button type="button" className="btn btn-ghost" onClick={() => ctl.current?.abort()}>Stop</button> : <button type="button" className="btn btn-primary btn-lg min-w-[12rem]" onClick={run}>Start ping</button>}
          </div>
        </div>
      </Panel>
      {samples.length > 0 && (
        <>
          <div className="grid gap-3 sm:grid-cols-5">
            <Stat label="Average" value={stats.received ? Math.round(stats.avg) : "–"} unit="ms" />
            <Stat label="Lowest" value={stats.received ? Math.round(stats.min) : "–"} unit="ms" />
            <Stat label="Highest" value={stats.received ? Math.round(stats.max) : "–"} unit="ms" />
            <Stat label="Jitter" value={stats.received ? stats.jitter.toFixed(1) : "–"} unit="ms" />
            <Stat label="Lost" value={stats.lossPct} unit="%" sub={quality && `Connection: ${quality}`} />
          </div>
          <Panel title="Every ping">
            <ol className="flex flex-wrap gap-2 font-mono text-sm">{samples.map((s, i) => <li key={i} className="pill" data-active={s != null && s === stats.min}>{s == null ? "lost" : `${Math.round(s)} ms`}</li>)}</ol>
          </Panel>
        </>
      )}
      <p className="text-muted text-sm">A browser can time a request but cannot send a raw ICMP ping, so this is the time to get a tiny answer back (a little more than a classic ping). Under 40 ms feels instant; over 150 ms you will notice lag in calls and games.</p>
    </div>
  );
}

// ---------- 4. Network info ----------
export function NetworkInfo() {
  const [state, setState] = useState(null);
  const read = useCallback(() => {
    const c = navigator.connection || navigator.mozConnection || navigator.webkitConnection || null;
    const nav = performance.getEntriesByType?.("navigation")?.[0];
    setState({
      online: navigator.onLine, type: c?.type || "", effective: c?.effectiveType || "", downlink: c?.downlink, rtt: c?.rtt, saveData: c?.saveData,
      protocol: nav?.nextHopProtocol || "", secure: window.isSecureContext, language: navigator.language, languages: (navigator.languages || []).join(", "), zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      supported: !!c,
    });
  }, []);
  useEffect(() => {
    read();
    const c = navigator.connection;
    window.addEventListener("online", read); window.addEventListener("offline", read);
    c?.addEventListener?.("change", read);
    return () => { window.removeEventListener("online", read); window.removeEventListener("offline", read); c?.removeEventListener?.("change", read); };
  }, [read]);
  if (!state) return <p className="text-muted text-sm">Reading your connection…</p>;
  return (
    <div className="grid gap-5">
      <section className="card flex items-center gap-4 p-6" aria-live="polite">
        <span aria-hidden className="h-4 w-4 rounded-full" style={{ background: state.online ? "#16a34a" : "#e5484d" }} />
        <div><div className="text-xl font-extrabold">{state.online ? "Your browser is online" : "Your browser is offline"}</div><div className="text-muted text-sm">This updates by itself if the connection changes.</div></div>
      </section>
      <Rows title="Connection" rows={[
        ["Connection type", state.type, false], ["Effective speed class", state.effective ? state.effective.toUpperCase() : "", false],
        ["Estimated download", state.downlink != null ? `${state.downlink} Mbps` : "", false], ["Estimated round trip", state.rtt != null ? `${state.rtt} ms` : "", false],
        ["Data saver", state.supported ? (state.saveData ? "On" : "Off") : "", false], ["Protocol of this page", state.protocol, false], ["Secure page (HTTPS)", state.secure ? "Yes" : "No", false],
      ]} />
      <Rows title="Language and time" rows={[["Language", state.language, false], ["All languages", state.languages, false], ["Time zone", state.zone, false]]} />
      {!state.supported && <p className="text-muted text-sm">This browser does not share connection details (Firefox and Safari keep them private). Use Speed test for real numbers.</p>}
      <p className="text-muted text-sm">The estimates are rounded guesses from the browser, not a measurement. Run the Speed test for the real speed.</p>
    </div>
  );
}

// ---------- 5. Subnet calculator ----------
export function SubnetCalculator() {
  const [text, setText] = useState("192.168.1.10/24");
  const [splitTo, setSplitTo] = useState("");
  const info = useMemo(() => subnetInfo(text), [text]);
  const split = useMemo(() => (info && !info.error && splitTo ? splitSubnet(info.cidr, Number(splitTo)) : null), [info, splitTo]);
  const options = info && !info.error ? Array.from({ length: Math.min(32, info.prefix + 8) - info.prefix }, (_, i) => info.prefix + 1 + i) : [];
  useEffect(() => { if (splitTo && !options.includes(Number(splitTo))) setSplitTo(""); }, [splitTo, options.join(",")]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="grid gap-5">
      <Field label="IP address with prefix or mask" hint="Examples: 192.168.1.10/24 or 10.0.0.5 255.255.0.0"><input className="input font-mono" value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} inputMode="text" placeholder="192.168.1.10/24" /></Field>
      <ErrorNote>{info?.error}</ErrorNote>
      {info && !info.error && (
        <>
          <Rows title="Result" rows={[
            ["Network address", info.network], ["CIDR", info.cidr], ["Subnet mask", info.mask], ["Wildcard mask", info.wildcard], ["First usable host", info.first], ["Last usable host", info.last], ["Broadcast address", info.broadcast],
            ["Usable hosts", info.hosts.toLocaleString("en-US")], ["Total addresses", info.total.toLocaleString("en-US")], ["Address class", info.class, false], ["Address type", info.kind, false],
          ]} />
          <Rows title="Binary" rows={[["IP address", info.ipBinary], ["Subnet mask", info.maskBinary]]} />
          {options.length > 0 && (
            <Panel title="Split into smaller subnets">
              <Field label="New prefix"><select className="input w-40" value={splitTo} onChange={(e) => setSplitTo(e.target.value)}><option value="">Do not split</option>{options.map((p) => <option key={p} value={p}>/{p}</option>)}</select></Field>
              <ErrorNote>{split?.error}</ErrorNote>
              {split?.list && (
                <div className="mt-4 grid gap-3">
                  <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr className="text-muted"><th className="py-1 pr-4">Subnet</th><th className="pr-4">First host</th><th className="pr-4">Last host</th><th>Broadcast</th></tr></thead><tbody className="font-mono">{split.list.map((s) => <tr key={s.cidr} className="border-t border-[var(--border)]"><td className="py-1 pr-4">{s.cidr}</td><td className="pr-4">{s.first}</td><td className="pr-4">{s.last}</td><td>{s.broadcast}</td></tr>)}</tbody></table></div>
                  <div><CopyButton text={split.list.map((s) => s.cidr).join("\n")} label="Copy all subnets" /></div>
                </div>
              )}
            </Panel>
          )}
        </>
      )}
    </div>
  );
}

// ---------- 6. IP converter ----------
export function IpConverter() {
  const [text, setText] = useState("192.168.1.1");
  const r = useMemo(() => ipConvert(text), [text]);
  return (
    <div className="grid gap-5">
      <Field label="IP address" hint="IPv4 (192.168.1.1), a number (3232235777), hex (0xC0A80101) or IPv6 (2001:db8::1)"><input className="input font-mono" value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} placeholder="192.168.1.1" /></Field>
      <ErrorNote>{r.error}</ErrorNote>
      {r.kind === "IPv4" && <Rows title="IPv4" rows={[["Dotted", r.dotted], ["Decimal number", r.decimal], ["Hex", r.hex], ["Octal", r.octal], ["Binary", r.binary], ["IPv6 form", r.ipv6Mapped], ["Reverse DNS name", r.reverse], ["Type", r.type, false]]} />}
      {r.kind === "IPv6" && <Rows title="IPv6" rows={[["Shortest form", r.compressed], ["Full form", r.expanded], ["Decimal number", r.decimal], ["Hex", r.hex], ["Reverse DNS name", r.reverse], ["Type", r.type, false]]} />}
    </div>
  );
}

// ---------- 7. MAC address ----------
export function MacTool() {
  const [text, setText] = useState("00:1A:2B:3C:4D:5E");
  const [upper, setUpper] = useState(true);
  const [local, setLocal] = useState(true);
  const hex = parseMac(text);
  const flags = hex ? macFlags(hex) : null;
  const rows = hex ? [["Colon", formatMac(hex, "colon", upper)], ["Dash (Windows)", formatMac(hex, "dash", upper)], ["Dot (Cisco)", formatMac(hex, "dot", upper)], ["No separator", formatMac(hex, "plain", upper)]] : [];
  return (
    <div className="grid gap-5">
      <Field label="MAC address" hint="Any separator works: 00:1A:2B:3C:4D:5E, 00-1A-2B-3C-4D-5E, 001A.2B3C.4D5E or 001A2B3C4D5E"><input className="input font-mono" value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} /></Field>
      <div className="flex flex-wrap items-center gap-3">
        <Segmented label="Letters" value={upper ? "up" : "low"} onChange={(v) => setUpper(v === "up")} options={[{ value: "up", label: "UPPER" }, { value: "low", label: "lower" }]} />
        <button type="button" className="btn btn-soft btn-sm" onClick={() => setText(formatMac(randomMac({ local }), "colon", upper))}><Icon name="dice" size={15} /> Random MAC</button>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={local} onChange={(e) => setLocal(e.target.checked)} className="h-4 w-4 accent-[var(--tool)]" /> Locally administered (safe for tests)</label>
      </div>
      <ErrorNote>{text && !hex ? "A MAC address has 12 hex digits (0-9 and A-F), like 00:1A:2B:3C:4D:5E." : ""}</ErrorNote>
      {hex && (
        <>
          <Rows title="Formats" rows={rows} />
          <Rows title="About this address" rows={[["Manufacturer ID (OUI)", flags.oui], ["Type", flags.multicast ? "Multicast (group address)" : "Unicast (one device)", false], ["Administered", flags.local ? "Locally administered (set by software, e.g. a phone's private Wi-Fi address)" : "Universal (set by the manufacturer)", false]]} />
          <p className="text-muted text-sm">The manufacturer ID is the first 6 digits. Look it up in the public IEEE list to see who made the network card; this tool works offline, so it does not include that list.</p>
        </>
      )}
    </div>
  );
}

// ---------- 8. DNS lookup ----------
export function DnsLookup() {
  const [name, setName] = useState("");
  const [type, setType] = useState("A");
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState(null);
  const [err, setErr] = useState("");
  const go = async (e, forceType) => {
    e?.preventDefault();
    const t = forceType || type;
    if (!name.trim()) return;
    setBusy(true); setErr(""); setRes(null);
    try { setRes(await getJson("/api/qubit/dns", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, type: t }) })); }
    catch (x) { setErr({ bad_name: "That is not a valid domain name.", slow_down: "Too many lookups. Wait a minute and try again.", resolver_unavailable: "The DNS resolver did not answer. Try again." }[x.code] || "The lookup failed. Try again."); }
    finally { setBusy(false); }
  };
  return (
    <form className="grid gap-5" onSubmit={go}>
      <Field label="Domain name" hint="Example: bookqubit.com. For a PTR (reverse) lookup type an IP address."><input className="input font-mono" value={name} onChange={(e) => setName(e.target.value)} spellCheck={false} autoCapitalize="none" placeholder="bookqubit.com" /></Field>
      <Segmented label="Record type" value={type} onChange={(v) => { setType(v); }} options={DNS_TYPES.map((t) => ({ value: t, label: t }))} />
      <div><button type="submit" className="btn btn-primary btn-lg min-w-[12rem]" disabled={busy || !name.trim()}>{busy ? "Looking up…" : "Look up"}</button></div>
      <ErrorNote>{err}</ErrorNote>
      {res && (
        <Panel title={`${res.type} records for ${res.name}`}>
          <p className="text-muted mb-3 text-sm">Result: <strong>{res.status}</strong>{res.authenticated ? " · DNSSEC verified" : ""}</p>
          {res.answers.length ? (
            <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr className="text-muted"><th className="py-1 pr-4">Name</th><th className="pr-4">Type</th><th className="pr-4">TTL</th><th>Value</th></tr></thead><tbody className="font-mono">{res.answers.map((a, i) => <tr key={i} className="border-t border-[var(--border)] align-top"><td className="py-1 pr-4 break-all">{a.name}</td><td className="pr-4">{a.type}</td><td className="pr-4">{a.ttl}s</td><td className="break-all">{a.data}</td></tr>)}</tbody></table></div>
          ) : <p className="text-sm">No {res.type} records found for this name.</p>}
          {res.answers.length > 0 && <div className="mt-3"><CopyButton text={res.answers.map((a) => a.data).join("\n")} label="Copy values" /></div>}
        </Panel>
      )}
      <p className="text-muted text-sm">Browsers cannot send DNS queries themselves, so this site asks Cloudflare&apos;s public resolver (1.1.1.1) for you. Answers may be cached for a short time.</p>
    </form>
  );
}

// ---------- 9. Port lookup ----------
export function PortLookup() {
  const [q, setQ] = useState("");
  const list = useMemo(() => searchPorts(q), [q]);
  return (
    <div className="grid gap-4">
      <Field label="Search by number or name" hint="Try 443, ssh, database, vpn or mail"><input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="22" inputMode="search" /></Field>
      <p className="text-muted text-sm" aria-live="polite">{list.length} {list.length === 1 ? "port" : "ports"}</p>
      <div className="card overflow-x-auto p-0">
        <table className="w-full text-left text-sm">
          <thead><tr className="text-muted"><th className="p-3">Port</th><th className="p-3">Protocol</th><th className="p-3">Service</th><th className="p-3">Used for</th></tr></thead>
          <tbody>{list.map((p) => <tr key={`${p.port}${p.name}`} className="border-t border-[var(--border)]"><td className="p-3 font-mono font-bold">{p.port}</td><td className="p-3">{p.proto}</td><td className="p-3 font-semibold">{p.name}</td><td className="p-3">{p.about}</td></tr>)}</tbody>
        </table>
        {!list.length && <p className="p-4 text-sm">No port matches. Ports from 49152 up are free for any program to use.</p>}
      </div>
    </div>
  );
}

// ---------- 10. HTTP status codes ----------
const GROUP_TONE = { 1: "#0ea5e9", 2: "#16a34a", 3: "#d97706", 4: "#e5484d", 5: "#9333ea" };
export function HttpStatus() {
  const [q, setQ] = useState("");
  const list = useMemo(() => searchStatus(q), [q]);
  return (
    <div className="grid gap-4">
      <Field label="Search by code or word" hint="Try 404, 5xx, redirect or gateway"><input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="404" inputMode="search" /></Field>
      <div className="flex flex-wrap gap-2">{["1xx", "2xx", "3xx", "4xx", "5xx"].map((g) => <button key={g} type="button" className="pill" data-active={q.toLowerCase() === g} onClick={() => setQ(q.toLowerCase() === g ? "" : g)}>{g}</button>)}</div>
      <p className="text-muted text-sm" aria-live="polite">{list.length} {list.length === 1 ? "code" : "codes"}</p>
      <ul className="grid gap-3 sm:grid-cols-2">
        {list.map((h) => (
          <li key={h.code} className="card flex gap-3 p-4">
            <span className="text-2xl font-extrabold tabular-nums" style={{ color: GROUP_TONE[Math.floor(h.code / 100)] }}>{h.code}</span>
            <div><div className="font-bold">{h.name}</div><div className="text-muted text-sm">{h.about}</div><div className="text-muted mt-1 text-xs font-semibold uppercase">{statusGroup(h.code)}</div></div>
          </li>
        ))}
      </ul>
      {!list.length && <p className="text-sm">No status code matches.</p>}
    </div>
  );
}

// ---------- 11. URL parser ----------
export function UrlParser() {
  const [text, setText] = useState("https://example.com:8080/search/books?q=hello+world&page=2&sort=new#results");
  const [params, setParams] = useState(null); // null = follow the address
  const parsed = useMemo(() => parseUrl(text), [text]);
  useEffect(() => { setParams(null); }, [text]);
  const list = params ?? parsed.params ?? [];
  const rebuilt = parsed.href ? withQuery(parsed.href, list) : "";
  const edit = (i, patch) => setParams(list.map((p, j) => (j === i ? { ...p, ...patch } : p)));
  return (
    <div className="grid gap-5">
      <Field label="Web address"><textarea className={`${textareaCls} min-h-[90px]`} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} placeholder="https://example.com/path?x=1" /></Field>
      <ErrorNote>{parsed.error}</ErrorNote>
      {parsed.parts && (
        <>
          <Rows title="Parts" rows={Object.entries(parsed.parts).map(([k, v]) => [k, v])} />
          <Panel title="Query parameters">
            {list.length === 0 && <p className="text-muted text-sm">This address has no query parameters.</p>}
            <ul className="grid gap-2">
              {list.map((p, i) => (
                <li key={i} className="flex gap-2">
                  <input className="input min-w-0 flex-1 font-mono text-sm" aria-label={`Name ${i + 1}`} value={p.key} onChange={(e) => edit(i, { key: e.target.value })} />
                  <input className="input min-w-0 flex-[2] font-mono text-sm" aria-label={`Value ${i + 1}`} value={p.value} onChange={(e) => edit(i, { value: e.target.value })} />
                  <button type="button" className="btn btn-ghost btn-sm" aria-label={`Remove ${p.key || "parameter"}`} onClick={() => setParams(list.filter((_, j) => j !== i))}><Icon name="x" size={15} /></button>
                </li>
              ))}
            </ul>
            <button type="button" className="btn btn-soft btn-sm mt-3" onClick={() => setParams([...list, { key: "", value: "" }])}><Icon name="plus" size={15} /> Add parameter</button>
          </Panel>
          <Panel title="Rebuilt address"><p className="break-all font-mono text-sm" data-testid="rebuilt">{rebuilt}</p><div className="mt-3"><CopyButton text={rebuilt} label="Copy address" /></div></Panel>
        </>
      )}
    </div>
  );
}

// ---------- 12. Transfer time ----------
const SIZE_PRESETS = [["Photo", 5, "MB"], ["Song", 10, "MB"], ["HD movie", 4, "GB"], ["Game", 50, "GB"]];
const SPEED_PRESETS = [["3G", 2, "Mbps"], ["4G", 30, "Mbps"], ["Home Wi-Fi", 100, "Mbps"], ["Fibre", 1, "Gbps"], ["Gigabit LAN", 125, "MB/s"]];
export function TransferTime() {
  const [size, setSize] = useState("1");
  const [sizeUnit, setSizeUnit] = useState("GB");
  const [speed, setSpeed] = useState("100");
  const [speedUnit, setSpeedUnit] = useState("Mbps");
  const bytes = toBytes(size, sizeUnit);
  const bps = toBitsPerSecond(speed, speedUnit);
  const secs = transferSeconds(bytes, bps);
  const sr = bps > 0 ? speedRows(bps) : null;
  return (
    <div className="grid gap-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Panel title="File size">
          <div className="flex gap-2"><input className="input min-w-0 flex-1" inputMode="decimal" aria-label="File size" value={size} onChange={(e) => setSize(e.target.value)} /><select className="input w-24" aria-label="Size unit" value={sizeUnit} onChange={(e) => setSizeUnit(e.target.value)}>{SIZE_UNIT_LIST.map((u) => <option key={u}>{u}</option>)}</select></div>
          <div className="mt-3 flex flex-wrap gap-2">{SIZE_PRESETS.map(([n, v, u]) => <button key={n} type="button" className="pill" onClick={() => { setSize(String(v)); setSizeUnit(u); }}>{n}</button>)}</div>
        </Panel>
        <Panel title="Connection speed">
          <div className="flex gap-2"><input className="input min-w-0 flex-1" inputMode="decimal" aria-label="Speed" value={speed} onChange={(e) => setSpeed(e.target.value)} /><select className="input w-28" aria-label="Speed unit" value={speedUnit} onChange={(e) => setSpeedUnit(e.target.value)}>{SPEED_UNIT_LIST.map((u) => <option key={u}>{u}</option>)}</select></div>
          <div className="mt-3 flex flex-wrap gap-2">{SPEED_PRESETS.map(([n, v, u]) => <button key={n} type="button" className="pill" onClick={() => { setSpeed(String(v)); setSpeedUnit(u); }}>{n}</button>)}</div>
        </Panel>
      </div>
      <section className="card p-6 text-center" aria-live="polite">
        <div className="text-muted text-sm font-bold uppercase tracking-wide">Time to transfer</div>
        <div className="mt-1 text-4xl font-extrabold" data-testid="transfer-result">{Number.isFinite(secs) ? formatDuration(secs) : "–"}</div>
        {!Number.isFinite(secs) && (size || speed) && <p className="text-muted mt-1 text-sm">Enter a size and a speed above zero.</p>}
      </section>
      {sr && <Rows title="Same speed in other units" rows={Object.entries(sr).map(([u, v]) => [u, `${v >= 100 ? v.toFixed(0) : v >= 1 ? v.toFixed(2) : v.toFixed(3)}`])} />}
      {Number.isFinite(bytes) && bytes > 0 && (
        <Panel title="This file at common speeds">
          <ul className="divide-y divide-[var(--border)]">{SPEED_PRESETS.map(([n, v, u]) => <li key={n} className="flex justify-between py-2 text-sm"><span className="font-semibold">{n} <span className="text-muted font-normal">({v} {u})</span></span><span className="font-mono">{formatDuration(transferSeconds(bytes, toBitsPerSecond(v, u)))}</span></li>)}</ul>
        </Panel>
      )}
      <p className="text-muted text-sm">Speeds are in megabits per second (Mbps) unless it says MB/s (megabytes). 8 bits make 1 byte. Real transfers are usually 5 to 20 percent slower because of protocol overhead.</p>
    </div>
  );
}

// ---------- 13. Connection test (WebRTC) ----------
async function gatherCandidates(servers, timeoutMs = 7000) {
  const pc = new RTCPeerConnection({ iceServers: servers });
  const lines = [];
  try {
    pc.createDataChannel("probe");
    const done = new Promise((resolve) => {
      const timer = setTimeout(resolve, timeoutMs);
      pc.onicecandidate = (e) => { if (e.candidate?.candidate) lines.push(e.candidate.candidate); else if (!e.candidate) { clearTimeout(timer); resolve(); } };
      pc.onicegatheringstatechange = () => { if (pc.iceGatheringState === "complete") { clearTimeout(timer); resolve(); } };
    });
    await pc.setLocalDescription(await pc.createOffer());
    await done;
  } finally { pc.close(); }
  return lines;
}
export function ConnectionTest() {
  const [busy, setBusy] = useState(false);
  const [out, setOut] = useState(null);
  const [err, setErr] = useState("");
  const supported = typeof window !== "undefined" && "RTCPeerConnection" in window;
  const run = async () => {
    setBusy(true); setErr(""); setOut(null);
    try {
      let servers = STUN_SERVERS, relay = false;
      try {
        const res = await getJson("/api/qubit/turn", { method: "POST", signal: AbortSignal.timeout(4500) });
        const r = iceWithRelay(res); servers = r.servers; relay = r.relay;
      } catch { /* direct only */ }
      const lines = await gatherCandidates(servers);
      const counts = classifyCandidates(lines);
      setOut({ counts, relay, verdict: connectionVerdict(counts, relay) });
    } catch { setErr("The test could not run. WebRTC may be turned off in this browser."); }
    finally { setBusy(false); }
  };
  if (!supported) return <ErrorNote>This browser does not support WebRTC, so the test cannot run.</ErrorNote>;
  const tone = { good: "#16a34a", ok: "#d97706", bad: "#e5484d" };
  return (
    <div className="grid gap-5">
      <div><button type="button" className="btn btn-primary btn-lg min-w-[12rem]" onClick={run} disabled={busy}>{busy ? "Testing…" : "Run test"}</button></div>
      <ErrorNote>{err}</ErrorNote>
      {out && (
        <>
          <section className="card flex items-start gap-3 p-5" aria-live="polite" style={{ borderColor: tone[out.verdict.level] }}>
            <span aria-hidden className="mt-1 h-3 w-3 shrink-0 rounded-full" style={{ background: tone[out.verdict.level] }} />
            <p className="font-semibold" data-testid="verdict">{out.verdict.text}</p>
          </section>
          <Rows title="What was found" rows={[
            ["Local addresses", out.counts.host, false], ["Public address via STUN", out.counts.srflx, false], ["Relay (TURN)", out.relay ? out.counts.relay : "not set up here", false],
            ["IPv6", out.counts.ipv6 ? "Yes" : "No", false], ["Local address hidden (mDNS)", out.counts.mdns ? "Yes" : "No", false],
          ]} />
        </>
      )}
      <p className="text-muted text-sm">This checks whether your browser can reach other devices over the internet, which is what Send files, video calls and many games need.</p>
    </div>
  );
}

// ---------- 14. User agent ----------
export function UserAgent() {
  const [ua, setUa] = useState("");
  const [own, setOwn] = useState(null);
  useEffect(() => {
    const u = navigator.userAgent;
    setUa(u);
    setOwn({
      screen: `${screen.width} × ${screen.height}`, viewport: `${innerWidth} × ${innerHeight}`, dpr: String(window.devicePixelRatio || 1), cores: navigator.hardwareConcurrency ? String(navigator.hardwareConcurrency) : "",
      memory: navigator.deviceMemory ? `${navigator.deviceMemory} GB (rounded)` : "", touch: navigator.maxTouchPoints ? `${navigator.maxTouchPoints} points` : "No", platform: navigator.userAgentData?.platform || navigator.platform || "",
      languages: (navigator.languages || [navigator.language]).join(", "), cookies: navigator.cookieEnabled ? "Enabled" : "Disabled", dark: matchMedia("(prefers-color-scheme: dark)").matches ? "Dark" : "Light",
    });
  }, []);
  const p = useMemo(() => parseUserAgent(ua), [ua]);
  return (
    <div className="grid gap-5">
      <Field label="User agent" hint="This is your browser's own. Paste any other user agent to read it."><textarea className={`${textareaCls} min-h-[100px]`} value={ua} onChange={(e) => setUa(e.target.value)} spellCheck={false} /></Field>
      <div className="flex gap-2"><CopyButton text={ua} label="Copy" /><button type="button" className="btn btn-ghost btn-sm" onClick={() => setUa(navigator.userAgent)}>Use my browser</button></div>
      {ua.trim() && <Rows title="Reads as" rows={[["Browser", `${p.browser}${p.version ? ` ${p.version}` : ""}`, false], ["Operating system", p.os, false], ["Device", p.device, false], ["Engine", p.engine, false]]} />}
      {own && <Rows title="Your device (this browser)" rows={[["Screen", own.screen, false], ["Window", own.viewport, false], ["Pixel ratio", own.dpr, false], ["CPU threads", own.cores, false], ["Memory", own.memory, false], ["Touch screen", own.touch, false], ["Platform", own.platform, false], ["Languages", own.languages, false], ["Cookies", own.cookies, false], ["Colour scheme", own.dark, false]]} />}
      <p className="text-muted text-sm">The user agent is text every browser sends to the sites it visits. It is easy to fake, and browsers are making it less detailed, so treat it as a hint.</p>
    </div>
  );
}

// ---------- 15. IP range to CIDR ----------
export function IpRangeCidr() {
  const [a, setA] = useState("192.168.1.5");
  const [b, setB] = useState("192.168.1.200");
  const r = useMemo(() => rangeToCidrs(a, b), [a, b]);
  const ready = a.trim() && b.trim();
  return (
    <div className="grid gap-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="First address"><input className="input font-mono" value={a} onChange={(e) => setA(e.target.value)} spellCheck={false} /></Field>
        <Field label="Last address"><input className="input font-mono" value={b} onChange={(e) => setB(e.target.value)} spellCheck={false} /></Field>
      </div>
      <ErrorNote>{ready ? r.error : ""}</ErrorNote>
      {r.list && (
        <Panel title={`${r.list.length} CIDR ${r.list.length === 1 ? "block" : "blocks"} · ${r.total.toLocaleString("en-US")} addresses`}>
          <ul className="grid gap-1 font-mono text-sm" data-testid="cidr-list">{r.list.map((c) => <li key={c}>{c}</li>)}</ul>
          <div className="mt-3"><CopyButton text={r.list.join("\n")} label="Copy list" /></div>
        </Panel>
      )}
      <p className="text-muted text-sm">A CIDR block covers a power-of-two number of addresses. A range that does not line up with one needs several blocks. This list is the shortest that covers exactly your range.</p>
    </div>
  );
}
