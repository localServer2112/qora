'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  RiAddLine, RiArrowLeftDownLine, RiArrowLeftRightLine, RiArrowRightSLine, RiArrowRightUpLine, RiCloseCircleLine,
  RiDownloadLine, RiFileWarningLine, RiPauseCircleLine, RiShieldCheckLine,
} from '@remixicon/react';

import { Card } from '@/components/card';
import { FiatToggle } from '@/components/fiat-toggle';
import { FiatContext, Money, type Fiat } from '@/components/money';
import { OptionSwitcher } from '@/components/option-switcher';
import { PillButton } from '@/components/pill-button';
import { TransactionDrawer } from '@/components/transactions-table';
import * as Badge from '@/components/ui/badge';
import * as LinkButton from '@/components/ui/link-button';
import { CODES, formatAsset, toUsd, type Transaction } from '@/lib/data';
import { exportTransactions } from '@/lib/export';
import { useStore } from '@/lib/store';

import { Allocation } from './allocation';
import { Flow } from './flow';
import './bento.css';

const TILE = 'rounded-3xl p-7 shadow-none max-md:p-5';
const ON_TINT = 'bg-bg-white-0 hover:bg-bg-white-0 hover:ring-1 hover:ring-inset hover:ring-stroke-sub-300';
const KIND_ICON = { Received: RiArrowLeftDownLine, Sent: RiArrowRightUpLine, Converted: RiArrowLeftRightLine };

function TileHead({ title, href, link }: { title: string; href?: string; link?: string }) {
  return (
    <div className='mb-6 flex items-center justify-between gap-3'>
      <h2 className='text-label-lg'>{title}</h2>
      {href && (
        <LinkButton.Root variant='primary' asChild>
          <Link href={href}>{link}<LinkButton.Icon as={RiArrowRightSLine} /></Link>
        </LinkButton.Root>
      )}
    </div>
  );
}

