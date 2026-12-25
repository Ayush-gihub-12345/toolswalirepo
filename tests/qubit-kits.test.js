import { describe, expect, it } from "vitest";
import { kitSubs, kitTools } from "@/lib/qubit-tools-kits.js";
import { KIT_COUNTS, KIT_TOTAL } from "@/lib/qubit-tools-kits-count.js";
import { allTools } from "@/lib/qubit-tools-all";

const ALL_TOOLS_ = allTools();
import { ALIASES } from "@/lib/qubit-tools-alias";
import { TOOL_CATEGORIES } from "@/lib/qubit-tools";
import { toolSeo } from "@/lib/qubit-seo";
import { pageRoute } from "@/lib/routing.js";
import { drawPart, sectionSums, toDxf, toSvg, SECTIONS } from "@/lib/qubit-kits/mech.js";
import { HOLES, SHAFTS, fit, limits } from "@/lib/qubit-kits/fits.js";
import { bands, capCode, smdCode } from "@/lib/qubit-kits/parts.js";
import { digest, orfs, proteinMass, revComp, translate, ENZYMES } from "@/lib/qubit-kits/bio.js";
import { cidr } from "@/lib/qubit-kits/cyber.js";
import { mandala } from "@/lib/qubit-kits/art.js";
import { PAPERS, SIZES, paperSvg, sheetOf, weeks } from "@/lib/qubit-kits/paper.js";
import { fieldsOf, fill, TEMPLATES } from "@/lib/qubit-kits/templates.js";
import { barcode, checkDigit, fake, tile, FIELDS, PATTERNS } from "@/lib/qubit-kits/gen.js";
import { random } from "@/lib/qubit-kits/paper.js";
import { batches, cleanPath, numbered } from "@/lib/qubit/folder-share.js";
import { KIT_CATEGORIES } from "@/lib/qubit-tools-kit-cats.js";

const KIT_TOOLS_ = kitTools();
const KIT_SUBS_ = kitSubs();

const of = (kit) => KIT_TOOLS_.filter((t) => t.kit === kit);
const sound = (text) => expect(text).not.toMatch(/NaN|undefined|Infinity/);

describe("kit registry", () => {
  it("adds 9600 tools with their own addresses and names", () => {
    expect(KIT_TOOLS_).toHaveLength(9600);
    expect(new Set(ALL_TOOLS_.map((t) => t.id)).size).toBe(ALL_TOOLS_.length);
    const others = new Set(ALL_TOOLS_.filter((t) => !t.kit).map((t) => t.name.toLowerCase()));
    const names = KIT_TOOLS_.map((t) => t.name.toLowerCase());
    expect(new Set(names).size).toBe(names.length);
    expect(names.filter((n) => others.has(n))).toEqual([]);
    expect(KIT_TOOLS_.filter((t) => Object.hasOwn(ALIASES, t.id)).map((t) => t.id)).toEqual([]);
  });
  it("puts them in known kinds, with counts that are up to date", () => {
    const cats = new Set(TOOL_CATEGORIES.map((c) => c.id));
    expect(cats.size).toBe(TOOL_CATEGORIES.length);
    for (const t of KIT_TOOLS_) expect(cats.has(t.cat), t.id).toBe(true);
    expect(KIT_TOTAL).toBe(KIT_TOOLS_.length); // run node scripts/build-kits.mjs
    for (const c of Object.keys(KIT_COUNTS)) expect(KIT_COUNTS[c], c).toBe(KIT_TOOLS_.filter((t) => t.cat === c).length);
    for (const c of KIT_CATEGORIES) expect(KIT_COUNTS[c.id], c.id).toBeGreaterThan(0);
    expect(new Set(KIT_SUBS_.map((s) => s.id)).size).toBe(KIT_SUBS_.length);
  });
  it("gives every tool a page, steps and questions", () => {
    for (const t of KIT_TOOLS_) {
      const s = toolSeo(t);
      expect(s.steps, t.id).toHaveLength(3);
      expect(s.faq.length, t.id).toBeGreaterThanOrEqual(2);
    }
    for (const id of ["folder-share", "gear-drawings", "spur-gear-module-2-24-teeth", "25-h7-hole-tolerance", "port-22"]) expect(pageRoute(`/${id}`).rewrite, id).toBe(`/en/qubittools/${id}`);
  });
});

