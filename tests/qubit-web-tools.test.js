import { describe, expect, it } from "vitest";
import { WEB_LOOK } from "@/components_qubittools/shared/more_tools/creator/web-look-specs.js";
import { WEB_MAKE } from "@/components_qubittools/shared/more_tools/creator/web-make-specs.js";
import { WEB_MORE, checkDigit, sampleFor } from "@/components_qubittools/shared/more_tools/creator/web-more-specs.js";
import { WEB_CATEGORIES, WEB_SUBS, WEB_TOOLS } from "@/lib/qubit-tools-web.js";
import { WEB_TOOLS_TEXT } from "@/lib/qubit-seo/tools-sites.js";
import { hostOf, rootOf, rowsOf, slug, spfParts, starsNeeded, tagsOf, threadOf, topicsIn, xLength } from "@/lib/qubit/web-work.js";

const ALL = { ...WEB_LOOK, ...WEB_MAKE, ...WEB_MORE };
// Tools that open pages or ask other services are tried in the browser.
const ASKS = new Set("github-mention-finder reciprocal-link-checker website-social-profile-finder tracking-id-finder rss-feed-finder website-sitemap-finder website-page-counter website-speed-comparison third-party-script-checker text-compression-checker error-page-checker article-outline-extractor page-question-finder content-audit-sheet-maker keyword-placement-checker bimi-record-checker website-schema-finder".split(" "));
const first = (f) => (f.t === "check" ? false : f.t === "pick" ? [f.o[0]].flat()[0] : "");
const start = (s) => Object.fromEntries(s.fields.map((f) => [f.k, f.d ?? first(f)])), example = (s) => Object.fromEntries(s.fields.map((f) => [f.k, f.eg ?? f.d ?? first(f)]));
const run = async (id, v) => (await ALL[id].run({ ...example(ALL[id]), ...v }, () => {})).filter(Boolean);
const fact = (got, k) => got.flatMap((b) => b.facts || []).find((f) => f[0] === k)?.[1];
const table = (got, title) => got.find((b) => b.table && (!title || b.title === title)).table.rows;

