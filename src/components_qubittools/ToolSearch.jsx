"use client";

// The tool search: type, see matching tools at once, arrow keys to move, Enter to open. "/" focuses whichever copy is on
// screen. The header carries the small copy; the hub's home page carries the large one (`size="hero"`) and hides the header's.
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Icon from "@/components/Icon";
import { QUBIT_TOOLS, TOOL_CATEGORIES } from "@/lib/qubit-tools.js";
import { CALC_TOTAL } from "@/lib/qubit-tools-count.js";
import { useAllTools } from "./use-all-tools";
import { useSite } from "./site-context";
import { count } from "./count";
import { POPULAR } from "./popular";

// Name matches first (starting with the words typed, then containing them), then matches in the description or keywords.
export function rankTools(q, tools, popular = null, max = 8) {
  const s = q.trim().toLowerCase();
  if (!s) return popular || POPULAR.map((id) => QUBIT_TOOLS.find((t) => t.id === id)).filter(Boolean);
  const words = s.split(/\s+/);
  const score = (t) => { const n = t.name.toLowerCase(); return n.startsWith(s) ? 0 : n.split(/\s+/).some((w) => w.startsWith(s)) ? 1 : n.includes(s) ? 2 : words.every((w) => n.includes(w)) ? 3 : 4; };
  // Every word has to be somewhere in the tool, in any order: "volume cone" finds the cone volume calculator.
  return tools.filter((t) => { const all = `${t.name} ${t.about} ${t.keywords} ${t.cat}`.toLowerCase(); return words.every((w) => all.includes(w)); })
    .map((t) => [score(t), t]).sort((a, b) => a[0] - b[0] || a[1].name.length - b[1].name.length).map((x) => x[1]).slice(0, max);
}

const catLabel = (id) => TOOL_CATEGORIES.find((c) => c.id === id)?.label;

