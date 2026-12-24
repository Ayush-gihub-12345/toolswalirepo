import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { readIdToken } from "@/lib/admin/token.js";
import { adminEmails, whoIs } from "@/lib/admin/gate.js";
import { CURRENCIES, DEFAULTS, MAX_POPULAR, changes, cleanLink, cleanSettings } from "@/lib/admin/settings.js";
import { MISSES_SHOWN, activity, countMiss, countOpen, dayOf, loadSettings, overview, saveSettings, searchWords } from "@/lib/admin/store.js";
import { adminCall } from "@/lib/admin/api.js";
import { forBrowser, noteId } from "@/lib/admin/site.js";
import { localDb } from "@/lib/cf/local-db.js";
import { codeLabel } from "@/customization/regions/currencies.js";
import { pageRoute } from "@/lib/routing.js";
import { ALIASES } from "@/lib/qubit-tools-alias.js";
import { headingsIn } from "@/lib/qubit-tools-subs.js";
import sitemap from "@/app/sitemap.js";
import { metadata } from "@/app/[lang]/admin/page.jsx";
import fs from "node:fs";

const PROJECT = "bookqubit-app", NOW = Date.UTC(2026, 11, 22, 12);
const b64 = (x) => Buffer.from(typeof x === "string" ? x : JSON.stringify(x)).toString("base64url");
const RSA = { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]) };
let ours, theirs, getKeys;
beforeAll(async () => {
  [ours, theirs] = await Promise.all([crypto.subtle.generateKey(RSA, true, ["sign", "verify"]), crypto.subtle.generateKey(RSA, true, ["sign", "verify"])]);
  const jwk = await crypto.subtle.exportKey("jwk", ours.publicKey);
  getKeys = async () => [{ ...jwk, kid: "k1" }];
});
const good = () => ({ aud: PROJECT, iss: `https://securetoken.google.com/${PROJECT}`, sub: "u1", email: "Owner@Example.com", email_verified: true, iat: NOW / 1000 - 60, auth_time: NOW / 1000 - 60, exp: NOW / 1000 + 3000 });
async function token(claims = {}, { head = { alg: "RS256", kid: "k1" }, key = ours } = {}) {
  const body = `${b64(head)}.${b64({ ...good(), ...claims })}`;
  return `${body}.${Buffer.from(await crypto.subtle.sign(RSA.name, key.privateKey, Buffer.from(body))).toString("base64url")}`;
}
const read = (t) => readIdToken(t, { project: PROJECT, now: NOW, getKeys });

describe("the sign-in token", () => {
  it("is accepted when Google signed it for this project", async () => { expect((await read(await token())).sub).toBe("u1"); });
  it.each([
    ["another project", { aud: "someone-else" }], ["another issuer", { iss: "https://securetoken.google.com/other" }],
    ["one that has run out", { exp: NOW / 1000 - 1 }], ["one with no end", { exp: undefined }], ["one from the future", { iat: NOW / 1000 + 600 }],
    ["nobody in it", { sub: "" }], ["a sign-in time to come", { auth_time: NOW / 1000 + 600 }],
  ])("is refused for %s", async (_, claims) => { expect(await read(await token(claims))).toBeNull(); });
  it("is refused when someone else signed it, or the key is unknown", async () => {
    expect(await read(await token({}, { key: theirs }))).toBeNull();
    expect(await read(await token({}, { head: { alg: "RS256", kid: "k2" } }))).toBeNull();
  });
  it("is refused when it names a weaker way of signing", async () => {
    for (const alg of ["none", "HS256"]) expect(await read(await token({}, { head: { alg, kid: "k1" } }))).toBeNull();
    expect(await read(`${b64({ alg: "none" })}.${b64(good())}.`)).toBeNull();
  });
  it("is refused when its contents were changed after signing", async () => {
    const [h, , s] = (await token()).split(".");
    expect(await read(`${h}.${b64({ ...good(), email: "thief@example.com" })}.${s}`)).toBeNull();
  });
  it("is refused when it is rubbish", async () => { for (const t of ["", null, undefined, "a.b.c", "x", "a.b", "é.é.é", "9".repeat(9000)]) expect(await read(t)).toBeNull(); });
});

