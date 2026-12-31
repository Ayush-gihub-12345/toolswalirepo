"use client";

import { useEffect, useRef, useState } from "react";
import Link from "@/components/Link";
import { usePathname, useSearchParams } from "next/navigation";
import Icon from "@/components/Icon";
import AppMenu from "@/components/AppMenu";
import AuthButton from "@/components/AuthButton";
import PrefsMenu from "@/components/layout/PrefsMenu";
import HeaderSearch from "@/components/section/HeaderSearch";
import { BrandMark } from "@/components/Logo";

// The one header of every app that has its own address (ComicQubit, AnimeQubit, Apex Play, QubitTools, Academy, Kan't
// Think): logo and app switcher, the app's pages in the middle; search, look-and-language and profile on the right. Chapters and
// Prasang keep their own. Its background is solid on purpose: a backdrop filter would trap the fixed preferences drawer.
export default function SectionHeader({ section, lang, home, mainHref, labels, canSignIn, prefs, search }) {
  const pathname = usePathname() || "";
  const query = useSearchParams()?.toString() || "";
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  useEffect(() => {
    if (!open) return;
    const away = (e) => { if (!box.current?.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", away);
    document.addEventListener("touchstart", away);
    return () => { document.removeEventListener("mousedown", away); document.removeEventListener("touchstart", away); };
  }, [open]);
  const base = `/${lang}/${section.segment}`;
  // On the app's own address its home is "/", so both count as the home link.
  const atHome = pathname === base || pathname === "/";
  const active = (path) => {
    if (path.startsWith("?")) return atHome && query === path.slice(1);
    if (!path) return atHome && !query;
    return pathname.startsWith(base + path);
  };
  const link = (l, cls) => (
    <Link key={l.label} href={`${base}${l.path}`} prefetch={false} aria-current={active(l.path) ? "page" : undefined} className={cls(active(l.path))}>
      {l.label}
    </Link>
  );
  return (
    <header className="sticky top-0 z-50 border-b border-[var(--line)] bg-[var(--bg)]">
      <div className="container-bq flex h-14 items-center gap-3 lg:h-16">
        <div ref={box} className="relative flex shrink-0 items-center gap-1 lg:w-56">
          <Link href={home} prefetch={false} className="flex items-center gap-2 text-base font-bold tracking-tight text-[var(--fg)]">
            <BrandMark app={section.id} size={32} />
            <span className="hidden whitespace-nowrap min-[420px]:inline">{section.name}</span>
          </Link>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-label="Switch between BookQubit and its other apps"
            className="grid h-7 w-7 place-items-center rounded-full text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--fg)]"
          >
            <Icon name="chevronDown" size={14} className={`transition-transform ${open ? "rotate-180" : ""}`} />
          </button>
          {open && (
            <AppMenu current={section.id} onClose={() => setOpen(false)} className="animate-pop top-[calc(100%+10px)]" hrefs={{ books: mainHref, [section.id]: home }} />
          )}
        </div>
        <nav className="hidden min-w-0 flex-1 justify-center md:flex" aria-label={section.name}>
          {section.links.length > 1 && (
            <div className="no-scrollbar flex max-w-full gap-1 overflow-x-auto rounded-full border border-[var(--line)] bg-[var(--surface)] p-1">
              {section.links.map((l) => link(l, (on) => `whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors ${on ? "bg-[var(--fg)] text-[var(--bg)]" : "text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--fg)]"}`))}
            </div>
          )}
        </nav>
        <div className="ms-auto flex shrink-0 items-center justify-end gap-2 md:ms-0 lg:w-56">
          {search && <HeaderSearch id={section.id} {...search} />}
          {prefs && <PrefsMenu lang={lang} theme={prefs.theme} languages={prefs.languages} themes={prefs.themes} appPath={`/${section.segment}`} />}
          <AuthButton labels={labels} mainHref={mainHref} canSignIn={canSignIn} />
        </div>
      </div>
      {section.links.length > 1 && (
        <nav className="no-scrollbar container-bq flex gap-1.5 overflow-x-auto pb-2 md:hidden" aria-label={section.name}>
          {section.links.map((l) => link(l, (on) => `flex h-8 shrink-0 items-center whitespace-nowrap rounded-full border px-3 text-sm font-semibold ${on ? "border-transparent bg-[var(--fg)] text-[var(--bg)]" : "border-[var(--line)] bg-[var(--surface)] text-[var(--muted)]"}`))}
        </nav>
      )}
    </header>
  );
}
