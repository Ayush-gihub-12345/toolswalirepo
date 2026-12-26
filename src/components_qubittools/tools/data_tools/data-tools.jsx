"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  HASH_ALGOS, countNulls, csvToJson, decodeJwt, diffLines, diffToText, hashBytes, jsonToCsv, jsonToQuery, jsonToXml, parseToml, parseYaml,
  queryToJson, runRegex, sortKeysDeep, toBase64, toHex, toToml, toYaml, verifyJwtHmac, xmlToJson,
} from "@/lib/qubit/data-formats.js";
import { formatBytes } from "@/lib/qubit/image-math.js";
import { CopyButton, ErrorNote, Field, Panel, Segmented, Toggle, textareaCls } from "../../kit.jsx";
import Result from "../../Result.jsx";
import { saveBlob } from "../../utils.js";

const pretty = (v) => JSON.stringify(v, null, 2);
const parseJson = (text) => {
  try { return JSON.parse(text); } catch (e) {
    const m = /position (\d+)/.exec(String(e.message));
    const line = m ? text.slice(0, Number(m[1])).split("\n").length : null;
    throw new Error(`This is not valid JSON${line ? ` (near line ${line})` : ""}. ${String(e.message).replace(/\s+at position.*$/, "")}`);
  }
};

// Runs fn(input) as the input changes; a thrown error becomes a message instead of a crash.
function useConverted(input, fn, deps) {
  return useMemo(() => {
    if (!input.trim()) return { out: "", err: "" };
    try { return { out: fn(input), err: "" }; } catch (e) { return { out: "", err: String((e && e.message) || e) }; }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [input, ...deps]);
}

// The shared two-box layout: your text on the left, the converted text on the right.
function TwoBox({ inLabel, outLabel, input, setInput, out, err, sample, fileName, mime = "text/plain", onUseResult, options, note, placeholder }) {
  const open = useRef(null);
  const onFile = async (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = "";
    if (f) setInput(await f.text());
  };
  return (
    <div className="grid gap-5">
      {options}
      <div className="qt-flow">
        <Field label={inLabel}><textarea className={textareaCls} style={{ minHeight: 340 }} value={input} onChange={(e) => setInput(e.target.value)} spellCheck={false} placeholder={placeholder} /></Field>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="btn btn-soft btn-sm" onClick={() => setInput(sample)}>Try an example</button>
          <button type="button" className="btn btn-soft btn-sm" onClick={() => open.current && open.current.click()}>Open a file</button>
          <button type="button" className="btn btn-soft btn-sm" disabled={!input} onClick={() => setInput("")}>Clear</button>
          <input ref={open} type="file" hidden accept=".json,.xml,.yaml,.yml,.toml,.csv,.tsv,.txt,text/*,application/json,application/xml" onChange={onFile} />
        </div>
        <Result title={outLabel} actions={<span className="flex flex-wrap items-center gap-2">
          <CopyButton text={out} label="Copy result" />
          <button type="button" className="btn btn-soft btn-sm" disabled={!out} onClick={() => saveBlob(new Blob([out], { type: `${mime};charset=utf-8` }), fileName)}>Download</button>
          {onUseResult && <button type="button" className="btn btn-soft btn-sm" disabled={!out} onClick={onUseResult}>Use result as input</button>}
        </span>}>
          <textarea aria-label={outLabel} className={`${textareaCls} qt-bare`} style={{ minHeight: 340 }} value={out} readOnly spellCheck={false} />
          {out && !err && <p className="text-muted mt-3 text-sm">{out.length.toLocaleString()} characters</p>}
        </Result>
      </div>
      {note && <p className="text-muted text-sm">{note}</p>}
      <ErrorNote>{err}</ErrorNote>
    </div>
  );
}

const SAMPLE_JSON = '{"name":"QubitTools","version":2,"active":true,"tags":["json","xml","yaml"],"owner":{"city":"Jabalpur","since":2026}}';
const SAMPLE_ROWS = '[{"name":"QubitTools","version":2,"active":true},{"name":"BookQubit","version":1,"active":false}]';

// ─── JSON <-> XML ───
export function JsonXml() {
  const [dir, setDir] = useState("j2x");
  const [text, setText] = useState("");
  const [root, setRoot] = useState("root");
  const [indent, setIndent] = useState(2);
  const [convert, setConvert] = useState(true);
  const { out, err } = useConverted(text, (t) => (dir === "j2x" ? jsonToXml(parseJson(t), { rootName: root || "root", indent }) : pretty(xmlToJson(t, { convert }))), [dir, root, indent, convert]);
  const to = (d) => { setDir(d); setText(""); };
  return (
    <TwoBox
      inLabel={dir === "j2x" ? "Your JSON" : "Your XML"} outLabel={dir === "j2x" ? "XML" : "JSON"} input={text} setInput={setText} out={out} err={err}
      sample={dir === "j2x" ? '{"library":{"@name":"City","book":[{"@id":1,"title":"A & B"},{"@id":2,"title":"C"}]}}' : '<library name="City"><book id="1"><title>A &amp; B</title></book><book id="2"><title>C</title></book></library>'}
      fileName={dir === "j2x" ? "data.xml" : "data.json"} mime={dir === "j2x" ? "application/xml" : "application/json"}
      onUseResult={() => { const o = out; setDir(dir === "j2x" ? "x2j" : "j2x"); setText(o); }}
      note={dir === "j2x" ? 'Keys that start with @ become attributes, and "#text" is the text inside an element. A list becomes repeated elements.' : "Attributes become keys that start with @. Repeated elements become a list."}
      options={(
        <div className="flex flex-wrap items-center gap-3">
          <Segmented label="Direction" value={dir} onChange={to} options={[{ value: "j2x", label: "JSON → XML" }, { value: "x2j", label: "XML → JSON" }]} />
          {dir === "j2x" ? (
            <>
              <label className="flex items-center gap-2 text-sm"><span className="font-semibold">Root name</span><input className="input w-36" value={root} onChange={(e) => setRoot(e.target.value)} aria-label="Root element name" /></label>
              <Segmented label="Indent" value={indent} onChange={setIndent} options={[{ value: 2, label: "2 spaces" }, { value: 4, label: "4 spaces" }, { value: 0, label: "One line" }]} />
            </>
          ) : <Toggle checked={convert} onChange={setConvert}>Turn numbers and true/false into JSON values</Toggle>}
        </div>
      )}
    />
  );
}

// ─── JSON <-> YAML ───
export function JsonYaml() {
  const [dir, setDir] = useState("j2y");
  const [text, setText] = useState("");
  const [sort, setSort] = useState(false);
  const { out, err } = useConverted(text, (t) => {
    if (dir === "j2y") { const v = parseJson(t); return toYaml(sort ? sortKeysDeep(v) : v); }
    const v = parseYaml(t);
    return pretty(sort ? sortKeysDeep(v) : v);
  }, [dir, sort]);
  return (
    <TwoBox
      inLabel={dir === "j2y" ? "Your JSON" : "Your YAML"} outLabel={dir === "j2y" ? "YAML" : "JSON"} input={text} setInput={setText} out={out} err={err}
      sample={dir === "j2y" ? SAMPLE_JSON : "name: QubitTools\nversion: 2\nactive: true  # a comment\ntags:\n  - json\n  - xml\nowner:\n  city: Jabalpur\n  since: 2026\nnotes: |\n  first line\n  second line"}
      fileName={dir === "j2y" ? "data.yaml" : "data.json"} mime={dir === "j2y" ? "text/yaml" : "application/json"}
      onUseResult={() => { const o = out; setDir(dir === "j2y" ? "y2j" : "j2y"); setText(o); }}
      note="Anchors (&), aliases (*) and tags (!) are not supported. Write those values out in full."
      options={(
        <div className="flex flex-wrap items-center gap-3">
          <Segmented label="Direction" value={dir} onChange={(d) => { setDir(d); setText(""); }} options={[{ value: "j2y", label: "JSON → YAML" }, { value: "y2j", label: "YAML → JSON" }]} />
          <Toggle checked={sort} onChange={setSort}>Sort keys A to Z</Toggle>
        </div>
      )}
    />
  );
}

// ─── JSON <-> TOML ───
export function JsonToml() {
  const [dir, setDir] = useState("j2t");
  const [text, setText] = useState("");
  const { out, err } = useConverted(text, (t) => (dir === "t2j" ? pretty(parseToml(t)) : toToml(parseJson(t))), [dir]);
  const nulls = useMemo(() => {
    if (dir !== "j2t" || !out) return 0;
    try { return countNulls(JSON.parse(text)); } catch { return 0; }
  }, [dir, out, text]);
  return (
    <TwoBox
      inLabel={dir === "j2t" ? "Your JSON" : "Your TOML"} outLabel={dir === "j2t" ? "TOML" : "JSON"} input={text} setInput={setText} out={out} err={err}
      sample={dir === "j2t" ? SAMPLE_JSON : 'name = "QubitTools"\nversion = 2\nactive = true\ntags = ["json", "xml"]\n\n[owner]\ncity = "Jabalpur"\nsince = 2026\n\n[[products]]\nname = "PDF tools"\n\n[[products]]\nname = "Image tools"'}
      fileName={dir === "j2t" ? "data.toml" : "data.json"} mime={dir === "j2t" ? "application/toml" : "application/json"}
      onUseResult={() => { const o = out; setDir(dir === "j2t" ? "t2j" : "j2t"); setText(o); }}
      note={nulls ? `TOML has no null, so ${nulls} empty value${nulls === 1 ? " was" : "s were"} left out. The top level must be an object.` : dir === "j2t" ? "The top level must be an object." : "Dates and times in TOML come out as text in ISO format."}
      options={<Segmented label="Direction" value={dir} onChange={(d) => { setDir(d); setText(""); }} options={[{ value: "j2t", label: "JSON → TOML" }, { value: "t2j", label: "TOML → JSON" }]} />}
    />
  );
}

// ─── JSON <-> CSV ───
export function JsonCsv() {
  const [dir, setDir] = useState("j2c");
  const [text, setText] = useState("");
  const [delim, setDelim] = useState("auto");
  const [convert, setConvert] = useState(true);
  const outDelim = delim === "auto" ? "," : delim;
  const { out, err } = useConverted(text, (t) => (dir === "j2c" ? jsonToCsv(parseJson(t), { delimiter: outDelim }) : pretty(csvToJson(t, { delimiter: delim, convert }))), [dir, delim, convert]);
  return (
    <TwoBox
      inLabel={dir === "j2c" ? "Your JSON (a list of objects)" : "Your CSV"} outLabel={dir === "j2c" ? "CSV" : "JSON"} input={text} setInput={setText} out={out} err={err}
      sample={dir === "j2c" ? SAMPLE_ROWS : 'name,version,active,note\nQubitTools,2,true,"fast, free of ads"\nBookQubit,1,false,'}
      fileName={dir === "j2c" ? "data.csv" : "data.json"} mime={dir === "j2c" ? "text/csv" : "application/json"}
      onUseResult={() => { const o = out; setDir(dir === "j2c" ? "c2j" : "j2c"); setText(o); }}
      note={dir === "j2c" ? "The first row holds the field names. Objects inside objects are written as JSON text in their cell." : "The first row gives the field names. The separator is found for you unless you pick one."}
      options={(
        <div className="flex flex-wrap items-center gap-3">
          <Segmented label="Direction" value={dir} onChange={(d) => { setDir(d); setText(""); }} options={[{ value: "j2c", label: "JSON → CSV" }, { value: "c2j", label: "CSV → JSON" }]} />
          <label className="flex items-center gap-2 text-sm"><span className="font-semibold">Separator</span>
            <select className="input" value={delim} onChange={(e) => setDelim(e.target.value)} aria-label="Separator">
              {dir === "c2j" && <option value="auto">Find it for me</option>}
              <option value=",">Comma</option><option value=";">Semicolon</option><option value={"\t"}>Tab</option><option value="|">Pipe</option>
            </select>
          </label>
          {dir === "c2j" && <Toggle checked={convert} onChange={setConvert}>Turn numbers and true/false into JSON values</Toggle>}
        </div>
      )}
    />
  );
}

// ─── JSON <-> Query string ───
export function JsonQuery() {
  const [dir, setDir] = useState("j2q");
  const [text, setText] = useState("");
  const [arrays, setArrays] = useState("index");
  const [convert, setConvert] = useState(true);
  const { out, err } = useConverted(text, (t) => (dir === "j2q" ? jsonToQuery(parseJson(t), { arrays }) : pretty(queryToJson(t, { convert }))), [dir, arrays, convert]);
  return (
    <TwoBox
      inLabel={dir === "j2q" ? "Your JSON object" : "Your query string or URL"} outLabel={dir === "j2q" ? "Query string" : "JSON"} input={text} setInput={setText} out={out} err={err}
      sample={dir === "j2q" ? '{"q":"qubit tools","page":2,"filters":{"type":"json","active":true},"tags":["a","b"]}' : "https://example.com/search?q=qubit+tools&page=2&filters[type]=json&tags[]=a&tags[]=b#top"}
      fileName={dir === "j2q" ? "query.txt" : "query.json"} mime={dir === "j2q" ? "text/plain" : "application/json"}
      onUseResult={() => { const o = out; setDir(dir === "j2q" ? "q2j" : "j2q"); setText(o); }}
      note="Paste a whole address and everything before the ? is ignored."
      options={(
        <div className="flex flex-wrap items-center gap-3">
          <Segmented label="Direction" value={dir} onChange={(d) => { setDir(d); setText(""); }} options={[{ value: "j2q", label: "JSON → Query" }, { value: "q2j", label: "Query → JSON" }]} />
          {dir === "j2q"
            ? <Segmented label="Lists" value={arrays} onChange={setArrays} options={[{ value: "index", label: "tags[0]=a" }, { value: "bracket", label: "tags[]=a" }, { value: "repeat", label: "tags=a&tags=b" }]} />
            : <Toggle checked={convert} onChange={setConvert}>Turn numbers and true/false into JSON values</Toggle>}
        </div>
      )}
    />
  );
}

// ─── URL encode / decode ───
export function UrlCoder() {
  const [mode, setMode] = useState("encode");
  const [scope, setScope] = useState("part");
  const [text, setText] = useState("");
  const { out, err } = useConverted(text, (t) => {
    if (mode === "encode") return scope === "part" ? encodeURIComponent(t) : encodeURI(t);
    try { return scope === "part" ? decodeURIComponent(t.replace(/\+/g, " ")) : decodeURI(t); } catch { throw new Error("This text has a broken % sequence, so it cannot be decoded."); }
  }, [mode, scope]);
  return (
    <TwoBox
      inLabel={mode === "encode" ? "Plain text or address" : "Encoded text"} outLabel="Result" input={text} setInput={setText} out={out} err={err}
      sample={mode === "encode" ? "https://example.com/search?q=chai & samosa&city=जबलपुर" : "https%3A%2F%2Fexample.com%2Fsearch%3Fq%3Dchai%20%26%20samosa"}
      fileName="url.txt" onUseResult={() => { const o = out; setMode(mode === "encode" ? "decode" : "encode"); setText(o); }}
      note={scope === "part" ? "Encodes everything that is not a letter, digit or - _ . ~ , good for one value inside a link, like a search word." : "Keeps the parts of a web address (: / ? & = #) and only encodes spaces and other unsafe characters."}
      options={(
        <div className="flex flex-wrap items-center gap-3">
          <Segmented label="Mode" value={mode} onChange={(m) => { setMode(m); setText(""); }} options={[{ value: "encode", label: "Encode" }, { value: "decode", label: "Decode" }]} />
          <Segmented label="What" value={scope} onChange={setScope} options={[{ value: "part", label: "One value" }, { value: "full", label: "Whole address" }]} />
        </div>
      )}
    />
  );
}

// ─── JWT ───
const rel = (iso, now) => {
  if (!iso) return "";
  const s = Math.round((new Date(iso).getTime() - now) / 1000);
  const a = Math.abs(s);
  const u = a < 60 ? [a, "second"] : a < 3600 ? [Math.round(a / 60), "minute"] : a < 86400 ? [Math.round(a / 3600), "hour"] : [Math.round(a / 86400), "day"];
  return `${s >= 0 ? "in " : ""}${u[0]} ${u[1]}${u[0] === 1 ? "" : "s"}${s < 0 ? " ago" : ""}`;
};
export function JwtDecoder() {
  const [token, setToken] = useState("");
  const [secret, setSecret] = useState("");
  const [sig, setSig] = useState(null);
  const now = Date.now();
  const { r, err } = useMemo(() => {
    if (!token.trim()) return { r: null, err: "" };
    try { return { r: decodeJwt(token), err: "" }; } catch (e) { return { r: null, err: e.message }; }
  }, [token]);
  useEffect(() => {
    let off = false;
    if (!r || !secret) { setSig(null); return undefined; }
    verifyJwtHmac(token, secret).then((v) => { if (!off) setSig(v); }).catch((e) => { if (!off) setSig({ checked: false, reason: e.message }); });
    return () => { off = true; };
  }, [r, token, secret]);
  const sample = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";
  const time = (label, iso) => iso && <div className="flex items-baseline justify-between gap-3 border-b border-[var(--line)] py-1.5 text-sm last:border-0"><span className="font-semibold">{label}</span><span className="text-muted text-right tabular-nums">{iso.replace("T", " ").replace(".000Z", " UTC")} · {rel(iso, now)}</span></div>;
  return (
    <div className="grid gap-5">
      <Field label="Your token"><textarea className={textareaCls} style={{ minHeight: 130, wordBreak: "break-all" }} value={token} onChange={(e) => setToken(e.target.value)} spellCheck={false} placeholder="eyJhbGciOi…" /></Field>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setToken(sample)}>Try an example</button>
        <button type="button" className="btn btn-ghost btn-sm" disabled={!token} onClick={() => { setToken(""); setSecret(""); }}>Clear</button>
      </div>
      <ErrorNote>{err}</ErrorNote>
      {r && (
        <>
          {r.warnings.map((w) => <p key={w} role="status" className="rounded-xl border border-[#d97706]/40 bg-[#d97706]/10 px-4 py-3 text-sm font-medium text-[#92400e] dark:text-[#fbbf24]">{w}</p>)}
          <div className="grid gap-4 lg:grid-cols-2">
            <Panel title="Header"><pre className="overflow-auto whitespace-pre-wrap break-words font-mono text-sm">{pretty(r.header)}</pre><div className="mt-3"><CopyButton text={pretty(r.header)} label="Copy header" /></div></Panel>
            <Panel title="Payload"><pre className="overflow-auto whitespace-pre-wrap break-words font-mono text-sm">{pretty(r.payload)}</pre><div className="mt-3"><CopyButton text={pretty(r.payload)} label="Copy payload" /></div></Panel>
          </div>
          {(r.issuedAt || r.expiresAt || r.notBefore) && (
            <Panel title="Times">{time("Issued at", r.issuedAt)}{time("Not valid before", r.notBefore)}{time("Expires", r.expiresAt)}</Panel>
          )}
          <Panel title="Signature">
            <p className="text-muted mb-3 break-all font-mono text-xs">{r.signature || "(none)"}</p>
            <Field label="Check it with a secret (HS256, HS384 and HS512 tokens)">
              <input className="input w-full" type="password" autoComplete="off" value={secret} onChange={(e) => setSecret(e.target.value)} placeholder="your-256-bit-secret" />
            </Field>
            {sig && (sig.checked
              ? <p role="status" className={`mt-3 text-sm font-semibold ${sig.valid ? "text-[#15803d]" : "text-[#b42318]"}`}>{sig.valid ? "The signature matches this secret." : "The signature does not match this secret."}</p>
              : <p className="text-muted mt-3 text-sm">{sig.reason}</p>)}
            {!secret && <p className="text-muted mt-3 text-sm">Reading a token does not prove it is genuine. Only the signature does.</p>}
          </Panel>
        </>
      )}
    </div>
  );
}

