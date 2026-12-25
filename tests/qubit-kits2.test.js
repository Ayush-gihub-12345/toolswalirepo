import { describe, expect, it } from "vitest";
import { kitSubs2, kitTools2, skipped } from "@/lib/qubit-tools-kits2.js";
import { KIT2_KINDS, KIT_COUNTS2, KIT_TOTAL2 } from "@/lib/qubit-tools-kits-count.js";
import { allTools } from "@/lib/qubit-tools-all";

const ALL_TOOLS_ = allTools();
import { ALIASES } from "@/lib/qubit-tools-alias";
import { TOOL_CATEGORIES } from "@/lib/qubit-tools";
import { toolSeo } from "@/lib/qubit-seo";
import { pageRoute } from "@/lib/routing.js";
import { FORMULAS, GUIDES } from "@/lib/qubit-kits/formulas.js";
import { KARATS, RING_LIST, WEIGHTS, chainWeight, hallmark, plating, ringSizes, usToMm, mmToUs, ukSize } from "@/lib/qubit-kits/jewel.js";
import { GEMS, SHAPES, caratToRatti, diamondMm, gemWeight, mmToCarat, rattiFor } from "@/lib/qubit-kits/gems.js";
import { bbox, bearing, destination, fromGeohash, fromMgrs, fromUtm, haversine, readGeo, resolution, ringArea, toDms, toGeohash, toMgrs, toUtm, utmZone, vincenty, writeGeo } from "@/lib/qubit-kits/gis.js";
import { dxfToSvg, extent, fileVersion, flatten, measure, readDxf, toGcode, writeDxf } from "@/lib/qubit-kits/dxf.js";
import { mp3Size, resample, toMono, toPcm16, toWav, peak, gainTo } from "@/lib/qubit-kits/media.js";
import { OCR_LANGS } from "@/lib/qubit-kits/ocr.js";
import { FORM_SPECS, kbRange, sizeOf } from "@/lib/qubit-kits/sign.js";
import { braSize, footLength, shoeSize, sisterSizes } from "@/lib/qubit-kits/sizes.js";

const KIT_TOOLS2_ = kitTools2();
const KIT_SUBS2_ = kitSubs2();

const of = (kit) => KIT_TOOLS2_.filter((t) => t.kit === kit);
const sane = (v) => expect(String(v)).not.toMatch(/NaN|undefined|Infinity/);
const near = (a, b, tol) => expect(Math.abs(a - b)).toBeLessThanOrEqual(tol);

