import { describe, expect, it } from "vitest";
import { kitSubs3, kitTools3 } from "@/lib/qubit-tools-kits3.js";
import { KIT3_KINDS, KIT_COUNTS3, KIT_TOTAL3 } from "@/lib/qubit-tools-kits-count.js";
import { allTools } from "@/lib/qubit-tools-all";

const ALL_TOOLS_ = allTools();
import { ALIASES } from "@/lib/qubit-tools-alias";
import { TOOL_CATEGORIES } from "@/lib/qubit-tools";
import { toolSeo } from "@/lib/qubit-seo";
import { pageRoute } from "@/lib/routing.js";
import { CITIES, clockAt, difference, hasSummerTime, offsetOf, overlap, sunTimes, zoneName } from "@/lib/qubit-kits/cities.js";
import { COOK_TIMES, INGREDIENTS, MEASURES, SUBSTITUTES, TIN_SIZES } from "@/lib/qubit-kits/kitchen.js";
import { CHARACTERS, COMMANDS, FILE_TYPES, PAPER, RESOLUTIONS } from "@/lib/qubit-kits/lookup.js";

const KIT_TOOLS3_ = kitTools3();
const KIT_SUBS3_ = kitSubs3();

const near = (a, b, tol) => expect(Math.abs(a - b), `${a} against ${b}`).toBeLessThanOrEqual(tol);

describe("third kit registry", () => {
  it("adds 20,000 tools with their own addresses and names", () => {
    expect(KIT_TOOLS3_).toHaveLength(20000);
    expect(KIT_TOTAL3).toBe(KIT_TOOLS3_.length); // run node scripts/build-kits.mjs
    expect(new Set(ALL_TOOLS_.map((t) => t.id)).size).toBe(ALL_TOOLS_.length);
    const others = new Set(ALL_TOOLS_.filter((t) => !KIT_TOOLS3_.includes(t)).map((t) => t.name.toLowerCase()));
    const mine = KIT_TOOLS3_.map((t) => t.name.toLowerCase());
    expect(new Set(mine).size).toBe(mine.length);
    expect(mine.filter((n) => others.has(n))).toEqual([]);
    for (const t of KIT_TOOLS3_) expect(Object.hasOwn(ALIASES, t.id), t.id).toBe(false);
  }, 60000);
  it("fits the space a search result gives, and has a screen", () => {
    const cats = new Set(TOOL_CATEGORIES.map((c) => c.id));
    for (const t of KIT_TOOLS3_) {
      expect(t.name.length, t.id).toBeLessThanOrEqual(62);
      expect(t.about.length, t.id).toBeGreaterThanOrEqual(45);
      expect(t.about.length, t.id).toBeLessThanOrEqual(150);
      expect(t.id, t.name).toMatch(/^[a-z0-9-]+$/);
      expect(cats.has(t.cat), t.id).toBe(true);
      expect(KIT3_KINDS.includes(t.kit), t.kit).toBe(true);
    }
    for (const [cat, n] of Object.entries(KIT_COUNTS3)) expect(n, cat).toBe(KIT_TOOLS3_.filter((t) => t.cat === cat).length);
    expect(new Set(KIT_SUBS3_.map((s) => s.id)).size).toBe(KIT_SUBS3_.length);
  }, 60000);
  it("gives every tool a page with steps and questions", () => {
    for (const t of KIT_TOOLS3_) {
      const s = toolSeo(t);
      expect(s.steps, t.id).toHaveLength(3);
      expect(s.faq.length, t.id).toBeGreaterThanOrEqual(2);
    }
    for (const id of ["time-in-tokyo-from-new-york", "time-in-london", "sunrise-sunset-in-delhi", "plain-flour-cup-to-grams", "chicken-wings-air-fryer-time", "buttermilk-substitute", "plugs-in-india", "pdf-file", "a4-paper-size", "git-commit-command"]) {
      expect(KIT_TOOLS3_.some((t) => t.id === id), id).toBe(true);
      expect(pageRoute(`/${id}`).rewrite, id).toBe(`/en/qubittools/${id}`);
    }
  }, 60000);
});

