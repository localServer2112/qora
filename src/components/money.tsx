'use client';

import * as React from 'react';

import { CURRENCIES, formatUsd } from '@/lib/data';

export type Fiat = 'NGN' | 'USD';

/** The currency dollar values are shown in. Anything outside a provider shows dollars. */
export const FiatContext = React.createContext<Fiat>('USD');

/** Symbol and converted number for a value held in US dollars. */
export function useFiat() {
  const code = React.useContext(FiatContext);
  return { symbol: CURRENCIES[code].glyph, convert: (usd: number) => usd / CURRENCIES[code].usd };
}

/** `short` writes millions as 4.8M, for tight spots. */
export function Money({ value, hidden, short }: { value: number; hidden?: boolean; short?: boolean }) {
  const { symbol, convert } = useFiat();
  if (hidden) return <span aria-label='Hidden'>••••••</span>;
  const amount = convert(Math.abs(value));
  return (
    <span className='tabular-nums tracking-[-0.03em]'>
      {value < 0 && '−'}{symbol}
      {short && amount >= 1e6 ? amount.toLocaleString('en-US', { notation: 'compact', maximumFractionDigits: 2 }) : formatUsd(amount)}
    </span>
  );
}
