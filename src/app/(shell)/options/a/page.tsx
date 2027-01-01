'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  RiAddLine, RiArrowLeftDownLine, RiArrowLeftRightLine, RiArrowRightLine, RiArrowRightUpLine,
  RiDownloadLine, RiEyeLine, RiEyeOffLine, RiMoreLine, RiShieldCheckLine,
} from '@remixicon/react';

import { Money } from '@/components/money';
import { OptionSwitcher } from '@/components/option-switcher';
import { PillButton } from '@/components/pill-button';
import { TransactionDrawer } from '@/components/transactions-table';
import * as CompactButton from '@/components/ui/compact-button';
import * as Dropdown from '@/components/ui/dropdown';
import * as SegmentedControl from '@/components/ui/segmented-control';
import { CODES, CURRENCIES, formatAsset, pendingUsd, toUsd, type Transaction } from '@/lib/data';
import { exportTransactions, matches } from '@/lib/export';
import { useStore } from '@/lib/store';
import { cn } from '@/utils/cn';

import { dailyBalances, HeroChart } from './hero-chart';
import './calm.css';

const RANGES = { week: 24, month: 1 } as const;

const focus = 'rounded-md outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-base';
/** Darkest to lightest purple, in order of holding size. */
const SHADES = [100, 76, 58, 44, 32, 22];
const shade = (i: number) => `color-mix(in srgb, var(--color-primary-base) ${SHADES[Math.min(i, SHADES.length - 1)]}%, var(--color-bg-white-0))`;

function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className={cn('group inline-flex items-center gap-1 text-label-sm text-primary-base max-md:min-h-11', focus)}>
      {children}
      <RiArrowRightLine aria-hidden className='size-4 transition-transform group-hover:translate-x-0.5' />
    </Link>
  );
}

/** Editorial layout: the heading sits in the margin, the content in the measure. No boxes. */
function Section({ title, aside, children }: { title: string; aside?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className='grid gap-x-10 gap-y-6 border-t border-stroke-soft-200 py-12 md:py-16 lg:grid-cols-[13rem_minmax(0,1fr)]'>
      <div className='flex items-baseline justify-between gap-4 lg:flex-col lg:justify-start lg:gap-2'>
        <h2 className='text-title-h5'>{title}</h2>
        {aside}
      </div>
      <div className='min-w-0'>{children}</div>
    </section>
  );
}

