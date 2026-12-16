// Pure helpers behind the QubitTools network tools (no browser APIs, so they can be tested).
import { HTTP_STATUS, PORTS } from "./net-data.js";

// ---------- IPv4 ----------
export function parseIPv4(text) {
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(String(text ?? "").trim());
  if (!m) return null;
  let n = 0;
  for (let i = 1; i <= 4; i++) {
    const o = Number(m[i]);
    if (o > 255) return null;
    n = n * 256 + o;
  }
  return n;
}
export const ipv4ToString = (n) => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join(".");
const maskOf = (prefix) => (prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0);
const binary = (n) => [24, 16, 8, 0].map((s) => ((n >>> s) & 255).toString(2).padStart(8, "0")).join(".");

export function ipKind(n) {
  const a = n >>> 24, b = (n >>> 16) & 255;
  if (a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168)) return "Private";
  if (a === 127) return "Loopback";
  if (a === 169 && b === 254) return "Link-local";
  if (a === 100 && b >= 64 && b <= 127) return "Shared (carrier-grade NAT)";
  if (a >= 224 && a <= 239) return "Multicast";
  if (a >= 240) return "Reserved";
  if (a === 0) return "This network";
  return "Public";
}
const ipClass = (n) => { const a = n >>> 24; return a < 128 ? "A" : a < 192 ? "B" : a < 224 ? "C" : a < 240 ? "D (multicast)" : "E (reserved)"; };

function prefixFromMask(text) {
  const n = parseIPv4(text);
  if (n === null) return null;
  const inv = (~n) >>> 0;
  if ((inv & (inv + 1)) !== 0 && inv !== 0xffffffff) return null; // not a run of ones followed by zeros
  let p = 0;
  for (let i = 31; i >= 0 && (n >>> i) & 1; i--) p++;
  return p;
}

// "192.168.1.10/24" or "192.168.1.10 255.255.255.0" -> details, or { error }
export function subnetInfo(input) {
  const text = String(input ?? "").trim();
  let ipText, prefix;
  let m = /^(\S+?)\s*\/\s*(\d{1,2})$/.exec(text);
  if (m) { ipText = m[1]; prefix = Number(m[2]); }
  else if ((m = /^(\S+)\s+(\S+)$/.exec(text))) { ipText = m[1]; prefix = prefixFromMask(m[2]); if (prefix === null) return { error: "That subnet mask is not valid. Masks look like 255.255.255.0." }; }
  else return { error: text ? "Add a prefix such as /24, or a mask such as 255.255.255.0." : "" };
  const ip = parseIPv4(ipText);
  if (ip === null) return { error: "That is not a valid IPv4 address. Use four numbers from 0 to 255, like 192.168.1.10." };
  if (!(prefix >= 0 && prefix <= 32)) return { error: "The prefix must be from 0 to 32." };
  const mask = maskOf(prefix);
  const network = (ip & mask) >>> 0;
  const broadcast = (network | (~mask >>> 0)) >>> 0;
  const hosts = prefix === 32 ? 1 : prefix === 31 ? 2 : 2 ** (32 - prefix) - 2;
  const first = prefix >= 31 ? network : network + 1;
  const last = prefix === 32 ? network : prefix === 31 ? broadcast : broadcast - 1;
  return {
    ip: ipv4ToString(ip), prefix, cidr: `${ipv4ToString(network)}/${prefix}`, mask: ipv4ToString(mask), wildcard: ipv4ToString((~mask) >>> 0),
    network: ipv4ToString(network), broadcast: ipv4ToString(broadcast), first: ipv4ToString(first), last: ipv4ToString(last),
    hosts, total: 2 ** (32 - prefix), maskBinary: binary(mask), ipBinary: binary(ip), class: ipClass(ip), kind: ipKind(ip),
  };
}

// Cut a network into equal smaller ones. -> { list } or { error }
export function splitSubnet(cidr, newPrefix) {
  const info = subnetInfo(cidr);
  if (info.error) return info;
  if (!Number.isInteger(newPrefix) || newPrefix <= info.prefix || newPrefix > 32) return { error: `Choose a prefix longer than /${info.prefix} and at most /32.` };
  const count = 2 ** (newPrefix - info.prefix);
  if (count > 256) return { error: "That makes more than 256 subnets. Choose a shorter prefix." };
  const size = 2 ** (32 - newPrefix);
  const start = parseIPv4(info.network);
  const list = [];
  for (let i = 0; i < count; i++) list.push(subnetInfo(`${ipv4ToString(start + i * size)}/${newPrefix}`));
  return { list };
}

