// ZIP, GZIP, TAR, encryption, splitting, duplicates, renaming and file types, on bytes the browser already holds.
import { crc32, makeZip } from "./zip.js";

const enc = new TextEncoder(), dec = new TextDecoder();
export const join = (chunks) => {
  const out = new Uint8Array(chunks.reduce((n, c) => n + c.length, 0));
  let at = 0;
  for (const c of chunks) { out.set(c, at); at += c.length; }
  return out;
};
/** Run bytes through a (de)compressor, stopping if more than `limit` bytes come out. */
async function pipe(bytes, stream, limit = Infinity) {
  const reader = new Blob([bytes]).stream().pipeThrough(stream).getReader(), chunks = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.length;
    if (total > limit) { await reader.cancel(); throw new Error("This unpacks to far more than it says, so it was stopped."); }
    chunks.push(value);
  }
  return join(chunks);
}

/** A path from an archive with nothing that could climb out of a folder. */
export const safePath = (name) => String(name).replace(/\\/g, "/").split("/").filter((p) => p && p !== "." && p !== "..").join("/").replace(/[\u0000-\u001f:*?"<>|]/g, "-");
export const baseName = (path) => path.split("/").pop() || "file";

// ---------- ZIP ----------
/** [{ name, folder, size, packedSize, method, crc, locked, date, packed }] */
export function listZip(zip) {
  const v = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
  let end = zip.length - 22;
  while (end >= 0 && v.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0) throw new Error("This is not a ZIP file, or it is damaged.");
  const count = v.getUint16(end + 10, true);
  let at = v.getUint32(end + 16, true);
  if (count === 0xffff || at === 0xffffffff) throw new Error("This ZIP is in the ZIP64 format for very large archives, which is not supported.");
  const out = [];
  for (let n = 0; n < count; n++) {
    if (v.getUint32(at, true) !== 0x02014b50) throw new Error("This ZIP file is damaged.");
    const flags = v.getUint16(at + 8, true), time = v.getUint16(at + 12, true), date = v.getUint16(at + 14, true);
    const packedSize = v.getUint32(at + 20, true), nameLen = v.getUint16(at + 28, true), local = v.getUint32(at + 42, true);
    const raw = dec.decode(zip.subarray(at + 46, at + 46 + nameLen));
    const start = local + 30 + v.getUint16(local + 26, true) + v.getUint16(local + 28, true);
    out.push({
      name: safePath(raw), folder: raw.endsWith("/"), size: v.getUint32(at + 24, true), packedSize, method: v.getUint16(at + 10, true),
      crc: v.getUint32(at + 16, true), locked: !!(flags & 1), packed: zip.subarray(start, start + packedSize),
      date: new Date(1980 + (date >> 9), ((date >> 5) & 15) - 1, date & 31, time >> 11, (time >> 5) & 63),
    });
    at += 46 + nameLen + v.getUint16(at + 30, true) + v.getUint16(at + 32, true);
  }
  return out.filter((e) => e.name);
}

export async function unpack(e) {
  if (e.locked) throw new Error(`"${e.name}" is password-protected, which is not supported.`);
  if (e.method !== 0 && e.method !== 8) throw new Error(`"${e.name}" uses a compression this tool cannot open.`);
  const data = e.method === 8 ? await pipe(e.packed, new DecompressionStream("deflate-raw"), e.size) : e.packed.slice();
  if (data.length !== e.size || crc32(data) !== e.crc) throw new Error(`"${e.name}" is damaged.`);
  return data;
}

/** An entry ready for makeZip, compressed when that makes it smaller. */
export async function packed(name, data, compress = true) {
  if (compress && data.length) {
    const small = await pipe(data, new CompressionStream("deflate-raw"));
    if (small.length < data.length) return { name, method: 8, packed: small, size: data.length, crc: crc32(data) };
  }
  return { name, data };
}

/** Names that would collide get (2), (3) before the ending. */
export function uniqueNames(names) {
  const used = new Set();
  return names.map((name) => {
    const dot = name.lastIndexOf("."), cut = dot > name.lastIndexOf("/") + 1 ? dot : name.length;
    let next = name;
    for (let n = 2; used.has(next.toLowerCase()); n++) next = `${name.slice(0, cut)} (${n})${name.slice(cut)}`;
    used.add(next.toLowerCase());
    return next;
  });
}

/** files: [{ name, data }] -> .zip bytes */
export async function zipFiles(files, { compress = true } = {}) {
  if (!files.length) throw new Error("Add at least one file.");
  if (files.length > 65000) throw new Error("That is too many files for one ZIP.");
  const names = uniqueNames(files.map((f) => safePath(f.name) || "file"));
  const out = [];
  for (let i = 0; i < files.length; i++) out.push(await packed(names[i], files[i].data, compress));
  return makeZip(out);
}

/** Entries of existing ZIPs are copied across as they are, without unpacking them. */
const asIs = (e) => {
  if (e.locked) throw new Error(`"${e.name}" is password-protected, which is not supported.`);
  return { name: e.name, method: e.method, packed: e.packed, size: e.size, crc: e.crc };
};
/** `remove` is a set of names to leave out; `add` is [{ name, data }], replacing files of the same name. */
export async function editZip(zip, { remove = new Set(), add = [] } = {}) {
  const added = [];
  for (const f of add) added.push(await packed(safePath(f.name) || "file", f.data));
  const taken = new Set(added.map((f) => f.name));
  const kept = listZip(zip).filter((e) => !e.folder && !remove.has(e.name) && !taken.has(e.name)).map(asIs);
  if (!kept.length && !added.length) throw new Error("The ZIP would be empty.");
  return makeZip([...kept, ...added]);
}
export function mergeZips(zips) {
  if (zips.length < 2) throw new Error("Add two or more ZIP files.");
  const list = zips.flatMap((z) => listZip(z).filter((e) => !e.folder).map(asIs));
  const names = uniqueNames(list.map((e) => e.name));
  return makeZip(list.map((e, i) => ({ ...e, name: names[i] })));
}
/** ZIPs of at most `max` bytes each. A file too big on its own gets a ZIP to itself. */
export function splitZip(zip, max) {
  if (!(max > 0)) throw new Error("Choose a size above zero.");
  const groups = [];
  let size = 0;
  for (const e of listZip(zip).filter((x) => !x.folder).map(asIs)) {
    const own = e.packed.length + 76 + 2 * enc.encode(e.name).length;
    if (!groups.length || size + own > max) { groups.push([]); size = 22; }
    groups.at(-1).push(e);
    size += own;
  }
  if (!groups.length) throw new Error("This ZIP has no files.");
  return groups.map(makeZip);
}

// ---------- GZIP and TAR ----------
export const gzip = (data) => pipe(data, new CompressionStream("gzip"));
export async function gunzip(data, limit = 2e9) {
  if (data[0] !== 0x1f || data[1] !== 0x8b) throw new Error("This is not a GZIP file.");
  try { return await pipe(data, new DecompressionStream("gzip"), limit); }
  catch (e) { throw new Error(/stopped/.test(e?.message) ? e.message : "This GZIP file is damaged."); }
}

/** [{ name, data }] from a .tar or .tar.gz. */
export async function readTar(bytes) {
  const tar = bytes[0] === 0x1f && bytes[1] === 0x8b ? await gunzip(bytes) : bytes;
  const text = (at, len) => dec.decode(tar.subarray(at, at + len)).replace(/\0[\s\S]*$/, "");
  const out = [];
  let longName = "";
  for (let at = 0; at + 512 <= tar.length && tar[at]; ) {
    const size = parseInt(text(at + 124, 12).trim() || "0", 8);
    let sum = 0;
    for (let i = 0; i < 512; i++) sum += i >= 148 && i < 156 ? 32 : tar[at + i];
    if (!(size >= 0) || sum !== parseInt(text(at + 148, 8).trim(), 8)) throw new Error("This is not a TAR file, or it is damaged.");
    const type = String.fromCharCode(tar[at + 156] || 48), data = tar.subarray(at + 512, at + 512 + size);
    if (type === "L") longName = dec.decode(data).replace(/\0[\s\S]*$/, "");
    else if (type === "x") longName = /\d+ path=([^\n]*)\n/.exec(dec.decode(data))?.[1] || longName;
    else if (type !== "g") {
      const prefix = text(at + 257, 5) === "ustar" ? text(at + 345, 155) : "";
      const name = safePath(longName || (prefix ? `${prefix}/` : "") + text(at, 100));
      if ((type === "0" || type === "7") && name) out.push({ name, data: data.slice() });
      longName = "";
    }
    at += 512 + Math.ceil(size / 512) * 512;
  }
  if (!out.length) throw new Error("No files were found in this TAR.");
  return out;
}
/** Only used to make the example. */
export function makeTar(files) {
  const blocks = [];
  for (const f of files) {
    const head = new Uint8Array(512), put = (s, at) => head.set(enc.encode(s), at);
    put(f.name.slice(0, 100), 0); put("0000644", 100); put(f.data.length.toString(8).padStart(11, "0"), 124); put("0", 156); put("ustar", 257);
    put("        ", 148);
    put(`${head.reduce((n, b) => n + b, 0).toString(8).padStart(6, "0")}\0 `, 148);
    blocks.push(head, f.data, new Uint8Array((512 - (f.data.length % 512)) % 512));
  }
  return join([...blocks, new Uint8Array(1024)]);
}

// ---------- Encryption: AES-256-GCM with a key made from the password (PBKDF2-SHA-256) ----------
const MAGIC = enc.encode("QTENC1"), ROUNDS = 600000;
async function keyFrom(password, salt, rounds, use) {
  const base = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: rounds, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, [use]);
}
/** magic, salt, iv, rounds, then the sealed file name and contents. */
export async function encryptFile(name, data, password, rounds = ROUNDS) {
  if (!password || password.length < 8) throw new Error("Use a password of at least 8 characters.");
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const label = enc.encode(name).slice(0, 1000);
  const count = new Uint8Array(4);
  new DataView(count.buffer).setUint32(0, rounds);
  const head = join([MAGIC, salt, iv, count]);
  const sealed = await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: head }, await keyFrom(password, salt, rounds, "encrypt"), join([new Uint8Array([label.length >> 8, label.length & 255]), label, data]));
  return join([head, new Uint8Array(sealed)]);
}
export async function decryptFile(bytes, password) {
  if (bytes.length < 56 || MAGIC.some((b, i) => bytes[i] !== b)) throw new Error("This file was not made by File Encryptor.");
  if (!password) throw new Error("Type the password.");
  const head = bytes.slice(0, 38), rounds = new DataView(head.buffer).getUint32(34);
  if (rounds > 5_000_000) throw new Error("This file is damaged.");
  let plain;
  try {
    plain = new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: head.slice(22, 34), additionalData: head }, await keyFrom(password, head.slice(6, 22), rounds, "decrypt"), bytes.subarray(38)));
  } catch { throw new Error("Wrong password, or the file has been changed."); }
  const n = (plain[0] << 8) | plain[1];
  return { name: baseName(safePath(dec.decode(plain.subarray(2, 2 + n)))), data: plain.slice(2 + n) };
}

