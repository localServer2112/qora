'use client';

import { RiArrowDownSLine } from '@remixicon/react';

import { CurrencyMark } from '@/components/currency-mark';
import { FLAGS } from '@/components/fiat-toggle';
import { formatIn } from '@/components/money';
import * as Dropdown from '@/components/ui/dropdown';
import { CURRENCIES, type Code } from '@/lib/data';
import { cn } from '@/utils/cn';

const BASE: Code = 'USD';

/* Flag artwork: national colours, so deliberately not theme tokens. */
const ALL_FLAGS: Partial<Record<Code, React.ReactNode>> = {
  ...FLAGS,
  EUR: (
    <>
      <path fill='#039' d='M0 0h18v18H0z' />
      <circle cx='9' cy='9' r='4.5' fill='none' stroke='#fc0' strokeWidth='1.6' strokeLinecap='round' strokeDasharray='0 3.53' />
    </>
  ),
  GBP: (
    <>
      <path fill='#012169' d='M0 0h18v18H0z' />
      <path stroke='#fff' strokeWidth='3.5' d='m0 0 18 18M18 0 0 18' />
      <path stroke='#fff' strokeWidth='6' d='M9 0v18M0 9h18' />
      <path stroke='#c8102e' strokeWidth='3.5' d='M9 0v18M0 9h18' />
    </>
  ),
  CNY: (
    <>
      <path fill='#de2910' d='M0 0h18v18H0z' />
      <path fill='#ffde00' d='m6 3 1 3h3.2L7.600 7.900l1 3L6 9l-2.600 1.9 1-3L1.800 6H5z' />
    </>
  ),
};

const GROUPS: [string, Code[]][] = [
  ['Fiat', ['NGN', 'EUR', 'GBP', 'CNY']],
  ['Crypto', ['USDT', 'USDC', 'BTC', 'ETH', 'SOL']],
];

function Mark({ code, className }: { code: Code; className: string }) {
  const flag = ALL_FLAGS[code];
  if (flag) return <svg viewBox='0 0 18 18' aria-hidden className={cn('shrink-0 rounded-full', className)}>{flag}</svg>;
  return <span className={cn('flex shrink-0 [&>span]:size-full', className)}><CurrencyMark code={code} /></span>;
}

/* Shared with the date range pill, so the two dark-panel switches look alike. */
export const SEGMENT = 'flex h-8 items-center gap-1.5 rounded-full px-3 text-label-sm';
export const ON = 'bg-static-white/15 text-static-white';
export const OFF = 'text-static-white/60 hover:text-static-white';

/**
 * The dollar base beside a second currency picked from every supported one.
 * Drawn for the dark brand panel. `totalUsd` previews the balance in each.
 */
export function CurrencySwitch({ value, onChange, second, totalUsd, hidden }: {
  value: Code;
  onChange: (code: Code) => void;
  /** The last non-dollar currency picked, shown while dollars are selected. */
  second: Code;
  totalUsd: number;
  /** Keeps the previews masked while the balance is hidden. */
  hidden?: boolean;
}) {
  // The selected currency wins, so the pill can never name one currency over another's figures.
  const other = value === BASE ? second : value;
  const segment = (on: boolean) => cn(SEGMENT, on ? [ON, 'bg-[var(--b-solid-raised)]'] : OFF);

  return (
    <div role='group' aria-label='Display currency' className='flex gap-1 rounded-full bg-[var(--b-solid)] p-1'>
      <button type='button' aria-pressed={value === BASE} onClick={() => onChange(BASE)} className={segment(value === BASE)}>
        <Mark code={BASE} className='size-4' />
        {BASE}
      </button>
      <Dropdown.Root>
        <Dropdown.Trigger className={segment(value !== BASE)}>
          <Mark code={other} className='size-4' />
          {other}
          <RiArrowDownSLine aria-hidden className='size-4' />
        </Dropdown.Trigger>
        <Dropdown.Content align='start' className='max-h-[min(18rem,var(--radix-dropdown-menu-content-available-height))] w-72 overflow-y-auto'>
          {GROUPS.map(([heading, codes]) => (
            <Dropdown.Group key={heading}>
              <Dropdown.Label>{heading}</Dropdown.Label>
              {codes.map((code) => (
                <Dropdown.Item key={code} onSelect={() => onChange(code)} className={cn('items-center gap-2.5 py-1.5', code === value && 'bg-bg-weak-50')} aria-current={code === value || undefined}>
                  <Mark code={code} className='size-5' />
                  <span className='flex-1 text-label-sm'>{code}<span className='sr-only'> {CURRENCIES[code].name}</span></span>
                  <span className='text-paragraph-xs tabular-nums text-text-sub-600'>
                    {hidden ? '••••••' : `${CURRENCIES[code].glyph}${formatIn(totalUsd / CURRENCIES[code].usd, code)}`}
                  </span>
                </Dropdown.Item>
              ))}
            </Dropdown.Group>
          ))}
        </Dropdown.Content>
      </Dropdown.Root>
    </div>
  );
}
