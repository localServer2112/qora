'use client';

import Link from 'next/link';
import { RiCloseLine } from '@remixicon/react';

import * as CompactButton from '@/components/ui/compact-button';
import * as Label from '@/components/ui/label';
import * as Select from '@/components/ui/select';
import { CODES, CURRENCIES, type Code } from '@/lib/data';
import { cn } from '@/utils/cn';

/** Mercury runs money flows full screen, with an optional step rail. */
export function FlowScreen({ title, steps, step = 0, footer, children }: {
  title: string; steps?: string[]; step?: number; footer?: React.ReactNode; children: React.ReactNode;
}) {
  return (
    <div className='flex min-h-screen flex-col'>
      <header className='flex items-center gap-3 px-7 py-4 max-md:px-4'>
        <span className='flex size-7 items-center justify-center rounded-lg bg-information-lighter text-label-sm text-information-dark'>A</span>
        <span>Acme Studio</span>
        <CompactButton.Root variant='ghost' size='large' className='ml-auto size-10' asChild>
          <Link href='/' aria-label='Close'><CompactButton.Icon as={RiCloseLine} /></Link>
        </CompactButton.Root>
      </header>
      <div className='grid flex-1 grid-cols-[minmax(0,1fr)_minmax(0,460px)_minmax(0,1fr)] content-start gap-8 px-7 pb-28 pt-4 max-lg:grid-cols-1 max-md:px-4'>
        <div className='max-lg:hidden'>
          {steps && (
            <ol aria-label='Steps' className='ml-6 mt-14 w-32 border-l border-stroke-soft-200'>
              {steps.map((name, i) => (
                <li key={name} aria-current={i === step ? 'step' : undefined}
                  className={cn('-ml-px border-l-2 border-transparent px-4 py-1.5 text-text-sub-600', i === step && 'border-primary-base text-label-sm text-text-strong-950')}>
                  {name}
                </li>
              ))}
            </ol>
          )}
        </div>
        <div className='mx-auto flex w-full max-w-[460px] flex-col gap-4'>
          <div key={title} className='step-enter flex flex-col gap-4'>
            <h1 className='text-title-h4'>{title}</h1>
            {children}
          </div>
        </div>
      </div>
      {footer && (
        <footer className='fixed inset-x-0 bottom-0 flex justify-center gap-2.5 border-t border-stroke-soft-200 bg-bg-white-0 p-4'>
          {footer}
        </footer>
      )}
    </div>
  );
}

export function Field({ label, htmlFor, error, children }: { label: React.ReactNode; htmlFor: string; error?: string; children: React.ReactNode }) {
  return (
    <div className='flex flex-col gap-1'>
      <Label.Root htmlFor={htmlFor}>{label}</Label.Root>
      {children}
      {error && <p role='alert' className='text-paragraph-xs text-error-base'>{error}</p>}
    </div>
  );
}

export function CurrencySelect({ id, value, onChange, codes = CODES }: {
  id: string; value: Code; onChange: (code: Code) => void; codes?: Code[];
}) {
  return (
    <Select.Root value={value} onValueChange={(v) => onChange(v as Code)}>
      <Select.Trigger id={id}><Select.Value /></Select.Trigger>
      <Select.Content>
        {codes.map((code) => (
          <Select.Item key={code} value={code}>{code} · {CURRENCIES[code].name}</Select.Item>
        ))}
      </Select.Content>
    </Select.Root>
  );
}

export function Summary({ rows }: { rows: [string, string][] }) {
  return (
    <dl className='divide-y divide-stroke-soft-200 rounded-2xl border border-stroke-soft-200 px-4'>
      {rows.map(([label, value]) => (
        <div key={label} className='flex justify-between gap-4 py-3'>
          <dt className='text-text-sub-600'>{label}</dt>
          <dd className='text-right'>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Parses a typed amount; anything that is not a positive number is 0. */
/** What an amount field accepts: digits, thousands commas and one decimal point. */
export const toAmount = (text: string) => {
  const [whole, ...decimals] = text.replace(/[^\d.,]/g, '').split('.');
  return decimals.length ? `${whole}.${decimals.join('')}` : whole;
};

export const parseAmount = (text: string) => {
  const value = Number(text.replace(/,/g, ''));
  return Number.isFinite(value) && value > 0 ? value : 0;
};
