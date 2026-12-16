"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Icon from "@/components/Icon";
import AppMenu from "@/components/AppMenu";
import AuthButton from "@/components/AuthButton";
import PrefsMenu from "@/components/layout/PrefsMenu";
import HeaderSearch from "@/components/section/HeaderSearch";
import { BrandMark } from "@/components/Logo";
import { QUBIT_TOOLS, THEMES, TOOL_CATEGORIES, searchTools } from "@/lib/qubit-tools.js";

// QubitTools' own header. On a desktop it is two rows: the logo, one wide search box and your account on the first; the
// Tools menu and a chip for every kind of tool on the second. On a phone it is the shared single row with a chip strip.
// Its background is solid on purpose: a backdrop filter would trap the fixed preferences drawer.

const POPULAR = ["merge-pdf", "compress-image", "word-counter", "json-formatter", "qr-code", "emi-calculator"];

// Name matches first (starting with the words typed, then containing them), then matches in the description or keywords.
function rank(q) {
  const s = q.trim().toLowerCase();
  if (!s) return POPULAR.map((id) => QUBIT_TOOLS.find((t) => t.id === id)).filter(Boolean);
  const score = (t) => { const n = t.name.toLowerCase(); return n.startsWith(s) ? 0 : n.split(/\s+/).some((w) => w.startsWith(s)) ? 1 : n.includes(s) ? 2 : 3; };
  return searchTools(s).map((t) => [score(t), t]).sort((a, b) => a[0] - b[0]).map((x) => x[1]).slice(0, 8);
}

