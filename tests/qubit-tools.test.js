import { describe, it, expect, beforeEach } from "vitest";
import { makeZip, crc32 } from "@/lib/qubit/zip.js";
import { parseRanges } from "@/lib/qubit/ranges.js";
import { textStats, convertCase, lineOps, formatMinutes } from "@/lib/qubit/text-ops.js";
import { b64Encode, b64Decode, urlEncode, urlDecode, formatJson, minifyJson } from "@/lib/qubit/encode.js";
import { makePassword, entropyBits, randomInt } from "@/lib/qubit/password.js";
import { targetSize, formatBytes, swapExt } from "@/lib/qubit/image-math.js";
import { QUBIT_TOOLS, TOOL_CATEGORIES, SUB_CATEGORIES, subsIn, toolById, toolsIn, searchTools } from "@/lib/qubit-tools.js";

describe("registry", () => {
  it("has 2649 tools with unique ids in known categories", () => {
    expect(QUBIT_TOOLS).toHaveLength(2649);
    expect(new Set(QUBIT_TOOLS.map((t) => t.id)).size).toBe(2649);
    const cats = new Set(TOOL_CATEGORIES.map((c) => c.id));
    for (const t of QUBIT_TOOLS) expect(cats.has(t.cat)).toBe(true);
    expect(toolsIn("pdf")).toHaveLength(25);
    expect(toolsIn("statistics")).toHaveLength(79);
    expect(toolsIn("csv")).toHaveLength(18);
    expect(toolsIn("network")).toHaveLength(17);
    expect(toolsIn("code")).toHaveLength(1);
    expect(toolsIn("finance")).toHaveLength(78);
    expect(toolsIn("youtube")).toHaveLength(133);
    expect(toolsIn("gaming")).toHaveLength(71);
    expect(QUBIT_TOOLS.some((t) => /movie|tmdb|tv show/i.test(t.name))).toBe(false);
    expect(toolsIn("conversion")).toHaveLength(32);
    expect(toolsIn("calendars")).toHaveLength(9);
    expect(toolsIn("islamic")).toHaveLength(9);
    expect(toolsIn("tarot")).toHaveLength(121);
    expect(toolsIn("palmistry")).toHaveLength(22);
    expect(toolsIn("css")).toHaveLength(13);
    expect(toolsIn("audio")).toHaveLength(22);
    expect(toolsIn("music")).toHaveLength(7);
    expect(toolsIn("sleep")).toHaveLength(7);
    expect(toolsIn("excel")).toHaveLength(30);
    expect(toolsIn("word")).toHaveLength(20);
    expect(toolsIn("powerpoint")).toHaveLength(19);
    expect(toolsIn("files")).toHaveLength(23);
    expect(toolsIn("data")).toHaveLength(14);
    expect(toolsIn("video")).toHaveLength(25);
    expect(toolsIn("image")).toHaveLength(33);
    expect(toolsIn("simulators")).toHaveLength(34);
    expect(toolsIn("moon")).toHaveLength(40);
    expect(toolsIn("land-units")).toHaveLength(108);
    expect(toolsIn("virtual-lab")).toHaveLength(20);
    expect(toolById("merge-pdf").name).toBe("Merge PDF");
    expect(toolById("nope")).toBeNull();
  });
  it("searches names, text and keywords", () => {
    expect(searchTools("merge").map((t) => t.id)).toContain("merge-pdf");
    expect(searchTools("jpeg").map((t) => t.id)).toContain("convert-image");
    expect(searchTools("")).toHaveLength(2649);
    expect(searchTools("fast.com").map((t) => t.id)).toContain("speed-test");
    expect(searchTools("nslookup").map((t) => t.id)).toContain("dns-lookup");
    expect(searchTools("zzzz")).toHaveLength(0);
  });
});

describe("zip", () => {
  it("crc32 matches the known value", () => {
    expect(crc32(new TextEncoder().encode("123456789"))).toBe(0xcbf43926);
  });
  it("writes a readable archive structure", () => {
    const z = makeZip([{ name: "a.txt", data: new TextEncoder().encode("hello") }, { name: "b.txt", data: new TextEncoder().encode("world!") }]);
    const dv = new DataView(z.buffer);
    expect(dv.getUint32(0, true)).toBe(0x04034b50);
    const end = z.length - 22;
    expect(dv.getUint32(end, true)).toBe(0x06054b50);
    expect(dv.getUint16(end + 10, true)).toBe(2);
    const cdOffset = dv.getUint32(end + 16, true);
    expect(dv.getUint32(cdOffset, true)).toBe(0x02014b50);
  });
});

