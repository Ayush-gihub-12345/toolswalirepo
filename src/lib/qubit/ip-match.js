// IP list helpers for QubitTools: is an address inside a list of CIDR blocks, and merge a list into the fewest blocks.
// IPv4 and IPv6 both work; the maths uses BigInt so a 128-bit address is exact. No browser APIs.
import { compressIPv6, ipv4ToString, parseIPv4, parseIPv6 } from "./net.js";

export function parseAddress(text) {
  const t = String(text ?? "").trim();
  const v4 = parseIPv4(t);
  if (v4 !== null) return { v: 4, bits: 32, value: BigInt(v4) };
  const v6 = parseIPv6(t);
  if (v6) return { v: 6, bits: 128, value: v6.reduce((acc, x) => (acc << 16n) | BigInt(x), 0n) };
  return null;
}

export function formatAddress(v, value) {
  if (v === 4) return ipv4ToString(Number(value));
  const parts = [];
  for (let i = 7; i >= 0; i--) parts.push(Number((value >> BigInt(i * 16)) & 0xffffn));
  return compressIPv6(parts);
}

// "10.0.0.0/8", "2001:db8::/32" or a single address (a /32 or /128). Host bits are cleared.
export function parseCidr(text) {
  const t = String(text ?? "").trim();
  const m = /^(.+?)\s*\/\s*(\d{1,3})$/.exec(t);
  const addr = parseAddress(m ? m[1] : t);
  if (!addr) return null;
  const prefix = m ? Number(m[2]) : addr.bits;
  if (prefix < 0 || prefix > addr.bits) return null;
  const size = 1n << BigInt(addr.bits - prefix);
  const start = (addr.value / size) * size;
  return { v: addr.v, bits: addr.bits, prefix, start, end: start + size - 1n };
}

export const cidrText = (c) => `${formatAddress(c.v, c.start)}/${c.prefix}`;

// Lines, commas, semicolons or spaces can separate entries. Anything after # is a comment.
export function splitList(text) {
  return String(text ?? "").split(/\n/).flatMap((line) => line.replace(/#.*$/, "").split(/[\s,;]+/)).filter(Boolean);
}

// One result per entry: does the address fall inside it?
export function checkIp(ipText, listText) {
  const ip = parseAddress(ipText);
  const entries = splitList(listText);
  if (!ip) return { error: ipText && String(ipText).trim() ? "That is not a valid IPv4 or IPv6 address." : "", results: [] };
  const results = entries.map((entry) => {
    const c = parseCidr(entry);
    if (!c) return { entry, valid: false, match: false };
    return { entry, valid: true, match: c.v === ip.v && ip.value >= c.start && ip.value <= c.end, cidr: cidrText(c) };
  });
  return { error: "", ip: formatAddress(ip.v, ip.value), version: ip.v, results, matches: results.filter((r) => r.match).length };
}

// A range turned into the fewest CIDR blocks.
export function rangeBlocks(v, bits, start, end) {
  const out = [];
  let s = start;
  while (s <= end) {
    let size = s === 0n ? 1n << BigInt(bits) : s & -s; // the biggest block that starts exactly at s
    while (s + size - 1n > end) size >>= 1n;
    let len = 0;
    for (let x = size; x > 1n; x >>= 1n) len++;
    out.push({ v, bits, prefix: bits - len, start: s, end: s + size - 1n });
    s += size;
  }
  return out;
}

// Merge overlapping and touching blocks into the smallest list.
export function mergeCidrs(listText) {
  const entries = splitList(listText);
  const bad = [];
  const groups = { 4: [], 6: [] };
  for (const e of entries) {
    const c = parseCidr(e);
    if (c) groups[c.v].push(c); else bad.push(e);
  }
  const merged = [];
  for (const v of [4, 6]) {
    const list = groups[v].sort((a, b) => (a.start < b.start ? -1 : a.start > b.start ? 1 : 0));
    const bits = v === 4 ? 32 : 128;
    let cur = null;
    const flush = () => { if (cur) merged.push(...rangeBlocks(v, bits, cur.start, cur.end)); };
    for (const c of list) {
      if (cur && c.start <= cur.end + 1n) { if (c.end > cur.end) cur.end = c.end; }
      else { flush(); cur = { start: c.start, end: c.end }; }
    }
    flush();
  }
  const addresses = (v) => merged.filter((c) => c.v === v).reduce((n, c) => n + (c.end - c.start + 1n), 0n);
  return { before: entries.length - bad.length, after: merged.length, blocks: merged.map(cidrText), bad, addresses4: addresses(4), addresses6: addresses(6) };
}