describe("drawings", () => {
  it("draws every part with real numbers", () => {
    for (const t of of("drawing")) {
      const d = drawPart(t.p);
      expect(d.lines.length + d.circles.length, t.id).toBeGreaterThan(0);
      sound(JSON.stringify([d.lines, d.circles, d.dims, d.table]));
      expect([...d.lines.flatMap((l) => [...l[0], ...l[1]]), ...d.circles.flatMap((c) => [...c[0], c[1]])].every(Number.isFinite), t.id).toBe(true);
    }
  }, 120000);
  it("saves SVG and DXF", () => {
    const d = drawPart({ shape: "gear", m: 2, z: 24 });
    expect(d.table).toContainEqual(["Pitch diameter", "48 mm"]);
    expect(d.table).toContainEqual(["Tip diameter", "52 mm"]);
    sound(toSvg(d));
    expect(toDxf(d)).toMatch(/^0\nSECTION\n2\nENTITIES\n[\s\S]*0\nLINE[\s\S]*0\nEOF\n$/);
  });
  it("works out beam areas close to the published tables", () => {
    expect(sectionSums(SECTIONS["IPE 200"]).area).toBeCloseTo(28.48, 1);
    expect(sectionSums(SECTIONS["HEA 200"]).area).toBeCloseTo(53.83, 1);
    expect(sectionSums(SECTIONS["HEB 300"]).area).toBeCloseTo(149.1, 0);
  });
});

describe("limits and fits", () => {
  const is = (size, zone, upper, lower) => expect(limits(size, zone), `${size} ${zone}`).toMatchObject({ upper, lower });
  it("matches ISO 286 values", () => {
    is(25, "H7", 21, 0); is(25, "g6", -7, -20); is(25, "h6", 0, -13); is(50, "k6", 18, 2); is(25, "p6", 35, 22); is(100, "f7", -36, -71);
    is(25, "K7", 6, -15); is(25, "M7", 0, -21); is(25, "N7", -7, -28); is(25, "P7", -14, -35); is(25, "K6", 2, -11); is(2, "K7", 0, -10); is(10, "JS7", 7.5, -7.5);
    expect(fit(25, "H7", "g6")).toMatchObject({ max: 41, min: 7, kind: "Clearance fit" });
    expect(fit(25, "H7", "p6").kind).toBe("Interference fit");
    expect(limits(600, "H7")).toBeNull();
  });
  it("has limits for every class at every size offered", () => {
    for (const t of of("fit")) expect(limits(t.p.size, t.p.zone).upper, t.id).toBeGreaterThan(limits(t.p.size, t.p.zone).lower);
    for (const z of [...HOLES, ...SHAFTS]) expect(limits(500, z), z).not.toBeNull();
  });
});

describe("parts, biology and networks", () => {
  it("codes resistors and capacitors", () => {
    expect(bands(4700, 2).map((c) => c[0])).toEqual(["Yellow", "Violet", "Red"]);
    expect(bands(1, 2).map((c) => c[0])).toEqual(["Brown", "Black", "Gold"]);
    expect([smdCode(4700, 2), smdCode(4.7, 2), smdCode(4750, 3)]).toEqual(["472", "4R7", "4751"]);
    expect(capCode(100000)).toBe("104");
  });
  it("reads DNA", () => {
    expect(revComp("ATGC")).toBe("GCAT");
    expect(translate("ATGGCCTAA")).toBe("MA*");
    expect(digest("AAAGAATTCAAA", "G^AATTC")).toEqual({ cuts: [4], pieces: [8, 4] });
    expect(digest("TTTTCCCGGGTTTT", "CCC^GGG").cuts).toEqual([7]);
    expect(orfs(`ATG${"GCT".repeat(40)}TAA`)[0].protein).toHaveLength(41);
    expect(proteinMass("G")).toBeCloseTo(75.07, 1);
    for (const e of ENZYMES) expect(e.site, e.name).toMatch(/^[ACGTN]*\^[ACGTN]*$/);
  });
  it("works out subnets", () => {
    expect(cidr(24)).toMatchObject({ mask: "255.255.255.0", hosts: 254 });
    expect(cidr(0)).toMatchObject({ mask: "0.0.0.0", total: 4294967296 });
    expect(cidr(32)).toMatchObject({ mask: "255.255.255.255", hosts: 1 });
  });
});