describe("page ranges", () => {
  it("parses lists, ranges and open ends", () => {
    expect(parseRanges("1-3, 5", 10)).toEqual([0, 1, 2, 4]);
    expect(parseRanges("8-", 10)).toEqual([7, 8, 9]);
    expect(parseRanges("-2", 10)).toEqual([0, 1]);
    expect(parseRanges("2,2,1", 10)).toEqual([1, 0]);
    expect(parseRanges("5-99", 7)).toEqual([4, 5, 6]);
  });
  it("rejects bad input", () => {
    expect(() => parseRanges("", 5)).toThrow();
    expect(() => parseRanges("abc", 5)).toThrow();
    expect(() => parseRanges("3 4", 5)).toThrow();
    expect(() => parseRanges("9", 5)).toThrow(/past the last/);
    expect(() => parseRanges("4-2", 5)).toThrow(/backwards/);
    expect(() => parseRanges("0", 5)).toThrow();
  });
});

describe("text ops", () => {
  it("counts", () => {
    const s = textStats("Hello world. This is a test!\n\nNew paragraph");
    expect(s.words).toBe(8);
    expect(s.sentences).toBe(3);
    expect(s.paragraphs).toBe(2);
    expect(textStats("").words).toBe(0);
    expect(formatMinutes(0.5)).toBe("30 sec");
    expect(formatMinutes(2)).toBe("2 min");
  });
  it("converts case", () => {
    expect(convertCase("hello big World", "title")).toBe("Hello Big World");
    expect(convertCase("hello. how are you? fine", "sentence")).toBe("Hello. How are you? Fine");
    expect(convertCase("Hello big world", "camel")).toBe("helloBigWorld");
    expect(convertCase("hello-big_world", "pascal")).toBe("HelloBigWorld");
    expect(convertCase("helloBigWorld", "snake")).toBe("hello_big_world");
    expect(convertCase("Hello Big World", "kebab")).toBe("hello-big-world");
    expect(convertCase("hello big", "constant")).toBe("HELLO_BIG");
    expect(convertCase("abcd", "alternate")).toBe("aBcD");
  });
  it("sorts and dedupes lines", () => {
    const r = lineOps("b\na\nB\n\na\n", { sort: "az", dedupe: true, removeEmpty: true, ignoreCase: true });
    expect(r.text).toBe("a\nb");
    expect(r.before).toBe(6);
    expect(lineOps("1\n2\n3", { reverse: true }).text).toBe("3\n2\n1");
    expect(lineOps("a10\na2", { sort: "az" }).text).toBe("a2\na10");
  });
});

describe("encoding", () => {
  it("roundtrips unicode Base64", () => {
    const s = "नमस्ते 📚 café";
    expect(b64Decode(b64Encode(s))).toBe(s);
    expect(b64Encode("hi")).toBe("aGk=");
    expect(b64Decode("aGk")).toBe("hi");
    expect(() => b64Decode("***")).toThrow();
  });
  it("encodes URLs", () => {
    expect(urlEncode("a b&c")).toBe("a%20b%26c");
    expect(urlDecode("a%20b%26c")).toBe("a b&c");
    expect(() => urlDecode("%E0%A4%A")).toThrow();
  });
  it("formats and reports JSON errors", () => {
    expect(formatJson('{"a":[1,2]}', 2).text).toBe('{\n  "a": [\n    1,\n    2\n  ]\n}');
    expect(minifyJson('{ "a": 1 }').text).toBe('{"a":1}');
    const bad = formatJson('{\n  "a": 1,\n}');
    expect(bad.ok).toBe(false);
    expect(formatJson("").ok).toBe(false);
  });
});