function ToolSearch({ base }) {
  const router = useRouter();
  const box = useRef(null);
  const input = useRef(null);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(0);
  const list = useMemo(() => rank(q), [q]);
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
  const go = (t) => { setOpen(false); setQ(""); input.current?.blur(); router.push(`${base}/${t.id}`); };
  const onKey = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setAt((i) => Math.min(i + 1, list.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setAt((i) => Math.max(i - 1, 0)); }
    else if (e.key === "Enter") { e.preventDefault(); if (list[at]) go(list[at]); }
    else if (e.key === "Escape") { setOpen(false); input.current?.blur(); }
  };
  const showList = open && (list.length > 0 || q.trim());
  return (
    <div ref={box} className="relative w-full">
      <form role="search" onSubmit={(e) => e.preventDefault()} className="relative">
        <Icon name="search" size={17} className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
        <input
          ref={input} value={q} onChange={(e) => { setQ(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)} onKeyDown={onKey}
          type="text" role="combobox" aria-expanded={!!showList} aria-controls="tool-search-list" aria-autocomplete="list" aria-activedescendant={showList && list[at] ? `tool-opt-${list[at].id}` : undefined}
          aria-label={`Search ${QUBIT_TOOLS.length} tools`} placeholder={`Search ${QUBIT_TOOLS.length} tools, like PDF, EMI or DNA`} autoComplete="off" spellCheck={false} enterKeyHint="go"
          className="h-11 w-full rounded-full border border-[var(--line)] bg-[var(--surface)] ps-11 pe-12 text-sm text-[var(--fg)] outline-none placeholder:text-[var(--muted)] focus:border-[var(--ring)] focus:ring-4 focus:ring-[color-mix(in_srgb,var(--ring)_25%,transparent)]"
        />
        {q ? (
          <button type="button" aria-label="Clear search" onClick={() => { setQ(""); input.current?.focus(); }} className="absolute end-3 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-[var(--muted)] hover:bg-[var(--surface-2)]"><Icon name="x" size={14} /></button>
        ) : (
          <kbd aria-hidden className="pointer-events-none absolute end-4 top-1/2 -translate-y-1/2 rounded border border-[var(--line)] px-1.5 text-xs text-[var(--muted)]">/</kbd>
        )}
      </form>
      {showList && (
        <div className="absolute inset-x-0 top-[calc(100%+8px)] z-10 overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--bg)] shadow-2xl">
          {!q.trim() && <p className="px-4 pt-3 text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">Popular</p>}
          <ul id="tool-search-list" role="listbox" aria-label="Tools" className="max-h-[60vh] overflow-y-auto p-2">
            {list.map((t, i) => (
              <li key={t.id} id={`tool-opt-${t.id}`} role="option" aria-selected={i === at}>
                <Link href={`${base}/${t.id}`} prefetch={false} onClick={() => { setOpen(false); setQ(""); }} onMouseEnter={() => setAt(i)}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2 ${i === at ? "bg-[var(--surface-2)]" : ""}`}>
                  <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-white" style={{ background: t.tone }}><Icon name={t.icon} size={17} /></span>
                  <span className="min-w-0 flex-1"><b className="block truncate text-sm">{t.name}</b><span className="block truncate text-xs text-[var(--muted)]">{t.about}</span></span>
                  <span className="text-xs text-[var(--muted)]">{TOOL_CATEGORIES.find((c) => c.id === t.cat)?.label}</span>
                </Link>
              </li>
            ))}
            {q.trim() && list.length === 0 && <li className="p-4 text-center text-sm text-[var(--muted)]">No tool matches “{q.trim()}”. Try a shorter word.</li>}
          </ul>
        </div>
      )}
    </div>
  );
}

export default function ToolsHeader({ section, lang, home, mainHref, labels, canSignIn, prefs, search }) {
  const pathname = usePathname() || "";
  const query = useSearchParams()?.toString() || "";
  const base = `/${lang}/${section.segment}`;
  const [apps, setApps] = useState(false);
  const [menu, setMenu] = useState(false);
  const appBox = useRef(null);
  const menuBox = useRef(null);
  const navRef = useRef(null);
  const navRefM = useRef(null);
  const [edgeM, setEdgeM] = useState({ l: false, r: false });
  const [drop, setDrop] = useState(null); // the open chip dropdown: { id, left, top }
  const [edge, setEdge] = useState({ l: false, r: false }); // is there more chips hidden to the left or right?
  useEffect(() => { setMenu(false); setDrop(null); }, [pathname, query]);
  useEffect(() => {
    if (!apps && !menu) return;
    const away = (e) => {
      if (apps && !appBox.current?.contains(e.target)) setApps(false);
      if (menu && !menuBox.current?.contains(e.target)) setMenu(false);
    };
    const esc = (e) => { if (e.key === "Escape") { setApps(false); setMenu(false); } };
    document.addEventListener("mousedown", away);
    document.addEventListener("touchstart", away);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", away); document.removeEventListener("touchstart", away); document.removeEventListener("keydown", esc); };
  }, [apps, menu]);

  // The chip row scrolls sideways. With a mouse that needs help: the wheel moves it, and arrows show when chips are hidden.
  useEffect(() => {
    const wire = (n, setE) => {
      if (!n) return () => {};
      const measure = () => setE((e) => {
        const l = n.scrollLeft > 2, r = n.scrollLeft + n.clientWidth < n.scrollWidth - 2;
        return e.l === l && e.r === r ? e : { l, r };
      });
      const onWheel = (e) => {
        if (Math.abs(e.deltaY) <= Math.abs(e.deltaX) || n.scrollWidth <= n.clientWidth) return;
        const max = n.scrollWidth - n.clientWidth;
        if ((e.deltaY < 0 && n.scrollLeft <= 0) || (e.deltaY > 0 && n.scrollLeft >= max)) return; // at the end: let the page scroll
        e.preventDefault();
        n.scrollLeft += e.deltaY;
      };
      const onScroll = () => { measure(); setDrop(null); };
      measure();
      n.addEventListener("wheel", onWheel, { passive: false });
      n.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", measure);
      const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
      if (ro) ro.observe(n);
      return () => {
        n.removeEventListener("wheel", onWheel);
        n.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", measure);
        if (ro) ro.disconnect();
      };
    };
    const offs = [wire(navRef.current, setEdge), wire(navRefM.current, setEdgeM)];
    return () => offs.forEach((f) => f());
  }, []);
  // Bring the chip of the kind you are on into view.
  useEffect(() => {
    [navRef.current, navRefM.current].forEach((n) => {
      const el = n && n.querySelector("[aria-current=page],[data-mine=true]");
      if (!n || !el || n.clientWidth === 0) return;
      const a = el.getBoundingClientRect(), b = n.getBoundingClientRect();
      if (a.left < b.left + 8 || a.right > b.right - 8) n.scrollTo({ left: n.scrollLeft + (a.left - b.left) - 48 });
    });
  }, [pathname, query]);
  // The chip dropdown closes on a click elsewhere, on Escape and when the window changes size.
  useEffect(() => {
    if (!drop) return undefined;
    const away = (e) => { if (!(e.target.closest && e.target.closest("[data-chip-drop],[data-chip-arrow]"))) setDrop(null); };
    const esc = (e) => { if (e.key === "Escape") setDrop(null); };
    const close = () => setDrop(null);
    document.addEventListener("mousedown", away);
    document.addEventListener("touchstart", away);
    document.addEventListener("keydown", esc);
    window.addEventListener("resize", close);
    return () => { document.removeEventListener("mousedown", away); document.removeEventListener("touchstart", away); document.removeEventListener("keydown", esc); window.removeEventListener("resize", close); };
  }, [drop]);
  const scrollChips = (dir, ref = navRef) => { const n = ref.current; if (n) n.scrollBy({ left: dir * Math.max(160, n.clientWidth * 0.7), behavior: "smooth" }); };

  const atHome = pathname === base || pathname === "/";
  const segs = pathname.split("/").filter(Boolean);
  const here = QUBIT_TOOLS.find((t) => segs.includes(t.id)); // the tool you are on, if any
  const active = (path) => {
    if (path.startsWith("?")) return atHome && query === path.slice(1);
    if (!path) return atHome && !query;
    return pathname.startsWith(base + path);
  };
  const catOf = (path) => (path.startsWith("?cat=") ? path.slice(5) : "");
  const chip = (l) => {
    const on = active(l.path);
    const mine = !on && here && catOf(l.path) === here.cat; // the kind of the tool you are on
    return (
      <Link key={l.label} href={`${base}${l.path}`} prefetch={false} aria-current={on ? "page" : undefined}
        className={`flex h-8 shrink-0 items-center whitespace-nowrap rounded-full border px-3 text-sm font-semibold transition-colors ${on ? "border-transparent bg-[var(--fg)] text-[var(--bg)]" : mine ? "border-[var(--fg)] text-[var(--fg)]" : "border-[var(--line)] bg-[var(--surface)] text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--fg)]"}`}>
        {l.label}
      </Link>
    );
  };
  // Desktop chip: the kind's name goes to its page, and the small arrow next to it opens a list of its tools. Both can be clicked.
  const deskChip = (l) => {
    const cat = catOf(l.path);
    if (!cat) return chip(l);
    const on = active(l.path);
    const mine = !on && here && cat === here.cat;
    const open = drop && drop.id === cat;
    const toggle = (e) => {
      if (open) { setDrop(null); return; }
      const r = e.currentTarget.parentElement.getBoundingClientRect();
      setMenu(false);
      setDrop({ id: cat, left: Math.max(8, Math.min(r.left, window.innerWidth - 296)), top: r.bottom + 6 });
    };
    return (
      <div key={l.label} data-mine={mine ? "true" : undefined}
        className={`flex h-8 shrink-0 items-center rounded-full border text-sm font-semibold transition-colors ${on ? "border-transparent bg-[var(--fg)] text-[var(--bg)]" : mine || open ? "border-[var(--fg)] text-[var(--fg)]" : "border-[var(--line)] bg-[var(--surface)] text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--fg)]"}`}>
        <Link href={`${base}${l.path}`} prefetch={false} aria-current={on ? "page" : undefined} className="flex h-full items-center whitespace-nowrap rounded-s-full ps-3 pe-2.5">{l.label}</Link>
        <span aria-hidden className="h-4 w-px shrink-0 bg-current opacity-30" />
        <button type="button" data-chip-arrow onClick={toggle} aria-haspopup="true" aria-expanded={!!open} aria-label={`${l.label}: list the tools`}
          className="grid h-full w-7 place-items-center rounded-e-full opacity-80 hover:opacity-100 focus-visible:opacity-100">
          <Icon name="chevronDown" size={13} className={`transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
      </div>
    );
  };
  const toolsByCat = useMemo(() => TOOL_CATEGORIES.map((c) => ({ ...c, tools: QUBIT_TOOLS.filter((t) => t.cat === c.id) })), []);

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--line)] bg-[var(--bg)]">
      <div className="container-bq flex h-14 items-center gap-3 lg:h-16">
        <div ref={appBox} className="relative flex shrink-0 items-center gap-1 lg:w-56">
          <Link href={home} prefetch={false} className="flex items-center gap-2 text-base font-bold tracking-tight text-[var(--fg)]">
            <BrandMark app={section.id} size={32} />
            <span className="hidden whitespace-nowrap min-[420px]:inline">{section.name}</span>
          </Link>
          <button type="button" onClick={() => setApps((o) => !o)} aria-expanded={apps} aria-label="Switch between BookQubit and its other apps"
            className="grid h-7 w-7 place-items-center rounded-full text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--fg)]">
            <Icon name="chevronDown" size={14} className={`transition-transform ${apps ? "rotate-180" : ""}`} />
          </button>
          {apps && <AppMenu current={section.id} onClose={() => setApps(false)} className="animate-pop top-[calc(100%+10px)]" hrefs={{ books: mainHref, [section.id]: home }} />}
        </div>
        <div className="mx-auto hidden w-full max-w-2xl md:block"><ToolSearch base={base} /></div>
        <div className="ms-auto flex shrink-0 items-center justify-end gap-2 md:ms-0 lg:w-56">
          <div className="md:hidden">{search && <HeaderSearch id={section.id} shortcut={false} {...search} />}</div>
          {prefs && <PrefsMenu lang={lang} theme={prefs.theme} languages={prefs.languages} themes={prefs.themes} appPath={`/${section.segment}`} />}
          <AuthButton labels={labels} mainHref={mainHref} canSignIn={canSignIn} />
        </div>
      </div>

      {/* Row two (desktop): the Tools menu, then one chip for each kind of tool. */}
      <div ref={menuBox} className="hidden border-t border-[var(--line)] md:block">
        <div className="container-bq flex h-12 items-center gap-3">
          <button type="button" onClick={() => { setDrop(null); setMenu((o) => !o); }} aria-expanded={menu} aria-controls="tools-menu"
            className={`flex h-8 shrink-0 items-center gap-2 rounded-full px-3.5 text-sm font-bold transition-colors ${menu ? "bg-[var(--fg)] text-[var(--bg)]" : "bg-[var(--surface-2)] text-[var(--fg)] hover:bg-[var(--surface-3,var(--surface-2))]"}`}>
            <Icon name="grid" size={15} /> Tools <Icon name="chevronDown" size={13} className={`transition-transform ${menu ? "rotate-180" : ""}`} />
          </button>
          {section.links.filter((l) => !l.path).map(chip)}
          <span aria-hidden className="h-5 w-px shrink-0 bg-[var(--line)]" />
          <div className="relative min-w-0 flex-1">
            <nav ref={navRef} className="no-scrollbar flex gap-1.5 overflow-x-auto py-1" aria-label={`${section.name} kinds of tools`}>{section.links.filter((l) => l.path).map(deskChip)}</nav>
            {edge.l && (
              <div className="pointer-events-none absolute inset-y-0 start-0 flex w-14 items-center bg-gradient-to-r from-[var(--bg)] via-[var(--bg)] to-transparent">
                <button type="button" onClick={() => scrollChips(-1)} aria-label="Show earlier kinds of tools" className="pointer-events-auto grid h-8 w-8 place-items-center rounded-full border border-[var(--line)] bg-[var(--bg)] text-[var(--fg)] shadow-sm hover:bg-[var(--surface-2)]"><Icon name="chevronLeft" size={16} /></button>
              </div>
            )}
            {edge.r && (
              <div className="pointer-events-none absolute inset-y-0 end-0 flex w-14 items-center justify-end bg-gradient-to-l from-[var(--bg)] via-[var(--bg)] to-transparent">
                <button type="button" onClick={() => scrollChips(1)} aria-label="Show more kinds of tools" className="pointer-events-auto grid h-8 w-8 place-items-center rounded-full border border-[var(--line)] bg-[var(--bg)] text-[var(--fg)] shadow-sm hover:bg-[var(--surface-2)]"><Icon name="chevronRight" size={16} /></button>
              </div>
            )}
          </div>
        </div>
        {menu && (
          <div id="tools-menu" className="animate-pop absolute inset-x-0 top-full max-h-[calc(100vh-8rem)] overflow-y-auto border-b border-[var(--line)] bg-[var(--bg)] shadow-2xl">
            <div className="container-bq flex flex-wrap items-center gap-2 border-b border-[var(--line)] pb-4 pt-5">
              <span className="me-1 text-sm font-bold text-[var(--muted)]">Suggested for</span>
              {THEMES.map((th) => (
                <Link key={th.id} href={`${base}?for=${th.id}`} prefetch={false} className="inline-flex h-9 items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)] ps-1.5 pe-3 text-sm font-semibold text-[var(--fg)] hover:bg-[var(--surface-2)]">
                  <span aria-hidden className="grid h-6 w-6 place-items-center rounded-full text-white" style={{ background: th.tone }}><Icon name={th.icon} size={13} /></span>{th.label}
                </Link>
              ))}
            </div>
            <div className="container-bq grid grid-cols-2 gap-x-6 gap-y-6 py-6 lg:grid-cols-3 xl:grid-cols-4">
              {toolsByCat.map((c) => (
                <section key={c.id} className="min-w-0">
                  <Link href={`${base}?cat=${c.id}`} prefetch={false} className="mb-1 flex items-baseline gap-2 px-2 text-sm font-bold text-[var(--fg)] hover:underline">
                    {c.label}<span className="text-xs font-semibold text-[var(--muted)]">{c.tools.length}</span>
                  </Link>
                  <ul>
                    {c.tools.map((t) => (
                      <li key={t.id}>
                        <Link href={`${base}/${t.id}`} prefetch={false} aria-current={here?.id === t.id ? "page" : undefined} className={`menu-item !py-1.5 ${here?.id === t.id ? "font-bold" : ""}`}>
                          <span aria-hidden className="grid h-6 w-6 shrink-0 place-items-center rounded-md text-white" style={{ background: t.tone }}><Icon name={t.icon} size={13} /></span>
                          <span className="truncate text-sm">{t.name}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* The tools of one kind, opened from the arrow on its chip. It sits outside the chip row because that row scrolls and would clip it. */}
      {drop && (() => {
        const c = toolsByCat.find((x) => x.id === drop.id);
        if (!c) return null;
        return (
          <div data-chip-drop role="menu" aria-label={`${c.label} tools`} style={{ left: drop.left, top: drop.top }}
            className="animate-pop fixed z-[60] max-h-[min(70vh,30rem)] w-72 max-w-[calc(100vw-1rem)] overflow-y-auto rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-2 shadow-2xl">
            <Link href={`${base}?cat=${c.id}`} prefetch={false} role="menuitem" onClick={() => setDrop(null)} className="menu-item !py-1.5 font-bold">
              <span className="truncate text-sm">All {c.label}</span><span className="ms-auto text-xs font-semibold text-[var(--muted)]">{c.tools.length}</span>
            </Link>
            <ul>
              {c.tools.map((t) => (
                <li key={t.id}>
                  <Link href={`${base}/${t.id}`} prefetch={false} role="menuitem" onClick={() => setDrop(null)} aria-current={here?.id === t.id ? "page" : undefined} className={`menu-item !py-1.5 ${here?.id === t.id ? "font-bold" : ""}`}>
                    <span aria-hidden className="grid h-6 w-6 shrink-0 place-items-center rounded-md text-white" style={{ background: t.tone }}><Icon name={t.icon} size={13} /></span>
                    <span className="truncate text-sm">{t.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        );
      })()}

      {/* Phone: the same chips under the first row. It swipes (or scrolls with a mouse or the arrows) and each kind has the same arrow dropdown. */}
      <div className="relative md:hidden">
        <nav ref={navRefM} className="no-scrollbar container-bq flex gap-1.5 overflow-x-auto pb-2" aria-label={`${section.name} kinds of tools`}>{section.links.map(deskChip)}</nav>
        {edgeM.l && (
          <div className="pointer-events-none absolute bottom-2 start-0 top-0 flex w-12 items-center bg-gradient-to-r from-[var(--bg)] via-[var(--bg)] to-transparent">
            <button type="button" onClick={() => scrollChips(-1, navRefM)} aria-label="Show earlier kinds of tools" className="pointer-events-auto ms-1 grid h-8 w-8 place-items-center rounded-full border border-[var(--line)] bg-[var(--bg)] text-[var(--fg)] shadow-sm"><Icon name="chevronLeft" size={16} /></button>
          </div>
        )}
        {edgeM.r && (
          <div className="pointer-events-none absolute bottom-2 end-0 top-0 flex w-12 items-center justify-end bg-gradient-to-l from-[var(--bg)] via-[var(--bg)] to-transparent">
            <button type="button" onClick={() => scrollChips(1, navRefM)} aria-label="Show more kinds of tools" className="pointer-events-auto me-1 grid h-8 w-8 place-items-center rounded-full border border-[var(--line)] bg-[var(--bg)] text-[var(--fg)] shadow-sm"><Icon name="chevronRight" size={16} /></button>
          </div>
        )}
      </div>
    </header>
  );
}
