// Search title, steps and questions for the calculators in calculators/*.calc, written from what each one takes and gives.
import { CALC_DATA } from "./calc-data";

const low = (s) => s.replace(/\s*\([^)]*\)\s*$/, "").replace(/^[A-Z](?=[a-z])/, (x) => x.toLowerCase());
const list = (a, and = "and") => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} ${and} ${a.at(-1)}`);

export function calcSeo(t) {
  const d = CALC_DATA[t.id];
  const first = low(d.out[0] || "answer"), inputs = d.in.map(low);
  // The title adds what the calculator finds, unless its name already says so.
  const said = t.name.toLowerCase().includes(first.toLowerCase());
  const extra = d.out.map(low).filter((o) => !t.name.toLowerCase().includes(o.toLowerCase())).slice(0, 3);
  const titles = [3, 2, 1].map((n) => `${t.name}: ${list(extra.slice(0, n))}`);
  const title = (extra.length && titles.find((x) => x.length <= 60)) || (said ? t.name : [`${t.name}: ${first}`].find((x) => x.length <= 60) || t.name);
  const steps = [
    d.in.length ? `Enter ${inputs.length > 4 ? `${inputs.slice(0, 3).join(", ")} and the other values` : list(inputs)}.` : "Open the page to see the answer.",
    ...(d.w.some((w) => /^(m|cm|mm|km|in|ft|kg|g|lb|L|mL|s|min|h|°C|°F|N|Pa|kPa|J|W|m²|ft²|m³)$/.test(w[2])) ? ["Change the unit next to a value if you measure in another one."] : []),
    `Read the ${first}. It updates as you type, and you can copy it.`,
  ];
  const faq = [
    ...(d.x && d.x[0] ? [[`What does an example look like?`, `With ${d.x[0]}, you get ${d.x[1]}.`]] : []),
    ...(d.s ? [[`Can I find the ${low(d.s[0])} instead?`, `Yes. Under Solve for, choose ${list(d.s.map(low), "or")}, then enter the ${first} you want.`]] : []),
    ...(d.n ? [["What should I keep in mind?", d.n]] : []),
  ];
  return { title, steps, faq, formula: d.f, where: d.f.length ? d.w.map(([k, l, u]) => [k, low(l), u === "$" ? "money" : u]) : [] };
}
