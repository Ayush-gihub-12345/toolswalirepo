import { describe, it, expect, vi } from "vitest";
import React from "react";
import { renderToString } from "react-dom/server";
import { subsIn, toolsIn } from "../src/lib/qubit-tools.js";
import { CAT_GROUPS } from "../src/lib/qubit-tools-groups.js";
import { BOARD_IDS, WORLD_TOOLS } from "../src/lib/qubit-tools-world.js";
import { LANGS, guesses, hinglish, layout, press, back, writeText } from "../src/lib/qubit/keyboards.js";
import { TYPING_LANGS, fingerOf, markText, speedOf } from "../src/lib/qubit/typing.js";
import { PERSONALITY, TYPES, scoreTest, typeMatch } from "../src/lib/qubit/personality.js";
import { QUIZZES } from "../src/lib/qubit/quizzes.js";
import { readDtc, readTyre, readVin, tyreAge } from "../src/lib/qubit/vehicles.js";
import * as D from "../src/lib/qubit/faith-dates.js";
import * as F from "../src/lib/qubit/faith-texts.js";
import { gregToJdn } from "../src/lib/qubit/calendars.js";
import { repeatDates, repeatRule, toIcs } from "../src/lib/qubit/ics.js";
import { RECIPES, STEPS, newStep, runSteps } from "../src/lib/qubit/text-steps.js";