// ─── Hash generator ───
const MAX_HASH_FILE = 300 * 1024 * 1024;
export function HashGenerator() {
  const [text, setText] = useState("");
  const [file, setFile] = useState(null);
  const [fmt, setFmt] = useState("hex");
  const [upper, setUpper] = useState(false);
  const [expected, setExpected] = useState("");
  const [res, setRes] = useState({});
  const [err, setErr] = useState("");
  const pick = useRef(null);
  useEffect(() => {
    let off = false;
    setErr("");
    const run = async () => {
      let bytes;
      if (file) {
        if (file.size > MAX_HASH_FILE) throw new Error(`${file.name} is bigger than ${formatBytes(MAX_HASH_FILE)}. Pick a smaller file.`);
        bytes = new Uint8Array(await file.arrayBuffer());
      } else if (text) bytes = new TextEncoder().encode(text);
      else return {};
      const out = {};
      for (const a of HASH_ALGOS) out[a] = await hashBytes(bytes, a);
      return out;
    };
    run().then((r) => { if (!off) setRes(r); }).catch((e) => { if (!off) { setRes({}); setErr(e.message); } });
    return () => { off = true; };
  }, [text, file]);
  const show = (b) => { const s = fmt === "hex" ? toHex(b) : toBase64(b); return upper && fmt === "hex" ? s.toUpperCase() : s; };
  const want = expected.trim().replace(/\s+/g, "");
  const same = (b) => want && (want.toLowerCase() === toHex(b) || want === toBase64(b));
  const any = Object.keys(res).length > 0;
  return (
    <div className="grid gap-5">
      <Field label="Text to hash"><textarea className={textareaCls} style={{ minHeight: 150 }} value={text} onChange={(e) => { setText(e.target.value); setFile(null); }} spellCheck={false} placeholder="Type or paste text, or choose a file below" /></Field>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className="btn btn-soft btn-sm" onClick={() => pick.current && pick.current.click()}>Hash a file instead</button>
        <input ref={pick} type="file" hidden onChange={(e) => { const f = e.target.files && e.target.files[0]; e.target.value = ""; if (f) { setFile(f); setText(""); } }} />
        {file && <span className="badge badge-brand">{file.name} · {formatBytes(file.size)}</span>}
        {file && <button type="button" className="btn btn-ghost btn-sm" onClick={() => setFile(null)}>Remove file</button>}
        <Segmented label="Show as" value={fmt} onChange={setFmt} options={[{ value: "hex", label: "Hex" }, { value: "b64", label: "Base64" }]} />
        {fmt === "hex" && <Toggle checked={upper} onChange={setUpper}>Capital letters</Toggle>}
      </div>
      <ErrorNote>{err}</ErrorNote>
      <Panel title="Hashes" out>
        {any ? (
          <ul className="grid gap-3">
            {HASH_ALGOS.map((a) => (
              <li key={a} className="grid gap-1.5">
                <div className="flex items-center justify-between gap-2"><span className="text-sm font-bold">{a}</span><span className="flex items-center gap-2">{same(res[a]) && <span className="badge badge-brand">Matches</span>}<CopyButton text={show(res[a])} /></span></div>
                <p className="bg-[var(--surface-2)] break-all rounded-lg px-3 py-2 font-mono text-xs">{show(res[a])}</p>
              </li>
            ))}
          </ul>
        ) : <p className="text-muted text-sm">Type some text or pick a file to see its hashes.</p>}
      </Panel>
      <Field label="Check against a hash you were given" hint="Paste it and the matching row is marked.">
        <input className="input w-full font-mono text-sm" value={expected} onChange={(e) => setExpected(e.target.value)} spellCheck={false} placeholder="e.g. b94d27b9934d3e08…" />
      </Field>
      {want && any && !HASH_ALGOS.some((a) => same(res[a])) && <p role="status" className="text-sm font-semibold text-[#b42318]">That hash does not match any of the results above.</p>}
      <p className="text-muted text-sm">MD5 and SHA-1 are fine for checking a download, but not for passwords or anything that must resist attack. Use SHA-256 or SHA-512 for that.</p>
    </div>
  );
}

