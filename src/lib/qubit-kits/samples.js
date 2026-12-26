// Sample and test files, made to order. Each one is built when the button is pressed, from the options on the page, so
// the same options always give back the same file.
// `how` says which maker a format needs, and `browser` marks the ones that need something only a browser has.
import { rows } from "./make.js";

// ext | name | group | how | what the sample holds | needs a browser
export const SAMPLE_FORMATS = rows(`
pdf|PDF|Documents|pdf|Pages with a heading, paragraphs and a table|yes
docx|Word document|Documents|docx|A heading, a list, a table and a small picture|yes
rtf|Rich text|Documents|rtf|Styled text that Word and WordPad both open|
txt|Plain text|Documents|txt|Paragraphs of readable filler text|
md|Markdown|Documents|md|Headings, a list, a table, a quote and code|
html|Web page|Documents|html|A complete page with headings, a list and a table|
tex|LaTeX|Documents|tex|A short article with sections and a formula|
odt|OpenDocument text|Documents|odt|A heading and paragraphs, which LibreOffice opens|
epub|EPUB ebook|Documents|epub|A cover page and three chapters|
xlsx|Excel workbook|Spreadsheets|xlsx|Rows of made-up orders, with totals|yes
csv|CSV|Spreadsheets|csv|Rows with headings, quotes and commas inside fields|
tsv|TSV|Spreadsheets|tsv|The same rows separated by tabs|
ods|OpenDocument spreadsheet|Spreadsheets|ods|Rows of made-up orders, for LibreOffice Calc|yes
pptx|PowerPoint deck|Slides|pptx|A title slide and slides with bullets|yes
png|PNG picture|Images|canvas|A colourful test pattern at any size|yes
jpg|JPG picture|Images|canvas|A photograph-like gradient at any size|yes
webp|WebP picture|Images|canvas|The same pattern in the smaller WebP format|yes
gif|Animated GIF|Images|gif|A short looping animation|yes
bmp|BMP picture|Images|bmp|An uncompressed Windows picture|
ico|Windows icon|Images|ico|An icon holding 16, 32 and 48 pixel sizes|
svg|SVG drawing|Images|svg|Shapes, a gradient and text, drawn as code|
psd|Photoshop file|Images|psd|Three named layers over a background|yes
wav|WAV sound|Audio|wav|A tone, a sweep or quiet noise, as long as you like|
mp3|MP3 sound|Audio|mp3|The same sound, encoded as MP3|yes
json|JSON|Data|json|Nested records with every kind of value|
xml|XML|Data|xml|Records with attributes and nested tags|
yaml|YAML|Data|yaml|The same records in YAML|
toml|TOML|Data|toml|Settings in TOML, with tables and arrays|
sql|SQL|Data|sql|A table, some rows and a couple of queries|
log|Log file|Data|log|Server log lines with times, levels and messages|
jsonl|JSON lines|Data|jsonl|One record to a line, as data tools expect|
js|JavaScript|Code|js|A small, readable program with comments|
py|Python|Code|py|A small, readable program with comments|
css|CSS|Code|css|Variables, a layout and a media query|
zip|ZIP archive|Archives|zip|Several files and a folder inside|
tar|TAR archive|Archives|tar|The same files, joined without compression|
gz|Gzip file|Archives|gz|A single text file, compressed|yes
7z|7z archive|Archives|sevenzip|The same files, well compressed|yes
geojson|GeoJSON|Maps|geojson|Points, a line and a polygon with properties|
kml|KML|Maps|kml|Placemarks and a path for Google Earth|
gpx|GPX track|Maps|gpx|A walk with waypoints and a track|
wkt|WKT|Maps|wkt|Geometries as plain text for a database|
dxf|DXF drawing|CAD and 3D|dxf|Lines, circles and text on named layers|
stl|STL model|CAD and 3D|stl|A solid shape, ready for a 3D printer|
obj|OBJ model|CAD and 3D|obj|A cube with its faces and normals|
ply|PLY model|CAD and 3D|ply|A small point cloud with colours|
ics|Calendar file|Other|ics|Events, one of them repeating|
vcf|Contact card|Other|vcf|Three contacts with phones and addresses|
srt|Subtitles|Other|srt|Timed subtitle lines|
vtt|Web subtitles|Other|vtt|The same lines in WebVTT|
env|Env file|Other|env|Settings of the kind a program reads at start-up|
webm|WebM video|Video|video|A few seconds of moving colour, recorded by the browser|yes
`).map(([ext, name, group, how, holds, browser]) => ({ ext, name, group, how, holds, browser: !!browser }));

/* ---------- the words and rows the samples are filled with ---------- */
export const FILLER = [
  "The quick brown fox jumps over the lazy dog.",
  "Pack my box with five dozen liquor jugs.",
  "How vexingly quick daft zebras jump.",
  "Sphinx of black quartz, judge my vow.",
  "Two driven jocks help fax my big quiz.",
];
const NAMES = ["Asha Mehta", "Daniel Okafor", "Marie Dubois", "Kenji Tanaka", "Sofia Rossi", "Omar Haddad", "Elena Petrova", "Liam Walsh", "Priya Nair", "Carlos Mendez"];
const CITIES = ["Mumbai", "Lagos", "Paris", "Osaka", "Milan", "Dubai", "Prague", "Dublin", "Kochi", "Bogota"];
const ITEMS = ["Notebook", "Desk lamp", "Keyboard", "Water bottle", "Backpack", "Monitor stand", "Pencil set", "Headphones", "Mouse mat", "Cable tidy"];

