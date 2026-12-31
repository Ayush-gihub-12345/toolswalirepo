import { ALIASES } from "./qubit-tools-names.js";
import { CALC_IDS } from "./qubit-tools-ids.js";
import { QUBIT_TOOLS, THEMES, TOOL_CATEGORIES } from "./qubit-tools.js";

export const MAIN = "https://www.bookqubit.com";
export const PAGES = new Set(["about", "account", "history", "login", ...THEMES.map((t) => `tools-for-${t.id}`), ...TOOL_CATEGORIES.map((c) => c.id), ...QUBIT_TOOLS.map((t) => t.id), ...CALC_IDS]);

/**
 * What to do with a page address: { lang, rewrite?, redirect?, redirectPath? }. Pure, so it is tested without Next.
 * Every page has a short address (/pdf, /merge-pdf). The files behind them are under /en/qubittools, and that longer
 * address, which the site used before, moves to the short one.
 */
export function pageRoute(pathname) {
  if (pathname === "/") return { lang: "en", rewrite: "/en/qubittools" };
  const old = /^\/([a-z]{2})\/qubittools(?:\/(.*?))?\/?$/.exec(pathname);
  const name = old ? old[2] || "" : pathname.slice(1).replace(/\/$/, "");
  // The owner's own pages: outside the tools, with their own frame.
  if (/^\/admin\/?$/.test(pathname)) return pathname === "/admin" ? { lang: "en", rewrite: "/en/admin" } : { lang: "en", redirectPath: "/admin" };
  if (old && !name) return { lang: "en", redirectPath: "/" };
  // Another name for a tool ("sin-1-calculator") moves to the tool's own address.
  const page = !PAGES.has(name) && Object.hasOwn(ALIASES, name) ? ALIASES[name] : name;
  if (PAGES.has(page)) return pathname === `/${page}` ? { lang: "en", rewrite: `/en/qubittools/${page}` } : { lang: "en", redirectPath: `/${page}` };
  // Not a tool: the site's own "not found" page. Tool pages are English only, so other languages go there too.
  if (old) return old[1] === "en" ? { lang: "en" } : { lang: "en", redirectPath: `/en/qubittools/${name}` };
  return { lang: "en", redirect: `${MAIN}${pathname}` };
}
