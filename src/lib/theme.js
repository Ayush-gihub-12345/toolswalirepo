import { cookies } from "next/headers";

import { THEMES } from "./theme-list";
import { siteSettings } from "./admin/site";

export { THEMES };

// Runs inline in <head> before first paint, so a saved theme never flashes or "changes on reload":
//  * the cookie is the source of truth (the server reads it too); if it is missing (cleared, or set on the other host
//    before the bookqubit.com -> www move) the localStorage copy restores it and re-saves the cookie;
//  * whatever is saved wins over the server-rendered attribute;
//  * "Match device" picks light/dark from the OS and follows later OS changes.
export const SYSTEM_THEME_SCRIPT = `(function(){try{var d=document.documentElement,m=document.cookie.match(/(?:^|; )theme=([^;]+)/),c=m&&m[1],s=null;try{s=localStorage.getItem("bq:theme")}catch(e){}var t=c||s;if(!c&&s){var dom=/(^|\\.)bookqubit\\.com$/.test(location.hostname)?";domain=.bookqubit.com":"";document.cookie="theme="+s+";path=/;max-age=31536000;samesite=lax"+dom}if(t&&t!=="system"&&t!=="custom"&&/^[a-z]+$/.test(t)&&d.dataset.theme!==t)d.dataset.theme=t;if(t!=="system")return;var q=matchMedia("(prefers-color-scheme: dark)");var a=function(){d.dataset.theme=q.matches?"dark":"light"};a();q.addEventListener("change",function(){var x=document.cookie.match(/(?:^|; )theme=([^;]+)/);if(x&&x[1]==="system")a()})}catch(e){}})();`;

export async function getTheme() {
  const store = await cookies();
  const id = store.get("theme")?.value;
  return THEMES.some((t) => t.id === id) || id === "custom" ? id : (await siteSettings()).theme; // the owner's starting theme
}

// A reader's own custom palette (see lib/customTheme.js for the color math)
// is stored the same way — a plain cookie, read server-side so it applies
// with zero flash, same as every preset above. `theme` itself becomes
// "custom" when this is active; this cookie carries the actual colors.
export async function getCustomThemeColors() {
  const store = await cookies();
  const raw = store.get("customTheme")?.value;
  if (!raw) return null;
  try {
    const { decodeCustomTheme } = await import("./customTheme");
    return decodeCustomTheme(raw);
  } catch {
    return null;
  }
}
