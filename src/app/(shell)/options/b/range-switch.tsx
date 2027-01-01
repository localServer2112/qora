'use client';

import { RiArrowDownSLine } from '@remixicon/react';

import { OFF, ON, SEGMENT } from '@/components/currency-switch';
import * as Dropdown from '@/components/ui/dropdown';
import { cn } from '@/utils/cn';

/** Days shown, ending today. */
export const RANGES = { '7D': 7, '1M': 30, '3M': 91 };
/** A preset, or a month counted back from the current one. */
export type Range = keyof typeof RANGES | number;

/** The sample data's current month is October 2026. */
const monthName = (back: number, month: 'long' | 'short') =>
  new Date(Date.UTC(2026, 9 - back, 1)).toLocaleDateString('en-US', { month, year: 'numeric', timeZone: 'UTC' });

/** A month as the chart sees it: its length and last day, counted as days of October. The current month stops today. */
export function rangeWindow(range: Range) {
  if (typeof range !== 'number') return { days: RANGES[range], end: 30 };
  if (!range) return { days: 30, end: 30 };
  const last = Date.UTC(2026, 10 - range, 0);
  return { days: new Date(last).getUTCDate(), end: (last - Date.UTC(2026, 9, 0)) / 86_400_000 };
}

export function RangeSwitch({ value, onChange, months }: { value: Range; onChange: (range: Range) => void; months?: boolean }) {
  const picked = typeof value === 'number';
  const segment = (on: boolean) => cn(SEGMENT, 'justify-center max-md:flex-1', months ? 'h-7 min-w-8 gap-1 px-2' : 'min-w-12', on ? ON : OFF);

  return (
    <div role='group' aria-label='Date range' className='flex gap-1 rounded-full bg-static-white/10 p-1 max-md:w-full'>
      {(Object.keys(RANGES) as (keyof typeof RANGES)[]).map((key) => (
        <button key={key} type='button' aria-pressed={value === key} onClick={() => onChange(key)} className={segment(value === key)}>
          {key}
        </button>
      ))}
      {months && (
        <Dropdown.Root>
          <Dropdown.Trigger aria-label={picked ? `Month: ${monthName(value, 'long')}` : 'Choose a month'} className={cn(segment(picked), 'whitespace-nowrap', picked && 'max-md:flex-[2]')}>
            {picked && monthName(value, 'short')}
            <RiArrowDownSLine aria-hidden className='size-4 shrink-0' />
          </Dropdown.Trigger>
          <Dropdown.Content align='end' className='max-h-[min(18rem,var(--radix-dropdown-menu-content-available-height))] w-48 overflow-y-auto'>
            {Array.from({ length: 12 }, (_, i) => (
              <Dropdown.Item key={i} onSelect={() => onChange(i)} aria-current={i === value || undefined} className={cn('py-1.5', i === value && 'bg-bg-weak-50')}>
                {monthName(i, 'long')}
              </Dropdown.Item>
            ))}
          </Dropdown.Content>
        </Dropdown.Root>
      )}
    </div>
  );
}
