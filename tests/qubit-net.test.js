import { describe, it, expect } from "vitest";
import { parseIPv4, ipv4ToString, subnetInfo, splitSubnet, rangeToCidrs, parseIPv6, compressIPv6, expandIPv6, reverseName, ipConvert, parseMac, formatMac, macFlags, randomMac, toBytes, toBitsPerSecond, formatDuration, transferSeconds, speedRows, mbps, pingStats, pingQuality, classifyCandidates, connectionVerdict, parseUrl, buildQuery, withQuery, parseUserAgent, searchPorts, searchStatus, statusGroup, cleanHostname, ipKind } from "@/lib/qubit/net.js";
import { PORTS, HTTP_STATUS } from "@/lib/qubit/net-data.js";

describe("ipv4 and subnets", () => {
  it("parses strictly", () => {
    expect(parseIPv4("192.168.1.10")).toBe(3232235786);
    expect(ipv4ToString(3232235786)).toBe("192.168.1.10");
    for (const bad of ["", "1.2.3", "256.1.1.1", "1.2.3.4.5", "a.b.c.d", "1.2.3.-4"]) expect(parseIPv4(bad)).toBeNull();
  });
  it("calculates a /24", () => {
    const r = subnetInfo("192.168.1.10/24");
    expect(r).toMatchObject({ network: "192.168.1.0", broadcast: "192.168.1.255", first: "192.168.1.1", last: "192.168.1.254", hosts: 254, mask: "255.255.255.0", wildcard: "0.0.0.255", cidr: "192.168.1.0/24", class: "C", kind: "Private" });
    expect(r.maskBinary).toBe("11111111.11111111.11111111.00000000");
  });
  it("handles odd sizes and mask notation", () => {
    expect(subnetInfo("10.1.2.3/30")).toMatchObject({ network: "10.1.2.0", first: "10.1.2.1", last: "10.1.2.2", hosts: 2 });
    expect(subnetInfo("10.0.0.0/31")).toMatchObject({ hosts: 2, first: "10.0.0.0", last: "10.0.0.1" });
    expect(subnetInfo("8.8.8.8/32")).toMatchObject({ hosts: 1, first: "8.8.8.8", last: "8.8.8.8", kind: "Public" });
    expect(subnetInfo("0.0.0.0/0")).toMatchObject({ hosts: 4294967294, network: "0.0.0.0", broadcast: "255.255.255.255" });
    expect(subnetInfo("172.16.5.9 255.255.240.0")).toMatchObject({ prefix: 20, network: "172.16.0.0" });
  });
  it("explains bad input", () => {
    expect(subnetInfo("").error).toBe("");
    expect(subnetInfo("10.0.0.1").error).toMatch(/prefix/);
    expect(subnetInfo("10.0.0.1/33").error).toMatch(/0 to 32/);
    expect(subnetInfo("999.0.0.1/8").error).toMatch(/valid IPv4/);
    expect(subnetInfo("10.0.0.1 255.0.255.0").error).toMatch(/mask/);
  });
  it("classifies addresses", () => {
    expect(ipKind(parseIPv4("100.64.0.1"))).toMatch(/carrier/);
    expect(ipKind(parseIPv4("127.0.0.1"))).toBe("Loopback");
    expect(ipKind(parseIPv4("169.254.1.1"))).toBe("Link-local");
    expect(ipKind(parseIPv4("172.31.0.1"))).toBe("Private");
    expect(ipKind(parseIPv4("172.32.0.1"))).toBe("Public");
  });
  it("splits a network", () => {
    const r = splitSubnet("192.168.0.0/24", 26);
    expect(r.list.map((x) => x.cidr)).toEqual(["192.168.0.0/26", "192.168.0.64/26", "192.168.0.128/26", "192.168.0.192/26"]);
    expect(splitSubnet("10.0.0.0/8", 20).error).toMatch(/more than 256/);
    expect(splitSubnet("10.0.0.0/24", 24).error).toMatch(/longer/);
  });
  it("turns a range into CIDR blocks", () => {
    expect(rangeToCidrs("192.168.1.0", "192.168.1.255").list).toEqual(["192.168.1.0/24"]);
    expect(rangeToCidrs("10.0.0.5", "10.0.0.10").list).toEqual(["10.0.0.5/32", "10.0.0.6/31", "10.0.0.8/31", "10.0.0.10/32"]);
    expect(rangeToCidrs("10.0.0.9", "10.0.0.1").total).toBe(9); // swapped ends are fixed
    expect(rangeToCidrs("0.0.0.0", "255.255.255.255").list).toEqual(["0.0.0.0/0"]);
    expect(rangeToCidrs("1.1.1.1", "x").error).toBeTruthy();
  });
});