describe("time zones", () => {
  it("knows each city's offset, including summer time", () => {
    const winter = new Date("2026-01-15T12:00:00Z"), summer = new Date("2026-07-15T12:00:00Z");
    expect(offsetOf("Asia/Kolkata", winter)).toBe(330);
    expect(offsetOf("Europe/London", winter)).toBe(0);
    expect(offsetOf("Europe/London", summer)).toBe(60);
    expect(offsetOf("America/New_York", winter)).toBe(-300);
    expect(offsetOf("America/New_York", summer)).toBe(-240);
    expect(offsetOf("Australia/Sydney", winter)).toBe(660);
    expect(hasSummerTime("Europe/London")).toBe(true);
    expect(hasSummerTime("Asia/Kolkata")).toBe(false);
    expect(hasSummerTime("Asia/Dubai")).toBe(false);
  });
  it("works out the difference between two cities", () => {
    const winter = new Date("2026-01-15T12:00:00Z");
    expect(difference("Europe/London", "Asia/Kolkata", winter)).toBe(330);
    expect(difference("Asia/Kolkata", "Europe/London", winter)).toBe(-330);
    expect(difference("America/New_York", "Asia/Tokyo", winter)).toBe(840);
    for (const c of CITIES) {
      expect(Number.isFinite(offsetOf(c.zone, winter)), c.name).toBe(true);
      expect(zoneName(c.zone, winter), c.name).toBeTruthy();
    }
  });
  it("finds the working hours two places share", () => {
    expect(overlap(0)).toMatchObject({ hours: 8 });
    expect(overlap(330).hours).toBeCloseTo(2.5, 1);
    expect(overlap(840)).toBeNull();
    expect(clockAt(570)).toBe("09:30");
    expect(clockAt(1500)).toBe("01:00");
    expect(clockAt(-60)).toBe("23:00");
  });
  it("lists cities without repeats", () => {
    expect(CITIES.length).toBeGreaterThan(120);
    expect(new Set(CITIES.map((c) => c.id)).size).toBe(CITIES.length);
    for (const c of CITIES) {
      expect(Math.abs(c.lat), c.name).toBeLessThanOrEqual(90);
      expect(Math.abs(c.lon), c.name).toBeLessThanOrEqual(180);
    }
  });
});

describe("the Sun", () => {
  // Against published times: London is 04:43 BST on 21 June and 08:04 GMT on 21 December.
  it("matches published sunrise and sunset", () => {
    const june = sunTimes(51.5074, -0.1278, new Date("2026-06-21T12:00:00Z"));
    near(june.sunrise, 3 * 60 + 43, 3);
    near(june.sunset, 20 * 60 + 21, 4);
    near(june.dayLength / 60, 16.63, 0.15);
    const dec = sunTimes(51.5074, -0.1278, new Date("2026-12-21T12:00:00Z"));
    near(dec.sunrise, 8 * 60 + 4, 3);
    near(dec.dayLength / 60, 7.83, 0.15);
    // Delhi on the equinox: close to a twelve hour day
    const equinox = sunTimes(28.6139, 77.209, new Date("2026-03-20T12:00:00Z"));
    near(equinox.dayLength / 60, 12.13, 0.25);
  });
  it("says so when the Sun does not rise or set", () => {
    const polar = sunTimes(78.2, 15.6, new Date("2026-12-21T12:00:00Z"));
    expect(polar.sunrise).toBeNull();
    expect(polar.note).toMatch(/never rises/);
    const midnight = sunTimes(78.2, 15.6, new Date("2026-06-21T12:00:00Z"));
    expect(midnight.note).toMatch(/never sets/);
  });
  it("gives sensible times for every city", () => {
    for (const c of CITIES) {
      const s = sunTimes(c.lat, c.lon, new Date("2026-05-15T12:00:00Z"));
      if (s.sunrise == null) { expect(Math.abs(c.lat), c.name).toBeGreaterThan(60); continue; }
      expect(s.sunrise, c.name).toBeGreaterThanOrEqual(0);
      expect(s.sunrise, c.name).toBeLessThan(1440);
      expect(s.dayLength, c.name).toBeGreaterThan(5 * 60);
      expect(s.dayLength, c.name).toBeLessThan(20 * 60);
    }
  });
});

