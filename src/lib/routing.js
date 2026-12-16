export const MAIN = "https://www.bookqubit.com";

/** What to do with a page address: { lang, rewrite?, redirect? }. Pure, so it is tested without Next. */
export function pageRoute(pathname) {
  if (pathname === "/") return { lang: "en", rewrite: "/en/qubittools" };
  const m = /^\/([a-z]{2})\/qubittools(\/.*)?$/.exec(pathname);
  if (m) return { lang: m[1] };
  return { lang: "en", redirect: `${MAIN}${pathname}` };
}
