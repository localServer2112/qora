'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import {
  RiAddLine, RiArrowDownSLine, RiArrowLeftDownLine, RiArrowLeftRightLine, RiArrowRightUpLine, RiCheckLine, RiDownloadLine, RiEyeLine,
  RiEyeOffLine, RiMoreLine,
} from '@remixicon/react';

import { BalanceChart } from '@/components/balance-chart';
import { Logo } from '@/components/logo';
import { CurrencySwitch } from '@/components/currency-switch';
import { FiatContext, Money } from '@/components/money';
import * as SegmentedControl from '@/components/ui/segmented-control';
import { PillButton } from '@/components/pill-button';
import * as Dropdown from '@/components/ui/dropdown';
import { CODES, toUsd, type Code, type Transaction } from '@/lib/data';
import { exportTransactions } from '@/lib/export';
import { useStore } from '@/lib/store';
import { cn } from '@/utils/cn';

const GLASS = 'h-11 bg-static-white/10 text-static-white ring-static-white/15 hover:bg-static-white/20 hover:text-static-white hover:ring-static-white/25 focus-visible:bg-static-white/20 focus-visible:text-static-white focus-visible:shadow-none';

/** Days shown, ending today. */
const RANGES = { '7D': 7, '1M': 30, '3M': 91 };
type Range = keyof typeof RANGES | 'Custom';

/** The sample data's current month is October 2026; `back` counts months before it. */
const monthName = (back: number) => new Date(Date.UTC(2026, 9 - back, 1)).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });

/** A month as the chart sees it: its length and last day, counted as days of October. The current month stops today. */
function monthWindow(back: number) {
  if (!back) return { days: 30, end: 30 };
  const last = Date.UTC(2026, 10 - back, 0);
  return { days: new Date(last).getUTCDate(), end: (last - Date.UTC(2026, 9, 0)) / 86_400_000 };
}

