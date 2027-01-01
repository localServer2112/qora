'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  RiAddLine, RiArrowLeftDownLine, RiArrowLeftRightLine, RiArrowRightLine, RiArrowRightUpLine,
  RiDownloadLine, RiEyeLine, RiEyeOffLine, RiMoreLine, RiShieldCheckLine,
} from '@remixicon/react';

import { Card } from '@/components/card';
import { FiatToggle } from '@/components/fiat-toggle';
import { FiatContext, Money, type Fiat } from '@/components/money';
import { OptionSwitcher } from '@/components/option-switcher';
import { PillButton } from '@/components/pill-button';
import { TransactionDrawer } from '@/components/transactions-table';
import * as CompactButton from '@/components/ui/compact-button';
import * as Dropdown from '@/components/ui/dropdown';
import * as SegmentedControl from '@/components/ui/segmented-control';
import { CODES, formatAsset, pendingUsd, toUsd, type Transaction } from '@/lib/data';
import { exportTransactions, matches } from '@/lib/export';
import { useStore } from '@/lib/store';
import { cn } from '@/utils/cn';

import { dailyBalances, HeroChart } from '../a/hero-chart';
import { Allocation } from '../c/allocation';
import '../a/calm.css';
import '../c/bento.css';

const RANGES = { week: 24, month: 1 } as const;

const focus = 'rounded-md outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-base';
function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className={cn('group inline-flex items-center gap-1 text-label-sm text-primary-base max-md:min-h-11', focus)}>
      {children}
      <RiArrowRightLine aria-hidden className='size-4 transition-transform group-hover:translate-x-0.5' />
    </Link>
  );
}

const TILE = 'rounded-3xl p-8 shadow-none max-md:p-5';
const ON_TINT = 'bg-bg-white-0 hover:bg-bg-white-0 hover:ring-1 hover:ring-inset hover:ring-stroke-sub-300';

/** A's editorial rhythm inside a bento tile: heading in the margin, content in the measure. */
function Section({ title, aside, className, children }: { title: string; aside?: React.ReactNode; className?: string; children: React.ReactNode }) {
  return (
    <Card className={cn(TILE, 'grid gap-x-10 gap-y-6 lg:grid-cols-[11rem_minmax(0,1fr)]', className)}>
      <div className='flex items-baseline justify-between gap-4 lg:flex-col lg:justify-start lg:gap-2'>
        <h2 className='text-title-h5'>{title}</h2>
        {aside}
      </div>
      <div className='flex min-w-0 flex-col'>{children}</div>
    </Card>
  );
}

