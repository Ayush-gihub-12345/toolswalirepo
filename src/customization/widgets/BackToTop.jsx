"use client";

import BackToTopButton from "@/components/BackToTop";
import { useCustomize } from "../customize-prefs";

// The existing back-to-top button, shown only while the "Back to top" widget is on.
// Mounted where the button already lived (the (main) and (chapters) layouts), so there
// is never a second copy on the page.
export default function BackToTop({ app }) {
  const { prefs } = useCustomize();
  return prefs.widgets.backToTop ? <BackToTopButton app={app} /> : null;
}
