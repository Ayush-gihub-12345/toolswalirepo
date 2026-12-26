export const CHART = ["var(--color-brand-500)", "#0891b2", "#f59e0b", "#db2777", "#16a34a", "#7c3aed", "#ea580c"];
export const money = (v, sym, digits = 0) => { const n = Number(v) || 0; const s = Math.abs(n).toLocaleString("en", { maximumFractionDigits: digits }); return `${n < 0 ? "-" : ""}${sym || ""}${s}`; };
