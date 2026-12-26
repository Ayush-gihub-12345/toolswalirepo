// Makes the results table on each calculator page: its answers for a range of one input, worked out by its own formula.
//   node scripts/build-tables.mjs          run it after scripts/build-calculators.mjs
// Writes src/lib/qubit-seo/tables/<file>.js, one per file of calculators, so a page loads only the ones it needs.
import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { FILES } from "../src/components_qubittools/calc/files.js";
import { readInput, run, show, startValues } from "../src/components_qubittools/calc/engine.js";

const OUT = new URL("../src/lib/qubit-seo/tables/", import.meta.url);
// Their answers move with today's date, are the same for everyone, or are for a doctor to decide.
const SKIP_FILE = new Set(["countdowns", "time-zones", "molar-masses", "radioactive-isotopes"]);
const NO_DOSE = /dose|dosage|dosing|infusion|drip|insulin|medicine|medication|tablet|injection|anesth|anaesth|heparin|warfarin|steroid|opioid|morphine|paracetamol|acetaminophen|ibuprofen|antibiotic|mg\/kg|mL\/h\b|mcg/i;
const UNITS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 15, 20, 25, 30, 40, 50, 60, 70, 80, 90, 100, 200, 500, 1000];
const TIMES = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3];

const nice = (x, whole) => {
  if (whole) return Math.max(1, x >= 200 ? Math.round(x / 10) * 10 : x >= 40 ? Math.round(x / 5) * 5 : Math.round(x));
  return Number(x.toPrecision(3));
};
const topOf = (i) => {
  const l = i.l.toLowerCase();
  if (/hours? .*(day|night)/.test(l)) return 24;
  if (/days? .*week/.test(l)) return 7;
  if (/\bage\b/.test(l)) return 90;
  if (/probab|power factor|fraction/.test(l)) return 1;
  if (/angle|latitude/.test(l)) return 85;
  if (i.u === "%" || /%|percent|efficien|\brate\b/.test(l)) return 100;
  return Infinity;
};
const cell = (v, u) => (/^(US\$|\$|£|₹|₱|Rs)$/.test(u || "") ? v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : show(v));

function tableFor(id, def, converter) {
  const start = startValues(def);
  if (def.in.some((i) => i.t === "date" || i.d === "today")) return null;
  const args = Object.fromEntries(def.in.map((i) => [i.k, readInput(i, start[i.k], i.u)]));
  const base = run(def, args).filter((o) => typeof o.v === "number" && Number.isFinite(o.v));
  if (!base.length) return null;
  for (const i of def.in) {
    if (i.t !== "num") continue;
    const d = Number(i.d);
    if (!Number.isFinite(d) || d <= 0) continue;
    const whole = Number.isInteger(d) && d >= 2, top = topOf(i);
    const xs = converter && def.in.length === 1 ? UNITS : [...new Set(TIMES.map((m) => nice(d * m, whole)))];
    const rows = [];
    for (const x of xs) {
      if (x > top) continue;
      try {
        const res = run(def, { ...args, [i.k]: x }), vals = base.slice(0, 3).map((o) => res.find((r) => r.k === o.k)?.v);
        if (vals.every((v) => typeof v === "number" && Number.isFinite(v))) rows.push([show(x), ...vals.map((v, n) => cell(v, base[n].u))]);
      } catch { /* this value is outside what the calculator takes */ }
    }
    if (rows.length < 5) continue;
    // An answer that hardly moves with this input says nothing.
    const cols = base.slice(0, 3).map((_, n) => n).filter((n) => new Set(rows.map((r) => r[n + 1])).size >= Math.min(5, rows.length));
    if (!cols.includes(0)) continue;
    const kept = def.in.filter((o) => o !== i && !/^or /i.test(o.l) && (o.t === "pick" || (o.t === "num" && Number(o.d)))).slice(0, 4).map((o) => o.t === "pick" ? `${o.l} ${o.o[0][0]}` : `${o.l.replace(/\s*\([^)]*\)$/, "")} ${show(Number(o.d))}${o.u && !/^(US\$|\$|£|₹|₱|Rs)$/.test(o.u) ? `${o.u === "%" ? "" : " "}${o.u}` : ""}`);
    return [[i.l, i.u || ""], cols.map((n) => [base[n].l, base[n].u || ""]), rows.map((r) => [r[0], ...cols.map((n) => r[n + 1])]), kept.join(", ")];
  }
  return null;
}

mkdirSync(OUT, { recursive: true });
for (const f of readdirSync(OUT)) rmSync(new URL(f, OUT));
let made = 0, all = 0;
const files = [];
for (const [file, load] of Object.entries(FILES)) {
  if (SKIP_FILE.has(file)) continue;
  const defs = (await load()).default, out = [];
  for (const [id, def] of Object.entries(defs)) {
    all++;
    if (NO_DOSE.test(`${id} ${def.in.map((i) => `${i.l} ${i.u}`).join(" ")} ${def.out.map((o) => `${o.l} ${o.u}`).join(" ")}`)) continue;
    let t = null;
    try { t = tableFor(id, def, file === "conversion" || file === "unit-pairs"); } catch { /* no table for this one */ }
    if (t) { out.push(`${JSON.stringify(id)}:${JSON.stringify(t)}`); made++; }
  }
  if (!out.length) continue;
  files.push(file);
  writeFileSync(new URL(`${file}.js`, OUT), `// Made by scripts/build-tables.mjs. Do not edit by hand.\n// id: [[input, unit], [[answer, unit]...], rows, what the other inputs were]\nexport default {\n${out.join(",\n")}\n};\n`);
}
writeFileSync(new URL("index.js", OUT), `// Made by scripts/build-tables.mjs. Do not edit by hand.\nexport const TABLES = {\n${files.map((f) => `  ${JSON.stringify(f)}: () => import("./${f}.js"),`).join("\n")}\n};\n`);
console.log(`${made} tables for ${all} calculators`);