describe("second kit registry", () => {
  it("adds 10,100 tools with their own addresses and names", () => {
    expect(KIT_TOOLS2_).toHaveLength(10100);
    expect(KIT_TOTAL2).toBe(KIT_TOOLS2_.length); // run node scripts/build-kits.mjs
    expect(new Set(ALL_TOOLS_.map((t) => t.id)).size).toBe(ALL_TOOLS_.length);
    // No kit tool may take a name another tool already uses. (A handful of older calculators share a name with each
    // other; that is left as it is, because their addresses and search titles still differ.)
    const others = new Set(ALL_TOOLS_.filter((t) => !t.kit).map((t) => t.name.toLowerCase()));
    const mine = KIT_TOOLS2_.map((t) => t.name.toLowerCase());
    expect(new Set(mine).size).toBe(mine.length);
    expect(mine.filter((n) => others.has(n))).toEqual([]);
    for (const t of KIT_TOOLS2_) expect(Object.hasOwn(ALIASES, t.id), t.id).toBe(false);
  });
  it("never takes an address the calculators already answer", () => {
    expect(skipped.length).toBeGreaterThan(0);
    for (const id of skipped) expect(KIT_TOOLS2_.some((t) => t.id === id), id).toBe(false);
  });
  it("fits the space a search result gives", () => {
    for (const t of KIT_TOOLS2_) {
      expect(t.name.length, t.id).toBeLessThanOrEqual(62);
      expect(t.about.length, t.id).toBeGreaterThanOrEqual(45);
      expect(t.about.length, t.id).toBeLessThanOrEqual(150);
      expect(t.id, t.name).toMatch(/^[a-z0-9-]+$/);
    }
  });
  it("puts every tool in a known kind, with a screen and counts that match", () => {
    const cats = new Set(TOOL_CATEGORIES.map((c) => c.id));
    for (const t of KIT_TOOLS2_) { expect(cats.has(t.cat), t.id).toBe(true); expect(KIT2_KINDS.includes(t.kit), t.kit).toBe(true); }
    for (const [cat, n] of Object.entries(KIT_COUNTS2)) expect(n, cat).toBe(KIT_TOOLS2_.filter((t) => t.cat === cat).length);
    expect(new Set(KIT_SUBS2_.map((s) => s.id)).size).toBe(KIT_SUBS2_.length);
  });
  it("gives every tool a page with steps and questions", () => {
    for (const t of KIT_TOOLS2_) {
      const s = toolSeo(t);
      expect(s.steps, t.id).toHaveLength(3);
      expect(s.faq.length, t.id).toBeGreaterThanOrEqual(2);
    }
    for (const id of ["gram-to-tola-converter", "22k-gold-purity-and-hallmark", "us-ring-size-7-in-uk", "ruby-oval-carat-weight", "1-carat-round-diamond-size", "english-ocr", "wav-to-mp3", "dd-to-utm-converter", "utm-zone-43n", "epsg-4326", "hair-colour-7-1", "uk-shoe-size-8", "34c-bra-size", "ssc-photo-resize"]) {
      expect(KIT_TOOLS2_.some((t) => t.id === id), id).toBe(true);
      expect(pageRoute(`/${id}`).rewrite, id).toBe(`/en/qubittools/${id}`);
    }
  });
  it("runs every small calculator on its own starting values", () => {
    for (const [id, f] of Object.entries(FORMULAS)) {
      const values = Object.fromEntries(f.in.map((i) => [i.k, i.d]));
      const rows = f.out(values);
      expect(rows.length, id).toBeGreaterThan(0);
      for (const [label, value] of rows) { expect(label, id).toBeTruthy(); sane(value); }
    }
    for (const [id, g] of Object.entries(GUIDES)) { expect(g.rows.length, id).toBeGreaterThan(0); for (const [a, b] of g.rows) { expect(a, id).toBeTruthy(); expect(b, id).toBeTruthy(); } }
    // The kinds whose pages are driven by the formula table; the file-handling screens carry their own code.
    const driven = ["jewelCalc", "ringTool", "gemGuide", "hairTool", "skinTool", "beautyTool", "geoTool", "braTool"];
    const used = KIT_TOOLS2_.filter((t) => driven.includes(t.kit)).map((t) => t.p.tool);
    expect(used.length).toBeGreaterThan(100);
    for (const id of used) expect(FORMULAS[id] || GUIDES[id], id).toBeTruthy();
  });
});

describe("jewellery", () => {
  it("knows the weights jewellers use", () => {
    expect(WEIGHTS.find((w) => w.name === "tola").grams).toBeCloseTo(11.6638, 4);
    expect(WEIGHTS.find((w) => w.name === "troy ounce").grams).toBeCloseTo(31.1035, 4);
    expect(WEIGHTS.find((w) => w.name === "ratti").grams).toBeCloseTo(0.18125, 5);
    expect(WEIGHTS.find((w) => w.name === "carat").grams).toBe(0.2);
    // a tola of 22K gold holds this much pure gold
    near(11.6638 * (22 / 24), 10.692, 0.01);
  });
  it("turns karats into hallmarks", () => {
    expect(KARATS.map(hallmark)).toEqual([1000, 916, 875, 833, 750, 583, 416, 375]);
  });
  it("converts ring sizes both ways", () => {
    // Against the trade chart: US 7 is 54.4 mm round the inside, which is UK N and Japanese 13.
    near(usToMm(7), 54.4, 0.05);
    near(usToMm(3), 44.2, 0.05);
    near(usToMm(10), 62.1, 0.05);
    near(mmToUs(usToMm(9.5)), 9.5, 1e-9);
    expect(ringSizes(54.4)).toMatchObject({ us: "7", uk: "N", jp: "13" });
    expect(ringSizes(49.3)).toMatchObject({ us: "5", uk: "J" });
    expect(ukSize(54.4)).toBe("N");
    for (const r of RING_LIST) { const s = ringSizes(r.mm); for (const v of Object.values(s)) sane(v); }
  });
  it("weighs chains and plates metal", () => {
    expect(chainWeight(0.07, 2, 50, 10.36)).toBeCloseTo(7, 1);
    const r = plating({ area: 10, thickness: 1, density: 19.3, current: 0.5, grams: 196.97, valence: 1 });
    expect(r.minutes).toBeGreaterThan(0);
    expect(r.minutes).toBeLessThan(60);
    sane(r.mass);
  });
});

