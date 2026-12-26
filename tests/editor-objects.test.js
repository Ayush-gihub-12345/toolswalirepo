import { describe, expect, it } from "vitest";
import { boxOf, dragCorner, fitTo, hitAt, moveBy, turnRight } from "@/components_qubittools/tools/editor_tools/objects.js";
import { pageMatrix, savePdf } from "@/components_qubittools/tools/editor_tools/pdf-save.js";
import * as P from "pdf-lib";

const box = { id: "b", type: "rect", x: 10, y: 20, w: 30, h: 40, size: 2, color: "#000000" }, line = { id: "l", type: "line", pts: [[0, 0], [100, 0]], size: 2, color: "#000000" };
const run = ([a, b, c, d, e, f], [x, y]) => [a * x + c * y + e, b * x + d * y + f].map((n) => Math.round(n * 1000) / 1000 + 0);

describe("things on a page", () => {
  it("move, stretch and turn", () => {
    expect(boxOf(moveBy(line, 5, 5))).toEqual({ x: 5, y: 5, w: 100, h: 0 });
    expect(boxOf(fitTo(box, boxOf(box), { x: 0, y: 0, w: 60, h: 80 }))).toEqual({ x: 0, y: 0, w: 60, h: 80 });
    expect(boxOf(turnRight(box, 200))).toEqual({ x: 140, y: 10, w: 40, h: 30 });
    let o = box; for (const h of [200, 100, 200, 100]) o = turnRight(o, h); expect(boxOf(o)).toEqual(boxOf(box));
    let l = line; for (const h of [200, 100, 200, 100]) l = turnRight(l, h); expect(l.pts).toEqual(line.pts);
  });
  it("keep the far corner still while one is dragged", () => {
    const b = boxOf(box), r = dragCorner(b, "nw", -10, 5, false); expect([r.x + r.w, r.y + r.h]).toEqual([40, 60]);
    const k = dragCorner(b, "se", 30, 0, true); expect(k.w / k.h).toBeCloseTo(b.w / b.h); expect(dragCorner(b, "se", -500, -500, false)).toEqual({ x: 10, y: 20, w: 4, h: 4 });
  });
  it("are found from the top down, thin lines too", () => { expect(hitAt([box, { ...box, id: "top" }], 20, 30).id).toBe("top"); expect(hitAt([line], 50, 4).id).toBe("l"); expect(hitAt([line], 50, 20)).toBeNull(); });
});

describe("saving a PDF", () => {
  it("finds the right place on turned and cropped pages", () => {
    // pdf.js viewports of a 200 × 300 page, upright, turned right, and cropped to start at (20, 30).
    expect(run(pageMatrix([1, 0, 0, -1, 0, 300], 300), [10, 290])).toEqual([10, 290]);
    expect(run(pageMatrix([0, 1, 1, 0, 0, 0], 200), [0, 200])).toEqual([0, 0]); expect(run(pageMatrix([0, 1, 1, 0, 0, 0], 200), [300, 200])).toEqual([0, 300]);
    expect(run(pageMatrix([1, 0, 0, -1, -20, 280], 250), [0, 0])).toEqual([20, 30]);
  });
  const file = async () => { const d = await P.PDFDocument.create(); for (const t of ["first", "second", "third"]) d.addPage([200, 300]).drawText(t, { x: 20, y: 200, size: 12 }); d.setTitle("Mine"); return d.save({ useObjectStreams: false }); };
  const page = (i, more) => ({ id: `p${i}`, src: i, turn: 0, w: 200, h: 300, view: [1, 0, 0, -1, 0, 300], ...more });
  const text = { id: "t", type: "text", x: 10, y: 10, text: "Hello\nthere", fs: 12, font: "serif", bold: true, color: "#d92d20", hide: { x: 8, y: 8, w: 50, h: 16, fill: "#ffffff" } };
  it("draws every kind of thing and keeps the pages", async () => {
    const all = [text, box, { ...box, type: "ellipse", fill: "#ffffff", opacity: 0.5 }, { ...box, type: "cover" }, { ...box, type: "tick" }, { ...box, type: "cross" }, line, { ...line, type: "arrow" }, { ...line, type: "mark", opacity: 0.4 }, { ...line, type: "draw", pts: [[5, 5]] }];
    const d = await P.PDFDocument.load(await savePdf(P, await file(), [page(0), page(1, { turn: 90, w: 300, h: 200, view: [0, 1, 1, 0, 0, 0] }), page(2)], { p0: all, p1: all }));
    expect(d.getPageCount()).toBe(3); expect(d.getPage(1).getRotation().angle).toBe(90); expect(d.getTitle()).toBe("Mine");
  });
  it("puts pages in the new order and leaves deleted ones out", async () => {
    const d = await P.PDFDocument.load(await savePdf(P, await file(), [page(2), { id: "n", src: null, turn: 0, w: 150, h: 150 }, page(0)], { n: [text] }));
    expect(d.getPages().map((p) => p.getWidth())).toEqual([200, 150, 200]); expect(d.getTitle()).toBe("Mine");
  });
});