// `focus` puts the cursor in it when it appears (the header's search dialog); `onPick` runs when a tool is chosen.
export default function ToolSearch({ size = "header", focus = false, onPick }) {
  const hero = size === "hero";
  const ids = `tool-search-${size}${focus ? "-dialog" : ""}`;
  const router = useRouter();
  const box = useRef(null);
  const input = useRef(null);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(0);
  const [tools, loadTools] = useAllTools();
  useEffect(() => { if (open) loadTools(); }, [open, loadTools]);
  useEffect(() => { if (focus) input.current?.focus(); }, [focus]);
  const { popular, off } = useSite();
  const list = useMemo(() => rankTools(q, tools, popular), [q, tools, popular]);
  // A search that still finds nothing two seconds after the last letter is counted, so the owner knows what is missing.
  const nothing = list.length === 0 && tools.length > QUBIT_TOOLS.length ? q.trim() : "";
  useEffect(() => { if (nothing.length < 3) return undefined; const t = setTimeout(() => count({ miss: nothing }), 2000); return () => clearTimeout(t); }, [nothing]);
  useEffect(() => { setAt(0); }, [q]);
  useEffect(() => {
    const keys = (e) => {
      const typing = /^(input|textarea|select)$/i.test(e.target.tagName) || e.target.isContentEditable;
      if (e.key === "/" && !typing && input.current && input.current.offsetParent) { e.preventDefault(); input.current.focus(); setOpen(true); }
    };
    const away = (e) => { if (!box.current?.contains(e.target)) setOpen(false); };
    document.addEventListener("keydown", keys);
    document.addEventListener("mousedown", away);
    return () => { document.removeEventListener("keydown", keys); document.removeEventListener("mousedown", away); };
  }, []);
  const go = (t) => { setOpen(false); setQ(""); input.current?.blur(); onPick?.(); router.push(`/${t.id}`); };
  const onKey = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setAt((i) => Math.min(i + 1, list.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setAt((i) => Math.max(i - 1, 0)); }
    else if (e.key === "Enter") { e.preventDefault(); if (list[at]) go(list[at]); }
    else if (e.key === "Escape" && !focus) { setOpen(false); input.current?.blur(); }
  };
  const showList = open && (list.length > 0 || q.trim());
  const label = `Search ${(QUBIT_TOOLS.length + CALC_TOTAL - off.length).toLocaleString("en-US")} tools`;
  return (
    <div ref={box} className="relative w-full">
      <form role="search" onSubmit={(e) => e.preventDefault()} className="relative">
        <Icon name="search" size={hero ? 22 : 17} className={`pointer-events-none absolute top-1/2 z-10 -translate-y-1/2 text-[var(--muted)] ${hero ? "start-5" : "start-4"}`} />
        <input
          ref={input} value={q} onChange={(e) => { setQ(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)} onKeyDown={onKey}
          type="text" role="combobox" aria-expanded={!!showList} aria-controls={`${ids}-list`} aria-autocomplete="list" aria-activedescendant={showList && list[at] ? `${ids}-${list[at].id}` : undefined}
          aria-label={label} placeholder={hero ? "Try “merge pdf” or “bmi”" : `${label}, like PDF, EMI or DNA`} autoComplete="off" spellCheck={false} enterKeyHint="go"
          className={hero ? "qt-hero-search" : "h-11 w-full rounded-full border border-[var(--line)] bg-[var(--surface)] ps-11 pe-12 text-sm text-[var(--fg)] outline-none placeholder:text-[var(--muted)] focus:border-[var(--ring)] focus:ring-4 focus:ring-[color-mix(in_srgb,var(--ring)_25%,transparent)]"}
        />
        {q ? (
          <button type="button" aria-label="Clear search" onClick={() => { setQ(""); input.current?.focus(); }} className={`absolute top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-[var(--muted)] hover:bg-[var(--surface-2)] ${hero ? "end-4" : "end-3"}`}><Icon name="x" size={15} /></button>
        ) : (
          <kbd aria-hidden className={`pointer-events-none absolute top-1/2 hidden -translate-y-1/2 rounded-md border border-[var(--line-strong)] px-1.5 text-xs text-[var(--muted)] sm:block ${hero ? "end-5" : "end-4"}`}>/</kbd>
        )}
      </form>
      {showList && (
        <div className="absolute inset-x-0 top-[calc(100%+8px)] z-30 overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)] shadow-2xl">
          {!q.trim() && <p className="px-4 pt-3 text-xs font-semibold text-[var(--muted)]">Popular tools</p>}
          <ul id={`${ids}-list`} role="listbox" aria-label="Tools" className="max-h-[60vh] overflow-y-auto p-2">
            {list.map((t, i) => (
              <li key={t.id} role="presentation">
                <Link id={`${ids}-${t.id}`} role="option" aria-selected={i === at} tabIndex={-1} href={`/${t.id}`} prefetch={false} onClick={() => { setOpen(false); setQ(""); onPick?.(); }} onMouseEnter={() => setAt(i)}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2 ${i === at ? "bg-[var(--surface-2)]" : ""}`}>
                  <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-white" style={{ background: t.tone }}><Icon name={t.icon} size={17} /></span>
                  <span className="min-w-0 flex-1"><b className="block truncate text-sm">{t.name}</b><span className="block truncate text-xs text-[var(--muted)]">{t.about}</span></span>
                  <span className="hidden text-xs text-[var(--muted)] sm:block">{catLabel(t.cat)}</span>
                  {i === at && <Icon name="cornerDownLeft" size={14} className="hidden shrink-0 text-[var(--muted)] sm:block" />}
                </Link>
              </li>
            ))}
            {q.trim() && list.length === 0 && <li role="presentation" className="p-4 text-center text-sm text-[var(--muted)]">No tool matches “{q.trim()}”. Try a shorter word, like “pdf” or “image”.</li>}
          </ul>
        </div>
      )}
    </div>
  );
}