describe("gemstones", () => {
  it("estimates weight from measurements", () => {
    const ruby = GEMS.find((g) => g.name === "Ruby");
    const w = gemWeight({ length: 7, width: 5, depth: 3.5, factor: 0.002, sg: ruby.sg });
    expect(w.carats).toBeCloseTo(0.278, 2);
    expect(w.grams).toBeCloseTo(w.carats * 0.2, 6);
    expect(w.ratti).toBeCloseTo(w.carats / 0.90625, 4);
    for (const g of GEMS) for (const s of SHAPES) sane(gemWeight({ length: 8, width: 6, depth: 4, factor: s.factor, sg: g.sg }).carats);
  });
  it("sizes diamonds", () => {
    near(diamondMm(1), 6.5, 0.01);
    near(diamondMm(0.5), 5.16, 0.05);
    expect(mmToCarat(6.5)).toBeCloseTo(1, 6);
    expect(caratToRatti(1)).toBeCloseTo(1.1034, 3);
    expect(rattiFor(60)).toBeCloseTo(11.02, 1);
  });
});

describe("maps and coordinates", () => {
  // Checked against the published values for these places.
  it("converts to UTM and back", () => {
    // The Empire State Building is a published reference point: UTM 18T 585628 E, 4511322 N.
    const esb = toUtm(40.7484, -73.9857);
    expect(esb.zone).toBe(18);
    expect(esb.band).toBe("T");
    near(esb.easting, 585628, 2);
    near(esb.northing, 4511322, 2);
    const delhi = toUtm(28.6139, 77.209);
    expect(delhi.zone).toBe(43);
    expect(delhi.band).toBe("R");
    near(delhi.easting, 715980, 5);
    near(delhi.northing, 3167205, 5);
    // The round trip must come back to the same place, to well under a millimetre.
    for (const [lat, lon] of [[28.6139, 77.209], [40.7484, -73.9857], [-33.8688, 151.2093], [78.2, 15.6], [-54.8, -68.3]]) {
      const u = toUtm(lat, lon), back = fromUtm(u.zone, u.hemisphere, u.easting, u.northing);
      near(back.lat, lat, 1e-8);
      near(back.lon, lon, 1e-8);
    }
    const sydney = toUtm(-33.8688, 151.2093);
    expect(sydney.hemisphere).toBe("S");
    expect(sydney.northing).toBeGreaterThan(6000000);
    near(fromUtm(sydney.zone, "S", sydney.easting, sydney.northing).lat, -33.8688, 1e-6);
  });
  it("picks the right zone, including the exceptions", () => {
    expect(utmZone(77.209, 28.6139)).toBe(43);
    expect(utmZone(-0.1278, 51.5074)).toBe(30);
    expect(utmZone(5, 60)).toBe(32); // Norway
  });
  it("writes a grid reference and reads it back", () => {
    const mgrs = toMgrs(28.6139, 77.209);
    expect(mgrs).toMatch(/^43R[A-Z]{2}\d{10}$/);
    const back = fromMgrs(mgrs);
    near(back.lat, 28.6139, 0.001);
    near(back.lon, 77.209, 0.001);
    expect(fromMgrs("not a reference")).toBeNull();
  });
  it("writes a geohash and reads it back", () => {
    expect(toGeohash(57.64911, 10.40744, 11)).toBe("u4pruydqqvj");
    const back = fromGeohash("u4pruydqqvj");
    near(back.lat, 57.64911, 1e-4);
    near(back.lon, 10.40744, 1e-4);
    expect(fromGeohash("a!b")).toBeNull();
  });
  it("measures distance, bearing and area", () => {
    near(haversine(28.6139, 77.209, 19.076, 72.8777) / 1000, 1152, 12);
    const v = vincenty(28.6139, 77.209, 19.076, 72.8777);
    near(v.metres / 1000, 1154, 12);
    near(bearing(0, 0, 0, 10), 90, 0.001);
    const d = destination(0, 0, 111320, 90);
    near(d.lon, 1, 0.01);
    const square = [[0, 0], [0.01, 0], [0.01, 0.01], [0, 0.01]];
    near(ringArea(square) / 1e6, 1.232, 0.05);
  });
  it("writes the degrees out in full", () => {
    expect(toDms(28.6139, "lat").text).toMatch(/^28° 36' 50\.04" N$/);
    expect(toDms(-77.209, "lon").side).toBe("W");
  });
  it("knows what a zoom level covers", () => {
    near(resolution(0, 0), 156543.03, 0.1);
    near(resolution(19, 0), 0.2986, 0.001);
  });
  it("reads and writes every map format", () => {
    const geojson = JSON.stringify({ type: "FeatureCollection", features: [{ type: "Feature", properties: { name: "A" }, geometry: { type: "Point", coordinates: [77.209, 28.6139] } }, { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: [[0, 0], [1, 1]] } }] });
    const read = readGeo(geojson, "geojson");
    expect(read.features).toHaveLength(2);
    for (const to of ["geojson", "wkt", "csv", "kml", "gpx"]) {
      const out = writeGeo(read.features, to);
      expect(out.length, to).toBeGreaterThan(20);
      sane(out);
    }
    expect(writeGeo(read.features, "wkt")).toContain("POINT (77.209 28.6139)");
    expect(readGeo("POINT (10 20)\nLINESTRING (0 0, 1 1)", "wkt").features).toHaveLength(2);
    expect(readGeo("latitude,longitude\n28.6,77.2", "csv").features[0].geometry.coordinates).toEqual([77.2, 28.6]);
    const box = bbox(read.features);
    expect(box).toMatchObject({ west: 0, south: 0 });
  });
});

