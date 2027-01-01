'use client';

import * as SegmentedControl from '@/components/ui/segmented-control';
import type { Fiat } from '@/components/money';
import { cn } from '@/utils/cn';

/* Flag artwork: national colours, so deliberately not theme tokens. */
const FLAGS: Record<Fiat, React.ReactNode> = {
  NGN: (
    <>
      <path fill='#fff' d='M0 0h18v18H0z' />
      <path fill='#43794a' d='M0 0h6v18H0zM12 0h6v18h-6z' />
    </>
  ),
  USD: (
    <>
      <path fill='#fff' d='M0 0h18v18H0z' />
      <path stroke='#b22234' strokeWidth='2' d='M0 1h18M0 5h18M0 9h18M0 13h18M0 17h18' />
      <path fill='#2b3560' d='M0 0h10v9H0z' />
      <path stroke='#fff' strokeWidth='1.2' strokeLinecap='round' strokeDasharray='0 3' d='M2 2.5h7M3.5 4.5h6M2 6.5h7' />
    </>
  ),
};

/** `night` is for dark surfaces such as the brand panel. */
export function FiatToggle({ value, onChange, night }: { value: Fiat; onChange: (value: Fiat) => void; night?: boolean }) {
  return (
    <SegmentedControl.Root value={value} onValueChange={(v) => onChange(v as Fiat)} className='w-44'>
      <SegmentedControl.List aria-label='Display currency' className={cn('rounded-full', night ? 'bg-static-white/10' : 'bg-bg-soft-200')} floatingBgClassName={cn('rounded-full', night && 'bg-static-white/15')}>
        {(['NGN', 'USD'] as const).map((code) => (
          <SegmentedControl.Trigger key={code} value={code} className={cn('rounded-full', night ? 'text-static-white/60 data-[state=active]:text-static-white' : 'text-text-sub-600')}>
            <svg viewBox='0 0 18 18' className='size-4 shrink-0 rounded-full' aria-hidden>{FLAGS[code]}</svg>
            {code}
          </SegmentedControl.Trigger>
        ))}
      </SegmentedControl.List>
    </SegmentedControl.Root>
  );
}
