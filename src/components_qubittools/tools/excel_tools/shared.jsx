"use client";

// Pieces every Excel screen uses: the example file, the hide/show switch and the sheet preview.
import { useState } from "react";
import { cellText } from "@/lib/qubit/office.js";
import { exampleWorkbook } from "@/lib/qubit/xlsx-example.js";

export const exampleFile = (name = "example.xlsx") => new File([exampleWorkbook()], name);

export function ExampleLink({ onClick }) {
  return <div><button type="button" className="btn btn-soft" data-example onClick={onClick}>Load example</button></div>;
}

export function Fold({ children, what = "preview" }) {
  const [shown, setShown] = useState(true);
  return (
    <div className="grid min-w-0 gap-3">
      <div><button type="button" className="btn btn-ghost btn-sm" aria-expanded={shown} onClick={() => setShown(!shown)}>{shown ? "Hide" : "Show"} {what}</button></div>
      {shown && children}
    </div>
  );
}

const SHOW = 50;
export function SheetTable({ rows, label = "Preview" }) {
  const part = rows.slice(0, SHOW), width = Math.max(0, ...part.map((r) => r.length));
  if (!width) return <p className="text-muted card p-5 text-sm">This sheet is empty.</p>;
  return (
    <div className="grid gap-2">
      <div className="max-h-80 overflow-auto rounded-lg border border-[var(--line)]" tabIndex={0} role="region" aria-label={label}>
        <table className="w-full text-sm">
          <tbody>
            {part.map((r, n) => (
              <tr key={n}>
                <td className="border-b border-[var(--line)] px-2 py-1 text-end text-xs text-[var(--muted)] tabular-nums">{n + 1}</td>
                {Array.from({ length: width }, (_, c) => <td key={c} className="max-w-[18rem] truncate border-b border-s border-[var(--line)] px-3 py-1">{cellText(r[c])}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length > SHOW && <p className="text-muted text-xs">The first {SHOW} rows.</p>}
    </div>
  );
}