describe("password", () => {
  it("uses every chosen kind and the right length", () => {
    for (let i = 0; i < 50; i++) {
      const p = makePassword({ length: 12, symbols: true });
      expect(p).toHaveLength(12);
      expect(p).toMatch(/[a-z]/); expect(p).toMatch(/[A-Z]/); expect(p).toMatch(/[0-9]/); expect(p).toMatch(/[^a-zA-Z0-9]/);
    }
    expect(makePassword({ length: 20, lower: false, upper: false, symbols: false })).toMatch(/^[0-9]{20}$/);
    expect(makePassword({ length: 200 })).toHaveLength(128);
  });
  it("avoids look-alike characters and needs a pool", () => {
    for (let i = 0; i < 30; i++) expect(makePassword({ length: 40, avoidAmbiguous: true, symbols: false })).not.toMatch(/[O0oIl1]/);
    expect(() => makePassword({ lower: false, upper: false, digits: false, symbols: false })).toThrow();
  });
  it("randomInt stays in range; entropy grows with length", () => {
    for (let i = 0; i < 200; i++) { const n = randomInt(7); expect(n).toBeGreaterThanOrEqual(0); expect(n).toBeLessThan(7); }
    expect(entropyBits({ length: 20 })).toBeGreaterThan(entropyBits({ length: 10 }));
  });
});

describe("image math", () => {
  it("computes sizes", () => {
    expect(targetSize(1000, 500, { mode: "percent", percent: 50 })).toEqual({ width: 500, height: 250 });
    expect(targetSize(1000, 500, { mode: "pixels", width: 200 })).toEqual({ width: 200, height: 100 });
    expect(targetSize(1000, 500, { mode: "pixels", height: 100 })).toEqual({ width: 200, height: 100 });
    expect(targetSize(1000, 500, { mode: "pixels", width: 300, height: 300 })).toEqual({ width: 300, height: 150 });
    expect(targetSize(1000, 500, { mode: "pixels", width: 300, height: 300, keepRatio: false })).toEqual({ width: 300, height: 300 });
  });
  it("formats bytes and names", () => {
    expect(formatBytes(512)).toBe("512 B");
    expect(formatBytes(2048)).toBe("2.0 KB");
    expect(formatBytes(5 * 1048576)).toBe("5.00 MB");
    expect(swapExt("photo.final.png", "jpg")).toBe("photo.final.jpg");
  });
});

describe("json error text", () => {
  it("reports the position once, not twice", () => {
    const r = formatJson('{"a":1,}');
    expect(r.ok).toBe(false);
    expect(r.error).not.toMatch(/position|line \d+ column/);
    expect(r.line).toBe(1);
    expect(r.column).toBeGreaterThan(0);
  });
});

import { packText, unpackText, encryptCode, decryptCode, packSecure, unpackSecure, makePin, validPin, roomId, validPassword, iceWithRelay, cameraMessage, STUN_SERVERS, chunkRanges, parseMessage, safeName, formatSpeed, formatEta } from "@/lib/qubit/p2p.js";