describe("pages and generators", () => {
  it("draws every paper on every size", () => {
    for (const k of PAPERS) for (const gap of k.gaps) for (const size of Object.keys(SIZES)) { const svg = paperSvg(k.id, gap, size); sound(svg); expect(svg.length, `${k.id} ${gap} ${size}`).toBeGreaterThan(300); }
  }, 120000);
  it("makes a full sheet of questions for every worksheet", () => {
    for (const t of of("worksheet")) for (const [q, a] of sheetOf(t.p, 7)) { expect(q, t.id).toBeTruthy(); expect(`${a}`, t.id).not.toBe(""); sound(`${q} ${a}`); }
    for (const [q] of sheetOf({ kind: "add", digits: 2, other: "without" }, 3)) { const [a, b] = q.match(/\d+/g).map(Number); expect((a % 10) + (b % 10)).toBeLessThan(10); }
  }, 120000);
  it("lays out months", () => {
    const feb = weeks(2028, 2);
    expect(feb.flat().filter(Boolean)).toHaveLength(29);
    expect(weeks(2026, 3)[0]).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });
  it("draws mandalas and patterns", () => {
    for (const t of of("mandala")) sound(mandala(t.p.n, t.p.style).join(""));
    for (const kind of PATTERNS) sound(tile(kind, 40, "#000"));
  });
  it("fills templates", () => {
    for (const t of TEMPLATES) expect(fieldsOf(t.body).length, t.name).toBeGreaterThan(1);
    expect(fill("Dear [Name], [Other]", { Name: "Asha" })).toBe("Dear Asha, [Other]");
  });
  it("makes test data and barcodes", () => {
    const r = random(5);
    for (const f of FIELDS) { const v = fake(f.id, r); expect(v, f.id).toBeTruthy(); sound(v); }
    expect(checkDigit("590123412345")).toBe(7);
    expect(checkDigit("03600029145")).toBe(2);
    expect(barcode("EAN-13", "590123412345").bars).toHaveLength(95);
    expect(barcode("UPC-A", "036000291452").text).toBe("036000291452");
    expect(barcode("EAN-8", "9638507").bars).toHaveLength(67);
    expect(barcode("EAN-13", "5901234123450")).toBeNull();
    expect(barcode("ITF-14", "0001234560001").text).toHaveLength(14);
  });
});

describe("folder share", () => {
  it("never lets a path leave the chosen folder", () => {
    expect(cleanPath("../../etc/passwd")).toEqual(["etc", "passwd"]);
    expect(cleanPath("C:\\Windows\\..\\a.txt")).toEqual(["C_", "Windows", "a.txt"]);
    expect(cleanPath("photos/con.txt")).toEqual(["photos", "_con.txt"]);
  });
  it("renames rather than overwrites, and keeps messages small", () => {
    expect([numbered("a.txt", 1), numbered("a.txt", 2), numbered("notes", 3)]).toEqual(["a.txt", "a (2).txt", "notes (3)"]);
    const parts = batches(Array.from({ length: 3000 }, (_, i) => [`folder/file-${i}.jpg`, i]));
    expect(parts.flat()).toHaveLength(3000);
    for (const p of parts) expect(JSON.stringify(p).length).toBeLessThan(10000);
  });
});
