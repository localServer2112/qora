'use client';

import * as React from 'react';
import { RiFilter3Line } from '@remixicon/react';

import { FilterSelect } from '@/components/filter-select';
import { Money } from '@/components/money';
import { PillButton } from '@/components/pill-button';
import { SearchField } from '@/components/search-field';
import { TransactionsTable } from '@/components/transactions-table';
import * as Input from '@/components/ui/input';
import * as LinkButton from '@/components/ui/link-button';
import { CODES, toUsd, type Transaction } from '@/lib/data';
import { matches } from '@/lib/export';
import { useStore } from '@/lib/store';

const STATUSES = ['Completed', 'Pending', 'On hold', 'Failed'];
const KINDS = ['Received', 'Sent', 'Converted'];
const options = (all: string, values: string[]): [string, string][] => [['all', all], ...values.map((v): [string, string] => [v, v])];

/** Filters for a list of transactions. The search text is shared with the header search. */
export function useLedger(rows: Transaction[], initialAsset = 'all') {
  const { query, setQuery } = useStore();
  const [status, setStatus] = React.useState('all');
  const [asset, setAsset] = React.useState(initialAsset);
  const [kind, setKind] = React.useState('all');
  const [from, setFrom] = React.useState('');
  const [to, setTo] = React.useState('');

  const filtered = matches(rows, query).filter((t) => {
    const date = `2026-10-${t.day}`;
    return (
      (status === 'all' || t.status === status) &&
      (asset === 'all' || t.asset === asset || t.settledAs === asset) &&
      (kind === 'all' || t.kind === kind) &&
      (!from || date >= from) &&
      (!to || date <= to)
    );
  });
  const clear = () => {
    setQuery('');
    setStatus('all');
    setAsset('all');
    setKind('all');
    setFrom('');
    setTo('');
  };
  return { rows: filtered, query, setQuery, status, setStatus, asset, setAsset, kind, setKind, from, setFrom, to, setTo, clear };
}

export function Ledger({ ledger }: { ledger: ReturnType<typeof useLedger> }) {
  const [more, setMore] = React.useState(false);
  const { rows } = ledger;
  const sum = (kind: Transaction['kind']) =>
    rows.filter((t) => t.kind === kind && t.status === 'Completed').reduce((s, t) => s + toUsd(t.amount, t.asset), 0);
  const moneyIn = sum('Received');
  const moneyOut = sum('Sent');

  return (
    <>
      <div className='flex flex-wrap items-center gap-2'>
        <SearchField value={ledger.query} onChange={ledger.setQuery} placeholder='Search name, reference or asset…' />
        <FilterSelect label='Status' value={ledger.status} onChange={ledger.setStatus} options={options('All statuses', STATUSES)} />
        <FilterSelect label='Asset' value={ledger.asset} onChange={ledger.setAsset} options={options('All assets', CODES)} />
        <PillButton icon={RiFilter3Line} aria-expanded={more} onClick={() => setMore(!more)}>Filters</PillButton>
      </div>
      {more && (
        <div className='mt-2 flex flex-wrap items-center gap-2'>
          <FilterSelect label='Type' value={ledger.kind} onChange={ledger.setKind} options={options('All types', KINDS)} />
          {([['From', ledger.from, ledger.setFrom], ['To', ledger.to, ledger.setTo]] as const).map(([label, value, set]) => (
            <label key={label} className='flex items-center gap-2 text-text-sub-600'>
              {label}
              <Input.Root size='xsmall' className='w-40'>
                <Input.Wrapper>
                  <Input.Input type='date' value={value} onChange={(e) => set(e.target.value)} />
                </Input.Wrapper>
              </Input.Root>
            </label>
          ))}
          <LinkButton.Root variant='primary' type='button' onClick={ledger.clear}>Clear filters</LinkButton.Root>
        </div>
      )}
      <dl className='mt-4 flex flex-wrap gap-x-10 gap-y-2 border-t border-stroke-soft-200 py-3'>
        {[
          ['Net change', <Money key='n' value={moneyIn - moneyOut} />],
          ['Money in', <span key='i' className='text-success-base'><Money value={moneyIn} /></span>],
          ['Money out', <Money key='o' value={-moneyOut} />],
        ].map(([label, value]) => (
          <div key={label as string}>
            <dt className='text-paragraph-xs text-text-sub-600'>{label}</dt>
            <dd className='text-label-md'>{value}</dd>
          </div>
        ))}
      </dl>
      <TransactionsTable rows={rows} />
      <p className='mt-4 text-paragraph-xs text-text-sub-600'>{rows.length} {rows.length === 1 ? 'record' : 'records'} · All times in West Africa Time (UTC+1)</p>
    </>
  );
}
