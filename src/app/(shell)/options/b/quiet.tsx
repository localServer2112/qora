'use client';

import * as React from 'react';
import Link from 'next/link';
import { RiArrowRightSLine, RiArrowRightUpLine, RiShieldCheckLine } from '@remixicon/react';

import { CurrencyMark } from '@/components/currency-mark';
import { Money } from '@/components/money';
import { TransactionDrawer } from '@/components/transactions-table';
import * as Avatar from '@/components/ui/avatar';
import * as Badge from '@/components/ui/badge';
import * as LinkButton from '@/components/ui/link-button';
import { CODES, CURRENCIES, formatAsset, initials, pendingUsd, toUsd, type Transaction } from '@/lib/data';
import { matches } from '@/lib/export';
import { useStore } from '@/lib/store';
import { cn } from '@/utils/cn';

const FOCUS = 'outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-base';
const ROW = `flex w-full items-center gap-3.5 rounded-xl px-3 py-3 text-left transition hover:bg-bg-weak-50 ${FOCUS}`;

function Heading({ title, href, link }: { title: string; href?: string; link?: string }) {
  return (
    <div className='mb-4 flex items-center justify-between gap-3'>
      <h2 className='text-title-h6'>{title}</h2>
      {href && (
        <LinkButton.Root variant='primary' asChild>
          <Link href={href}>
            {link}
            <LinkButton.Icon as={RiArrowRightSLine} />
          </Link>
        </LinkButton.Root>
      )}
    </div>
  );
}

// A column on wide screens, a plain row on a phone.
const TILE = 'min-w-0 max-sm:flex max-sm:items-center max-sm:gap-3';

export function Wallets({ hidden }: { hidden: boolean }) {
  const { balances } = useStore();
  const top = CODES.slice(0, 5);
  const rest = CODES.slice(5).reduce((sum, code) => sum + toUsd(balances[code], code), 0);
  return (
    <section>
      <Heading title='Wallets' href='/wallets' link={`All ${CODES.length}`} />
      <ul className='grid grid-cols-6 gap-x-4 gap-y-7 max-lg:grid-cols-3 max-sm:grid-cols-1 max-sm:gap-y-4'>
        {top.map((code) => (
          <li key={code} className={TILE}>
            <CurrencyMark code={code} />
            <p className='mt-3 text-title-h6 max-sm:order-last max-sm:ml-auto max-sm:mt-0 max-sm:text-label-md'><Money value={toUsd(balances[code], code)} hidden={hidden} /></p>
            <p className='text-paragraph-xs text-text-sub-600'>
              <span className='sr-only max-sm:not-sr-only max-sm:block max-sm:text-paragraph-sm max-sm:text-text-strong-950'>{CURRENCIES[code].name}</span>
              <span className='sr-only max-sm:hidden'>: </span>
              {hidden ? `•••• ${code}` : formatAsset(balances[code], code)}
            </p>
          </li>
        ))}
        <li className={TILE}>
          <span aria-hidden className='flex size-9 items-center justify-center rounded-full bg-bg-weak-50 text-label-xs text-text-sub-600'>+{CODES.length - 5}</span>
          <p className='mt-3 text-title-h6 max-sm:order-last max-sm:ml-auto max-sm:mt-0 max-sm:text-label-md'><Money value={rest} hidden={hidden} /></p>
          <p className='text-paragraph-xs text-text-sub-600'>Other currencies</p>
        </li>
      </ul>
    </section>
  );
}