export const CHECKSUMS = ["SHA-256", "SHA-1", "SHA-384", "SHA-512"];
export const checksum = async (data, algorithm = "SHA-256") => [...new Uint8Array(await crypto.subtle.digest(algorithm, data))].map((b) => b.toString(16).padStart(2, "0")).join("");

// ---------- Splitting and joining ----------
export function splitBytes(name, data, size) {
  if (!(size > 0)) throw new Error("Choose a part size above zero.");
  const count = Math.ceil(data.length / size);
  if (count < 2) throw new Error("The file is smaller than one part, so there is nothing to split.");
  if (count > 999) throw new Error("That would make more than 999 parts. Choose a bigger part size.");
  return Array.from({ length: count }, (_, i) => ({ name: `${name}.part${String(i + 1).padStart(3, "0")}`, data: data.subarray(i * size, (i + 1) * size) }));
}
/** The order and the file name of a set of parts, or what is wrong with it. */
export function partsOrder(names) {
  const read = names.map((n, index) => ({ index, m: /^(.*)\.part(\d{3})$/.exec(n) }));
  if (!read.length || read.some((r) => !r.m)) throw new Error("Add only the parts, named like video.mp4.part001.");
  if (new Set(read.map((r) => r.m[1])).size > 1) throw new Error("These parts belong to different files.");
  read.sort((a, b) => a.m[2] - b.m[2]);
  const gap = read.findIndex((r, i) => Number(r.m[2]) !== i + 1);
  if (gap >= 0) throw new Error(`Part ${gap + 1} is missing or added twice.`);
  return { name: read[0].m[1], order: read.map((r) => r.index) };
}

