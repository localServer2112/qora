'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import {
  RiAddLine, RiArrowLeftDownLine, RiArrowLeftRightLine, RiArrowRightUpLine, RiDownloadLine, RiEyeLine,
  RiEyeOffLine, RiMoreLine,
} from '@remixicon/react';

import { BalanceChart } from '@/components/balance-chart';
import { Logo } from '@/components/logo';
import { Money } from '@/components/money';
import * as SegmentedControl from '@/components/ui/segmented-control';
import { PillButton } from '@/components/pill-button';
import * as Dropdown from '@/components/ui/dropdown';
import { CODES, toUsd, type Transaction } from '@/lib/data';
import { exportTransactions } from '@/lib/export';
import { useStore } from '@/lib/store';
import { cn } from '@/utils/cn';

const GLASS = 'h-11 bg-static-white/10 text-static-white ring-static-white/15 hover:bg-static-white/20 hover:text-static-white hover:ring-static-white/25 focus-visible:bg-static-white/20 focus-visible:text-static-white focus-visible:shadow-none';

/** Days shown, ending today. */
const RANGES = { '7D': 7, '1M': 30, '3M': 91 };
type Range = keyof typeof RANGES;

export function BrandHero({ hidden, onToggle, compact }: { hidden: boolean; onToggle: () => void; compact: boolean }) {
  const router = useRouter();
  const { balances, transactions } = useStore();
  const [range, setRange] = React.useState<Range>('1M');
  const total = CODES.reduce((sum, code) => sum + toUsd(balances[code], code), 0);
  const moved = (kind: Transaction['kind']) =>
    transactions.filter((t) => t.kind === kind && t.status === 'Completed' && t.day > 30 - RANGES[range]).reduce((sum, t) => sum + toUsd(t.amount, t.asset), 0);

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
            <div className={cn('flex items-center gap-1', !compact && 'mt-10 max-md:mt-8')}>
              <h2 className='text-paragraph-md text-static-white/70'>BitQora balance</h2>
              <button
                type='button'
                onClick={onToggle}
                aria-label={hidden ? 'Show balance' : 'Hide balance'}
                className='flex size-10 items-center justify-center rounded-full text-static-white/70 hover:bg-static-white/10 hover:text-static-white'
              >
                {hidden ? <RiEyeOffLine className='size-5' /> : <RiEyeLine className='size-5' />}
              </button>
            </div>
            <p className='b-figure'><Money value={total} hidden={hidden} /></p>
          </div>

          <div className={cn('flex flex-wrap gap-2.5', compact ? 'mt-7 max-md:w-full md:mb-1.5' : 'mt-9 w-full max-md:mt-7')}>
            <PillButton
              href='/send'
              icon={RiArrowRightUpLine}
              className='h-11 bg-static-white px-6 text-[var(--b-ink)] hover:bg-static-white/90 max-md:w-full'
            >
              Send money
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
          <SegmentedControl.Root value={range} onValueChange={(v) => setRange(v as Range)} className='w-48 max-md:w-full'>
            <SegmentedControl.List aria-label='Date range' className='rounded-full bg-static-white/10' floatingBgClassName='rounded-full bg-static-white/15'>
              {(Object.keys(RANGES) as Range[]).map((key) => (
                <SegmentedControl.Trigger key={key} value={key} className='rounded-full text-static-white/60 data-[state=active]:text-static-white'>
                  {key}
                </SegmentedControl.Trigger>
              ))}
            </SegmentedControl.List>
          </SegmentedControl.Root>
        </div>
      </div>

      {/* Same height when hidden, so nothing below jumps. */}
      <div className='relative mt-5 h-[212px] px-10 pb-4 max-md:px-5'>
        {!hidden && <BalanceChart total={total} transactions={transactions} days={RANGES[range]} detailed />}
      </div>
    </section>
  );
}