// First and last address -> the shortest list of CIDR blocks that cover exactly that range.
export function rangeToCidrs(a, b) {
  let start = parseIPv4(a), end = parseIPv4(b);
  if (start === null || end === null) return { error: "Enter two valid IPv4 addresses." };
  if (start > end) [start, end] = [end, start];
  const list = [];
  let cur = start;
  while (cur <= end) {
    let size = 0;
    while (size < 32 && cur % 2 ** (size + 1) === 0) size++;
    while (cur + 2 ** size - 1 > end) size--;
    list.push(`${ipv4ToString(cur)}/${32 - size}`);
    cur += 2 ** size;
  }
  return { list, total: end - start + 1 };
}

// ---------- IPv6 ----------
export function parseIPv6(text) {
  let s = String(text ?? "").trim().toLowerCase().replace(/^\[|\]$/g, "");
  if (!s.includes(":") || /[^0-9a-f:.]/.test(s) || s.includes(":::")) return null;
  const v4 = /(\d+\.\d+\.\d+\.\d+)$/.exec(s);
  if (v4) {
    const n = parseIPv4(v4[1]);
    if (n === null) return null;
    s = s.slice(0, -v4[1].length) + ((n >>> 16).toString(16)) + ":" + ((n & 0xffff).toString(16));
  }
  const halves = s.split("::");
  if (halves.length > 2) return null;
  const toParts = (h) => (h === "" ? [] : h.split(":"));
  const head = toParts(halves[0]);
  const tail = halves.length === 2 ? toParts(halves[1]) : [];
  const fill = 8 - head.length - tail.length;
  if (halves.length === 1 ? head.length !== 8 : fill < 1) return null;
  const parts = halves.length === 1 ? head : [...head, ...Array(fill).fill("0"), ...tail];
  if (parts.some((p) => !/^[0-9a-f]{1,4}$/.test(p))) return null;
  return parts.map((p) => parseInt(p, 16));
}
export const expandIPv6 = (h) => h.map((x) => x.toString(16).padStart(4, "0")).join(":");
export function compressIPv6(h) {
  let best = { at: -1, len: 0 };
  for (let i = 0; i < 8;) {
    if (h[i] !== 0) { i++; continue; }
    let j = i;
    while (j < 8 && h[j] === 0) j++;
    if (j - i > best.len) best = { at: i, len: j - i };
    i = j;
  }
  const hex = h.map((x) => x.toString(16));
  if (best.len < 2) return hex.join(":");
  return `${hex.slice(0, best.at).join(":")}::${hex.slice(best.at + best.len).join(":")}`;
}

export function reverseName(input) {
  const v4 = parseIPv4(input);
  if (v4 !== null) return `${ipv4ToString(v4).split(".").reverse().join(".")}.in-addr.arpa`;
  const v6 = parseIPv6(input);
  if (v6) return `${expandIPv6(v6).replace(/:/g, "").split("").reverse().join(".")}.ip6.arpa`;
  return "";
}