/** Groups of identical files: [[index, index], ...] */
export async function duplicates(files) {
  const bySize = new Map();
  files.forEach((f, i) => bySize.set(f.data.length, [...(bySize.get(f.data.length) || []), i]));
  const groups = new Map();
  for (const same of bySize.values()) {
    if (same.length < 2) continue;
    for (const i of same) {
      const key = await checksum(files[i].data);
      groups.set(key, [...(groups.get(key) || []), i]);
    }
  }
  return [...groups.values()].filter((g) => g.length > 1);
}

/** New names from a pattern with {name}, {n} and {date}; the ending is kept. */
export function renameFiles(names, { pattern = "{name}", find = "", replace = "", start = 1, letters = "keep", date = "" } = {}) {
  const made = names.map((full, i) => {
    const dot = full.lastIndexOf(".");
    let name = dot > 0 ? full.slice(0, dot) : full;
    const ext = dot > 0 ? full.slice(dot) : "";
    if (find) name = name.split(find).join(replace);
    const n = String(Number(start) + i).padStart(String(Number(start) + names.length - 1).length, "0");
    let next = (pattern || "{name}").replace(/\{name\}/g, () => name).replace(/\{n\}/g, n).replace(/\{date\}/g, date);
    if (letters === "lower") next = next.toLowerCase();
    if (letters === "upper") next = next.toUpperCase();
    return (safePath(next).replace(/\//g, "-") || "file") + ext;
  });
  return uniqueNames(made);
}

// ---------- What a file really is, from its first bytes ----------
const KINDS = [
  ["PNG picture", "png", [0x89, 0x50, 0x4e, 0x47]], ["JPEG picture", "jpg jpeg", [0xff, 0xd8, 0xff]], ["GIF picture", "gif", "GIF8"],
  ["PDF document", "pdf", "%PDF"], ["ZIP archive", "zip docx xlsx pptx odt ods odp jar apk epub", [0x50, 0x4b, 3, 4]],
  ["GZIP file", "gz tgz", [0x1f, 0x8b]], ["RAR archive", "rar", "Rar!"], ["7-Zip archive", "7z", [0x37, 0x7a, 0xbc, 0xaf]],
  ["Windows program", "exe dll msi sys scr", "MZ"], ["Old Office document", "doc xls ppt msi", [0xd0, 0xcf, 0x11, 0xe0]],
  ["MP3 audio", "mp3", "ID3"], ["MP4 video or audio", "mp4 m4a m4v mov heic", "ftyp", 4], ["WebP picture", "webp", "WEBP", 8],
  ["WAV audio", "wav", "WAVE", 8], ["AVI video", "avi", "AVI ", 8], ["BMP picture", "bmp", "BM"], ["Encrypted by File Encryptor", "qtenc", "QTENC1"],
];
export function fileType(name, data) {
  const ext = (/\.([^.]+)$/.exec(name)?.[1] || "").toLowerCase();
  const kind = KINDS.find(([, , magic, at = 0]) => (typeof magic === "string" ? [...enc.encode(magic)] : magic).every((b, i) => data[at + i] === b));
  if (kind) return { type: kind[0], ext, matches: kind[1].split(" ").includes(ext), usual: kind[1].split(" ")[0] };
  const head = data.subarray(0, 4096);
  const text = head.length > 0 && !head.includes(0);
  return { type: text ? "Plain text" : "Unknown", ext, matches: text ? !KINDS.some(([, exts]) => exts.split(" ").includes(ext)) : true, usual: text ? "txt" : "" };
}