describe("web tools", () => {
  it("each have a screen, a heading and page text", () => {
    const ids = WEB_TOOLS.map((t) => t.id).sort(); expect(Object.keys(ALL).sort()).toEqual(ids); expect(Object.keys(WEB_TOOLS_TEXT).sort()).toEqual(ids); expect(new Set(ids).size).toBe(ids.length); expect(ids).toHaveLength(170);
    for (const [id, s] of Object.entries(WEB_TOOLS_TEXT)) { expect(s.steps, id).toHaveLength(3); expect(s.faq.length, id).toBe(2); for (const [q, a] of s.faq) { expect(q, id).toMatch(/\?$/); expect(a.length, id).toBeGreaterThan(20); } }
    for (const c of WEB_CATEGORIES) expect(WEB_SUBS.filter((s) => s.cat === c.id && WEB_TOOLS.some((t) => t.sub === s.id)).length, c.id).toBeGreaterThan(1);
  });
  it("answer their own example without a hole in it", async () => {
    for (const id of [...Object.keys(WEB_MAKE), ...Object.keys(WEB_MORE).filter((k) => !ASKS.has(k))]) { const got = await run(id); expect(got.length, id).toBeGreaterThan(0); expect(JSON.stringify(got), id).not.toMatch(/undefined|NaN|\[object|Infinity|:null/); }
  });
  it("answer at once when they work while you type", async () => {
    for (const [id, s] of Object.entries(ALL)) if (s.live) { const got = (await s.run(start(s))).filter(Boolean); expect(got.length, id).toBeGreaterThan(0); expect(JSON.stringify(got), id).not.toMatch(/undefined|NaN|\[object|Infinity/); }
  });
  it("say what is missing instead of breaking on an empty form", async () => {
    for (const [id, s] of Object.entries(ALL)) if (!/trending-topics/.test(id)) { const e = await s.run(Object.fromEntries(s.fields.map((f) => [f.k, first(f)])), () => {}).then(() => null, (x) => x); if (e) { expect(e.constructor.name, `${id}: ${e.message}`).not.toMatch(/TypeError|ReferenceError|RangeError/); expect(e.message, id).toMatch(/[.?]$|https:\/\/$/); } }
  });
});

describe("sums", () => {
  it("break-even ROAS and highest click price", async () => {
    const r = await run("break-even-roas-calculator"); expect(fact(r, "Break-even ROAS")).toBe(2); expect(fact(r, "Most you can pay for an order")).toBe("30.00"); expect(fact(r, "ROAS for the profit you want")).toBe(3);
    const c = await run("max-cpc-calculator"); expect(fact(c, "Highest cost per click")).toBe("0.70"); expect(fact(c, "Break-even cost per click")).toBe("1.00");
  });
  it("budget and pace", async () => {
    const b = await run("ad-budget-planner"); expect(fact(b, "Budget for a month")).toBe("1,500"); expect(fact(b, "Clicks you need")).toBe(1667);
    const p = await run("ad-spend-pacing-calculator"); expect(fact(p, "You will spend about")).toBe("3,500"); expect(fact(p, "Spend a day from now on")).toBe("88.89");
  });
  it("reviews needed to show a goal", () => {
    for (const [a, n, g] of [[4.2, 37, 4.5], [3.1, 9, 4], [4.8, 200, 4.9], [4.9, 10, 5]]) { const k = starsNeeded(a, n, g), avg = (x) => (a * n + 5 * x) / (n + x); expect(avg(k)).toBeGreaterThanOrEqual(g - 0.05 - 1e-9); expect(avg(k - 1)).toBeLessThan(g - 0.05); }
    expect(starsNeeded(4.6, 5, 4.5)).toBe(0);
  });
  it("followers to a goal", async () => { const r = await run("follower-growth-calculator", { a: "100", b: "200", d: "10", g: "400" }); expect(fact(r, "Days to the goal at the same percent")).toBe(10); expect(fact(r, "Days to the goal at the same number a day")).toBe(20); });
  it("campaign rates are of the mails that arrived", async () => { const r = await run("email-campaign-calculator", { s: "1000", b: "100", c: "90", o: "450", r: "90" }); expect(fact(r, "Click rate")).toBe("10.00%"); expect(fact(r, "Open rate")).toBe("50.0%"); expect(fact(r, "Bounce rate")).toBe("10.00%"); });
});

describe("lists", () => {
  it("reads rows with tabs, commas in the words and a head line", () => {
    expect(rowsOf("Query\tClicks\tCTR\nbread, rye\t1,200\t5%", 3, 2)).toEqual({ rows: [["bread, rye", 1200, 5]], bad: [] });
    expect(rowsOf("bread, rye, 12, 3", 3, 2).rows).toEqual([["bread, rye", 12, 3]]); expect(rowsOf("a, 1, 2\nb, x, 2", 3, 2).bad).toEqual(["b, x, 2"]);
  });
  it("finds pages that compete", async () => { const r = await run("keyword-cannibalization-checker"); expect(fact(r, "Keywords with more than one page")).toBe(2); expect(table(r)[0][4]).toMatch(/keep/); });
  it("compares two lists of ranks", async () => { const r = await run("rank-change-checker"); expect([fact(r, "Up"), fact(r, "Down"), fact(r, "Same"), fact(r, "New"), fact(r, "Lost")]).toEqual([1, 1, 1, 1, 1]); });
  it("splits brand searches", async () => { const r = await run("branded-keyword-splitter"); expect(table(r, "Side by side")[0].slice(0, 3)).toEqual(["With your brand", 1, 260]); });
  it("writes a disavow file", async () => { expect((await run("disavow-file-generator")).find((b) => b.text).text).toBe("domain:spam-links.example\ndomain:bad-directory.example"); });
  it("finds the link gap", async () => { expect(table(await run("backlink-gap-finder")).map((r) => [r[0].t, r[1]])).toEqual([["food-news.com", "Both"], ["city-guide.net", "First"]]); });
  it("cleans hashtags and addresses", async () => {
    expect((await run("hashtag-list-cleaner")).find((b) => b.text).text).toBe("#Bread #sourdough #homebaking #Baking");
    const e = await run("email-list-cleaner"); expect(e.find((b) => b.list).list).toEqual(["sam@example.com", "lee@gmial.com", "info@example.org"]); expect(table(e)).toEqual([["lee@gmial.com", "lee@gmail.com"]]);
  });
  it("never blocks your own keywords", async () => { const t = (await run("negative-keyword-list-generator", { jobs: true, learn: true, cheap: true, self: true, look: true })).find((b) => b.text).text; expect(t).not.toMatch(/"courses?"/); expect(t).toMatch(/"how to"/); expect(t).toMatch(/"jobs"/); });
});

describe("posts", () => {
  it("counts like X", () => { expect(xLength("hi https://example.com/a/very/long/address")).toBe(26); expect(xLength("🍞")).toBe(2); expect(xLength("👨‍👩‍👧 ok")).toBe(5); expect(xLength("日本")).toBe(4); expect(xLength("नमस्ते")).toBe(6); });
  it("cuts a thread that fits and loses no word", () => {
    const text = `${"Flour, water and salt make bread. ".repeat(40)}\n\n${"word ".repeat(200)}`;
    for (const m of [280, 300, 500]) { const l = threadOf(text, m); for (const p of l) expect(xLength(p)).toBeLessThanOrEqual(m); expect(l.map((p) => p.replace(/ \d+\/\d+$/, "")).join(" ").split(/\s+/)).toEqual(text.trim().split(/\s+/)); }
    for (const p of threadOf("x".repeat(900), 280)) expect(xLength(p)).toBeLessThanOrEqual(280);
  });
});

describe("addresses, mail and code", () => {
  it("reads hosts", () => { expect(hostOf("https://www.Example.co.uk/x")).toBe("example.co.uk"); expect(hostOf("not a site")).toBe(""); expect(rootOf("news.site.co.uk")).toBe("site.co.uk"); expect(rootOf("a.b.example.com")).toBe("example.com"); expect(slug("Çay & Börek!")).toBe("cay-borek"); });
  it("reads topics from addresses", () => { const t = new Map(topicsIn(["https://a.com/rye-bread", "https://a.com/blog/rye-bread-tips", "https://a.com/2024/how-to-bake"])); expect(t.get("rye bread")).toBe(2); expect(t.has("how")).toBe(false); expect(t.has("2024")).toBe(false); });
  it("reads mail records", () => { expect(spfParts("v=spf1 include:_spf.google.com ip4:1.2.3.0/24 a mx ~all").filter((p) => p.asks).length).toBe(3); expect(tagsOf("v=DMARC1; p=reject; rua=mailto:a@b.c")).toEqual({ v: "DMARC1", p: "reject", rua: "mailto:a@b.c" }); });
  it("writes mail records", async () => {
    expect((await run("spf-record-generator", { google: true, a: true, ip: "203.0.113.5" }))[0].text).toBe("v=spf1 a ip4:203.0.113.5 include:_spf.google.com ~all"); await expect(run("spf-record-generator", { ip: "300.1.1.1" })).rejects.toThrow(/not an IP/);
    expect((await run("dmarc-record-generator"))[0].text).toBe("v=DMARC1; p=none; rua=mailto:dmarc@example.com");
  });
  it("reads opening hours", async () => { const r = await run("opening-hours-schema-generator", { t: "Mon–Fri 9:00-12:00 13:00-17:00\nSaturday and Sunday 10am to 2pm" }); expect(table(r)).toEqual([["Monday, Tuesday, Wednesday, Thursday, Friday", "09:00", "12:00"], ["Monday, Tuesday, Wednesday, Thursday, Friday", "13:00", "17:00"], ["Saturday, Sunday", "10:00", "14:00"]]); });
  it("nests a table of contents", async () => {
    const h = (await run("table-of-contents-generator"))[0].text; expect(h.match(/<ul>/g).length).toBe(h.match(/<\/ul>/g).length); expect(h.match(/<li>/g).length).toBe(h.match(/<\/li>/g).length); expect(h).toContain('<a href="#what-you-need">What you need</a>');
    const x = (await run("table-of-contents-generator", { t: "### Late\n## Two\n#### Four\n## Two", m: "234" }))[0].text; expect(x.match(/<ul>/g).length).toBe(x.match(/<\/ul>/g).length); expect(x.match(/<li>/g).length).toBe(x.match(/<\/li>/g).length); expect(x).toContain("#two-2");
  });
  it("keeps code in the text from breaking out", async () => { expect((await run("email-signature-generator", { n: '<img src=x onerror="a">' })).find((b) => b.page).page).not.toContain("<img"); expect((await run("mailto-link-generator", { x: "<b>" }))[1].text).not.toContain("<b>"); });
  it("puts topics on the chosen days", async () => { expect(table(await run("content-calendar-generator", { s: "2026-01-01", w: "1,3,5" })).map((r) => r[0])).toEqual(["2026-01-02", "2026-01-05", "2026-01-07", "2026-01-09"]); });
});

describe("the second set of web tools", () => {
  const text = (got) => got.find((b) => b.text).text, data = (got) => JSON.parse(text(got).replace(/<[^>]+>/g, ""));
  it("work out barcodes", async () => {
    expect([checkDigit("400638133393"), checkDigit("03600029145"), checkDigit("9638507")]).toEqual([1, 2, 4]);
    const rows = table(await run("barcode-number-checker", { t: "036000291452\n4006381333932\n12345" })); expect(rows.map((r) => [r[1], r[3]])).toEqual([["UPC-A", "Right"], ["EAN-13", "Last digit should be 1"], ["", "Not a length that barcodes have"]]);
  });
  it("size a test", () => { expect(sampleFor(0.1, 0.2)).toBeGreaterThan(3700); expect(sampleFor(0.1, 0.2)).toBeLessThan(3900); expect(sampleFor(0.03, 0.05)).toBeGreaterThan(sampleFor(0.03, 0.1)); });
  it("sum up an online store", async () => {
    const f = await run("shipping-threshold-calculator", { a: "40", m: "50", s: "5", p: "0" }); expect(fact(f, "Offer it from")).toBe("50.00");
    const c = await run("cart-abandonment-calculator", { c: "100", o: "30", v: "10", r: "10" }); expect(fact(c, "Carts left behind")).toBe("70.0%"); expect(fact(c, "Income from them")).toBe("70.00");
    const m = await run("marketplace-profit-calculator", { p: "30", c: "9", f: "10", x: "0", s: "4", a: "2", r: "0" }); expect(fact(m, "Profit for each order")).toBe("12.00");
  });
  it("find the faults in a feed", async () => { const r = await run("product-feed-checker"); expect(table(r).filter((x) => x[1] === "ROLL").map((x) => x[2])).toEqual(["description is empty", "link must start with https://", "price must look like 4.20 GBP", "availability must be in_stock, out_of_stock, preorder or backorder", "gtin is not a right barcode"]); expect(table(r).some((x) => x[1] === "RYE800")).toBe(false); });
  it("write structured data that is right", async () => {
    const e = data(await run("event-schema-generator", { d: "2027-03-01" })); expect(e.startDate).toBe("2027-03-01T18:30:00+00:00"); expect(e.location["@type"]).toBe("Place");
    const r = data(await run("recipe-schema-generator")); expect([r.prepTime, r.totalTime, r.recipeIngredient.length]).toEqual(["PT20M", "PT1H10M", 3]);
    const v = data(await run("video-schema-generator")); expect(v.hasPart.map((x) => [x.startOffset, x.endOffset])).toEqual([[0, 45], [45, 130], [130, 240]]);
    const j = data(await run("job-posting-schema-generator", { r: true })); expect(j.jobLocationType).toBe("TELECOMMUTE"); expect(j.jobLocation).toBeUndefined();
    await expect(run("book-schema-generator", { i: "9780306406158" })).rejects.toThrow(/last digit/);
  });
  it("read links, logs and lists", async () => {
    expect(fact(await run("utm-link-checker"), "With a problem")).toBe(3); expect(fact(await run("server-log-bot-analyzer"), "Visits by bots")).toBe(3);
    expect(fact(await run("conversion-funnel-calculator"), "Biggest drop")).toBe("Opened a product to Put in the cart"); expect(fact(await run("average-position-calculator", { t: "a, 100, 2\nb, 300, 10" }), "Average position, by impressions")).toBe(8);
    const p = await run("search-console-regex-generator", { k: "long", n: "4" }); expect(new RegExp(text(p)).test("how to feed starter")).toBe(true); expect(new RegExp(text(p)).test("feed starter now")).toBe(false);
  });
  it("read a text", async () => {
    expect(table(await run("passive-voice-checker", { t: "We bake the bread. The bread is baked by us. It was quickly sold." }))).toHaveLength(2);
    expect(table(await run("filler-word-finder", { t: "It is really, really good. At the end of the day, bread wins." })).map((r) => r.slice(0, 2))).toEqual([["really", 2], ["at the end of the day", 1]]);
    expect(text(await run("email-html-to-text-converter"))).toBe("Fresh today\n\nRye and rolls, warm at seven.\n\n- Rye 4.20\n- Rolls 0.90\n\nOrder now: https://example.com/order");
  });
  it("make links that are safe to paste", async () => { await expect(run("html-link-generator", { u: "javascript:alert(1)" })).rejects.toThrow(/web address/); expect(text(await run("html-link-generator", { u: 'https://a.b/"x', t: "<b>" }))).toBe('<a href="https://a.b/&quot;x">&lt;b&gt;</a>'); });
});
