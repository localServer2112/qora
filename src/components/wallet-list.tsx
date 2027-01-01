'use client';

import { CurrencyMark } from '@/components/currency-mark';
import { Money } from '@/components/money';
import { CURRENCIES, formatAsset, toUsd, type Code } from '@/lib/data';
import { useStore } from '@/lib/store';

export function WalletList({ codes, hidden }: { codes: Code[]; hidden?: boolean }) {
  const { balances } = useStore();
  return (
    <ul>
      {codes.map((code) => (
        <li key={code} className='flex items-center gap-3 py-2.5'>
          <CurrencyMark code={code} />
          <span className='min-w-0'>
            {CURRENCIES[code].name}
            <span className='ml-1.5 text-text-sub-600 max-md:ml-0 max-md:block max-md:text-paragraph-xs'>
              {hidden ? '••••' : formatAsset(balances[code], code)}
            </span>
          </span>
          <span className='ml-auto'><Money value={toUsd(balances[code], code)} hidden={hidden} /></span>
        </li>
      ))}
    </ul>
  );
}