// Any spelling of an IP address (dotted, a plain number, 0x hex, IPv6) -> every other spelling.
export function ipConvert(input) {
  const text = String(input ?? "").trim();
  if (!text) return { error: "" };
  let n = parseIPv4(text);
  if (n === null && /^\d{1,10}$/.test(text) && Number(text) <= 0xffffffff) n = Number(text);
  if (n === null && /^0x[0-9a-f]{1,8}$/i.test(text)) n = parseInt(text, 16);
  if (n !== null) {
    return { kind: "IPv4", dotted: ipv4ToString(n), decimal: String(n), hex: "0x" + n.toString(16).padStart(8, "0"), binary: binary(n), octal: "0" + n.toString(8), reverse: reverseName(ipv4ToString(n)), type: ipKind(n), ipv6Mapped: `::ffff:${ipv4ToString(n)}` };
  }
  const v6 = parseIPv6(text);
  if (v6) {
    const full = expandIPv6(v6);
    const big = BigInt("0x" + full.replace(/:/g, ""));
    const type = v6.every((x, i) => (i < 7 ? x === 0 : x === 1)) ? "Loopback" : v6.every((x) => x === 0) ? "Unspecified" : (v6[0] & 0xffc0) === 0xfe80 ? "Link-local" : (v6[0] & 0xfe00) === 0xfc00 ? "Unique local (private)" : (v6[0] & 0xff00) === 0xff00 ? "Multicast" : (v6[0] & 0xe000) === 0x2000 ? "Global unicast" : "Other";
    return { kind: "IPv6", compressed: compressIPv6(v6), expanded: full, decimal: big.toString(), hex: "0x" + big.toString(16).padStart(32, "0"), reverse: reverseName(text), type };
  }
  return { error: "That is not an IPv4 or IPv6 address, or a number from 0 to 4294967295." };
}

// ---------- MAC ----------
export function parseMac(text) {
  const clean = String(text ?? "").replace(/[\s:.\-]/g, "").toLowerCase();
  return /^[0-9a-f]{12}$/.test(clean) ? clean : null;
}
export function formatMac(hex, style = "colon", upper = true) {
  const pairs = hex.match(/../g);
  const out = style === "dash" ? pairs.join("-") : style === "dot" ? hex.match(/..../g).join(".") : style === "plain" ? hex : pairs.join(":");
  return upper ? out.toUpperCase() : out;
}
export function macFlags(hex) {
  const first = parseInt(hex.slice(0, 2), 16);
  return { multicast: !!(first & 1), local: !!(first & 2), oui: hex.slice(0, 6).toUpperCase() };
}
export function randomMac({ local = true } = {}, fill = (a) => crypto.getRandomValues(a)) {
  const b = fill(new Uint8Array(6));
  b[0] = (b[0] & 0xfc) | (local ? 2 : 0); // unicast, locally administered or global
  return Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
}

// ---------- Speeds and sizes ----------
const SIZE_UNITS = { B: 1, KB: 1e3, MB: 1e6, GB: 1e9, TB: 1e12 };
const SPEED_UNITS = { Kbps: 1e3, Mbps: 1e6, Gbps: 1e9, "KB/s": 8e3, "MB/s": 8e6, "GB/s": 8e9 };
export const SIZE_UNIT_LIST = Object.keys(SIZE_UNITS);
export const SPEED_UNIT_LIST = Object.keys(SPEED_UNITS);
export const toBytes = (value, unit) => Number(value) * (SIZE_UNITS[unit] ?? NaN);
export const toBitsPerSecond = (value, unit) => Number(value) * (SPEED_UNITS[unit] ?? NaN);

export function formatDuration(sec) {
  if (!Number.isFinite(sec) || sec < 0) return "";
  if (sec < 1) return `${Math.max(sec, 0.001).toFixed(sec < 0.1 ? 3 : 2)} s`;
  if (sec < 60) return `${sec < 10 ? sec.toFixed(1) : Math.round(sec)} s`;
  const t = Math.round(sec);
  const d = Math.floor(t / 86400), h = Math.floor((t % 86400) / 3600), m = Math.floor((t % 3600) / 60), s = t % 60;
  return [d && `${d} d`, h && `${h} h`, m && `${m} min`, !d && !h && s && `${s} s`].filter(Boolean).join(" ");
}
export const transferSeconds = (bytes, bps) => (bytes > 0 && bps > 0 ? (bytes * 8) / bps : NaN);
export const speedRows = (bps) => ({ Kbps: bps / 1e3, Mbps: bps / 1e6, Gbps: bps / 1e9, "KB/s": bps / 8e3, "MB/s": bps / 8e6 });
export const mbps = (bytes, ms) => (ms > 0 ? (bytes * 8) / 1e6 / (ms / 1000) : 0);
export const formatMbps = (v) => (v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2));