/** The same numbers every time, so a sample can be made again. */
export function seeded(seed = 7) {
  let a = seed >>> 0 || 1;
  return (lo, hi) => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return lo + Math.floor((((t ^ (t >>> 14)) >>> 0) / 4294967296) * (hi - lo + 1)); };
}
/** Rows of made-up orders, which several of the samples share. */
export function sampleRows(count = 25, seed = 7) {
  const r = seeded(seed), out = [];
  for (let i = 1; i <= count; i++) {
    const qty = r(1, 9), price = r(99, 9999) / 100;
    out.push({
      id: `ORD-${String(1000 + i)}`,
      date: `2026-${String(r(1, 12)).padStart(2, "0")}-${String(r(1, 28)).padStart(2, "0")}`,
      customer: NAMES[r(0, NAMES.length - 1)],
      city: CITIES[r(0, CITIES.length - 1)],
      item: ITEMS[r(0, ITEMS.length - 1)],
      quantity: qty,
      price,
      total: Number((qty * price).toFixed(2)),
      paid: r(0, 1) === 1,
    });
  }
  return out;
}
export const paragraphs = (n = 6, seed = 7) => { const r = seeded(seed); return Array.from({ length: n }, () => Array.from({ length: r(3, 6) }, () => FILLER[r(0, FILLER.length - 1)]).join(" ")); };

