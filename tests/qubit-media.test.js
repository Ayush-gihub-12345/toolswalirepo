import { describe, expect, it } from "vitest";
import {
  COLLAGE_LAYOUTS, WALL, buildIco, collageCells, coverTransform, defaultLayout, dragCrop, evenSize, faviconHtml, fitRect, formatTime, frameTimes,
  layoutsFor, parseTime, ratioCrop, rng, screenshotName,
} from "@/lib/qubit/media-ops.js";

describe("ico", () => {
  it("writes a header and an entry per picture, with the data after the table", () => {
    const a = new Uint8Array([1, 2, 3]);
    const b = new Uint8Array([9, 9, 9, 9]);
    const ico = buildIco([{ size: 16, bytes: a }, { size: 256, bytes: b }]);
    const dv = new DataView(ico.buffer);
    expect([dv.getUint16(0, true), dv.getUint16(2, true), dv.getUint16(4, true)]).toEqual([0, 1, 2]);
    expect([ico[6], ico[7]]).toEqual([16, 16]);
    expect(dv.getUint32(6 + 8, true)).toBe(3);
    expect(dv.getUint32(6 + 12, true)).toBe(38);
    expect([ico[22], ico[23]]).toEqual([0, 0]); // 256 is stored as 0
    expect(Array.from(ico.slice(38, 41))).toEqual([1, 2, 3]);
    expect(Array.from(ico.slice(41))).toEqual([9, 9, 9, 9]);
    expect(() => buildIco([])).toThrow();
  });
  it("writes the head tags with a base path", () => {
    expect(faviconHtml("/img/")).toContain('href="/img/favicon.ico"');
    expect(faviconHtml()).toContain('sizes="180x180" href="/apple-touch-icon.png"');
  });
});

describe("time", () => {
  it("reads seconds and clock times", () => {
    expect(parseTime("90")).toBe(90);
    expect(parseTime("1:30")).toBe(90);
    expect(parseTime("1:02:03.5")).toBe(3723.5);
    expect(parseTime(" .5 ")).toBe(0.5);
    for (const bad of ["", "abc", "1:", "-1", "1:2:3:4", "1,5"]) expect(parseTime(bad), bad).toBeNaN();
  });
  it("writes mm:ss.cc and h:mm:ss.cc", () => {
    expect(formatTime(0)).toBe("00:00.00");
    expect(formatTime(75.5)).toBe("01:15.50");
    expect(formatTime(3723.456)).toBe("1:02:03.46");
    expect(formatTime(5, 0)).toBe("00:05");
  });
  it("lists screenshot times and keeps the last one inside the video", () => {
    expect(frameTimes(0, 3, 1, 10)).toEqual([0, 1, 2, 3]);
    expect(frameTimes(0, 2.5, 1, 10)).toEqual([0, 1, 2]);
    expect(frameTimes(0, 10, 5, 10)).toEqual([0, 5, 9.96]);
    expect(() => frameTimes(5, 2, 1, 10)).toThrow();
    expect(() => frameTimes(0, 11, 1, 10)).toThrow(/after the end/);
    expect(() => frameTimes(0, 1, 0.01, 10)).toThrow();
    expect(() => frameTimes(0, 1000, 0.1, 1000)).toThrow(/limit/);
  });
  it("names screenshots in order", () => {
    expect(screenshotName("clip", 3, 75.5, "png")).toBe("clip_0003_01-15-50.png");
  });
});

describe("crop", () => {
  it("makes a centred crop of the right shape", () => {
    const va = 1920 / 1080;
    const sq = ratioCrop(1, va);
    expect((sq.w * 1920) / (sq.h * 1080)).toBeCloseTo(1, 5);
    expect(sq.x).toBeCloseTo((1 - sq.w) / 2, 8);
    const tall = ratioCrop(9 / 16, va);
    expect((tall.w * 1920) / (tall.h * 1080)).toBeCloseTo(9 / 16, 5);
    expect(ratioCrop(0, va)).toEqual({ x: 0, y: 0, w: 1, h: 1 });
    expect(ratioCrop(2, 1)).toMatchObject({ w: 1 }); // wider than the video: full width
  });
  it("moves and resizes inside the picture", () => {
    const s = { x: 0.2, y: 0.2, w: 0.4, h: 0.4 };
    expect(dragCrop(s, "move", 0.9, -0.9)).toEqual({ x: 0.6, y: 0, w: 0.4, h: 0.4 });
    const se = dragCrop(s, "se", 0.1, 0.1);
    expect(se.x).toBeCloseTo(0.2); expect(se.w).toBeCloseTo(0.5); expect(se.h).toBeCloseTo(0.5);
    const nw = dragCrop(s, "nw", -0.1, -0.1);
    expect(nw.x).toBeCloseTo(0.1); expect(nw.y).toBeCloseTo(0.1); expect(nw.w).toBeCloseTo(0.5);
    const big = dragCrop(s, "se", 5, 5);
    expect(big.x + big.w).toBeLessThanOrEqual(1.0000001);
    expect(big.y + big.h).toBeLessThanOrEqual(1.0000001);
    const small = dragCrop(s, "se", -5, -5);
    expect(small.w).toBeCloseTo(0.08);
  });
  it("keeps the shape while resizing with a fixed ratio", () => {
    const va = 16 / 9;
    const start = ratioCrop(1, va);
    const r = dragCrop(start, "se", 0.05, 0.3, 1, va);
    expect((r.w * va) / r.h).toBeCloseTo(1, 5);
    const near = dragCrop({ x: 0.5, y: 0.5, w: 0.3, h: 0.5 * 0.3 * va }, "se", 0.5, 0, 1, va);
    expect(near.y + near.h).toBeLessThanOrEqual(1.0000001);
    expect((near.w * va) / near.h).toBeCloseTo(1, 5);
  });
  it("fits a crop into a frame", () => {
    expect(fitRect(0, 0, 1920, 1080, 1080, 1080, "contain")).toMatchObject({ dx: 0, dw: 1080, dh: 607.5, dy: 236.25 });
    const c = fitRect(0, 0, 1920, 1080, 1080, 1080, "cover");
    expect(c).toMatchObject({ dx: 0, dy: 0, dw: 1080, dh: 1080, sh: 1080 });
    expect(c.sx).toBeCloseTo(420);
    expect(fitRect(10, 20, 100, 50, 300, 300, "stretch")).toEqual({ sx: 10, sy: 20, sw: 100, sh: 50, dx: 0, dy: 0, dw: 300, dh: 300 });
    expect(evenSize(101)).toBe(102);
    expect(evenSize(3)).toBe(16);
  });
});

