// QubitTools' own address. "/" is the hub; every other page keeps the /xx/qubittools/... path it had on BookQubit.
export const HOST = "qubittools.bookqubit.com";
export const MAIN = "https://www.bookqubit.com";
export const LIVE = process.env.NODE_ENV === "production" && process.env.NEXT_PUBLIC_APP_ENV !== "dev";

/** "/qubittools" or "/qubittools/merge-pdf" -> its address on this site (absolute on live, for canonicals). */
export function appHref(lang, path, live = LIVE) {
  const rest = path.replace(/^\/qubittools/, "");
  const rel = !rest && lang === "en" ? "/" : `/${lang}/qubittools${rest}`;
  return live ? `https://${HOST}${rel}` : rel;
}