/* ---------- the makers that need nothing but plain JavaScript ---------- */
const csvCell = (v) => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
export const TEXT_MAKERS = {
  txt: ({ rows: n = 12 }) => `${paragraphs(n).join("\n\n")}\n`,
  md: ({ rows: n = 6 }) => `# Sample document\n\nMade by QubitTools as a test file.\n\n## A list\n\n- First item\n- Second item\n- Third item\n\n## A table\n\n| Order | Customer | Total |\n| --- | --- | ---: |\n${sampleRows(5).map((o) => `| ${o.id} | ${o.customer} | ${o.total.toFixed(2)} |`).join("\n")}\n\n> A quotation, for testing how quotations are shown.\n\n\`\`\`js\nconst greet = (name) => \`Hello, \${name}\`;\n\`\`\`\n\n${paragraphs(n).join("\n\n")}\n`,
  html: ({ rows: n = 4 }) => `<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>Sample page</title>\n  <style>body{font:16px/1.6 system-ui,sans-serif;margin:2rem auto;max-width:42rem}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ccc;padding:.4rem}</style>\n</head>\n<body>\n  <h1>Sample page</h1>\n  <p>A complete page, for testing a reader or a converter.</p>\n  <ul>${["First", "Second", "Third"].map((x) => `\n    <li>${x} item</li>`).join("")}\n  </ul>\n  <table>\n    <thead><tr><th>Order</th><th>Customer</th><th>Total</th></tr></thead>\n    <tbody>${sampleRows(5).map((o) => `\n      <tr><td>${o.id}</td><td>${o.customer}</td><td>${o.total.toFixed(2)}</td></tr>`).join("")}\n    </tbody>\n  </table>\n  ${paragraphs(n).map((p) => `<p>${p}</p>`).join("\n  ")}\n</body>\n</html>\n`,
  rtf: ({ rows: n = 5 }) => `{\\rtf1\\ansi\\deff0{\\fonttbl{\\f0 Calibri;}}\n{\\b\\fs32 Sample document}\\par\\par\n${paragraphs(n).map((p) => `${p.replace(/[\\{}]/g, "")}\\par\\par`).join("\n")}\n{\\i Made by QubitTools as a test file.}\\par\n}`,
  tex: () => `\\documentclass{article}\n\\usepackage[utf8]{inputenc}\n\\title{Sample article}\n\\author{QubitTools}\n\\begin{document}\n\\maketitle\n\\section{Introduction}\nThis is a sample document for testing a converter or a compiler.\n\\section{A formula}\nThe area of a circle is $A = \\pi r^{2}$.\n\\begin{itemize}\n  \\item First item\n  \\item Second item\n\\end{itemize}\n\\end{document}\n`,
  csv: ({ rows: n = 25 }) => { const list = sampleRows(n); return `${Object.keys(list[0]).join(",")}\n${list.map((o) => Object.values(o).map(csvCell).join(",")).join("\n")}\n`; },
  tsv: ({ rows: n = 25 }) => { const list = sampleRows(n); return `${Object.keys(list[0]).join("\t")}\n${list.map((o) => Object.values(o).join("\t")).join("\n")}\n`; },
  json: ({ rows: n = 10 }) => JSON.stringify({ name: "Sample data", madeBy: "QubitTools", generated: "2026-01-01T09:00:00Z", counts: { orders: n, currencies: ["INR", "USD", "EUR"] }, settings: { active: true, retries: 3, ratio: 0.75, note: null }, orders: sampleRows(n) }, null, 2) + "\n",
  jsonl: ({ rows: n = 20 }) => `${sampleRows(n).map((o) => JSON.stringify(o)).join("\n")}\n`,
  xml: ({ rows: n = 10 }) => `<?xml version="1.0" encoding="UTF-8"?>\n<orders generated="2026-01-01" source="QubitTools">\n${sampleRows(n).map((o) => `  <order id="${o.id}" paid="${o.paid}">\n    <customer city="${o.city}">${o.customer}</customer>\n    <item quantity="${o.quantity}" price="${o.price}">${o.item}</item>\n    <total>${o.total}</total>\n  </order>`).join("\n")}\n</orders>\n`,
  yaml: ({ rows: n = 8 }) => `name: Sample data\nmadeBy: QubitTools\nsettings:\n  active: true\n  retries: 3\n  ratio: 0.75\ncurrencies:\n  - INR\n  - USD\n  - EUR\norders:\n${sampleRows(n).map((o) => `  - id: ${o.id}\n    customer: ${o.customer}\n    city: ${o.city}\n    total: ${o.total}\n    paid: ${o.paid}`).join("\n")}\n`,
  toml: ({ rows: n = 5 }) => `# Sample settings, made by QubitTools\ntitle = "Sample settings"\nactive = true\nretries = 3\nratio = 0.75\ncurrencies = ["INR", "USD", "EUR"]\n\n[server]\nhost = "localhost"\nport = 8080\n\n[server.limits]\nupload = "10MB"\ntimeout = 30\n\n${sampleRows(n).map((o) => `[[orders]]\nid = "${o.id}"\ncustomer = "${o.customer}"\ntotal = ${o.total}\n`).join("\n")}`,
  sql: ({ rows: n = 10 }) => `-- Sample SQL, made by QubitTools\nCREATE TABLE orders (\n  id TEXT PRIMARY KEY,\n  order_date DATE NOT NULL,\n  customer TEXT NOT NULL,\n  city TEXT,\n  item TEXT,\n  quantity INTEGER,\n  price NUMERIC(10,2),\n  total NUMERIC(10,2),\n  paid BOOLEAN DEFAULT FALSE\n);\n\n${sampleRows(n).map((o) => `INSERT INTO orders (id, order_date, customer, city, item, quantity, price, total, paid) VALUES ('${o.id}', '${o.date}', '${o.customer.replace(/'/g, "''")}', '${o.city}', '${o.item}', ${o.quantity}, ${o.price}, ${o.total}, ${o.paid});`).join("\n")}\n\nSELECT city, COUNT(*) AS orders, SUM(total) AS value FROM orders GROUP BY city ORDER BY value DESC;\n`,
  log: ({ rows: n = 40 }) => { const r = seeded(11), levels = ["INFO", "INFO", "INFO", "WARN", "ERROR", "DEBUG"], what = ["request handled", "cache miss", "user signed in", "slow query", "connection reset", "job finished", "retrying upload"]; return `${Array.from({ length: n }, (_, i) => { const h = String(r(0, 23)).padStart(2, "0"), m = String(r(0, 59)).padStart(2, "0"), s = String(r(0, 59)).padStart(2, "0"); return `2026-01-0${r(1, 9)} ${h}:${m}:${s} ${levels[r(0, levels.length - 1)].padEnd(5)} [worker-${r(1, 4)}] ${what[r(0, what.length - 1)]} (${r(2, 900)}ms) id=${1000 + i}`; }).join("\n")}\n`; },
  js: () => `// A sample program, made by QubitTools.\nconst orders = ${JSON.stringify(sampleRows(3), null, 2)};\n\n/** Adds up what each city spent. */\nexport function byCity(list) {\n  const totals = new Map();\n  for (const order of list) totals.set(order.city, (totals.get(order.city) ?? 0) + order.total);\n  return [...totals].sort((a, b) => b[1] - a[1]);\n}\n\nif (import.meta.url === \`file://\${process.argv[1]}\`) {\n  for (const [city, total] of byCity(orders)) console.log(city.padEnd(10), total.toFixed(2));\n}\n`,
  py: () => `"""A sample program, made by QubitTools."""\nfrom collections import defaultdict\n\nORDERS = ${JSON.stringify(sampleRows(3), null, 4).replace(/true/g, "True").replace(/false/g, "False").replace(/null/g, "None")}\n\n\ndef by_city(orders):\n    """Add up what each city spent."""\n    totals = defaultdict(float)\n    for order in orders:\n        totals[order["city"]] += order["total"]\n    return sorted(totals.items(), key=lambda pair: -pair[1])\n\n\nif __name__ == "__main__":\n    for city, total in by_city(ORDERS):\n        print(f"{city:<10} {total:>10.2f}")\n`,
  css: () => `/* A sample stylesheet, made by QubitTools. */\n:root {\n  --ink: #111827;\n  --paper: #ffffff;\n  --accent: #2563eb;\n  --gap: 1rem;\n}\n\nbody {\n  margin: 0;\n  font: 16px/1.6 system-ui, sans-serif;\n  color: var(--ink);\n  background: var(--paper);\n}\n\n.grid {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));\n  gap: var(--gap);\n}\n\n@media (prefers-color-scheme: dark) {\n  :root { --ink: #e5e7eb; --paper: #0b1220; }\n}\n`,
  svg: ({ width = 480, height = 320 }) => `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">\n  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2563eb"/><stop offset="1" stop-color="#db2777"/></linearGradient></defs>\n  <rect width="${width}" height="${height}" fill="url(#g)"/>\n  <circle cx="${Math.round(width * 0.3)}" cy="${Math.round(height * 0.4)}" r="${Math.round(height * 0.22)}" fill="#ffffff" opacity="0.85"/>\n  <rect x="${Math.round(width * 0.55)}" y="${Math.round(height * 0.25)}" width="${Math.round(width * 0.3)}" height="${Math.round(height * 0.3)}" fill="#111827" opacity="0.7"/>\n  <text x="${Math.round(width / 2)}" y="${Math.round(height * 0.85)}" text-anchor="middle" font-family="sans-serif" font-size="${Math.round(height * 0.09)}" fill="#ffffff">Sample SVG ${width} × ${height}</text>\n</svg>\n`,
  vcf: () => `${sampleRows(3).map((o, i) => `BEGIN:VCARD\nVERSION:3.0\nN:${o.customer.split(" ")[1]};${o.customer.split(" ")[0]};;;\nFN:${o.customer}\nORG:Sample Company\nTITLE:Tester\nTEL;TYPE=CELL:+1-202-555-01${String(10 + i).padStart(2, "0")}\nEMAIL;TYPE=INTERNET:${o.customer.toLowerCase().replace(/\\s+/g, ".")}@example.com\nADR;TYPE=WORK:;;1 Sample Street;${o.city};;;\nEND:VCARD`).join("\n")}\n`,
  srt: () => `1\n00:00:01,000 --> 00:00:04,000\nThis is a sample subtitle file.\n\n2\n00:00:04,500 --> 00:00:08,000\nIt has timings, line breaks\nand two lines at once.\n\n3\n00:00:08,500 --> 00:00:12,000\nMade by QubitTools for testing.\n`,
  vtt: () => `WEBVTT\n\n00:00:01.000 --> 00:00:04.000\nThis is a sample subtitle file.\n\n00:00:04.500 --> 00:00:08.000\nIt has timings, line breaks\nand two lines at once.\n\n00:00:08.500 --> 00:00:12.000\nMade by QubitTools for testing.\n`,
  env: () => `# A sample env file, made by QubitTools. Never commit a real one.\nAPP_NAME=sample-app\nAPP_ENV=development\nPORT=8080\nDATABASE_URL=postgres://user:password@localhost:5432/sample\nREDIS_URL=redis://localhost:6379\nAPI_KEY=not-a-real-key-0000000000\nFEATURE_NEW_CHECKOUT=true\nTIMEOUT_SECONDS=30\n`,
  wkt: () => `POINT (77.2090 28.6139)\nLINESTRING (77.2090 28.6139, 77.3910 28.5355, 77.0266 28.4595)\nPOLYGON ((77.20 28.61, 77.22 28.61, 77.22 28.59, 77.20 28.59, 77.20 28.61))\nMULTIPOINT ((72.8777 19.0760), (80.2707 13.0827))\n`,
  obj: () => `# A sample cube, made by QubitTools\nmtllib sample.mtl\no Cube\nv -1.0 -1.0 1.0\nv 1.0 -1.0 1.0\nv 1.0 1.0 1.0\nv -1.0 1.0 1.0\nv -1.0 -1.0 -1.0\nv 1.0 -1.0 -1.0\nv 1.0 1.0 -1.0\nv -1.0 1.0 -1.0\nvn 0.0 0.0 1.0\nvn 0.0 0.0 -1.0\nvn 0.0 1.0 0.0\nvn 0.0 -1.0 0.0\nvn 1.0 0.0 0.0\nvn -1.0 0.0 0.0\nf 1//1 2//1 3//1 4//1\nf 6//2 5//2 8//2 7//2\nf 4//3 3//3 7//3 8//3\nf 5//4 6//4 2//4 1//4\nf 2//5 6//5 7//5 3//5\nf 5//6 1//6 4//6 8//6\n`,
  ply: ({ rows: n = 40 }) => { const r = seeded(5), pts = Array.from({ length: n }, () => [r(-100, 100) / 100, r(-100, 100) / 100, r(-100, 100) / 100, r(0, 255), r(0, 255), r(0, 255)]); return `ply\nformat ascii 1.0\ncomment made by QubitTools\nelement vertex ${n}\nproperty float x\nproperty float y\nproperty float z\nproperty uchar red\nproperty uchar green\nproperty uchar blue\nend_header\n${pts.map((p) => p.join(" ")).join("\n")}\n`; },
  stl: () => { const tri = (a, b, c, nrm) => `  facet normal ${nrm.join(" ")}\n    outer loop\n      vertex ${a.join(" ")}\n      vertex ${b.join(" ")}\n      vertex ${c.join(" ")}\n    endloop\n  endfacet`; const p = [[0, 0, 0], [10, 0, 0], [10, 10, 0], [0, 10, 0], [5, 5, 12]]; const faces = [tri(p[0], p[1], p[2], [0, 0, -1]), tri(p[0], p[2], p[3], [0, 0, -1]), tri(p[0], p[1], p[4], [0, -0.77, 0.64]), tri(p[1], p[2], p[4], [0.77, 0, 0.64]), tri(p[2], p[3], p[4], [0, 0.77, 0.64]), tri(p[3], p[0], p[4], [-0.77, 0, 0.64])]; return `solid sample\n${faces.join("\n")}\nendsolid sample\n`; },
};

