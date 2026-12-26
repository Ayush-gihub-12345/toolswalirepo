import { NextResponse } from "next/server";
import { pageRoute } from "./lib/routing.js";

// "/" is the hub, /pdf and /merge-pdf are the tools (see lib/routing.js). Anything else belongs to BookQubit and goes back there.
export function middleware(request) {
  const { pathname, search } = request.nextUrl;
  const r = pageRoute(pathname);
  if (r.redirect) return NextResponse.redirect(`${r.redirect}${search}`, 308);
  if (r.redirectPath) {
    const url = request.nextUrl.clone();
    url.pathname = r.redirectPath;
    return NextResponse.redirect(url, 308);
  }
  const headers = new Headers(request.headers);
  headers.set("x-bq-lang", r.lang);
  if (r.rewrite) {
    const url = request.nextUrl.clone();
    url.pathname = r.rewrite;
    return NextResponse.rewrite(url, { request: { headers } });
  }
  return NextResponse.next({ request: { headers } });
}

export const config = { matcher: ["/((?!_next/|api/|vendor/|samples/|favicon\\.ico|robots\\.txt|sitemap\\.xml|llms\\.txt|llms-full\\.txt).*)"] };