describe("who may open the admin pages", () => {
  const ask = async (claims, env, header) => whoIs(new Request("https://x.test/", { headers: header === null ? {} : { authorization: header || `Bearer ${await token(claims)}` } }), env, { now: NOW, getKeys });
  const env = { ADMIN_EMAILS: "other@example.com, owner@example.com" };
  it("lets a listed, confirmed address in, whatever its capitals", async () => { expect(await ask({}, env)).toEqual({ ok: true, email: "owner@example.com" }); });
  it("keeps everyone else out", async () => {
    expect((await ask({ email: "reader@example.com" }, env)).reason).toBe("not-admin");
    expect((await ask({ email: "" }, env)).reason).toBe("not-admin");
    expect((await ask({ email_verified: false }, env)).reason).toBe("not-confirmed");
    expect((await ask({ email_verified: "true" }, env)).reason).toBe("not-confirmed");
    expect((await ask({}, env, null)).reason).toBe("signed-out");
    expect((await ask({}, env, "Bearer nope")).reason).toBe("signed-out");
    expect((await ask({}, env, "Basic b3duZXI6eA==")).reason).toBe("signed-out");
  });
  it("lets nobody in when the setting is missing or empty", async () => { for (const e of [{}, undefined, { ADMIN_EMAILS: "" }, { ADMIN_EMAILS: " , ;*" }]) expect((await ask({}, e)).reason).toBe("not-set-up"); });
  it("reads the list however it is typed", () => { expect(adminEmails({ ADMIN_EMAILS: "A@b.co; c@d.co\n e@f.co,,*" })).toEqual(["a@b.co", "c@d.co", "e@f.co"]); });
  it("does not match part of an address", async () => { expect((await ask({ email: "owner@example.com.evil.test" }, env)).reason).toBe("not-admin"); expect((await ask({ email: "r@example.com" }, env)).reason).toBe("not-admin"); });
});

const kinds = { isTool: (id) => ["merge-pdf", "qr-code", "bmi-calculator"].includes(id), isTheme: (id) => ["bq", "midnight"].includes(id) };
describe("the settings", () => {
  it("fall back to the site as it is", () => { for (const x of [null, undefined, 5, "x", [], {}]) expect(cleanSettings(x, kinds)).toEqual({ ...DEFAULTS, popular: DEFAULTS.popular }); });
  it("drop what does not exist", () => {
    const s = cleanSettings({ off: ["qr-code", "qr-code", "gone", 7], popular: ["bmi-calculator", "gone"], theme: "neon", currency: "XXX", announcement: { on: true, text: "  Hi\n there ", tone: "loud", link: "javascript:alert(1)" }, maintenance: { on: "yes" } }, kinds);
    expect(s).toEqual({ off: ["qr-code"], popular: ["bmi-calculator"], theme: "bq", currency: "auto", announcement: { on: true, text: "Hi there", linkText: "", link: "", tone: "info" }, maintenance: { on: false, text: "" } });
  });
  it("never show an empty announcement", () => { expect(cleanSettings({ announcement: { on: true, text: "  " } }, kinds).announcement.on).toBe(false); });
  it("only link to a page here or an https address", () => {
    expect(cleanLink("/pdf")).toBe("/pdf"); expect(cleanLink("https://example.com/a")).toBe("https://example.com/a");
    for (const bad of ["//evil.test", "/\\evil.test", "http://example.com", "javascript:alert(1)", "data:text/html,x", "https://a:b@evil.test", "pdf", ""]) expect(cleanLink(bad), bad).toBe("");
  });
  it("say what changed in plain words", () => {
    const a = cleanSettings({}, kinds), b = cleanSettings({ off: ["qr-code"], theme: "midnight", currency: "EUR", maintenance: { on: true } }, kinds);
    expect(changes(a, b, (x) => x)).toEqual(["Turned off qr-code", "Paused all tools for maintenance", "Changed the starting theme to midnight", "Changed the starting currency to EUR"]);
    expect(changes(b, a, (x) => x)[0]).toBe("Turned on qr-code"); expect(changes(a, a, (x) => x)).toEqual([]);
  });
  it("offer only currencies that have a name", () => { for (const c of CURRENCIES) expect(codeLabel(c).name, c).not.toBe(c); });
  it("give each announcement its own mark", () => { const n = { text: "a", link: "", tone: "info" }; expect(noteId(n)).toBe(noteId({ ...n })); expect(noteId(n)).not.toBe(noteId({ ...n, text: "b" })); });
});

