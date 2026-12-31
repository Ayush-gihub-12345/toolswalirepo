"use client";

import { useEffect, useState } from "react";
import Link from "@/components/Link";
import { BrandMark } from "@/components/Logo";
import { WelcomeButton } from "@/components/section/Welcome";
import { useSite } from "@/components_qubittools/site-context";
import { QUBIT_TOOLS, THEMES, TOOL_CATEGORIES } from "@/lib/qubit-tools.js";
import { CALC_TOTAL } from "@/lib/qubit-tools-count.js";

// From A to Z, read down each column.
const LINK = "text-sm text-[var(--muted)] hover:text-[var(--fg)]";
const safe = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
// One finished piece of text: the same 128 links stand on all 10,000 pages, so they are not made again for each.
const CATS = { __html: [...TOOL_CATEGORIES].sort((a, b) => a.label.localeCompare(b.label, "en"))
  .map((c) => `<li class="break-inside-avoid pb-2 leading-snug"><a href="/${c.id}" class="${LINK}">${safe(c.label)}</a></li>`).join("") };

// QubitTools' footer: who we are, popular tools, the tool sets and the pages about QubitTools in one row,
// then every category across the full width. It runs in the browser too, so its long list is in a page once, not twice.
export default function ToolsFooter({ id, name, home, year }) {
  const { popular, off } = useSite();
  const [now, setNow] = useState(year);
  useEffect(() => setNow(new Date().getFullYear()), []); // the page may have been made last year
  const heading = "mb-3 text-sm font-bold text-[var(--fg)]";
  const link = LINK;
  return (
    <footer className="mt-auto border-t border-[var(--line)] bg-[var(--surface)]">
      <div className="container-bq grid grid-cols-2 gap-x-6 gap-y-10 pt-12 pb-10 lg:grid-cols-[minmax(0,1.6fr)_repeat(3,minmax(0,1fr))]">
        <div className="col-span-2 max-w-sm lg:col-span-1">
          <Link href={home} prefetch={false} className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-[var(--fg)]">
            <BrandMark app={id} size={34} />{name}
          </Link>
          <p className="mt-3 text-sm text-[var(--muted)]">{(QUBIT_TOOLS.length + CALC_TOTAL - off.length).toLocaleString("en-US")} tools in {TOOL_CATEGORIES.length} categories, for PDFs, pictures, text, maths and more.</p>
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

        <nav aria-labelledby="ft-sets">
          <h2 id="ft-sets" className={heading}>Tool sets</h2>
          <ul className="grid gap-2">
            {THEMES.map((th) => <li key={th.id}><Link href={`/tools-for-${th.id}`} prefetch={false} className={link}>For {th.label.toLowerCase()}</Link></li>)}
          </ul>
        </nav>

        <nav aria-labelledby="ft-about">
          <h2 id="ft-about" className={heading}>QubitTools</h2>
          <ul className="grid gap-2">
            <li><Link href="/about" prefetch={false} className={link}>About</Link></li>
            <li><WelcomeButton className={`${link} text-start`} /></li>
          </ul>
        </nav>
      </div>
      <nav aria-labelledby="ft-cats" className="container-bq pb-12">
        <div className="border-t border-[var(--line)] pt-8">
          <h2 id="ft-cats" className={heading}>All categories</h2>
          <ul className="columns-2 gap-x-6 sm:columns-3 lg:columns-4 xl:columns-6" dangerouslySetInnerHTML={CATS} />
        </div>
      </nav>
      <div className="border-t border-[var(--line)]">
        <p className="container-bq py-5 text-sm text-[var(--muted)]">© {now} {name}.</p>
      </div>
    </footer>
  );
}
