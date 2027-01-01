import { RiArrowLeftDownLine, RiArrowRightUpLine } from '@remixicon/react';

import { Money } from '@/components/money';
import { toUsd, type Transaction } from '@/lib/data';

/** Largest sources first; past three, the rest fold into one. */
function sources(rows: Transaction[]): [string, number][] {
  const byParty = new Map<string, number>();
  for (const t of rows) byParty.set(t.party, (byParty.get(t.party) ?? 0) + toUsd(t.amount, t.asset));
  const sorted = [...byParty].sort((a, b) => b[1] - a[1]);
  if (sorted.length <= 3) return sorted;
  return [...sorted.slice(0, 2), [`${sorted.length - 2} others`, sorted.slice(2).reduce((s, [, v]) => s + v, 0)]];
}

/** Money in and out on one shared scale: the bar lengths are the comparison. */
export function Flow({ moneyIn, moneyOut, hidden }: { moneyIn: Transaction[]; moneyOut: Transaction[]; hidden: boolean }) {
  const rows = [
    { label: 'Money in', icon: RiArrowLeftDownLine, parts: sources(moneyIn), colours: ['var(--in-1)', 'var(--in-2)', 'var(--in-3)'] },
    { label: 'Money out', icon: RiArrowRightUpLine, parts: sources(moneyOut), colours: ['var(--out)', 'color-mix(in oklab, var(--out) 65%, transparent)', 'color-mix(in oklab, var(--out) 35%, transparent)'] },
  ].map((row) => ({ ...row, total: row.parts.reduce((s, [, v]) => s + v, 0) }));
  const scale = Math.max(...rows.map((r) => r.total)) || 1;

  return (
    <div className='space-y-8'>
      {rows.map(({ label, icon: Icon, parts, colours, total }) => (
        <div key={label}>
          <div className='flex flex-wrap items-baseline justify-between gap-x-3'>
            <h3 className='flex items-center gap-1.5 text-text-sub-600'><Icon aria-hidden className='size-4' />{label}</h3>
            <p className='text-title-h5'><Money value={total} hidden={hidden} /></p>
          </div>
          <div aria-hidden className='mt-3 h-8 overflow-hidden rounded-lg bg-bg-weak-50'>
            {!hidden && (
              <div className='flex h-full gap-0.5' style={{ width: `${(total / scale) * 100}%` }}>
                {parts.map(([party, value], i) => (
                  <span key={party} className='h-full rounded-[4px]' style={{ flexGrow: value, flexBasis: 0, background: colours[i] }} />
                ))}
              </div>
            )}
          </div>
          <ul className='mt-3 space-y-1.5'>
            {parts.length === 0 && <li className='text-paragraph-sm text-text-sub-600'>Nothing yet</li>}
            {parts.map(([party, value], i) => (
              <li key={party} className='flex items-center gap-2.5 text-paragraph-sm'>
                <span aria-hidden className='size-2.5 shrink-0 rounded-[3px]' style={{ background: colours[i] }} />
                <span className='min-w-0 flex-1 truncate text-text-sub-600'>{party}</span>
                <Money value={value} hidden={hidden} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