export function BrandHero({ hidden, onToggle, compact, onFiat }: { hidden: boolean; onToggle: () => void; compact: boolean; onFiat: (code: Code) => void }) {
  const fiat = React.useContext(FiatContext);
  const [second, setSecond] = React.useState<Code>('NGN');
  const pick = (code: Code) => {
    if (code !== 'USD') setSecond(code);
    onFiat(code);
  };
  const router = useRouter();
  const { balances, transactions } = useStore();
  const [range, setRange] = React.useState<Range>('1M');
  const [back, setBack] = React.useState(0);
  const { days, end } = range === 'Custom' ? monthWindow(back) : { days: RANGES[range], end: 30 };
  const total = CODES.reduce((sum, code) => sum + toUsd(balances[code], code), 0);
  const moved = (kind: Transaction['kind']) =>
    transactions.filter((t) => t.kind === kind && t.status === 'Completed' && t.day > end - days && t.day <= end).reduce((sum, t) => sum + toUsd(t.amount, t.asset), 0);

  return (
    <section aria-label='Balance' className='b-night brand-panel dark relative overflow-hidden rounded-[28px] text-static-white ring-1 ring-inset ring-static-white/10'>
      <Logo className='pointer-events-none absolute -right-12 -top-16 size-72 text-static-white/[0.05] max-md:-right-20 max-md:size-56' />
      <div className='relative px-10 pt-9 max-md:px-5 max-md:pt-6'>
        <h1 className={compact ? 'sr-only' : 'flex items-center gap-2.5 text-label-md text-static-white'}>
          <Logo className='size-5' />
          Welcome, Demo
        </h1>

        <div className={cn(compact && 'flex flex-wrap items-end justify-between gap-x-8')}>
          <div>
            <div className={cn('flex items-center gap-1', compact ? 'mb-3 gap-2' : 'mt-10 max-md:mt-8')}>
              <h2 className={compact ? 'sr-only' : 'text-paragraph-md text-static-white/70'}>BitQora balance</h2>
              {compact && <CurrencySwitch value={fiat} onChange={pick} second={second} totalUsd={total} />}
              {!compact && (
                <button
                  type='button'
                  onClick={onToggle}
                  aria-label={hidden ? 'Show balance' : 'Hide balance'}
                  className='flex size-10 items-center justify-center rounded-full text-static-white/70 hover:bg-static-white/10 hover:text-static-white'
                >
                  {hidden ? <RiEyeOffLine className='size-5' /> : <RiEyeLine className='size-5' />}
                </button>
              )}
            </div>
            <p className='b-figure' data-long={fiat === 'NGN' || undefined}><Money value={total} hidden={hidden} /></p>
          </div>

          <div className={cn('flex flex-wrap gap-2.5', compact ? 'mt-7 max-md:w-full md:mb-1.5' : 'mt-9 w-full max-md:mt-7')}>
            <PillButton
              href='/send'
              icon={RiArrowRightUpLine}
              className='h-11 bg-static-white px-6 text-[var(--b-ink)] hover:bg-static-white/90 max-md:w-full'
            >
              {compact ? 'Send' : 'Send money'}
            </PillButton>
            <PillButton href='/receive' icon={RiArrowLeftDownLine} className={cn(GLASS, 'max-md:flex-1')}>Receive</PillButton>
            <PillButton href='/convert' icon={RiArrowLeftRightLine} className={cn(GLASS, 'max-md:flex-1')}>Convert</PillButton>
            <Dropdown.Root>
              <Dropdown.Trigger asChild>
                <PillButton aria-label='More actions' className={cn(GLASS, 'w-11 px-0')}><RiMoreLine className='size-5' /></PillButton>
              </Dropdown.Trigger>
              <Dropdown.Content align='start' className='w-52'>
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

        <div className='mt-7 flex flex-wrap items-end justify-between gap-4'>
          <dl className='flex flex-wrap gap-x-10 gap-y-4'>
            {[
              { label: 'Money in', value: moved('Received'), tone: 'text-success-base', sign: '+' },
              { label: 'Money out', value: -moved('Sent'), tone: 'text-static-white', sign: '' },
            ].map(({ label, value, tone, sign }) => (
              <div key={label}>
                <dt className='text-paragraph-xs text-static-white/60'>{label}</dt>
                <dd className={cn('mt-0.5 whitespace-nowrap text-title-h6', tone)}>
                  {!hidden && sign}<Money value={value} hidden={hidden} />
                </dd>
              </div>
            ))}
          </dl>
          <div className='flex flex-wrap items-center justify-end gap-2.5 max-md:w-full'>
            {range === 'Custom' && (
              <Dropdown.Root>
                <Dropdown.Trigger asChild>
                  <PillButton aria-label={`Month: ${monthName(back)}`} className={cn(GLASS, 'h-9 px-4 max-md:w-full')}>
                    {monthName(back)}
                    <RiArrowDownSLine aria-hidden className='size-4' />
                  </PillButton>
                </Dropdown.Trigger>
                <Dropdown.Content align='end' className='max-h-72 w-52 overflow-y-auto'>
                  {Array.from({ length: 12 }, (_, i) => (
                    <Dropdown.Item key={i} onSelect={() => setBack(i)}>
                      {monthName(i)}
                      {i === back && <RiCheckLine aria-label='Selected' className='ml-auto size-4' />}
                    </Dropdown.Item>
                  ))}
                </Dropdown.Content>
              </Dropdown.Root>
            )}
            <SegmentedControl.Root value={range} onValueChange={(v) => setRange(v as Range)} className={cn('max-md:w-full', compact ? 'w-64' : 'w-48')}>
              <SegmentedControl.List aria-label='Date range' className='rounded-full bg-static-white/10' floatingBgClassName='rounded-full bg-static-white/15'>
                {([...Object.keys(RANGES), ...(compact ? ['Custom'] : [])] as Range[]).map((key) => (
                  <SegmentedControl.Trigger key={key} value={key} className='rounded-full text-static-white/60 data-[state=active]:text-static-white'>
                    {key}
                  </SegmentedControl.Trigger>
                ))}
              </SegmentedControl.List>
            </SegmentedControl.Root>
          </div>
        </div>
      </div>

      {/* Same height when hidden, so nothing below jumps. */}
      <div className='relative mt-5 h-[212px] px-10 pb-4 max-md:px-5'>
        {!hidden && <BalanceChart total={total} transactions={transactions} days={days} end={end} detailed />}
      </div>
    </section>
  );
}
