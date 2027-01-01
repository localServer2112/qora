'use client';

import * as React from 'react';

import { Money } from '@/components/money';
import { formatUsd, toUsd, type Transaction } from '@/lib/data';

const W = 600;
const H = 150;
/** The sample data's "today", as a day of October. Days before 1 October count down from 0. */
const LAST_DAY = 30;
const dateLabel = (day: number) => new Date(Date.UTC(2026, 9, day)).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

/** The last `days` of the balance, walked back from today's total through completed transactions. Drawn from zero. */
export function BalanceChart({ total, transactions, days = LAST_DAY }: { total: number; transactions: Transaction[]; days?: number }) {
  const [picked, setDay] = React.useState<number | null>(null);
  // A point picked in a longer range may not exist in a shorter one.
  const day = picked && Math.min(picked, days);
  const first = LAST_DAY - days + 1;
  const byDay = new Map<number, number>();
  for (const t of transactions) {
    if (t.status !== 'Completed' || t.kind === 'Converted') continue;
    const delta = toUsd(t.amount, t.asset) * (t.kind === 'Sent' ? -1 : 1);
    byDay.set(t.day, (byDay.get(t.day) ?? 0) + delta);
  }
  const opening = total - [...byDay.values()].reduce((a, b) => a + b, 0);
  const points = Array.from({ length: days }, (_, i) =>
    [...byDay].reduce((sum, [d, delta]) => (d <= first + i ? sum + delta : sum), opening),
  );
  const high = Math.max(...points) || 1;
  const x = (i: number) => (i / (days - 1)) * W;
  const y = (v: number) => H - (v / high) * (H - 12);
  const line = points.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');

  const shown = day ?? days;
  const clamp = (d: number) => Math.min(days, Math.max(1, d));
  const at = (shown - 1) / (days - 1);

  return (
    <div>
      <div
        role='slider'
        tabIndex={0}
        aria-label='Balance by day'
        aria-valuemin={1}
        aria-valuemax={days}
        aria-valuenow={shown}
        aria-valuetext={`${dateLabel(first + shown - 1)}: ${formatUsd(points[shown - 1])}`}
        className='relative h-36 outline-none focus-visible:outline-2 focus-visible:outline-primary-base'
        onPointerMove={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          setDay(clamp(Math.round(((e.clientX - box.left) / box.width) * (days - 1)) + 1));
        }}
        onPointerLeave={() => setDay(null)}
        onBlur={() => setDay(null)}
        onKeyDown={(e) => {
          const step = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
          if (!step) return;
          e.preventDefault();
          setDay(clamp(shown + step));
        }}
      >
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio='none' className='size-full' aria-hidden>
          <path d={`${line} V${H} H0Z`} className='fill-primary-alpha-10' />
          <path d={line} fill='none' strokeWidth={1.5} vectorEffect='non-scaling-stroke' className='stroke-primary-base' />
          {day && <line x1={x(day - 1)} x2={x(day - 1)} y1={0} y2={H} vectorEffect='non-scaling-stroke' className='stroke-stroke-sub-300' />}
        </svg>
        {day && (
          <p
            className='pointer-events-none absolute top-0 whitespace-nowrap rounded-lg border border-stroke-soft-200 bg-bg-white-0 px-2.5 py-1 text-paragraph-xs shadow-regular-md'
            style={{ left: `${at * 100}%`, transform: `translateX(-${at * 100}%)` }}
          >
            {dateLabel(first + day - 1)} · <Money value={points[day - 1]} />
          </p>
        )}
      </div>
      <div className='flex justify-between border-t border-stroke-soft-200 pt-2.5 text-paragraph-xs text-text-sub-600'>
        <span>{dateLabel(first)} · <Money value={points[0]} /></span>
        <span className='text-right'>{dateLabel(LAST_DAY)} · <Money value={points[days - 1]} /></span>
      </div>
    </div>
  );
}