/** The mime type each sample is saved as. */
export const MIME = {
  pdf: "application/pdf", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", rtf: "application/rtf", txt: "text/plain", md: "text/markdown",
  html: "text/html", tex: "application/x-tex", odt: "application/vnd.oasis.opendocument.text", epub: "application/epub+zip",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", csv: "text/csv", tsv: "text/tab-separated-values", ods: "application/vnd.oasis.opendocument.spreadsheet",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  png: "image/png", jpg: "image/jpeg", webp: "image/webp", gif: "image/gif", bmp: "image/bmp", ico: "image/x-icon", svg: "image/svg+xml", psd: "image/vnd.adobe.photoshop",
  wav: "audio/wav", mp3: "audio/mpeg", webm: "video/webm",
  json: "application/json", jsonl: "application/x-ndjson", xml: "application/xml", yaml: "application/yaml", toml: "application/toml", sql: "application/sql", log: "text/plain",
  js: "text/javascript", py: "text/x-python", css: "text/css",
  zip: "application/zip", tar: "application/x-tar", gz: "application/gzip", "7z": "application/x-7z-compressed",
  geojson: "application/geo+json", kml: "application/vnd.google-earth.kml+xml", gpx: "application/gpx+xml", wkt: "text/plain",
  dxf: "application/dxf", stl: "model/stl", obj: "model/obj", ply: "model/ply",
  ics: "text/calendar", vcf: "text/vcard", srt: "application/x-subrip", vtt: "text/vtt", env: "text/plain",
};

