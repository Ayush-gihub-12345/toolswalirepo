"use client";

import Result from "../../Result.jsx";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Icon from "@/components/Icon";
import { b64Decode, b64Encode, formatJson, minifyJson, urlDecode, urlEncode } from "@/lib/qubit/encode.js";
import { entropyBits, makePassword, strengthLabel } from "@/lib/qubit/password.js";
import { CopyButton, ErrorNote, Field, Panel, Segmented, Slider, Toggle, textareaCls } from "../../kit.jsx";
import { loadQr, saveBlob, toBlob } from "../../utils.js";

// ---------- JSON ----------
export function JsonFormatter() {
  const [text, setText] = useState("");
  const [indent, setIndent] = useState(2);
  const [out, setOut] = useState("");
  const [err, setErr] = useState("");
  const apply = (fn) => {
    const r = fn();
    if (r.ok) { setOut(r.text); setErr(""); }
    else { setOut(""); setErr(`${r.error}${r.line ? ` (line ${r.line}, column ${r.column})` : ""}`); }
  };
  const valid = useMemo(() => (text.trim() ? formatJson(text).ok : null), [text]);
  return (
    <div className="grid gap-5">
      <div className="qt-flow">
        <Field label="Your JSON"><textarea className={textareaCls} style={{ minHeight: 360 }} value={text} onChange={(e) => setText(e.target.value)} placeholder='{"name": "QubitTools", "tools": 20}' spellCheck={false} /></Field>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className="btn btn-primary" onClick={() => apply(() => formatJson(text, indent))}>Beautify</button>
        <button type="button" className="btn btn-soft" onClick={() => apply(() => minifyJson(text))}>Minify</button>
        <Segmented label="Indent" value={indent} onChange={setIndent} options={[{ value: 2, label: "2 spaces" }, { value: 4, label: "4 spaces" }, { value: "tab", label: "Tab" }]} />
        {valid !== null && <span className={`badge ${valid ? "badge-brand" : ""}`} style={valid ? undefined : { background: "#e5484d22", color: "#b42318" }}>{valid ? "Valid JSON" : "Not valid yet"}</span>}
      </div>
      <ErrorNote>{err}</ErrorNote>
      <Result actions={<div className="flex flex-wrap gap-2"><CopyButton text={out} label="Copy result" /><button type="button" className="btn btn-soft btn-sm" disabled={!out} onClick={() => saveBlob(new Blob([out], { type: "application/json" }), "data.json")}>Download</button></div>}>
        <textarea aria-label="Result" className={`${textareaCls} qt-bare`} style={{ minHeight: 320 }} value={out} readOnly spellCheck={false} placeholder="The tidy JSON appears here" />
      </Result>
    </div>
  );
}

// ---------- Base64 / URL ----------
export function Base64Tool() {
  const [kind, setKind] = useState("base64");
  const [dir, setDir] = useState("encode");
  const [text, setText] = useState("");
  const { out, err } = useMemo(() => {
    if (!text) return { out: "", err: "" };
    try {
      const fn = kind === "base64" ? (dir === "encode" ? b64Encode : b64Decode) : dir === "encode" ? urlEncode : urlDecode;
      return { out: fn(text), err: "" };
    } catch (e) { return { out: "", err: e.message }; }
  }, [kind, dir, text]);
  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap gap-3">
        <Segmented label="Type" value={kind} onChange={setKind} options={[{ value: "base64", label: "Base64" }, { value: "url", label: "URL text" }]} />
        <Segmented label="Direction" value={dir} onChange={setDir} options={[{ value: "encode", label: "Encode" }, { value: "decode", label: "Decode" }]} />
      </div>
      <div className="qt-flow">
        <Field label={dir === "encode" ? "Plain text" : "Encoded text"}><textarea className={textareaCls} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} placeholder={dir === "encode" ? "Hello, नमस्ते" : "SGVsbG8="} /></Field>
        <Result actions={<CopyButton text={out} label="Copy result" />}><textarea aria-label="Result" className={`${textareaCls} qt-bare`} value={out} readOnly spellCheck={false} /></Result>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setText(out); setDir(dir === "encode" ? "decode" : "encode"); }} disabled={!out}>Swap</button>
      </div>
      <ErrorNote>{err}</ErrorNote>
    </div>
  );
}

