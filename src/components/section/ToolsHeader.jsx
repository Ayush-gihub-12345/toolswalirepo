"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import Icon from "@/components/Icon";
import AppMenu from "@/components/AppMenu";
import AuthButton from "@/components/AuthButton";
import PrefsMenu from "@/components/layout/PrefsMenu";
import HeaderSearch from "@/components/section/HeaderSearch";
import ToolSearch from "@/components_qubittools/ToolSearch";
import { catLook } from "@/components_qubittools/look";
import { POPULAR } from "@/components_qubittools/popular";
import { readRecent } from "@/components/qubittools/Workbench";
import { BrandMark } from "@/components/Logo";
import { QUBIT_TOOLS, THEMES, TOOL_CATEGORIES } from "@/lib/qubit-tools.js";

// QubitTools' own header. On a desktop it is two rows: the logo, one wide search box and your account on the first; the
// Tools menu and a chip for every kind of tool on the second. On a phone it is the shared single row with a chip strip.
// Its background is solid on purpose: a backdrop filter would trap the fixed preferences drawer.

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

  // Scrolling down the page slides the header out of the way; any scroll back up brings it back. It stays put near
  // the top, while a menu or dropdown is open, and while something in it has focus (typing in the search).
  const headerRef = useRef(null);
  const [hidden, setHidden] = useState(false);
  const holdOpen = apps || menu || !!drop;
  useEffect(() => {
    let last = window.scrollY, travel = 0, frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY, d = y - last;
      last = y;
      if (y < 120 || holdOpen || headerRef.current?.contains(document.activeElement)) { travel = 0; setHidden(false); return; }
      travel = Math.sign(d) === Math.sign(travel) ? travel + d : d; // distance moved in one direction
      if (travel > 24) setHidden(true);
      else if (travel < -12) setHidden(false);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); if (frame) cancelAnimationFrame(frame); };
  }, [holdOpen]);
  useEffect(() => { if (holdOpen) setHidden(false); }, [holdOpen]);
  // The side rail and sticky asides read this to move up into the space the header leaves.
  useEffect(() => {
    document.documentElement.classList.toggle("qt-nav-hidden", hidden);
    return () => document.documentElement.classList.remove("qt-nav-hidden");
  }, [hidden]);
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
    return pathname === base + path || pathname.startsWith(`${base}${path}/`); // /pdf, not /pdf-to-jpg
  };
  const catOf = (path) => (path.startsWith("/") ? path.slice(1) : "");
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
      setDrop({ id: cat, left: Math.max(8, Math.min(r.left, window.innerWidth - 328)), top: r.bottom + 6 });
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
  // The Tools menu's side column: what you used last (read when it opens), else the popular tools.
  const [recentIds, setRecentIds] = useState([]);
  useEffect(() => { if (menu) setRecentIds(readRecent()); }, [menu]);
  const sideTools = (recentIds.length ? recentIds : POPULAR).map((id) => QUBIT_TOOLS.find((t) => t.id === id)).filter(Boolean).slice(0, 5);
  const toolRow = (t, onPick) => (
    <Link href={`${base}/${t.id}`} prefetch={false} onClick={onPick} aria-current={here?.id === t.id ? "page" : undefined} className={`menu-item !py-1.5 ${here?.id === t.id ? "font-bold" : ""}`}>
      <span aria-hidden className="grid h-6 w-6 shrink-0 place-items-center rounded-md text-white" style={{ background: t.tone }}><Icon name={t.icon} size={13} /></span>
      <span className="truncate text-sm">{t.name}</span>
    </Link>
  );

  return (
    <header
      ref={headerRef}
      onFocusCapture={() => setHidden(false)}
      className={`qt-nav sticky top-0 z-50 border-b border-[var(--line)] bg-[var(--bg)] ${hidden ? "qt-nav-off" : ""}`}
    >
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
        {/* On the hub's home page the big search in the page replaces this one. */}
        <div className="mx-auto hidden w-full max-w-2xl md:block">{!(atHome && !query) && <ToolSearch base={base} />}</div>
        <div className="ms-auto flex shrink-0 items-center justify-end gap-2 md:ms-0 lg:w-56">
          <div className="md:hidden">{search && !(atHome && !query) && <HeaderSearch id={section.id} shortcut={false} {...search} />}</div>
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
            {/* Below lg the tool sets sit in a row above the kinds; from lg they get the side column. */}
            <div className="container-bq flex flex-wrap items-center gap-2 border-b border-[var(--line)] pb-4 pt-5 lg:hidden">
              <span className="me-1 text-sm font-bold text-[var(--muted)]">Tool sets</span>
              {THEMES.map((th) => (
                <Link key={th.id} href={`${base}?for=${th.id}`} prefetch={false} className="inline-flex h-9 items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)] ps-1.5 pe-3 text-sm font-semibold text-[var(--fg)] hover:bg-[var(--surface-2)]">
                  <span aria-hidden className="grid h-6 w-6 place-items-center rounded-full text-white" style={{ background: th.tone }}><Icon name={th.icon} size={13} /></span>{th.label}
                </Link>
              ))}
            </div>
            <div className="container-bq grid gap-8 py-6 lg:grid-cols-[14rem_minmax(0,1fr)]">
              <aside className="hidden border-e border-[var(--line)] pe-6 lg:block">
                <h2 className="px-2 text-sm font-bold text-[var(--muted)]">Tool sets</h2>
                <ul className="mt-1">
                  {THEMES.map((th) => (
                    <li key={th.id}>
                      <Link href={`${base}?for=${th.id}`} prefetch={false} className="menu-item !py-1.5">
                        <span aria-hidden className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-white" style={{ background: th.tone }}><Icon name={th.icon} size={14} /></span>
                        <span className="truncate text-sm font-semibold">{th.label}</span><span className="ms-auto text-xs text-[var(--muted)]">{th.tools.length}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <h2 className="mt-6 px-2 text-sm font-bold text-[var(--muted)]">{recentIds.length ? "Recently used" : "Popular"}</h2>
                <ul className="mt-1">{sideTools.map((t) => <li key={t.id}>{toolRow(t)}</li>)}</ul>
              </aside>
              <div className="grid grid-cols-2 gap-x-6 gap-y-7 lg:grid-cols-3 xl:grid-cols-4">
                {toolsByCat.map((c) => {
                  const l = catLook(c.id);
                  return (
                    <section key={c.id} className="min-w-0">
                      <Link href={`${base}/${c.id}`} prefetch={false} className="group mb-1 flex items-center gap-2 px-2 text-sm font-bold text-[var(--fg)]">
                        <span aria-hidden className="qt-cat-icon !h-7 !w-7 !rounded-lg" style={{ "--tone": l.tone }}><Icon name={l.icon} size={14} /></span>
                        <span className="truncate group-hover:underline">{c.label}</span><span className="text-xs font-semibold text-[var(--muted)]">{c.tools.length}</span>
                      </Link>
                      <ul>{c.tools.map((t) => <li key={t.id}>{toolRow(t)}</li>)}</ul>
                    </section>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* The tools of one kind, opened from the arrow on its chip. It sits outside the chip row because that row scrolls and would clip it. */}
      {drop && (() => {
        const c = toolsByCat.find((x) => x.id === drop.id);
        if (!c) return null;
        const l = catLook(c.id);
        const pick = () => setDrop(null);
        return (
          <div data-chip-drop role="menu" aria-label={`${c.label} tools`} style={{ left: drop.left, top: drop.top }}
            className="animate-pop fixed z-[60] flex max-h-[min(75vh,34rem)] w-80 max-w-[calc(100vw-1rem)] flex-col overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--bg)] shadow-2xl">
            <Link href={`${base}/${c.id}`} prefetch={false} role="menuitem" onClick={pick} className="flex shrink-0 items-start gap-3 border-b border-[var(--line)] bg-[var(--surface)] p-3 hover:bg-[var(--surface-2)]">
              <span aria-hidden className="qt-cat-icon" style={{ "--tone": l.tone }}><Icon name={l.icon} size={18} /></span>
              <span className="min-w-0"><b className="block text-sm">{c.label}</b><span className="block text-xs leading-snug text-[var(--muted)]">{c.about}</span></span>
            </Link>
            <ul className="min-h-0 flex-1 overflow-y-auto p-1.5">
              {c.tools.map((t) => (
                <li key={t.id}>
                  <Link href={`${base}/${t.id}`} prefetch={false} role="menuitem" onClick={pick} aria-current={here?.id === t.id ? "page" : undefined} className="menu-item !items-start !py-2">
                    <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-white" style={{ background: t.tone }}><Icon name={t.icon} size={15} /></span>
                    <span className="min-w-0"><span className={`block truncate text-sm ${here?.id === t.id ? "font-bold" : "font-semibold"}`}>{t.name}</span><span className="block truncate text-xs text-[var(--muted)]">{t.about}</span></span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link href={`${base}/${c.id}`} prefetch={false} role="menuitem" onClick={pick} className="qt-link shrink-0 border-t border-[var(--line)] px-4 py-2.5 text-sm">See all {c.tools.length} {c.tools.length === 1 ? "tool" : "tools"}</Link>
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
