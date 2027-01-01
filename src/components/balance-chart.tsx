'use client';

import * as React from 'react';

import { Money, useFiat } from '@/components/money';
import { formatUsd, toUsd, type Transaction } from '@/lib/data';
import { cn } from '@/utils/cn';

const W = 600;
const H = 150;
/** The sample data's "today", as a day of October. Days before 1 October count down from 0. */
const LAST_DAY = 30;
const dateLabel = (day: number) => new Date(Date.UTC(2026, 9, day)).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

/** A round axis around the data. The floor is not zero, so every gridline states its value. */
function axis(points: number[]) {
  const min = Math.min(...points);
  const max = Math.max(...points);
  const spread = max - min || max || 1;
  const rough = spread / 3;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = ([1, 2, 5, 10].find((m) => m * power >= rough) ?? 10) * power;
  const low = Math.max(0, min - spread * 0.34);
  const high = max + spread * 0.14;
  const ticks: number[] = [];
  for (let v = Math.ceil(low / step) * step; v <= high; v += step) ticks.push(v);
  return { low, high, ticks };
}

/**
 * `days` of the balance up to `end` (a day of October; today by default), walked back from today's total through completed transactions.
 * Drawn from zero, or with `detailed` as steps on a labelled axis with a dot on each day money moved.
 */
export function BalanceChart({ total, transactions, days = LAST_DAY, end = LAST_DAY, detailed = false }: { total: number; transactions: Transaction[]; days?: number; end?: number; detailed?: boolean }) {
  const { symbol, convert } = useFiat();
  const [picked, setDay] = React.useState<number | null>(null);
  // A point picked in a longer range may not exist in a shorter one.
  const day = picked && Math.min(picked, days);
  const first = end - days + 1;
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
  const { low, high, ticks } = detailed ? axis(points) : { low: 0, high: Math.max(...points) || 1, ticks: [] };
  const x = (i: number) => (i / (days - 1)) * W;
  const y = (v: number) => H - ((v - low) / (high - low)) * (H - 12);
  // Stepped when detailed, because the balance only moves when a payment completes.
  const line = points
    .map((v, i) => `${i ? (detailed ? `H${x(i).toFixed(1)} V` : `L${x(i).toFixed(1)} `) : `M${x(0)} `}${y(v).toFixed(1)}`)
    .join(' ');
  const moves = points.flatMap((_, i) => (byDay.has(first + i) ? [i] : []));
  const labels = days <= 7 ? days : 5;
  const dates = Array.from({ length: labels }, (_, k) => first + Math.round((k * (days - 1)) / (labels - 1)));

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
        aria-valuetext={`${dateLabel(first + shown - 1)}: ${symbol}${formatUsd(convert(points[shown - 1]))}`}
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
        {ticks.map((v) => (
          <div key={v} aria-hidden className='absolute inset-x-0 border-t border-dashed border-stroke-soft-200' style={{ top: `${(y(v) / H) * 100}%` }}>
            <span className='absolute bottom-0.5 left-0 text-paragraph-xs text-text-sub-600'>
              {symbol}{convert(v).toLocaleString('en-US', { notation: 'compact', maximumSignificantDigits: 4 })}
            </span>
          </div>
        ))}
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio='none' className='relative size-full overflow-visible' aria-hidden>
          <path d={`${line} V${H} H0Z`} className='fill-primary-alpha-10' />
          <path d={line} fill='none' strokeWidth={1.5} vectorEffect='non-scaling-stroke' className='stroke-primary-base' />
          {day && <line x1={x(day - 1)} x2={x(day - 1)} y1={0} y2={H} vectorEffect='non-scaling-stroke' className='stroke-stroke-sub-300' />}
        </svg>
        {/* Dots are HTML so the stretched viewBox cannot squash them. */}
        {detailed && moves.map((i) => (
          <span
            key={i}
            aria-hidden
            className='absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-primary-base bg-bg-white-0'
            style={{ left: `${(i / (days - 1)) * 100}%`, top: `${(y(points[i]) / H) * 100}%` }}
          />
        ))}
        {day && (
          <p
            className='pointer-events-none absolute top-0 whitespace-nowrap rounded-lg border border-stroke-soft-200 bg-bg-white-0 px-2.5 py-1 text-paragraph-xs shadow-regular-md'
            style={{ left: `${at * 100}%`, transform: `translateX(-${at * 100}%)` }}
          >
            {dateLabel(first + day - 1)} · <Money value={points[day - 1]} />
            {detailed && byDay.has(first + day - 1) && (
              <span className='text-text-sub-600'>
                {' '}({byDay.get(first + day - 1)! > 0 && '+'}<Money value={byDay.get(first + day - 1)!} />)
              </span>
            )}
          </p>
        )}
      </div>
      {detailed ? (
        <div className='flex justify-between border-t border-stroke-soft-200 pt-2.5 text-paragraph-xs text-text-sub-600'>
          {dates.map((d, k) => (
            <span key={d} className={cn(labels > 5 && k % 2 && 'max-sm:invisible')}>{dateLabel(d)}</span>
          ))}
        </div>
      ) : (
        <div className='flex justify-between border-t border-stroke-soft-200 pt-2.5 text-paragraph-xs text-text-sub-600'>
          <span>{dateLabel(first)} · <Money value={points[0]} /></span>
          <span className='text-right'>{dateLabel(end)} · <Money value={points[days - 1]} /></span>
        </div>
      )}
    </div>
  );
}