describe("drawings", () => {
  const dxf = ["0", "SECTION", "2", "ENTITIES", "0", "LINE", "8", "walls", "10", "0", "20", "0", "11", "10", "21", "0", "0", "CIRCLE", "8", "holes", "10", "5", "20", "5", "40", "2", "0", "LWPOLYLINE", "8", "walls", "70", "1", "10", "0", "20", "0", "10", "10", "20", "0", "10", "10", "20", "10", "10", "0", "20", "10", "0", "TEXT", "8", "notes", "10", "1", "20", "1", "40", "2.5", "1", "hello", "0", "ENDSEC", "0", "EOF"].join("\n");
  it("reads entities, layers and units", () => {
    const d = readDxf(dxf);
    expect(d.entities).toHaveLength(4);
    expect(d.entities.map((e) => e.type)).toEqual(["LINE", "CIRCLE", "LWPOLYLINE", "TEXT"]);
    const shapes = flatten(d);
    expect(shapes.filter((s) => s.kind === "circle")).toHaveLength(1);
    expect(shapes.find((s) => s.kind === "text").text).toBe("hello");
    const box = extent(shapes);
    expect(box.width).toBeCloseTo(10, 5);
    const sums = measure(shapes);
    expect(sums.closed).toBe(2);
    expect(sums.area).toBeCloseTo(100 + Math.PI * 4, 2);
    expect(sums.length).toBeGreaterThan(50);
  });
  it("writes SVG, DXF and G-code", () => {
    const shapes = flatten(readDxf(dxf));
    const svg = dxfToSvg(shapes);
    expect(svg.startsWith("<svg")).toBe(true);
    sane(svg);
    expect(svg).toContain("<polyline");
    const out = writeDxf(shapes);
    expect(readDxf(out).entities.length).toBeGreaterThan(3);
    const gcode = toGcode(shapes);
    expect(gcode).toContain("G21");
    expect(gcode).toMatch(/M3 S\d+/);
    sane(gcode);
  });
  it("reads which release wrote a file", () => {
    expect(fileVersion(new TextEncoder().encode("AC1027extra"))).toMatchObject({ code: "AC1027", kind: "DWG or binary DXF" });
    expect(fileVersion(new TextEncoder().encode("0\nSECTION\n9\n$ACADVER\n1\nAC1021\n"))).toMatchObject({ code: "AC1021", kind: "DXF" });
    expect(fileVersion(new TextEncoder().encode("nothing here"))).toBeNull();
  });
});

