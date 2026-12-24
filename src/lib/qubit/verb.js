// The word on a calculator's button.
const RULES = [
  [/\bconverter\b|\bconversion\b/i, "Convert"],
  [/\b(vs|versus|compare|comparison)\b/i, "Compare"],
  [/\bchecker\b|\bcheck$/i, "Check"],
  [/\bgenerator$/i, "Generate"],
  [/\bfinder$|^find\b/i, "Find"],
  [/\bestimat(e|or)\b/i, "Estimate"],
  [/\bsolver$|\bequations?( calculator)?$/i, "Solve"],
  [/\btest$/i, "Test"],
  [/\b(score|scale|assessment|criteria|grading|classification|risk|severity|questionnaire|screening)( calculator)?$/i, "Evaluate"],
];
export function verbOf(t) {
  const name = t.name.replace(/\s*[:(].*$/, "");
  const rule = RULES.find(([re]) => re.test(name));
  if (rule) return rule[1];
  if (["conversion", "kitchen-measures", "clothing-sizes", "time-zones"].includes(t.cat) && !/calculator$/i.test(name)) return "Convert";
  return t.cat === "medical-scores" ? "Evaluate" : "Calculate";
}