// ---------- Latency ----------
// samples: milliseconds, null for a lost ping
export function pingStats(samples) {
  const ok = samples.filter((x) => typeof x === "number");
  const lossPct = samples.length ? Math.round(((samples.length - ok.length) / samples.length) * 100) : 0;
  if (!ok.length) return { sent: samples.length, received: 0, lossPct, min: 0, avg: 0, max: 0, jitter: 0 };
  const avg = ok.reduce((a, b) => a + b, 0) / ok.length;
  let jit = 0;
  for (let i = 1; i < ok.length; i++) jit += Math.abs(ok[i] - ok[i - 1]);
  return { sent: samples.length, received: ok.length, lossPct, min: Math.min(...ok), avg, max: Math.max(...ok), jitter: ok.length > 1 ? jit / (ok.length - 1) : 0 };
}
export function pingQuality({ avg, lossPct, received }) {
  if (!received || lossPct >= 50) return "Poor";
  if (lossPct > 5 || avg > 200) return "Poor";
  if (lossPct > 0 || avg > 100) return "Fair";
  return avg > 40 ? "Good" : "Excellent";
}

// ---------- WebRTC connection check ----------
export function classifyCandidates(lines) {
  const c = { host: 0, srflx: 0, relay: 0, ipv6: false, mdns: false };
  for (const line of lines) {
    const t = /\btyp (host|srflx|prflx|relay)\b/.exec(line);
    if (!t) continue;
    c[t[1] === "prflx" ? "srflx" : t[1]]++;
    const addr = line.split(" ")[4] || "";
    if (addr.includes(":")) c.ipv6 = true;
    if (addr.endsWith(".local")) c.mdns = true;
  }
  return c;
}
export function connectionVerdict(c, relayConfigured) {
  if (c.srflx > 0 && c.relay > 0) return { level: "good", text: "Your network can connect directly, and the relay works as a backup for strict networks." };
  if (c.srflx > 0) return { level: "good", text: relayConfigured ? "Direct connections should work. The relay did not answer, so very strict networks may fail." : "Direct connections should work. (No relay is set up here, so very strict networks may fail.)" };
  if (c.relay > 0) return { level: "ok", text: "Direct connections look blocked, but the relay works, so transfers will go through the relay." };
  if (c.host > 0) return { level: "bad", text: "Only local addresses were found. A firewall or VPN is blocking the connection helper, so connecting to another network will probably fail. The same Wi-Fi still works." };
  return { level: "bad", text: "No connection candidates were found. WebRTC may be disabled in this browser." };
}