export default function BentoHomePage() {
  const { balances, transactions, invoices } = useStore();
  const [fiat, setFiat] = React.useState<Fiat>('USD');
  const [selected, setSelected] = React.useState<Transaction | null>(null);

  const total = CODES.reduce((sum, code) => sum + toUsd(balances[code], code), 0);
  const completed = (kind: Transaction['kind']) => transactions.filter((t) => t.kind === kind && t.status === 'Completed');
  const empty = CODES.filter((c) => balances[c] <= 0);

  const attention = [
    {
      key: 'verification', icon: RiShieldCheckLine, title: 'Business verification', note: 'Pending · needed for live payments',
      href: '/verification', onClick: undefined, action: 'Verify', label: 'Open verification',
    },
    ...transactions
      .filter((t) => t.status === 'Failed' || t.status === 'On hold')
      .map((t) => ({
        key: t.ref, icon: t.status === 'Failed' ? RiCloseCircleLine : RiPauseCircleLine,
        title: `${formatAsset(t.amount, t.asset)} ${t.kind === 'Received' ? 'from' : 'to'} ${t.party}`,
        note: t.status === 'Failed' ? 'Payment failed' : 'Payment on hold',
        href: undefined, onClick: () => setSelected(t), action: 'Review', label: `Review ${t.ref}`,
      })),
    ...invoices
      .filter((i) => i.status === 'Expired')
      .map((i) => ({
        key: i.ref, icon: RiFileWarningLine, title: `${formatAsset(i.amount, i.asset)} for ${i.customer}`, note: 'Invoice expired',
        href: '/invoices', onClick: undefined, action: 'View', label: `View ${i.ref} in invoices`,
      })),
  ];

  return (
    <FiatContext.Provider value={fiat}>
      <div className='bento-c pb-12'>
        <div className='mb-6 flex flex-wrap items-center justify-between gap-4'>
          <h1 className='text-title-h4 max-md:text-title-h5'>Welcome, Demo</h1>
          <div className='flex flex-wrap gap-2.5'>
            <PillButton href='/invoices/new' icon={RiAddLine}>Create invoice</PillButton>
            <PillButton icon={RiDownloadLine} onClick={() => exportTransactions(transactions)}>Export report</PillButton>
          </div>
        </div>

        <div className='grid grid-cols-1 gap-5 lg:grid-cols-12'>
          <Card className={`${TILE} flex flex-col gap-8 border-transparent bg-[var(--bento-lilac)] lg:col-span-5`}>
            <div className='flex flex-wrap items-center justify-between gap-3'>
              <h2 className='text-label-lg'>Balance</h2>
              <FiatToggle value={fiat} onChange={setFiat} />
            </div>
            <div className='mt-auto space-y-7'>
              <div>
                <p className={fiat === 'NGN' ? 'text-title-h4' : 'text-title-h2 xl:text-title-h1 max-md:text-title-h3'}><Money value={total} /></p>
                <p className='mt-2 text-text-sub-600'>{CODES.length - empty.length} funded wallets · October 2026</p>
              </div>
              <div className='flex flex-wrap gap-2.5'>
                <PillButton primary href='/send' icon={RiArrowRightUpLine}>Send</PillButton>
                <PillButton href='/receive' icon={RiArrowLeftDownLine} className={ON_TINT}>Receive</PillButton>
                <PillButton href='/convert' icon={RiArrowLeftRightLine} className={ON_TINT}>Convert</PillButton>
              </div>
            </div>
          </Card>

          <Card className={`${TILE} flex flex-col lg:col-span-7`}>
            <TileHead title='Where it sits' href='/wallets' link={`All ${CODES.length} wallets`} />
            <Allocation balances={balances} hidden={false} />
            {empty.length > 0 && <p className='mt-4 text-paragraph-xs text-text-sub-600'>Empty: {empty.join(', ')}</p>}
          </Card>

          <Card className={`${TILE} lg:col-span-5`}>
            <TileHead title='October flow' />
            <Flow moneyIn={completed('Received')} moneyOut={completed('Sent')} />
          </Card>

          <Card className={`${TILE} border-transparent bg-[var(--bento-attention)] lg:col-span-7`}>
            <div className='mb-3 flex items-center gap-3'>
              <h2 className='text-label-lg'>Needs attention</h2>
              <span className='flex size-7 items-center justify-center rounded-full bg-[var(--bento-gold)] text-label-sm text-[var(--bento-on-light)]'>{attention.length}</span>
            </div>
            <ul className='divide-y divide-[var(--bento-attention-line)]'>
              {attention.map(({ key, icon: Icon, title, note, action, label, href, onClick }) => (
                <li key={key} className='flex items-center gap-4 py-4 last:pb-0 max-sm:gap-x-3'>
                  <span aria-hidden className='flex size-10 shrink-0 items-center justify-center rounded-full bg-bg-white-0 max-sm:hidden'>
                    <Icon className='size-5' />
                  </span>
                  <span className='min-w-0 flex-1'>
                    <span className='block text-label-sm'>{title}</span>
                    <span className='block text-paragraph-sm text-text-sub-600'>{note}</span>
                  </span>
                  <PillButton aria-label={label} href={href} onClick={onClick} className={`min-w-20 shrink-0 ${ON_TINT}`}>
                    {action}
                  </PillButton>
                </li>
              ))}
            </ul>
          </Card>

          <Card className={`${TILE} lg:col-span-12`}>
            <TileHead title='Recent activity' href='/transactions' link={`All ${transactions.length} transactions`} />
            <ul className='-my-2 grid grid-cols-1 gap-x-12 md:grid-cols-2'>
              {transactions.slice(0, 4).map((t) => {
                const Icon = KIND_ICON[t.kind];
                return (
                  <li key={t.ref} className='min-w-0'>
                    <button type='button' onClick={() => setSelected(t)} className='flex w-full items-center gap-4 rounded-xl py-3 text-left outline-none hover:bg-bg-weak-50 focus-visible:ring-2 focus-visible:ring-primary-base'>
                      <span aria-hidden className='flex size-10 shrink-0 items-center justify-center rounded-full bg-[var(--bento-lilac)]'>
                        <Icon className='size-5' />
                      </span>
                      <span className='min-w-0 flex-1'>
                        <span className='block truncate text-label-sm'>{t.party}</span>
                        <span className='block text-paragraph-xs text-text-sub-600'>Oct {t.day} · {t.kind}</span>
                      </span>
                      <span className='flex flex-col items-end gap-1'>
                        <span className={`whitespace-nowrap tabular-nums ${t.kind === 'Received' ? 'text-success-base' : ''}`}>
                          {t.kind === 'Received' ? '+' : t.kind === 'Sent' ? '−' : ''}{formatAsset(t.amount, t.asset)}
                        </span>
                        {t.status !== 'Completed' && (
                          <Badge.Root variant='light' color={t.status === 'Failed' ? 'red' : 'orange'}>{t.status}</Badge.Root>
                        )}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </Card>
        </div>
        <TransactionDrawer transaction={selected} onClose={() => setSelected(null)} />
        <OptionSwitcher />
      </div>
    </FiatContext.Provider>
  );
}
