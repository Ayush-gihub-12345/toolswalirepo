import { ALIASES } from "./qubit-tools-alias.js";
import { astroAddress } from "./qubit-tools-astro-moved.js";
import { MOVED } from "./qubit-tools-moved.js";
import { CALC_IDS } from "./qubit-tools-ids.js";
import { QUBIT_TOOLS, TOOL_CATEGORIES } from "./qubit-tools.js";
import { TOOL_SECTIONS } from "./qubit-tools-groups.js";
import { kitTools } from "./qubit-tools-kits.js";
import { kitTools2 } from "./qubit-tools-kits2.js";
import { kitTools3 } from "./qubit-tools-kits3.js";
import { kitTools5 } from "./qubit-tools-kits5.js";
import { kitTools6 } from "./qubit-tools-kits6.js";

export const MAIN = "https://www.bookqubit.com";
// Gathered on the first request rather than at startup: tens of thousands of addresses take too long to collect
// while a Worker is still starting.
let pages = null;
const PAGES = () => (pages ??= new Set(["about", "account", "history", "login", ...TOOL_SECTIONS.filter((s) => s.slug).map((s) => s.slug), ...TOOL_CATEGORIES.map((c) => c.id), ...QUBIT_TOOLS.map((t) => t.id), ...CALC_IDS, ...kitTools().map((t) => t.id), ...kitTools2().map((t) => t.id), ...kitTools3().map((t) => t.id), ...kitTools5().map((t) => t.id), ...kitTools6().map((t) => t.id)]));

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
  // The panchang, horoscope and other Astro pages live on AstroQubit now.
  const astro = astroAddress(name);
  if (astro) return { lang: "en", redirect: astro };
  // A kind of tool that has gone: its pages lead to the nearest kind still here.
  if (Object.hasOwn(MOVED, name)) return { lang: "en", redirectPath: `/${MOVED[name]}` };
  // Another name for a tool ("sin-1-calculator") moves to the tool's own address.
  const page = !PAGES().has(name) && Object.hasOwn(ALIASES, name) ? ALIASES[name] : name;
  if (PAGES().has(page)) return pathname === `/${page}` ? { lang: "en", rewrite: `/en/qubittools/${page}` } : { lang: "en", redirectPath: `/${page}` };
  // Not a tool: the site's own "not found" page. Tool pages are English only, so other languages go there too.
  if (old) return old[1] === "en" ? { lang: "en" } : { lang: "en", redirectPath: `/en/qubittools/${name}` };
  return { lang: "en", redirect: `${MAIN}${pathname}` };
}