export default function CalmBentoHomePage() {
  const router = useRouter();
  const { balances, transactions, invoices, query } = useStore();
  const [hidden, setHidden] = React.useState(false);
  const [fiat, setFiat] = React.useState<Fiat>('USD');
  const [range, setRange] = React.useState<keyof typeof RANGES>('week');
  const [day, setDay] = React.useState<number | null>(null);
  const [selected, setSelected] = React.useState<Transaction | null>(null);

  const total = CODES.reduce((sum, code) => sum + toUsd(balances[code], code), 0);
  const points = dailyBalances(total, transactions);
  const flow = (kind: Transaction['kind']) =>
    transactions.filter((t) => t.kind === kind && t.status === 'Completed').reduce((sum, t) => sum + toUsd(t.amount, t.asset), 0);

  const empty = CODES.filter((code) => balances[code] <= 0);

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
    <FiatContext.Provider value={fiat}>
      <div className='bento-c space-y-5 pb-16'>
        <div className='flex flex-wrap items-center justify-between gap-x-6 gap-y-1'>
          <h1 className='text-label-md'>Welcome, Demo</h1>
          <p className='flex flex-wrap items-center gap-x-2 text-text-sub-600'>
            <RiShieldCheckLine aria-hidden className='size-4 text-warning-base' />
            Business verification pending
            <TextLink href='/verification'>Open verification</TextLink>
          </p>
        </div>

        {/* Hero: one figure, one picture. */}
        <Card role='region' aria-label='Balance' className={`${TILE} border-transparent bg-[var(--bento-lilac)]`}>
          <div className='flex flex-wrap items-center justify-between gap-3'>
            <div className='flex items-center gap-1.5 text-text-sub-600'>
              <h2 className='font-[family-name:var(--font-sans)] text-paragraph-md'>
                {day && !hidden ? `Balance on ${day} October 2026` : 'BitQora balance'}
              </h2>
              <CompactButton.Root variant='ghost' size='large' className='hover:bg-bg-white-0 max-md:size-11' aria-label={hidden ? 'Show balance' : 'Hide balance'} onClick={() => setHidden(!hidden)}>
                <CompactButton.Icon as={hidden ? RiEyeOffLine : RiEyeLine} />
              </CompactButton.Root>
            </div>
            <div className='flex flex-wrap items-center gap-3'>
              <FiatToggle value={fiat} onChange={setFiat} />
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
          </div>
          <p className='mt-3 break-words text-title-h1 max-md:text-title-h4'>
            <Money value={day ? points[day - 1] : total} hidden={hidden} />
          </p>

          <div className='mt-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-7'>
            <dl className='flex flex-wrap gap-x-10 gap-y-4'>
              {[
                ['Money in', flow('Received'), 'text-success-base', '+'],
                ['Money out', -flow('Sent'), 'text-text-strong-950', ''],
              ].map(([label, value, tone, sign]) => (
                <div key={label as string}>
                  <dt className='text-paragraph-xs text-text-sub-600'>{label}</dt>
                  <dd className={`mt-0.5 whitespace-nowrap text-title-h6 ${tone}`}>
                    {!hidden && sign}<Money value={value as number} hidden={hidden} />
                  </dd>
                </div>
              ))}
            </dl>
            <div className='flex flex-wrap items-center gap-2.5 max-sm:w-full max-sm:gap-2 max-sm:[&>a]:px-2.5 max-sm:[&>a>svg]:hidden'>
              <PillButton primary href='/send' icon={RiArrowRightUpLine}>Send money</PillButton>
              <PillButton href='/receive' icon={RiArrowLeftDownLine} className={ON_TINT}>Receive</PillButton>
              <PillButton href='/convert' icon={RiArrowLeftRightLine} className={ON_TINT}>Convert</PillButton>
              <Dropdown.Root>
                <Dropdown.Trigger asChild>
                  <PillButton className={`w-9 px-0 max-md:w-11 ${ON_TINT}`} aria-label='More actions'>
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

          <div className='mt-8 rounded-2xl bg-bg-white-0 p-6 max-md:p-4'>
            {hidden ? (
              <p className='flex h-64 items-center justify-center text-center text-text-sub-600 md:h-80'>
                Chart hidden with your balance
              </p>
            ) : (
              <HeroChart points={points} from={RANGES[range]} transactions={transactions} day={day} onDay={setDay} />
            )}
          </div>
        </Card>

        {stuck.length > 0 && (
          <Section title='Needs attention' className='border-transparent bg-[var(--bento-attention)]' aside={<p className='text-text-sub-600'>{stuck.length} {stuck.length === 1 ? 'item' : 'items'}</p>}>
            <ul className='-my-4 divide-y divide-[var(--bento-attention-line)]'>
              {stuck.map((item) => (
                <li key={item.key} className='flex flex-wrap items-center gap-x-4 gap-y-1 py-4'>
                  <span className='flex w-36 items-center gap-2 max-sm:w-full'>
                    <span aria-hidden className={`size-2 rounded-full ${item.dot}`} />
                    {item.status}
                  </span>
                  <span className='min-w-0 flex-1'>
                    {item.party} <span className='ml-1 whitespace-nowrap tabular-nums text-text-sub-600'>{item.amount}</span>
                  </span>
                  <button type='button' aria-label={item.aria} onClick={item.open} className={cn(focus, 'rounded-full bg-bg-white-0 px-4 py-2 text-label-sm hover:ring-1 hover:ring-inset hover:ring-stroke-sub-300 max-md:min-h-11')}>
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </Section>
        )}

        <Section title='Wallets' aside={<TextLink href='/wallets'>All {CODES.length}</TextLink>}>
          <Allocation balances={balances} hidden={hidden} />
          {empty.length > 0 && <p className='mt-4 text-paragraph-xs text-text-sub-600'>Empty: {empty.join(', ')}</p>}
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

        <div className='grid gap-5 sm:grid-cols-2'>
          <Card className={`${TILE} border-transparent bg-[var(--wallet-1)] text-static-white`}>
            <p>Pending settlement, including held funds</p>
            <p className='mt-2 text-title-h4'><Money value={pendingUsd(transactions)} hidden={hidden} /></p>
            <Link href='/settlements' className={cn('mt-6 inline-flex items-center gap-1 text-label-sm', focus, 'focus-visible:outline-static-white')}>
              Settlements<RiArrowRightLine aria-hidden className='size-4' />
            </Link>
          </Card>
          <Card className={`${TILE} border-transparent bg-[var(--wallet-5)] text-[var(--bento-on-light)]`}>
            <p>{awaiting === 1 ? 'Invoice' : 'Invoices'} not yet paid</p>
            <p className='mt-2 text-title-h4'>{awaiting}</p>
            <Link href='/invoices' className={cn('mt-6 inline-flex items-center gap-1 text-label-sm', focus, 'focus-visible:outline-current')}>
              Invoicing<RiArrowRightLine aria-hidden className='size-4' />
            </Link>
          </Card>
        </div>

        <TransactionDrawer transaction={selected} onClose={() => setSelected(null)} />
        <OptionSwitcher />
      </div>
    </FiatContext.Provider>
  );
}
