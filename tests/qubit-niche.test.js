import { describe, expect, it, vi } from "vitest";
import React from "react";
import { renderToString } from "react-dom/server";
import * as N from "@/lib/qubit/niche.js";
import { NICHE_TOOLS } from "@/lib/qubit-tools-niche.js";
import { NICHE_SEO } from "@/lib/qubit-seo/tools-niche.js";
import { isCalculator } from "@/lib/qubit/loader-scene.js";
import { skipTool } from "@/lib/history/rules.js";
import * as S from "@/components_qubittools/tools/niche_tools/niche-tools.jsx";

vi.mock("@/components_qubittools/utils.js", () => ({ copyText: async () => {}, saveBlob: () => {}, drawQr: async () => true }));
vi.stubGlobal("React", React);

describe("planners and printables", () => {
  it("each have a screen that opens, and page text", () => {
    expect(NICHE_TOOLS).toHaveLength(20);
    expect(Object.keys(S.SCREENS).sort()).toEqual(NICHE_TOOLS.map((t) => t.id).sort());
    for (const t of NICHE_TOOLS) {
      expect(renderToString(React.createElement(S.default, { id: t.id })), t.id).not.toMatch(/undefined|NaN|\[object|Invalid/);
      expect(NICHE_SEO[t.id].steps, t.id).toHaveLength(3); expect(NICHE_SEO[t.id].faq[1][1].length, t.id).toBeGreaterThan(20); expect(isCalculator(t), t.id).toBe(false);
    }
  });
  it("keep names and passwords out of the saved history", () => { for (const id of ["wifi-card-maker", "secret-santa-generator", "rent-receipt-generator", "teleprompter", "name-badge-maker", "staff-rota-maker"]) expect(skipTool(id), id).toBe(true); expect(skipTool("graph-paper-maker")).toBe(false); });
  it("follow the 90/180 rule", () => {
    const full = [{ from: "2026-01-01", to: "2026-03-31" }]; // exactly 90 days
    expect(N.schengen(full, "2026-03-31")).toMatchObject({ used: 90, left: 0, over: null });
    // The first of those days drops out of the window on 30 June, which is day 181.
    const later = N.schengen(full, "2026-04-01"); expect(later.longest).toBe(0); expect(N.isoOf(later.back)).toBe("2026-06-30");
    expect(N.schengen(full, "2026-06-30").longest).toBe(90);
    expect(N.isoOf(N.schengen([{ from: "2026-01-01", to: "2026-04-05" }], "2026-04-05").over)).toBe("2026-04-01");
    expect(N.schengen([], "2026-01-01")).toMatchObject({ used: 0, left: 90, longest: 90 });
    expect(() => N.schengen([{ from: "2026-02-01", to: "2026-01-01" }], "2026-04-01")).toThrow(/before/);
  });
  it("let every team meet once and play once a round", () => {
    for (const n of [2, 3, 5, 8, 11]) {
      const t = Array.from({ length: n }, (_, i) => `T${i}`), rounds = N.roundRobin(t), pairs = rounds.flatMap((r) => r.games.map((g) => [...g].sort().join("-")));
      expect(new Set(pairs).size).toBe((n * (n - 1)) / 2); expect(pairs).toHaveLength((n * (n - 1)) / 2);
      for (const r of rounds) { const all = [...r.games.flat(), r.rest].filter(Boolean); expect(new Set(all).size).toBe(n); }
      const home = t.map((x) => rounds.flatMap((r) => r.games).filter((g) => g[0] === x).length); expect(Math.max(...home) - Math.min(...home), `${n} ${home}`).toBeLessThanOrEqual(2);
    }
  });
  it("draw names fairly", () => {
    const names = ["A", "B", "C", "D"], apart = [["A", "B"], ["C", "D"]];
    for (let s = 0; s < 60; s++) { const d = N.secretSanta(names, apart, s); expect(new Set(d.map((x) => x[1])).size).toBe(4); for (const [g, r] of d) { expect(g).not.toBe(r); expect(["AB", "BA", "CD", "DC"]).not.toContain(g + r); } }
    expect(N.secretSanta(["A", "B"], [["A", "B"]], 1)).toBeNull();
  });
  it("fill a rota whenever it can be filled", () => {
    const staff = [{ name: "A", off: [1, 2] }, { name: "B", off: [0] }, { name: "C", off: [] }], r = N.staffRota(staff, [1, 2, 2, 2, 2, 2, 2], 5);
    expect(r.short.reduce((a, b) => a + b)).toBe(0);
    r.days.forEach((d, i) => { expect(d.filter(Boolean).length).toBeLessThanOrEqual(5); staff[i].off.forEach((o) => expect(d[o]).toBe(false)); });
    expect(N.staffRota([{ name: "A", off: [0] }], [1, 1, 0, 0, 0, 0, 0], 5).short[0]).toBe(1);
  });
  it("hide every word where it says", () => {
    const w = N.wordSearch(["planet", "comet", "star", "ice cream"], 10, "hard", 3);
    expect(w.left).toEqual([]); for (const p of w.placed) expect(p.cells.map(([x, y]) => w.grid[y][x]).join("")).toBe(N.plainWord(p.word).join(""));
    expect(N.wordSearch(["extraordinary"], 8, "easy", 1).left).toEqual(["extraordinary"]);
  });
  it("make bingo cards that differ, with numbers in their columns", () => {
    const c = N.bingoCards({ count: 30, seed: 2 }); expect(new Set(c.map(String)).size).toBe(30);
    c[0].forEach((x, i) => { if (i === 12) expect(x).toBeNull(); else expect(Math.ceil(x / 15) - 1).toBe(i % 5); });
  });
  it("settle a group to the cent", () => {
    const r = N.settleUp(["A", "B", "C"], [{ by: "A", amount: 100, among: ["A", "B", "C"] }, { by: "B", amount: 10, among: ["B", "C"] }]);
    expect(r.total).toBe(110); expect(r.balance.reduce((s, x) => s + Math.round(x.amount * 100), 0)).toBe(0);
    const net = new Map(r.balance.map((b) => [b.name, Math.round(b.amount * 100)])); for (const p of r.pays) { net.set(p.from, net.get(p.from) + Math.round(p.amount * 100)); net.set(p.to, net.get(p.to) - Math.round(p.amount * 100)); } expect([...net.values()]).toEqual([0, 0, 0]);
  });
  it("find long breaks", () => {
    // Thursday 1 January 2026: Friday off makes four days.
    const r = N.longBreaks({ from: "2025-12-29", to: "2026-01-11", holidays: [N.dayNo("2026-01-01")], weekend: [0, 6], leave: 1 });
    expect(r.best).toHaveLength(1); expect(r.best[0].days).toBe(4); expect(r.best[0].leave.map(N.isoOf)).toEqual(["2026-01-02"]);
  });
  it("set sums with whole answers", () => {
    for (const max of [10, 20, 100, 1000]) { const q = N.mathsSheet({ ops: ["+", "−", "×", "÷"], max, count: 40, seed: 5 }); expect(q).toHaveLength(40); for (const x of q) { const r = { "+": x.a + x.b, "−": x.a - x.b, "×": x.a * x.b, "÷": x.a / x.b }[x.op]; expect(r).toBe(x.answer); expect(Number.isInteger(r) && r > 0 && Math.max(x.a, r) <= max, JSON.stringify(x)).toBe(true); } }
  });
  it("name relatives", () => {
    const name = (a, b, h) => N.kinship(a, b, h).name;
    expect(name(1, 1)).toBe("brother or sister"); expect(name(1, 1, true)).toBe("half-brother or sister"); expect(name(2, 1)).toBe("aunt or uncle"); expect(name(3, 1)).toBe("great-aunt or uncle"); expect(name(2, 2)).toBe("first cousin"); expect(name(3, 2)).toBe("first cousin once removed"); expect(name(3, 3)).toBe("second cousin"); expect(name(3, 0)).toBe("great-grandparent");
    expect(N.kinship(2, 2).share).toBe(0.125); expect(N.kinship(1, 0).share).toBe(0.5); expect(N.kinship(1, 1).share).toBe(0.5);
  });
  it("write a Wi-Fi code phones can read", () => { expect(N.wifiText({ name: "Cafe;1", password: 'a:b\\c"', type: "WPA" })).toBe('WIFI:T:WPA;S:Cafe\\;1;P:a\\:b\\\\c\\";;'); expect(N.wifiText({ name: "x", password: "y", type: "nopass", hidden: true })).toBe("WIFI:T:nopass;S:x;H:true;;"); });
  it("keep paper inside its margins", () => { for (const k of ["square", "dots", "isometric", "lined", "music"]) { const p = N.paper(k, 210, 297, 5); expect(p.L.length + p.dots.length, k).toBeGreaterThan(20); for (const [x1, y1, x2, y2] of p.L) for (const [x, y] of [[x1, y1], [x2, y2]]) expect(x >= 9.9 && x <= 200.1 && y >= 9.9 && y <= 287.1, `${k} ${x},${y}`).toBe(true); } });
  it("pack for the trip", () => { const l = JSON.stringify(N.packingList({ days: 10, weather: "cold", kind: ["work"], laundry: true })); expect(l).toContain("Tops × 6"); expect(l).toContain("Warm jacket"); expect(l).not.toMatch(/Swimwear|Nappies|Plug/); });
  it("date rent receipts to whole months", () => { const m = N.rentMonths("2026-11", 4); expect(m.map((x) => x.name)).toEqual(["November 2026", "December 2026", "January 2027", "February 2027"]); expect(N.isoOf(m[3].to)).toBe("2027-02-28"); });
});