export function Activity() {
  const { transactions, query } = useStore();
  const [selected, setSelected] = React.useState<Transaction | null>(null);
  const found = matches(transactions, query);
  const rows = query ? found : found.slice(0, 5);
  return (
    <section className='min-w-0'>
      <Heading title='Recent activity' href='/transactions' link='View all' />
      {!rows.length && <p className='py-6 text-text-sub-600'>No transactions match your search.</p>}
      <ul className='-mx-3'>
        {rows.map((t) => (
          <li key={t.ref}>
            <button type='button' className={ROW} onClick={() => setSelected(t)}>
              <Avatar.Root size='40' color='blue'>{initials(t.party)}</Avatar.Root>
              <span className='min-w-0 flex-1'>
                <span className='block truncate text-label-sm'>{t.party}</span>
                <span className='block text-paragraph-xs text-text-sub-600'>
                  {t.kind} · Oct {t.day}
                  {t.status !== 'Completed' && ` · ${t.status}`}
                </span>
              </span>
              <span
                className={cn(
                  'whitespace-nowrap tabular-nums',
                  t.kind === 'Received' && 'text-success-base',
                  t.status === 'Failed' && 'text-text-soft-400 line-through',
                )}
              >
                {t.kind === 'Received' ? '+' : t.kind === 'Sent' ? '−' : ''}
                {formatAsset(t.amount, t.asset)}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <TransactionDrawer transaction={selected} onClose={() => setSelected(null)} />
    </section>
  );
}

export function Attention({ hidden }: { hidden: boolean }) {
  const { transactions, invoices } = useStore();
  const [selected, setSelected] = React.useState<Transaction | null>(null);
  const stuck = transactions.filter((t) => t.status === 'Failed' || t.status === 'On hold');
  const expired = invoices.filter((i) => i.status === 'Expired');
  const count = stuck.length + expired.length + 1;

  const body = (status: string, color: 'red' | 'orange' | 'gray', title: string, sub: string) => (
    <>
      <span className='min-w-0 flex-1'>
        <span className='block truncate text-label-sm'>{title}</span>
        <span className='block text-paragraph-xs text-text-sub-600'>{sub}</span>
      </span>
      <Badge.Root variant='light' color={color}>{status}</Badge.Root>
      <RiArrowRightSLine aria-hidden className='size-4 shrink-0 text-text-sub-600' />
    </>
  );

  return (
    <section className='min-w-0'>
      <Heading title={`Needs attention · ${count}`} />
      <div className='rounded-20 bg-bg-weak-50 p-2'>
        <Link href='/verification' className={`flex items-center gap-3.5 rounded-xl bg-[var(--color-blue-500)] p-4 text-static-white transition hover:bg-[var(--color-blue-700)] ${FOCUS}`}>
          <RiShieldCheckLine aria-hidden className='size-6 shrink-0' />
          <span className='min-w-0 flex-1'>
            <span className='block text-label-sm'>Business verification pending</span>
            <span className='block text-paragraph-xs text-static-white/80'>Complete it to get ready for live payments.</span>
          </span>
          <RiArrowRightUpLine aria-hidden className='size-5 shrink-0' />
        </Link>
        <ul className='mt-1'>
          {stuck.map((t) => (
            <li key={t.ref}>
              <button type='button' className={cn(ROW, 'hover:bg-bg-white-0')} onClick={() => setSelected(t)}>
                {body(t.status, t.status === 'Failed' ? 'red' : 'orange', t.party, `${formatAsset(t.amount, t.asset)} ${t.kind === 'Received' ? 'incoming' : 'payment'}`)}
              </button>
            </li>
          ))}
          {expired.map((i) => (
            <li key={i.ref}>
              <Link href='/invoices' className={cn(ROW, 'hover:bg-bg-white-0')}>
                {body('Expired', 'gray', i.customer, `${formatAsset(i.amount, i.asset)} invoice`)}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <ul className='mt-3'>
        {[
          { href: '/settlements', label: 'Pending settlement', value: <Money value={pendingUsd(transactions)} hidden={hidden} /> },
          { href: '/invoices', label: 'Invoices', value: `${invoices.length} total` },
        ].map(({ href, label, value }) => (
          <li key={href} className='border-b border-stroke-soft-200 last:border-b-0'>
            <Link href={href} className={`flex items-center gap-2 rounded-lg px-3 py-3 hover:bg-bg-weak-50 ${FOCUS}`}>
              <span className='flex-1 text-text-sub-600'>{label}</span>
              {value}
              <RiArrowRightSLine aria-hidden className='size-4 text-text-sub-600' />
            </Link>
          </li>
        ))}
      </ul>
      <TransactionDrawer transaction={selected} onClose={() => setSelected(null)} />
    </section>
  );
}
