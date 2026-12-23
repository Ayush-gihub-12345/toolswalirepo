import { describe, expect, it } from "vitest";
import { SEO } from "@/components_qubittools/more_tools/creator/seo-specs.js";
import { SEO_TOOLS } from "@/lib/qubit-tools-seo.js";
import { SEO_TOOLS_TEXT } from "@/lib/qubit-seo/tools-seo.js";
import { checkSchema, jsonLd, parseRobots, parseSitemap, robotsAllow, makeSitemap, urlChecks } from "@/lib/qubit/seo-text.js";
import { builtWith, cacheWords, headerChecks, urlsIn } from "@/lib/qubit/seo-page.js";
import { cleanKeywords, clicksAt, intentOf, redirectRules, schemaOf, titleIdeasFor } from "@/lib/qubit/seo-make.js";

const start = (s) => Object.fromEntries(s.fields.map((f) => [f.k, f.d ?? (f.t === "check" ? false : f.t === "pick" ? [f.o[0]].flat()[0] : "")]));

describe("SEO tools", () => {
  it("each have a screen and page text", () => {
    const ids = SEO_TOOLS.map((t) => t.id).sort(); expect(Object.keys(SEO).sort()).toEqual(ids); expect(Object.keys(SEO_TOOLS_TEXT).sort()).toEqual(ids); expect(new Set(ids).size).toBe(ids.length);
    for (const [id, s] of Object.entries(SEO_TOOLS_TEXT)) { expect(s.steps.length, id).toBe(3); expect(s.faq.length, id).toBeGreaterThan(1); for (const [q, a] of s.faq) { expect(q, id).toMatch(/\?$/); expect(a.length, id).toBeGreaterThan(20); } }
  });
  it("give an answer at once when they work while you type", async () => {
    for (const [id, s] of Object.entries(SEO)) if (s.live) { const got = (await s.run(start(s))).filter(Boolean); expect(got.length, id).toBeGreaterThan(0); expect(JSON.stringify(got), id).not.toMatch(/undefined|NaN|\[object/); }
  });
  it("say what is missing instead of breaking on an empty form", async () => {
    for (const [id, s] of Object.entries(SEO)) { const v = Object.fromEntries(s.fields.map((f) => [f.k, f.t === "check" ? false : f.t === "pick" ? [f.o[0]].flat()[0] : ""])); const e = await s.run(v, () => {}).then(() => null, (x) => x); if (e) { expect(e.constructor, `${id} ${e.message}`).toBe(Error); expect(e.message, id).not.toMatch(/undefined|null|not a function|Invalid URL|fetch/i); } }
  });
});
describe("reading pages", () => {
  it("follows robots.txt like Google", () => {
    const r = parseRobots("User-agent: *\nDisallow: /private\nAllow: /private/open$\n\nUser-agent: Bingbot\nDisallow: /\nSitemap: https://a.com/s.xml");
    expect(robotsAllow(r, "Googlebot", "/private/x").ok).toBe(false); expect(robotsAllow(r, "Googlebot", "/private/open").ok).toBe(true); expect(robotsAllow(r, "Googlebot", "/private/open/2").ok).toBe(false); expect(robotsAllow(r, "Bingbot", "/").ok).toBe(false); expect(r.maps).toEqual(["https://a.com/s.xml"]);
  });
  it("writes sitemaps it can read back", () => { const s = makeSitemap("https://a.com/?a=1&b=2\nhttps://a.com/x\nnope\nhttps://a.com/x", { mod: "2026-01-01" }); expect(s.bad).toEqual(["nope"]); expect(parseSitemap(s.xml).urls).toEqual([{ loc: "https://a.com/?a=1&b=2", mod: "2026-01-01" }, { loc: "https://a.com/x", mod: "2026-01-01" }]); });
  it("finds addresses in text and HTML", () => { expect(urlsIn('See (https://a.com/b_(c)), www.b.org. <a href="https://c.com/?x=1&amp;y=2">')).toEqual(["https://a.com/b_(c)", "https://www.b.org/", "https://c.com/?x=1&y=2"]); });
  it("knows what a site is made with", () => { const got = builtWith('<link href="/wp-content/x.css"><script src="https://js.stripe.com/v3"></script>', { server: "nginx", "cf-ray": "1" }).map((x) => x[1]); expect(got).toEqual(["WordPress", "Stripe", "Cloudflare", "Nginx"]); expect(builtWith("<p>hello</p>")).toEqual([]); });
  it("reads headers", () => { expect(cacheWords("public, max-age=86400")).toBe("1 day"); expect(cacheWords("no-store")).toBe("Never"); expect(cacheWords("")).toBe("Not told"); expect(headerChecks({}, "http://a.com").filter((c) => c[0] === "bad").length).toBe(1); });
  it("suggests a cleaner address", () => { expect(urlChecks("http://www.Example.com/Blog_Posts/10%20Best.html?id=5").better).toBe("https://www.example.com/blog-posts/10-best"); });
});
describe("making things", () => {
  it("writes schema that passes its own check", async () => { const s = SEO["schema-markup-generator"]; for (const [k] of s.fields[0].o) { const text = jsonLd(schemaOf({ ...start(s), k })).replace(/<\/?script[^>]*>/g, ""), got = checkSchema(text); expect(got.error, k).toBeFalsy(); expect(got.items.every((i) => !i.missing.length), `${k} ${JSON.stringify(got.items)}`).toBe(true); } });
  it("cannot be closed early by a script tag in the text", () => { expect(jsonLd({ "@type": "Article", headline: "</script><b>" })).not.toContain("</script><b>"); });
  it("tells what a searcher wants", () => { expect(["how to bake", "best oven", "buy oven", "oven repair near me", "gmail login", "oven"].map(intentOf)).toEqual(["To learn", "To compare", "To buy", "To visit a place", "To reach a site", "Not clear"]); });
  it("cleans a list", () => { expect(cleanKeywords("Best Shoes\nshoes best\n\"red  shoes\"\nfree shoes\nx", { drop: "free", least: 2 })).toEqual({ list: ["best shoes", "red shoes"], twice: 1, dropped: 2 }); });
  it("gives fewer clicks further down", () => { let last = 1; for (let p = 1; p < 60; p += 0.5) { const c = clicksAt(p); expect(c, `place ${p}`).toBeLessThan(last); expect(c).toBeGreaterThan(0); last = c; } });
  it("writes redirect rules and spots a chain", () => { const r = redirectRules("/a.html | /b\n/b | https://x.com/c\nbad line\n/same | /same"); expect(r.n).toBe(2); expect(r.bad).toEqual(["bad line", "/same | /same"]); expect(r.loops).toEqual(["/a.html"]); expect(r.apache).toContain("RewriteRule ^a\\.html/?$ /b [R=301,L]"); expect(r.pages).toBe("/a.html /b 301\n/b https://x.com/c 301"); });
  it("makes titles", () => { for (const k of ["guide", "list", "product", "service", "home"]) for (const t of titleIdeasFor({ q: "bread", k, b: "", c: "", n: "" })) expect(t).toMatch(/bread/i); });
});
