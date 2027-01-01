'use client';

import * as React from 'react';
import { RiArrowLeftDownLine, RiArrowLeftRightLine, RiArrowRightUpLine } from '@remixicon/react';

import * as Avatar from '@/components/ui/avatar';
import * as Badge from '@/components/ui/badge';
import * as Drawer from '@/components/ui/drawer';
import * as Table from '@/components/ui/table';
import { CURRENCIES, formatAsset, type Kind, type Status, type Transaction } from '@/lib/data';
import { cn } from '@/utils/cn';

const KIND_ICON = { Received: RiArrowLeftDownLine, Sent: RiArrowRightUpLine, Converted: RiArrowLeftRightLine };
const STATUS_COLOR = { Completed: 'green', Pending: 'orange', 'On hold': 'orange', Failed: 'red' } as const;

const initials = (name: string) => name.split(' ').map((word) => word[0]).join('').slice(0, 2).toUpperCase();
const signed = (kind: Kind, text: string) => (kind === 'Received' ? `+${text}` : kind === 'Sent' ? `−${text}` : text);
const settledText = (t: Transaction) => (t.settled === undefined ? t.settledAs : formatAsset(t.settled, t.settledAs));

function StatusBadge({ status }: { status: Status }) {
  return (
    <Badge.Root variant='light' color={STATUS_COLOR[status]}>
      {status}
    </Badge.Root>
  );
}

export function TransactionsTable({ rows }: { rows: Transaction[] }) {
  const [selected, setSelected] = React.useState<Transaction | null>(null);

  if (!rows.length) return <p className='py-8 text-center text-text-sub-600'>No transactions match your search.</p>;

  return (
    <>
      <Table.Root>
        <Table.Header>
          <Table.Row>
            <Table.Head className='max-md:hidden'>Date</Table.Head>
            <Table.Head>To/From</Table.Head>
            <Table.Head className='text-right'>Amount</Table.Head>
            <Table.Head className='max-md:hidden'>Settles as</Table.Head>
            <Table.Head className='max-lg:hidden'>Type</Table.Head>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {rows.map((t) => {
            const Icon = KIND_ICON[t.kind];
            return (
              <Table.Row key={t.ref} className='cursor-pointer' onClick={() => setSelected(t)}>
                <Table.Cell className='h-12 border-b border-stroke-soft-200 text-text-sub-600 max-md:hidden'>Oct {t.day}</Table.Cell>
                <Table.Cell className='h-12 border-b border-stroke-soft-200 max-md:py-2'>
                  <span className='flex flex-wrap items-center gap-x-2.5'>
                    <Avatar.Root size='32' color='blue' className='max-md:hidden'>{initials(t.party)}</Avatar.Root>
                    <button type='button' className='text-left text-text-strong-950 hover:underline'>{t.party}</button>
                    {t.status !== 'Completed' && <StatusBadge status={t.status} />}
                    <span className='w-full text-paragraph-xs text-text-sub-600 md:hidden'>
                      Oct {t.day} · {t.kind} · settles as {settledText(t)}
                    </span>
                  </span>
                </Table.Cell>
                <Table.Cell
                  className={cn(
                    'h-12 whitespace-nowrap border-b border-stroke-soft-200 text-right tabular-nums',
                    t.kind === 'Received' && 'text-success-base',
                    t.status === 'Failed' && 'text-text-soft-400 line-through',
                  )}
                >
                  {signed(t.kind, formatAsset(t.amount, t.asset))}
                </Table.Cell>
                <Table.Cell className='h-12 border-b border-stroke-soft-200 text-text-sub-600 max-md:hidden'>{settledText(t)}</Table.Cell>
                <Table.Cell className='h-12 border-b border-stroke-soft-200 text-text-sub-600 max-lg:hidden'>
                  <span className='flex items-center gap-1.5'><Icon className='size-4' />{t.kind}</span>
                </Table.Cell>
              </Table.Row>
            );
          })}
        </Table.Body>
      </Table.Root>
      <TransactionDrawer transaction={selected} onClose={() => setSelected(null)} />
    </>
  );
}

export function TransactionDrawer({ transaction: t, onClose }: { transaction: Transaction | null; onClose: () => void }) {
  if (!t) return null;
  const details = [
    ['Transaction reference', t.ref],
    ['Type', t.kind],
    ['Payment asset', `${t.asset} · ${CURRENCIES[t.asset].name}`],
    ['Payment amount', formatAsset(t.amount, t.asset)],
    ['Settlement amount', t.settled === undefined ? 'Not recorded' : settledText(t)],
    ['Settlement status', t.status],
    ...(t.providerReference ? [['Provider reference', t.providerReference]] : []),
    ...(t.asset === t.settledAs && t.kind !== 'Converted' ? [['Rate', `1 ${t.asset} = 1 ${t.asset}`], ['Fees', `0 ${t.asset}`]] : []),
    ...(t.network ? [['Network', t.network]] : []),
    ['Date (WAT)', t.time ? `${t.day} Oct 2026 · ${t.time}` : `${t.day} Oct 2026`],
  ];
  return (
    <Drawer.Root open onOpenChange={(open) => !open && onClose()}>
      <Drawer.Content aria-describedby={undefined}>
        <Drawer.Header className='justify-between px-6 py-4'>
          <Drawer.Title className='text-label-sm text-text-sub-600'>Transaction details</Drawer.Title>
        </Drawer.Header>
        <Drawer.Body className='px-6 pb-8'>
          <p className='text-title-h4 tabular-nums'>{formatAsset(t.amount, t.asset)}</p>
          <ol className='my-5 space-y-4 border-b border-stroke-soft-200 pb-5'>
            {[
              [t.party, `${t.day} Oct 2026`],
              [`Settles as ${settledText(t)}`, t.status],
            ].map(([title, sub]) => (
              <li key={title} className='relative pl-6 before:absolute before:left-0 before:top-1.5 before:size-2 before:rounded-full before:bg-primary-base'>
                <p className='text-label-sm'>{title}</p>
                <p className='text-paragraph-xs text-text-sub-600'>{sub}</p>
              </li>
            ))}
          </ol>
          <dl className='space-y-4'>
            {details.map(([label, value]) => (
              <div key={label}>
                <dt className='text-paragraph-xs text-text-sub-600'>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <p className='mt-6 text-paragraph-xs text-text-sub-600'>Sample transaction. No real funds have moved.</p>
        </Drawer.Body>
      </Drawer.Content>
    </Drawer.Root>
  );
}