export default function CalmHomePage() {
  const router = useRouter();
  const { balances, transactions, invoices, query } = useStore();
  const [hidden, setHidden] = React.useState(false);
  const [range, setRange] = React.useState<keyof typeof RANGES>('week');
  const [day, setDay] = React.useState<number | null>(null);
  const [selected, setSelected] = React.useState<Transaction | null>(null);

  const total = CODES.reduce((sum, code) => sum + toUsd(balances[code], code), 0);
  const points = dailyBalances(total, transactions);
  const flow = (kind: Transaction['kind']) =>
    transactions.filter((t) => t.kind === kind && t.status === 'Completed').reduce((sum, t) => sum + toUsd(t.amount, t.asset), 0);

  const held = CODES.filter((code) => balances[code] > 0).sort((a, b) => toUsd(balances[b], b) - toUsd(balances[a], a));
  const empty = CODES.length - held.length;

  const stuck = [
    ...transactions
      .filter((t) => t.status === 'Failed' || t.status === 'On hold')
      .map((t) => ({
        key: t.ref,
        status: t.status as string,
        dot: t.status === 'Failed' ? 'bg-error-base' : 'bg-warning-base',
        party: t.party,
        amount: formatAsset(t.amount, t.asset),
        label: 'Review',
        aria: `Review ${t.ref}`,
        open: () => setSelected(t),
      })),
    ...invoices
      .filter((i) => i.status === 'Expired')
      .map((i) => ({
        key: i.ref,
        status: 'Invoice expired',
        dot: 'bg-text-soft-400',
        party: i.customer,
        amount: formatAsset(i.amount, i.asset),
        label: 'View invoices',
        aria: `View ${i.ref} in invoices`,
        open: () => router.push('/invoices'),
      })),
  ];
  const awaiting = invoices.filter((i) => i.status === 'Awaiting payment' || i.status === 'Pending confirmation').length;
  const found = matches(transactions, query);
  const recent = query ? found : found.slice(0, 5);

  return (
    <div className='pb-12'>
      <div className='flex flex-wrap items-center justify-between gap-x-6 gap-y-1'>
        <h1 className='text-label-md'>Welcome, Demo</h1>
        <p className='flex flex-wrap items-center gap-x-2 text-text-sub-600'>
          <RiShieldCheckLine aria-hidden className='size-4 text-warning-base' />
          Business verification pending
          <TextLink href='/verification'>Open verification</TextLink>
        </p>
      </div>

      {/* Hero: one figure, one picture. */}
      <section aria-label='Balance' className='pb-14 pt-10 md:pb-20 md:pt-14'>
        <div className='flex flex-wrap items-center justify-between gap-3'>
          <div className='flex items-center gap-1.5 text-text-sub-600'>
            <h2 className='font-[family-name:var(--font-sans)] text-paragraph-md'>
              {day && !hidden ? `Balance on ${day} October 2026` : 'BitQora balance'}
            </h2>
            <CompactButton.Root variant='ghost' size='large' className='max-md:size-11' aria-label={hidden ? 'Show balance' : 'Hide balance'} onClick={() => setHidden(!hidden)}>
              <CompactButton.Icon as={hidden ? RiEyeOffLine : RiEyeLine} />
            </CompactButton.Root>
          </div>
          <SegmentedControl.Root
            value={range}
            onValueChange={(value) => {
              setRange(value as keyof typeof RANGES);
              setDay(null);
            }}
            className='w-44'
          >
            <SegmentedControl.List aria-label='Chart range'>
              <SegmentedControl.Trigger value='week'>7 days</SegmentedControl.Trigger>
              <SegmentedControl.Trigger value='month'>October</SegmentedControl.Trigger>
            </SegmentedControl.List>
          </SegmentedControl.Root>
        </div>
        <p className='calm-figure mt-3 break-words'>
          <Money value={day ? points[day - 1] : total} hidden={hidden} />
        </p>

        <div className='mt-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-7'>
          <dl className='flex gap-10'>
            {[
              ['Money in, October', flow('Received'), 'text-success-base', '+'],
              ['Money out, October', -flow('Sent'), 'text-text-strong-950', ''],
            ].map(([label, value, tone, sign]) => (
              <div key={label as string}>
                <dt className='text-paragraph-xs text-text-sub-600'>{label}</dt>
                <dd className={`mt-0.5 text-title-h6 ${tone}`}>
                  {!hidden && sign}<Money value={value as number} hidden={hidden} />
                </dd>
              </div>
            ))}
          </dl>
          <div className='flex flex-wrap items-center gap-2.5 max-sm:w-full max-sm:gap-2 max-sm:[&>a]:px-3.5 max-sm:[&>a>svg]:hidden'>
            <PillButton primary href='/send' icon={RiArrowRightUpLine}>Send money</PillButton>
            <PillButton href='/receive' icon={RiArrowLeftDownLine}>Receive</PillButton>
            <PillButton href='/convert' icon={RiArrowLeftRightLine}>Convert</PillButton>
            <Dropdown.Root>
              <Dropdown.Trigger asChild>
                <PillButton className='w-9 px-0 max-md:w-11' aria-label='More actions'>
                  <RiMoreLine aria-hidden className='size-5' />
                </PillButton>
              </Dropdown.Trigger>
              <Dropdown.Content align='end'>
                <Dropdown.Item onSelect={() => router.push('/invoices/new')}>
                  <Dropdown.ItemIcon as={RiAddLine} />
                  Create invoice
                </Dropdown.Item>
                <Dropdown.Item onSelect={() => exportTransactions(transactions)}>
                  <Dropdown.ItemIcon as={RiDownloadLine} />
                  Export report
                </Dropdown.Item>
              </Dropdown.Content>
            </Dropdown.Root>
          </div>
        </div>

        <div className='mt-10 md:mt-12'>
          {hidden ? (
            <p className='flex h-64 items-center justify-center border-y border-dashed border-stroke-soft-200 text-center text-text-sub-600 md:h-80'>
              Chart hidden with your balance
            </p>
          ) : (
            <HeroChart points={points} from={RANGES[range]} transactions={transactions} day={day} onDay={setDay} />
          )}
        </div>
      </section>

      {stuck.length > 0 && (
        <Section title='Needs attention' aside={<p className='text-text-sub-600'>{stuck.length} {stuck.length === 1 ? 'item' : 'items'}</p>}>
          <ul className='-my-4 divide-y divide-stroke-soft-200'>
            {stuck.map((item) => (
              <li key={item.key} className='flex flex-wrap items-center gap-x-4 gap-y-1 py-4'>
                <span className='flex w-36 items-center gap-2 max-sm:w-full'>
                  <span aria-hidden className={`size-2 rounded-full ${item.dot}`} />
                  {item.status}
                </span>
                <span className='min-w-0 flex-1'>
                  {item.party} <span className='ml-1 whitespace-nowrap tabular-nums text-text-sub-600'>{item.amount}</span>
                </span>
                <button type='button' aria-label={item.aria} onClick={item.open} className={cn('text-label-sm text-primary-base hover:underline max-md:min-h-11', focus)}>
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section title='Wallets' aside={<TextLink href='/wallets'>All {CODES.length}</TextLink>}>
        <div aria-hidden className='flex h-2.5 gap-0.5 overflow-hidden rounded-full'>
          {held.map((code, i) => (
            <span key={code} style={{ flexGrow: toUsd(balances[code], code), background: hidden ? 'var(--color-bg-soft-200)' : shade(i) }} />
          ))}
        </div>
        <ul className='mt-8 grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-3'>
          {held.map((code, i) => (
            <li key={code} className='min-w-0'>
              <p className='flex items-center gap-2 text-text-sub-600'>
                <span aria-hidden className='size-2 shrink-0 rounded-full' style={{ background: shade(i) }} />
                <span className='truncate'>{CURRENCIES[code].name}</span>
              </p>
              <p className='mt-1 text-title-h6'><Money value={toUsd(balances[code], code)} hidden={hidden} /></p>
              <p className='text-paragraph-xs tabular-nums text-text-sub-600'>{hidden ? '••••' : formatAsset(balances[code], code)}</p>
            </li>
          ))}
        </ul>
        {empty > 0 && <p className='mt-8 text-paragraph-xs text-text-sub-600'>{empty} more {empty === 1 ? 'wallet is' : 'wallets are'} empty.</p>}
      </Section>

      <Section title='Recent activity' aside={<TextLink href='/transactions'>All {transactions.length}</TextLink>}>
        {recent.length ? (
          <ul className='-mx-3 -my-4'>
            {recent.map((t) => (
              <li key={t.ref}>
                <button type='button' onClick={() => setSelected(t)} className={cn('flex w-full items-baseline gap-4 px-3 py-4 text-left hover:bg-bg-weak-50', focus, 'rounded-xl')}>
                  <span className='w-14 shrink-0 text-paragraph-xs tabular-nums text-text-sub-600'>{t.day} Oct</span>
                  <span className='min-w-0 flex-1'>
                    <span className='text-paragraph-md'>{t.party}</span>
                    {t.status !== 'Completed' && <span className='ml-2 whitespace-nowrap text-paragraph-xs text-text-sub-600'>{t.status}</span>}
                  </span>
                  <span
                    className={cn(
                      'whitespace-nowrap text-paragraph-md tabular-nums',
                      t.kind === 'Received' && t.status === 'Completed' && 'text-success-base',
                      t.status === 'Failed' && 'text-text-sub-600 line-through',
                    )}
                  >
                    {t.kind === 'Received' ? '+' : t.kind === 'Sent' ? '−' : ''}{formatAsset(t.amount, t.asset)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className='text-text-sub-600'>No transactions match your search.</p>
        )}
      </Section>

      <div className='flex flex-wrap items-center justify-between gap-x-10 gap-y-3 border-t border-stroke-soft-200 pt-8 text-text-sub-600'>
        <p className='flex flex-wrap items-center gap-x-3'>
          <span><span className='text-text-strong-950'><Money value={pendingUsd(transactions)} hidden={hidden} /></span> pending settlement, including held funds</span>
          <TextLink href='/settlements'>Settlements</TextLink>
        </p>
        <p className='flex flex-wrap items-center gap-x-3'>
          <span><span className='text-text-strong-950'>{awaiting}</span> {awaiting === 1 ? 'invoice' : 'invoices'} not yet paid</span>
          <TextLink href='/invoices'>Invoicing</TextLink>
        </p>
      </div>

      <TransactionDrawer transaction={selected} onClose={() => setSelected(null)} />
      <OptionSwitcher />
    </div>
  );
}
