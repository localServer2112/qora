'use client';

import * as React from 'react';
import Link from 'next/link';

import { Money } from '@/components/money';
import { CODES, CURRENCIES, formatAsset, toUsd, type Balances, type Code } from '@/lib/data';

import { treemap } from './treemap';

/* Fill and its ink, by rank of value. Gold, lime and pale fills take dark ink. */
const FILLS = [
  ['var(--wallet-1)', 'text-static-white'],
  ['var(--wallet-2)', 'text-static-white'],
  ['var(--wallet-3)', 'text-[var(--bento-on-light)]'],
  ['var(--wallet-4)', 'text-[var(--bento-on-light)]'],
  ['var(--wallet-5)', 'text-[var(--bento-on-light)]'],
  ['var(--wallet-6)', 'text-[var(--wallet-6-ink)]'],
];

/** Tells the hover effect in bento.css where the pointer is. Set on the node, so moving does not re-render. */
function followPointer(e: React.PointerEvent<HTMLElement>) {
  const box = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - box.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - box.top}px`);
}

/** Every funded wallet as a block sized by its dollar value. A block opens Wallets, or calls `onSelect` when already there. */
export function Allocation({ balances, hidden, onSelect }: { balances: Balances; hidden: boolean; onSelect?: (code: Code) => void }) {
  const funded = CODES.filter((c) => balances[c] > 0).sort((a, b) => toUsd(balances[b], b) - toUsd(balances[a], a));
  const total = funded.reduce((sum, c) => sum + toUsd(balances[c], c), 0);
  if (!funded.length) return <p className='text-text-sub-600'>No funds in any wallet yet.</p>;

  // Hidden: equal blocks, so sizes give nothing away. Otherwise keep tiny wallets legible.
  const sizes = funded.map((c) => (hidden ? 1 : Math.max(toUsd(balances[c], c), total * 0.045)));
  const wide = treemap(sizes, 2.1, 1);
  const tall = treemap(sizes, 0.85, 1);

  return (
    <ul className='bento-map -m-0.5 flex-1'>
      {funded.map((code, i) => {
        const usd = toUsd(balances[code], code);
        const [fill, ink] = FILLS[i % FILLS.length];
        // One of the two, so the shared props stay in one place.
        const Face = (onSelect ? 'button' : Link) as React.ElementType;
        const position = {
          '--x': `${wide[i].x}%`, '--y': `${wide[i].y}%`, '--w': `${wide[i].w}%`, '--h': `${wide[i].h}%`,
          '--tx': `${tall[i].x}%`, '--ty': `${tall[i].y}%`, '--tw': `${tall[i].w}%`, '--th': `${tall[i].h}%`,
        } as React.CSSProperties;
        return (
          <li key={code} className='bento-block' style={position}>
            <Face
              {...(onSelect ? { type: 'button' as const, onClick: () => onSelect(code) } : { href: '/wallets' })}
              title={hidden ? CURRENCIES[code].name : `${CURRENCIES[code].name}: ${formatAsset(balances[code], code)}`}
              className={`bento-face flex size-full flex-col justify-between overflow-hidden text-left rounded-xl p-3.5 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-current ${ink}`}
              style={{ background: fill }}
              onPointerMove={followPointer}
            >
              <span className='flex items-baseline justify-between gap-2'>
                <span className='text-label-sm'>{code}</span>
                {!hidden && <span className='text-paragraph-xs'>{Math.round((usd / total) * 100)}%</span>}
              </span>
              <span>
                <span className='bento-extra text-paragraph-xs'>{hidden ? CURRENCIES[code].name : formatAsset(balances[code], code)}</span>
                <span className={i < 2 ? 'block text-label-md' : 'block text-paragraph-xs'}>
                  <Money value={usd} hidden={hidden} short />
                </span>
              </span>
            </Face>
          </li>
        );
      })}
    </ul>
  );
}
