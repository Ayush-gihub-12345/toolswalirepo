"use client";

import { useEffect, useState } from "react";
import { MARKS } from "@/components/Logo";

// "Back to top", one look per app (colours and shape in globals.css, .to-top[data-app]). Shows only after some scrolling.
const GLYPHS = {
  // just an arrow
  books: <path d="M12 19V6M6 12l6-6 6 6" />,
  // sound bars, the middle one pointing up
  chapters: (
    <>
      <path className="to-top-bar" d="M5.5 20v-6M18.5 20v-6" />
      <path d="M12 20V5M7.5 9.5 12 5l4.5 4.5" />
    </>
  ),
  // a feather with upward veins
  prasang: (
    <g className="to-top-drift">
      <path d="M12 2.5c5 3 6 9.5 0 14.5-6-5-5-11.500 0-14.5z" />
      <path d="M12 8v14M9.5 10.5 12 8l2.5 2.500M9.5 14 12 11.500l2.500 2.500" />
    </g>
  ),
  // a fat comic arrow
  comics: <path fill="currentColor" stroke="none" d="M12 2.5 21 12h-5v9.5H8V12H3Z" />,
  // a double chevron with a twinkle
  anime: (
    <>
      <path className="to-top-arrow" d="M5 13l6-6 6 6M5 20l6-6 6 6" />
      <path className="to-top-twinkle" fill="currentColor" stroke="none" d="m19 1 1.1 2.9L23 5l-2.900 1.100L19 9l-1.100-2.900L15 5l2.900-1.100Z" />
    </>
  ),
  // a pixel arrow on an arcade button
  play: <path fill="currentColor" stroke="none" d="M10 3h4v3h3v3h3v4h-6v8h-4v-8H4V9h3V6h3z" />,
  // the Home key: up to the line
  qubittools: <path d="M5 4h14M12 20V9M7 13.500l5-5 5 5" />,
  // a tossed graduation cap
  academy: (
    <>
      <path d="M12 8.500V2M9 5l3-3 3 3" />
      <path className="to-top-arrow" d="m2 14.500 10-4 10 4-10 4-10-4zM6.500 16.500V20c0 1 2.500 2 5.500 2s5.500-1 5.500-2v-3.500" />
    </>
  ),
  // thought bubbles rising
  think: (
    <>
      <path d="M8 6.500l4-4 4 4" />
      <g className="to-top-arrow"><circle cx="12" cy="11.500" r="2.700" /><circle cx="10" cy="17.500" r="1.800" /><circle cx="12.500" cy="22" r="1" /></g>
    </>
  ),
};

export default function BackToTop({ app = "books" }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 700);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const top = () => window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  const m = MARKS[app] || MARKS.books;
  return (
    <button type="button" onClick={top} aria-label="Back to top" title="Back to top" inert={!show} data-app={app}
      style={{ "--tt-from": m.from, "--tt-to": m.to }}
      className={`to-top ${show ? "opacity-100" : "pointer-events-none translate-y-3 opacity-0"}`}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {GLYPHS[app] || GLYPHS.books}
      </svg>
    </button>
  );
}