describe("the kitchen", () => {
  it("knows what a cup of each ingredient weighs", () => {
    expect(INGREDIENTS.find((i) => i.name === "Plain flour").grams).toBe(125);
    expect(INGREDIENTS.find((i) => i.name === "Butter").grams).toBe(227);
    expect(INGREDIENTS.find((i) => i.name === "Water").grams).toBe(240);
    expect(new Set(INGREDIENTS.map((i) => i.name)).size).toBe(INGREDIENTS.length);
    for (const i of INGREDIENTS) {
      expect(i.grams, i.name).toBeGreaterThan(20);
      expect(i.grams, i.name).toBeLessThan(400);
    }
  });
  it("knows the measures themselves", () => {
    near(MEASURES.find((m) => m.name === "US cup").ml, 236.588, 0.01);
    near(MEASURES.find((m) => m.name === "Metric cup").ml, 250, 0.01);
    near(MEASURES.find((m) => m.name === "Imperial pint").ml, 568.261, 0.01);
    expect(new Set(MEASURES.map((m) => m.name)).size).toBe(MEASURES.length);
  });
  it("has a time or a temperature for every food", () => {
    for (const c of COOK_TIMES) {
      expect(c.food).toBeTruthy();
      expect(Boolean(c.airMin || c.ovenMin || c.pressureMin), c.food).toBe(true);
      if (c.airMin) expect(Number(c.airTemp), c.food).toBeGreaterThan(100);
      if (c.ovenMin) expect(Number(c.ovenTemp), c.food).toBeGreaterThan(100);
    }
    expect(new Set(COOK_TIMES.map((c) => c.food)).size).toBe(COOK_TIMES.length);
  });
  it("gives a substitute and an amount for each ingredient", () => {
    for (const s of SUBSTITUTES) { expect(s.amount, s.name).toBeTruthy(); expect(s.instead.length, s.name).toBeGreaterThan(10); }
    for (const t of TIN_SIZES) expect(t.cm, t.name).toBeGreaterThan(5);
  });
});

