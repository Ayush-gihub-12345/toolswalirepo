import Link from "next/link";
import { BrandMark } from "@/components/Logo";
import { THEMES, TOOL_CATEGORIES } from "@/lib/qubit-tools";
import { TOOL_SECTIONS } from "@/lib/qubit-tools-groups";
import { anyTool } from "@/lib/qubit-tools-all";
import { TOOL_TOTAL } from "@/lib/qubit-tools-kits-count";

// QubitTools' footer: who we are, then the way into every part of the site: popular tools,
// every kind of tool, the tool sets, and the pages about QubitTools.
export default function ToolsFooter({ section, home, mainHref, site }) {
  const popular = site.popular.filter((id) => !site.off.includes(id)).map(anyTool).filter(Boolean);
  const heading = "mb-3 text-sm font-bold text-[var(--fg)]";
  const link = "text-sm text-[var(--muted)] hover:text-[var(--fg)]";
  return (
    <footer className="mt-auto border-t border-[var(--line)] bg-[var(--surface)]">
      <div className="container-bq grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.9fr)_minmax(0,1.7fr)_minmax(0,0.9fr)]">
        <div className="max-w-sm">
          <Link href={home} prefetch={false} className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-[var(--fg)]">
            <BrandMark app={section.id} size={34} />{section.name}
          </Link>
          <p className="mt-3 text-sm text-[var(--muted)]">{(TOOL_TOTAL - site.off.length).toLocaleString("en-US")} tools in {TOOL_CATEGORIES.length} categories, across Tools and Canvas.</p>
          <p className="mt-3 hidden items-center gap-2 text-sm text-[var(--muted)] md:flex">
            Press <kbd className="rounded-md border border-[var(--line-strong)] bg-[var(--bg)] px-1.5 text-xs text-[var(--fg)]">/</kbd> on any page to search.
          </p>
        </div>

        <nav aria-labelledby="ft-popular">
          <h2 id="ft-popular" className={heading}>Popular tools</h2>
          <ul className="grid gap-2">
            {popular.map((t) => <li key={t.id}><Link href={`/${t.id}`} prefetch={false} className={link}>{t.name}</Link></li>)}
          </ul>
        </nav>

        <nav aria-labelledby="ft-cats">
          <h2 id="ft-cats" className={heading}>Categories</h2>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-2">
            {TOOL_CATEGORIES.map((c) => <li key={c.id} className="min-w-0 truncate"><Link href={`/${c.id}`} prefetch={false} className={link}>{c.label}</Link></li>)}
          </ul>
        </nav>

        <div className="grid content-start gap-8">
          <nav aria-labelledby="ft-sets">
            <h2 id="ft-sets" className={heading}>Tool sets</h2>
            <ul className="grid gap-2">
              {THEMES.map((th) => <li key={th.id}><Link href={`/?for=${th.id}`} prefetch={false} className={link}>For {th.label.toLowerCase()}</Link></li>)}
            </ul>
          </nav>
          <nav aria-labelledby="ft-sections">
            <h2 id="ft-sections" className={heading}>Sections</h2>
            <ul className="grid gap-2">
              {TOOL_SECTIONS.map((o) => <li key={o.id}><Link href={`/${o.slug}`} prefetch={false} className={link}>{o.name}</Link></li>)}
            </ul>
          </nav>
          <nav aria-labelledby="ft-about">
            <h2 id="ft-about" className={heading}>QubitTools</h2>
            <ul className="grid gap-2">
              <li><Link href="/about" prefetch={false} className={link}>About</Link></li>
              <li><a href="https://astroqubit.bookqubit.com/" className={link}>AstroQubit</a></li>
              <li><a href={mainHref} className={link}>BookQubit</a></li>
            </ul>
          </nav>
        </div>
      </div>
      <div className="border-t border-[var(--line)]">
        {/* On a desktop the back-to-top button sits at the bottom left, next to the rail: keep the line clear of it. */}
        <p className="container-bq py-5 text-sm text-[var(--muted)] lg:!ps-24">© {new Date().getFullYear()} {section.name}. Part of the BookQubit family.</p>
      </div>
    </footer>
  );
}
