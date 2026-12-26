// How a formula tool runs, apart from its form, so it can be tested on its own.

/** The example values: the field's placeholder, or the first choice of a list. */
export const sampleInputs = (inputs) => Object.fromEntries(inputs.map((i) => [i.id, i.type === "select" ? (i.options || []).find((o) => String(o).toLowerCase() === String(i.placeholder || "").toLowerCase()) || i.options?.[0] || "" : String(i.placeholder ?? "")]));
/** What the visitor typed, as the formula expects it: numbers for number fields, text for the rest. */
export const typedInputs = (inputs, values) => Object.fromEntries(inputs.map((i) => [i.id, i.type === "number" ? parseFloat(values[i.id]) || 0 : values[i.id] || ""]));
// "$12400.00" as "$12,400.00".
const grouped = (text) => text.replace(/(\$\s?-?)(\d{4,})(?=[.\s)]|$)/g, (_, sign, digits) => sign + digits.replace(/\B(?=(\d{3})+$)/g, ","));
/** "$1,200" in the visitor's own currency. */
export const inCurrency = (value, symbol) => { const text = grouped(String(value)); return symbol && symbol !== "$" ? text.replace(/(?<![A-Za-z])\$(?=\s?-?[\d.])/g, () => symbol) : text; };

export function runFormula(def, values) {
  try { return def.calc(typedInputs(def.inputs, values)) || null; } catch (e) { return { Error: e?.message || "These values could not be worked out." }; }
}
