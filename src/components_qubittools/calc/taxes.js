// Tax and benefit tables for the money calculators. Only calculators that use them load this file.
// Update once a year. Checked 22 December 2026 against:
//   United States 2026: IRS IR-2025-103, taxfoundation.org/data/all/federal/2026-tax-brackets
//   States on 1 January 2026: taxfoundation.org/data/all/state/state-income-tax-rates-2026
//   Veterans, from 1 December 2026: va.gov/disability/compensation-rates/veteran-rates
//   Atal Pension Yojana chart: groww.in/p/savings-schemes/atal-pension-yojana, age 40 from iciciprulife.com
import { brackets, clamp } from "./lib.js";

export const TAX_YEAR = 2026;
const who = (status) => (status[0] === "M" ? 1 : status[0] === "H" ? 2 : 0);
const RATES = [0.1, 0.12, 0.22, 0.24, 0.32, 0.35, 0.37];
const STARTS = [
  [0, 12400, 50400, 105700, 201775, 256225, 640600],
  [0, 24800, 100800, 211400, 403550, 512450, 768700],
  [0, 17700, 67450, 105700, 201750, 256200, 640600],
];
export const fedStandard = (status) => [16100, 32200, 24150][who(status)];
export const fedTax = (taxable, status) => brackets(Math.max(0, taxable), STARTS[who(status)].map((from, i) => [from, RATES[i]]));
export const fedRate = (taxable, status) => RATES[STARTS[who(status)].findLastIndex((from) => taxable > from)] ?? RATES[0];
// The lower tax on things held for more than a year, added on top of other taxable income.
export const gainsTax = (other, gain, status) => {
  const rows = [[49450, 545500], [98900, 613700], [66200, 579600]][who(status)], t = (x) => brackets(x, [[0, 0], [rows[0], 0.15], [rows[1], 0.2]]);
  return t(Math.max(0, other) + gain) - t(Math.max(0, other));
};
export const altMinimum = (income, status) => {
  const m = who(status) === 1, free = Math.max(0, (m ? 140200 : 90100) - 0.5 * Math.max(0, income - (m ? 1e6 : 5e5)));
  return brackets(Math.max(0, income - free), [[0, 0.26], [244500, 0.28]]);
};
export const socialSecurity = (wage) => Math.min(wage, 184500) * 0.062;
export const medicare = (wage, status) => wage * 0.0145 + Math.max(0, wage - (who(status) === 1 ? 250000 : 200000)) * 0.009;

// Taken off first, then the rates: [alone, together]. credit is taken off the tax itself.
const flat = (rate, off = [0, 0]) => ({ off, rows: [[[0, rate]], [[0, rate]]] });
const same = (rows, off = [0, 0]) => ({ off, rows: [rows, rows] });
const STATES = {
  California: { off: [5540, 11080], credit: [153, 306], rows: [
    [[0, 0.01], [11079, 0.02], [26264, 0.04], [41452, 0.06], [57542, 0.08], [72724, 0.093], [371479, 0.103], [445771, 0.113], [742953, 0.123], [1e6, 0.133]],
    [[0, 0.01], [22158, 0.02], [52528, 0.04], [82904, 0.06], [115084, 0.08], [145448, 0.093], [742958, 0.103], [891542, 0.113], [1e6, 0.123], [1485906, 0.133]]] },
  "New York": { off: [8000, 16050], rows: [
    [[0, 0.039], [8500, 0.044], [11700, 0.0515], [13900, 0.054], [80650, 0.059], [215400, 0.0685], [1077550, 0.0965], [5e6, 0.103], [25e6, 0.109]],
    [[0, 0.039], [17150, 0.044], [23600, 0.0515], [27900, 0.054], [161550, 0.059], [323200, 0.0685], [2155350, 0.0965], [5e6, 0.103], [25e6, 0.109]]] },
  Alabama: { off: [4500, 11500], minusFederal: true, rows: [[[0, 0.02], [500, 0.04], [3000, 0.05]], [[0, 0.02], [1000, 0.04], [6000, 0.05]]] },
  Illinois: flat(0.0495, [2925, 5850]),
  Missouri: same([[0, 0], [1348, 0.02], [2696, 0.025], [4044, 0.03], [5392, 0.035], [6740, 0.04], [8088, 0.045], [9436, 0.047]], [16100, 32200]),
  Georgia: flat(0.0519, [12000, 24000]),
  Ohio: same([[0, 0], [26050, 0.0275]], [2400, 4800]),
  "New Jersey": { off: [1000, 2000], rows: [
    [[0, 0.014], [20000, 0.0175], [35000, 0.035], [40000, 0.0553], [75000, 0.0637], [5e5, 0.0897], [1e6, 0.1075]],
    [[0, 0.014], [20000, 0.0175], [50000, 0.0245], [70000, 0.035], [80000, 0.0553], [150000, 0.0637], [5e5, 0.0897], [1e6, 0.1075]]] },
  Pennsylvania: flat(0.0307),
  Virginia: same([[0, 0.02], [3000, 0.03], [5000, 0.05], [17000, 0.0575]], [9680, 19360]),
  "North Carolina": flat(0.0399, [12750, 25500]),
  Massachusetts: same([[0, 0.05], [1083150, 0.09]], [4400, 8800]),
  Michigan: flat(0.0425, [5900, 11800]),
  Arizona: flat(0.025, [8350, 16700]),
  Colorado: flat(0.044, [16100, 32200]),
  Indiana: flat(0.0295, [1000, 2000]),
};
// Tax on pay alone. States without a tax on pay (Texas, Florida and others) give 0.
export const stateTax = (name, pay, status) => {
  const s = STATES[name], i = who(status) === 1 ? 1 : 0;
  if (!s) return 0;
  const left = pay - s.off[i] - (s.minusFederal ? fedTax(pay - fedStandard(status), status) : 0);
  return Math.max(0, brackets(Math.max(0, left), s.rows[i]) - (s.credit?.[i] || 0));
};

export const vaPay = (rating) => ({ 10: 186.92, 20: 369.5, 30: 572.36, 40: 824.49, 50: 1173.68, 60: 1486.68, 70: 1873.55, 80: 2177.83, 90: 2447.34, 100: 4080.37 })[rating] || 0;

// Monthly payment for a pension of 1,000 and of 5,000 a month, by joining age from 18 to 40.
const APY_1 = [42, 46, 50, 54, 59, 64, 70, 76, 82, 90, 97, 106, 116, 126, 138, 151, 165, 181, 198, 218, 240, 264, 291];
const APY_5 = [210, 228, 248, 269, 292, 318, 346, 376, 409, 446, 485, 529, 577, 630, 689, 752, 824, 902, 990, 1087, 1196, 1318, 1454];
export const atalPay = (age, thousands) => (thousands === 5 ? APY_5 : APY_1)[clamp(Math.floor(age), 18, 40) - 18] * (thousands === 5 ? 1 : thousands);
