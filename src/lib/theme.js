import { cookies } from "next/headers";

import { THEMES } from "./theme-list";
import { siteSettings } from "./admin/site";

export { THEMES };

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