describe("ipv6 and conversion", () => {
  it("parses and compresses", () => {
    expect(expandIPv6(parseIPv6("2001:db8::1"))).toBe("2001:0db8:0000:0000:0000:0000:0000:0001");
    expect(compressIPv6(parseIPv6("2001:0db8:0000:0000:0000:0000:0000:0001"))).toBe("2001:db8::1");
    expect(compressIPv6(parseIPv6("::"))).toBe("::");
    expect(compressIPv6(parseIPv6("1:0:0:2:0:0:0:3"))).toBe("1:0:0:2::3"); // longest run wins
    expect(compressIPv6(parseIPv6("1:0:2:3:4:5:6:7"))).toBe("1:0:2:3:4:5:6:7"); // a single zero is not compressed
    expect(parseIPv6("::ffff:192.0.2.1")).toEqual([0, 0, 0, 0, 0, 0xffff, 0xc000, 0x201]);
    for (const bad of ["12345::", "1::2::3", "1:2:3", "g::1", ":::", "1.2.3.4"]) expect(parseIPv6(bad)).toBeNull();
  });
  it("makes reverse names", () => {
    expect(reverseName("192.0.2.5")).toBe("5.2.0.192.in-addr.arpa");
    expect(reverseName("2001:db8::1")).toBe("1.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.8.b.d.0.1.0.0.2.ip6.arpa");
    expect(reverseName("nope")).toBe("");
  });
  it("converts every spelling", () => {
    expect(ipConvert("192.168.1.1")).toMatchObject({ kind: "IPv4", decimal: "3232235777", hex: "0xc0a80101", type: "Private" });
    expect(ipConvert("3232235777").dotted).toBe("192.168.1.1");
    expect(ipConvert("0xC0A80101").dotted).toBe("192.168.1.1");
    expect(ipConvert("8.8.8.8").binary).toBe("00001000.00001000.00001000.00001000");
    expect(ipConvert("fe80::1")).toMatchObject({ kind: "IPv6", type: "Link-local", compressed: "fe80::1" });
    expect(ipConvert("::1").type).toBe("Loopback");
    expect(ipConvert("2606:4700::1111").type).toBe("Global unicast");
    expect(ipConvert("4294967296").error).toMatch(/not an IPv4/);
    expect(ipConvert("").error).toBe("");
  });
});

describe("mac addresses", () => {
  it("parses any separator and formats", () => {
    expect(parseMac("00:1A:2b:3C:4d:5E")).toBe("001a2b3c4d5e");
    expect(parseMac("001A.2B3C.4D5E")).toBe("001a2b3c4d5e");
    expect(parseMac("00-1a-2b-3c-4d")).toBeNull();
    expect(parseMac("zz:1a:2b:3c:4d:5e")).toBeNull();
    const hex = "001a2b3c4d5e";
    expect(formatMac(hex)).toBe("00:1A:2B:3C:4D:5E");
    expect(formatMac(hex, "dash", false)).toBe("00-1a-2b-3c-4d-5e");
    expect(formatMac(hex, "dot")).toBe("001A.2B3C.4D5E");
    expect(formatMac(hex, "plain")).toBe("001A2B3C4D5E");
  });
  it("reads flags and makes random ones", () => {
    expect(macFlags("01005e000001")).toMatchObject({ multicast: true, local: false, oui: "01005E" });
    expect(macFlags("020000000001").local).toBe(true);
    for (let i = 0; i < 20; i++) { const f = macFlags(randomMac()); expect(f.local).toBe(true); expect(f.multicast).toBe(false); }
    expect(macFlags(randomMac({ local: false })).local).toBe(false);
  });
});

