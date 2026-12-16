// Helpers for the Markdown tools (editor, Markdown to HTML, HTML to Markdown, Markdown to PDF). Pure functions: the libraries
// that do the real conversion (marked, Turndown, DOMPurify) are loaded in the browser and handed in, so these can be tested.

export const SAMPLE_MARKDOWN = `# Welcome to the Markdown editor

Write on the left, see the result on the right. **Bold**, *italic*, ~~strikethrough~~ and \`inline code\` all work.

## A list and a task list

- First item
- Second item
  - A nested item

1. One
2. Two

- [x] Write something
- [ ] Share it

## A table

| Tool | Does |
| --- | --- |
| Editor | Live preview |
| To HTML | Copy the code |

## A quote and some code

> Markdown is a way to write for the web without writing HTML.

\`\`\`js
console.log("Hello, Markdown");
\`\`\`

[A link](https://example.com) and a horizontal rule:

---
`;

export const PAGE_SIZES = [{ id: "a4", label: "A4", css: "A4" }, { id: "letter", label: "Letter", css: "Letter" }];
export const TEXT_SIZES = [{ id: "s", label: "Small", pt: 10.5 }, { id: "m", label: "Medium", pt: 12 }, { id: "l", label: "Large", pt: 14 }];

export const escapeHtml = (s = "") => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Turn Markdown into HTML with the injected `marked` and an optional `sanitize` function (DOMPurify's). */
export function renderMarkdown(md, { marked, sanitize, breaks = false } = {}) {
  if (!marked || !md || !md.trim()) return "";
  const html = marked.parse(String(md), { gfm: true, breaks, async: false });
  return sanitize ? sanitize(html) : html;
}

/** The text of the first heading, used to name downloads and titles. */
export function firstHeading(md = "") {
  const m = /^\s{0,3}#{1,6}[ \t]+(.+?)[ \t]*#*[ \t]*$/m.exec(String(md));
  return m ? m[1].replace(/[*_`~[\]]/g, "").trim() : "";
}

/** A safe file name from a title: letters, digits, dash. */
export function fileNameFor(title, ext, fallback = "document") {
  const base = String(title || "").normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
  return `${base || fallback}.${ext}`;
}

const DOC_CSS = `body{font-family:-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;line-height:1.6;color:#1f2328;max-width:46rem;margin:2rem auto;padding:0 1rem}
h1,h2,h3,h4,h5,h6{line-height:1.25;margin:1.6em 0 .6em}h1{font-size:2em;border-bottom:1px solid #d0d7de;padding-bottom:.3em}h2{font-size:1.5em;border-bottom:1px solid #d0d7de;padding-bottom:.3em}
code{background:#f3f4f6;border-radius:4px;padding:.15em .35em;font-size:.9em}pre{background:#f6f8fa;border-radius:6px;padding:1em;overflow:auto}pre code{background:none;padding:0}
blockquote{margin:1em 0;padding:0 1em;color:#59636e;border-left:4px solid #d0d7de}table{border-collapse:collapse}th,td{border:1px solid #d0d7de;padding:.4em .8em}th{background:#f6f8fa}img{max-width:100%}hr{border:0;border-top:1px solid #d0d7de;margin:2em 0}a{color:#0969da}`;

/** A complete HTML page around some body HTML. */
export function wrapHtmlPage(body, { title = "Document" } = {}) {
  return `<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${escapeHtml(title)}</title>\n<style>\n${DOC_CSS}\n</style>\n</head>\n<body>\n${body}\n</body>\n</html>\n`;
}

/** A page made for printing: the paper size and margins are set with @page, and code and tables do not run off the sheet. */
export function printPage(body, { title = "Document", size = "a4", text = "m" } = {}) {
  const paper = PAGE_SIZES.find((p) => p.id === size) || PAGE_SIZES[0];
  const pt = (TEXT_SIZES.find((t) => t.id === text) || TEXT_SIZES[1]).pt;
  return wrapHtmlPage(body, { title }).replace("</style>", `@page{size:${paper.css};margin:18mm}body{max-width:none;margin:0;padding:0;font-size:${pt}pt}pre{white-space:pre-wrap;word-break:break-word}h1,h2,h3{break-after:avoid}pre,blockquote,table,img{break-inside:avoid}\n</style>`);
}

/** Words, characters, lines and reading time of the Markdown text (the symbols that only format are not counted as words). */
export function markdownStats(md = "") {
  const text = String(md);
  const plain = text.replace(/```[\s\S]*?```/g, " ").replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[#>*_`~|-]+/g, " ");
  const words = (plain.match(/[\p{L}\p{N}']+/gu) || []).length;
  return { words, characters: text.length, lines: text ? text.split("\n").length : 0, readingMinutes: words / 220 };
}

/** Wrap the selected text (or a placeholder) in before/after marks. Returns the new text and where to put the selection. */
export function wrapSelection(text, start, end, before, after = before, placeholder = "text") {
  const chosen = text.slice(start, end);
  const body = chosen || placeholder;
  const out = text.slice(0, start) + before + body + after + text.slice(end);
  return { text: out, start: start + before.length, end: start + before.length + body.length };
}

/** Put a prefix at the start of every line touched by the selection (headings, quotes, lists). numbered: 1. 2. 3. */
export function prefixLines(text, start, end, prefix, numbered = false) {
  const from = text.lastIndexOf("\n", start - 1) + 1;
  let to = text.indexOf("\n", end);
  if (to === -1) to = text.length;
  const lines = text.slice(from, to).split("\n");
  const all = lines.every((l) => (numbered ? /^\d+\.\s/.test(l) : l.startsWith(prefix)));
  const next = lines.map((l, i) => (all ? (numbered ? l.replace(/^\d+\.\s/, "") : l.slice(prefix.length)) : (numbered ? `${i + 1}. ` : prefix) + l)).join("\n");
  return { text: text.slice(0, from) + next + text.slice(to), start: from, end: from + next.length };
}

/** Turndown pads list markers ("-   item", "1.  item"); make them "- item" and "1. item". Lines inside code fences are left alone. */
export function tidyMarkdown(md = "") {
  let fenced = false;
  return String(md).split("\n").map((line) => {
    if (/^\s*(```|~~~)/.test(line)) { fenced = !fenced; return line; }
    return fenced ? line : line.replace(/^(\s*)([-*+]) {2,3}(?=\S)/, "$1$2 ").replace(/^(\s*)(\d+\.) {2,3}(?=\S)/, "$1$2 ");
  }).join("\n");
}
