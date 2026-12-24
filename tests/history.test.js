import { beforeEach, describe, expect, it } from "vitest";
import { KEEP, addEntry, byDay, cleanEntry, entryId, nextPath, pairs, skipTool, totals } from "@/lib/history/rules.js";
import { historyCall } from "@/lib/history/api.js";
import { localDb } from "@/lib/cf/local-db.js";
import { signInError } from "@/components/account/sign-in-errors.js";
import { pageRoute } from "@/lib/routing.js";
import sitemap from "@/app/sitemap.js";
import { MARK, pack, unpack } from "@/lib/history/share-link.js";
import * as route from "@/app/api/qubit/history/route.js";

const NOW = new Date(2026, 11, 10, 15).getTime(), DAY = 86400000;
const bmi = (kg, at = NOW) => ({ tool: "bmi-calculator", at, in: [{ l: "Weight", v: String(kg), u: "kg" }, { l: "Height", v: "175" }], out: "22.9", ol: "Your BMI" });

describe("a saved calculation", () => {
  it("keeps the inputs and the answer, and nothing else", () => {
    const e = cleanEntry({ ...bmi(70), uid: "someone", extra: 1, id: "made-up" }, NOW);
    expect(Object.keys(e).sort()).toEqual(["at", "id", "in", "ol", "out", "tool"]);
    expect(e.id).toBe(entryId("bmi-calculator", e.in));
  });
  it("is refused without a tool or without any value", () => {
    for (const bad of [null, 5, {}, { tool: "../x", in: [{ l: "a", v: "1" }] }, { tool: "bmi-calculator", in: [] }, { tool: "bmi-calculator", in: [{ l: "a", v: "" }] }, { tool: "bmi-calculator", in: "x" }]) expect(cleanEntry(bad, NOW)).toBeNull();
  });
  it("cuts long text and says so, and never comes from the future", () => {
    const e = cleanEntry({ tool: "word-counter", at: NOW + DAY, in: [{ l: "Text", v: "x".repeat(9000) }] }, NOW);
    expect(e.in[0]).toEqual({ l: "Text", v: "x".repeat(200), cut: 1 }); expect(e.at).toBe(NOW);
    expect(JSON.stringify(cleanEntry({ tool: "a", in: Array.from({ length: 90 }, () => ({ l: "l", v: "y".repeat(1400) })) }, NOW)).length).toBeLessThan(8000);
  });
  it("shows inputs in short pairs, with the unit beside its number", () => {
    const e = cleanEntry({ tool: "a", in: [{ k: "b", l: "Metric", v: "on" }, { l: "Loan amount", v: "500" }, { l: "Unit for loan amount", v: "k", s: "thousand" }, { l: "Note (optional)", v: "" }, { l: "Round", v: "on" }, { l: "Tax", v: "off" }, { l: "Rate", v: "7", u: "%" }, { l: "Price", v: "3", u: "₹" }] }, NOW);
    expect(pairs(e)).toEqual([{ l: "", v: "Metric" }, { l: "Loan amount", v: "500 thousand" }, { l: "Round", v: "Yes" }, { l: "Rate", v: "7 %" }, { l: "Price", v: "₹3" }]);
  });
  it("is not made for tools that hold secrets or time your typing", () => {
    for (const id of ["password-generator", "password-strength-checker", "hash-generator", "jwt-decoder", "typing-speed-test"]) expect(skipTool(id), id).toBe(true);
    for (const id of ["bmi-calculator", "essay-typing-time-estimator", "flashcard-daily-goal-calculator"]) expect(skipTool(id), id).toBe(false);
  });
});

describe("the list", () => {
  it("has each calculation once, newest first, up to the limit", () => {
    let l = [];
    for (let i = 0; i < KEEP + 20; i++) l = addEntry(l, cleanEntry(bmi(i + 1, NOW - DAY + i), NOW));
    expect(l).toHaveLength(KEEP);
    l = addEntry(l, cleanEntry(bmi(100, NOW), NOW));
    expect(l).toHaveLength(KEEP); expect(l[0].in[0].v).toBe("100");
  });
  it("is grouped by day", () => {
    const l = [bmi(1), bmi(2, NOW - DAY), bmi(3, NOW - 5 * DAY)].map((e) => cleanEntry(e, NOW));
    expect(byDay(l, NOW, "en-GB").map(([d, x]) => [d.replace(",", ""), x.length])).toEqual([["Today", 1], ["Yesterday", 1], ["Saturday 5 December", 1]]);
  });
  it("adds up for the dashboard", () => {
    const l = [bmi(1), bmi(2, NOW - 10 * DAY), { ...bmi(3), tool: "tip-calculator" }].map((e) => cleanEntry(e, NOW)), t = totals(l, NOW);
    expect([t.all, t.week, t.tools, t.top[0].tool, t.top[0].n]).toEqual([3, 2, 2, "bmi-calculator", 2]);
  });
});

