// Tools made by kits: one screen and a table of data or a formula give many tools, each with its own page. `kit` picks
// the screen (components_qubittools/shared/kit_tools) and `p` says what that screen works on. After changing this list run
// node scripts/build-kits.mjs.
import { range, slug } from "./qubit-kits/make.js";
import { BEARINGS, BUTTON, CHAINS, HEX, KEYS, MODULES, PIPES, SECTIONS, SOCKET, WASHER, lengthsFor } from "./qubit-kits/mech.js";
import { HOLES, SHAFTS } from "./qubit-kits/fits.js";
import { E12, E24, E96, eng } from "./qubit-kits/parts.js";
import { AMINO, ANTIBIOTICS, CODONS, ENZYMES, RECIPES, SEQ_TOOLS, VESSELS } from "./qubit-kits/bio.js";
import { CWES, EVENTS, HEADERS, OWASP, PORTS } from "./qubit-kits/cyber.js";
import { CANVASES, MANDALA_STYLES, NAMED, PIXELS, WEBSAFE } from "./qubit-kits/art.js";
import { HINDI, MONTHS, PAPERS, SIZES } from "./qubit-kits/paper.js";
import { TEMPLATES, TEMPLATE_GROUPS } from "./qubit-kits/templates.js";
import { BARCODES, FIELDS, PATTERNS, PICKS } from "./qubit-kits/gen.js";
import { KIT_CATEGORIES } from "./qubit-tools-kit-cats.js";

export { KIT_CATEGORIES };
/** How many tools the kits make in all. Gears with more than 100 teeth make up the number. */
const TARGET = 9600;

