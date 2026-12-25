import { describe, expect, it } from "vitest";
import { TOOL_CATEGORIES } from "@/lib/qubit-tools";
import { allTools } from "@/lib/qubit-tools-all";

const ALL_TOOLS_ = allTools();
import { llmsFullText, llmsText } from "@/lib/qubit-seo/llms";
import { homeJsonLd, qtUrl, toolJsonLd } from "@/lib/qubit-seo";
import { config } from "@/middleware";

describe("llms.txt", () => {
  it("starts with a title and a summary, and links every kind of tool once", () => {
    const t = llmsText();
    expect(t).toMatch(/^# QubitTools\n\n> .+/);
    expect(t).toContain(ALL_TOOLS_.length.toLocaleString("en-US"));
    for (const c of TOOL_CATEGORIES) expect(t.split(`](${qtUrl(`/${c.id}`)}):`), c.id).toHaveLength(2);
    expect(t).not.toMatch(/\bundefined\b|\bNaN\b/);
  });
  it("lists every tool in the full file, without the ones switched off", () => {
    expect(llmsFullText().match(/^- \[/gm)).toHaveLength(ALL_TOOLS_.length);
    expect(llmsFullText(["merge-pdf"])).not.toContain(`(${qtUrl("/merge-pdf")})`);
    expect(llmsFullText()).not.toMatch(/\bundefined\b|\bNaN\b/);
  });
  it("is served as a file, not read as the name of a tool", () => {
    const re = new RegExp(`^${config.matcher[0]}$`);
    for (const p of ["/llms.txt", "/llms-full.txt", "/robots.txt", "/sitemap.xml"]) expect(re.test(p), p).toBe(false);
    expect(re.test("/merge-pdf")).toBe(true);
  });
});

describe("structured data", () => {
  it("names the site, who runs it and the price of a tool", () => {
    const home = homeJsonLd()["@graph"], site = home.find((x) => x["@type"] === "WebSite");
    expect(site.alternateName).toContain("Qubit Tools");
    expect(home.find((x) => x["@type"] === "Organization")["@id"]).toBe(site.publisher["@id"]);
    const app = toolJsonLd(ALL_TOOLS_[0], [])["@graph"][0];
    expect(app.offers.price).toBe("0");
    expect(app.isPartOf["@id"]).toBe(site["@id"]);
  });
});