describe("what is kept", () => {
  let db; beforeEach(() => { db = localDb(":memory:"); });
  it("reads nothing from a new database without failing", async () => { expect(await loadSettings(db)).toBeNull(); });
  it("passes on a real database failure", async () => { await expect(loadSettings({ prepare: () => ({ first: async () => { throw new Error("D1 is down"); } }) })).rejects.toThrow("down"); });
  it("adds up opens by day", async () => {
    const day = 86400000;
    for (const [t, ago, n] of [["merge-pdf", 0, 3], ["qr-code", 0, 1], ["merge-pdf", 6, 2], ["merge-pdf", 7, 4], ["qr-code", 29, 1], ["qr-code", 30, 9]]) for (let i = 0; i < n; i++) await countOpen(db, t, NOW - ago * day);
    const o = await overview(db, 30, NOW);
    expect([o.today, o.week, o.month]).toEqual([4, 6, 11]); expect(o.series).toHaveLength(30); expect(o.series.at(-1)).toEqual({ day: dayOf(NOW), n: 4 });
    expect(o.top).toEqual([{ tool: "merge-pdf", n: 9 }, { tool: "qr-code", n: 2 }]);
  });
  it("keeps the words of a search only after the third time", async () => {
    const saved = () => db.prepare("SELECT id, n, words FROM qt_misses").all().then((r) => r.results);
    for (let i = 1; i < MISSES_SHOWN; i++) await countMiss(db, "passport photo", NOW);
    expect(JSON.stringify(await saved())).not.toContain("passport"); expect((await overview(db, 30, NOW)).misses).toEqual([]);
    await countMiss(db, "passport photo", NOW);
    expect((await overview(db, 30, NOW)).misses).toEqual([{ words: "passport photo", n: 3, last: "2026-12-22" }]);
    await overview(db, 30, NOW + 100 * 86400000); expect(await saved()).toEqual([]);
  });
  it("never counts a search that could be personal", () => {
    for (const s of ["me@example.com", "call 9876543210", "https://a.test", "ab", "", null, "this is a whole sentence about me", "x".repeat(41), "c:\\secret"]) expect(searchWords(s), String(s)).toBe("");
    expect(searchWords("  Passport   PHOTO ")).toBe("passport photo"); expect(searchWords("mp3 cutter")).toBe("mp3 cutter");
  });
  it("lists changes newest first, a page at a time", async () => {
    for (let i = 1; i <= 5; i++) await saveSettings(db, { i }, "owner@example.com", [`Change ${i}`], NOW + i);
    const a = await activity(db, 0, 2); expect(a.items.map((x) => x.what)).toEqual(["Change 5", "Change 4"]); expect(a.more).toBe(true);
    const b = await activity(db, a.items.at(-1).id, 3); expect(b.items.map((x) => x.what)).toEqual(["Change 3", "Change 2", "Change 1"]); expect(b.more).toBe(false);
    expect(await loadSettings(db)).toEqual({ i: 5 });
  });
});

