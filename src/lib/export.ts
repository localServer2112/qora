import type { Transaction } from './data';

export const matches = (rows: Transaction[], query: string) =>
  rows.filter((t) => `${t.party} ${t.ref} ${t.asset} ${t.kind} ${t.status}`.toLowerCase().includes(query.trim().toLowerCase()));

// Quote every cell, and neutralise leading =,+,-,@ so a typed name cannot become a spreadsheet formula.
const cell = (value: string | number) => `"${String(value).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;

export const exportTransactions = (rows: Transaction[]) =>
  exportCsv('bitqora-transactions.csv', [
    ['Reference', 'Date', 'Counterparty', 'Type', 'Amount', 'Asset', 'Status'],
    ...rows.map((t) => [t.ref, `2026-10-${t.day}`, t.party, t.kind, t.amount, t.asset, t.status]),
  ]);

export function exportCsv(filename: string, rows: (string | number)[][]) {
  const csv = rows.map((row) => row.map(cell).join(',')).join('\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  const link = Object.assign(document.createElement('a'), { href: url, download: filename });
  link.click();
  URL.revokeObjectURL(url);
}
