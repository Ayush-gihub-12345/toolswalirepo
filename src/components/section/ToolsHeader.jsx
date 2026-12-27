"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import Icon from "@/components/Icon";
import AppMenu from "@/components/AppMenu";
import AccountButton from "@/components/account/AccountButton";
import PrefsMenu from "@/components/layout/PrefsMenu";
import ToolSearch from "@/components_qubittools/ToolSearch";
import { catLook } from "@/components_qubittools/look";
import { useSite } from "@/components_qubittools/site-context";
import { BrandMark } from "@/components/Logo";
import { THEMES } from "@/lib/qubit-tools.js";
import { countIn } from "@/lib/qubit-tools-tally.js";
import { TOOL_SECTIONS, groupsInSection, sectionById } from "@/lib/qubit-tools-groups.js";
import { useHere } from "@/components_qubittools/use-section";

// QubitTools' own header: one bar, and nothing in it but the logo, Menu, Search and the account. Menu opens the kinds
// of tool of the section the visitor is in, as a drawer, at every width; Search opens over the page. The row of
// sections sits under the bar on a section's home (SectionTabs).
// The bar used to carry the groups as words, each opening a panel. The sections are the way about now: a section's own
// home lists every kind it holds, which is what those panels were for.
// The background is solid on purpose: a backdrop filter would trap the fixed preferences drawer.

/** A native modal dialog: the browser keeps the focus inside, closes it on Escape and gives the focus back. */
function Sheet({ open, onClose, label, className, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    if (open && !d.open) { d.showModal(); document.documentElement.style.overflow = "hidden"; }
    if (!open && d.open) d.close();
    return () => { document.documentElement.style.overflow = ""; };
  }, [open]);
  return (
    <dialog ref={ref} aria-label={label} onClose={onClose} onClick={(e) => { if (e.target === ref.current) onClose(); }} className={className}>
      {open && children}
    </dialog>
  );
}

