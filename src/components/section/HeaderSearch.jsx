"use client";

// Search in an app's header. With `action` it searches that app's results page (?q=); with `items` it filters a short
// list (tools, games, thinkers) as you type. "/" opens it; recent searches are remembered in this browser.
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "@/components/Link";
import { useRouter } from "next/navigation";
import Icon from "@/components/Icon";

export default function HeaderSearch({ id, placeholder, action, items, shortcut = true, onOpen }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [recent, setRecent] = useState([]);
  const input = useRef(null);
  const router = useRouter();
  const key = `bq:search:${id}`;
  const close = useCallback(() => { setOpen(false); setQ(""); }, []);

  useEffect(() => {
    const keys = (e) => {
      const typing = /^(input|textarea|select)$/i.test(e.target.tagName) || e.target.isContentEditable;
      if (shortcut && e.key === "/" && !typing) { e.preventDefault(); setOpen(true); }
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", keys);
    return () => document.removeEventListener("keydown", keys);
  }, [close]);
  useEffect(() => {
    if (!open) return;
    onOpen?.();
    try { setRecent(JSON.parse(localStorage.getItem(key) || "[]").filter((x) => typeof x === "string")); } catch { setRecent([]); }
    input.current?.focus();
  }, [open, key]); // eslint-disable-line react-hooks/exhaustive-deps

  const go = (words) => {
    const w = words.trim();
    if (!w || !action) return;
    try { localStorage.setItem(key, JSON.stringify([w, ...recent.filter((x) => x !== w)].slice(0, 6))); } catch { /* storage off */ }
    close();
    const href = `${action}?q=${encodeURIComponent(w)}`;
    window.dispatchEvent(new CustomEvent("bq:navigating", { detail: { href } }));
    router.push(href);
  };
  const found = items ? items.filter((x) => { const all = `${x.title} ${x.sub || ""}`.toLowerCase(); return q.trim().toLowerCase().split(/\s+/).every((w) => all.includes(w)); }).slice(0, 8) : [];
  const submit = (e) => {
    e.preventDefault();
    if (action) return go(q);
    if (found[0]) { close(); router.push(found[0].href); }
  };

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-label={placeholder} title={`${placeholder} ( / )`}
        className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--fg)] hover:border-[var(--ring)]">
        <Icon name="search" size={17} />
      </button>
      {open && createPortal(
        <div className="fixed inset-0 z-[80]" role="dialog" aria-modal="true" aria-label={placeholder}>
          <button type="button" aria-label="Close search" tabIndex={-1} onClick={close} className="absolute inset-0 bg-black/45" />
          <div className="relative mx-auto mt-[8vh] w-[min(560px,92%)] overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--bg)] text-[var(--fg)] shadow-2xl">
            <form onSubmit={submit} role="search" className="flex items-center gap-3 border-b border-[var(--line)] px-4">
              <Icon name="search" size={18} className="shrink-0 text-[var(--muted)]" />
              <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} aria-label={placeholder} autoComplete="off" enterKeyHint="search"
                className="h-14 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-[var(--muted)]" />
              <button type="button" onClick={close} className="btn-icon" aria-label="Close search"><Icon name="x" size={16} /></button>
            </form>
            <div className="max-h-[60vh] overflow-y-auto p-2">
              {action && q.trim() && <button type="button" onClick={() => go(q)} className="menu-item w-full"><Icon name="search" size={15} /> Search for “{q.trim()}”</button>}
              {action && !q.trim() && (recent.length ? recent.map((r) => (
                <button key={r} type="button" onClick={() => go(r)} className="menu-item w-full"><Icon name="clock" size={15} className="text-muted" /> {r}</button>
              )) : <p className="p-4 text-center text-sm text-[var(--muted)]">Type a title and press Enter.</p>)}
              {items && found.map((x) => (
                <Link key={x.href} href={x.href} prefetch={false} onClick={close} className="menu-item">
                  <span className="min-w-0 flex-1"><b className="block truncate text-sm">{x.title}</b>{x.sub && <span className="block truncate text-xs text-[var(--muted)]">{x.sub}</span>}</span>
                  <Icon name="chevronRight" size={15} className="text-muted" />
                </Link>
              ))}
              {items && !found.length && <p className="p-4 text-center text-sm text-[var(--muted)]">Nothing matches “{q.trim()}”.</p>}
            </div>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
