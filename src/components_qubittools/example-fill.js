// Fills a tool with an example: sample values for its boxes, or a small sample file made on the spot.
import { makeZip } from "@/lib/qubit/zip.js";

const BOX = "input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=search]):not([readonly]):not(:disabled),textarea:not([readonly]):not(:disabled),select:not(:disabled)";
// Buttons that start a microphone, save something or send something are never pressed for the visitor.
const LEAVE = /record|micro|camera|screen|download|save|share|send|receive|connect|location|copy|print|delete|clear|reset|remove|sign|play|start|begin|upload|select|choose|add\b|open\b|stop|pin\b|short link|room|capture|ping/i;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const CSV = "name,city,amount\nAsha,Pune,120\nBen,Leeds,85\nMaya,Lyon,240\nSam,Austin,60\n", JSON_TEXT = JSON.stringify([{ name: "Asha", city: "Pune", amount: 120 }, { name: "Ben", city: "Leeds", amount: 85 }], null, 2);
const TEXTS = {
  csv: ["sample.csv", "text/csv", CSV], tsv: ["sample.tsv", "text/tab-separated-values", CSV.replace(/,/g, "\t")], json: ["sample.json", "application/json", JSON_TEXT],
  xml: ["sample.xml", "application/xml", '<?xml version="1.0"?>\n<people>\n  <person><name>Asha</name><city>Pune</city></person>\n  <person><name>Ben</name><city>Leeds</city></person>\n</people>'],
  yaml: ["sample.yaml", "text/yaml", "people:\n  - name: Asha\n    city: Pune\n  - name: Ben\n    city: Leeds\n"], yml: ["sample.yml", "text/yaml", "name: Asha\ncity: Pune\n"],
  sql: ["sample.sql", "text/plain", "CREATE TABLE people (name TEXT, city TEXT, amount INT);\nINSERT INTO people (name, city, amount) VALUES ('Asha', 'Pune', 120), ('Ben', 'Leeds', 85);"],
  srt: ["sample.srt", "text/plain", "1\n00:00:00,500 --> 00:00:01,500\nHello and welcome.\n\n2\n00:00:01,600 --> 00:00:02,800\nThis is a sample.\n"], vtt: ["sample.vtt", "text/vtt", "WEBVTT\n\n00:00.500 --> 00:01.500\nHello and welcome.\n"],
  html: ["sample.html", "text/html", "<h1>Fresh bread</h1><p>Baked <b>every morning</b>.</p><ul><li>Rye</li><li>Sourdough</li></ul>"], md: ["sample.md", "text/markdown", "# Fresh bread\n\nBaked **every morning**.\n\n- Rye\n- Sourdough\n"],
  txt: ["sample.txt", "text/plain", "Fresh bread is baked every morning.\nThe rye loaf is ready at seven.\nCakes can be ordered a day before."],
};
const text = (k) => new File([TEXTS[k][2]], TEXTS[k][0], { type: TEXTS[k][1] });

