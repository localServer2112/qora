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
import { PillButton } from '@/components/pill-button';
import * as Dropdown from '@/components/ui/dropdown';
import { CODES, toUsd, type Transaction } from '@/lib/data';
import { exportTransactions } from '@/lib/export';
import { useStore } from '@/lib/store';
import { cn } from '@/utils/cn';

const GLASS = 'h-11 bg-static-white/10 text-static-white ring-static-white/15 hover:bg-static-white/20 hover:text-static-white hover:ring-static-white/25 focus-visible:bg-static-white/20 focus-visible:text-static-white focus-visible:shadow-none';

export function BrandHero({ hidden, onToggle }: { hidden: boolean; onToggle: () => void }) {
  const router = useRouter();
  const { balances, transactions } = useStore();
  const total = CODES.reduce((sum, code) => sum + toUsd(balances[code], code), 0);
  const moved = (kind: Transaction['kind']) =>
    transactions.filter((t) => t.kind === kind && t.status === 'Completed').reduce((sum, t) => sum + toUsd(t.amount, t.asset), 0);

  return (
    <section aria-label='Balance' className='b-night brand-panel dark relative overflow-hidden rounded-[28px] text-static-white ring-1 ring-inset ring-static-white/10'>
      <Logo className='pointer-events-none absolute -right-12 -top-16 size-72 text-static-white/[0.05] max-md:-right-20 max-md:size-56' />
      <div className='relative px-10 pt-9 max-md:px-5 max-md:pt-6'>
        <h1 className='flex items-center gap-2.5 text-label-md text-static-white'>
          <Logo className='size-5' />
          Welcome, Demo
        </h1>

        <div className='mt-10 flex items-center gap-1 max-md:mt-8'>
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
        <div className='flex flex-wrap items-end justify-between gap-x-10 gap-y-3'>
          <p className='b-figure'><Money value={total} hidden={hidden} /></p>
          <dl className='flex flex-wrap items-center gap-x-6 gap-y-1 pb-3 text-paragraph-md max-md:pb-0'>
            <dt className='sr-only'>Period</dt>
            <dd className='text-static-white/60 max-md:w-full'>October 2026</dd>
            {[
              { label: 'in', value: moved('Received'), icon: RiArrowLeftDownLine, tone: 'text-success-base' },
              { label: 'out', value: -moved('Sent'), icon: RiArrowRightUpLine, tone: 'text-static-white/60' },
            ].map(({ label, value, icon: Icon, tone }) => (
              <div key={label} className='flex items-center gap-1.5'>
                <dt className='sr-only'>Money {label}</dt>
                <Icon aria-hidden className={cn('size-4', tone)} />
                <dd><Money value={value} hidden={hidden} /></dd>
                <span aria-hidden className='text-static-white/60'>{label}</span>
              </div>
            ))}
          </dl>
        </div>

        <div className='mt-9 flex flex-wrap gap-2.5 max-md:mt-7'>
          <PillButton
            href='/send'
            icon={RiArrowRightUpLine}
            className='h-11 bg-static-white px-6 text-[var(--b-ink)] hover:bg-static-white/90 max-md:w-full'
          >
            Send money
          </PillButton>
          <PillButton href='/receive' icon={RiArrowLeftDownLine} className={cn(GLASS, 'max-md:flex-1')}>Receive</PillButton>
          <PillButton href='/convert' icon={RiArrowLeftRightLine} className={cn(GLASS, 'max-md:flex-1')}>Convert</PillButton>
          <PillButton href='/invoices/new' icon={RiAddLine} className={cn(GLASS, 'max-md:hidden')}>Create invoice</PillButton>
          <Dropdown.Root>
            <Dropdown.Trigger asChild>
              <PillButton aria-label='More actions' className={cn(GLASS, 'w-11 px-0')}><RiMoreLine className='size-5' /></PillButton>
            </Dropdown.Trigger>
            <Dropdown.Content align='start' className='w-52'>
              <Dropdown.Item className='md:hidden' onSelect={() => router.push('/invoices/new')}>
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

      {/* Same height when hidden, so nothing below jumps. */}
      <div className='relative mt-5 h-[140px] px-10 pb-4 max-md:px-5'>
        {!hidden && <BalanceChart total={total} transactions={transactions} />}
      </div>
    </section>
  );
}
