'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  RiAddLine, RiArrowLeftDownLine, RiArrowLeftRightLine, RiArrowRightSLine, RiArrowRightUpLine,
  RiDownloadLine, RiEyeLine, RiEyeOffLine, RiShieldCheckLine,
} from '@remixicon/react';

import { BalanceChart } from '@/components/balance-chart';
import { Card } from '@/components/card';
import { Money } from '@/components/money';
import { OptionSwitcher } from '@/components/option-switcher';
import { NeedsAttention } from '@/components/needs-attention';
import { PillButton } from '@/components/pill-button';
import { TransactionsTable } from '@/components/transactions-table';
import * as CompactButton from '@/components/ui/compact-button';
import * as LinkButton from '@/components/ui/link-button';
import { WalletList } from '@/components/wallet-list';
import { CODES, formatAsset, toUsd, pendingUsd, type InvoiceStatus, type Status, type Transaction } from '@/lib/data';
import { exportTransactions, matches } from '@/lib/export';
import { useStore } from '@/lib/store';

const sumUsd = (rows: Transaction[]) => rows.reduce((sum, t) => sum + toUsd(t.amount, t.asset), 0);

function ViewLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <LinkButton.Root variant='primary' asChild>
      <Link href={href}>
        {children}
        <LinkButton.Icon as={RiArrowRightSLine} />
      </Link>
    </LinkButton.Root>
  );
}