// ─── Regex tester ───
const REGEX_EXAMPLES = [
  { label: "Email addresses", pattern: "[\\w.+-]+@[\\w-]+\\.[\\w.-]+", text: "Write to hello@qubit.com or ayush.s@bookqubit.com today." },
  { label: "Web links", pattern: "https?:\\/\\/[^\\s)]+", text: "See https://www.qubittools.bookqubit.com/pdf and http://example.com/a?b=1 for more." },
  { label: "Dates (YYYY-MM-DD)", pattern: "(?<year>\\d{4})-(?<month>\\d{2})-(?<day>\\d{2})", text: "Shipped on 2026-12-17, due 2027-01-05." },
  { label: "Indian mobile numbers", pattern: "(?:\\+91[\\s-]?)?[6-9]\\d{9}", text: "Call +91 98765 43210 or 9123456780." },
  { label: "Hex colours", pattern: "#(?:[0-9a-fA-F]{3}){1,2}\\b", text: "Use #fff, #4b45d6 and #1e2230 for the theme." },
  { label: "Words in capitals", pattern: "\\b[A-Z]{2,}\\b", text: "The PDF and CSV tools use JSON and XML." },
];
function useRegexRun(args) {
  const [state, setState] = useState({ busy: false, res: null, slow: false });
  useEffect(() => {
    if (!args.pattern) { setState({ busy: false, res: null, slow: false }); return undefined; }
    let dead = false;
    let worker = null;
    let timer = null;
    const delay = setTimeout(() => {
      setState((s) => ({ ...s, busy: true, slow: false }));
      const finish = (res, slow = false) => { if (!dead) setState({ busy: false, res, slow }); };
      try {
        worker = new Worker("/vendor/qubit/regex-worker.js");
        worker.onmessage = (e) => { clearTimeout(timer); worker.terminate(); finish(e.data); };
        worker.onerror = () => { clearTimeout(timer); worker.terminate(); finish(runRegex(args)); };
        timer = setTimeout(() => { worker.terminate(); finish(null, true); }, 2000);
        worker.postMessage(args);
      } catch { finish(args.text.length < 200000 ? runRegex(args) : { ok: false, error: "This browser cannot test long text safely." }); }
    }, 220);
    return () => { dead = true; clearTimeout(delay); clearTimeout(timer); if (worker) worker.terminate(); };
  }, [args.pattern, args.flags, args.text, args.replacement]); // eslint-disable-line react-hooks/exhaustive-deps
  return state;
}
export function RegexTester() {
  const [pattern, setPattern] = useState("");
  const [flags, setFlags] = useState({ i: false, m: false, s: false, u: false });
  const [text, setText] = useState("");
  const [replace, setReplace] = useState(false);
  const [repl, setRepl] = useState("");
  const f = "g" + Object.entries(flags).filter(([, v]) => v).map(([k]) => k).join("");
  const args = useMemo(() => ({ pattern, flags: f, text, replacement: replace ? repl : null }), [pattern, f, text, replace, repl]);
  const { busy, res, slow } = useRegexRun(args);
  const segments = useMemo(() => {
    if (!res || !res.ok) return null;
    const out = [];
    let at = 0;
    res.matches.forEach((m, i) => {
      if (!m.text) return;
      if (m.index > at) out.push({ t: text.slice(at, m.index) });
      out.push({ t: m.text, hit: i });
      at = m.index + m.text.length;
    });
    if (at < text.length) out.push({ t: text.slice(at) });
    return out;
  }, [res, text]);
  const set = (k) => (v) => setFlags((p) => ({ ...p, [k]: v }));
  return (
    <div className="grid gap-5">
      <div className="grid gap-3">
        <Field label="Pattern" hint="Written the way JavaScript reads it, without the slashes.">
          <input className="input w-full font-mono" value={pattern} onChange={(e) => setPattern(e.target.value)} spellCheck={false} placeholder="\d+" aria-label="Regular expression" />
        </Field>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <Toggle checked={flags.i} onChange={set("i")}>Ignore case (i)</Toggle>
          <Toggle checked={flags.m} onChange={set("m")}>Each line on its own (m)</Toggle>
          <Toggle checked={flags.s} onChange={set("s")}>Dot matches new line (s)</Toggle>
          <Toggle checked={flags.u} onChange={set("u")}>Unicode (u)</Toggle>
          <Toggle checked={replace} onChange={setReplace}>Replace matches</Toggle>
        </div>
        {replace && <Field label="Replace with" hint="Use $1, $2 for groups, $<name> for named groups, $& for the whole match."><input className="input w-full font-mono" value={repl} onChange={(e) => setRepl(e.target.value)} spellCheck={false} /></Field>}
        <div className="flex flex-wrap items-center gap-2">
          <select className="input" aria-label="Examples" value="" onChange={(e) => { const x = REGEX_EXAMPLES[Number(e.target.value)]; if (x) { setPattern(x.pattern); setText(x.text); } }}>
            <option value="">Try an example…</option>
            {REGEX_EXAMPLES.map((x, i) => <option key={x.label} value={i}>{x.label}</option>)}
          </select>
          <button type="button" className="btn btn-ghost btn-sm" disabled={!pattern && !text} onClick={() => { setPattern(""); setText(""); setRepl(""); }}>Clear</button>
        </div>
      </div>
      <Field label="Text to search"><textarea className={textareaCls} style={{ minHeight: 160 }} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} /></Field>
      {slow && <ErrorNote>This pattern took too long and was stopped. It may be trying too many ways to match, for example nested repeats like (a+)+. Make it more specific.</ErrorNote>}
      {res && !res.ok && <ErrorNote>{res.error}</ErrorNote>}
      {res && res.ok && (
        <>
          <p role="status" aria-live="polite" className="text-sm font-semibold">{res.matches.length === 0 ? "No matches." : `${res.matches.length}${res.truncated ? "+" : ""} match${res.matches.length === 1 ? "" : "es"}`}{busy ? " …" : ""}</p>
          {segments && segments.length > 0 && (
            <Panel title="Matches in your text"><p className="whitespace-pre-wrap break-words font-mono text-sm">{segments.map((s, i) => (s.hit === undefined ? <span key={i}>{s.t}</span> : <mark key={i} className="rounded px-0.5" style={{ background: s.hit % 2 ? "#f59e0b66" : "#22c55e66", color: "inherit" }}>{s.t}</mark>))}</p></Panel>
          )}
          {res.matches.length > 0 && (
            <Panel title="Details">
              <div className="overflow-auto"><table className="w-full text-left text-sm">
                <thead><tr className="text-muted text-xs uppercase"><th className="py-1 pr-3">#</th><th className="pr-3">Match</th><th className="pr-3">Position</th><th>Groups</th></tr></thead>
                <tbody>{res.matches.slice(0, 200).map((m, i) => (
                  <tr key={i} className="border-t border-[var(--line)] align-top">
                    <td className="py-1.5 pr-3 tabular-nums">{i + 1}</td>
                    <td className="break-all pr-3 font-mono">{m.text === "" ? <em className="text-muted">(empty)</em> : m.text}</td>
                    <td className="pr-3 tabular-nums">{m.index}</td>
                    <td className="break-all font-mono text-xs">{[...m.groups.map((g, k) => `${k + 1}: ${g === null ? "—" : g}`), ...Object.entries(m.named).map(([k, v]) => `${k}: ${v === undefined ? "—" : v}`)].join("  ·  ") || "—"}</td>
                  </tr>))}</tbody>
              </table></div>
              {res.matches.length > 200 && <p className="text-muted mt-2 text-xs">Showing the first 200 matches.</p>}
              {res.truncated && <p className="text-muted mt-2 text-xs">Stopped counting at 1,000 matches.</p>}
            </Panel>
          )}
          {res.replaced !== undefined && (
            <Panel title="Text after replacing"><pre className="max-h-72 overflow-auto whitespace-pre-wrap break-words font-mono text-sm">{res.replaced}</pre><div className="mt-3"><CopyButton text={res.replaced} label="Copy text" /></div></Panel>
          )}
        </>
      )}
    </div>
  );
}

