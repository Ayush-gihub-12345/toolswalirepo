import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { STATIONS } from "@/lib/qubit-radio-stations.js";
import { STREAMS } from "@/lib/qubit/radio-streams.js";
import { RADIO_TOOLS, stationsFor } from "@/lib/qubit-tools-radio.js";
import { FORMATS, SIZED } from "@/lib/qubit-tools-samples.js";
import { MADE } from "@/lib/qubit/samples-made.js";
import { BASES, samplesOf } from "@/lib/qubit/samples.js";
import { isTextKind, sizedFile } from "@/lib/qubit/sample-size.js";
import { ALIASES } from "@/lib/qubit-tools-names.js";
import { ALL_TOOLS } from "@/lib/qubit-tools-all.js";
import { TOOL_CATEGORIES } from "@/lib/qubit-tools.js";

const KINDS = ["air", "vbs", "rainbow", "gold", "fm", "devotional", "community", "news", "classical", "world"];
describe("online radio", () => {
  it("reads every station whole", () => {
    expect(new Set(STATIONS.map((s) => s.id)).size).toBe(STATIONS.length);
    for (const s of STATIONS) {
      expect(s.id).toMatch(/^[a-z0-9-]+$/);
      expect(s.name, s.id).toBeTruthy();
      expect(KINDS, s.id).toContain(s.kind);
      expect(`${s.lang}${s.state}${s.place}${s.about}`, s.id).not.toMatch(/\||undefined/);
      for (const l of s.lang) expect(l, s.id).toMatch(/^[A-Z][a-z]+$/);
    }
  });
  it("has a secure stream for every station and no spare ones", () => {
    for (const s of STATIONS) expect(STREAMS[s.id]?.url, s.id).toMatch(/^https:\/\//);
    expect(Object.keys(STREAMS).length).toBe(STATIONS.length);
  });
  it("gives every radio page something to play, its own station first", () => {
    for (const t of RADIO_TOOLS) {
      const list = stationsFor(t.id);
      expect(list.length, t.id).toBeGreaterThan(1);
      if (!t.stations) expect(list[0].id).toBe(t.id);
    }
  });
});

describe("sample files", () => {
  it("lists exactly the files that are there, with their real sizes", () => {
    expect(readdirSync("public/samples").sort()).toEqual(MADE.map((m) => m[0]).sort());
    for (const [n, size] of MADE) expect(statSync(`public/samples/${n}`).size, n).toBe(size);
  });
  it("puts every file on a page and a file on every page", () => {
    const shown = FORMATS.flatMap((f) => { const l = samplesOf(f.ext); expect(l.length, f.id).toBeGreaterThan(0); return l.map((x) => x.name); });
    expect(MADE.map((m) => m[0]).filter((n) => !shown.includes(n))).toEqual([]);
  });
  it("makes files of the exact size that still hold what they should", () => {
    for (const ext of SIZED) {
      if (!isTextKind(ext) && ext !== "zip") expect(existsSync(`public/samples/${BASES[ext]}`), ext).toBe(true);
      const base = BASES[ext] && new Uint8Array(readFileSync(`public/samples/${BASES[ext]}`));
      for (const size of [1048576, 1500001]) expect(sizedFile(ext, size, base).length, ext).toBe(size);
    }
    const text = (e, n) => new TextDecoder().decode(sizedFile(e, n));
    expect(JSON.parse(text("json", 100000)).length).toBeGreaterThan(900);
    for (const l of text("ndjson", 50000).trim().split("\n")) JSON.parse(l);
    expect(text("xml", 5000).trimEnd().endsWith("</orders>")).toBe(true);
    expect(() => sizedFile("csv", 0)).toThrow();
    expect(() => sizedFile("csv", 300 * 1048576)).toThrow();
    expect(() => sizedFile("pdf", 10, new Uint8Array(500))).toThrow(/smallest/);
  });
});

describe("other names", () => {
  it("lead to a page and never hide one", () => {
    const ids = new Set([...ALL_TOOLS.map((t) => t.id), ...TOOL_CATEGORIES.map((c) => c.id)]);
    for (const [a, b] of Object.entries(ALIASES)) { expect(ids.has(b), `${a} -> ${b}`).toBe(true); expect(ids.has(a), a).toBe(false); }
  });
});
