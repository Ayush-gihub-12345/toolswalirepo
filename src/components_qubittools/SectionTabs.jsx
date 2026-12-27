"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import Icon from "@/components/Icon";
import { TOOL_SECTIONS } from "@/lib/qubit-tools-groups";
import { useHere } from "./use-section";

// The sections of QubitTools, as one row of tabs under the header. Which one is filled in is set in qubittools.css
// from the mark the page itself renders, so the right tab is lit before any of this runs; this adds the current-page
// mark for a screen reader, and brings the lit tab into view when the row is too wide to fit and scrolls.
export default function SectionTabs() {
  const { section } = useHere();
  const row = useRef(null);
  useEffect(() => {
    const here = row.current?.querySelector('[aria-current="page"]');
    if (!here || row.current.scrollWidth <= row.current.clientWidth) return;
    const r = here.getBoundingClientRect(), box = row.current.getBoundingClientRect();
    row.current.scrollLeft += r.left - box.left - (box.width - r.width) / 2;
  }, [section]);
  return (
    <nav aria-label="Sections of QubitTools" className="qt-sections" ref={row}>
      {TOOL_SECTIONS.map((s) => (
        <Link key={s.id} href={`/${s.slug}`} prefetch={false} data-sec={s.id} aria-current={s.id === section ? "page" : undefined}
          title={s.about} className="qt-sec-tab">
          <Icon name={s.icon} size={15} aria-hidden />{s.tab}
        </Link>
      ))}
    </nav>
  );
}
