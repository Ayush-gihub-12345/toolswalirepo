// The written part of a tool page: the results table of a calculator, and the guide of the most used tools.
import { TABLES } from "@/lib/qubit-seo/tables/index.js";

const MONEY = /^(US\$|\$|£|₹|₱|Rs)$/;
const head = ([label, unit]) => `${label}${unit && !MONEY.test(unit) ? ` (${unit})` : ""}`;
const low = (s) => s.replace(/\s*\([^)]*\)$/, "").replace(/^[A-Z](?=[a-z])/, (x) => x.toLowerCase());

function Table({ rows, label }) {
  const [top, ...body] = rows;
  return (
    <div className="mt-4 overflow-x-auto rounded-2xl border border-[var(--line)]" tabIndex={0} role="region" aria-label={label}>
      <table className="w-full text-left text-sm tabular-nums">
        <thead className="bg-[var(--surface-2)]"><tr>{top.map((c, i) => <th key={i} scope="col" className="px-4 py-2.5 font-bold">{c}</th>)}</tr></thead>
        <tbody>{body.map((r, n) => <tr key={n} className="border-t border-[var(--line)]">{r.map((c, i) => (i ? <td key={i} className="px-4 py-2">{c}</td> : <th key={i} scope="row" className="px-4 py-2 font-semibold">{c}</th>))}</tr>)}</tbody>
      </table>
    </div>
  );
}
const H2 = ({ children }) => <h2 className="text-xl font-extrabold tracking-tight">{children}</h2>;

/** The table of a calculator made from calculators/*.calc, or null. */
export async function tableOf(t) {
  return (t.file && TABLES[t.file] && (await TABLES[t.file]()).default[t.id]) || null;
}
export function ResultsTable({ t, table }) {
  const [input, outs, rows, rest] = table, change = / converter$/i.test(t.name);
  const title = change ? `${t.name.replace(/ converter$/i, "")} table` : `${outs[0][0]} by ${low(input[0])}`;
  return (
    <section className="mb-12">
      <H2>{title}</H2>
      {rest && <p className="text-muted mt-2 text-sm leading-relaxed">Worked out with: {rest}.</p>}
      <Table label={title} rows={[[head(input), ...outs.map(head)], ...rows]} />
    </section>
  );
}
export function Guide({ parts }) {
  return parts.map((p) => (
    <section key={p.title} className="mb-12">
      <H2>{p.title}</H2>
      {p.body.map((b, i) => (b.rows ? <Table key={i} rows={b.rows} label={p.title} /> : <p key={i} className="mt-3 leading-relaxed">{b}</p>))}
    </section>
  ));
}
