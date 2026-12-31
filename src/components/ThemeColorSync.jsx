"use client";

import { useEffect } from "react";
import { applyCustomVars, pickedTheme } from "@/lib/theme-client";
import { decodeCustomTheme, paletteToCssVars } from "@/lib/customTheme";

// Keeps the browser/app chrome colour (<meta name="theme-color">: the status bar, and the bar under the content in an
// installed app) equal to the page's own background, whatever theme is active. The server sets the first value; this
// follows later changes (picking a theme, "Match device" switching with the OS, a custom palette) without a reload.
export default function ThemeColorSync() {
  useEffect(() => {
    const root = document.documentElement;
    // Someone's own colours that were saved before pages kept them ready to use.
    try {
      const raw = pickedTheme() === "custom" && !localStorage.getItem("bq:custom-vars") && /(?:^|; )customTheme=([^;]+)/.exec(document.cookie)?.[1];
      const palette = raw && decodeCustomTheme(raw);
      if (palette) applyCustomVars(paletteToCssVars(palette));
    } catch { /* the starting theme stays */ }
    const sync = () => {
      const bg = getComputedStyle(root).getPropertyValue("--bg").trim();
      if (!bg) return;
      let metas = [...document.querySelectorAll('meta[name="theme-color"]')];
      if (!metas.length) {
        const m = document.createElement("meta");
        m.name = "theme-color";
        document.head.appendChild(m);
        metas = [m];
      }
      // data-theme is already resolved to light or dark, so the OS-specific variants must agree with it.
      for (const m of metas) { m.removeAttribute("media"); m.setAttribute("content", bg); }
    };
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(root, { attributes: true, attributeFilter: ["data-theme", "style"] });
    return () => mo.disconnect();
  }, []);
  return null;
}
