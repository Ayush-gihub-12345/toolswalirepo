"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Icon from "@/components/Icon";
import { packText, unpackText } from "@/lib/qubit/p2p.js";
import { addLink, hostOf, listLinks, normalizeUrl, parseHash, readStore, removeLink, writeStore } from "@/lib/qubit/shortlinks.js";
import { CopyButton, ErrorNote, Field, Panel } from "../kit.jsx";
import { drawQr } from "../utils.js";

// Short links with no server and no database: the list is kept in this browser's storage.
// A "portable" link carries the address inside the link itself, so it works on any device.

const base = () => `${location.origin}${location.pathname}`;
const when = (t) => new Date(t).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

function Qr({ text }) {
  const ref = useRef(null);
  useEffect(() => { if (ref.current) drawQr(ref.current, text, { size: 160 }); }, [text]);
  return <canvas ref={ref} className="rounded-lg border border-[var(--line,rgba(0,0,0,.1))] bg-white" aria-label="QR code for the link" />;
}

// Shown when someone opens a short link: we never redirect silently, so this page cannot be used to hide where a link goes.
function Landing({ target, onMake }) {
  if (target.error) {
    return (
      <div className="grid gap-4">
        <ErrorNote>{target.error}</ErrorNote>
        <div><button type="button" className="btn btn-primary" onClick={onMake}>Make a short link</button></div>
      </div>
    );
  }
  return (
    <Panel title="This link goes to">
      <p className="text-lg font-semibold break-all">{hostOf(target.url)}</p>
      <p className="text-muted mt-1 text-sm break-all">{target.url}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <a className="btn btn-primary" href={target.url} rel="noopener noreferrer nofollow">Continue <Icon name="external" size={16} /></a>
        <button type="button" className="btn btn-ghost" onClick={onMake}>Make my own short link</button>
      </div>
      <p className="text-muted mt-3 text-xs">Only continue if you trust the sender. QubitTools does not check the destination.</p>
    </Panel>
  );
}

export function UrlShortener() {
  const [ready, setReady] = useState(false);
  const [store, setStore] = useState({});
  const [target, setTarget] = useState(null);
  const [url, setUrl] = useState("");
  const [alias, setAlias] = useState("");
  const [error, setError] = useState("");
  const [made, setMade] = useState(null); // { code, short, portable }
  const [saveFailed, setSaveFailed] = useState(false);

  const resolveHash = useCallback(async () => {
    const h = parseHash(location.hash);
    if (!h) { setTarget(null); return; }
    if (h.kind === "code") {
      const s = readStore(localStorage);
      const hit = s[h.value];
      if (!hit || !normalizeUrl(hit.u)) { setTarget({ error: "This short link was made in a different browser, so it cannot be opened here. Ask the sender for the portable link instead." }); return; }
      writeStore(localStorage, { ...s, [h.value]: { ...hit, n: (hit.n || 0) + 1 } });
      setStore(readStore(localStorage));
      setTarget({ url: hit.u });
      return;
    }
    try {
      const u = normalizeUrl(await unpackText(h.value));
      setTarget(u ? { url: u } : { error: "That link does not hold a valid web address." });
    } catch (e) {
      setTarget({ error: e.message });
    }
  }, []);

  useEffect(() => {
    setStore(readStore(localStorage));
    resolveHash().finally(() => setReady(true));
    const on = () => resolveHash();
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, [resolveHash]);

  const makeNew = () => { history.replaceState(null, "", location.pathname); setTarget(null); };

  const shorten = async (e) => {
    e.preventDefault();
    setError("");
    const r = addLink(readStore(localStorage), url, alias);
    if (r.error) { setError(r.error); setMade(null); return; }
    setSaveFailed(!writeStore(localStorage, r.store));
    setStore(r.store);
    const packed = await packText(r.store[r.code].u);
    setMade({ code: r.code, short: `${base()}#c=${r.code}`, portable: `${base()}#u=${packed}` });
  };

  const remove = (code) => {
    const next = removeLink(readStore(localStorage), code);
    writeStore(localStorage, next);
    setStore(next);
    if (made?.code === code) setMade(null);
  };

  if (!ready) return <p className="text-muted text-sm">Loading…</p>;
  if (target) return <Landing target={target} onMake={makeNew} />;

  const items = listLinks(store);
  return (
    <div className="grid gap-6">
      <form onSubmit={shorten} className="grid gap-4">
        <Panel title="Web address">
          <Field label="Long address" hint="Paste the link you want to share. https:// is added for you.">
            <input className="input w-full" type="text" inputMode="url" autoComplete="off" spellCheck={false} placeholder="https://example.com/a/very/long/page" value={url} onChange={(e) => setUrl(e.target.value)} aria-label="Long address" />
          </Field>
          <div className="mt-4">
            <Field label="Custom name (optional)" hint="3 to 32 letters, numbers, - or _.">
              <input className="input w-full sm:max-w-xs" type="text" autoComplete="off" spellCheck={false} placeholder="my-link" value={alias} onChange={(e) => setAlias(e.target.value)} aria-label="Custom name" />
            </Field>
          </div>
          <div className="mt-4"><button type="submit" className="btn btn-primary" disabled={!url.trim()}><Icon name="zap" size={16} /> Shorten</button></div>
        </Panel>
        {error ? <ErrorNote>{error}</ErrorNote> : null}
      </form>

      {made ? (
        <Panel title="Your short link">
          <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
            <div className="grid gap-3">
              <div>
                <p className="text-sm font-semibold">Short link <span className="text-muted font-normal">(opens in this browser)</span></p>
                <p className="mt-1 font-mono text-sm break-all" data-testid="short-link">{made.short}</p>
                <div className="mt-2"><CopyButton text={made.short} label="Copy short link" /></div>
              </div>
              <div>
                <p className="text-sm font-semibold">Portable link <span className="text-muted font-normal">(opens on any device, longer)</span></p>
                <p className="text-muted mt-1 font-mono text-xs break-all">{made.portable.length > 140 ? made.portable.slice(0, 140) + "…" : made.portable}</p>
                <div className="mt-2"><CopyButton text={made.portable} label="Copy portable link" /></div>
              </div>
              {saveFailed ? <ErrorNote>This browser would not save the link (private mode or full storage). Use the portable link.</ErrorNote> : null}
            </div>
            <Qr text={made.portable} />
          </div>
        </Panel>
      ) : null}

      {items.length ? (
        <Panel title={`Saved in this browser (${items.length})`}>
          <ul className="grid gap-2">
            {items.map((l) => (
              <li key={l.code} className="card flex flex-wrap items-center gap-3 p-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{l.code} <span className="text-muted font-normal">· {hostOf(l.u)}</span></p>
                  <p className="text-muted truncate text-xs">{l.u}</p>
                  <p className="text-muted text-xs">{when(l.t)} · opened here {l.n || 0} {l.n === 1 ? "time" : "times"}</p>
                </div>
                <CopyButton text={`${base()}#c=${l.code}`} label="Copy" />
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => remove(l.code)} aria-label={`Delete ${l.code}`}><Icon name="x" size={15} /> Delete</button>
              </li>
            ))}
          </ul>
        </Panel>
      ) : null}

      <p className="text-muted text-xs leading-relaxed">
        How it works: there is no server and no database. Your short links are kept in this browser, so a short link opens only here. The portable link holds the address inside itself and works anywhere. Clearing your browser data removes the saved list.
      </p>
    </div>
  );
}
