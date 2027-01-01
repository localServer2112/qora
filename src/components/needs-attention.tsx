'use client';

import * as React from 'react';

import { Card } from '@/components/card';
import { PillButton } from '@/components/pill-button';
import { TransactionDrawer } from '@/components/transactions-table';
import * as Badge from '@/components/ui/badge';
import { formatAsset, type Transaction } from '@/lib/data';
import { useStore } from '@/lib/store';

/** What is stuck: failed and held payments, and invoices that ran out. */
export function NeedsAttention() {
  const { transactions, invoices } = useStore();
  const [selected, setSelected] = React.useState<Transaction | null>(null);

  const items = [
    ...transactions
      .filter((t) => t.status === 'Failed' || t.status === 'On hold')
      .map((t) => ({
        key: t.ref,
        status: t.status,
        text: `${formatAsset(t.amount, t.asset)} ${t.kind === 'Received' ? 'from' : 'to'} ${t.party}`,
        action: <PillButton aria-label={`Review ${t.ref}`} onClick={() => setSelected(t)}>Review</PillButton>,
      })),
    ...invoices
      .filter((i) => i.status === 'Expired')
      .map((i) => ({
        key: i.ref,
        status: 'Expired' as const,
        text: `${formatAsset(i.amount, i.asset)} invoice for ${i.customer}`,
        action: <PillButton aria-label={`View ${i.ref} in invoices`} href='/invoices'>View invoices</PillButton>,
      })),
  ];
  if (!items.length) return null;

  return (
    <Card className='mt-6 py-4'>
      <h2 className='text-label-md'>Needs attention · {items.length}</h2>
      <ul className='mt-1'>
        {items.map((item) => (
          <li key={item.key} className='flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-stroke-soft-200 py-3 last:border-b-0 last:pb-0'>
            <Badge.Root variant='light' color={item.status === 'Failed' ? 'red' : item.status === 'On hold' ? 'orange' : 'gray'}>{item.status}</Badge.Root>
            <span className='flex-1 basis-40'>{item.text}</span>
            {item.action}
          </li>
        ))}
      </ul>
      <TransactionDrawer transaction={selected} onClose={() => setSelected(null)} />
    </Card>
  );
}
