export const MAIN = "https://www.bookqubit.com";

/** What to do with a page address: { lang, rewrite?, redirect? }. Pure, so it is tested without Next. */
export function pageRoute(pathname) {
  if (pathname === "/") return { lang: "en", rewrite: "/en/qubittools" };
  const m = /^\/([a-z]{2})\/qubittools(\/.*)?$/.exec(pathname);
  // Tool pages are English only, so every language copy goes to the English address.
  if (m) return m[1] === "en" ? { lang: "en" } : { lang: "en", redirectPath: `/en/qubittools${m[2] || ""}` };
  return { lang: "en", redirect: `${MAIN}${pathname}` };
}
