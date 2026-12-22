import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { SAMPLE_MARKDOWN, renderMarkdown, firstHeading, fileNameFor, wrapHtmlPage, printPage, markdownStats, wrapSelection, prefixLines, escapeHtml, tidyMarkdown } from "../src/lib/qubit/markdown.js";
import { QUBIT_TOOLS, TOOL_CATEGORIES, toolById, toolsIn } from "../src/lib/qubit-tools.js";

// marked is the file the tool ships (public/vendor/qubit/marked.umd.js), loaded the way a browser would.
const load = () => {
  const code = readFileSync(new URL("../public/vendor/qubit/marked.umd.js", import.meta.url), "utf8");
  const box = { console };
  box.self = box.window = box.globalThis = box;
  vm.runInNewContext(code, box);
  return box.marked;
};
const marked = load();

describe("markdown tools registry", () => {
  it("lists its tools in a Markdown category", () => {
    expect(TOOL_CATEGORIES.some((c) => c.id === "markdown")).toBe(true);
    expect(toolsIn("markdown").map((t) => t.id)).toEqual(["markdown-editor", "markdown-to-html", "html-to-markdown", "markdown-to-pdf", "markdown-table-generator"]);
    for (const id of ["markdown-editor", "markdown-to-html", "html-to-markdown", "markdown-to-pdf"]) {
      const t = toolById(id);
      expect(t.name && t.about && t.icon && /^#[0-9a-f]{6}$/i.test(t.tone)).toBeTruthy();
    }
    expect(new Set(QUBIT_TOOLS.map((t) => t.id)).size).toBe(QUBIT_TOOLS.length);
  });
});

describe("renderMarkdown", () => {
  it("turns the sample into headings, lists, a table, code and a task list", () => {
    const html = renderMarkdown(SAMPLE_MARKDOWN, { marked });
    expect(html).toContain("<h1>Welcome to the Markdown editor</h1>");
    expect(html).toContain("<table>");
    expect(html).toContain("<strong>Bold</strong>");
    expect(html).toContain("<del>strikethrough</del>");
    expect(html).toContain('type="checkbox"');
    expect(html).toContain("<pre><code");
  });
  it("returns nothing for empty input or when marked is not loaded", () => {
    expect(renderMarkdown("", { marked })).toBe("");
    expect(renderMarkdown("   \n", { marked })).toBe("");
    expect(renderMarkdown("# hi", {})).toBe("");
  });
  it("breaks: a single newline becomes <br> only when asked", () => {
    expect(renderMarkdown("a\nb", { marked })).not.toContain("<br");
    expect(renderMarkdown("a\nb", { marked, breaks: true })).toContain("<br");
  });
  it("passes the result through the sanitizer it is given", () => {
    const html = renderMarkdown("hi <script>alert(1)</script>", { marked, sanitize: (h) => h.replace(/<script[\s\S]*?<\/script>/g, "") });
    expect(html).not.toContain("<script");
    expect(html).toContain("hi");
  });
});

describe("names and pages", () => {
  it("finds the first heading", () => {
    expect(firstHeading("intro\n\n## My **great** post ##\n")).toBe("My great post");
    expect(firstHeading("no heading here")).toBe("");
  });
  it("makes safe file names", () => {
    expect(fileNameFor("Café: My / Notes!", "md")).toBe("cafe-my-notes.md");
    expect(fileNameFor("", "html")).toBe("document.html");
    expect(fileNameFor("###", "pdf", "notes")).toBe("notes.pdf");
  });
  it("wraps a body into a full page and escapes the title", () => {
    const p = wrapHtmlPage("<p>x</p>", { title: 'A "b" <c>' });
    expect(p.startsWith("<!DOCTYPE html>")).toBe(true);
    expect(p).toContain("<title>A &quot;b&quot; &lt;c&gt;</title>");
    expect(p).toContain("<p>x</p>");
    expect(escapeHtml("<&>")).toBe("&lt;&amp;&gt;");
  });
  it("sets paper size and text size for printing", () => {
    const a4 = printPage("<p>x</p>", { size: "a4", text: "s" });
    expect(a4).toContain("size:A4");
    expect(a4).toContain("font-size:10.5pt");
    expect(printPage("<p>x</p>", { size: "letter", text: "l" })).toContain("size:Letter");
    expect(printPage("<p>x</p>", { size: "nope", text: "nope" })).toContain("size:A4");
  });
});

describe("stats and the editor buttons", () => {
  it("counts words without the formatting symbols", () => {
    const s = markdownStats("# Hello **big** world\n\n```\nignored code\n```\n[a link](http://x.y)");
    expect(s.words).toBe(5);
    expect(s.lines).toBeGreaterThan(3);
    expect(markdownStats("").words).toBe(0);
  });
  it("wraps a selection, or a placeholder when nothing is selected", () => {
    expect(wrapSelection("say hello now", 4, 9, "**")).toEqual({ text: "say **hello** now", start: 6, end: 11 });
    const empty = wrapSelection("ab", 1, 1, "*", "*", "italic");
    expect(empty.text).toBe("a*italic*b");
    expect(empty.text.slice(empty.start, empty.end)).toBe("italic");
  });
  it("adds and removes line prefixes, and numbers lists", () => {
    expect(prefixLines("one\ntwo", 0, 7, "- ").text).toBe("- one\n- two");
    expect(prefixLines("- one\n- two", 0, 11, "- ").text).toBe("one\ntwo");
    expect(prefixLines("a\nb\nc", 2, 3, "> ").text).toBe("a\n> b\nc");
    expect(prefixLines("a\nb", 0, 3, "", true).text).toBe("1. a\n2. b");
    expect(prefixLines("1. a\n2. b", 0, 9, "", true).text).toBe("a\nb");
  });
});

describe("tidyMarkdown", () => {
  it("shortens the padding Turndown puts after list markers, but not inside code fences", () => {
    const md = "-   one\n-   two\n  *   nested\n1.  first\n10.  tenth\n```\n-   keep\n```\n-   after";
    expect(tidyMarkdown(md)).toBe("- one\n- two\n  * nested\n1. first\n10. tenth\n```\n-   keep\n```\n- after");
  });
  it("leaves ordinary text and single-space lists alone", () => {
    expect(tidyMarkdown("- a\n1. b\nplain -   text")).toBe("- a\n1. b\nplain -   text");
  });
});