/* ---------- pictures that need no canvas ---------- */
/** A BMP of a test pattern, written byte by byte. */
export function makeBmp(width = 64, height = 64) {
  const rowSize = Math.ceil((width * 3) / 4) * 4, size = 54 + rowSize * height;
  const out = new Uint8Array(size), view = new DataView(out.buffer);
  out[0] = 0x42; out[1] = 0x4d;
  view.setUint32(2, size, true);
  view.setUint32(10, 54, true);
  view.setUint32(14, 40, true);
  view.setInt32(18, width, true);
  view.setInt32(22, height, true);
  view.setUint16(26, 1, true);
  view.setUint16(28, 24, true);
  view.setUint32(34, rowSize * height, true);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const at = 54 + (height - 1 - y) * rowSize + x * 3;
      const check = ((x >> 3) + (y >> 3)) % 2 === 0;
      out[at] = check ? 40 : Math.round((x / width) * 255);
      out[at + 1] = check ? 90 : Math.round((y / height) * 255);
      out[at + 2] = check ? 220 : 160;
    }
  }
  return out;
}
/** An .ico holding several sizes, each as an embedded BMP. */
export function makeIco(sizes = [16, 32, 48]) {
  const images = sizes.map((n) => {
    const rowSize = n * 4, pixels = new Uint8Array(rowSize * n + (n * n) / 8 + 40);
    const view = new DataView(pixels.buffer);
    view.setUint32(0, 40, true);
    view.setInt32(4, n, true);
    view.setInt32(8, n * 2, true); // height counts the mask too
    view.setUint16(12, 1, true);
    view.setUint16(14, 32, true);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const at = 40 + (n - 1 - y) * rowSize + x * 4, mid = n / 2, d = Math.hypot(x - mid + 0.5, y - mid + 0.5);
      const inside = d < mid - 1;
      pixels[at] = inside ? 219 : 0; pixels[at + 1] = inside ? 39 : 0; pixels[at + 2] = inside ? 119 : 0; pixels[at + 3] = inside ? 255 : 0;
    }
    return { n, bytes: pixels };
  });
  const head = new Uint8Array(6 + 16 * images.length), hv = new DataView(head.buffer);
  hv.setUint16(2, 1, true);
  hv.setUint16(4, images.length, true);
  let offset = head.length;
  images.forEach((img, i) => {
    const at = 6 + i * 16;
    head[at] = img.n === 256 ? 0 : img.n;
    head[at + 1] = img.n === 256 ? 0 : img.n;
    hv.setUint16(at + 4, 1, true);
    hv.setUint16(at + 6, 32, true);
    hv.setUint32(at + 8, img.bytes.length, true);
    hv.setUint32(at + 12, offset, true);
    offset += img.bytes.length;
  });
  const out = new Uint8Array(offset);
  out.set(head, 0);
  let at = head.length;
  for (const img of images) { out.set(img.bytes, at); at += img.bytes.length; }
  return out;
}

/* ---------- sound ---------- */
/** Samples of a tone, a sweep or quiet noise. */
export function makeTone(seconds = 3, rate = 44100, kind = "tone", hz = 440) {
  const n = Math.max(1, Math.round(seconds * rate)), data = new Float32Array(n);
  const r = seeded(3);
  for (let i = 0; i < n; i++) {
    const t = i / rate;
    const fade = Math.min(1, i / (rate * 0.02), (n - i) / (rate * 0.02));
    if (kind === "sweep") data[i] = Math.sin(2 * Math.PI * (220 + (880 - 220) * (i / n)) * t) * 0.3 * fade;
    else if (kind === "noise") data[i] = ((r(0, 1000) / 500) - 1) * 0.12 * fade;
    else data[i] = Math.sin(2 * Math.PI * hz * t) * 0.3 * fade;
  }
  return data;
}

