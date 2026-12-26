// Pieces of the device-to-device file transfer (WebRTC data channel; devices swap password-protected connection codes by QR or copy-paste).
// Pure helpers live here so they can be tested; the browser wiring is in components_qubittools/tools/share_tools/share-tools.jsx.

export const CHUNK = 16 * 1024; // safe message size across Chrome, Firefox and Safari
export const STUN_SERVERS = [{ urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302"] }];
export const MIN_PASSWORD = 6;
const PBKDF2_ITERATIONS = 250000;
const WRONG = "Wrong password or damaged code";

const toB64u = (bytes) => {
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
const fromB64u = (s) => {
  const clean = String(s).replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(clean + "=".repeat((4 - (clean.length % 4)) % 4));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
};
const run = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());

const enc = new TextEncoder();
export const validPassword = (p) => typeof p === "string" && p.length >= MIN_PASSWORD;

// The sender's one-time code: 6 digits, unbiased.
export function makePin(fill = (a) => crypto.getRandomValues(a)) {
  for (;;) {
    const [n] = fill(new Uint32Array(1));
    if (n < 4294000000) return String(n % 1000000).padStart(6, "0");
  }
}
export const validPin = (p) => typeof p === "string" && /^\d{6}$/.test(p);
// What the server sees instead of the code: sha-256 of the code, in hex.
export async function roomId(pin) {
  const d = await crypto.subtle.digest("SHA-256", enc.encode(`qubit-room-v1:${pin}`));
  return Array.from(new Uint8Array(d), (b) => b.toString(16).padStart(2, "0")).join("");
}

async function deriveKey(password, salt) {
  const base = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: PBKDF2_ITERATIONS, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}
const AAD = enc.encode("qubit-code-2");

// text -> "2.<base64url(salt | iv | AES-GCM(deflate(text)))>". Without the password the code reveals nothing.
export async function encryptCode(text, password) {
  if (!validPassword(password)) throw new Error(`Use a password of at least ${MIN_PASSWORD} characters.`);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(password, salt);
  const plain = await run(enc.encode(String(text)), new CompressionStream("deflate-raw"));
  const sealed = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: AAD }, key, plain));
  const out = new Uint8Array(28 + sealed.length);
  out.set(salt, 0);
  out.set(iv, 16);
  out.set(sealed, 28);
  return `2.${toB64u(out)}`;
}

// Throws a readable Error: not a code, an old-format code, or wrong password / damaged code.
export async function decryptCode(code, password) {
  const text = String(code || "").trim().replace(/\s+/g, "");
  if (/^1\./.test(text)) throw new Error("This code is from an older version. On both devices refresh the page and start again.");
  const m = /^2\.([A-Za-z0-9_-]+)$/.exec(text);
  if (!m) throw new Error("That is not a valid code. Copy the whole code and try again.");
  if (!password) throw new Error("Enter the password.");
  try {
    const bytes = fromB64u(m[1]);
    if (bytes.length < 28 + 16) throw new Error("short");
    const key = await deriveKey(password, bytes.slice(0, 16));
    const plain = new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes.slice(16, 28), additionalData: AAD }, key, bytes.slice(28)));
    return new TextDecoder().decode(await run(plain, new DecompressionStream("deflate-raw")));
  } catch {
    throw new Error(WRONG);
  }
}

// { type: "offer"|"answer", sdp } <-> password-protected code
export const packSecure = (desc, password) => encryptCode(JSON.stringify({ t: desc.type === "offer" ? "o" : "a", s: desc.sdp }), password);
export async function unpackSecure(code, password) {
  const text = await decryptCode(code, password);
  try {
    const json = JSON.parse(text);
    if (!json || typeof json.s !== "string" || (json.t !== "o" && json.t !== "a")) throw new Error("bad");
    return { type: json.t === "o" ? "offer" : "answer", sdp: json.s };
  } catch {
    throw new Error(WRONG);
  }
}