// Nothing is built when this file is imported: a Worker has only a few hundred milliseconds to start up.
// The list is made the first time something asks for it, and kept for the life of the isolate.
let made = null;
export const skipped = [];
function build() {
  const tools = [], subs = new Map(), LOOK = Object.fromEntries(KIT_CATEGORIES.map((c) => [c.id, c]));
  function add(cat, sub, subLabel, kit, name, about, p, keywords = "", id = slug(name)) {
    const key = `${cat}-${sub}`, c = LOOK[cat];
    if (sub && !subs.has(key)) subs.set(key, { id: key, cat, label: subLabel, about: c.about, icon: c.icon });
    tools.push({ id, cat, ...(sub ? { sub: key } : {}), name, about, icon: c?.icon || "share", tone: c?.tone || "#0ea5e9", keywords, kit, p });
  }

  /* ---------- folder sharing ---------- */
  tools.push({ id: "folder-share", cat: "share", name: "Folder share (PC to PC on the same network)", about: "Share a whole folder from one computer to another on the same Wi-Fi or LAN. Pick files and save them with their folders.", icon: "share", tone: "#0891b2", keywords: "share folder between two computers lan wifi network transfer directory pc to pc without usb", kit: "folder", p: {} });

  /* ---------- drawings ---------- */
  const gear = (m, z) => add("gear-drawings", `m${slug(String(m))}`, `Module ${m}`, "drawing", `Spur gear drawing: module ${m}, ${z} teeth`, `Dimensioned drawing of a module ${m} spur gear with ${z} teeth and a 20° pressure angle. Save it as DXF or SVG.`, { shape: "gear", m, z }, "involute cad dxf gear generator", `spur-gear-module-${slug(String(m))}-${z}-teeth`);
  for (const m of MODULES) for (const z of range(10, 100)) gear(m, z);
  for (const chain of Object.keys(CHAINS)) for (const z of range(9, 70)) add("sprocket-drawings", slug(chain), `${chain} chain`, "drawing", `${chain} sprocket drawing, ${z} teeth`, `Drawing and main diameters of a ${z} tooth sprocket for ${chain} roller chain. Save it as DXF or SVG.`, { shape: "sprocket", chain, z }, "roller chain wheel cad dxf");
  for (const [shape, label, sizes, standard] of [["hexBolt", "hex bolt", HEX, "ISO 4017"], ["capScrew", "socket head screw", SOCKET, "ISO 4762"], ["buttonScrew", "button head screw", BUTTON, "ISO 7380"]])
    for (const dia of Object.keys(sizes).map(Number)) for (const len of lengthsFor(dia)) add("fastener-drawings", slug(label), `${label[0].toUpperCase()}${label.slice(1)}s`, "drawing", `M${dia} × ${len} ${label} drawing`, `Sizes and a dimensioned drawing of an M${dia} × ${len} ${label} to ${standard}. Save it as DXF or SVG.`, { shape, dia, len }, `${standard} metric screw cad dxf`, `m${dia}-x-${len}-${slug(label)}-drawing`);
  for (const [shape, label, sizes, standard] of [["nut", "hex nut", HEX, "ISO 4032"], ["washer", "plain washer", WASHER, "ISO 7089"]])
    for (const dia of Object.keys(sizes).map(Number)) add("fastener-drawings", slug(label), `${label[0].toUpperCase()}${label.slice(1)}s`, "drawing", `M${dia} ${label} drawing`, `Sizes and a dimensioned drawing of an M${dia} ${label} to ${standard}. Save it as DXF or SVG.`, { shape, dia }, `${standard} metric cad dxf`);
  for (const [no, [d, D, B]] of Object.entries(BEARINGS)) add("part-drawings", "bearings", "Ball bearings", "drawing", `${no} bearing size and drawing`, `The ${no} ball bearing is ${d} × ${D} × ${B} mm. See its drawing and save it as DXF or SVG.`, { shape: "bearing", no }, "deep groove zz 2rs dimensions cad");
  KEYS.forEach(([b, h], i) => add("part-drawings", "keys", "Parallel keys", "drawing", `${b} × ${h} parallel key drawing`, `Size, shaft range and keyway depth of a ${b} × ${h} parallel key to DIN 6885, with a drawing.`, { shape: "key", i }, "keyway shaft din 6885 cad", `${b}-x-${h}-parallel-key-drawing`));
  for (const name of Object.keys(SECTIONS)) add("part-drawings", "beams", "Steel beam sections", "drawing", `${name} beam section size and drawing`, `Height, width, web, flange, area and mass per metre of the ${name} steel section, with a drawing.`, { shape: "section", name }, "i beam h beam steel profile dimensions weight");
  PIPES.forEach(([nps], i) => [40, 80].forEach((sch) => add("part-drawings", "pipes", "Steel pipes", "drawing", `NPS ${nps} schedule ${sch} pipe size`, `Outside diameter, wall, bore and mass per metre of NPS ${nps} schedule ${sch} steel pipe, with a drawing.`, { shape: "pipe", i, sch }, "asme b36.10 inch pipe dimensions", `nps-${slug(nps)}-schedule-${sch}-pipe`)));

  /* ---------- limits and fits ---------- */
  const FIT_SIZES = [1, 2, 3, 4, 5, 6, 8, 10, 12, 14, 15, 16, 18, 20, 22, 24, 25, 26, 28, 30, 32, 35, 36, 38, 40, 42, 45, 48, 50, 55, 60, 63, 65, 70, 75, 80, 85, 90, 95, 100, 110, 120, 125, 130, 140, 150, 160, 170, 180, 190, 200, 220, 250, 280, 300, 320, 350, 400, 450, 500];
  for (const [what, zones] of [["hole", HOLES], ["shaft", SHAFTS]]) for (const zone of zones) for (const size of FIT_SIZES) {
    const letter = zone.replace(/\d+/, "");
    add(`${what}-tolerances`, letter.toLowerCase(), `${letter} ${what}s`, "fit", `${size} mm ${zone} ${what} tolerance`, `Upper and lower limits of a ${size} mm ${zone} ${what} to ISO 286, and how it fits a ${what === "hole" ? "shaft" : "hole"}.`, { size, zone }, "iso 286 limits fits deviation", `${size}-${zone.toLowerCase()}-${what}-tolerance`);
  }

  /* ---------- electronic parts ---------- */
  // 4700 -> "4-7k-ohm", the way people write it when they search.
  const unitSlug = (text) => slug(text.replace(/\s+/g, "").replace("Ω", "-ohm"));
  const ohmSlug = (v) => unitSlug(eng(v, "Ω"));
  const value = (v, d) => Number((v * 10 ** d).toPrecision(3));
  for (const v of [...range(-1, 5).flatMap((d) => E24.map((x) => value(x, d))), 1e7]) add("electronic-parts", "resistors", "Resistors (5%)", "resistor", `${eng(v, "Ω")} resistor colour code`, `Colour bands of a ${eng(v, "Ω")} resistor with 4 and 5 bands, its SMD marking and tolerance range.`, { value: v, digits: 2 }, "color code bands smd ohm", `${ohmSlug(v)}-resistor-colour-code`);
  for (const d of range(-2, 3)) for (const x of E96) {
    if (E24.includes(x / 10)) continue;
    const v = value(x, d);
    add("electronic-parts", "precision", "Precision resistors (1%)", "resistor", `${eng(v, "Ω")} 1% resistor colour code`, `Five colour bands of a ${eng(v, "Ω")} 1% resistor, with its SMD marking and tolerance range.`, { value: v, digits: 3 }, "color code e96 metal film smd ohm", `${ohmSlug(v)}-1-percent-resistor-colour-code`);
  }
  for (const pf of [...range(-1, 5).flatMap((d) => E12.map((x) => value(x, d))), 1e7]) add("electronic-parts", "capacitors", "Capacitors", "capacitor", `${eng(pf * 1e-12, "F")} capacitor code`, `The printed code of a ${eng(pf * 1e-12, "F")} capacitor, with the value in µF, nF and pF.`, { pf }, "ceramic film marking", `${unitSlug(eng(pf * 1e-12, "F"))}-capacitor-code`);
  for (const uh of range(-1, 2).flatMap((d) => E12.map((x) => value(x, d)))) add("electronic-parts", "inductors", "Inductors", "inductor", `${eng(uh * 1e-6, "H")} inductor colour code`, `Colour bands of a ${eng(uh * 1e-6, "H")} moulded inductor, with the value in µH and mH.`, { uh }, "choke coil color code", `${unitSlug(eng(uh * 1e-6, "H"))}-inductor-colour-code`);

  /* ---------- biotech ---------- */
  for (const e of ENZYMES) add("biotech", "enzymes", "Restriction enzymes", "enzyme", `${e.name} restriction site finder`, `Find where ${e.name} (${e.site}) cuts your DNA sequence and the fragment sizes it leaves.`, { name: e.name }, "restriction enzyme digest cut dna plasmid");
  for (const r of RECIPES) add("biotech", "buffers", "Buffers, stains and media", "recipe", `${r.name} recipe maker`, `How to make ${r.name} for any volume. ${r.use}.`, { name: r.name }, "buffer preparation protocol lab media");
  for (const v of VESSELS) add("biotech", "vessels", "Cell culture vessels", "vessel", `${v.name} cell seeding tool`, `Growth area, media volume and how many cells to seed in a ${v.name}.`, { name: v.name }, "cell culture passage density");
  for (const a of ANTIBIOTICS) add("biotech", "antibiotics", "Antibiotic stocks", "antibiotic", `${a.name} stock and working solution`, `Make a ${a.name} stock and add the right amount to your media or plates.`, { name: a.name }, "selection concentration plates");
  for (const c of Object.keys(CODONS)) add("biotech", "codons", "Codons", "codon", `${c} codon meaning`, `Which amino acid the codon ${c} codes for, its RNA form and the other codons that mean the same.`, { codon: c }, "genetic code table translation", `${c.toLowerCase()}-codon`);
  for (const a of AMINO) add("biotech", "amino", "Amino acids", "amino", `${a.name} amino acid facts`, `Letters, mass, side chain and codons of ${a.name.toLowerCase()} (${a.three}, ${a.one}).`, { one: a.one }, "residue codon protein");
  for (const t of SEQ_TOOLS) add("biotech", "sequences", "Sequence tools", "sequence", t.name, t.about, { tool: t.id }, "dna rna protein bioinformatics");

  /* ---------- cyber security ---------- */
  for (const x of PORTS) add("cyber-security", "ports", "Network ports", "port", `Port ${x.port} (${x.service})`, `What ${x.proto} port ${x.port} is used for, whether to close it, and the commands to check and block it.`, { port: x.port }, "firewall tcp udp open port security", `port-${x.port}`);
  for (const x of EVENTS) add("cyber-security", "events", "Windows security events", "event", `Windows event ID ${x.id}`, `Event ID ${x.id}: ${x.what}. What to look for and how to find it.`, { id: x.id }, "security log audit sysadmin incident");
  for (const x of CWES) add("cyber-security", "weaknesses", "Software weaknesses", "cwe", `CWE-${x.id}: ${x.name}`, `What CWE-${x.id} (${x.name.toLowerCase()}) means and how to prevent it in your code.`, { id: x.id }, "vulnerability secure coding", `cwe-${x.id}`);
  for (const x of OWASP) add("cyber-security", "owasp", "OWASP top risks", "owasp", `OWASP ${x.code}: ${x.name}`, `${x.name} in the OWASP ${x.list === "api" ? "API Security Top 10 (2023)" : "Top 10 (2021)"}, and how to reduce the risk.`, { code: x.code }, "web application security checklist", `owasp-${x.code.toLowerCase()}`);
  for (const x of HEADERS) add("cyber-security", "headers", "Web security headers", "header", `${x.name} header guide`, `${x.does} A sensible value and how to set it up.`, { name: x.name }, "http security header nginx apache");
  for (const bits of range(0, 32)) add("cyber-security", "subnets", "Subnet masks", "cidr", `/${bits} subnet mask (CIDR)`, `Netmask, wildcard mask and number of addresses in an IPv4 /${bits} network.`, { bits }, "cidr netmask hosts ipv4", `cidr-${bits}-subnet-mask`);
  for (const length of range(8, 64)) add("cyber-security", "passwords", "Passwords by length", "password", `${length}-character password generator`, `Make strong random passwords of exactly ${length} characters, in your browser.`, { length }, "random strong secure");
  for (const algo of ["SHA-1", "SHA-256", "SHA-384", "SHA-512"]) {
    add("cyber-security", "checksums", "Checksums and signatures", "checksum", `${algo} file checksum checker`, `Work out the ${algo} of a file and compare it with the one the publisher gave.`, { algo, mode: "file" }, "verify download integrity hash");
    add("cyber-security", "checksums", "Checksums and signatures", "checksum", `HMAC-${algo} generator`, `Sign a message with a secret key using HMAC-${algo}, as many web hooks do.`, { algo, mode: "hmac" }, "signature webhook secret key");
  }

  /* ---------- paint ---------- */
  for (const c of CANVASES) add("paint", "studio", "Paint canvases", "paint", `Paint: ${c.name}`, `Draw on a ${c.w} × ${c.h} canvas with brushes, shapes, fill and text, then save it as a picture.`, { w: c.w, h: c.h, clear: c.name.includes("clear") }, "draw sketch brush ms paint online");
  for (const n of PIXELS) add("paint", "pixel", "Pixel art", "pixel", `${n} × ${n} pixel art maker`, `Draw pixel art on a ${n} × ${n} grid and save it as a sharp PNG.`, { n }, "sprite game art 8 bit", `${n}x${n}-pixel-art-maker`);
  for (const style of MANDALA_STYLES) for (const n of range(6, 24)) add("paint", "mandala", "Mandala colouring pages", "mandala", `${n}-fold ${style} mandala colouring page`, `Colour a ${style} mandala with ${n} repeats on screen, or print it blank for pencils.`, { n, style }, "coloring page printable adults kids");
  for (const c of NAMED) add("paint", "named", "Named colours", "colour", `${c.name} colour code`, `HEX, RGB, HSL and CMYK of ${c.name} (${c.hex}), with shades, tints and matching palettes.`, { hex: c.hex }, "color palette css");
  const named = new Set(NAMED.map((c) => c.hex));
  for (const hex of WEBSAFE.filter((h) => !named.has(h))) add("paint", "websafe", "Web-safe colours", "colour", `Colour ${hex.toUpperCase()} code and palette`, `RGB, HSL and CMYK of the colour ${hex.toUpperCase()}, with shades, tints and matching palettes.`, { hex }, "color hex palette web safe", `colour-${hex.slice(1)}`);

  /* ---------- pages to print ---------- */
  for (const k of PAPERS) for (const gap of k.gaps) for (const size of Object.keys(SIZES)) add("printable-paper", k.id, k.name.replace(/ paper.*$/, " paper"), "paper", `${gap} mm ${k.name.toLowerCase()} (${size})`, `Print ${k.name.toLowerCase()} with ${gap} mm spacing on ${size}, at exact size, or save it as SVG.`, { kind: k.id, gap, size }, "printable template pdf download", `${gap}-mm-${slug(k.name)}-${size.toLowerCase()}`);

  const sheet = (sub, label, name, p, about = `${name.replace(/ worksheet$/, "")}: a fresh page of questions each time, with an answer key, ready to print.`) => add("worksheets", sub, label, "worksheet", name, about, p, "printable maths practice answers kids");
  for (const n of range(2, 100)) sheet("times", "Times tables", `${n} times table worksheet`, { kind: "times", n });
  for (const n of range(2, 100)) sheet("divide-by", "Divide by a number", `Divide by ${n} worksheet`, { kind: "divide-by", n });
  for (const n of range(1, 100)) sheet("add-n", "Add a number", `Adding ${n} worksheet`, { kind: "add-n", n });
  for (const n of range(1, 100)) sheet("subtract-n", "Subtract a number", `Subtracting ${n} worksheet`, { kind: "subtract-n", n });
  for (const [kind, noun] of [["add", "addition"], ["subtract", "subtraction"]]) for (const digits of range(1, 6)) for (const other of ["", "with", "without"]) sheet("sums", "Addition and subtraction", `${digits}-digit ${noun} worksheet${other ? `, ${other} ${kind === "add" ? "carrying" : "borrowing"}` : ""}`, { kind, digits, other });
  for (const a of range(1, 4)) for (const b of range(1, 3)) sheet("long", "Multiplication and division", `${a}-digit by ${b}-digit multiplication worksheet`, { kind: "multiply", digits: a, other: b });
  for (const a of range(2, 5)) for (const b of range(1, 2)) sheet("long", "Multiplication and division", `${a}-digit by ${b}-digit division worksheet`, { kind: "divide", digits: a, other: b });
  for (const [n, noun] of [["+", "Adding"], ["−", "Subtracting"], ["×", "Multiplying"], ["÷", "Dividing"]]) for (const other of ["same", "different"]) sheet("fractions", "Fractions", `${noun} fractions worksheet, ${other} denominators`, { kind: "fraction", n, other });
  for (const n of range(1, 99)) sheet("percent", "Percentages", `Find ${n}% of a number worksheet`, { kind: "percent", n }, `Practise finding ${n}% of numbers, with an answer key, ready to print.`);
  for (const [n, noun, word] of [["+", "Adding", "add"], ["−", "Subtracting", "subtract"], ["×", "Multiplying", "multiply"]]) {
    for (const other of [1, 2, 3]) sheet("decimals", "Decimals", `${noun} decimals worksheet, ${other} decimal place${other > 1 ? "s" : ""}`, { kind: "decimal", n, other });
    for (const max of [10, 20, 50, 100]) sheet("negative", "Negative numbers", `${noun} negative numbers worksheet up to ${max}`, { kind: "negative", n, max }, `Practise how to ${word} positive and negative numbers up to ${max}, with answers.`);
  }
  for (const [n, noun] of [["square", "Square numbers"], ["root", "Square roots"], ["cube", "Cube numbers"]]) for (const max of [10, 12, 20, 30, 50, 100]) sheet("powers", "Squares, roots and cubes", `${noun} worksheet up to ${max}`, { kind: "square", n, max });
  sheet("algebra", "Algebra", "Order of operations worksheet", { kind: "order" });
  ["One-step", "Two-step", "Both-sides"].forEach((label, i) => sheet("algebra", "Algebra", `${label} equations worksheet`, { kind: "equation", n: i + 1 }));
  for (const [n, noun] of [["+", "addition"], ["−", "subtraction"], ["×", "multiplication"]]) for (const max of [10, 20, 50, 100]) sheet("missing", "Missing numbers", `Missing number ${noun} worksheet up to ${max}`, { kind: "missing", n, max });
  for (const digits of range(1, 7)) sheet("number", "Number sense", `Compare ${digits}-digit numbers worksheet`, { kind: "compare", digits });
  for (const n of [10, 100, 1000, 10000]) sheet("number", "Number sense", `Rounding to the nearest ${n} worksheet`, { kind: "round", n });
  for (const n of range(2, 100)) sheet("counting", "Skip counting", `Counting in ${n}s worksheet`, { kind: "count", n, max: 10 });
  const trace = (name, text, about) => add("worksheets", "tracing", "Tracing sheets", "tracing", name, about, { text }, "handwriting practice preschool printable");
  for (const c of "ABCDEFGHIJKLMNOPQRSTUVWXYZ") {
    trace(`Capital ${c} letter tracing sheet`, c, `Practise writing the capital letter ${c} by tracing over it. Print as many as you like.`);
    trace(`Small ${c.toLowerCase()} letter tracing sheet`, c.toLowerCase(), `Practise writing the small letter ${c.toLowerCase()} by tracing over it. Print as many as you like.`);
  }
  for (const n of range(0, 20)) trace(`Number ${n} tracing sheet`, String(n), `Practise writing the number ${n} by tracing over it. Print as many as you like.`);
  HINDI.forEach((c, i) => add("worksheets", "hindi", "Hindi letter tracing", "tracing", `Hindi letter ${c} tracing sheet`, `Practise writing the Hindi letter ${c} by tracing over it. Print as many as you like.`, { text: c }, "devanagari varnamala handwriting", `hindi-letter-${i + 1}-tracing-sheet`));

  for (const year of range(2024, 2060)) {
    const sub = `y${Math.floor(year / 10) * 10}`, label = `${Math.floor(year / 10) * 10}s`;
    add("printable-calendars", sub, label, "calendar", `${year} year calendar to print`, `All twelve months of ${year} on one page, with the week starting on Sunday or Monday.`, { year }, "yearly wall calendar pdf");
    MONTHS.forEach((m, i) => add("printable-calendars", sub, label, "calendar", `${m} ${year} calendar to print`, `A clean ${m} ${year} month page with room to write. Add your notes, then print it.`, { year, month: i + 1 }, "monthly planner pdf blank"));
  }

  /* ---------- templates and generators ---------- */
  for (const t of TEMPLATES) add("templates", t.group, TEMPLATE_GROUPS[t.group], "template", `${t.name} template`, `Fill in the blanks of this ${t.name.toLowerCase()} template, then copy, save or print it.`, { name: t.name }, "format sample letter form checklist");
  for (const x of PICKS) add("generators", "picks", "Random pickers", "pick", `Random ${x.what} generator`, `Get a random ${x.what} at the press of a button, one or several at a time.`, { what: x.what }, "picker randomiser");
  for (const f of FIELDS) add("generators", "data", "Test data", "fake", `Test data generator: ${f.name}`, `Make lists of made-up values for ${f.name.replace(/ \(.*\)/, "").toLowerCase()} to test software, as text, CSV or JSON.`, { field: f.id }, "fake mock dummy sample", `test-data-${f.id}-generator`);
  for (const kind of PATTERNS) add("generators", "patterns", "Background patterns", "pattern", `${kind[0].toUpperCase()}${kind.slice(1)} pattern generator`, `Make a seamless ${kind} background in your colours and save it as SVG, PNG or CSS.`, { kind }, "svg background seamless wallpaper");
  for (const kind of Object.keys(BARCODES)) add("generators", "barcodes", "Retail barcodes", "barcode", `${kind} barcode generator`, `Draw an ${kind} barcode from your number, with its check digit, as SVG or PNG.`, { kind }, "retail product barcode gtin");

  // Gears beyond 100 teeth, sharing out the common modules, until there are exactly TARGET tools.
  fill: for (let z = 101; ; z++) for (const m of [1, 1.5, 2, 2.5, 3, 4, 5]) { if (tools.length >= TARGET) break fill; gear(m, z); }
  return { tools, subs: [...subs.values()] };
}
const once = () => (made ??= build());
export const kitTools = () => once().tools;
export const kitSubs = () => once().subs;
