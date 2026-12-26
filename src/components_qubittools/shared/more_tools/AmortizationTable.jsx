import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight } from "./icons.jsx";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from './ui/table.jsx';

function fmt(value, curSymbol) {
  const num = Number(value) || 0;
  return `${curSymbol || '$'}${num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function groupByYear(rows) {
  const years = [];
  for (let i = 0; i < rows.length; i += 12) {
    const yearRows = rows.slice(i, i + 12);
    years.push({
      year: Math.floor(i / 12) + 1,
      startDate: yearRows[0]?.date,
      endDate: yearRows[yearRows.length - 1]?.date,
      payment: yearRows.reduce((sum, row) => sum + row.payment, 0),
      principal: yearRows.reduce((sum, row) => sum + row.principal, 0),
      interest: yearRows.reduce((sum, row) => sum + row.interest, 0),
      balance: yearRows[yearRows.length - 1]?.balance ?? 0,
      rows: yearRows,
    });
  }
  return years;
}

/**
 * Monthly amortization schedule, grouped into a yearly summary with
 * expand-to-monthly rows so a 30-year (360-row) schedule doesn't blow up the DOM by default.
 *
 * rows: Array<{ month: number, date: string, payment: number, principal: number, interest: number, balance: number }>
 */
export default function AmortizationTable({ rows, curSymbol = '$', title = 'Amortization Schedule' }) {
  const [mode, setMode] = useState('yearly');
  const [expandedYears, setExpandedYears] = useState(() => new Set());
  const yearly = useMemo(() => groupByYear(rows || []), [rows]);

  if (!rows?.length) return null;

  const toggleYear = (year) => {
    setExpandedYears(prev => {
      const next = new Set(prev);
      if (next.has(year)) next.delete(year);
      else next.add(year);
      return next;
    });
  };

  return (
    <div className="card p-4 sm:p-6">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-lg font-bold">{title}</h3>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMode('yearly')}
            className="pill" data-active={!!(mode === 'yearly')}
          >
            Yearly
          </button>
          <button
            type="button"
            onClick={() => setMode('monthly')}
            className="pill" data-active={!!(mode === 'monthly')}
          >
            Monthly
          </button>
        </div>
      </div>

      <div className="max-h-[28rem] overflow-y-auto rounded-xl border border-[var(--line)]">
        <Table>
          <TableHeader className="sticky top-0 bg-[var(--surface)]">
            <TableRow>
              {mode === 'yearly' && <TableHead className="w-8" />}
              <TableHead>{mode === 'yearly' ? 'Year' : 'Month'}</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Payment</TableHead>
              <TableHead className="text-right">Principal</TableHead>
              <TableHead className="text-right">Interest</TableHead>
              <TableHead className="text-right">Balance</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mode === 'yearly' ? (
              yearly.map(year => (
                <React.Fragment key={year.year}>
                  <TableRow className="cursor-pointer" onClick={() => toggleYear(year.year)}>
                    <TableCell>
                      {expandedYears.has(year.year) ? <ChevronDown className="h-3.5 w-3.5 text-muted" /> : <ChevronRight className="h-3.5 w-3.5 text-muted" />}
                    </TableCell>
                    <TableCell className="font-medium">{year.year}</TableCell>
                    <TableCell className="text-xs text-muted">{year.startDate} – {year.endDate}</TableCell>
                    <TableCell className="text-right tabular-nums text-xs">{fmt(year.payment, curSymbol)}</TableCell>
                    <TableCell className="text-right tabular-nums text-xs">{fmt(year.principal, curSymbol)}</TableCell>
                    <TableCell className="text-right tabular-nums text-xs">{fmt(year.interest, curSymbol)}</TableCell>
                    <TableCell className="text-right tabular-nums text-xs">{fmt(year.balance, curSymbol)}</TableCell>
                  </TableRow>
                  {expandedYears.has(year.year) && year.rows.map(row => (
                    <TableRow key={row.month} className="bg-[var(--surface-2)]">
                      <TableCell />
                      <TableCell className="pl-4 text-xs text-muted">{row.month}</TableCell>
                      <TableCell className="text-xs text-muted">{row.date}</TableCell>
                      <TableCell className="text-right tabular-nums text-xs">{fmt(row.payment, curSymbol)}</TableCell>
                      <TableCell className="text-right tabular-nums text-xs">{fmt(row.principal, curSymbol)}</TableCell>
                      <TableCell className="text-right tabular-nums text-xs">{fmt(row.interest, curSymbol)}</TableCell>
                      <TableCell className="text-right tabular-nums text-xs">{fmt(row.balance, curSymbol)}</TableCell>
                    </TableRow>
                  ))}
                </React.Fragment>
              ))
            ) : (
              rows.map(row => (
                <TableRow key={row.month}>
                  <TableCell className="font-medium">{row.month}</TableCell>
                  <TableCell className="text-xs text-muted">{row.date}</TableCell>
                  <TableCell className="text-right tabular-nums text-xs">{fmt(row.payment, curSymbol)}</TableCell>
                  <TableCell className="text-right tabular-nums text-xs">{fmt(row.principal, curSymbol)}</TableCell>
                  <TableCell className="text-right tabular-nums text-xs">{fmt(row.interest, curSymbol)}</TableCell>
                  <TableCell className="text-right tabular-nums text-xs">{fmt(row.balance, curSymbol)}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
