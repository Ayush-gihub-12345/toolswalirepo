"use client";

import { useFestival } from "./FestivalSync";

// A small festive mark on the corner of every book cover while a festival look is showing: a Santa cap for
// Christmas, a themed emoji for the others (styled in festival.css). Absolute, so the cover's frame must be positioned.
export default function FestivalBookCap() {
  const { showing } = useFestival();
  return showing ? <span aria-hidden="true" className="bq-bookcap" /> : null;
}