describe("the account's history", () => {
  let db;
  beforeEach(() => { db = localDb(":memory:"); });
  const call = (method, uid, body) => historyCall({ method, uid, body, db });
  it("belongs to one person: nobody else sees or deletes it", async () => {
    await call("POST", "ann", { entries: [bmi(70), bmi(71)] }); await call("POST", "ben", { entries: [bmi(70)] });
    const mine = (await call("GET", "ann")).body.entries;
    expect(mine).toHaveLength(2); expect(mine[0]).toMatchObject({ name: "BMI calculator", out: "22.9", ol: "Your BMI" });
    await call("DELETE", "ben", { id: mine[0].id }); await call("DELETE", "ben", { all: true });
    expect((await call("GET", "ann")).body.entries).toHaveLength(2); expect((await call("GET", "ben")).body.entries).toHaveLength(0);
  });
  it("keeps the same calculation once and drops the oldest over the limit", async () => {
    await call("POST", "ann", { entries: [bmi(70, NOW - DAY)] }); await call("POST", "ann", { entries: [bmi(70, NOW - 5)] });
    let l = (await call("GET", "ann")).body.entries; expect(l).toHaveLength(1); expect(l[0].at).toBe(NOW - 5);
    for (let i = 0; i < 7; i++) await call("POST", "ann", { entries: Array.from({ length: 50 }, (_, j) => bmi(1000 + i * 50 + j, NOW - DAY + i * 50 + j)) });
    l = (await call("GET", "ann")).body.entries; expect(l).toHaveLength(KEEP); expect(l[0].in[0].v).toBe("70");
  });
  it("takes only real tools, and leaves the secret ones out", async () => {
    const r = await call("POST", "ann", { entries: [bmi(70), { ...bmi(1), tool: "no-such-tool" }, { ...bmi(1), tool: "password-generator" }, null] });
    expect(r.body.saved).toBe(1);
  });
  it("refuses what it cannot read", async () => {
    expect((await call("POST", "ann", null)).status).toBe(400); expect((await call("POST", "ann", { entries: Array(51).fill(bmi(1)) })).status).toBe(400);
    expect((await call("DELETE", "ann", {})).status).toBe(400); expect((await historyCall({ method: "GET", uid: "a", db: null })).status).toBe(503);
  });
  it("needs a real sign-in", async () => {
    for (const [name, headers] of [["GET", {}], ["GET", { authorization: "Bearer a.b.c" }], ["DELETE", {}], ["POST", {}]]) expect((await route[name](new Request("https://x.test/api/qubit/history", { method: name, headers }))).status, name).toBe(401);
  });
});

describe("the pages", () => {
  it("have short addresses and stay out of the sitemap", async () => {
    const all = (await sitemap()).map((p) => p.url);
    for (const p of ["account", "history", "login"]) { expect(pageRoute(`/${p}`)).toEqual({ lang: "en", rewrite: `/en/qubittools/${p}` }); expect(all.some((u) => u.endsWith(`/${p}`)), p).toBe(false); }
  });
  it("go back only to this site after signing in", () => {
    expect(nextPath("/bmi-calculator?x=1#top")).toBe("/bmi-calculator?x=1#top");
    for (const bad of [null, "", "https://evil.test", "//evil.test", "/\\evil.test", "javascript:alert(1)", "/login", "/login?next=/login", "/a b"]) expect(nextPath(bad), String(bad)).toBe("/account");
  });
  it("say the same for a wrong password and an unknown email", () => {
    expect(new Set(["auth/wrong-password", "auth/user-not-found", "auth/invalid-credential"].map(signInError)).size).toBe(1);
    expect(signInError("auth/popup-closed-by-user")).toBe(""); expect(signInError(undefined)).toMatch(/Try again/);
  });
});

describe("a shared result", () => {
  it("comes out of the link as it went in", async () => {
    const e = cleanEntry({ ...bmi(82), out: "26,8 kg/m² ₹" }, NOW), hash = await pack(e);
    expect(hash).toMatch(/^#r=[\w-]+$/); expect(await unpack(hash)).toEqual({ in: e.in.map(({ l, v }) => ({ l, v })), out: "26,8 kg/m² ₹", ol: "Your BMI" });
  });
  it("is refused when too long, broken or blown up", async () => {
    let noise = ""; for (let i = 0; i < 20000; i++) noise += String.fromCharCode(33 + ((i * 7919) ^ (i >> 3)) % 90 + (i % 251));
    expect(await pack({ in: [{ l: "a", v: noise }] })).toBe("");
    for (const bad of ["", "#x", MARK, `${MARK}!!!`, `${MARK}abcd`, null]) expect(await unpack(bad), String(bad)).toBeNull();
    const zip = async (t) => MARK + Buffer.from(await new Response(new Blob([t]).stream().pipeThrough(new CompressionStream("deflate-raw"))).arrayBuffer()).toString("base64url");
    expect(await unpack(await zip(JSON.stringify([[["a", "x".repeat(4e6), 0]]])))).toBeNull();
    for (const t of ["{}", "[1]", "[[]]", '[[["a",5]]]']) expect(await unpack(await zip(t)), t).toBeNull();
  });
});