export default function HomePage() {
  const { balances, transactions, invoices, query } = useStore();
  const [hidden, setHidden] = React.useState(false);

  const total = CODES.reduce((sum, code) => sum + toUsd(balances[code], code), 0);
  const completed = (kind: Transaction['kind']) => transactions.filter((t) => t.kind === kind && t.status === 'Completed');
  const moneyIn = completed('Received');
  const moneyOut = completed('Sent');
  const top = CODES.slice(0, 5);
  const others = CODES.slice(5);
  const othersUsd = others.reduce((sum, code) => sum + toUsd(balances[code], code), 0);
  const byStatus = (status: Status) => transactions.filter((t) => t.status === status);
  const invoiceSummary = (status: InvoiceStatus) => {
    const rows = invoices.filter((i) => i.status === status);
    if (!rows.length) return '–';
    return `${rows.length} · ${formatAsset(rows.reduce((s, i) => s + i.amount, 0), rows[0].asset)}`;
  };
  const held = pendingUsd(transactions);

  const movement = [
    { label: 'Money in', link: 'from', rows: moneyIn, sign: 1, icon: RiArrowLeftDownLine, tone: 'text-success-base' },
    { label: 'Money out', link: 'to', rows: moneyOut, sign: -1, icon: RiArrowRightUpLine, tone: '' },
  ];
  const sources = (rows: Transaction[]) => {
    const names = [...rows].sort((a, b) => toUsd(b.amount, b.asset) - toUsd(a.amount, a.asset)).map((t) => t.party);
    return names.length > 2 ? `${names.slice(0, 2).join(', ')} and ${names.length - 2} more` : names.join(', ');
  };

  return (
    <>
      <Card className='flex flex-wrap items-center gap-x-3.5 gap-y-3 py-3.5 pl-5 pr-4'>
        <RiShieldCheckLine className='size-5 shrink-0 text-warning-base' />
        <p className='flex-1 basis-56'>
          <span className='mr-2.5 text-label-sm'>Business verification pending</span>
          <span className='text-text-sub-600'>Complete it to get ready for live payments.</span>
        </p>
        <PillButton href='/verification'>Open verification</PillButton>
      </Card>

      <h1 className='mt-8 text-title-h5 max-md:mt-6'>Welcome, Demo</h1>
      <div className='mb-6 mt-4 flex flex-wrap gap-2.5'>
        <PillButton primary href='/send' icon={RiArrowRightUpLine}>Send money</PillButton>
        <PillButton href='/receive' icon={RiArrowLeftDownLine}>Receive</PillButton>
        <PillButton href='/convert' icon={RiArrowLeftRightLine}>Convert</PillButton>
        <PillButton href='/invoices/new' icon={RiAddLine}>Create invoice</PillButton>
        <PillButton icon={RiDownloadLine} onClick={() => exportTransactions(transactions)}>Export report</PillButton>
      </div>

      <div className='grid gap-6 lg:grid-cols-2'>
        <Card className='flex flex-col'>
          <div className='flex items-center gap-1.5'>
            <h2 className='text-label-md'>BitQora balance</h2>
            <CompactButton.Root variant='ghost' size='large' aria-label={hidden ? 'Show balance' : 'Hide balance'} onClick={() => setHidden(!hidden)}>
              <CompactButton.Icon as={hidden ? RiEyeOffLine : RiEyeLine} />
            </CompactButton.Root>
          </div>
          <p className='text-title-h2 max-md:text-title-h3'><Money value={total} hidden={hidden} /></p>
          <p className='text-text-sub-600'>October 2026</p>
          <dl className='my-4 grid grid-cols-2 gap-4'>
            {movement.map(({ label, link, rows, sign, icon: Icon, tone }) => (
              <div key={label}>
                <dt className='flex items-center gap-1 text-paragraph-xs text-text-sub-600'><Icon aria-hidden className='size-4' />{label}</dt>
                <dd className={`text-title-h6 ${tone}`}><Money value={sign * sumUsd(rows)} hidden={hidden} /></dd>
                <dd className='text-paragraph-xs text-text-sub-600'>{rows.length ? `${link} ${sources(rows)}` : 'Nothing yet'}</dd>
              </div>
            ))}
          </dl>
          <div className='mt-auto'>{!hidden && <BalanceChart total={total} transactions={transactions} detailed />}</div>
        </Card>

        <Card>
          <div className='mb-3 flex items-center justify-between'>
            <h2 className='text-label-md'>Wallets</h2>
            <ViewLink href='/wallets'>View all {CODES.length}</ViewLink>
          </div>
          <WalletList codes={top} hidden={hidden} />
          <div className='flex items-center gap-3 py-2.5'>
            <span className='flex size-9 items-center justify-center rounded-full border border-stroke-soft-200 text-paragraph-xs text-text-sub-600'>+{others.length}</span>
            <span>Other currencies</span>
            <span className='ml-auto'><Money value={othersUsd} hidden={hidden} /></span>
          </div>
        </Card>
      </div>

      <NeedsAttention />

      <div className='mt-6 grid gap-6 lg:grid-cols-2'>
        {[
          {
            title: 'Settlements', href: '/settlements', foot: 'Pending settlement, including held funds', footValue: <Money value={held} />,
            stats: (['Pending', 'On hold', 'Failed'] as const).map((s) => [s, byStatus(s).map((t) => formatAsset(t.amount, t.asset)).join(', ') || '–']),
          },
          {
            title: 'Invoicing', href: '/invoices', foot: 'Awaiting payment', footValue: invoiceSummary('Awaiting payment'),
            stats: (['Pending confirmation', 'Paid', 'Expired'] as const).map((s) => [s, invoiceSummary(s)]),
          },
        ].map(({ title, href, stats, foot, footValue }) => (
          <Card key={title}>
            <h2 className='text-label-md'>{title}</h2>
            <dl className='my-4 grid grid-cols-3 gap-3 max-sm:grid-cols-1'>
              {stats.map(([label, value]) => (
                <div key={label}>
                  <dt className='text-paragraph-xs text-text-sub-600'>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <div className='flex items-end justify-between gap-3 border-t border-stroke-soft-200 pt-4'>
              <p><span className='block text-paragraph-xs text-text-sub-600'>{foot}</span>{footValue}</p>
              <ViewLink href={href}>View</ViewLink>
            </div>
          </Card>
        ))}
      </div>

      <div className='mb-3.5 mt-9 flex items-center gap-4'>
        <h2 className='text-label-lg'>Transactions</h2>
        <ViewLink href='/transactions'>View all</ViewLink>
      </div>
      <TransactionsTable rows={matches(transactions, query)} />
      <OptionSwitcher />
    </>
  );
}