describe("p2p helpers", () => {
  const sdp = "v=0\r\no=- 123 2 IN IP4 127.0.0.1\r\ns=-\r\nt=0 0\r\na=group:BUNDLE 0\r\nm=application 9 UDP/DTLS/SCTP webrtc-datachannel\r\n".repeat(8);
  it("encrypts and decrypts a code with the password", async () => {
    const code = await encryptCode("hello offer", "correct horse");
    expect(code).toMatch(/^2\.[A-Za-z0-9_-]+$/);
    expect(code).not.toContain("hello");
    expect(await decryptCode(code, "correct horse")).toBe("hello offer");
    expect(await decryptCode(` ${code.slice(0, 20)}\n${code.slice(20)} `, "correct horse")).toBe("hello offer"); // tolerates pasted line breaks
    expect(await encryptCode("hello offer", "correct horse")).not.toBe(code); // fresh salt and iv every time
  });
  it("rejects a wrong password and a tampered code", async () => {
    const code = await encryptCode("secret", "password1");
    await expect(decryptCode(code, "password2")).rejects.toThrow("Wrong password or damaged code");
    const flipped = code.slice(0, -3) + (code.at(-3) === "A" ? "B" : "A") + code.slice(-2);
    await expect(decryptCode(flipped, "password1")).rejects.toThrow("Wrong password or damaged code");
    await expect(decryptCode("2.AAAA", "password1")).rejects.toThrow("Wrong password or damaged code");
    await expect(decryptCode(code, "")).rejects.toThrow(/Enter the password/);
  });
  it("rejects old and junk codes with a clear message", async () => {
    await expect(decryptCode("1.AAAA", "password1")).rejects.toThrow(/older version/);
    await expect(decryptCode("", "password1")).rejects.toThrow(/not a valid code/);
    await expect(decryptCode("hello world", "password1")).rejects.toThrow(/not a valid code/);
  });
  it("refuses short passwords when making a code", async () => {
    expect(validPassword("12345")).toBe(false);
    expect(validPassword("123456")).toBe(true);
    await expect(encryptCode("x", "12345")).rejects.toThrow(/at least 6/);
  });
  it("packs a connection description behind the password", async () => {
    const sdp = "v=0\r\no=- 123 2 IN IP4 127.0.0.1\r\ns=-\r\nt=0 0\r\na=group:BUNDLE 0\r\nm=application 9 UDP/DTLS/SCTP webrtc-datachannel\r\n".repeat(8);
    const code = await packSecure({ type: "offer", sdp }, "pass-word");
    expect(code.length).toBeLessThan(sdp.length);
    expect(await unpackSecure(code, "pass-word")).toEqual({ type: "offer", sdp });
    expect((await unpackSecure(await packSecure({ type: "answer", sdp: "x" }, "pass-word"), "pass-word")).type).toBe("answer");
    await expect(unpackSecure(code, "other-pass")).rejects.toThrow("Wrong password or damaged code");
    const notDesc = await encryptCode(JSON.stringify({ hi: 1 }), "pass-word");
    await expect(unpackSecure(notDesc, "pass-word")).rejects.toThrow("Wrong password or damaged code");
  });
  it("makes 6-digit codes and hides them behind a hash", async () => {
    for (let k = 0; k < 50; k++) expect(makePin()).toMatch(/^\d{6}$/);
    expect(makePin(() => new Uint32Array([7]))).toBe("000007");
    let calls = 0;
    expect(makePin(() => new Uint32Array([calls++ === 0 ? 4294900000 : 123456]))).toBe("123456"); // biased tail is skipped
    expect(validPin("123456")).toBe(true);
    for (const bad of ["12345", "1234567", "12345a", "", " 123456", null]) expect(validPin(bad)).toBe(false);
    expect(await roomId("123456")).toMatch(/^[0-9a-f]{64}$/);
    expect(await roomId("123456")).toBe(await roomId("123456"));
    expect(await roomId("123456")).not.toBe(await roomId("123457"));
    expect(await roomId("123456")).not.toContain("123456");
  });
  it("adds relay servers only when they carry credentials, and skips port 53", () => {
    const answer = { iceServers: [
      { urls: ["stun:stun.cloudflare.com:3478", "stun:stun.cloudflare.com:53"] },
      { urls: ["turn:turn.cloudflare.com:3478?transport=udp", "turn:turn.cloudflare.com:53?transport=udp", "turns:turn.cloudflare.com:443?transport=tcp"], username: "u", credential: "c" },
    ] };
    const r = iceWithRelay(answer);
    expect(r.relay).toBe(true);
    expect(r.servers[0]).toEqual(STUN_SERVERS[0]);
    expect(r.servers.at(-1)).toEqual({ urls: ["turn:turn.cloudflare.com:3478?transport=udp", "turns:turn.cloudflare.com:443?transport=tcp"], username: "u", credential: "c" });
    expect(JSON.stringify(r.servers)).not.toContain(":53");
    const bad = iceWithRelay({ iceServers: [{ urls: ["turn:x.example:3478"] }, { urls: "javascript:alert(1)" }, null, 7] });
    expect(bad).toEqual({ servers: STUN_SERVERS, relay: false });
    expect(iceWithRelay(undefined)).toEqual({ servers: STUN_SERVERS, relay: false });
    expect(iceWithRelay([{ urls: "turn:t.example:3478", username: "a", credential: "b" }]).relay).toBe(true);
  });
  it("explains camera problems", () => {
    expect(cameraMessage({ name: "NotAllowedError" })).toMatch(/blocked/);
    expect(cameraMessage({ name: "NotFoundError" })).toMatch(/No camera/);
    expect(cameraMessage({ name: "NotReadableError" })).toMatch(/busy/);
    expect(cameraMessage(null, false)).toMatch(/https/);
    expect(cameraMessage(new Error("x"))).toMatch(/Could not start/);
  });
  it("splits sizes into chunks", () => {
    expect(chunkRanges(0)).toEqual([]);
    expect(chunkRanges(10, 4)).toEqual([[0, 4], [4, 8], [8, 10]]);
    expect(chunkRanges(8, 4)).toEqual([[0, 4], [4, 8]]);
  });
  it("parses only the messages it expects", () => {
    expect(parseMessage('{"t":"meta","files":[{"name":"a.txt","size":3,"type":"text/plain"}]}').files[0].size).toBe(3);
    expect(parseMessage('{"t":"accept"}')).toEqual({ t: "accept" });
    expect(parseMessage('{"t":"start","i":2}')).toEqual({ t: "start", i: 2 });
    expect(parseMessage('{"t":"evil"}')).toBeNull();
    expect(parseMessage("nope")).toBeNull();
    expect(parseMessage(new ArrayBuffer(4))).toBeNull();
  });
  it("cleans file names and formats rates", () => {
    expect(safeName("../a/b:c?.txt")).toBe(".._a_b_c_.txt");
    expect(safeName("")).toBe("file");
    expect(formatSpeed(2 * 1048576)).toBe("2.0 MB/s");
    expect(formatSpeed(0)).toBe("");
    expect(formatEta(5)).toBe("5 sec left");
    expect(formatEta(125)).toBe("2 min 5 sec left");
  });
});