// ---------- URL ----------
export function parseUrl(input) {
  let text = String(input ?? "").trim();
  if (!text) return { error: "" };
  if (/\s/.test(text)) return { error: "An address cannot contain spaces." };
  if (!/^[a-z][a-z0-9+.-]*:/i.test(text) || /^[^/]+:\d+(\/|$)/.test(text)) text = "https://" + text.replace(/^\/\//, "");
  let u;
  try { u = new URL(text); } catch { return { error: "That does not look like a web address." }; }
  return {
    href: u.href,
    parts: { Scheme: u.protocol.replace(":", ""), Username: u.username, Password: u.password, Host: u.hostname, Port: u.port, Path: u.pathname, Query: u.search.replace(/^\?/, ""), Fragment: u.hash.replace(/^#/, ""), Origin: u.origin === "null" ? "" : u.origin },
    params: [...u.searchParams.entries()].map(([key, value]) => ({ key, value })),
  };
}
export const buildQuery = (params) => params.filter((p) => p.key !== "").map((p) => `${encodeURIComponent(p.key)}=${encodeURIComponent(p.value)}`).join("&");
export function withQuery(href, params) {
  try { const u = new URL(href); u.search = buildQuery(params); return u.href; } catch { return href; }
}

// ---------- User agent ----------
export function parseUserAgent(ua) {
  const s = String(ua ?? "");
  const pick = (re) => re.exec(s)?.[1] ?? "";
  let browser = "Unknown", version = "";
  if (/Edg(e|A|iOS)?\//.test(s)) { browser = "Edge"; version = pick(/Edg(?:e|A|iOS)?\/([\d.]+)/); }
  else if (/OPR\/|Opera/.test(s)) { browser = "Opera"; version = pick(/(?:OPR|Opera)\/([\d.]+)/); }
  else if (/SamsungBrowser\//.test(s)) { browser = "Samsung Internet"; version = pick(/SamsungBrowser\/([\d.]+)/); }
  else if (/Firefox\/|FxiOS\//.test(s)) { browser = "Firefox"; version = pick(/(?:Firefox|FxiOS)\/([\d.]+)/); }
  else if (/Chrome\/|CriOS\//.test(s)) { browser = "Chrome"; version = pick(/(?:Chrome|CriOS)\/([\d.]+)/); }
  else if (/Safari\//.test(s) && /Version\//.test(s)) { browser = "Safari"; version = pick(/Version\/([\d.]+)/); }
  else if (/MSIE |Trident\//.test(s)) { browser = "Internet Explorer"; version = pick(/(?:MSIE |rv:)([\d.]+)/); }
  let os = "Unknown";
  if (/Windows NT 10/.test(s)) os = "Windows 10/11";
  else if (/Windows NT 6\.3/.test(s)) os = "Windows 8.1";
  else if (/Windows NT 6\.1/.test(s)) os = "Windows 7";
  else if (/Windows/.test(s)) os = "Windows";
  else if (/Android/.test(s)) os = `Android ${pick(/Android ([\d.]+)/)}`.trim();
  else if (/iPhone|iPad|iPod/.test(s)) os = `iOS ${pick(/OS ([\d_]+)/).replace(/_/g, ".")}`.trim();
  else if (/Mac OS X/.test(s)) os = `macOS ${pick(/Mac OS X ([\d_.]+)/).replace(/_/g, ".")}`.trim();
  else if (/CrOS/.test(s)) os = "ChromeOS";
  else if (/Linux/.test(s)) os = "Linux";
  const device = /iPad|Tablet/.test(s) || (/Android/.test(s) && !/Mobile/.test(s)) ? "Tablet" : /Mobi|iPhone|iPod/.test(s) ? "Mobile" : "Desktop";
  const engine = /Gecko\/\d/.test(s) && /Firefox|FxiOS/.test(s) ? "Gecko" : /AppleWebKit/.test(s) ? (/Chrome\/|Edg|OPR/.test(s) ? "Blink" : "WebKit") : /Trident/.test(s) ? "Trident" : "";
  return { browser, version, os, device, engine };
}

// ---------- Reference lookups ----------
const like = (hay, q) => hay.toLowerCase().includes(q);
export function searchPorts(q) {
  const s = String(q ?? "").trim().toLowerCase();
  if (!s) return PORTS;
  if (/^\d+$/.test(s)) return PORTS.filter((p) => String(p.port).startsWith(s));
  return PORTS.filter((p) => like(`${p.name} ${p.about} ${p.proto}`, s));
}
export function searchStatus(q) {
  const s = String(q ?? "").trim().toLowerCase();
  if (!s) return HTTP_STATUS;
  if (/^[1-5](xx|\d{0,2})$/.test(s)) { const lead = s[0]; return HTTP_STATUS.filter((h) => String(h.code).startsWith(s.replace(/x/g, "")) || (s.endsWith("xx") && String(h.code)[0] === lead)); }
  return HTTP_STATUS.filter((h) => like(`${h.name} ${h.about} ${h.code}`, s));
}
export const statusGroup = (code) => ({ 1: "Informational", 2: "Success", 3: "Redirect", 4: "Client error", 5: "Server error" }[Math.floor(code / 100)] || "");

// ---------- DNS (shared with the server route) ----------
export const DNS_TYPES = ["A", "AAAA", "MX", "TXT", "NS", "CNAME", "SOA", "CAA", "PTR"];
export const DNS_TYPE_CODES = { 1: "A", 2: "NS", 5: "CNAME", 6: "SOA", 12: "PTR", 15: "MX", 16: "TXT", 28: "AAAA", 257: "CAA" };
export function cleanHostname(input) {
  let s = String(input ?? "").trim().toLowerCase().replace(/^[a-z]+:\/\//, "").replace(/[/?#].*$/, "").replace(/:\d+$/, "").replace(/\.$/, "");
  if (!s || s.length > 253) return "";
  const labels = s.split(".");
  return labels.every((l) => /^[a-z0-9_]([a-z0-9_-]{0,61}[a-z0-9_])?$/.test(l) || /^xn--[a-z0-9-]+$/.test(l)) ? s : "";
}