/* ---------- formats that are really a folder of files ---------- */
/** The files an EPUB holds. Give them to makeZip, with mimetype stored first. */
export function epubFiles(chapters = 3) {
  const list = Array.from({ length: chapters }, (_, i) => ({ n: i + 1, title: `Chapter ${i + 1}`, text: paragraphs(4, i + 3) }));
  const page = (c) => `<?xml version="1.0" encoding="utf-8"?>\n<!DOCTYPE html>\n<html xmlns="http://www.w3.org/1999/xhtml"><head><title>${c.title}</title></head><body><h1>${c.title}</h1>${c.text.map((p) => `<p>${p}</p>`).join("")}</body></html>\n`;
  return [
    { name: "mimetype", data: "application/epub+zip" },
    { name: "META-INF/container.xml", data: `<?xml version="1.0"?>\n<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>\n` },
    { name: "OEBPS/content.opf", data: `<?xml version="1.0" encoding="utf-8"?>\n<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="id"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="id">urn:uuid:00000000-0000-4000-8000-000000000001</dc:identifier><dc:title>Sample ebook</dc:title><dc:language>en</dc:language><dc:creator>QubitTools</dc:creator><meta property="dcterms:modified">2026-01-01T00:00:00Z</meta></metadata><manifest><item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>${list.map((c) => `<item id="c${c.n}" href="chapter${c.n}.xhtml" media-type="application/xhtml+xml"/>`).join("")}</manifest><spine>${list.map((c) => `<itemref idref="c${c.n}"/>`).join("")}</spine></package>\n` },
    { name: "OEBPS/nav.xhtml", data: `<?xml version="1.0" encoding="utf-8"?>\n<!DOCTYPE html>\n<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"><head><title>Contents</title></head><body><nav epub:type="toc"><h1>Contents</h1><ol>${list.map((c) => `<li><a href="chapter${c.n}.xhtml">${c.title}</a></li>`).join("")}</ol></nav></body></html>\n` },
    ...list.map((c) => ({ name: `OEBPS/chapter${c.n}.xhtml`, data: page(c) })),
  ];
}
/** The files an OpenDocument text file holds. */
export function odtFiles() {
  const body = paragraphs(5).map((p) => `<text:p text:style-name="Standard">${p}</text:p>`).join("");
  return [
    { name: "mimetype", data: "application/vnd.oasis.opendocument.text" },
    { name: "META-INF/manifest.xml", data: `<?xml version="1.0" encoding="UTF-8"?>\n<manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0" manifest:version="1.2"><manifest:file-entry manifest:full-path="/" manifest:media-type="application/vnd.oasis.opendocument.text"/><manifest:file-entry manifest:full-path="content.xml" manifest:media-type="text/xml"/><manifest:file-entry manifest:full-path="styles.xml" manifest:media-type="text/xml"/></manifest:manifest>\n` },
    { name: "styles.xml", data: `<?xml version="1.0" encoding="UTF-8"?>\n<office:document-styles xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" office:version="1.2"/>\n` },
    { name: "content.xml", data: `<?xml version="1.0" encoding="UTF-8"?>\n<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0" office:version="1.2"><office:body><office:text><text:h text:outline-level="1">Sample document</text:h>${body}</office:text></office:body></office:document-content>\n` },
  ];
}
/** The files the sample ZIP, TAR and 7z hold. */
export const archiveFiles = () => [
  { name: "readme.txt", data: `This archive was made by QubitTools as a test file.\n\n${paragraphs(2).join("\n\n")}\n` },
  { name: "data/orders.csv", data: TEXT_MAKERS.csv({ rows: 15 }) },
  { name: "data/settings.json", data: TEXT_MAKERS.json({ rows: 4 }) },
  { name: "docs/notes.md", data: TEXT_MAKERS.md({ rows: 3 }) },
];

/* ---------- the remaining plain-text formats ---------- */
Object.assign(TEXT_MAKERS, {
  ics: () => `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//QubitTools//Sample calendar//EN\r\nCALSCALE:GREGORIAN\r\nBEGIN:VEVENT\r\nUID:sample-1@qubittools\r\nDTSTAMP:20260101T090000Z\r\nDTSTART:20260115T100000Z\r\nDTEND:20260115T110000Z\r\nSUMMARY:Sample meeting\r\nDESCRIPTION:A single event, for testing an import.\r\nLOCATION:Meeting room 2\r\nEND:VEVENT\r\nBEGIN:VEVENT\r\nUID:sample-2@qubittools\r\nDTSTAMP:20260101T090000Z\r\nDTSTART;VALUE=DATE:20260220\r\nDTEND;VALUE=DATE:20260221\r\nSUMMARY:Sample all-day event\r\nEND:VEVENT\r\nBEGIN:VEVENT\r\nUID:sample-3@qubittools\r\nDTSTAMP:20260101T090000Z\r\nDTSTART:20260105T043000Z\r\nDTEND:20260105T050000Z\r\nRRULE:FREQ=WEEKLY;BYDAY=MO;COUNT=10\r\nSUMMARY:Sample weekly stand-up\r\nBEGIN:VALARM\r\nTRIGGER:-PT15M\r\nACTION:DISPLAY\r\nDESCRIPTION:Reminder\r\nEND:VALARM\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n`,
  geojson: () => JSON.stringify({
    type: "FeatureCollection",
    name: "Sample features",
    features: [
      { type: "Feature", properties: { name: "India Gate", kind: "point", visitors: 1200 }, geometry: { type: "Point", coordinates: [77.2295, 28.6129] } },
      { type: "Feature", properties: { name: "Sample route", kind: "line", km: 12.4 }, geometry: { type: "LineString", coordinates: [[77.2090, 28.6139], [77.2295, 28.6129], [77.2410, 28.6280]] } },
      { type: "Feature", properties: { name: "Sample area", kind: "polygon", hectares: 48 }, geometry: { type: "Polygon", coordinates: [[[77.20, 28.61], [77.22, 28.61], [77.22, 28.59], [77.20, 28.59], [77.20, 28.61]]] } },
      { type: "Feature", properties: { name: "Two cities", kind: "multipoint" }, geometry: { type: "MultiPoint", coordinates: [[72.8777, 19.0760], [80.2707, 13.0827]] } },
    ],
  }, null, 2) + "\n",
  kml: () => `<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2">\n  <Document>\n    <name>Sample places</name>\n    <description>Made by QubitTools as a test file.</description>\n    <Style id="pin"><IconStyle><color>ff2563eb</color><scale>1.1</scale></IconStyle></Style>\n    <Placemark>\n      <name>India Gate</name>\n      <description>A single point.</description>\n      <styleUrl>#pin</styleUrl>\n      <Point><coordinates>77.2295,28.6129,0</coordinates></Point>\n    </Placemark>\n    <Placemark>\n      <name>Sample route</name>\n      <LineString><tessellate>1</tessellate><coordinates>\n        77.2090,28.6139,0 77.2295,28.6129,0 77.2410,28.6280,0\n      </coordinates></LineString>\n    </Placemark>\n    <Placemark>\n      <name>Sample area</name>\n      <Polygon><outerBoundaryIs><LinearRing><coordinates>\n        77.20,28.61,0 77.22,28.61,0 77.22,28.59,0 77.20,28.59,0 77.20,28.61,0\n      </coordinates></LinearRing></outerBoundaryIs></Polygon>\n    </Placemark>\n  </Document>\n</kml>\n`,
  gpx: ({ rows: n = 20 }) => { const r = seeded(3); let lat = 28.6139, lon = 77.2090; const pts = Array.from({ length: n }, (_, i) => { lat += r(-40, 60) / 100000; lon += r(-20, 80) / 100000; const t = new Date(Date.UTC(2026, 0, 15, 6, 0, i * 30)).toISOString().replace(/\.\d+Z$/, "Z"); return `      <trkpt lat="${lat.toFixed(6)}" lon="${lon.toFixed(6)}"><ele>${(216 + r(0, 40) / 10).toFixed(1)}</ele><time>${t}</time></trkpt>`; }); return `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="QubitTools" xmlns="http://www.topografix.com/GPX/1/1">\n  <metadata><name>Sample walk</name><time>2026-01-15T06:00:00Z</time></metadata>\n  <wpt lat="28.613900" lon="77.209000"><name>Start</name><sym>Flag</sym></wpt>\n  <wpt lat="28.620000" lon="77.215000"><name>Halfway</name><sym>Waypoint</sym></wpt>\n  <trk>\n    <name>Sample walk</name>\n    <trkseg>\n${pts.join("\n")}\n    </trkseg>\n  </trk>\n</gpx>\n`; },
  dxf: () => { const ent = []; const add = (...lines) => ent.push(lines.join("\n")); add("0", "LINE", "8", "OUTLINE", "10", "0.0", "20", "0.0", "30", "0.0", "11", "200.0", "21", "0.0", "31", "0.0"); add("0", "LINE", "8", "OUTLINE", "10", "200.0", "20", "0.0", "30", "0.0", "11", "200.0", "21", "120.0", "31", "0.0"); add("0", "LINE", "8", "OUTLINE", "10", "200.0", "20", "120.0", "30", "0.0", "11", "0.0", "21", "120.0", "31", "0.0"); add("0", "LINE", "8", "OUTLINE", "10", "0.0", "20", "120.0", "30", "0.0", "11", "0.0", "21", "0.0", "31", "0.0"); add("0", "CIRCLE", "8", "HOLES", "10", "40.0", "20", "60.0", "30", "0.0", "40", "15.0"); add("0", "CIRCLE", "8", "HOLES", "10", "160.0", "20", "60.0", "30", "0.0", "40", "15.0"); add("0", "TEXT", "8", "NOTES", "10", "100.0", "20", "20.0", "30", "0.0", "40", "10.0", "1", "SAMPLE DXF", "72", "1", "11", "100.0", "21", "20.0", "31", "0.0"); return `0\nSECTION\n2\nHEADER\n9\n$ACADVER\n1\nAC1009\n9\n$INSUNITS\n70\n4\n0\nENDSEC\n0\nSECTION\n2\nTABLES\n0\nTABLE\n2\nLAYER\n70\n3\n0\nLAYER\n2\nOUTLINE\n70\n0\n62\n7\n6\nCONTINUOUS\n0\nLAYER\n2\nHOLES\n70\n0\n62\n1\n6\nCONTINUOUS\n0\nLAYER\n2\nNOTES\n70\n0\n62\n3\n6\nCONTINUOUS\n0\nENDTAB\n0\nENDSEC\n0\nSECTION\n2\nENTITIES\n${ent.join("\n")}\n0\nENDSEC\n0\nEOF\n`; },
});