// ---------- QR ----------
function qrSvg(qr, dark, light, margin) {
  const n = qr.getModuleCount();
  const total = n + margin * 2;
  let d = "";
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) d += `M${c + margin} ${r + margin}h1v1h-1z`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges"><rect width="${total}" height="${total}" fill="${light}"/><path d="${d}" fill="${dark}"/></svg>`;
}
export function QrCode() {
  const canvas = useRef(null);
  const [text, setText] = useState("https://www.bookqubit.com");
  const [level, setLevel] = useState("M");
  const [dark, setDark] = useState("#111827");
  const [light, setLight] = useState("#ffffff");
  const [px, setPx] = useState(512);
  const [err, setErr] = useState("");
  const qrRef = useRef(null);
  useEffect(() => {
    let off = false;
    (async () => {
      try {
        if (!text) { qrRef.current = null; setErr(""); const c = canvas.current; if (c) c.getContext("2d").clearRect(0, 0, c.width, c.height); return; }
        const qrcode = await loadQr();
        if (off) return;
        const qr = qrcode(0, level);
        qr.addData(text, "Byte");
        qr.make();
        qrRef.current = qr;
        const n = qr.getModuleCount();
        const margin = 4;
        const cell = Math.max(1, Math.floor(px / (n + margin * 2)));
        const c = canvas.current;
        c.width = c.height = cell * (n + margin * 2);
        const ctx = c.getContext("2d");
        ctx.fillStyle = light;
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.fillStyle = dark;
        for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (qr.isDark(r, k)) ctx.fillRect((k + margin) * cell, (r + margin) * cell, cell, cell);
        setErr("");
      } catch (e) { qrRef.current = null; setErr(/overflow|too long|code length/i.test(String(e.message || e)) ? "That is too much text for a QR code. Shorten it or lower the error correction." : String(e.message || e)); }
    })();
    return () => { off = true; };
  }, [text, level, dark, light, px]);
  const png = async () => saveBlob(await toBlob(canvas.current, "image/png"), "qr-code.png");
  const svg = () => qrRef.current && saveBlob(new Blob([qrSvg(qrRef.current, dark, light, 4)], { type: "image/svg+xml" }), "qr-code.svg");
  return (
    <div className="qt-flow">
      <div className="grid content-start gap-5">
        <Field label="Link or text"><textarea className={textareaCls} style={{ minHeight: 120 }} value={text} onChange={(e) => setText(e.target.value)} placeholder="https://example.com" /></Field>
        <Panel title="Style">
          <div className="grid gap-4">
            <Field label="Error correction" hint="Higher survives scratches and logos, but makes a denser code."><Segmented label="Error correction" value={level} onChange={setLevel} options={[{ value: "L", label: "Low" }, { value: "M", label: "Medium" }, { value: "Q", label: "Quartile" }, { value: "H", label: "High" }]} /></Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Code colour"><input type="color" value={dark} onChange={(e) => setDark(e.target.value)} className="h-11 w-full cursor-pointer rounded-lg border border-[var(--line-strong)] bg-transparent" /></Field>
              <Field label="Background"><input type="color" value={light} onChange={(e) => setLight(e.target.value)} className="h-11 w-full cursor-pointer rounded-lg border border-[var(--line-strong)] bg-transparent" /></Field>
            </div>
            <Field label="Size"><Slider min={256} max={1024} step={64} value={px} onChange={setPx} format={(v) => `${v}px`} /></Field>
          </div>
        </Panel>
        <ErrorNote>{err}</ErrorNote>
      </div>
      <div className="qt-out grid content-start justify-items-center gap-4 p-5">
        <canvas ref={canvas} className="aspect-square w-full max-w-[300px] rounded-xl border border-[var(--line)]" style={{ imageRendering: "pixelated" }} aria-label="QR code preview" />
        <div className="flex flex-wrap justify-center gap-2">
          <button type="button" className="btn btn-primary" onClick={png} disabled={!text || !!err}>Download PNG</button>
          <button type="button" className="btn btn-soft" onClick={svg} disabled={!text || !!err}>Download SVG</button>
        </div>
      </div>
    </div>
  );
}

// ---------- Password ----------
export function PasswordGenerator() {
  const [opts, setOpts] = useState({ length: 16, lower: true, upper: true, digits: true, symbols: true, avoidAmbiguous: false });
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const set = (k) => (v) => setOpts((o) => ({ ...o, [k]: v }));
  const make = useCallback(() => {
    try { setPw(makePassword(opts)); setErr(""); } catch (e) { setPw(""); setErr(e.message); }
  }, [opts]);
  useEffect(() => { make(); }, [make]);
  const bits = entropyBits(opts);
  const label = strengthLabel(bits);
  const pct = Math.min(100, Math.round((bits / 128) * 100));
  const color = bits < 40 ? "#dc2626" : bits < 60 ? "#f59e0b" : bits < 80 ? "#84cc16" : "#16a34a";
  return (
    <div className="grid gap-5">
      <div className="card p-5 sm:p-6">
        <p className="break-all rounded-xl bg-[var(--surface-2)] px-4 py-5 text-center font-mono text-xl font-semibold tracking-wide sm:text-2xl" aria-live="polite" data-testid="password">{pw || "—"}</p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <button type="button" className="btn btn-primary" onClick={make}><Icon name="refresh" size={16} /> Generate new</button>
          <CopyButton text={pw} label="Copy password" />
        </div>
        <div className="mt-5">
          <div className="mb-1 flex justify-between text-sm"><span className="font-semibold">{label}</span><span className="text-muted">about {bits} bits</span></div>
          <div className="h-2 overflow-hidden rounded-full bg-[var(--surface-3)]"><div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: color }} /></div>
        </div>
      </div>
      <Panel title="Options">
        <div className="grid gap-4">
          <Field label="Length"><Slider min={6} max={64} value={opts.length} onChange={set("length")} format={(v) => `${v} characters`} /></Field>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <Toggle checked={opts.lower} onChange={set("lower")}>a–z</Toggle>
            <Toggle checked={opts.upper} onChange={set("upper")}>A–Z</Toggle>
            <Toggle checked={opts.digits} onChange={set("digits")}>0–9</Toggle>
            <Toggle checked={opts.symbols} onChange={set("symbols")}>!@#$%</Toggle>
            <Toggle checked={opts.avoidAmbiguous} onChange={set("avoidAmbiguous")}>Avoid look-alikes (O, 0, l, 1)</Toggle>
          </div>
        </div>
      </Panel>
      <ErrorNote>{err}</ErrorNote>
      <p className="text-muted text-sm">Made with your browser&rsquo;s secure random generator.</p>
    </div>
  );
}
