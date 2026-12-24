import { describe, expect, it } from "vitest";
import { parseXml, renderDeck } from "@/lib/qubit/pptx-render.js";
import { exampleDeck } from "@/lib/qubit/pptx-templates.js";

describe("drawing slides", () => {
  it("reads XML", () => {
    expect(parseXml('<a x="1>2"><b/>t &amp; u</a>').kids[0]).toMatchObject({ tag: "a", text: "t & u", kids: [{ tag: "b" }] });
  });
  it("places text, tables and pictures with the design's sizes and colours", async () => {
    const d = await renderDeck(exampleDeck());
    expect([d.width, d.height, d.slides.length]).toEqual([12192000, 6858000, 5]);
    const [title, sub] = d.slides[0].shapes;
    expect(title).toMatchObject({ x: 1524000, y: 1122363, w: 9144000 });
    expect(title.text).toMatchObject({ anchor: "b" });
    expect(title.text.paragraphs[0]).toMatchObject({ align: "center", bullet: "", runs: [{ text: "Project update", size: 54, color: "#1d4ed8" }] });
    expect(sub.text.paragraphs[0].bullet).toBe("");
    expect(d.slides[1].shapes[1].text.paragraphs[0]).toMatchObject({ bullet: "•", runs: [{ size: 24, color: "#1f2937" }] });
    const table = d.slides[2].shapes.find((s) => s.table).table;
    expect(table.rows[0].cells[0]).toMatchObject({ fill: "#1d4ed8" });
    expect(table.rows[1].cells[1].text.paragraphs[0].runs[0].text).toBe("15");
    expect(d.slides[4].shapes[0].image.mime).toBe("image/png");
  });
});
