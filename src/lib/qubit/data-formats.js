// Data-format helpers for the Data tools: YAML, TOML, XML, CSV and query strings to and from JSON, plus JWT, hashing, regex and
// diff. Pure functions only (no DOM), so they run in tests. Everything stays in the browser.

const BAD_KEYS = new Set(["__proto__", "constructor", "prototype"]);
const isObj = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const lineOf = (text, pos) => String(text).slice(0, Math.max(0, pos)).split("\n").length;

// "42" -> 42, "true" -> true, "007" stays text (turning it into 7 would lose data).
export function coerce(s) {
  if (s === "true") return true;
  if (s === "false") return false;
  if (s === "null") return null;
  if (/^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?$/.test(s)) {
    const n = Number(s);
    if (Number.isFinite(n) && String(n) === s) return n;
  }
  return s;
}

export function sortKeysDeep(v) {
  if (Array.isArray(v)) return v.map(sortKeysDeep);
  if (isObj(v)) {
    const out = {};
    for (const k of Object.keys(v).sort()) out[k] = sortKeysDeep(v[k]);
    return out;
  }
  return v;
}

// ─────────────────────────── YAML ───────────────────────────
// A practical subset: block maps and lists, flow [..] and {..}, quoted and plain scalars, comments, | and > blocks.
// Anchors, aliases and tags are not supported and give a clear error.
function stripYamlComment(s) {
  let q = null;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { if (c === "\\" && q === '"') i++; else if (c === q) q = null; continue; }
    if (c === '"' || c === "'") { if (i === 0 || /[\s:\[{,-]/.test(s[i - 1])) q = c; continue; }
    if (c === "#" && (i === 0 || /\s/.test(s[i - 1]))) return s.slice(0, i).trimEnd();
  }
  return s.trimEnd();
}
function findColon(s) {
  let q = null;
  let depth = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { if (c === "\\" && q === '"') i++; else if (c === q) q = null; continue; }
    if (c === '"' || c === "'") { if (i === 0 || /[\s\[{,]/.test(s[i - 1])) q = c; continue; }
    if (c === "[" || c === "{") depth++;
    else if (c === "]" || c === "}") depth--;
    else if (c === ":" && depth === 0 && (i === s.length - 1 || s[i + 1] === " ")) return i;
  }
  return -1;
}
function splitFlow(s) {
  const parts = [];
  let cur = "";
  let depth = 0;
  let q = null;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (q) { cur += ch; if (ch === "\\" && q === '"') { cur += s[++i] ?? ""; } else if (ch === q) q = null; continue; }
    if (ch === '"' || ch === "'") { q = ch; cur += ch; continue; }
    if (ch === "[" || ch === "{") depth++;
    if (ch === "]" || ch === "}") depth--;
    if (ch === "," && depth === 0) { parts.push(cur.trim()); cur = ""; continue; }
    cur += ch;
  }
  if (cur.trim()) parts.push(cur.trim());
  return parts;
}
function yamlKey(s) {
  s = s.trim();
  if (s.startsWith('"') && s.endsWith('"') && s.length > 1) { try { return JSON.parse(s); } catch { return s.slice(1, -1); } }
  if (s.startsWith("'") && s.endsWith("'") && s.length > 1) return s.slice(1, -1).replace(/''/g, "'");
  return s;
}
function yamlScalar(s) {
  s = s.trim();
  if (s === "") return null;
  if (s[0] === "&" || s[0] === "*" || s[0] === "!") throw new Error("Anchors, aliases and tags are not supported here. Write the value out in full.");
  if (s[0] === '"') {
    if (s.length < 2 || !s.endsWith('"')) throw new Error(`A quoted text is not closed: ${s.slice(0, 30)}`);
    try { return JSON.parse(s); } catch { return s.slice(1, -1); }
  }
  if (s[0] === "'") {
    if (s.length < 2 || !s.endsWith("'")) throw new Error(`A quoted text is not closed: ${s.slice(0, 30)}`);
    return s.slice(1, -1).replace(/''/g, "'");
  }
  if (s[0] === "[") {
    if (!s.endsWith("]")) throw new Error(`A list in [ ] is not closed: ${s.slice(0, 30)}`);
    const inner = s.slice(1, -1).trim();
    return inner ? splitFlow(inner).map(yamlScalar) : [];
  }
  if (s[0] === "{") {
    if (!s.endsWith("}")) throw new Error(`A map in { } is not closed: ${s.slice(0, 30)}`);
    const inner = s.slice(1, -1).trim();
    const obj = {};
    if (!inner) return obj;
    for (const part of splitFlow(inner)) {
      const i = findColon(part);
      const key = yamlKey(i === -1 ? part : part.slice(0, i));
      if (BAD_KEYS.has(key)) continue;
      obj[key] = i === -1 ? null : yamlScalar(part.slice(i + 1));
    }
    return obj;
  }
  if (/^(true|True|TRUE)$/.test(s)) return true;
  if (/^(false|False|FALSE)$/.test(s)) return false;
  if (/^(null|Null|NULL|~)$/.test(s)) return null;
  if (/^[-+]?(0|[1-9]\d*)$/.test(s) && Number.isSafeInteger(Number(s))) return Number(s);
  if (/^[-+]?(\d+\.\d*|\.\d+|\d+)([eE][-+]?\d+)?$/.test(s) && Number.isFinite(Number(s))) return Number(s);
  if (/^0x[0-9a-fA-F]+$/.test(s)) return parseInt(s, 16);
  if (/^0o[0-7]+$/.test(s)) return parseInt(s.slice(2), 8);
  return s;
}

export function parseYaml(src) {
  const raw = String(src ?? "").replace(/^﻿/, "").replace(/\r\n?/g, "\n").split("\n");
  let i = 0;
  const blank = (l) => !l.trim() || l.trim().startsWith("#");
  const indentOf = (l) => l.match(/^ */)[0].length;
  const skip = () => { while (i < raw.length && blank(raw[i])) i++; };
  const fail = (msg, at = i) => { throw new Error(`${msg} (line ${at + 1})`); };
  const content = (l) => stripYamlComment(l.trim());
  const isDash = (c) => c === "-" || c.startsWith("- ");

  function blockScalar(header, parentIndent) {
    const fold = header[0] === ">";
    const chomp = header.includes("-") ? "strip" : header.includes("+") ? "keep" : "clip";
    const lines = [];
    let base = -1;
    while (i < raw.length) {
      const l = raw[i];
      if (!l.trim()) { lines.push(""); i++; continue; }
      const ind = indentOf(l);
      if (ind <= parentIndent) break;
      if (base < 0) base = ind;
      if (ind < base) break;
      lines.push(l.slice(base));
      i++;
    }
    let trailing = 0;
    while (lines.length && lines[lines.length - 1] === "") { lines.pop(); trailing++; }
    let text;
    if (fold) {
      text = "";
      lines.forEach((l, k) => {
        if (k === 0) { text = l; return; }
        const prev = lines[k - 1];
        text += l === "" ? "\n" : prev === "" ? l : ` ${l}`;
      });
    } else text = lines.join("\n");
    if (chomp === "strip") return text;
    if (chomp === "keep") return text + "\n".repeat(trailing + (lines.length ? 1 : 0));
    return lines.length ? `${text}\n` : "";
  }

  // The text after "key:" or "- ": a block scalar, a flow collection that may span lines, or a plain value.
  function inline(rest, parentIndent) {
    if (/^[|>][+-]?\d*$/.test(rest)) return blockScalar(rest, parentIndent);
    if (rest[0] === "[" || rest[0] === "{") {
      let text = rest;
      const depthOf = (t) => { let d = 0; let q = null; for (let k = 0; k < t.length; k++) { const c = t[k]; if (q) { if (c === q) q = null; continue; } if (c === '"' || c === "'") q = c; else if (c === "[" || c === "{") d++; else if (c === "]" || c === "}") d--; } return d; };
      while (depthOf(text) > 0 && i < raw.length) { text += ` ${content(raw[i])}`; i++; }
      return yamlScalar(text);
    }
    return yamlScalar(rest);
  }

  function node(indent) {
    const c = content(raw[i]);
    if (isDash(c)) return seq(indent);
    if (findColon(c) !== -1 && c[0] !== "[" && c[0] !== "{") return map(indent);
    i++;
    return inline(c, indent - 1);
  }

  function seq(indent) {
    const arr = [];
    while (i < raw.length) {
      skip();
      if (i >= raw.length || indentOf(raw[i]) !== indent) break;
      const c = content(raw[i]);
      if (!isDash(c)) break;
      const rest = c === "-" ? "" : c.slice(2).trimStart();
      if (rest === "") {
        i++;
        skip();
        arr.push(i < raw.length && indentOf(raw[i]) > indent ? node(indentOf(raw[i])) : null);
      } else {
        const at = indent + (c.length - rest.length);
        raw[i] = " ".repeat(at) + rest;
        arr.push(node(at));
      }
    }
    return arr;
  }

  function map(indent) {
    const obj = {};
    while (i < raw.length) {
      skip();
      if (i >= raw.length || indentOf(raw[i]) !== indent) break;
      const c = content(raw[i]);
      if (isDash(c)) break;
      const at = findColon(c);
      if (at === -1) fail(`Expected "key: value" but found "${c.slice(0, 40)}"`);
      const key = yamlKey(c.slice(0, at));
      const rest = c.slice(at + 1).trim();
      const start = i;
      i++;
      let val;
      if (rest === "") {
        skip();
        if (i < raw.length && indentOf(raw[i]) > indent) val = node(indentOf(raw[i]));
        else if (i < raw.length && indentOf(raw[i]) === indent && isDash(content(raw[i]))) val = seq(indent);
        else val = null;
      } else {
        val = inline(rest, indent);
      }
      if (BAD_KEYS.has(key)) fail(`The key "${key}" is not allowed`, start);
      obj[key] = val;
    }
    if (i < raw.length && !blank(raw[i]) && indentOf(raw[i]) > indent) fail("This line is indented more than the lines above it");
    return obj;
  }

  skip();
  if (i < raw.length && /^---(\s|$)/.test(raw[i])) {
    const after = raw[i].slice(3).trim();
    if (after) raw[i] = after; else i++;
  }
  skip();
  if (i >= raw.length || /^\.\.\.\s*$/.test(raw[i])) return null;
  const root = node(indentOf(raw[i]));
  skip();
  if (i < raw.length && !/^(\.\.\.|---)\s*$/.test(raw[i])) fail("This line does not line up with the rest");
  return root;
}

const YAML_RESERVED = /^(true|false|null|yes|no|on|off|~)$/i;
function yamlText(s) {
  const needs = s === "" || YAML_RESERVED.test(s) || /^[-+]?(\d[\d_]*\.?\d*|\.\d+)([eE][-+]?\d+)?$/.test(s) || /^0[xo]/i.test(s) || /^\d{4}-\d{2}-\d{2}/.test(s)
    || /^[\s\-?:,\[\]{}#&*!|>'"%@`]/.test(s) || /: |\s#|:$/.test(s) || s !== s.trim() || /[\n\r\t\u0000-\u001f\u007f]/.test(s);
  return needs ? JSON.stringify(s) : s;
}
function yamlLines(v, indent) {
  const pad = " ".repeat(indent);
  if (Array.isArray(v)) {
    const out = [];
    for (const item of v) {
      if (item === null || item === undefined) out.push(`${pad}- null`);
      else if (Array.isArray(item) && !item.length) out.push(`${pad}- []`);
      else if (isObj(item) && !Object.keys(item).length) out.push(`${pad}- {}`);
      else if (typeof item === "object") {
        const sub = yamlLines(item, indent + 2);
        sub[0] = `${pad}- ${sub[0].slice(indent + 2)}`;
        out.push(...sub);
      } else out.push(`${pad}- ${yamlValue(item)}`);
    }
    return out;
  }
  const out = [];
  for (const [k, val] of Object.entries(v)) {
    const key = yamlText(k);
    if (val === null || val === undefined) out.push(`${pad}${key}: null`);
    else if (Array.isArray(val) && !val.length) out.push(`${pad}${key}: []`);
    else if (isObj(val) && !Object.keys(val).length) out.push(`${pad}${key}: {}`);
    else if (typeof val === "object") { out.push(`${pad}${key}:`); out.push(...yamlLines(val, indent + 2)); }
    else out.push(`${pad}${key}: ${yamlValue(val)}`);
  }
  return out;
}
function yamlValue(v) {
  if (typeof v === "string") return yamlText(v);
  if (typeof v === "number") return Number.isFinite(v) ? String(v) : Number.isNaN(v) ? ".nan" : v > 0 ? ".inf" : "-.inf";
  return String(v);
}
export function toYaml(value) {
  if (value === undefined) throw new Error("There is nothing to convert");
  if (value === null || typeof value !== "object") return yamlValue(value);
  if (Array.isArray(value) ? !value.length : !Object.keys(value).length) return Array.isArray(value) ? "[]" : "{}";
  return yamlLines(value, 0).join("\n");
}

// ─────────────────────────── TOML ───────────────────────────
export function parseToml(src) {
  const t = String(src ?? "").replace(/^﻿/, "").replace(/\r\n?/g, "\n");
  let p = 0;
  const root = {};
  let cur = root;
  const fail = (msg, at = p) => { throw new Error(`${msg} (line ${lineOf(t, at)})`); };
  const spaces = () => { while (p < t.length && (t[p] === " " || t[p] === "\t")) p++; };
  const comment = () => { if (t[p] === "#") while (p < t.length && t[p] !== "\n") p++; };
  const gap = () => { for (;;) { spaces(); comment(); if (t[p] === "\n") p++; else break; } };

  function keyPath() {
    const parts = [];
    for (;;) {
      spaces();
      let k = "";
      if (t[p] === '"' || t[p] === "'") k = string();
      else {
        const m = /^[A-Za-z0-9_-]+/.exec(t.slice(p, p + 200));
        if (!m) fail("Expected a key name");
        k = m[0];
        p += k.length;
      }
      if (BAD_KEYS.has(k)) fail(`The key "${k}" is not allowed`);
      parts.push(k);
      spaces();
      if (t[p] === ".") { p++; continue; }
      return parts;
    }
  }
  function string() {
    const q = t[p];
    const triple = t.startsWith(q.repeat(3), p);
    const start = p;
    if (triple) {
      p += 3;
      if (t[p] === "\n") p++;
      let out = "";
      for (;;) {
        if (p >= t.length) fail("A multi-line string is not closed", start);
        if (t.startsWith(q.repeat(3), p)) {
          p += 3;
          while (t[p] === q) { out += q; p++; } // up to two extra quotes at the end belong to the text
          return out;
        }
        if (q === '"' && t[p] === "\\") {
          if (t[p + 1] === "\n" || /\s/.test(t[p + 1]) && /^\\[ \t]*\n/.test(t.slice(p, p + 80))) { p++; while (/\s/.test(t[p] || "")) p++; continue; }
          out += esc();
          continue;
        }
        out += t[p++];
      }
    }
    p++;
    let out = "";
    for (;;) {
      if (p >= t.length || t[p] === "\n") fail("A string is not closed", start);
      if (t[p] === q) { p++; return out; }
      if (q === '"' && t[p] === "\\") { out += esc(); continue; }
      out += t[p++];
    }
  }
  function esc() {
    const c = t[p + 1];
    const map = { b: "\b", t: "\t", n: "\n", f: "\f", r: "\r", '"': '"', "\\": "\\" };
    if (c in map) { p += 2; return map[c]; }
    if (c === "u" || c === "U") {
      const n = c === "u" ? 4 : 8;
      const hex = t.slice(p + 2, p + 2 + n);
      if (!new RegExp(`^[0-9a-fA-F]{${n}}$`).test(hex)) fail("A \\u escape needs hex digits");
      p += 2 + n;
      return String.fromCodePoint(parseInt(hex, 16));
    }
    return fail("Unknown escape in a string");
  }
  function value() {
    spaces();
    const c = t[p];
    if (c === '"' || c === "'") return string();
    if (c === "[") {
      p++;
      const arr = [];
      for (;;) {
        gap();
        if (t[p] === "]") { p++; return arr; }
        if (p >= t.length) fail("A list is not closed");
        arr.push(value());
        gap();
        if (t[p] === ",") { p++; continue; }
        if (t[p] === "]") { p++; return arr; }
        fail("Expected a comma or ] in the list");
      }
    }
    if (c === "{") {
      p++;
      const obj = {};
      spaces();
      if (t[p] === "}") { p++; return obj; }
      for (;;) {
        const kp = keyPath();
        spaces();
        if (t[p] !== "=") fail("Expected = after the key");
        p++;
        assign(obj, kp, value());
        spaces();
        if (t[p] === ",") { p++; spaces(); continue; }
        if (t[p] === "}") { p++; return obj; }
        fail("Expected a comma or } in the inline table");
      }
    }
    const m = /^[^\s,\]}#]+(?: \d{2}:\d{2}[^\s,\]}#]*)?/.exec(t.slice(p, p + 200));
    if (!m) fail("Expected a value");
    const raw = m[0];
    p += raw.length;
    if (raw === "true") return true;
    if (raw === "false") return false;
    if (/^[+-]?(inf|nan)$/.test(raw)) return raw.endsWith("nan") ? NaN : raw[0] === "-" ? -Infinity : Infinity;
    const num = raw.replace(/_/g, "");
    if (/^[+-]?(0|[1-9]\d*)$/.test(num)) return Number(num);
    if (/^0x[0-9a-fA-F]+$/.test(num)) return parseInt(num, 16);
    if (/^0o[0-7]+$/.test(num)) return parseInt(num.slice(2), 8);
    if (/^0b[01]+$/.test(num)) return parseInt(num.slice(2), 2);
    if (/^[+-]?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?$/.test(num)) return Number(num);
    if (/^\d{4}-\d{2}-\d{2}([Tt ]\d{2}:\d{2}(:\d{2}(\.\d+)?)?([Zz]|[+-]\d{2}:\d{2})?)?$/.test(raw) || /^\d{2}:\d{2}:\d{2}(\.\d+)?$/.test(raw)) return raw;
    return fail(`"${raw.slice(0, 30)}" is not a valid value. Put text in quotes.`, p - raw.length);
  }
  function walk(base, parts) {
    let o = base;
    for (const k of parts) {
      let next = Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined;
      if (next === undefined) { next = {}; o[k] = next; }
      if (Array.isArray(next)) next = next[next.length - 1];
      if (!isObj(next)) fail(`"${k}" is already used as a plain value`);
      o = next;
    }
    return o;
  }
  function assign(base, parts, val) {
    const o = walk(base, parts.slice(0, -1));
    const k = parts[parts.length - 1];
    if (Object.prototype.hasOwnProperty.call(o, k)) fail(`The key "${k}" is defined twice`);
    o[k] = val;
  }

  for (;;) {
    gap();
    if (p >= t.length) break;
    if (t[p] === "[") {
      const isArr = t[p + 1] === "[";
      p += isArr ? 2 : 1;
      const parts = keyPath();
      spaces();
      if (isArr ? !t.startsWith("]]", p) : t[p] !== "]") fail("Expected ] to close the table name");
      p += isArr ? 2 : 1;
      if (isArr) {
        const parent = walk(root, parts.slice(0, -1));
        const k = parts[parts.length - 1];
        if (!Object.prototype.hasOwnProperty.call(parent, k)) parent[k] = [];
        if (!Array.isArray(parent[k])) fail(`"${k}" is already defined as a table`);
        const fresh = {};
        parent[k].push(fresh);
        cur = fresh;
      } else cur = walk(root, parts);
    } else {
      const kp = keyPath();
      spaces();
      if (t[p] !== "=") fail("Expected = after the key");
      p++;
      assign(cur, kp, value());
    }
    spaces();
    comment();
    if (p < t.length && t[p] !== "\n") fail("Unexpected text after the value");
  }
  return root;
}

const tomlKey = (k) => (/^[A-Za-z0-9_-]+$/.test(k) ? k : tomlString(k));
const tomlString = (s) => JSON.stringify(s).replace(/\u007f/g, "\\u007F");
function tomlInline(v) {
  if (typeof v === "string") return tomlString(v);
  if (typeof v === "number") return Number.isNaN(v) ? "nan" : !Number.isFinite(v) ? (v > 0 ? "inf" : "-inf") : String(v);
  if (typeof v === "boolean") return String(v);
  if (Array.isArray(v)) return `[${v.filter((x) => x !== null && x !== undefined).map(tomlInline).join(", ")}]`;
  if (isObj(v)) {
    const parts = Object.entries(v).filter(([, x]) => x !== null && x !== undefined).map(([k, x]) => `${tomlKey(k)} = ${tomlInline(x)}`);
    return parts.length ? `{ ${parts.join(", ")} }` : "{}";
  }
  return tomlString(String(v));
}
export function countNulls(v) {
  if (v === null || v === undefined) return 1;
  if (Array.isArray(v)) return v.reduce((n, x) => n + countNulls(x), 0);
  if (isObj(v)) return Object.values(v).reduce((n, x) => n + countNulls(x), 0);
  return 0;
}
export function toToml(obj) {
  if (!isObj(obj)) throw new Error("TOML needs an object at the top, like {\"name\": \"x\"}. Wrap your value in an object first.");
  const lines = [];
  const arrayOfTables = (v) => Array.isArray(v) && v.length > 0 && v.every(isObj);
  function table(o, path) {
    const entries = Object.entries(o).filter(([, v]) => v !== null && v !== undefined);
    for (const [k, v] of entries) if (!isObj(v) && !arrayOfTables(v)) lines.push(`${tomlKey(k)} = ${tomlInline(v)}`);
    for (const [k, v] of entries) {
      const full = path ? `${path}.${tomlKey(k)}` : tomlKey(k);
      if (isObj(v)) { if (lines.length) lines.push(""); lines.push(`[${full}]`); table(v, full); }
      else if (arrayOfTables(v)) for (const item of v) { if (lines.length) lines.push(""); lines.push(`[[${full}]]`); table(item, full); }
    }
  }
  table(obj, "");
  return lines.join("\n");
}

// ─────────────────────────── XML ───────────────────────────
const ENTITIES = { lt: "<", gt: ">", amp: "&", quot: '"', apos: "'" };
const unescapeXml = (s) => s.replace(/&(#x[0-9a-fA-F]+|#\d+|[a-zA-Z]+);/g, (m, e) => {
  if (e[0] === "#") { const n = e[1] === "x" ? parseInt(e.slice(2), 16) : Number(e.slice(1)); try { return String.fromCodePoint(n); } catch { return m; } }
  return e in ENTITIES ? ENTITIES[e] : m;
});
const escapeXml = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const escapeAttr = (s) => escapeXml(s).replace(/"/g, "&quot;");

// -> { name, attrs: {}, children: [node], text } for the root element.
export function parseXml(src) {
  const t = String(src ?? "").replace(/^﻿/, "").replace(/\r\n?/g, "\n");
  let p = 0;
  const fail = (msg, at = p) => { throw new Error(`Invalid XML: ${msg} (line ${lineOf(t, at)})`); };
  const NAME = /^[A-Za-z_:][-A-Za-z0-9_:.]*/;
  function misc() {
    for (;;) {
      while (/\s/.test(t[p] || "")) p++;
      if (t.startsWith("<?", p)) { const e = t.indexOf("?>", p); if (e < 0) fail("a <? ?> instruction is not closed"); p = e + 2; }
      else if (t.startsWith("<!--", p)) { const e = t.indexOf("-->", p); if (e < 0) fail("a comment is not closed"); p = e + 3; }
      else if (t.startsWith("<!DOCTYPE", p)) { let d = 0; while (p < t.length) { if (t[p] === "[") d++; else if (t[p] === "]") d--; else if (t[p] === ">" && d <= 0) { p++; break; } p++; } }
      else return;
    }
  }
  function element() {
    const open = p;
    p++;
    const m = NAME.exec(t.slice(p, p + 200));
    if (!m) fail("expected a tag name after <");
    const node = { name: m[0], attrs: {}, children: [], text: "" };
    p += m[0].length;
    for (;;) {
      while (/\s/.test(t[p] || "")) p++;
      if (t[p] === "/" && t[p + 1] === ">") { p += 2; return node; }
      if (t[p] === ">") { p++; break; }
      if (p >= t.length) fail(`<${node.name}> is not closed`, open);
      const a = NAME.exec(t.slice(p, p + 200));
      if (!a) fail(`unexpected "${t[p]}" inside <${node.name}>`);
      p += a[0].length;
      while (/\s/.test(t[p] || "")) p++;
      if (t[p] !== "=") fail(`attribute ${a[0]} needs ="value"`);
      p++;
      while (/\s/.test(t[p] || "")) p++;
      const q = t[p];
      if (q !== '"' && q !== "'") fail(`attribute ${a[0]} needs quotes around its value`);
      const e = t.indexOf(q, p + 1);
      if (e < 0) fail(`attribute ${a[0]} is not closed`);
      if (Object.prototype.hasOwnProperty.call(node.attrs, a[0])) fail(`attribute ${a[0]} appears twice on <${node.name}>`);
      node.attrs[a[0]] = unescapeXml(t.slice(p + 1, e));
      p = e + 1;
    }
    const texts = [];
    for (;;) {
      const lt = t.indexOf("<", p);
      if (lt < 0) fail(`<${node.name}> is not closed`, open);
      if (lt > p) texts.push(unescapeXml(t.slice(p, lt)));
      p = lt;
      if (t.startsWith("</", p)) {
        const e = t.indexOf(">", p);
        const close = t.slice(p + 2, e < 0 ? p + 2 : e).trim();
        if (e < 0 || close !== node.name) fail(`expected </${node.name}> but found </${close}>`);
        p = e + 1;
        break;
      }
      if (t.startsWith("<!--", p)) { const e = t.indexOf("-->", p); if (e < 0) fail("a comment is not closed"); p = e + 3; continue; }
      if (t.startsWith("<![CDATA[", p)) { const e = t.indexOf("]]>", p); if (e < 0) fail("a CDATA block is not closed"); texts.push(t.slice(p + 9, e)); p = e + 3; continue; }
      if (t.startsWith("<?", p)) { const e = t.indexOf("?>", p); if (e < 0) fail("a <? ?> instruction is not closed"); p = e + 2; continue; }
      node.children.push(element());
    }
    node.text = texts.map((s) => s.trim()).filter(Boolean).join(" ");
    return node;
  }
  misc();
  if (t[p] !== "<") fail("no root element found");
  const root = element();
  misc();
  if (p < t.length) fail("extra content after the root element");
  return root;
}

export function xmlToJson(src, { attrPrefix = "@", textKey = "#text", convert = true } = {}) {
  const val = (s) => (convert ? coerce(s) : s);
  function conv(n) {
    const obj = {};
    for (const [k, v] of Object.entries(n.attrs)) obj[attrPrefix + k] = val(v);
    if (!n.children.length) {
      if (!Object.keys(obj).length) return n.text === "" ? null : val(n.text);
      if (n.text !== "") obj[textKey] = val(n.text);
      return obj;
    }
    for (const c of n.children) {
      if (BAD_KEYS.has(c.name)) continue;
      const v = conv(c);
      if (Object.prototype.hasOwnProperty.call(obj, c.name)) {
        if (!Array.isArray(obj[c.name]) || obj[c.name].__single) obj[c.name] = [obj[c.name]];
        obj[c.name].push(v);
      } else obj[c.name] = v;
    }
    if (n.text !== "") obj[textKey] = val(n.text);
    return obj;
  }
  const root = parseXml(src);
  return { [root.name]: conv(root) };
}

export function jsonToXml(value, { rootName = "root", attrPrefix = "@", textKey = "#text", indent = 2, declaration = true } = {}) {
  const name = (n) => { let s = String(n).replace(/[^\p{L}\p{M}\p{N}_.:-]/gu, "_"); if (!/^[\p{L}_]/u.test(s)) s = `_${s}`; return s; };
  const pad = (d) => (indent ? " ".repeat(indent * d) : "");
  const nl = indent ? "\n" : "";
  const scalar = (v) => escapeXml(v);
  function build(val, tag, d) {
    if (Array.isArray(val)) return val.map((v) => build(v, tag, d)).join(nl);
    if (val === null || val === undefined) return `${pad(d)}<${tag}/>`;
    if (!isObj(val)) return `${pad(d)}<${tag}>${scalar(val)}</${tag}>`;
    let attrs = "";
    const kids = [];
    let text = "";
    for (const [k, v] of Object.entries(val)) {
      if (k === textKey) text = v === null || v === undefined ? "" : scalar(v);
      else if (k.startsWith(attrPrefix) && k.length > attrPrefix.length && !isObj(v) && !Array.isArray(v)) attrs += ` ${name(k.slice(attrPrefix.length))}="${v === null || v === undefined ? "" : escapeAttr(v)}"`;
      else kids.push(build(v, name(k), d + 1));
    }
    if (!kids.length) return text ? `${pad(d)}<${tag}${attrs}>${text}</${tag}>` : `${pad(d)}<${tag}${attrs}/>`;
    const body = (text ? `${pad(d + 1)}${text}${nl}` : "") + kids.join(nl);
    return `${pad(d)}<${tag}${attrs}>${nl}${body}${nl}${pad(d)}</${tag}>`;
  }
  const head = declaration ? `<?xml version="1.0" encoding="UTF-8"?>${nl}` : "";
  const keys = isObj(value) ? Object.keys(value) : [];
  if (keys.length === 1 && !keys[0].startsWith(attrPrefix) && keys[0] !== textKey && !Array.isArray(value[keys[0]])) return head + build(value[keys[0]], name(keys[0]), 0);
  if (Array.isArray(value)) return head + build({ item: value }, name(rootName), 0);
  return head + build(value, name(rootName), 0);
}

// ─────────────────────────── CSV ───────────────────────────
export function detectDelimiter(text) {
  const first = String(text || "").split(/\r?\n/).find((l) => l.trim()) || "";
  let best = ",";
  let n = 0;
  for (const d of [",", ";", "\t", "|"]) { const c = first.split(d).length - 1; if (c > n) { n = c; best = d; } }
  return best;
}
export function parseCsvText(text, delimiter = ",") {
  const src = String(text || "").replace(/^﻿/, "");
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  let wasQuoted = false;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (quoted) {
      if (c === '"') { if (src[i + 1] === '"') { field += '"'; i++; } else quoted = false; } else field += c;
      continue;
    }
    if (c === '"' && field === "") { quoted = true; wasQuoted = true; }
    else if (c === delimiter) { row.push(field); field = ""; wasQuoted = false; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && src[i + 1] === "\n") i++;
      row.push(field); rows.push(row); row = []; field = ""; wasQuoted = false;
    } else field += c;
  }
  if (quoted) throw new Error("A quoted CSV value is never closed");
  if (field !== "" || row.length || wasQuoted) { row.push(field); rows.push(row); }
  return rows.filter((r) => !(r.length === 1 && r[0] === ""));
}
export function csvToJson(text, { delimiter = "auto", convert = true } = {}) {
  const d = delimiter === "auto" ? detectDelimiter(text) : delimiter;
  const rows = parseCsvText(text, d);
  if (!rows.length) return [];
  const seen = new Map();
  const head = rows[0].map((h, i) => {
    let n = h.trim() || `column${i + 1}`;
    const c = (seen.get(n) || 0) + 1;
    seen.set(n, c);
    if (c > 1) n = `${n}_${c}`;
    return BAD_KEYS.has(n) ? `_${n}` : n;
  });
  return rows.slice(1).map((r) => {
    const o = {};
    head.forEach((h, i) => { o[h] = r[i] === undefined ? null : convert ? coerce(r[i]) : r[i]; });
    return o;
  });
}
export function jsonToCsv(value, { delimiter = "," } = {}) {
  const list = Array.isArray(value) ? value : [value];
  if (!list.length) return "";
  if (list.every((x) => x === null || typeof x !== "object")) return ["value", ...list.map(csvCell(delimiter))].join("\n");
  const rows = list.map((x) => (isObj(x) ? x : { value: x }));
  const keys = [];
  const seen = new Set();
  for (const r of rows) for (const k of Object.keys(r)) if (!seen.has(k)) { seen.add(k); keys.push(k); }
  const cell = csvCell(delimiter);
  return [keys.map(cell).join(delimiter), ...rows.map((r) => keys.map((k) => cell(r[k])).join(delimiter))].join("\n");
}
const csvCell = (delimiter) => (v) => {
  if (v === null || v === undefined) return "";
  const s = typeof v === "object" ? JSON.stringify(v) : String(v);
  return s.includes(delimiter) || /["\n\r]/.test(s) || s !== s.trim() ? `"${s.replace(/"/g, '""')}"` : s;
};

// ─────────────────────────── Query strings ───────────────────────────
export function jsonToQuery(value, { arrays = "index" } = {}) {
  if (!isObj(value)) throw new Error("A query string needs a JSON object, like {\"q\": \"tools\"}.");
  const parts = [];
  const enc = encodeURIComponent;
  (function walk(v, prefix) {
    if (Array.isArray(v)) v.forEach((x, i) => walk(x, arrays === "bracket" ? `${prefix}[]` : arrays === "repeat" ? prefix : `${prefix}[${i}]`));
    else if (isObj(v)) for (const [k, x] of Object.entries(v)) walk(x, prefix ? `${prefix}[${k}]` : k);
    else parts.push(`${enc(prefix).replace(/%5B/gi, "[").replace(/%5D/gi, "]")}=${enc(v === null || v === undefined ? "" : v)}`);
  })(value, "");
  return parts.join("&");
}
export function queryToJson(text, { convert = true } = {}) {
  let q = String(text || "").trim();
  const hash = q.indexOf("#");
  if (hash >= 0) q = q.slice(0, hash);
  const mark = q.indexOf("?");
  if (mark >= 0) q = q.slice(mark + 1);
  const out = {};
  if (!q) return out;
  const dec = (s) => { try { return decodeURIComponent(s.replace(/\+/g, " ")); } catch { throw new Error(`"${s.slice(0, 30)}" has a broken % sequence`); } };
  for (const pair of q.split("&")) {
    if (!pair) continue;
    const eq = pair.indexOf("=");
    const key = dec(eq === -1 ? pair : pair.slice(0, eq));
    const raw = eq === -1 ? "" : dec(pair.slice(eq + 1));
    const val = convert ? coerce(raw) : raw;
    const m = /^([^\[\]]+)((?:\[[^\[\]]*\])*)$/.exec(key);
    if (!m || BAD_KEYS.has(m[1])) { if (!BAD_KEYS.has(key)) out[key] = val; continue; }
    const path = [m[1], ...[...m[2].matchAll(/\[([^\[\]]*)\]/g)].map((x) => x[1])];
    if (path.some((k) => BAD_KEYS.has(k))) continue;
    let cur = out;
    for (let i = 0; i < path.length; i++) {
      const k = path[i];
      const last = i === path.length - 1;
      const next = path[i + 1];
      if (last) {
        if (k === "") cur.push(val);
        else if (Object.prototype.hasOwnProperty.call(cur, k)) cur[k] = Array.isArray(cur[k]) ? [...cur[k], val] : [cur[k], val];
        else cur[k] = val;
      } else {
        if (k === "") { const o = next === "" ? [] : {}; cur.push(o); cur = o; continue; }
        if (!Object.prototype.hasOwnProperty.call(cur, k) || typeof cur[k] !== "object" || cur[k] === null) cur[k] = next === "" ? [] : {};
        cur = cur[k];
      }
    }
  }
  return out;
}

// ─────────────────────────── JWT ───────────────────────────
function b64urlJson(part, what) {
  let s = String(part).replace(/-/g, "+").replace(/_/g, "/");
  s += "=".repeat((4 - (s.length % 4)) % 4);
  let bin;
  try { bin = atob(s); } catch { throw new Error(`The ${what} is not valid Base64`); }
  const text = new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
  try { return JSON.parse(text); } catch { throw new Error(`The ${what} is not valid JSON`); }
}
export function decodeJwt(token, now = Date.now()) {
  const parts = String(token || "").trim().replace(/^Bearer\s+/i, "").split(".");
  if (parts.length < 2 || parts.length > 3) throw new Error("A JWT has two or three parts joined by dots (header.payload.signature)");
  const header = b64urlJson(parts[0], "header");
  const payload = b64urlJson(parts[1], "payload");
  const when = (s) => (typeof s === "number" && Number.isFinite(s) ? new Date(s * 1000).toISOString() : null);
  const exp = payload && typeof payload === "object" ? payload.exp : undefined;
  const nbf = payload && typeof payload === "object" ? payload.nbf : undefined;
  const warnings = [];
  if (header && header.alg === "none") warnings.push('This token says alg "none": it has no signature, so anyone could have written it.');
  if (typeof exp === "number" && exp * 1000 < now) warnings.push("This token has expired.");
  if (typeof nbf === "number" && nbf * 1000 > now) warnings.push("This token is not valid yet (nbf is in the future).");
  return {
    header, payload, signature: parts[2] || "",
    expiresAt: when(exp), issuedAt: when(payload && payload.iat), notBefore: when(nbf),
    expired: typeof exp === "number" ? exp * 1000 < now : null,
    warnings,
  };
}

// ─────────────────────────── Hashes ───────────────────────────
// MD5 is not in the browser's crypto, so it is written out here.
export function md5(bytes) {
  const K = Array.from({ length: 64 }, (_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 2 ** 32) >>> 0);
  const S = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
  const len = bytes.length;
  const total = (((len + 8) >> 6) + 1) << 6;
  const buf = new Uint8Array(total);
  buf.set(bytes);
  buf[len] = 0x80;
  const dv = new DataView(buf.buffer);
  dv.setUint32(total - 8, (len << 3) >>> 0, true);
  dv.setUint32(total - 4, Math.floor(len / 2 ** 29), true);
  let a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476;
  for (let off = 0; off < total; off += 64) {
    const M = Array.from({ length: 16 }, (_, i) => dv.getUint32(off + i * 4, true));
    let A = a0, B = b0, C = c0, D = d0;
    for (let i = 0; i < 64; i++) {
      let F, g;
      if (i < 16) { F = (B & C) | (~B & D); g = i; }
      else if (i < 32) { F = (D & B) | (~D & C); g = (5 * i + 1) % 16; }
      else if (i < 48) { F = B ^ C ^ D; g = (3 * i + 5) % 16; }
      else { F = C ^ (B | ~D); g = (7 * i) % 16; }
      F = (F + A + K[i] + M[g]) >>> 0;
      A = D; D = C; C = B;
      const s = S[(i >> 4) * 4 + (i % 4)];
      B = (B + ((F << s) | (F >>> (32 - s)))) >>> 0;
    }
    a0 = (a0 + A) >>> 0; b0 = (b0 + B) >>> 0; c0 = (c0 + C) >>> 0; d0 = (d0 + D) >>> 0;
  }
  const out = new Uint8Array(16);
  const o = new DataView(out.buffer);
  [a0, b0, c0, d0].forEach((v, i) => o.setUint32(i * 4, v, true));
  return out;
}
export const HASH_ALGOS = ["MD5", "SHA-1", "SHA-256", "SHA-384", "SHA-512"];
export const toHex = (bytes) => Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
export function toBase64(bytes) {
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}
export async function hashBytes(bytes, algo) {
  if (algo === "MD5") return md5(bytes);
  if (!HASH_ALGOS.includes(algo)) throw new Error(`Unknown hash: ${algo}`);
  return new Uint8Array(await globalThis.crypto.subtle.digest(algo, bytes));
}

// ─────────────────────────── Regex ───────────────────────────
// A regex that backtracks badly can freeze a page, so the component runs this in a worker with a time limit.
export function runRegex({ pattern, flags = "g", text = "", replacement = null, limit = 1000 }) {
  let f = String(flags).replace(/[^dgimsuvy]/g, "");
  f = [...new Set(f)].join("");
  if (!f.includes("g")) f += "g";
  let re;
  try { re = new RegExp(pattern, f); } catch (e) { return { ok: false, error: String(e.message || e).replace(/^Invalid regular expression: /, "") }; }
  const matches = [];
  let truncated = false;
  for (const m of String(text).matchAll(re)) {
    if (matches.length >= limit) { truncated = true; break; }
    matches.push({ index: m.index, text: m[0], groups: m.slice(1).map((g) => (g === undefined ? null : g)), named: m.groups ? { ...m.groups } : {} });
  }
  const out = { ok: true, flags: f, matches, truncated };
  if (replacement !== null) out.replaced = String(text).replace(re, replacement);
  return out;
}

// ─────────────────────────── Diff ───────────────────────────
// Line diff. Equal lines at both ends are peeled off first so big files with a few changes stay quick.
export function diffLines(aText, bText, { ignoreCase = false, ignoreSpace = false } = {}) {
  const split = (s) => { const l = String(s ?? "").replace(/\r\n?/g, "\n").split("\n"); if (l.length && l[l.length - 1] === "" && l.length > 1) l.pop(); return s === "" ? [] : l; };
  const a = split(aText);
  const b = split(bText);
  const key = (l) => { let k = l; if (ignoreSpace) k = k.replace(/\s+/g, " ").trim(); if (ignoreCase) k = k.toLowerCase(); return k; };
  const ka = a.map(key);
  const kb = b.map(key);
  let s = 0;
  while (s < a.length && s < b.length && ka[s] === kb[s]) s++;
  let ea = a.length;
  let eb = b.length;
  while (ea > s && eb > s && ka[ea - 1] === kb[eb - 1]) { ea--; eb--; }
  const n = ea - s;
  const m = eb - s;
  if (n > 4000 || m > 4000) throw new Error("These texts differ over too many lines to compare here (limit about 4000 changed lines each).");
  const w = m + 1;
  const dp = new Uint16Array((n + 1) * w);
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i * w + j] = ka[s + i] === kb[s + j] ? dp[(i + 1) * w + j + 1] + 1 : Math.max(dp[(i + 1) * w + j], dp[i * w + j + 1]);
  const ops = [];
  let aNo = 1;
  let bNo = 1;
  const push = (type, text) => { ops.push({ type, text, a: type === "add" ? null : aNo, b: type === "del" ? null : bNo }); if (type !== "add") aNo++; if (type !== "del") bNo++; };
  for (let k = 0; k < s; k++) push("eq", a[k]);
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (ka[s + i] === kb[s + j]) { push("eq", a[s + i]); i++; j++; }
    else if (dp[(i + 1) * w + j] >= dp[i * w + j + 1]) { push("del", a[s + i]); i++; }
    else { push("add", b[s + j]); j++; }
  }
  while (i < n) { push("del", a[s + i]); i++; }
  while (j < m) { push("add", b[s + j]); j++; }
  for (let k = ea; k < a.length; k++) push("eq", a[k]);
  const stats = { added: ops.filter((o) => o.type === "add").length, removed: ops.filter((o) => o.type === "del").length, same: ops.filter((o) => o.type === "eq").length };
  return { ops, stats };
}
export function diffToText(ops) {
  return ops.map((o) => `${o.type === "add" ? "+ " : o.type === "del" ? "- " : "  "}${o.text}`).join("\n");
}

// ─────────────────────────── JWT signature check ───────────────────────────
// Only the shared-secret kinds (HS256, HS384, HS512) can be checked here. RSA and ECDSA tokens need the issuer's public key.
export async function verifyJwtHmac(token, secret) {
  const parts = String(token || "").trim().replace(/^Bearer\s+/i, "").split(".");
  if (parts.length !== 3 || !parts[2]) return { checked: false, reason: "This token has no signature part." };
  const header = b64urlJson(parts[0], "header");
  const hash = { HS256: "SHA-256", HS384: "SHA-384", HS512: "SHA-512" }[header && header.alg];
  if (!hash) return { checked: false, reason: `Tokens signed with ${header && header.alg ? header.alg : "this method"} cannot be checked with a secret here.` };
  const key = await globalThis.crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash }, false, ["sign"]);
  const sig = new Uint8Array(await globalThis.crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${parts[0]}.${parts[1]}`)));
  const want = toBase64(sig).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return { checked: true, valid: want === parts[2].replace(/=+$/, "") };
}
