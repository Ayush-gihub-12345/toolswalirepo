import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table.jsx";

/** A plain table of results. columns: [{ key, label }], rows: [{ [key]: value }]. */
export default function DataTable({ columns, rows, title }) {
  if (!columns?.length || !rows?.length) return null;
  // Columns of numbers line up on the right.
  const num = new Set(columns.filter((c) => rows.every((r) => /^[-+]?[^\d\s-]{0,3}\d[\d,. ]*[%KMB]?$/.test(String(r[c.key] ?? "")))).map((c) => c.key));
  return (
    <div className="min-w-0">
      {title && <h3 className="mb-2 text-base font-bold">{title}</h3>}
      <Table>
        <TableHeader><TableRow>{columns.map((c) => <TableHead key={c.key} className={num.has(c.key) && c !== columns[0] ? "qt-num" : ""}>{c.label}</TableHead>)}</TableRow></TableHeader>
        <TableBody>{rows.map((row, i) => <TableRow key={i}>{columns.map((c) => <TableCell key={c.key} className={`tabular-nums ${num.has(c.key) && c !== columns[0] ? "qt-num" : ""}`}>{row[c.key]}</TableCell>)}</TableRow>)}</TableBody>
      </Table>
    </div>
  );
}