import { normalizeUrl, validAlias, makeCode, addLink, removeLink, listLinks, readStore, writeStore, parseHash, hostOf, MAX_LINKS } from "@/lib/qubit/shortlinks.js";

describe("short links", () => {
  it("normalizes addresses and rejects unsafe ones", () => {
    expect(normalizeUrl("example.com/a?b=1")).toBe("https://example.com/a?b=1");
    expect(normalizeUrl("  http://example.com  ")).toBe("http://example.com/");
    expect(normalizeUrl("localhost:3000/x")).toBe("https://localhost:3000/x");
    for (const bad of ["", "javascript:alert(1)", "data:text/html,hi", "ftp://x.com", "not a url", "nodots", "http://", "//"]) expect(normalizeUrl(bad)).toBeNull();
  });
  it("validates aliases", () => {
    expect(validAlias("my-link_1")).toBe(true);
    for (const bad of ["ab", "has space", "a/b", "x".repeat(33), ""]) expect(validAlias(bad)).toBe(false);
  });
  it("makes unique codes", () => {
    const taken = { aaaaaa: 1 };
    let i = 0;
    const code = makeCode(taken, 6, () => (i++ < 6 ? 0 : 1));
    expect(code).toHaveLength(6);
    expect(code in taken).toBe(false);
  });
  it("adds, reuses, aliases and removes", () => {
    let r = addLink({}, "example.com", "", 1);
    expect(r.code).toHaveLength(6);
    const again = addLink(r.store, "https://example.com/", "", 2);
    expect(again.code).toBe(r.code);
    const named = addLink(r.store, "example.org", "docs", 3);
    expect(named.code).toBe("docs");
    expect(addLink(named.store, "example.net", "docs").error).toMatch(/already used/);
    expect(addLink({}, "nope").error).toMatch(/web address/);
    expect(addLink({}, "example.com", "a").error).toMatch(/3 to 32/);
    expect(listLinks(named.store).map((l) => l.code)[0]).toBe("docs");
    expect(Object.keys(removeLink(named.store, "docs"))).toEqual([r.code]);
  });
  it("caps the number of links", () => {
    const store = {};
    for (let i = 0; i < MAX_LINKS; i++) store["c" + String(i).padStart(5, "0")] = { u: "https://e.com/" + i, t: i, n: 0 };
    expect(addLink(store, "example.com/new").error).toMatch(/Delete some/);
  });
  it("reads and writes storage safely", () => {
    const mem = { d: {}, getItem(k) { return this.d[k] ?? null; }, setItem(k, v) { this.d[k] = v; } };
    expect(readStore(mem)).toEqual({});
    mem.d["qt-short-v1"] = "{not json";
    expect(readStore(mem)).toEqual({});
    expect(writeStore(mem, { abc: { u: "https://a.com/", t: 1, n: 0 } })).toBe(true);
    expect(readStore(mem).abc.u).toBe("https://a.com/");
    expect(writeStore({ setItem() { throw new Error("full"); } }, {})).toBe(false);
  });
  it("parses link hashes and hosts", () => {
    expect(parseHash("#c=abc123")).toEqual({ kind: "code", value: "abc123" });
    expect(parseHash("#u=xyz")).toEqual({ kind: "packed", value: "xyz" });
    expect(parseHash("")).toBeNull();
    expect(hostOf("https://sub.example.com/a")).toBe("sub.example.com");
  });
  it("packs an address into a portable link and back", async () => {
    const url = "https://example.com/some/long/path?query=" + "x".repeat(300);
    const packed = await packText(url);
    expect(packed).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(packed.length).toBeLessThan(url.length);
    expect(await unpackText(packed)).toBe(url);
    await expect(unpackText("!!!")).rejects.toThrow(/damaged/);
    await expect(unpackText("AAAA")).rejects.toThrow(/damaged/);
  });
});