export default function ToolsHeader({ section, lang, home, mainHref, prefs }) {
  const pathname = usePathname() || "";
  const query = useSearchParams()?.toString() || "";
  const { cat: hereCat, group: hereGroup, section: sec, atSectionHome } = useHere(); // which section of QubitTools this page is in
  const here = sectionById(sec);
  const groups = groupsInSection(sec);
  // A section's home carries its own large search, so the button in the bar is left out there.
  const atHome = (atSectionHome || pathname === `/${lang}/${section.segment}`) && !query;
  const [apps, setApps] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [finding, setFinding] = useState(false);
  const headerRef = useRef(null);
  const appBox = useRef(null);
  useEffect(() => { setDrawer(false); setFinding(false); setApps(false); }, [pathname, query]);

  // Scrolling down slides the header out of the way; any scroll back up brings it back. It stays put near the top,
  // while a menu is open, and while something in it has the focus.
  const [hidden, setHidden] = useState(false);
  const holdOpen = apps || drawer || finding;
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
  // Sticky asides read this to move up into the space the header leaves.
  useEffect(() => {
    document.documentElement.classList.toggle("qt-nav-hidden", hidden);
    return () => document.documentElement.classList.remove("qt-nav-hidden");
  }, [hidden]);

  // The apps menu closes on a click elsewhere, on Escape and when the focus moves on.
  useEffect(() => {
    if (!apps) return undefined;
    const away = (e) => { if (!appBox.current?.contains(e.target)) setApps(false); };
    const esc = (e) => { if (e.key === "Escape") setApps(false); };
    document.addEventListener("mousedown", away);
    document.addEventListener("touchstart", away);
    document.addEventListener("focusin", away);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", away); document.removeEventListener("touchstart", away); document.removeEventListener("focusin", away); document.removeEventListener("keydown", esc); };
  }, [apps]);
  // "/" opens the search anywhere but on the home page, where the page's own search takes it.
  useEffect(() => {
    if (atHome) return undefined;
    const keys = (e) => {
      const typing = /^(input|textarea|select)$/i.test(e.target.tagName) || e.target.isContentEditable;
      if (e.key === "/" && !typing && !e.ctrlKey && !e.metaKey) { e.preventDefault(); setFinding(true); }
    };
    document.addEventListener("keydown", keys);
    return () => document.removeEventListener("keydown", keys);
  }, [atHome]);

  const { offIn } = useSite();
  const total = (id) => countIn(id) - (offIn[id] || 0);
  const round = "grid h-11 w-11 shrink-0 place-items-center rounded-full text-[var(--fg)] hover:bg-[var(--surface-2)]";

  return (
    <header ref={headerRef} onFocusCapture={() => setHidden(false)}
      className={`qt-nav sticky top-0 z-50 border-b border-[var(--line)] bg-[var(--bg)] ${hidden ? "qt-nav-off" : ""}`}>
      <div className="container-bq flex h-16 items-center gap-1 sm:gap-2">
        <button type="button" onClick={() => setDrawer(true)} aria-haspopup="dialog" aria-label="Menu" className={`${round} -ms-2.5`}><Icon name="menu" size={22} /></button>
        <div ref={appBox} className="relative flex shrink-0 items-center">
          <Link href={home} prefetch={false} aria-label={`${section.name} home`} className="flex h-11 items-center gap-1.5 text-base font-bold tracking-tight text-[var(--fg)] min-[380px]:gap-2.5 min-[380px]:text-lg">
            <BrandMark app={section.id} size={32} />
            <span className="whitespace-nowrap max-[345px]:hidden">{section.name}</span>
          </Link>
          <button type="button" onClick={() => setApps((o) => !o)} aria-expanded={apps} aria-label="Switch between BookQubit and its other apps"
            className="grid h-11 w-8 place-items-center rounded-full text-[var(--muted)] hover:text-[var(--fg)]">
            <Icon name="chevronDown" size={14} className={`transition-transform ${apps ? "rotate-180" : ""}`} />
          </button>
          {apps && <AppMenu current={section.id} onClose={() => setApps(false)} className="animate-pop top-[calc(100%+10px)]" hrefs={{ books: mainHref, [section.id]: home }} />}
        </div>

        <div className="ms-auto flex shrink-0 items-center gap-1">
          <button type="button" onClick={() => setFinding(true)} aria-haspopup="dialog" aria-label="Search tools" title={atHome ? "Search" : "Search ( / )"} className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--fg)] hover:bg-[var(--surface-2)]"><Icon name="search" size={18} /></button>
          {prefs && <PrefsMenu lang={lang} theme={prefs.theme} themes={prefs.themes} appPath={`/${section.segment}`} />}
          <AccountButton />
        </div>
      </div>

      <Sheet open={drawer} onClose={() => setDrawer(false)} label="Menu" className="qt-drawer">
        <div className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-[var(--line)] bg-[var(--bg)] ps-5 pe-3">
          <p className="text-lg font-bold">{here.name}</p>
          <button type="button" onClick={() => setDrawer(false)} aria-label="Close menu" className={round}><Icon name="x" size={20} /></button>
        </div>
        <nav aria-label={`Kinds of tool in ${here.name}`} className="px-3 pb-10 pt-2">
          {groups.map((g) => (
            <details key={g.id} name="qt-drawer" open={g.id === (hereGroup || groups[0]?.id)} className="qt-fold">
              <summary>{g.label}<Icon name="chevronDown" size={18} /></summary>
              <ul className="pb-3">
                {g.cats.map((c) => {
                  const l = catLook(c.id);
                  return (
                    <li key={c.id}>
                      <Link href={`/${c.id}`} prefetch={false} aria-current={hereCat === c.id ? "page" : undefined} onClick={() => setDrawer(false)} className="qt-row">
                        <span aria-hidden className="qt-cat-icon" style={{ "--tone": l.tone }}><Icon name={l.icon} size={18} /></span>
                        <span className="min-w-0 flex-1">{c.label}</span><span className="text-sm tabular-nums text-[var(--muted)]">{total(c.id)}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </details>
          ))}
          {sec === "tools" && <>
            <h2 className="px-2 pt-6 text-sm font-bold text-[var(--muted)]">Tool sets</h2>
            <ul>{THEMES.map((th) => <li key={th.id}><Link href={`/?for=${th.id}`} prefetch={false} onClick={() => setDrawer(false)} className="qt-row"><span aria-hidden className="qt-cat-icon" style={{ "--tone": th.tone }}><Icon name={th.icon} size={18} /></span>{th.label}</Link></li>)}</ul>
          </>}
          <h2 className="px-2 pt-6 text-sm font-bold text-[var(--muted)]">Sections</h2>
          <ul>{TOOL_SECTIONS.map((o) => <li key={o.id}><Link href={`/${o.slug}`} prefetch={false} onClick={() => setDrawer(false)} aria-current={o.id === sec ? "page" : undefined} className="qt-row"><span aria-hidden className="qt-cat-icon" style={{ "--tone": o.accent }}><Icon name={o.icon} size={18} /></span><span className="min-w-0 flex-1">{o.tab}</span></Link></li>)}</ul>
        </nav>
      </Sheet>

      <Sheet open={finding} onClose={() => setFinding(false)} label="Search tools" className="qt-finder">
        <ToolSearch size="hero" onPick={() => setFinding(false)} focus />
      </Sheet>
    </header>
  );
}
