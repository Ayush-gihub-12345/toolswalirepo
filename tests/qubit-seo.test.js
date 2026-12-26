import { describe, expect, it } from "vitest";
import { QUBIT_TOOLS, TOOL_CATEGORIES } from "@/lib/qubit-tools";
import { allTools } from "@/lib/qubit-tools-all";
import { TOOL_SECTIONS } from "@/lib/qubit-tools-groups";

const ALL_TOOLS_ = allTools();
import { CAT_SEO, categoryById, categoryJsonLd, homeJsonLd, pageTitle, qtUrl, toolJsonLd, toolSeo } from "@/lib/qubit-seo";
import { ABOUT_META, CAT_META, homeMeta, toolDescription, toolTitle } from "@/lib/qubit-seo/titles.js";
import sitemap from "@/app/sitemap";

const FREE = /\bfree\b/i; // said in every search title and line, not repeated in the steps and answers on the page

describe("tool search copy", () => {
  it("gives every tool its own title, three steps and at least two questions", () => {
    for (const t of QUBIT_TOOLS) {
      const s = toolSeo(t);
      expect(s.title, t.id).toBeTruthy();
      expect(s.title, t.id).not.toBe(`${t.name} online`); // its own copy, not the fallback
      expect(s.steps, t.id).toHaveLength(3);
      expect(s.faq.length, t.id).toBeGreaterThanOrEqual(2);
    }
  });

  it("uses each title once", () => {
    const titles = QUBIT_TOOLS.map((t) => toolSeo(t).title);
    expect(new Set(titles).size).toBe(titles.length);
  });

  it("keeps the steps and answers on the page plain", () => {
    for (const t of QUBIT_TOOLS) expect(JSON.stringify(toolSeo(t)), t.id).not.toMatch(FREE);
    for (const [id, c] of Object.entries(CAT_SEO)) expect(JSON.stringify(c), id).not.toMatch(FREE);
  });

  it("says nothing about what happens to people's data", () => {
    const DATA = /sent anywhere|never (leaves?|sent|stored|uploaded)|nothing (you type )?(is|leaves) (uploaded|stored|sent|kept|your|this)|(stays?|keeps? your files|files) (in|on) (your|this) (browser|device)/i;
    for (const t of QUBIT_TOOLS) expect(`${t.about} ${JSON.stringify(toolSeo(t))}`, t.id).not.toMatch(DATA);
    for (const [id, c] of Object.entries(CAT_SEO)) expect(JSON.stringify(c), id).not.toMatch(DATA);
  });

  it("has a title and intro for every kind of tool, and no kind shares an address with a tool", () => {
    for (const c of TOOL_CATEGORIES) {
      expect(CAT_SEO[c.id]?.title, c.id).toBeTruthy();
      expect(CAT_SEO[c.id]?.intro, c.id).toBeTruthy();
      expect(QUBIT_TOOLS.some((t) => t.id === c.id), c.id).toBe(false);
      expect(c.id).not.toBe("about");
    }
  });
});

describe("search results", () => {
  const meta = [homeMeta(ALL_TOOLS_.length), ABOUT_META, ...TOOL_CATEGORIES.map((c) => CAT_META[c.id]), ...ALL_TOOLS_.map((t) => ({ title: toolTitle(t), description: toolDescription(t, toolSeo(t).steps) }))];
  // Building the search copy for every tool takes a while now there are tens of thousands of them.
  it("say free in every title and line, and fit the space Google gives them", () => {
    for (const m of meta) {
      expect(m.title).toMatch(FREE); expect(m.description, m.title).toMatch(FREE);
      expect(m.title.length, m.title).toBeLessThanOrEqual(68); expect(m.description.length, m.description).toBeLessThanOrEqual(170); expect(m.description.length, m.title).toBeGreaterThan(50);
      expect(`${m.title} ${m.description}`).not.toMatch(/undefined|\s{2}|our server|movie/);
    }
  }, 60000);
  it("never use one title twice", () => expect(new Set(meta.map((m) => m.title)).size).toBe(meta.length));
  it("stay serious on serious subjects", () => { for (const t of ALL_TOOLS_.filter((x) => x.cat === "health")) expect(toolDescription(t, toolSeo(t).steps), t.id).not.toMatch(/your brain|fuss|get on with/i); });
});

describe("titles and addresses", () => {
  it("adds the site name only when the title still fits a search result", () => {
    expect(pageTitle("Merge PDF")).toBe("Merge PDF | QubitTools");
    const long = "x".repeat(60);
    expect(pageTitle(long)).toBe(long);
  });

  it("points every page at its English address on the live host", () => {
    expect(qtUrl()).toBe("https://www.qubittools.bookqubit.com/");
    expect(qtUrl("/merge-pdf")).toBe("https://www.qubittools.bookqubit.com/merge-pdf");
  });
});

describe("structured data", () => {
  it("describes a tool with its steps, questions and breadcrumb", () => {
    const t = QUBIT_TOOLS.find((x) => x.id === "merge-pdf");
    const faq = [["Q?", "A."]];
    const types = toolJsonLd(t, faq)["@graph"].map((n) => n["@type"]);
    expect(types).toEqual(["WebApplication", "HowTo", "FAQPage", "BreadcrumbList"]);
  });

  it("leaves out the question list when a page shows none", () => {
    const t = QUBIT_TOOLS[0];
    expect(toolJsonLd(t, [])["@graph"].map((n) => n["@type"])).not.toContain("FAQPage");
  });

  it("lists a category's tools in order", () => {
    const cat = categoryById("pdf");
    const tools = QUBIT_TOOLS.filter((t) => t.cat === "pdf");
    const list = categoryJsonLd(cat, tools)["@graph"][0].mainEntity;
    expect(list.numberOfItems).toBe(tools.length);
    expect(list.itemListElement[0].url).toBe(qtUrl(`/${tools[0].id}`));
  });

  it("names the site on the home page", () => {
    expect(homeJsonLd()["@graph"][0]).toMatchObject({ "@type": "WebSite", name: "QubitTools" });
  });
});

describe("sitemap", () => {
  it("lists the hub, each section, every kind, every tool and the about page once each", async () => {
    const urls = (await sitemap()).map((e) => e.url);
    const sections = TOOL_SECTIONS.filter((x) => x.slug); // the hub itself has no address of its own
    expect(urls).toHaveLength(1 + sections.length + TOOL_CATEGORIES.length + ALL_TOOLS_.length + 1);
    expect(new Set(urls).size).toBe(urls.length);
    expect(urls).toContain(qtUrl("/pdf"));
    expect(urls).toContain(qtUrl("/merge-pdf"));
    for (const x of sections) expect(urls, x.id).toContain(qtUrl(`/${x.slug}`));
    expect(urls.every((u) => u.startsWith("https://www.qubittools.bookqubit.com/"))).toBe(true);
  });
});