/* ---------- awkward files, for testing how software copes ---------- */
// id | name | what it is | how it is built
export const SAMPLE_EDGE = rows(`
empty|Empty file, exactly 0 bytes|A file of exactly nothing, 0 bytes long|empty
bom|Test file with a byte order mark|UTF-8 text led by the three BOM bytes that trip up parsers|bom
unicode|Test file in ten writing systems|Hindi, Arabic, Chinese, Greek, emoji and accents in one file|unicode
longline|Test file with one very long line|A hundred thousand characters with no line break at all|longline
crlf|Test file with Windows line endings|The same text ending each line with a carriage return and a line feed|crlf
quotedcsv|CSV test file with awkward fields|Commas, quotes and line breaks inside the fields, quoted properly|quotedcsv
wide|CSV test file with a thousand columns|A thousand columns, for testing how wide a sheet may be|wide
deep|Deeply nested JSON test file|A hundred levels of nesting, to find where a parser gives up|deep
bigjson|JSON test file with 50,000 records|Fifty thousand records in one array|bigjson
spaces|File name with spaces and symbols|Spaces, brackets, accents and an emoji in the file name itself|spaces
nul|Test file with control characters|Tabs, nulls, bells and form feeds mixed into readable text|nul
mixed|Test file with mixed line endings|Some lines end one way and some the other, as a careless editor leaves them|mixed
`).map(([id, name, holds, how]) => ({ id, name, holds, how }));

