import Link from "next/link";
import Icon from "@/components/Icon";
import { MAIN } from "@/lib/app-address";

// QubitTools' own frame: a small header and footer, nothing from BookQubit's menus or accounts.
export default function Shell({ lang, children }) {
  const home = lang === "en" ? "/" : `/${lang}/qubittools`;
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[var(--bg)]/90 backdrop-blur">
        <div className="container-bq flex h-14 items-center justify-between gap-4">
          <Link href={home} prefetch={false} className="flex items-center gap-2 text-lg font-extrabold tracking-tight">
            <span aria-hidden className="grid h-8 w-8 place-items-center rounded-lg bg-[#0ea5e9] text-white"><Icon name="zap" size={18} /></span>
            QubitTools
          </Link>
          <nav className="flex items-center gap-4 text-sm font-medium">
            <Link href={`/${lang}/qubittools/about`} prefetch={false} className="text-muted hover:text-[var(--fg)]">About</Link>
            <a href={MAIN} className="text-muted hover:text-[var(--fg)]">BookQubit</a>
          </nav>
        </div>
      </header>
      <main id="main">{children}</main>
      <footer className="border-t border-[var(--line)]">
        <div className="container-bq text-muted flex flex-wrap items-center justify-between gap-2 py-6 text-sm">
          <span>QubitTools: free tools that run in your browser.</span>
          <a href={MAIN} className="hover:text-[var(--fg)]">Part of BookQubit</a>
        </div>
      </footer>
    </>
  );
}