function draw(c, t = 0, n = 1) {
  const g = c.getContext("2d"), { width: w, height: h } = c, sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, "#2563eb"); sky.addColorStop(1, "#fde68a"); g.fillStyle = sky; g.fillRect(0, 0, w, h);
  g.fillStyle = "#fbbf24"; g.beginPath(); g.arc(w * (0.2 + 0.6 * t), h * 0.32, h * 0.11, 0, 7); g.fill();
  for (const [k, top] of [["#15803d", 0.62], ["#166534", 0.76]]) { g.fillStyle = k; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, h * (top + 0.07 * Math.sin(x / w * 7 + top * 9 + n))); g.lineTo(w, h); g.fill(); }
  g.fillStyle = "#fff"; g.font = `700 ${Math.round(h / 9)}px sans-serif`; g.textAlign = "center"; g.fillText(n > 1 ? `Sample ${n}` : "Sample", w / 2, h * 0.55);
}
const canvas = (w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h });
async function picture(n = 1) { const c = canvas(1200, 800); draw(c, n / 4, n); const b = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.9)); return new File([b], `sample-${n}.jpg`, { type: "image/jpeg" }); }
async function pdf(n = 1) {
  const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib"), d = await PDFDocument.create(), f = await d.embedFont(StandardFonts.Helvetica);
  for (let i = 1; i <= 3; i++) { const p = d.addPage([595, 842]); p.drawText(`Sample ${n}, page ${i}`, { x: 60, y: 740, size: 28, font: f, color: rgb(0.15, 0.2, 0.5) }); ["Fresh bread is baked every morning.", "The rye loaf is ready at seven.", "Cakes can be ordered a day before."].forEach((x, k) => p.drawText(x, { x: 60, y: 690 - k * 24, size: 14, font: f })); }
  return new File([await d.save()], `sample-${n}.pdf`, { type: "application/pdf" });
}
async function sound(n = 1) {
  const { encodeWav } = await import("@/lib/qubit/audio.js"), rate = 44100, notes = [262, 330, 392, 523, 392, 330], ch = new Float32Array(rate * 3);
  for (let i = 0; i < ch.length; i++) { const t = i / rate, k = Math.floor(t * 2), u = t * 2 - k; ch[i] = 0.4 * Math.sin(2 * Math.PI * notes[(k + n - 1) % 6] * t) * Math.min(1, u * 20) * (1 - u) ** 1.5; }
  const w = encodeWav([ch, ch], rate); return new File([w], `sample-${n}.wav`, { type: "audio/wav" });
}
async function film() {
  const type = ["video/mp4", "video/webm;codecs=vp9,opus", "video/webm"].find((t) => window.MediaRecorder?.isTypeSupported(t)); if (!type) throw new Error("This browser cannot make a sample video.");
  const c = canvas(640, 360), s = c.captureStream(25), ctx = new AudioContext(), o = ctx.createOscillator(), g = ctx.createGain(), to = ctx.createMediaStreamDestination(); g.gain.value = 0.15; o.frequency.value = 330; o.connect(g).connect(to); o.start(); to.stream.getAudioTracks().forEach((t) => s.addTrack(t));
  const rec = new MediaRecorder(s, { mimeType: type }), parts = [], done = new Promise((r) => { rec.onstop = r; }); rec.ondataavailable = (e) => parts.push(e.data); draw(c); rec.start();
  const t0 = performance.now(); while (performance.now() - t0 < 3000) { draw(c, (performance.now() - t0) / 3000); await wait(40); }
  rec.stop(); await done; o.stop(); ctx.close(); const kind = type.split(";")[0]; return new File(parts, `sample.${kind.slice(6)}`, { type: kind });
}
const bytes = (s) => new TextEncoder().encode(s);
async function word() { const { buildDocx } = await import("@/lib/qubit/office.js"), made = await buildDocx([{ type: "h", level: 1, runs: [{ text: "Fresh bread" }] }, { type: "p", runs: [{ text: "Fresh bread is baked every morning." }] }, { type: "p", runs: [{ text: "The rye loaf is ready at seven." }] }]); return new File([made], "sample.docx", { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" }); }
async function book(n = 1) {
  const x = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', ns = "http://schemas.openxmlformats.org", rows = CSV.trim().split("\n").map((l) => l.split(","));
  const sheet = rows.map((r, i) => `<row r="${i + 1}">${r.map((v, k) => { const at = `${"ABC"[k]}${i + 1}`; return /^\d+$/.test(v) ? `<c r="${at}"><v>${v}</v></c>` : `<c r="${at}" t="inlineStr"><is><t>${v}</t></is></c>`; }).join("")}</row>`).join("");
  const files = { "[Content_Types].xml": `<Types xmlns="${ns}/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>${["Sales", "Returns"].map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")}</Types>`, "_rels/.rels": `<Relationships xmlns="${ns}/package/2006/relationships"><Relationship Id="rId1" Type="${ns}/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`, "xl/workbook.xml": `<workbook xmlns="${ns}/spreadsheetml/2006/main" xmlns:r="${ns}/officeDocument/2006/relationships"><sheets><sheet name="Sales" sheetId="1" r:id="rId1"/><sheet name="Returns" sheetId="2" r:id="rId2"/></sheets></workbook>`, "xl/_rels/workbook.xml.rels": `<Relationships xmlns="${ns}/package/2006/relationships">${[1, 2].map((i) => `<Relationship Id="rId${i}" Type="${ns}/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i}.xml"/>`).join("")}</Relationships>` };
  for (const i of [1, 2]) files[`xl/worksheets/sheet${i}.xml`] = `<worksheet xmlns="${ns}/spreadsheetml/2006/main"><sheetData>${sheet}</sheetData></worksheet>`;
  const made = makeZip(Object.entries(files).map(([name, t]) => ({ name, data: bytes(x + t) }))); return new File([made], `sample-${n}.xlsx`, { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
}
/** One sample file, or two when the tool takes several. */
async function filesFor(input) {
  const a = (input.accept || "").toLowerCase(), many = input.multiple ? [1, 2] : [1], all = (f) => Promise.all(many.map(f));
  if (/pdf/.test(a)) return all(pdf); if (/docx/.test(a)) return [await word()]; if (/xlsx/.test(a)) return all(book);
  const k = Object.keys(TEXTS).find((x) => new RegExp(`\\.${x}\\b`).test(a) || a.includes(`text/${x}`)); if (k) return [text(k)];
  if (/image/.test(a)) return all(picture); if (/audio/.test(a)) return all(sound); if (/video/.test(a)) return [await film()];
  return [text("txt")];
}

// Words in a box's label, and what fits there.
const WORDS = [[/e-?mail/i, "asha@example.com"], [/phone|mobile|whatsapp/i, "+14155550132"], [/url|website|web ?page|web address|link\b/i, "https://example.com/page"], [/domain|host/i, "example.com"], [/ip address|\bip\b/i, "8.8.8.8"], [/pass(word|phrase)|secret/i, "Sample-pass-2468"], [/hex|colou?r/i, "#2563eb"], [/json/i, JSON_TEXT], [/xml/i, TEXTS.xml[2]], [/yaml/i, TEXTS.yaml[2]], [/csv/i, CSV], [/sql/i, TEXTS.sql[2]], [/html/i, TEXTS.html[2]], [/markdown/i, TEXTS.md[2]], [/partner|second name|their name|crush/i, "Rohan"], [/surname|last name/i, "Verma"], [/name/i, "Asha"], [/city|place|town/i, "New Delhi"], [/numbers|values|data/i, "12, 7, 25, 18, 9"], [/title|headline|subject/i, "How to bake bread at home"], [/tags|keywords|words/i, "bread, baking, sourdough"], [/date/i, "1994-08-15"], [/time/i, "10:30"]];
const OPTIONAL = /\boptional\b|only if|leave (it |this )?(blank|empty)/i;
const cut = (t) => t.replace(/^\s*(e\.?g\.?|for example|example|such as|try)[:,]?\s*/i, "").replace(/[…]|\.\.\.$/g, "").trim();
function valueFor(b, n) {
  const label = [b.labels?.[0]?.textContent, b.getAttribute("aria-label"), b.name].filter(Boolean).join(" "), ph = b.getAttribute("placeholder") || "", eg = /^\s*(e\.?g|for example|example|such as)/i.test(ph) || (/\d/.test(ph) && !/\b(enter|type|paste|your)\b/i.test(ph)) ? cut(ph) : "";
  if (b.type === "date") return n ? "1996-03-21" : "1994-08-15"; if (b.type === "time") return "10:30"; if (b.type === "datetime-local") return "2026-01-15T10:30"; if (b.type === "month") return "2026-01"; if (b.type === "color") return "#2563eb";
  if (b.type === "number" || b.type === "range" || /numeric|decimal/.test(b.inputMode)) { const p = parseFloat(eg.replace(/,/g, "")); if (Number.isFinite(p)) return String(p); const lo = parseFloat(b.min), hi = parseFloat(b.max), v = [24, 12, 36, 8][n % 4]; return String(Math.min(Number.isFinite(hi) ? hi : Infinity, Math.max(Number.isFinite(lo) ? lo : -Infinity, v))); }
  if (eg) return eg; const w = WORDS.find(([re]) => re.test(label) || re.test(ph)); if (w) return w[1];
  return b.tagName === "TEXTAREA" ? TEXTS.txt[2] : "Sample";
}
// A box that looks through a list: the word its hint suggests, or a word from the name of something in the list.
function findFor(b, panel) {
  const hint = [b.placeholder, ...(b.closest("label,div")?.querySelectorAll("p,small,span") || [])].map((x) => x.textContent ?? x).find((x) => /\btry\b/i.test(x)), told = /\btry\s+['"‘“]?([\w-]+)/i.exec(hint || "")?.[1];
  if (told) return told;
  const all = (s) => [...panel.querySelectorAll(s)].filter((x) => !x.contains(b)), heads = all("li h3,.dl-lamp"), names = (heads.length ? heads : all("tbody td,li")).map((x) => x.textContent), word = names.map((t) => /\p{L}{4,}/u.exec(t)?.[0]).filter(Boolean);
  return word[2] || word[0] || "";
}
const LOOKS = /^\s*(search(?! words)|find|filter)\b/i;
/** Writes into a box the way typing does, so React hears it. */
function put(b, v) {
  const kind = b.tagName === "TEXTAREA" ? HTMLTextAreaElement : b.tagName === "SELECT" ? HTMLSelectElement : HTMLInputElement;
  Object.getOwnPropertyDescriptor(kind.prototype, "value").set.call(b, v); b.dispatchEvent(new Event(b.tagName === "SELECT" ? "change" : "input", { bubbles: true })); if (b.tagName !== "SELECT") b.dispatchEvent(new Event("change", { bubbles: true }));
}
const SPECIAL = {
  "vin-decoder": ["1HGCM82633A004352"], "json-formatter": [JSON_TEXT], "regex-tester": ["\\d+"], "mac-address": ["00:1A:2B:3C:4D:5E"], "equation-balancer": ["C3H8 + O2 -> CO2 + H2O"], "tyre-size-decoder": ["205/55R16"], "zakat-calculator": ["70", "0.9", "2000", "8000", "3000", "0", "500", "20", "100", "1500"], base64: ["Hello, world"],
};

export async function fillExample(panel, id) {
  // A test or a reading with nothing to type: answer what is still open, so the result shows.
  const open = () => [...panel.querySelectorAll("[role=radiogroup],fieldset")].find((g) => g.querySelector("[role=radio],input[type=radio]") && !g.querySelector("[aria-checked=true],input:checked"));
  if (!panel.querySelector(BOX)) {
    for (let i = 0; i < 150; i++) { let g = open(); for (let k = 0; k < 14 && !g; k++) { await wait(50); g = open(); } /* the next question can take a moment to slide in */ const o = [...(g?.querySelectorAll("[role=radio],input[type=radio]") || [])]; if (!o.length) break; o[(i * 2 + 1) % o.length].click(); await wait(20); }
    return;
  }
  const boxes = [...panel.querySelectorAll(BOX)], file = boxes.find((b) => b.type === "file");
  if (file) { const dt = new DataTransfer(); (await filesFor(file)).forEach((f) => dt.items.add(f)); file.files = dt.files; file.dispatchEvent(new Event("change", { bubbles: true })); return; }
  // Each box gets its starting value back, or a sample when it started empty. A page of nothing but filled boxes and lists moves on to the next choice, so that pressing always shows something.
  // Optional boxes that start empty stay empty, unless there is nothing else to fill in.
  const seen = panel.qtFirst || new WeakMap(), extra = (b) => !seen.get(b) && OPTIONAL.test([b.labels?.[0]?.textContent, b.getAttribute("aria-label"), b.placeholder, ...(b.getAttribute("aria-describedby") || "").split(" ").map((x) => x && document.getElementById(x)?.textContent), b.parentElement?.querySelector("p,small")?.textContent].join(" ")), typed = boxes.filter((b) => b.tagName !== "SELECT"), some = typed.some((b) => !extra(b)); let n = 0, changed = false;
  for (const b of boxes) {
    if (!b.isConnected || b.disabled) continue; const had = seen.get(b), special = SPECIAL[id]?.[n];
    if (b.tagName === "SELECT") { if (had != null && b.value !== had) { put(b, had); changed = true; } continue; }
    if (some && special == null && extra(b)) { if (b.value) put(b, ""); continue; }
    const finds = b.tagName === "INPUT" && [b.labels?.[0]?.textContent, b.getAttribute("aria-label"), b.placeholder].some((x) => LOOKS.test(x || "")); if (finds && !had && b.value) continue;
    const v = special ?? (had || (finds ? findFor(b, panel) : valueFor(b, n))); n++; if (b.value !== v) { put(b, v); changed = true; await wait(0); }
  }
  if (!changed) { const s = boxes.find((b) => b.tagName === "SELECT" && b.options.length > 1); if (s) { const was = s.value; put(s, s.options[(s.selectedIndex + 1) % s.options.length].value); await wait(120); if (panel.querySelector("[role=alert]")) put(s, was); } } // a choice that does not suit the numbers is taken back
  await wait(60);
  const go = panel.querySelector("[data-go]") || [...panel.querySelectorAll("button")].find((b) => !b.disabled && (b.type === "submit" || /btn-primary/.test(b.className)) && !LEAVE.test(b.textContent)); go?.click();
}