vi.mock("@/components_qubittools/utils.js", () => ({ copyText: async () => {}, saveBlob: () => {}, loadScript: async () => {} }));
vi.stubGlobal("React", React);
const { VEHICLE } = await import("../src/components_qubittools/tools/vehicle_tools/vehicle-specs.js"), { FAITH } = await import("../src/components_qubittools/astro/faith_tools/faith-specs.js"), A = await import("../src/components_qubittools/tools/automation_tools/automation-specs.js");
const C = { ...(await import("../src/components_qubittools/shared/quiz_tools/quiz-tools.jsx")), ...(await import("../src/components_qubittools/tools/vehicle_tools/vehicle-tools.jsx")), ...(await import("../src/components_qubittools/tools/keyboard_tools/keyboard-tools.jsx")), ...(await import("../src/components_qubittools/tools/keyboard_tools/typing-tools.jsx")), ...(await import("../src/components_qubittools/astro/faith_tools/faith-tools.jsx")), ...(await import("../src/components_qubittools/tools/automation_tools/AutomationTool.jsx")) };
const html = (K, p = {}) => renderToString(React.createElement(K, p)), JUNK = /NaN|undefined|\[object|Invalid Date/, day = (j) => D.long(j);
const first = (t) => Object.fromEntries(t.fields.map((f) => [f.k, f.d ?? (f.t === "check" ? false : f.t === "pick" ? (Array.isArray(f.o[0]) ? f.o[0][0] : f.o[0]) : "")]));

describe("the new kinds", () => {
  it("sit under a heading and in a group", () => { for (const c of ["personality", "vehicles", "keyboards", "hindu", "religions", "automation"]) { const s = subsIn(c).map((x) => x.id); for (const t of toolsIn(c)) expect(s, t.id).toContain(t.sub); } expect(CAT_GROUPS.find((g) => g.id === "code").label).toBe("Developer"); expect(toolsIn("automation").length).toBe(27); expect(BOARD_IDS).toEqual(expect.arrayContaining(LANGS.map((l) => l.id))); });
});
describe("form tools", () => {
  for (const [name, specs] of [["vehicles", VEHICLE], ["faith", FAITH], ["automation", A.AUTOMATION]]) it(`${name}: every tool and every choice gives an answer`, async () => {
    for (const [id, t] of Object.entries(specs)) { expect(WORLD_TOOLS.some((x) => x.id === id), id).toBe(true); const v = first(t), tries = [v, ...t.fields.filter((f) => f.t === "pick" && f.o.length < 25).flatMap((f) => f.o.map((o) => ({ ...v, [f.k]: Array.isArray(o) ? o[0] : o })))]; for (const q of tries) { const b = (await t.run(q)).filter(Boolean); expect(b.length, id).toBeGreaterThan(0); expect(JSON.stringify(b).replace(/undefined\b(?=')/g, ""), `${id} ${JSON.stringify(q).slice(0, 200)}`).not.toMatch(/NaN|\bundefined\b|\[object|Invalid Date/); } }
  }, 120000);
});
describe("keyboards", () => {
  it("have the same keys in both sets, and all letters of their typing test", () => { for (const l of LANGS) { const b = layout(l.id); expect(b.low.map((r) => r.length), l.id).toEqual([13, 13, 11, 10]); expect(b.high.map((r) => r.length), l.id).toEqual([13, 13, 11, 10]); } for (const t of Object.values(TYPING_LANGS).filter((x) => x.board)) { const b = layout(t.board), have = new Set([...b.low.flat(), ...b.high.flat(), ...b.extra].join("").normalize("NFD")); for (const c of t.words.join("").normalize("NFD")) expect(have.has(c), `${t.id} ${c}`).toBe(true); } });
  it("join letters", () => { const w = (s) => [...s].reduce(press, ""); expect(w("ㅎㅏㄴㄱㅜㄱㅇㅓ")).toBe("한국어"); expect(w("ㄷㅏㄹㄱㅇㅣ")).toBe("닭이"); expect(back("닭")).toBe("달"); expect(w("´e")).toBe("é"); expect(w("か゛")).toBe("が"); });
  it("write Indian and other scripts from English letters", () => { expect(writeText("namaste mera naam ayush hai, main jabalpur mein rehta hoon", "hindi")).toBe("नमस्ते मेरा नाम आयुष है, मैं जबलपुर में रहता हूँ"); expect(writeText("vaNakkam", "tamil")).toBe("வணக்கம்"); expect(writeText("ami tomake bhalobashi", "bengali")).toBe("আমি তোমাকে ভালোবাসি"); expect(writeText("gakkou", "japanese")).toBe("がっこう"); expect(writeText("nguwowif Vieejt", "vietnamese")).toBe("người Việt"); expect(guesses("karna", "hindi")[0]).toBe("करना"); expect(hinglish("मेरा नाम रवि है")).toBe("mera naam ravi hai"); });
  it("mark a typed text", () => { const m = markText("the cat sat on the mat", "The cat sat the mat"); expect([m.full, m.half]).toEqual([1, 1]); expect(speedOf(1750, 5, 10)).toMatchObject({ gross: 35, net: 34.5, kdph: 10500 }); expect(fingerOf("F")).toBe(3); });
});
describe("personality", () => {
  it("score from 0 to 100, with every scale reachable", () => { for (const [id, t] of Object.entries(PERSONALITY)) { for (const k of Object.keys(t.scales)) { const r = scoreTest(id, t.items.map((q) => (q.k === k ? (q.neg ? 1 : 5) : q.neg ? 5 : 1))); expect(r.scores.find((s) => s.k === k).pct, `${id} ${k}`).toBe(100); } } });
  it("find four letters", () => { const t = PERSONALITY["16-personality-types-test"]; for (const type of Object.keys(TYPES)) expect(scoreTest("16-personality-types-test", t.items.map((q) => (type.includes(q.k) ? 5 : 1))).type).toBe(type); expect(typeMatch("INFP", "ENTJ").same).toBe(1); });
  it("quizzes have four different answers", () => { for (const [id, z] of Object.entries(QUIZZES)) for (const q of z.list) { expect(new Set(q.options).size, `${id}: ${q.q}`).toBe(4); expect(q.options).toContain(q.right); expect(q.why).toBeTruthy(); } });
});
describe("vehicles", () => { it("read numbers", () => { expect(readVin("1HGCM82633A004352", 2026)).toMatchObject({ right: true, maker: "Honda USA", years: [2003] }); expect(readVin("1HGCM82643A004352").right).toBe(false); expect(readDtc("p0420").level).toBe(2); expect(readTyre("205/55 R16 91V").dia).toBeCloseTo(631.9, 1); expect(tyreAge("5123", new Date("2026-12-23")).age).toBeCloseTo(3, 1); }); });
describe("faith", () => {
  it("has whole texts", () => { expect(F.CHALISA).toHaveLength(43); expect(F.NAMES99).toHaveLength(99); expect(F.GITA_CHAPTERS.reduce((s, c) => s + Number(c[3]), 0)).toBe(700); expect(F.BIBLE.reduce((s, b) => s + b.n, 0)).toBe(1189); expect(F.TIRTHANKARA).toHaveLength(24); expect(new Set(F.SAMVATSARA).size).toBe(60); });
  it("keeps the Hebrew calendar like the browser does", () => { const f = new Intl.DateTimeFormat("en-u-ca-hebrew-nu-latn", { year: "numeric", day: "numeric", timeZone: "UTC" }); for (let j = gregToJdn(1990, 1, 1); j < gregToJdn(2050, 1, 1); j += 17) { const p = Object.fromEntries(f.formatToParts(new Date((j - 2440587.5) * 864e5)).map((x) => [x.type, x.value])), h = D.toHebrew(j); expect([h.y, h.d]).toEqual([Number(p.year), Number(p.day)]); expect(D.fromHebrew(h.y, h.month, h.d)).toBe(j); } });
  it("knows the moving days", () => { expect([2026, 2027].map((y) => day(D.westEaster(y)))).toEqual(["5 April 2026", "28 March 2027"]); expect(day(D.eastEaster(2027))).toBe("2 May 2027"); const n = (l, x) => day(l.find((q) => q.name.startsWith(x)).j), l = D.allFaithDays(2027); expect(n(D.jewishDays(2027), "Rosh")).toBe("2 October 2027"); expect(n(D.jewishDays(2027), "Passover")).toBe("22 April 2027"); expect(n(l, "Diwali")).toBe("29 October 2027"); expect(n(l, "Mahavira")).toBe("29 October 2027"); expect(D.toNanakshahi({ y: 2027, m: 3, d: 14 })).toMatchObject({ y: 559, name: "Chet", d: 1 }); });
  it("shares out a reading plan", () => { const p = D.readingPlan(F.BIBLE, 365); expect(p.total).toBe(1189); expect(p.days).toHaveLength(365); expect(p.days[0]).toContain("Genesis 1"); expect(p.days.at(-1)).toContain("22"); });
});
describe("automation", () => {
  it("makes repeat rules and calendar files", () => { const r = { freq: "MONTHLY", every: 1, nth: [2, "TU"] }; expect(repeatRule(r)).toBe("FREQ=MONTHLY;BYDAY=2TU"); expect(repeatDates("2027-01-01", r, 3)).toEqual(["2027-01-12", "2027-02-09", "2027-03-09"]); expect(repeatDates("2027-01-31", { freq: "MONTHLY", monthDay: -1 }, 2)).toEqual(["2027-01-31", "2027-02-28"]); const i = toIcs([{ day: "2027-01-31", title: "A, b; c", alarm: 1 }]); expect(i).toContain("SUMMARY:A\\, b\\; c\r\n"); expect(i).toContain("DTEND;VALUE=DATE:20270201"); for (const l of toIcs([{ day: "2027-01-31", title: "नमस्ते ".repeat(20) }]).split("\r\n")) expect(new TextEncoder().encode(l).length).toBeLessThanOrEqual(75); });
  it("quotes what people type", async () => { const v = { ...first(A.AUTOMATION["bulk-rename-script-generator"]), find: "it's", rep: "$(rm -rf ~)", pre: "a'b" }, t = (await A.AUTOMATION["bulk-rename-script-generator"].run(v)).filter((b) => b?.text).map((b) => b.text).join("\n"); expect(t).toContain("'it''s'"); expect(t).toContain("rep='$(rm -rf ~)'"); expect(t).toContain("'a'\\''b'"); });
  it("runs text steps", () => { expect(runSteps("b\n a\n\nb", RECIPES["Clean a list"].map(([k, s]) => newStep(k, s))).text).toBe("a\nb"); for (const k of Object.keys(STEPS)) expect(typeof runSteps("x 1, a@b.co https://x.y\n2", [newStep(k)]).text, k).toBe("string"); expect(runSteps("a", [newStep("regex", { pattern: "(" })]).failed).toBe(0); });
});
describe("screens", () => { it("open without junk", () => {
  for (const id of Object.keys(PERSONALITY)) expect(html(C.PersonalityTest, { id }), id).not.toMatch(JUNK); for (const id of Object.keys(QUIZZES)) expect(html(C.KnowledgeQuiz, { id }), id).not.toMatch(JUNK); for (const l of LANGS) expect(html(C.LanguageKeyboard, { id: `${l.id}-keyboard` }), l.id).not.toMatch(JUNK);
  for (const K of ["TypeCompare", "DashboardLights", "RoadSigns", "FuelLog", "HindiToHinglish", "ExamTyping", "TypingLessons", "CodeTyping", "NumpadTyping", "TypingGame", "KeyTester", "KeyCodes", "MouseTester", "ChalisaReader", "RosaryGuide", "PujaList", "PrayerJournal", "TextWorkflow"]) expect(html(C[K]), K).not.toMatch(JUNK);
  for (const [K, ids] of Object.entries({ ClickTester: ["click-speed-test", "spacebar-counter"], BeadCounter: ["mantra-jaap-counter", "navkar-mantra-counter", "waheguru-simran-counter", "buddhist-mala-counter"], VerseOfDay: ["bible-verse-of-the-day", "bhagavad-gita-verse-of-the-day"], BellTimer: ["om-chanting-timer", "meditation-bell-timer"], SymbolBoard: ["emoji-keyboard", "math-symbols-keyboard", "ipa-keyboard", "special-characters-keyboard", "currency-symbols-keyboard", "braille-keyboard"], PhoneticTyping: ["english-to-hindi-typing", "english-to-japanese-typing"], LanguageTyping: ["hindi-typing-test", "multilingual-typing-test"], Browse: ["hindu-mantras-with-meaning", "hindu-gods-guide", "bhagavad-gita-chapters-summary", "solah-sanskar-list", "hindu-pilgrimage-guide", "99-names-of-allah", "daily-duas", "salah-rakat-guide", "sikh-gurus-guide", "mool-mantar-meaning", "eightfold-path-guide", "24-tirthankaras-list", "religious-greetings-guide", "place-of-worship-etiquette"] })) for (const id of ids) expect(html(C[K], { id }), id).not.toMatch(JUNK);
}, 60000); });