import { ROOM_TTL_MS, createRoom, joinRoom, postAnswer, pollRoom, closeRoom, allow, over, validBlob, forgetSchema } from "@/lib/qubit/rooms.js";

let DatabaseSync = null;
try { ({ DatabaseSync } = await import("node:sqlite")); } catch { /* older Node: the room tests are skipped */ }

// A D1-shaped wrapper over an in-memory SQLite database.
function fakeD1() {
  const sql = new DatabaseSync(":memory:");
  return {
    prepare: (q) => ({
      run: async () => ({ meta: { changes: sql.prepare(q).run().changes } }),
      bind: (...a) => ({ run: async () => ({ meta: { changes: sql.prepare(q).run(...a).changes } }), first: async () => sql.prepare(q).get(...a) ?? null }),
    }),
  };
}
const R = "a".repeat(64);
const R2 = "b".repeat(64);
const blob = (c) => "2." + c.repeat(40);

describe.skipIf(!DatabaseSync)("send-files meeting point", () => {
  let db;
  beforeEach(() => {
    forgetSchema();
    db = fakeD1();
  });
  it("lets the sender and receiver swap locked blobs", async () => {
    const made = await createRoom(db, { room: R, offer: blob("A") }, 1000, "1".repeat(32));
    expect(made).toEqual({ token: "1".repeat(32) });
    expect(await pollRoom(db, { room: R, token: "1".repeat(32) }, 2000)).toEqual({ joined: false, answer: null, expiresAt: 1000 + ROOM_TTL_MS });
    const joined = await joinRoom(db, { room: R }, 3000, "2".repeat(32));
    expect(joined).toEqual({ offer: blob("A"), joinToken: "2".repeat(32) });
    expect((await pollRoom(db, { room: R, token: "1".repeat(32) }, 3500)).joined).toBe(true);
    expect(await postAnswer(db, { room: R, joinToken: "2".repeat(32), answer: blob("B") }, 4000)).toBe(true);
    expect((await pollRoom(db, { room: R, token: "1".repeat(32) }, 4500)).answer).toBe(blob("B"));
    expect(await closeRoom(db, { room: R, token: "1".repeat(32) })).toBe(true);
    expect(await pollRoom(db, { room: R, token: "1".repeat(32) }, 5000)).toBeNull();
  });
  it("is single use and refuses strangers", async () => {
    await createRoom(db, { room: R, offer: blob("A") }, 1000, "1".repeat(32));
    expect(await joinRoom(db, { room: R }, 2000, "2".repeat(32))).not.toBeNull();
    expect(await joinRoom(db, { room: R }, 2100, "3".repeat(32))).toBeNull(); // second visitor
    expect(await postAnswer(db, { room: R, joinToken: "3".repeat(32), answer: blob("X") }, 2200)).toBe(false);
    expect(await postAnswer(db, { room: R, joinToken: "2".repeat(32), answer: blob("B") }, 2300)).toBe(true);
    expect(await postAnswer(db, { room: R, joinToken: "2".repeat(32), answer: blob("C") }, 2400)).toBe(false); // answer is written once
    expect(await pollRoom(db, { room: R, token: "9".repeat(32) }, 2500)).toBeNull(); // wrong sender token
    expect(await closeRoom(db, { room: R, token: "9".repeat(32) })).toBe(false);
    expect(await joinRoom(db, { room: R2 }, 2600)).toBeNull(); // unknown code
  });
  it("expires after ten minutes and frees the code", async () => {
    await createRoom(db, { room: R, offer: blob("A") }, 1000, "1".repeat(32));
    expect(await joinRoom(db, { room: R }, 1000 + ROOM_TTL_MS + 1)).toBeNull();
    expect(await pollRoom(db, { room: R, token: "1".repeat(32) }, 1000 + ROOM_TTL_MS + 1)).toBeNull();
    expect(await createRoom(db, { room: R, offer: blob("A") }, 1000 + 2 * ROOM_TTL_MS, "4".repeat(32))).toEqual({ token: "4".repeat(32) });
  });
  it("reports a taken code and rejects malformed input", async () => {
    await createRoom(db, { room: R, offer: blob("A") }, 1000);
    expect(await createRoom(db, { room: R, offer: blob("B") }, 1100)).toEqual({ error: "taken" });
    expect(await createRoom(db, { room: "nope", offer: blob("A") })).toEqual({ error: "bad" });
    expect(await createRoom(db, { room: R2, offer: "plain text" })).toEqual({ error: "bad" });
    expect(await createRoom(db, { room: R2, offer: "2." + "A".repeat(13000) })).toEqual({ error: "bad" });
    expect(validBlob(blob("A"))).toBe(true);
    expect(validBlob("1.AAAAAAAAAAAAAAAAAAAAAAAAAAAA")).toBe(false);
  });
});

