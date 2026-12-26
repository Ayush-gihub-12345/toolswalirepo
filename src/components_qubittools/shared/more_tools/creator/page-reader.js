// Opens a web page through our server and reads it as a document. Nothing in the page runs, and no picture is loaded.
import { serverCall } from "../lib/server-call.js";
import { stop } from "./yt-api.js";

export const openUrl = (url, only) => (String(url ?? "").trim() ? serverCall("/api/qubit/page", { url: String(url).trim(), only }) : stop("Enter the address of a page."));
const abs = (href, base) => { try { return new URL(href, base).href; } catch { return ""; } };

export async function readPage(url) {
  const page = await openUrl(url);
  if (page.stopped) stop(page.stopped);
  if (page.text == null) stop(`That address is not a web page (${page.type || "unknown type"}).`);
  return pageOf(page.text, page.url, page);
}
export function pageOf(html, url, page = {}) {
  const doc = new DOMParser().parseFromString(html, "text/html"), base = abs(doc.querySelector("base[href]")?.getAttribute("href") || "", url) || url;
  const meta = (n) => doc.querySelector(`meta[name="${n}" i]`)?.getAttribute("content")?.trim() || "", prop = (n) => (doc.querySelector(`meta[property="${n}" i]`) || doc.querySelector(`meta[name="${n}" i]`))?.getAttribute("content")?.trim() || "";
  const body = doc.body?.cloneNode(true); body?.querySelectorAll("script,style,noscript,template,svg,iframe").forEach((x) => x.remove());
  body?.querySelectorAll("p,div,li,h1,h2,h3,h4,h5,h6,br,td,th,tr,section,article,header,footer,nav,main,button,a,option").forEach((x) => x.append(" "));
  const text = (body?.textContent || "").replace(/\s+/g, " ").trim(), host = new URL(url).hostname.replace(/^www\./, "");
  const links = [...doc.querySelectorAll("a[href]")].map((a) => { const href = abs(a.getAttribute("href"), base), rel = (a.getAttribute("rel") || "").toLowerCase(); return { href: href.split("#")[0], text: (a.textContent || "").replace(/\s+/g, " ").trim() || a.querySelector("img[alt]")?.getAttribute("alt") || a.getAttribute("aria-label") || "", rel, inside: /^https?:/.test(href) && new URL(href).hostname.replace(/^www\./, "") === host }; }).filter((l) => /^https?:/.test(l.href));
  return {
    ...page, url, base, doc, html, text, links, meta, prop,
    title: doc.querySelector("title")?.textContent.replace(/\s+/g, " ").trim() || "", desc: meta("description"), lang: doc.documentElement.getAttribute("lang") || "",
    robots: [meta("robots"), meta("googlebot"), page.headers?.["x-robots-tag"]].filter(Boolean).join(", ").toLowerCase(),
    canonical: [...doc.querySelectorAll('link[rel~="canonical" i]')].map((l) => abs(l.getAttribute("href") || "", base)), hreflang: [...doc.querySelectorAll('link[rel~="alternate" i][hreflang]')].map((l) => ({ lang: l.getAttribute("hreflang"), href: abs(l.getAttribute("href") || "", base) })),
    headings: [...doc.querySelectorAll("h1,h2,h3,h4,h5,h6")].map((h) => ({ level: Number(h.tagName[1]), text: h.textContent.replace(/\s+/g, " ").trim() })),
    images: [...doc.querySelectorAll("img")].map((i) => ({ src: abs(i.getAttribute("src") || i.getAttribute("data-src") || "", base), alt: i.getAttribute("alt"), size: i.hasAttribute("width") && i.hasAttribute("height") })),
    schema: [...doc.querySelectorAll('script[type="application/ld+json" i]')].map((s) => s.textContent.trim()).filter(Boolean),
  };
}
