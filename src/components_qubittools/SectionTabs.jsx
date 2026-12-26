"use client";

import Link from "next/link";
import Icon from "@/components/Icon";
import { TOOL_SECTIONS } from "@/lib/qubit-tools-groups";
import { useHere } from "./use-section";

// The three sections of QubitTools, as one row of tabs under the header: the tools and calculators, Canvas for design
// and Astro for panchang. Which one is filled in is set in qubittools.css from the mark the page itself renders, so the
// right tab is lit before any of this runs; this adds only the current-page mark for a screen reader.
export default function SectionTabs() {
  const { section } = useHere();
  return (
    <nav aria-label="Sections of QubitTools" className="qt-sections">
      {TOOL_SECTIONS.map((s) => (
        <Link key={s.id} href={`/${s.slug}`} prefetch={false} data-sec={s.id} aria-current={s.id === section ? "page" : undefined}
          title={s.about} className="qt-sec-tab">
          <Icon name={s.icon} size={15} aria-hidden />{s.tab}
        </Link>
      ))}
    </nav>
  );
}
