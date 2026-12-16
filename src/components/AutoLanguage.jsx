"use client";

import { useEffect } from "react";
import { isHome, autoHome } from "@/lib/auto-language";
import { isLangAuto, detectLanguage, setLangCookie } from "@/lib/auto-language-client";

// A first visit to a home page opens in the reader's own language. Once per device; a link to any particular page, and
// a language picked by hand, are left as they are.
const DONE = "bq:lang-detected";

export default function AutoLanguage() {
  useEffect(() => {
    try {
      if (localStorage.getItem(DONE) || !isLangAuto() || !isHome(location.pathname) || document.documentElement.lang !== "en") return;
      const want = detectLanguage();
      localStorage.setItem(DONE, want);
      if (want === "en") return;
      setLangCookie(want);
      const path = autoHome(location.pathname, want);
      if (path === location.pathname) location.reload();
      else location.replace(path + location.search);
    } catch { /* storage off: stay as served */ }
  }, []);
  return null;
}