describe("collage", () => {
  it("has layouts for 1 to 9 tiles, each with that many tiles on the grid", () => {
    for (let n = 1; n <= 9; n++) expect(layoutsFor(n).length, `n=${n}`).toBeGreaterThan(0);
    for (const [name, rects] of Object.entries(COLLAGE_LAYOUTS)) {
      const area = rects.reduce((a, [, , w, h]) => a + w * h, 0);
      expect(area, name).toBeCloseTo(144, 5);
      for (const [x, y, w, h] of rects) expect(x + w <= 12.0001 && y + h <= 12.0001 && x >= 0 && y >= 0, name).toBe(true);
    }
    expect(new Set(Object.keys(COLLAGE_LAYOUTS)).size).toBe(Object.keys(COLLAGE_LAYOUTS).length);
    expect(defaultLayout(20)).toBe("Bento");
  });
  it("lays tiles inside the canvas with the margin and gap", () => {
    const cells = collageCells("2 rows 2", 1000, 1000, { pad: 20, gap: 10 });
    expect(cells).toHaveLength(2);
    expect(cells[0]).toMatchObject({ x: 25, y: 25 });
    expect(cells[0].w).toBeCloseTo(960 - 10);
    const bento = collageCells("Bento", 1000, 1250, { count: 7, seed: 5 });
    expect(bento).toHaveLength(7);
    for (const c of bento) { expect(c.x).toBeGreaterThanOrEqual(0); expect(c.x + c.w).toBeLessThanOrEqual(1000.0001); expect(c.y + c.h).toBeLessThanOrEqual(1250.0001); }
    expect(collageCells("Bento", 1000, 1000, { count: 1 })).toHaveLength(1);
    expect(collageCells("Masonry", 1000, 1000, { count: 8 })).toHaveLength(8);
    expect(collageCells("Masonry", 1000, 1000, { count: 2 })).toHaveLength(2);
    const pol = collageCells("Polaroid", 1000, 1000, { count: 5 });
    expect(pol).toHaveLength(5);
    expect(pol.every((c) => c.polaroid)).toBe(true);
  });
  it("gives the same tiles for the same seed, and different ones for another", () => {
    const a = collageCells("Bento", 1000, 1000, { count: 6, seed: 3 });
    expect(collageCells("Bento", 1000, 1000, { count: 6, seed: 3 })).toEqual(a);
    expect(collageCells("Bento", 1000, 1000, { count: 6, seed: 4 })).not.toEqual(a);
    expect(rng(1)()).toBe(rng(1)());
  });
  it("fills the screen with an endless wall that moves with the camera", () => {
    const w0 = collageCells(WALL, 1000, 1000, { count: 10, cam: { x: 0, y: 0 } });
    expect(w0.length).toBeGreaterThan(4);
    expect(w0.every((c) => Number.isInteger(c.wall))).toBe(true);
    const w1 = collageCells(WALL, 1000, 1000, { count: 10, cam: { x: -500, y: -300 } });
    expect(w1[0].x).not.toBe(w0[0].x);
    const covered = (cells) => cells.some((c) => c.x <= 1 && c.y <= 1 && c.x + c.w >= 0);
    expect(covered(w1)).toBe(true);
  });
  it("covers a tile, with zoom and a nudge", () => {
    const t = coverTransform(600, 300, 100, 100);
    expect(t.dh).toBe(100);
    expect(t.dw).toBe(200);
    expect(coverTransform(600, 300, 100, 100, { x: 1 }).shiftX).toBe(50);
    expect(coverTransform(600, 300, 100, 100, { turned: true }).dw).toBe(100);
    expect(coverTransform(600, 300, 100, 100, { z: 2 }).dh).toBe(200);
  });
});
