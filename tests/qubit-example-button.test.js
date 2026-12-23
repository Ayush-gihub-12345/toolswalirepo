import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { makeZip } from "@/lib/qubit/zip.js";

const code = readFileSync("src/components_qubittools/example-fill.js", "utf8"), LEAVE = new RegExp(/const LEAVE = \/(.+)\/i;/.exec(code)[1], "i");
describe("Load example", () => {
  it("never presses a button that records, sends, saves or shares", () => { for (const t of ["Start recording", "Send to this device", "Receive", "Make a short link", "Save as PDF", "Download PNG", "Share screen", "Record the collage", "Delete all", "Start ping", "Allow camera"]) expect(LEAVE.test(t), t).toBe(true); for (const t of ["Check", "Calculate", "Look up", "Generate", "Simulate", "Work it out"]) expect(LEAVE.test(t), t).toBe(false); });
  it("is on every tool page", () => { expect(readFileSync("src/app/[lang]/qubittools/[tool]/page.jsx", "utf8")).toMatch(/<ExampleButton key=\{t\.id\} id=\{t\.id\} \/>/); });
  it("can pack a sample book", () => { expect(makeZip([{ name: "a.xml", data: new TextEncoder().encode("<a/>") }]).length).toBeGreaterThan(50); });
});

it("a long next-page code reaches YouTube whole, while other values stay short", async () => {
  const { youtubeUrl } = await import("../src/lib/qubit/youtube.js");
  const page = "a".repeat(9000), url = youtubeUrl("youtube-comment-finder", "comments", { videoId: "x", order: "relevance", words: "w".repeat(9000), page });
  expect(url.searchParams.get("pageToken")).toBe(page);
  expect(url.searchParams.get("searchTerms")).toHaveLength(3000);
});