describe("rate limit", () => {
  it("allows a few hits per window", () => {
    const m = new Map();
    expect([1, 2, 3, 4].map((t) => allow(m, "ip", 3, 1000, t))).toEqual([true, true, true, false]);
    expect(allow(m, "ip", 3, 1000, 1550)).toBe(true); // old hits fell out of the window
    expect(allow(m, "other", 3, 1000, 5)).toBe(true);
    const full = new Map();
    expect(over(full, "x", 2, 1000, 0)).toBe(false);
    allow(full, "x", 2, 1000, 0); allow(full, "x", 2, 1000, 1);
    expect(over(full, "x", 2, 1000, 2)).toBe(true);
    expect(over(full, "x", 2, 1000, 2000)).toBe(false);
  });
});

describe("sub-categories", () => {
  it("every group sits in a known kind and every tool's group exists in its own kind", () => {
    for (const x of SUB_CATEGORIES) expect(TOOL_CATEGORIES.some((c) => c.id === x.cat), x.id).toBe(true);
    for (const t of QUBIT_TOOLS.filter((t) => t.sub)) expect(SUB_CATEGORIES.some((x) => x.id === t.sub && x.cat === t.cat), t.id).toBe(true);
  });
  it("gathers the 34 simulators in nine groups of their own", () => {
    expect(subsIn("simulators").map((x) => x.id)).toEqual(["sim-chance", "sim-physics", "sim-money", "sim-cs", "sim-bench-mech", "sim-bench-optics", "sim-bench-elec", "sim-bench-chem", "sim-bench-bio"]);
    expect(subsIn("simulators").map((x) => QUBIT_TOOLS.filter((t) => t.sub === x.id).length)).toEqual([4, 4, 3, 3, 5, 4, 4, 4, 3]);
    expect(toolById("cpu-scheduling-simulator")?.cat).toBe("simulators");
  });
  it("puts all 39 probability and odds tools in one group under Statistics", () => {
    expect(subsIn("statistics").map((x) => x.id)).toEqual(["probability", "distributions"]);
    expect(QUBIT_TOOLS.filter((t) => t.sub === "probability")).toHaveLength(39);
    for (const id of ["birthday-paradox-calculator", "lottery-calculator", "roulette-payout-calculator", "accuracy-calculator", "two-envelopes-paradox-calculator"]) expect(toolById(id)?.sub, id).toBe("probability");
  });
  it("puts all 34 distribution and plot tools in their own group under Statistics", () => {
    expect(QUBIT_TOOLS.filter((t) => t.sub === "distributions")).toHaveLength(34);
    for (const id of ["normal-distribution-calculator", "histogram-calculator", "chi-square-calculator", "box-plot-calculator", "weibull-distribution-calculator"]) expect(toolById(id)?.sub, id).toBe("distributions");
  });
});
