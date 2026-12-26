import { describe, expect, it } from "vitest";
import { GUIDE_IDS, guideOf, monthly } from "@/lib/qubit-seo/guides.js";
import { TABLES } from "@/lib/qubit-seo/tables/index.js";
import { ALL_TOOLS } from "@/lib/qubit-tools-all.js";
import { FILES } from "@/components_qubittools/calc/files.js";

const BAD = /\bNaN\b|Infinity|\b[Ff]ree\b|uploaded|sent anywhere/;
describe("guides", () => {
  it("belong to real tools, are whole and have even tables", () => {
    const ids = new Set(ALL_TOOLS.map((t) => t.id));
    for (const id of GUIDE_IDS) {
      const g = guideOf(id);
      expect(ids.has(id), id).toBe(true);
      expect(g.answer.length, id).toBeGreaterThan(60);
      expect(g.parts.length, id).toBeGreaterThan(1);
      expect(JSON.stringify(g), id).not.toMatch(BAD);
      for (const p of g.parts) { expect(p.body.length, `${id} ${p.title}`).toBeGreaterThan(0); for (const b of p.body) if (b.rows) for (const r of b.rows) expect(r.length, `${id} ${p.title} ${r[0]}`).toBe(b.rows[0].length); }
    }
  });
  it("state the right sums", () => {
    expect(monthly(100000, 6.5, 360)).toBeCloseTo(632.07, 2);
    expect(monthly(10000, 10, 60)).toBeCloseTo(212.47, 2);
    expect(monthly(1200, 0, 12)).toBe(100);
  });
});
describe("results tables", () => {
  it("cover most calculators, in even rows without gaps", async () => {
    let n = 0;
    const bad = [];
    for (const [file, load] of Object.entries(TABLES)) {
      const defs = (await FILES[file]()).default;
      for (const [id, [input, outs, rows]] of Object.entries((await load()).default)) {
        n++;
        if (!defs[id] || !input[0] || rows.length < 5 || !rows.every((r) => r.length === outs.length + 1 && r.every((c) => /\S/.test(c) && !/NaN|∞/.test(c)))) bad.push(id);
      }
    }
    expect(bad).toEqual([]);
    expect(n).toBeGreaterThan(6000);
  }, 30000);
  it("give the known answers and stay away from doses", async () => {
    const all = Object.assign({}, ...(await Promise.all(Object.values(TABLES).map(async (l) => (await l()).default))));
    const at = (id, x) => all[id][2].find((r) => r[0] === x)[1];
    expect(at("cm-to-in-converter", "10")).toBe("3.937");
    expect(at("kg-to-lbs-converter", "70")).toBe("154.324");
    expect(Object.keys(all).filter((id) => /dose|dosage|infusion|insulin/.test(id))).toEqual([]);
  }, 30000);
});