describe("things people look up", () => {
  it("describes every file type", () => {
    expect(new Set(FILE_TYPES.map((f) => f.ext)).size).toBe(FILE_TYPES.length);
    for (const f of FILE_TYPES) {
      expect(f.ext, f.ext).toMatch(/^[a-z0-9]+$/);
      expect(f.what.length, f.ext).toBeGreaterThan(10);
      expect(f.opens, f.ext).toBeTruthy();
    }
    expect(FILE_TYPES.find((f) => f.ext === "exe").safety).toMatch(/trust/);
  });
  it("gives each symbol its codes", () => {
    for (const c of CHARACTERS) {
      expect(c.code, c.name).toBeGreaterThan(0);
      expect(c.entity, c.name).toMatch(/^&[a-zA-Z#0-9]+;$/);
      expect([...c.char].length, c.name).toBe(1);
    }
    expect(CHARACTERS.find((c) => c.char === "©").entity).toBe("&copy;");
    expect(CHARACTERS.find((c) => c.char === "₹").code).toBe(8377);
  });
  it("gives each command an example", () => {
    for (const c of COMMANDS) {
      expect(c.example, c.command).toBeTruthy();
      expect(c.what.length, c.command).toBeGreaterThan(10);
    }
    expect(new Set(COMMANDS.map((c) => `${c.tool}/${c.command}`)).size).toBe(COMMANDS.length);
  });
  it("knows the paper and screen sizes", () => {
    expect(PAPER.find((p) => p.name === "A4")).toMatchObject({ w: 210, h: 297 });
    expect(PAPER.find((p) => p.name === "Letter")).toMatchObject({ w: 215.9, h: 279.4 });
    // Each A size is the one above cut in half
    const a3 = PAPER.find((p) => p.name === "A3"), a4 = PAPER.find((p) => p.name === "A4");
    near(a3.w, a4.h, 1);
    expect(new Set(PAPER.map((p) => p.name)).size).toBe(PAPER.length);
    expect(RESOLUTIONS.find((r) => r.name === "Full HD")).toMatchObject({ w: 1920, h: 1080 });
    expect(new Set(RESOLUTIONS.map((r) => r.name)).size).toBe(RESOLUTIONS.length);
  });
});

describe("Faith and stars", () => {
  it("adds 1,000 tools, all inside the Faith and stars group", async () => {
    const { kitTools4 } = await import("@/lib/qubit-tools-kits4.js");
    const { KIT4_KINDS, KIT_COUNTS4 } = await import("@/lib/qubit-tools-kits-count.js");
    const { CAT_GROUPS } = await import("@/lib/qubit-tools-groups.js");
    const tools = kitTools4();
    expect(tools).toHaveLength(1000);
    const faith = CAT_GROUPS.find((g) => g.id === "faith").cats.map((c) => c.id);
    for (const t of tools) {
      expect(faith.includes(t.cat), `${t.id} is in ${t.cat}`).toBe(true);
      expect(KIT4_KINDS.includes(t.kit), t.kit).toBe(true);
      expect(t.name.length, t.id).toBeLessThanOrEqual(62);
      expect(t.about.length, t.id).toBeGreaterThanOrEqual(45);
      expect(t.about.length, t.id).toBeLessThanOrEqual(150);
      expect(t.id, t.name).toMatch(/^[a-z0-9-]+$/);
    }
    for (const [cat, n] of Object.entries(KIT_COUNTS4)) expect(n, cat).toBe(tools.filter((t) => t.cat === cat).length);
    for (const id of ["diwali-2027", "eid-al-fitr-2027", "easter-sunday-2027", "hindu-festivals-2027", "5-mukhi-rudraksha", "prayer-times-in-dubai"]) {
      expect(tools.some((t) => t.id === id), id).toBe(true);
      expect(pageRoute(`/${id}`).rewrite, id).toBe(`/en/qubittools/${id}`);
    }
  });
  it("names a festival every page can actually work out", async () => {
    const { kitTools4 } = await import("@/lib/qubit-tools-kits4.js");
    const { FESTIVAL_LIST } = await import("@/lib/qubit-kits/faith.js");
    const { allFaithDays } = await import("@/lib/qubit/faith-dates.js");
    const { PLACES } = await import("@/lib/qubit/calendars.js");
    const names = new Set(Object.values(allFaithDays(2027, PLACES[0])).map((d) => d.name));
    for (const f of FESTIVAL_LIST) expect(names.has(f.name), f.name).toBe(true);
    for (const t of kitTools4().filter((x) => x.kit === "festivalDate")) expect(names.has(t.p.name), t.id).toBe(true);
  }, 60000);
  it("works out the festivals people look up", async () => {
    const { allFaithDays } = await import("@/lib/qubit/faith-dates.js");
    const { PLACES, jdnToGreg } = await import("@/lib/qubit/calendars.js");
    const days = Object.values(allFaithDays(2027, PLACES[0]));
    const on = (name) => { const d = days.find((x) => x.name === name); return d && jdnToGreg(d.j); };
    // Christmas is fixed, and Easter 2027 is 28 March by the western reckoning.
    expect(on("Christmas Day")).toMatchObject({ y: 2027, m: 12, d: 25 });
    expect(on("Easter Sunday")).toMatchObject({ y: 2027, m: 3, d: 28 });
    // Diwali 2027 falls in late October or early November, never outside it.
    const diwali = on("Diwali (Lakshmi Puja)");
    expect([10, 11]).toContain(diwali.m);
    // Every festival lands inside the year asked for.
    for (const d of days) expect(jdnToGreg(d.j).y, d.name).toBe(2027);
  }, 60000);
});

describe("Photoshop and GIF tools", () => {
  it("registers a screen and a page for each one", async () => {
    const { kitTools5 } = await import("@/lib/qubit-tools-kits5.js");
    const { KIT5_KINDS, KIT_COUNTS5 } = await import("@/lib/qubit-tools-kits-count.js");
    const { GIF_TOOLS, PSD_TOOLS } = await import("@/lib/qubit-kits/picture.js");
    const tools = kitTools5();
    expect(tools).toHaveLength(PSD_TOOLS.length + GIF_TOOLS.length);
    for (const t of tools) {
      expect(KIT5_KINDS.includes(t.kit), t.kit).toBe(true);
      expect(t.name.length, t.id).toBeLessThanOrEqual(62);
      expect(t.about.length, t.id).toBeGreaterThanOrEqual(45);
      expect(t.about.length, t.id).toBeLessThanOrEqual(150);
      expect(t.id, t.name).toMatch(/^[a-z0-9-]+$/);
      expect(toolSeo(t).faq.length, t.id).toBeGreaterThanOrEqual(2);
      expect(pageRoute(`/${t.id}`).rewrite, t.id).toBe(`/en/qubittools/${t.id}`);
    }
    for (const [cat, n] of Object.entries(KIT_COUNTS5)) expect(n, cat).toBe(tools.filter((t) => t.cat === cat).length);
    for (const id of ["psd-viewer", "psd-to-png", "psd-layers", "gif-maker", "gif-splitter", "gif-speed"]) expect(tools.some((t) => t.id === id), id).toBe(true);
  });
  it("writes a GIF the way the writer expects", async () => {
    const { gifFile, gifMapper, gifPalette } = await import("@/lib/qubit/gif.js");
    const w = 6, h = 4;
    const one = new Uint8ClampedArray(w * h * 4), two = new Uint8ClampedArray(w * h * 4);
    for (let i = 0; i < one.length; i += 4) { one[i] = 240; one[i + 1] = 80; one[i + 2] = 20; one[i + 3] = 255; two[i + 2] = 200; two[i + 3] = 255; }
    const palette = gifPalette([one, two], 32);
    expect(palette.length).toBeGreaterThan(1);
    const map = gifMapper(palette);
    const parts = gifFile(w, h, palette, [map(one), map(two)], 10);
    // The writer hands back the pieces of the file, which is what the screens put into a Blob.
    expect(Array.isArray(parts)).toBe(true);
    const bytes = new Uint8Array(parts.reduce((n, p2) => n + p2.length, 0));
    let at = 0;
    for (const p2 of parts) { bytes.set(p2, at); at += p2.length; }
    expect(new TextDecoder().decode(bytes.slice(0, 6))).toBe("GIF89a");
    expect(bytes[bytes.length - 1]).toBe(0x3b); // the file ends with a trailer
    expect(bytes.length).toBeGreaterThan(30);
  });
  it("names every format in the reference, with something that opens it", async () => {
    const { FILE_TYPES } = await import("@/lib/qubit-kits/lookup.js");
    expect(FILE_TYPES.length).toBeGreaterThan(190);
    // Every format the request listed has a page.
    for (const ext of "abw djvu doc docm docx dot dotx html hwp hwpx lwp md odt pages pdf rst rtf sdw tex txt wpd wps zabw psd psb gif".split(" ")) {
      expect(FILE_TYPES.some((f) => f.ext === ext), ext).toBe(true);
    }
    expect(new Set(FILE_TYPES.map((f) => f.ext)).size).toBe(FILE_TYPES.length);
  });
});

describe("internet radio", () => {
  it("adds a page for each country, kind and tool", async () => {
    const { kitSubs6, kitTools6 } = await import("@/lib/qubit-tools-kits6.js");
    const { KIT6_KINDS, KIT_COUNTS6 } = await import("@/lib/qubit-tools-kits-count.js");
    const { INDIA_CITIES, INDIA_LANGUAGES, INDIA_NETWORKS, INDIA_STATES, RADIO_COUNTRIES, RADIO_GENRES } = await import("@/lib/qubit-kits/radio.js");
    const india = INDIA_STATES.length + INDIA_LANGUAGES.length + INDIA_NETWORKS.length + INDIA_CITIES.length;
    const tools = kitTools6().filter((t) => t.cat === "radio");
    // The countries, the kinds, the Indian pages, and the one player.
    expect(tools).toHaveLength(RADIO_COUNTRIES.length + RADIO_GENRES.length + india + 1);
    for (const t of tools) {
      expect(KIT6_KINDS.includes(t.kit), t.kit).toBe(true);
      expect(t.name.length, t.id).toBeLessThanOrEqual(62);
      expect(t.about.length, t.id).toBeGreaterThanOrEqual(45);
      expect(t.about.length, t.id).toBeLessThanOrEqual(150);
      expect(t.id, t.name).toMatch(/^[a-z0-9-]+$/);
      expect(toolSeo(t).faq.length, t.id).toBeGreaterThanOrEqual(2);
      expect(pageRoute(`/${t.id}`).rewrite, t.id).toBe(`/en/qubittools/${t.id}`);
    }
    for (const [cat, n] of Object.entries(KIT_COUNTS6)) expect(n, cat).toBe(kitTools6().filter((t) => t.cat === cat).length);
    for (const id of ["radio-stations-in-india", "radio-stations-in-united-states", "pop-radio-stations", "news-radio-stations", "online-radio-player", "fm-radio-stations-in-tamil-nadu", "tamil-radio-stations-online", "fm-radio-stations-in-chennai"]) expect(tools.some((t) => t.id === id), id).toBe(true);
    // One player, and every page sits in a sub-section of the one radio category.
    expect(tools.filter((t) => t.kit === "radioList" && t.id === "online-radio-player")).toHaveLength(1);
    for (const t of tools) expect(t.sub, t.id).toMatch(/^radio-/);
    const subs = kitSubs6().filter((s) => s.cat === "radio");
    expect(subs.map((s) => s.label)).toEqual(["The player", "By country", "By kind of station", "India, by state", "India, by language", "India, by network", "India, by city"]);
  });
  it("keeps the station data sound", async () => {
    const { DIRECTORY, INDIA_CITIES, INDIA_LANGUAGES, INDIA_NETWORKS, INDIA_STATES, RADIO_COUNTRIES, RADIO_GENRES } = await import("@/lib/qubit-kits/radio.js");
    expect(DIRECTORY.api.startsWith("https://")).toBe(true);
    expect(new Set(RADIO_COUNTRIES.map((c) => c.code)).size).toBe(RADIO_COUNTRIES.length);
    for (const c of RADIO_COUNTRIES) { expect(c.code, c.name).toMatch(/^[A-Z]{2}$/); expect(c.stations, c.name).toBeGreaterThan(100); }
    expect(new Set(RADIO_GENRES.map((g) => g.tag)).size).toBe(RADIO_GENRES.length);
    for (const g of RADIO_GENRES) expect(g.about.length, g.tag).toBeGreaterThan(10);
    // Every Indian page must name something the directory really answers for, with stations behind it.
    for (const x of INDIA_STATES) { expect(x.state, x.name).toMatch(/^[A-Z][A-Za-z ]+$/); expect(x.stations, x.name).toBeGreaterThanOrEqual(3); }
    for (const x of INDIA_LANGUAGES) { expect(x.language, x.name).toMatch(/^[a-z]+$/); expect(x.stations, x.name).toBeGreaterThanOrEqual(5); }
    expect(new Set(INDIA_STATES.map((x) => x.state)).size).toBe(INDIA_STATES.length);
    expect(new Set(INDIA_LANGUAGES.map((x) => x.language)).size).toBe(INDIA_LANGUAGES.length);
    for (const x of [...INDIA_NETWORKS, ...INDIA_CITIES]) expect(x.search, x.name).toMatch(/^[a-z ]+$/);
  });
  it("says where the stations come from, without claiming the audio is ours", async () => {
    const { kitTools6 } = await import("@/lib/qubit-tools-kits6.js");
    const { kitSeo6 } = await import("@/lib/qubit-seo/kits6.js");
    for (const t of kitTools6()) {
      const text = `${t.about} ${JSON.stringify(kitSeo6(t))}`;
      // The same rule the rest of the site follows: no claims about where data goes.
      expect(text, t.id).not.toMatch(/\bour server|never leaves? (your|this)|not uploaded|nothing is (sent|uploaded|saved)/i);
    }
    // The pages that list stations must name the directory they came from.
    const listing = kitTools6().filter((t) => t.kit === "radioList");
    for (const t of listing.slice(0, 3)) expect(JSON.stringify(kitSeo6(t))).toMatch(/Radio Browser/);
  });
});

describe("sample files", () => {
  it("puts every format, pack and awkward file in the one category", async () => {
    const { kitTools6, kitSubs6 } = await import("@/lib/qubit-tools-kits6.js");
    const { KIT6_KINDS } = await import("@/lib/qubit-tools-kits-count.js");
    const { SAMPLE_EDGE, SAMPLE_FORMATS } = await import("@/lib/qubit-kits/samples.js");
    const tools = kitTools6().filter((t) => t.cat === "sample-files");
    expect(tools).toHaveLength(SAMPLE_FORMATS.length + SAMPLE_EDGE.length + 8);
    for (const t of tools) {
      expect(KIT6_KINDS.includes(t.kit), t.kit).toBe(true);
      expect(t.sub, t.id).toMatch(/^sample-files-/);
      expect(t.name.length, t.id).toBeLessThanOrEqual(62);
      expect(t.about.length, t.id).toBeGreaterThanOrEqual(45);
      expect(t.about.length, t.id).toBeLessThanOrEqual(150);
      expect(t.id, t.name).toMatch(/^[a-z0-9-]+$/);
      expect(toolSeo(t).faq.length, t.id).toBeGreaterThanOrEqual(2);
      expect(pageRoute(`/${t.id}`).rewrite, t.id).toBe(`/en/qubittools/${t.id}`);
    }
    // Everything sits under one of the sub-sections, and every sub-section holds something.
    const subs = kitSubs6().filter((s) => s.cat === "sample-files");
    expect(subs.length).toBe(9);
    for (const s of subs) expect(tools.some((t) => t.sub === s.id), s.id).toBe(true);
    for (const id of ["sample-pdf-file", "sample-docx-file", "sample-png-file", "sample-mp3-file", "sample-geojson-file", "sample-document-pack", "every-sample-file-in-one-zip"]) {
      expect(tools.some((t) => t.id === id), id).toBe(true);
    }
  });

  it("knows a maker and a media type for every format", async () => {
    const { MIME, SAMPLE_FORMATS, TEXT_MAKERS } = await import("@/lib/qubit-kits/samples.js");
    expect(new Set(SAMPLE_FORMATS.map((f) => f.ext)).size).toBe(SAMPLE_FORMATS.length);
    const built = ["pdf", "docx", "xlsx", "ods", "pptx", "odt", "epub", "bmp", "ico", "canvas", "gif", "psd", "wav", "mp3", "video", "zip", "tar", "gz", "sevenzip"];
    for (const f of SAMPLE_FORMATS) {
      expect(MIME[f.ext], f.ext).toBeTruthy();
      expect(TEXT_MAKERS[f.how] || built.includes(f.how), f.ext).toBeTruthy();
      expect(f.holds.length, f.ext).toBeGreaterThan(10);
    }
  });

  it("writes text formats that parse as what they claim to be", async () => {
    const { TEXT_MAKERS } = await import("@/lib/qubit-kits/samples.js");
    const json = JSON.parse(TEXT_MAKERS.json({ rows: 6 }));
    expect(json.orders).toHaveLength(6);
    for (const line of TEXT_MAKERS.jsonl({ rows: 5 }).trim().split("\n")) expect(() => JSON.parse(line)).not.toThrow();
    expect(JSON.parse(TEXT_MAKERS.geojson({})).features).toHaveLength(4);
    const csv = TEXT_MAKERS.csv({ rows: 4 }).trim().split("\n");
    expect(csv[0]).toBe("id,date,customer,city,item,quantity,price,total,paid");
    expect(csv).toHaveLength(5);
    expect(TEXT_MAKERS.svg({ width: 200, height: 100 })).toMatch(/^<svg[\s\S]*<\/svg>\n$/);
    expect(TEXT_MAKERS.dxf({}).trim().endsWith("EOF")).toBe(true);
    expect((TEXT_MAKERS.stl({}).match(/facet normal/g) || [])).toHaveLength(6);
    expect((TEXT_MAKERS.ics({}).match(/BEGIN:VEVENT/g) || [])).toHaveLength(3);
    expect((TEXT_MAKERS.gpx({ rows: 12 }).match(/<trkpt/g) || [])).toHaveLength(12);
    expect(TEXT_MAKERS.txt({ rows: 3 }).trim().split("\n\n")).toHaveLength(3);
  });

  it("writes pictures, sound and a PDF a reader can open", async () => {
    const { makeBmp, makeIco, makePdf, makeTone } = await import("@/lib/qubit-kits/samples.js");
    const bmp = makeBmp(32, 32);
    expect(String.fromCharCode(bmp[0], bmp[1])).toBe("BM");
    expect(new DataView(bmp.buffer).getUint32(2, true)).toBe(bmp.length);
    const ico = makeIco([16, 32, 48]);
    expect(new DataView(ico.buffer).getUint16(4, true)).toBe(3);
    const pdf = makePdf({ pages: 2 });
    const text = new TextDecoder("latin1").decode(pdf);
    expect(text.startsWith("%PDF-1.4")).toBe(true);
    expect(text.trimEnd().endsWith("%%EOF")).toBe(true);
    // The offset at the end must point at the cross-reference table, or no reader will open it.
    expect(text.slice(Number(text.match(/startxref\n(\d+)/)[1])).startsWith("xref")).toBe(true);
    const tone = makeTone(0.1, 8000, "tone");
    expect(tone).toHaveLength(800);
    expect(Math.max(...tone)).toBeGreaterThan(0.2);
  });

  it("builds the awkward files it promises", async () => {
    const { EDGE_MAKERS, SAMPLE_EDGE } = await import("@/lib/qubit-kits/samples.js");
    expect(Object.keys(EDGE_MAKERS).sort()).toEqual(SAMPLE_EDGE.map((e) => e.how).sort());
    expect(EDGE_MAKERS.empty().data).toBe("");
    expect(EDGE_MAKERS.bom().data.charCodeAt(0)).toBe(0xfeff);
    expect(EDGE_MAKERS.longline().data).toHaveLength(100000);
    expect(EDGE_MAKERS.longline().data).not.toContain("\n");
    expect(EDGE_MAKERS.crlf().data).not.toMatch(/[^\r]\n/);
    expect(EDGE_MAKERS.wide().data.split("\n")[0].split(",")).toHaveLength(1000);
    let node = JSON.parse(EDGE_MAKERS.deep().data).tree, depth = 1;
    while (node.child) { node = node.child; depth += 1; }
    expect(depth).toBe(100);
    expect(JSON.parse(EDGE_MAKERS.bigjson().data)).toHaveLength(50000);
    expect(EDGE_MAKERS.nul().data).toContain("\u0000");
    expect(EDGE_MAKERS.spaces().name).toMatch(/[()&]/);
  });

  it("packs an archive of files without claiming where they go", async () => {
    const { kitTools6 } = await import("@/lib/qubit-tools-kits6.js");
    const { kitSeo6 } = await import("@/lib/qubit-seo/kits6.js");
    const { archiveFiles, epubFiles, odtFiles } = await import("@/lib/qubit-kits/samples.js");
    expect(archiveFiles().some((f) => f.name.includes("/"))).toBe(true);
    expect(epubFiles(2)[0].name).toBe("mimetype");
    expect(odtFiles()[0].data).toBe("application/vnd.oasis.opendocument.text");
    for (const t of kitTools6().filter((t) => t.cat === "sample-files")) {
      const text = `${t.about} ${JSON.stringify(kitSeo6(t))}`;
      expect(text, t.id).not.toMatch(/\bour server|never leaves? (your|this)|not uploaded|nothing is (sent|uploaded|saved)/i);
    }
  });
});