describe("sound, reading and forms", () => {
  it("writes a readable WAV", () => {
    const left = new Float32Array([0, 0.5, -0.5, 1]);
    const wav = toWav([left], 44100, 16);
    expect(new TextDecoder().decode(wav.slice(0, 4))).toBe("RIFF");
    expect(new TextDecoder().decode(wav.slice(8, 12))).toBe("WAVE");
    const view = new DataView(wav.buffer);
    expect(view.getUint16(22, true)).toBe(1); // one channel
    expect(view.getUint32(24, true)).toBe(44100);
    expect(wav.length).toBe(44 + 4 * 2);
  });
  it("resamples, folds down and measures level", () => {
    const data = new Float32Array(100).fill(0.5);
    expect(resample(data, 44100, 22050)).toHaveLength(50);
    expect(resample(data, 44100, 44100)).toBe(data);
    expect(toMono([new Float32Array([1, 1]), new Float32Array([0, 0])])[0][0]).toBeCloseTo(0.5, 6);
    expect(peak([new Float32Array([0.2, -0.9])])).toBeCloseTo(0.9, 6);
    expect(gainTo([new Float32Array([0.5])], 0)).toBeCloseTo(2, 6);
    expect(toPcm16(new Float32Array([1, -1, 0]))[0]).toBe(32767);
    expect(mp3Size(60, 192)).toBe(1440000);
  });
  it("lists the OCR languages", () => {
    expect(OCR_LANGS.length).toBeGreaterThan(100);
    expect(OCR_LANGS.find((l) => l.code === "hin").name).toBe("Hindi");
    expect(OCR_LANGS.filter((l) => l.rtl).length).toBeGreaterThan(5);
    expect(new Set(OCR_LANGS.map((l) => l.code)).size).toBe(OCR_LANGS.length);
    for (const l of OCR_LANGS) expect(l.code, l.name).toMatch(/^[a-z_]+$/);
  });
  it("reads the sizes forms ask for", () => {
    for (const f of FORM_SPECS) {
      const photo = sizeOf(f.photoPx), sign = sizeOf(f.signPx), kb = kbRange(f.photoKb);
      expect(photo.w, f.id).toBeGreaterThan(50);
      expect(sign.h, f.id).toBeGreaterThan(20);
      expect(kb.high, f.id).toBeGreaterThanOrEqual(kb.low);
    }
  });
});

describe("sizes", () => {
  it("converts shoe sizes through the length of the foot", () => {
    const mm = footLength("uk", 8);
    near(mm, 266, 6);
    expect(Number(shoeSize("us-men", mm))).toBeCloseTo(9, 1);
    expect(Number(shoeSize("uk", mm))).toBeCloseTo(8, 1);
    expect(Number(shoeSize("eu", footLength("eu", 42)))).toBeCloseTo(42, 0);
    for (const s of ["uk", "us-men", "us-women", "eu", "cm"]) sane(shoeSize(s, 265));
  });
  it("works out bra sizes and sister sizes", () => {
    expect(braSize(31, 36)).toMatchObject({ band: 32, cup: "D" });
    expect(braSize(34, 36)).toMatchObject({ band: 34, cup: "B" });
    const sisters = sisterSizes(34, 2);
    expect(sisters.map((s) => s.band)).toEqual([30, 32, 34, 36, 38]);
    expect(sisters.find((s) => s.band === 32).cup).toBe("C");
  });
});