// Relay (TURN) answer from /api/qubit/turn -> { servers, relay }. Keeps only well-formed entries; drops port 53 (it makes
// non-trickle ICE wait for a timeout) and any TURN entry without credentials. STUN is always included.
export function iceWithRelay(input) {
  const list = Array.isArray(input) ? input : Array.isArray(input?.iceServers) ? input.iceServers : input?.iceServers ? [input.iceServers] : [];
  const extra = [];
  for (const s of list.slice(0, 8)) {
    const urls = (Array.isArray(s?.urls) ? s.urls : typeof s?.urls === "string" ? [s.urls] : []).filter((u) => typeof u === "string" && !/:53(\?|$)/.test(u));
    const stun = urls.filter((u) => /^stun:/i.test(u));
    const turn = urls.filter((u) => /^turns?:/i.test(u));
    if (stun.length) extra.push({ urls: stun });
    if (turn.length && typeof s.username === "string" && s.username && typeof s.credential === "string" && s.credential) extra.push({ urls: turn, username: s.username, credential: s.credential });
  }
  return { servers: [...STUN_SERVERS, ...extra], relay: extra.some((e) => e.credential) };
}

// Plain text <-> compact url-safe text (deflate + base64url). Used by the stateless short link.
export async function packText(text) {
  return toB64u(await run(new TextEncoder().encode(String(text)), new CompressionStream("deflate-raw")));
}
export async function unpackText(code) {
  const clean = String(code || "").trim();
  if (!/^[A-Za-z0-9_-]+$/.test(clean)) throw new Error("That link looks damaged.");
  try {
    return new TextDecoder().decode(await run(fromB64u(clean), new DecompressionStream("deflate-raw")));
  } catch {
    throw new Error("That link looks damaged.");
  }
}

// getUserMedia failure -> a sentence a person can act on.
export function cameraMessage(err, secure = true) {
  const name = err?.name || "";
  if (!secure) return "The camera only works on a secure (https) page.";
  if (name === "NotAllowedError" || name === "SecurityError") return "Camera access was blocked. Allow the camera for this site in your browser settings, then try again.";
  if (name === "NotFoundError" || name === "OverconstrainedError") return "No camera was found on this device. Paste the code instead.";
  if (name === "NotReadableError" || name === "AbortError") return "The camera is busy in another app. Close it and try again.";
  return "Could not start the camera. Paste the code instead.";
}

// How many bytes each message carries: [[start, end), ...]
export function chunkRanges(size, chunk = CHUNK) {
  const out = [];
  for (let s = 0; s < size; s += chunk) out.push([s, Math.min(size, s + chunk)]);
  return out;
}

export const formatSpeed = (bytesPerSec) => {
  if (!Number.isFinite(bytesPerSec) || bytesPerSec <= 0) return "";
  if (bytesPerSec < 1048576) return `${Math.round(bytesPerSec / 1024)} KB/s`;
  return `${(bytesPerSec / 1048576).toFixed(1)} MB/s`;
};
export const formatEta = (secs) => {
  if (!Number.isFinite(secs) || secs < 0) return "";
  if (secs < 60) return `${Math.max(1, Math.round(secs))} sec left`;
  return `${Math.floor(secs / 60)} min ${Math.round(secs % 60)} sec left`;
};

// Messages on the data channel are JSON text, apart from file bytes (binary). Returns null for anything unexpected.
export function parseMessage(data) {
  if (typeof data !== "string") return null;
  try {
    const m = JSON.parse(data);
    if (!m || typeof m.t !== "string") return null;
    if (m.t === "meta") {
      if (!Array.isArray(m.files) || m.files.length > 500) return null;
      const files = m.files.map((f) => ({ name: String(f.name || "file").slice(0, 200), size: Number(f.size) || 0, type: String(f.type || "") }));
      return { t: "meta", files };
    }
    if (m.t === "start") return { t: "start", i: Number(m.i) || 0 };
    if (m.t === "accept" || m.t === "decline" || m.t === "done") return { t: m.t };
    return null;
  } catch { return null; }
}
export const safeName = (n) => String(n || "file").replace(/[\\/:*?"<>|\u0000-\u001f]/g, "_").slice(0, 150) || "file";