describe("speeds, sizes, latency", () => {
  it("converts units", () => {
    expect(toBytes(5, "MB")).toBe(5e6);
    expect(toBitsPerSecond(100, "Mbps")).toBe(1e8);
    expect(toBitsPerSecond(1, "MB/s")).toBe(8e6);
    expect(transferSeconds(toBytes(1, "GB"), toBitsPerSecond(100, "Mbps"))).toBeCloseTo(80, 5);
    expect(transferSeconds(0, 1)).toBeNaN();
    expect(speedRows(8e6)["MB/s"]).toBe(1);
    expect(mbps(1_250_000, 1000)).toBe(10);
    expect(mbps(1, 0)).toBe(0);
  });
  it("formats durations", () => {
    expect(formatDuration(0.5)).toBe("0.50 s");
    expect(formatDuration(0.01)).toBe("0.010 s");
    expect(formatDuration(8.4)).toBe("8.4 s");
    expect(formatDuration(45)).toBe("45 s");
    expect(formatDuration(3723)).toBe("1 h 2 min");
    expect(formatDuration(125)).toBe("2 min 5 s");
    expect(formatDuration(90000)).toBe("1 d 1 h");
    expect(formatDuration(NaN)).toBe("");
  });
  it("summarizes pings", () => {
    const s = pingStats([20, 30, null, 40]);
    expect(s).toMatchObject({ sent: 4, received: 3, lossPct: 25, min: 20, max: 40, avg: 30, jitter: 10 });
    expect(pingStats([])).toMatchObject({ received: 0, lossPct: 0 });
    expect(pingStats([null, null]).lossPct).toBe(100);
    expect(pingQuality(pingStats([10, 12, 11]))).toBe("Excellent");
    expect(pingQuality(pingStats([60, 70]))).toBe("Good");
    expect(pingQuality(pingStats([150, 120]))).toBe("Fair");
    expect(pingQuality(pingStats([300, 280]))).toBe("Poor");
    expect(pingQuality(pingStats([null]))).toBe("Poor");
  });
});

describe("connection check", () => {
  const cand = (type, addr = "203.0.113.4") => `candidate:1 1 udp 2122260223 ${addr} 50000 typ ${type} generation 0`;
  it("counts candidate types", () => {
    const c = classifyCandidates([cand("host", "192.168.1.5"), cand("srflx"), cand("relay"), cand("host", "abcd.local"), cand("host", "2001:db8::5"), "garbage"]);
    expect(c).toEqual({ host: 3, srflx: 1, relay: 1, ipv6: true, mdns: true });
  });
  it("gives a plain verdict", () => {
    expect(connectionVerdict({ host: 1, srflx: 1, relay: 1 }, true).level).toBe("good");
    expect(connectionVerdict({ host: 1, srflx: 1, relay: 0 }, false).text).toMatch(/No relay/);
    expect(connectionVerdict({ host: 1, srflx: 0, relay: 1 }, true).level).toBe("ok");
    expect(connectionVerdict({ host: 1, srflx: 0, relay: 0 }, true).level).toBe("bad");
    expect(connectionVerdict({ host: 0, srflx: 0, relay: 0 }, true).text).toMatch(/disabled/);
  });
});

describe("urls and user agents", () => {
  it("splits a url", () => {
    const r = parseUrl("example.com:8080/a/b?x=1&y=two%20words&x=3#top");
    expect(r.parts).toMatchObject({ Scheme: "https", Host: "example.com", Port: "8080", Path: "/a/b", Fragment: "top", Origin: "https://example.com:8080" });
    expect(r.params).toEqual([{ key: "x", value: "1" }, { key: "y", value: "two words" }, { key: "x", value: "3" }]);
    expect(parseUrl("https://u:p@host.dev/").parts).toMatchObject({ Username: "u", Password: "p" });
    expect(parseUrl("a b").error).toMatch(/spaces/);
    expect(parseUrl("").error).toBe("");
    expect(parseUrl("http://").error).toMatch(/web address/);
  });
  it("rebuilds the query", () => {
    expect(buildQuery([{ key: "q", value: "a b&c" }, { key: "", value: "x" }, { key: "n", value: "" }])).toBe("q=a%20b%26c&n=");
    expect(withQuery("https://e.com/p?old=1#h", [{ key: "a", value: "1" }])).toBe("https://e.com/p?a=1#h");
  });
  it("reads common user agents", () => {
    expect(parseUserAgent("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36")).toMatchObject({ browser: "Chrome", version: "126.0.0.0", os: "Windows 10/11", device: "Desktop", engine: "Blink" });
    expect(parseUserAgent("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36 Edg/126.0.2592.81").browser).toBe("Edge");
    expect(parseUserAgent("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15")).toMatchObject({ browser: "Safari", os: "macOS 10.15.7", engine: "WebKit" });
    expect(parseUserAgent("Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1")).toMatchObject({ os: "iOS 17.5", device: "Mobile" });
    expect(parseUserAgent("Mozilla/5.0 (Android 14; Mobile; rv:126.0) Gecko/126.0 Firefox/126.0")).toMatchObject({ browser: "Firefox", os: "Android 14", device: "Mobile", engine: "Gecko" });
    expect(parseUserAgent("Mozilla/5.0 (Linux; Android 13; SM-X700) AppleWebKit/537.36 Chrome/126.0 Safari/537.36").device).toBe("Tablet");
    expect(parseUserAgent("")).toMatchObject({ browser: "Unknown", os: "Unknown" });
  });
});

