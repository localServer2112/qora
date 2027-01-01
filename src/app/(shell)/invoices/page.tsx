'use client';

import * as React from 'react';
import { RiAddLine, RiDownloadLine, RiFileCopyLine } from '@remixicon/react';

import { FilterSelect } from '@/components/filter-select';
import { Money } from '@/components/money';
import { PageHeader } from '@/components/page-header';
import { PillButton } from '@/components/pill-button';
import { SearchField } from '@/components/search-field';
import { StatCard } from '@/components/stat-card';
import * as Badge from '@/components/ui/badge';
import * as Drawer from '@/components/ui/drawer';
import * as Table from '@/components/ui/table';
import { formatAsset, formatDate, toUsd, type Invoice, type InvoiceStatus } from '@/lib/data';
import { exportCsv } from '@/lib/export';
import { useStore } from '@/lib/store';

const COLOR = { 'Awaiting payment': 'blue', 'Pending confirmation': 'orange', Paid: 'green', Expired: 'gray' } as const;
const CARDS: [InvoiceStatus, string, string][] = [
  ['Awaiting payment', 'Awaiting payment', 'Active invoices ready for payment'],
  ['Pending confirmation', 'Pending confirmation', 'Payment detected, verification pending'],
  ['Paid', 'Paid invoices', 'Payment confirmed'],
];
const CELL = 'h-14 border-b border-stroke-soft-200';

function StatusBadge({ status }: { status: InvoiceStatus }) {
  return <Badge.Root variant='light' color={COLOR[status]}>{status}</Badge.Root>;
}