/** The awkward files, each built on the spot. Every one returns { name, data }. */
export const EDGE_MAKERS = {
  empty: () => ({ name: "empty.txt", data: "" }),
  bom: () => ({ name: "with-bom.txt", data: `\uFEFF${paragraphs(4).join("\n\n")}\n` }),
  unicode: () => ({ name: "unicode.txt", data: `English: ${FILLER[0]}\nहिन्दी: पाँच दर्जन सुराहियों से मेरा डिब्बा भरो।\nالعربية: نص عربي للاختبار من اليمين إلى اليسار.\n中文: 敏捷的棕色狐狸跳过懒狗。\nΕλληνικά: Γρήγορη καφέ αλεπού.\nРусский: Съешь ещё этих мягких французских булок.\n日本語: いろはにほへとちりぬるを\nAccents: àéîõü ñ ç ß æ ø å\nEmoji: 😀 🇮🇳 👩‍👩‍👧‍👦 🏳️‍🌈 ☕ ✅\nMaths: ∑ ∏ √ ∞ ≠ ≤ π θ Δ\nQuotes: “curly” ‘single’ «guillemets» — en–dash\n` }),
  longline: () => ({ name: "long-line.txt", data: FILLER.join(" ").repeat(Math.ceil(100000 / FILLER.join(" ").length)).slice(0, 100000) }),
  crlf: () => ({ name: "crlf.txt", data: `${paragraphs(5).join("\n\n")}\n`.replace(/\n/g, "\r\n") }),
  quotedcsv: () => ({ name: "awkward.csv", data: `id,name,note,total\n1,"Smith, John","He said ""hello"" twice",120.50\n2,"O'Brien, Mary","A note\nacross two lines",99.00\n3,"Tab\there","Semicolon; and pipe | inside",0.00\n4,"Comma, quote "" and newline\nall at once","Unicode: café, naïve, 日本",1250.75\n5,,"An empty name field",7.25\n` }),
  wide: () => ({ name: "wide.csv", data: `${Array.from({ length: 1000 }, (_, i) => `column_${i + 1}`).join(",")}\n${Array.from({ length: 5 }, (_, r) => Array.from({ length: 1000 }, (_, c) => (r + 1) * 1000 + c).join(",")).join("\n")}\n` }),
  deep: () => { let node = { depth: 100, value: "the bottom" }; for (let i = 99; i >= 1; i -= 1) node = { depth: i, child: node }; return { name: "deep.json", data: `${JSON.stringify({ note: "A hundred levels of nesting.", tree: node })}\n` }; },
  bigjson: () => ({ name: "many-records.json", data: `${JSON.stringify(sampleRows(50000))}\n` }),
  spaces: () => ({ name: "a file (name) with spaces, brackets & café 😀.txt", data: `The point of this file is its name, not what is inside it.\n\n${paragraphs(2).join("\n\n")}\n` }),
  nul: () => ({ name: "control-characters.txt", data: `Tab here:\tand after it.\nNull byte next:\u0000and after it.\nBell:\u0007 Backspace:\u0008 Form feed:\u000C Vertical tab:\u000B\nEscape:\u001B[0m and a delete:\u007F\nThen ordinary text, to show where the trouble starts.\n` }),
  mixed: () => ({ name: "mixed-endings.txt", data: "First line ends with LF\nSecond line ends with CRLF\r\nThird ends with CR\rFourth with LF again\nFifth with CRLF\r\nAnd the file ends without any break at all" }),
};

/* ---------- a PDF written out byte by byte ---------- */
const pdfEsc = (s) => String(s).replace(/[\\()]/g, (c) => `\\${c}`);
/** A plain PDF with a heading, paragraphs and a table on each page. */
export function makePdf({ pages = 3, title = "Sample PDF" } = {}) {
  const enc = new TextEncoder();
  const body = [];
  for (let i = 1; i <= pages; i++) {
    const lines = paragraphs(3, i + 1).flatMap((p) => p.match(/.{1,92}(\s|$)/g) || [p]).map((l) => l.trim());
    const table = sampleRows(6, i);
    body.push([
      `BT /F2 20 Tf 50 792 Td (${pdfEsc(`${title} — page ${i} of ${pages}`)}) Tj ET`,
      "0.45 0.45 0.45 rg BT /F1 9 Tf 50 774 Td (Made by QubitTools as a test file. Nothing in it is real.) Tj ET 0 0 0 rg",
      `BT /F1 11 Tf 50 740 Td 15 TL ${lines.map((l, n) => `${n ? "T* " : ""}(${pdfEsc(l)}) Tj`).join(" ")} ET`,
      "0.90 0.90 0.90 rg 50 300 495 20 re f 0 0 0 rg",
      "BT /F2 10 Tf 56 306 Td (Order) Tj 110 0 Td (Customer) Tj 150 0 Td (City) Tj 120 0 Td (Total) Tj ET",
      ...table.map((o, n) => `BT /F1 10 Tf 56 ${286 - n * 18} Td (${pdfEsc(o.id)}) Tj 110 0 Td (${pdfEsc(o.customer)}) Tj 150 0 Td (${pdfEsc(o.city)}) Tj 120 0 Td (${o.total.toFixed(2)}) Tj ET`),
      `0.8 0.8 0.8 RG 0.5 w 50 ${300 - table.length * 18} m 545 ${300 - table.length * 18} l S`,
      `BT /F1 9 Tf 50 60 Td (Page ${i} of ${pages}) Tj ET`,
    ].join("\n"));
  }
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    `<< /Type /Pages /Kids [${body.map((_, i) => `${4 + i} 0 R`).join(" ")}] /Count ${pages} >>`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
    ...body.map((_, i) => `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 ${4 + body.length * 2} 0 R >> >> /Contents ${4 + body.length + i} 0 R >>`),
    ...body.map((s) => `<< /Length ${enc.encode(s).length} >>\nstream\n${s}\nendstream`),
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
  ];
  const parts = [], offsets = [];
  let at = 0;
  const push = (text) => { const b = enc.encode(text); parts.push(b); at += b.length; };
  push("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
  objects.forEach((o, i) => { offsets.push(at); push(`${i + 1} 0 obj\n${o}\nendobj\n`); });
  const xref = at;
  push(`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("")}`);
  push(`trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info << /Title (${pdfEsc(title)}) /Producer (QubitTools) >> >>\nstartxref\n${xref}\n%%EOF\n`);
  const out = new Uint8Array(at);
  let n = 0;
  for (const b of parts) { out.set(b, n); n += b.length; }
  return out;
}