describe("reference lists", () => {
  it("finds ports by number or word", () => {
    expect(PORTS.length).toBeGreaterThan(60);
    expect(searchPorts("443").map((p) => p.port)).toContain(443);
    expect(searchPorts("ssh")[0].port).toBe(22);
    expect(searchPorts("postgres")[0].port).toBe(5432);
    expect(searchPorts("")).toHaveLength(PORTS.length);
    expect(searchPorts("zzzz")).toHaveLength(0);
    expect(new Set(PORTS.map((p) => `${p.port}/${p.name}`)).size).toBe(PORTS.length);
  });
  it("finds status codes by number, group or word", () => {
    expect(searchStatus("404")[0].name).toBe("Not Found");
    expect(searchStatus("5xx").every((h) => h.code >= 500 && h.code < 600)).toBe(true);
    expect(searchStatus("4xx").length).toBeGreaterThan(20);
    expect(searchStatus("teapot")[0].code).toBe(418);
    expect(searchStatus("gateway").map((h) => h.code)).toEqual(expect.arrayContaining([502, 504]));
    expect(HTTP_STATUS.length).toBeGreaterThan(50);
    expect(statusGroup(301)).toBe("Redirect");
    expect(statusGroup(503)).toBe("Server error");
  });
  it("cleans host names for DNS", () => {
    expect(cleanHostname("https://Example.COM/path?x=1")).toBe("example.com");
    expect(cleanHostname("sub.example.com:8080")).toBe("sub.example.com");
    expect(cleanHostname("_dmarc.example.com.")).toBe("_dmarc.example.com");
    for (const bad of ["", "-bad.com", "bad..com", "a b.com", "exa$mple.com", "x".repeat(64) + ".com"]) expect(cleanHostname(bad)).toBe("");
  });
});

import { TOOL_IDS } from "@/components_qubittools/ToolRunner.jsx";
import { QUBIT_TOOLS, toolsIn } from "@/lib/qubit-tools.js";

describe("network tools wiring", () => {
  it("every registry tool has a runner and every network tool has text", () => {
    expect([...TOOL_IDS].sort()).toEqual(QUBIT_TOOLS.map((t) => t.id).sort());
    for (const t of toolsIn("network")) { expect(t.about.length).toBeGreaterThan(10); expect(t.icon).toBeTruthy(); }
  });
  it("tools that contact a server say so", () => {
    for (const id of ["speed-test", "my-ip", "ping-test", "dns-lookup", "connection-test", "send-files"]) expect(QUBIT_TOOLS.find((t) => t.id === id).privacy).toMatch(/\S/);
  });
});

import { CODE_LANGUAGES, codeLanguageById } from "@/lib/qubit/code-langs.js";

describe("code runner languages", () => {
  it("has unique ids, examples and engine notes", () => {
    expect(new Set(CODE_LANGUAGES.map((l) => l.id)).size).toBe(CODE_LANGUAGES.length);
    for (const l of CODE_LANGUAGES) { expect(l.example.trim().length).toBeGreaterThan(10); expect(l.engine).toBeTruthy(); }
    expect(codeLanguageById("lua").label).toBe("Lua");
    expect(codeLanguageById("nope")).toBeNull();
  });
});