export default function InvoicesPage() {
  const { invoices } = useStore();
  const [search, setSearch] = React.useState('');
  const [status, setStatus] = React.useState('all');
  const [selected, setSelected] = React.useState<Invoice | null>(null);

  const rows = invoices.filter(
    (i) => (status === 'all' || i.status === status) && `${i.customer} ${i.ref}`.toLowerCase().includes(search.trim().toLowerCase()),
  );

  return (
    <>
      <PageHeader title='Invoices' description='Create payment links, track settlement status and manage expiry.'>
        <PillButton
          icon={RiDownloadLine}
          onClick={() => exportCsv('bitqora-invoices.csv', [['Reference', 'Customer', 'Amount', 'Asset', 'Due date', 'Status'], ...rows.map((i) => [i.ref, i.customer, i.amount, i.asset, i.expires, i.status])])}
        >
          Export
        </PillButton>
        <PillButton primary href='/invoices/new' icon={RiAddLine}>Create invoice</PillButton>
      </PageHeader>

      <div className='grid gap-4 md:grid-cols-3'>
        {CARDS.map(([key, label, note]) => {
          const group = invoices.filter((i) => i.status === key);
          return (
            <StatCard key={key} label={label} note={`${group.length} ${group.length === 1 ? 'invoice' : 'invoices'} · ${note}`}
              value={<Money value={group.reduce((sum, i) => sum + toUsd(i.amount, i.asset), 0)} />} />
          );
        })}
      </div>

      <div className='mb-3 mt-6 flex flex-wrap items-center gap-2'>
        <SearchField value={search} onChange={setSearch} placeholder='Search by name or invoice reference…' />
        <FilterSelect label='Status' value={status} onChange={setStatus}
          options={[['all', 'All statuses'], ...Object.keys(COLOR).map((s): [string, string] => [s, s])]} />
      </div>

      {rows.length ? (
        <Table.Root>
          <Table.Header>
            <Table.Row>
              <Table.Head className='max-md:hidden'>Due date</Table.Head>
              <Table.Head className='max-sm:hidden'>Status</Table.Head>
              <Table.Head>Invoice / customer</Table.Head>
              <Table.Head className='text-right'>Amount</Table.Head>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {rows.map((invoice) => (
              <Table.Row key={invoice.ref} className='cursor-pointer' onClick={() => setSelected(invoice)}>
                <Table.Cell className={`${CELL} text-text-sub-600 max-md:hidden`}>{formatDate(invoice.expires)}</Table.Cell>
                <Table.Cell className={`${CELL} max-sm:hidden`}><StatusBadge status={invoice.status} /></Table.Cell>
                <Table.Cell className={CELL}>
                  <button type='button' className='block text-left hover:underline'>{invoice.customer}</button>
                  <span className='block text-paragraph-xs text-text-sub-600'>{invoice.ref}</span>
                  <span className='sm:hidden'><StatusBadge status={invoice.status} /></span>
                </Table.Cell>
                <Table.Cell className={`${CELL} whitespace-nowrap text-right tabular-nums`}>{formatAsset(invoice.amount, invoice.asset)}</Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table.Root>
      ) : (
        <p className='py-8 text-center text-text-sub-600'>No invoices match your search.</p>
      )}
      {selected && <InvoiceDrawer invoice={selected} onClose={() => setSelected(null)} />}
    </>
  );
}

function InvoiceDrawer({ invoice, onClose }: { invoice: Invoice; onClose: () => void }) {
  const [copied, setCopied] = React.useState('');
  // The checkout page itself is a public page and is not built yet.
  const link = `${window.location.origin}${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/checkout?id=${invoice.ref}`;
  const settlement = invoice.settleAs === 'original' ? 'Original payment asset' : invoice.settleAs;
  const copy = () =>
    navigator.clipboard.writeText(link).then(() => setCopied('Copied.'), () => setCopied('Could not copy. Select the link instead.'));

  return (
    <Drawer.Root open onOpenChange={(open) => !open && onClose()}>
      <Drawer.Content aria-describedby={undefined}>
        <Drawer.Header className='justify-between px-6 py-4'>
          <Drawer.Title className='text-label-sm text-text-sub-600'>Invoice details</Drawer.Title>
        </Drawer.Header>
        <Drawer.Body className='px-6 pb-8'>
          <StatusBadge status={invoice.status} />
          <p className='mt-3 text-title-h4 tabular-nums'>{formatAsset(invoice.amount, invoice.asset)}</p>
          <ol className='my-5 space-y-4 border-b border-stroke-soft-200 pb-5'>
            {[
              [`Created for ${invoice.customer}`, invoice.created ? formatDate(invoice.created) : 'Date not recorded'],
              [invoice.status, `Expires ${formatDate(invoice.expires)}`],
              [`Settlement: ${settlement}`, `Customer pays in ${invoice.asset}`],
            ].map(([title, sub]) => (
              <li key={title} className='relative pl-6 before:absolute before:left-0 before:top-1.5 before:size-2 before:rounded-full before:bg-primary-base'>
                <p className='text-label-sm'>{title}</p>
                <p className='text-paragraph-xs text-text-sub-600'>{sub}</p>
              </li>
            ))}
          </ol>
          <p className='text-paragraph-xs text-text-sub-600'>Payment link</p>
          <p className='mb-2 mt-1 break-all rounded-lg bg-bg-weak-50 p-2.5 text-paragraph-xs'>{link}</p>
          <PillButton icon={RiFileCopyLine} onClick={copy}>Copy link</PillButton>
          <p role='status' className='mt-1 text-paragraph-xs text-text-sub-600'>{copied}</p>
          <dl className='mt-5 space-y-4'>
            {[
              ['Reference', invoice.ref],
              ['Customer', invoice.customer],
              ['Email', invoice.email || 'Not recorded'],
              ['Description', invoice.description || 'None'],
              ['Email delivery', 'Integration required'],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className='text-paragraph-xs text-text-sub-600'>{label}</dt>
                <dd className='break-words'>{value}</dd>
              </div>
            ))}
          </dl>
          <p className='mt-6 text-paragraph-xs text-text-sub-600'>Email delivery is not connected. The invoice has not been emailed.</p>
        </Drawer.Body>
      </Drawer.Content>
    </Drawer.Root>
  );
}
