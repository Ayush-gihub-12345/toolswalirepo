// Search title, steps and questions for the calculators in calculators/*.calc, written from what each one takes and gives.
import { verbOf } from "../qubit/verb.js";

const low = (s) => s.replace(/\s*\([^)]*\)\s*$/, "").replace(/^[A-Z](?=[a-z])(?!bA1c)/, (x) => x.toLowerCase());
const list = (a, and = "and") => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} ${and} ${a.at(-1)}`);

/** d is the calculator's entry in calc-data. */
export function calcSeo(t, d) {
  const first = low(d.out[0] || "answer"), inputs = d.in.map(low);
  // The title adds what the calculator finds, unless its name already says so.
  const said = t.name.toLowerCase().includes(first.toLowerCase());
  const extra = d.out.map(low).filter((o) => !t.name.toLowerCase().includes(o.toLowerCase())).slice(0, 4);
  const titles = [3, 2, 1].map((n) => `${t.name}: ${list(extra.slice(0, n))}`);
  const title = (extra.length && titles.find((x) => x.length <= 60)) || (said ? t.name : [`${t.name}: ${first}`].find((x) => x.length <= 60) || t.name);
  const steps = [
    d.in.length ? `Enter ${inputs.length > 4 ? `${inputs.slice(0, 3).join(", ")} and the other values` : list(inputs)}.` : "Open the page to see the answer.",
    ...(d.w.some((w) => /^(m|cm|mm|km|in|ft|kg|g|lb|L|mL|s|min|h|°C|°F|N|Pa|kPa|J|W|m²|ft²|m³)$/.test(w[2])) ? ["Change the unit next to a value if you measure in another one."] : []),
    d.in.length ? `Press ${verbOf(t)}, or Enter in the last box, and read the ${first}.` : `Read the ${first}.`,
  ];
  const faq = [
    ...(d.s ? [[`Can I find the ${low(d.s[0])} instead?`, `Yes. Under Solve for, choose ${list(d.s.map(low), "or")}, then enter the ${first} you want.`]] : []),
    ...(d.n ? [["What should I keep in mind?", d.n]] : []),
  ];
  const shown = d.f.filter((f) => !/\|\||&&|=>|\bundefined\b/.test(f)); // a formula that only makes sense as code is left out
  const words = /^[^=]*[a-z]{4}[^=]* = .*[a-z]{3}/i.test(shown[0] || "") ? shown[0] : ""; // single letters mean nothing without the list under the formula
  // The whole answer in a few plain sentences, for people in a hurry and for search and AI answers that quote a page.
  const fact = /^([^.]*\babout [\d.,]+|The (formula|half-life|refractive index|resistivity) of )/.test(d.n || "") ? d.n : ""; // "Banana has about 89 kcal in 100 g" is what people came for, so it goes first
  const answer = [fact || `${t.about.replace(/[.?!]?$/, ".")}`, d.x && d.x[0] && `With ${d.x[0]}, you get ${d.x[1]}.`, words && `The formula is ${words}.`].filter(Boolean).join(" ");
  // What titles.js needs for the search result: what comes out, what goes in, and the worked example.
const tidy = (a) => [...new Set(a)].filter((o) => !/^(1 |common amounts$|about$|from$|you\b)|,/.test(o));
  const facts = { out: tidy(extra), all: tidy(d.out.map(low)), in: tidy(inputs), example: d.x };
  return { title, steps, faq, answer, facts, formula: shown, where: shown.length ? d.w.map(([k, l, u]) => [k, low(l), u === "$" ? "money" : u]) : [] };
}
