"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

// Developer shortcut: typing this phrase into any text box (the search bars included) opens the hidden festival page.
// It is not linked anywhere, and the page is noindex. The phrase is plain text in this file, so this is a convenience,
// not a security feature.
export const FESTIVAL_SECRET = "Shraddhu_Priyal_Srishti";

export default function FestivalSecret() {
  const router = useRouter();
  useEffect(() => {
    const onInput = (e) => {
      const el = e.target;
      if (!el || typeof el.value !== "string") return;
      if (el.value.trim().toLowerCase() !== FESTIVAL_SECRET.toLowerCase()) return;
      const lang = document.documentElement.lang || "en";
      router.push(`/${lang}/festival-lab`);
      // Close the search box that was typed into, so it does not sit on top of the page.
      const esc = () => el.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", code: "Escape", keyCode: 27, bubbles: true }));
      esc();
      setTimeout(esc, 50);
      el.blur();
    };
    document.addEventListener("input", onInput, true);
    return () => document.removeEventListener("input", onInput, true);
  }, [router]);
  return null;
}
