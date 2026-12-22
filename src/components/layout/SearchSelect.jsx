"use client";

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import Icon from "../Icon";
import { placeList } from "@/lib/place-list";

// A dropdown with a search box, for long lists (countries, languages). The list floats on the side of the button with
// room: under it, or over it (and over the drawer's heading), never behind the drawer's bottom buttons. Keyboard: type to filter, arrows move, Enter picks, Escape closes.
// The names in the list are written exactly as given (a language in its own script, a country with its English name), so the
// page translator is told to leave them alone (data-no-translate).
// options: [{ value, label, keywords? }]. keywords are extra text that also matches (for example a country code).

const plain = (s) => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export default function SearchSelect({ label, value, options, onChange, placeholder = "Search", emptyText = "Nothing found", hint, selectClass = "", icon }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const box = useRef(null);
  const input = useRef(null);
  const button = useRef(null);
  const list = useRef(null);
  const id = useId();
  const pop = useRef(null);

  const shown = useMemo(() => {
    const q = plain(query.trim());
    if (!q) return options;
    return options.filter((o) => plain(o.label).includes(q) || (o.keywords && plain(o.keywords).includes(q)));
  }, [options, query]);

  const current = options.find((o) => o.value === value);

  const close = (refocus) => {
    setOpen(false);
    setQuery("");
    if (refocus) button.current?.focus();
  };
  const pick = (o) => {
    if (!o) return;
    onChange(o.value);
    close(true);
  };

  useEffect(() => {
    if (!open) return;
    setActive(Math.max(0, options.findIndex((o) => o.value === value)));
    input.current?.focus();
    const away = (e) => { if (!box.current?.contains(e.target)) close(false); };
    document.addEventListener("mousedown", away);
    document.addEventListener("touchstart", away);
    return () => {
      document.removeEventListener("mousedown", away);
      document.removeEventListener("touchstart", away);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Fixed position escapes the drawer's clipping. A moved (transformed) drawer counts "fixed" from its own corner, so
  // the list is first put at 0,0 to learn where that is.
  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const el = pop.current, anchor = button.current;
      if (!el || !anchor) return;
      let panel = anchor.parentElement;
      while (panel && !/(auto|scroll)/.test(getComputedStyle(panel).overflowY)) panel = panel.parentElement;
      const b = anchor.getBoundingClientRect();
      const bottom = panel ? Math.min(panel.getBoundingClientRect().bottom, window.innerHeight) : window.innerHeight;
      const { up, height } = placeList(b, { top: 0, bottom });
      el.style.top = "0px";
      el.style.left = "0px";
      el.style.width = `${b.width}px`;
      el.style.maxHeight = `${height}px`;
      const origin = el.getBoundingClientRect();
      el.style.left = `${b.left - origin.left}px`;
      el.style.top = `${(up ? b.top - 6 - el.offsetHeight : b.bottom + 6) - origin.top}px`;
    };
    place();
    window.addEventListener("resize", place);
    document.addEventListener("scroll", place, true);
    return () => { window.removeEventListener("resize", place); document.removeEventListener("scroll", place, true); };
  }, [open, shown.length]);

  // Keep the highlighted row in view, and inside the list when the search narrows it.
  useEffect(() => {
    if (active > shown.length - 1) setActive(Math.max(0, shown.length - 1));
    list.current?.children[active]?.scrollIntoView?.({ block: "nearest" });
  }, [active, shown]);

  const onKey = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((i) => Math.min(shown.length - 1, i + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((i) => Math.max(0, i - 1)); }
    else if (e.key === "Enter") { e.preventDefault(); pick(shown[active]); }
    else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(true); }
    else if (e.key === "Tab") close(false);
  };

  return (
    <div ref={box} className="space-y-1.5">
      <span id={`${id}-label`} className="flex items-center gap-2 text-sm font-semibold">
        {icon && <span aria-hidden className="prefs-ico"><Icon name={icon} size={15} /></span>}
        {label}
      </span>
      <div className="relative">
        <button
          ref={button}
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-labelledby={`${id}-label ${id}-value`}
          onClick={() => setOpen((o) => !o)}
          className={`flex w-full items-center justify-between gap-2 text-start ${selectClass}`}
        >
          <span id={`${id}-value`} className="truncate" data-no-translate="">{current?.label ?? value}</span>
          <Icon name="chevronDown" size={16} className={`shrink-0 text-[var(--muted)] transition ${open ? "rotate-180" : ""}`} />
        </button>

        {open && (
          <div ref={pop}
            className="fixed z-30 flex flex-col rounded-[var(--radius-md)] border border-[var(--line-strong,var(--line))] bg-[var(--surface)] p-1.5 shadow-2xl">
            <div className="relative shrink-0">
              <Icon name="search" size={15} className="pointer-events-none absolute start-2.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
              <input
                ref={input}
                type="search"
                role="combobox"
                aria-expanded="true"
                aria-controls={`${id}-list`}
                aria-activedescendant={shown[active] ? `${id}-o${active}` : undefined}
                aria-label={`Search ${label.toLowerCase()}`}
                autoComplete="off"
                value={query}
                placeholder={placeholder}
                onChange={(e) => { setQuery(e.target.value); setActive(0); }}
                onKeyDown={onKey}
                className="w-full rounded-lg border border-[var(--line)] bg-[var(--surface)] py-2.5 pe-3 ps-8 text-base outline-none focus:border-[var(--ring)] focus:ring-2 focus:ring-[var(--ring)]"
              />
            </div>
            <ul ref={list} id={`${id}-list`} role="listbox" aria-labelledby={`${id}-label`} className="mt-1.5 min-h-0 flex-1 overflow-y-auto overscroll-contain">
              {shown.map((o, i) => (
                <li
                  key={o.value}
                  id={`${id}-o${i}`}
                  role="option"
                  aria-selected={o.value === value}
                  data-active={i === active}
                  lang={o.lang}
                  data-no-translate=""
                  onMouseEnter={() => setActive(i)}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => pick(o)}
                  className={`flex min-h-11 cursor-pointer items-center justify-between gap-2 rounded-lg px-3 text-base ${i === active ? "bg-[var(--surface-2)] outline outline-2 -outline-offset-2 outline-[var(--ring)]" : ""} ${o.value === value ? "bg-[var(--surface-2)] font-semibold text-brand-700" : ""}`}
                >
                  <span className="truncate">{o.label}</span>
                  {o.value === value && <Icon name="check" size={15} className="shrink-0 text-brand-700" />}
                </li>
              ))}
              {!shown.length && <li className="px-3 py-3 text-sm text-[var(--muted)]">{emptyText}</li>}
            </ul>
            <span className="sr-only" role="status">{query ? `${shown.length} results` : ""}</span>
          </div>
        )}
      </div>
      {hint && <span className="text-muted block text-xs">{hint}</span>}
    </div>
  );
}
