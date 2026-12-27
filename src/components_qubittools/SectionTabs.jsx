"use client";

import Link from "next/link";
import Icon from "@/components/Icon";
import { TOOL_SECTIONS } from "@/lib/qubit-tools-groups";
import { useHere } from "./use-section";

// The sections of QubitTools, as one row of tabs under the header: Tools, Files, Calculators, Canvas, Forge and SEO.
// Which one is filled in is set in qubittools.css from the mark the page itself renders, so the right tab is lit before
// any of this runs; this adds only the current-page mark for a screen reader.
// A tab with a `short` carries both words and the CSS shows one: six tabs with their full names do not fit a phone,
// and a word that is cut off says less than a shorter one that is whole.
export default function SectionTabs() {
  const { section } = useHere();
  return (
    <nav aria-label="Sections of QubitTools" className="qt-sections">
      {TOOL_SECTIONS.map((s) => (
        <Link key={s.id} href={`/${s.slug}`} prefetch={false} data-sec={s.id} aria-current={s.id === section ? "page" : undefined}
          title={s.about} className="qt-sec-tab">
          <Icon name={s.icon} size={15} aria-hidden />
          {s.short ? <><span className="qt-sec-long">{s.tab}</span><span className="qt-sec-short" aria-hidden>{s.short}</span></> : s.tab}
        </Link>
      ))}
    </nav>
  );
}
