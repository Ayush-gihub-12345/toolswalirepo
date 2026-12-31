import { describe, expect, it } from "vitest";
import { QUBIT_TOOLS, TOOL_CATEGORIES } from "@/lib/qubit-tools";
import { ALL_TOOLS } from "@/lib/qubit-tools-all";
import { SAME_PAGE, aboutJsonLd, CAT_SEO, categoryById, categoryJsonLd, homeJsonLd, pageTitle, qtUrl, loadToolSeo, toolJsonLd } from "@/lib/qubit-seo";
import { TOOL_SEO, toolSeo } from "@/lib/qubit-seo/all.js";
import { ABOUT_META, CAT_META, homeMeta, toolDescription, toolTitle } from "@/lib/qubit-seo/titles.js";
import { SEARCH_WORDS } from "@/lib/qubit-seo/search-words.js";
import { advice, csv, finder, words } from "../scripts/search-report.mjs";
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
  const meta = [homeMeta(ALL_TOOLS.length), ABOUT_META, ...TOOL_CATEGORIES.map((c) => CAT_META[c.id]), ...ALL_TOOLS.map((t) => ({ id: t.id, title: toolTitle(t, toolSeo(t)), description: toolDescription(t, toolSeo(t)) }))];
  it("say free in every title and line, and fit the space Google gives them", () => {
    for (const m of meta) {
      expect(m.title).toMatch(FREE); expect(m.description, m.title).toMatch(FREE);
      expect(m.title.length, m.title).toBeLessThanOrEqual(68); expect(m.description.length, m.description).toBeLessThanOrEqual(170); expect(m.description.length, m.title).toBeGreaterThan(50);
      expect(`${m.title} ${m.description}`).not.toMatch(/undefined|\s{2}|our server|movie|\[object/);
    }
  });
  it("say something about the page itself, never filler that fits any page", () => {
    const FILLER = /fuss|no login wall|in a blink|sorted in seconds|jargon|does the hard part|gets straight to the point|get on with your day|your brain/i;
    const tools = meta.filter((m) => m.id);
    expect(tools.filter((m) => FILLER.test(`${m.title} ${m.description}`)).map((m) => m.title)).toEqual([]);
    const ends = new Map();
    for (const m of tools) { const e = m.title.split(": ")[1]; if (e) ends.set(e, (ends.get(e) || 0) + 1); }
    expect(Math.max(...ends.values()) / tools.length).toBeLessThan(0.03); // no ending on more than 3 in 100 pages
    expect(new Set(tools.map((m) => m.description)).size / tools.length).toBeGreaterThan(0.99);
  });
  it("end a question with its own mark, not a comma after it", () => expect(meta.filter((m) => /[?!.],/.test(m.title)).map((m) => m.title)).toEqual([]));
  it("use the words people searched for, on pages that exist", () => {
    for (const [id, w] of Object.entries(SEARCH_WORDS)) {
      expect(ALL_TOOLS.some((t) => t.id === id), id).toBe(true);
      expect(w.title.length, id).toBeLessThanOrEqual(60); expect(w.description.length, id).toBeLessThanOrEqual(158);
      const have = new Set(words(`${w.title} ${w.description}`)); for (const q of w.asked) for (const x of words(q)) expect(have.has(x), `${id}: ${x}`).toBe(true);
    }
  });
  it("find the page for a search, and what to do about it", () => {
    const find = finder(ALL_TOOLS.map((t) => ({ id: t.id, text: `${t.name} ${t.name} ${t.keywords || ""} ${t.about}` })));
    expect(find("compare website rankings").id).toBe("website-rank-comparison");
    expect(find("kg to lbs").id).toBe("kg-to-lbs-converter");
    expect(find("zzqx unknown words")).toBeNull();
    expect(csv('\uFEFFTop queries,Clicks\r\n"a, b",2\r\n')).toEqual([["Top queries", "Clicks"], ["a, b", "2"]]);
    expect(advice({ impressions: 115, clicks: 0, position: 45 }, [])).toMatch(/Too low/);
    expect(advice({ impressions: 115, clicks: 0, position: 5 }, ["rank"])).toMatch(/rank/);
  });
  it("never use one title twice", () => expect(new Set(meta.map((m) => m.title)).size).toBe(meta.length));
  it("stay serious on serious subjects", () => { for (const t of ALL_TOOLS.filter((x) => x.cat === "health")) expect(toolDescription(t, toolSeo(t)), t.id).not.toMatch(/your brain|fuss|get on with/i); });
});

describe("titles and addresses", () => {
  it("starts the home page title and line with the site's name", () => {
    const home = homeMeta(ALL_TOOLS.length);
    expect(home.title).toMatch(/^QubitTools: /);
    expect(home.description).toMatch(/^QubitTools /);
    expect(home.title.length).toBeLessThanOrEqual(60);
    expect(home.description.length).toBeLessThanOrEqual(158);
  });

  it("adds the site name only when the title still fits a search result", () => {
    expect(pageTitle("Merge PDF")).toBe("Merge PDF - QubitTools");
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
    const types = toolJsonLd(t, faq, toolSeo(t))["@graph"].map((n) => n["@type"]);
    expect(types).toEqual(["WebApplication", "HowTo", "FAQPage", "BreadcrumbList"]);
  });

  it("leaves out the question list when a page shows none", () => {
    const t = QUBIT_TOOLS[0];
    expect(toolJsonLd(t, [], toolSeo(t))["@graph"].map((n) => n["@type"])).not.toContain("FAQPage");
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
  it("lists the hub, every kind, every tool and the about page once each", async () => {
    const urls = (await sitemap()).map((e) => e.url);
    expect(urls).toHaveLength(1 + TOOL_CATEGORIES.length + ALL_TOOLS.length + 1 - Object.keys(SAME_PAGE).length);
    for (const [from, to] of Object.entries(SAME_PAGE)) { expect(urls).not.toContain(qtUrl(`/${from}`)); expect(urls).toContain(qtUrl(`/${to}`)); }
    expect(new Set(urls).size).toBe(urls.length);
    expect(urls).toContain(qtUrl("/pdf"));
    expect(urls).toContain(qtUrl("/merge-pdf"));
    expect(urls.every((u) => u.startsWith("https://www.qubittools.bookqubit.com/"))).toBe(true);
  });
});

describe("one page's own text", () => {
  it("is the same as in the full list", async () => {
    expect(ALL_TOOLS.filter((t) => t.file && TOOL_SEO[t.id]).map((t) => t.id)).toEqual([]); // loadToolSeo looks in one place only
    for (const t of ALL_TOOLS.filter((x, i) => i % 97 === 0 || x.like)) expect(await loadToolSeo(t), t.id).toEqual(toolSeo(t));
  });
  it("names the family on the About page only", () => {
    expect(JSON.stringify(aboutJsonLd())).toContain("BookQubit");
    const t = ALL_TOOLS[0], rest = [homeJsonLd(), toolJsonLd(t, [], toolSeo(t)), categoryJsonLd(TOOL_CATEGORIES[0], [t]), homeMeta(ALL_TOOLS.length), ALL_TOOLS.map((x) => [toolTitle(x), toolDescription(x, toolSeo(x).steps)]), CAT_META];
    expect(JSON.stringify(rest)).not.toMatch(/BookQubit/);
  });
});