// ─── Text diff ───
function sideBySide(ops) {
  const rows = [];
  let i = 0;
  while (i < ops.length) {
    if (ops[i].type === "eq") { rows.push({ l: ops[i], r: ops[i] }); i++; continue; }
    const dels = [];
    const adds = [];
    while (i < ops.length && ops[i].type === "del") dels.push(ops[i++]);
    while (i < ops.length && ops[i].type === "add") adds.push(ops[i++]);
    for (let k = 0; k < Math.max(dels.length, adds.length); k++) rows.push({ l: dels[k] || null, r: adds[k] || null });
  }
  return rows;
}
const RED = "#e5484d26";
const GREEN = "#16a34a26";
export function TextDiff() {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [ignoreCase, setIgnoreCase] = useState(false);
  const [ignoreSpace, setIgnoreSpace] = useState(false);
  const [view, setView] = useState("side");
  const fa = useRef(null);
  const fb = useRef(null);
  const { d, err } = useMemo(() => {
    if (!a && !b) return { d: null, err: "" };
    try { return { d: diffLines(a, b, { ignoreCase, ignoreSpace }), err: "" }; } catch (e) { return { d: null, err: e.message }; }
  }, [a, b, ignoreCase, ignoreSpace]);
  const rows = useMemo(() => (d ? sideBySide(d.ops) : []), [d]);
  const load = (set) => async (e) => { const f = e.target.files && e.target.files[0]; e.target.value = ""; if (f) set(await f.text()); };
  const cell = (o, side) => (
    <div className="flex min-w-0 gap-2 px-2 py-0.5" style={{ background: !o || o.type === "eq" ? undefined : o.type === "del" ? RED : GREEN }}>
      <span className="text-muted w-8 shrink-0 select-none text-right tabular-nums">{o ? (side === "l" ? o.a : o.b) : ""}</span>
      <span className="min-w-0 whitespace-pre-wrap break-words">{o ? o.text || " " : ""}</span>
    </div>
  );
  return (
    <div className="grid gap-5">
      <div className="grid gap-4 lg:grid-cols-2">
        <Field label="Original text"><textarea className={textareaCls} style={{ minHeight: 220 }} value={a} onChange={(e) => setA(e.target.value)} spellCheck={false} /></Field>
        <Field label="Changed text"><textarea className={textareaCls} style={{ minHeight: 220 }} value={b} onChange={(e) => setB(e.target.value)} spellCheck={false} /></Field>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Toggle checked={ignoreCase} onChange={setIgnoreCase}>Ignore capitals</Toggle>
        <Toggle checked={ignoreSpace} onChange={setIgnoreSpace}>Ignore spaces</Toggle>
        <Segmented label="View" value={view} onChange={setView} options={[{ value: "side", label: "Side by side" }, { value: "lines", label: "One list" }]} />
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setA("apple\nbanana\ncherry\nfig"); setB("apple\nblueberry\ncherry\ndate\nfig"); }}>Try an example</button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => fa.current && fa.current.click()}>Open original</button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => fb.current && fb.current.click()}>Open changed</button>
        <button type="button" className="btn btn-ghost btn-sm" disabled={!a && !b} onClick={() => { setA(b); setB(a); }}>Swap</button>
        <button type="button" className="btn btn-ghost btn-sm" disabled={!a && !b} onClick={() => { setA(""); setB(""); }}>Clear</button>
        <input ref={fa} type="file" hidden onChange={load(setA)} /><input ref={fb} type="file" hidden onChange={load(setB)} />
      </div>
      <ErrorNote>{err}</ErrorNote>
      {d && (
        <>
          <div className="flex flex-wrap items-center gap-2" role="status" aria-live="polite">
            {d.stats.added + d.stats.removed === 0 ? <span className="badge badge-brand">The texts are the same</span> : (
              <><span className="badge" style={{ background: GREEN }}>{d.stats.added} added</span><span className="badge" style={{ background: RED }}>{d.stats.removed} removed</span><span className="badge">{d.stats.same} unchanged</span></>
            )}
            <CopyButton text={diffToText(d.ops)} label="Copy as text" />
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => saveBlob(new Blob([diffToText(d.ops)], { type: "text/plain;charset=utf-8" }), "diff.txt")}>Download</button>
          </div>
          <div className="card overflow-auto py-1 font-mono text-xs sm:text-sm" style={{ maxHeight: 560 }}>
            {view === "side"
              ? rows.map((r, i) => <div key={i} className="grid grid-cols-2 divide-x divide-[var(--line)]">{cell(r.l, "l")}{cell(r.r, "r")}</div>)
              : d.ops.map((o, i) => (
                <div key={i} className="flex gap-2 px-2 py-0.5" style={{ background: o.type === "eq" ? undefined : o.type === "del" ? RED : GREEN }}>
                  <span className="text-muted w-12 shrink-0 select-none text-right tabular-nums">{o.type === "add" ? o.b : o.a}</span>
                  <span className="w-4 shrink-0 select-none font-bold">{o.type === "add" ? "+" : o.type === "del" ? "−" : ""}</span>
                  <span className="min-w-0 whitespace-pre-wrap break-words">{o.text || " "}</span>
                </div>))}
          </div>
        </>
      )}
    </div>
  );
}
