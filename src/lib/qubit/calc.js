// Percentage and loan maths for the QubitTools calculators. Plain functions, no browser APIs.

export const num = (s) => {
  const t = String(s ?? "").replace(/,/g, "").trim();
  if (t === "") return NaN;
  return Number(t);
};

export const PERCENT_MODES = [
  { id: "of", label: "X% of Y" },
  { id: "is", label: "X is what % of Y" },
  { id: "change", label: "Change from X to Y" },
  { id: "plus", label: "Y plus X%" },
  { id: "minus", label: "Y minus X%" },
];

// Every mode takes the two numbers a and b. Returns { value, unit, text } or null when it cannot be worked out.
export function percent(mode, a, b) {
  if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
  switch (mode) {
    case "of": return { value: (a / 100) * b, unit: "", text: `${a}% of ${b} = ${a} ÷ 100 × ${b}` };
    case "is": return b === 0 ? null : { value: (a / b) * 100, unit: "%", text: `${a} ÷ ${b} × 100` };
    case "change": {
      if (a === 0) return null;
      const v = ((b - a) / Math.abs(a)) * 100;
      return { value: v, unit: "%", text: `(${b} − ${a}) ÷ ${Math.abs(a)} × 100`, note: v > 0 ? "An increase" : v < 0 ? "A decrease" : "No change" };
    }
    case "plus": return { value: b * (1 + a / 100), unit: "", text: `${b} × (1 + ${a} ÷ 100)`, note: `${b} plus ${a}% is ${b * (1 + a / 100)}` };
    case "minus": return { value: b * (1 - a / 100), unit: "", text: `${b} × (1 − ${a} ÷ 100)`, note: `${b} minus ${a}% is ${b * (1 - a / 100)}` };
    default: return null;
  }
}

// Monthly instalment for a reducing-balance loan.
export function emi(principal, annualRatePercent, months) {
  if (!(principal > 0) || !(months > 0) || !(annualRatePercent >= 0)) return NaN;
  const r = annualRatePercent / 12 / 100;
  if (r === 0) return principal / months;
  const f = (1 + r) ** months;
  return (principal * r * f) / (f - 1);
}

export function loanSchedule(principal, annualRatePercent, months) {
  const pay = emi(principal, annualRatePercent, months);
  if (!Number.isFinite(pay)) return null;
  const r = annualRatePercent / 12 / 100;
  const rows = [];
  let balance = principal;
  for (let n = 1; n <= months; n++) {
    const interest = balance * r;
    const part = n === months ? balance : pay - interest;
    balance = Math.max(0, balance - part);
    rows.push({ n, interest, principal: part, balance });
  }
  const years = [];
  for (let i = 0; i < rows.length; i += 12) {
    const chunk = rows.slice(i, i + 12);
    years.push({ year: i / 12 + 1, interest: chunk.reduce((s, x) => s + x.interest, 0), principal: chunk.reduce((s, x) => s + x.principal, 0), balance: chunk[chunk.length - 1].balance });
  }
  const totalInterest = rows.reduce((s, x) => s + x.interest, 0);
  return { emi: pay, months, rows, years, totalInterest, totalPayment: principal + totalInterest };
}