describe("the admin calls", () => {
  let env; beforeEach(() => { env = { DB: localDb(":memory:") }; });
  const post = (body) => adminCall({ method: "POST", body, env, who: "owner@example.com" });
  const get = (view) => adminCall({ method: "GET", view, env, who: "owner@example.com" });
  it("switch a tool off and on, and write it down", async () => {
    expect((await post({ tool: "merge-pdf", on: false })).body.settings.off).toEqual(["merge-pdf"]);
    expect((await post({ tool: "qr-code", on: false })).body.settings.off).toEqual(["merge-pdf", "qr-code"]);
    expect((await post({ tool: "merge-pdf", on: true })).body.settings.off).toEqual(["qr-code"]);
    expect((await get("activity")).body.items.map((x) => x.what)).toEqual(["Turned on Merge PDF", "Turned off QR code generator", "Turned off Merge PDF"]);
    expect((await get("settings")).body.off).toEqual(["qr-code"]);
    expect((await sitemap()).some((x) => x.url.endsWith("/qr-code"))).toBe(false);
    await post({ tool: "qr-code", on: true }); expect((await sitemap()).some((x) => x.url.endsWith("/qr-code"))).toBe(true);
  });
  it("refuse what makes no sense and change nothing", async () => {
    for (const b of [null, "x", { tool: "nope", on: false }, { announcement: { on: true, text: "" } }, { announcement: { on: true, text: "a", link: "javascript:1" } }]) expect((await post(b)).status).toBe(400);
    expect((await get("activity")).body.items).toEqual([]);
  });
  it("ignore keys that are not settings, and note nothing when nothing changed", async () => { expect((await post({ admins: ["x"], off: ["merge-pdf"] })).body.changed).toEqual([]); expect((await get("settings")).body.off).toEqual([]); });
  it("keep to the number of popular tools", async () => { const ids = ["merge-pdf", "split-pdf", "qr-code", "compress-image", "word-counter", "json-formatter", "emi-calculator", "bmi-calculator", "unit-converter"]; expect((await post({ popular: ids })).body.settings.popular).toHaveLength(MAX_POPULAR); await post({ popular: DEFAULTS.popular }); });
  it("say so when there is no database", async () => { expect((await adminCall({ method: "GET", view: "overview", env: {}, who: "o" })).status).toBe(503); expect((await get("nothing")).status).toBe(404); });
});

describe("the site around it", () => {
  it("serves /admin, keeps it out of search and never gives the address away", async () => {
    expect(pageRoute("/admin")).toEqual({ lang: "en", rewrite: "/en/admin" }); expect(pageRoute("/admin/").redirectPath).toBe("/admin");
    expect(metadata.robots).toEqual({ index: false, follow: false }); expect(Object.hasOwn(ALIASES, "admin")).toBe(false);
    expect((await sitemap()).some((x) => /\/admin(\/|$)/.test(x.url))).toBe(false);
  });
  it("leaves switched-off tools out of a category and the search suggestions", () => {
    expect(headingsIn("pdf", ["merge-pdf"]).flatMap((g) => g.tools).some((t) => t.id === "merge-pdf")).toBe(false);
    const b = forBrowser({ ...DEFAULTS, off: ["merge-pdf"] }); expect(b.popular.map((t) => t.id)).not.toContain("merge-pdf"); expect(b.offIn).toEqual({ pdf: 1 });
  });
  it("checks who is asking before every admin call", () => {
    const route = fs.readFileSync("src/app/api/qubit/admin/route.js", "utf8");
    expect(route.indexOf("whoIs(")).toBeGreaterThan(0); expect(route.indexOf("whoIs(")).toBeLessThan(route.indexOf("await adminCall("));
  });
  it("keeps local keys out of the repository", () => { expect(fs.readFileSync(".gitignore", "utf8")).toMatch(/^\.env\*$/m); });
});
