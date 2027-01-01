'use client';

import * as React from 'react';

import { Money, useFiat } from '@/components/money';
import { formatUsd, toUsd, type Transaction } from '@/lib/data';

export const LAST_DAY = 30;

const moved = (rows: Transaction[]) => rows.filter((t) => t.status === 'Completed' && t.kind !== 'Converted');
const delta = (t: Transaction) => toUsd(t.amount, t.asset) * (t.kind === 'Sent' ? -1 : 1);

/** End-of-day balances for October, walked back from today's total through completed transactions. */
export function dailyBalances(total: number, transactions: Transaction[]) {
  const rows = moved(transactions);
  return Array.from({ length: LAST_DAY }, (_, i) => rows.reduce((sum, t) => (t.day > i + 1 ? sum - delta(t) : sum), total));
}

/** A round axis: the floor is not zero, so every gridline states its value. */
function scale(points: number[]) {
  const min = Math.min(...points);
  const max = Math.max(...points);
  const spread = max - min || max || 1;
  const rough = spread / 2;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = ([1, 2, 5, 10].find((m) => m * power >= rough) ?? 10) * power;
  const low = Math.max(0, min - spread * 0.34);
  const high = max + spread * 0.14;
  const ticks: number[] = [];
  for (let v = Math.ceil(low / step) * step; v <= high; v += step) ticks.push(v);
  return { low, high, ticks };
}

const compact = (v: number, symbol: string) => `${symbol}${v.toLocaleString('en-US', { notation: 'compact', maximumFractionDigits: 1 })}`;

type Props = {
  /** End-of-day balance for every day of the month. */
  points: number[];
  /** First day shown. */
  from: number;
  transactions: Transaction[];
  day: number | null;
  onDay: (day: number | null) => void;
};

export function HeroChart({ points, from, transactions, day, onDay }: Props) {
  const { symbol, convert } = useFiat();
  const shownPoints = points.slice(from - 1);
  const { low, high, ticks } = scale(shownPoints);
  const at = (d: number) => ((d - from) / (LAST_DAY - from)) * 100;
  /** Distance from the top of the plot, in percent. */
  const top = (v: number) => 100 - ((v - low) / (high - low)) * 100;

  // Stepped, because the balance only moves when a payment completes.
  const vertices = shownPoints.flatMap((v, i) =>
    i ? [[at(from + i), top(shownPoints[i - 1])], [at(from + i), top(v)]] : [[0, top(v)]],
  );
  const line = vertices.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');
  const area = `polygon(${vertices.map(([x, y]) => `${x}% ${y}%`).join(', ')}, 100% 100%, 0% 100%)`;

  // Label the latest three days that moved the balance, skipping any that would overlap.
  const rows = moved(transactions);
  const notes = [...new Set(rows.map((t) => t.day))]
    .filter((d) => d > from)
    .sort((a, b) => b - a)
    .slice(0, 3)
    .reduce<{ day: number; y: number }[]>((kept, d) => {
      const y = top(points[d - 1]);
      return kept.some((n) => Math.abs(n.y - y) < 17) ? kept : [...kept, { day: d, y }];
    }, []);
  // Labels share one right edge, left of the first step they point at.
  const edge = notes.length ? Math.min(...notes.map((n) => at(n.day))) - 4 : 0;

  const active = day !== null && day >= from ? day : null;
  const shown = active ?? LAST_DAY;
  const clamp = (d: number) => Math.min(LAST_DAY, Math.max(from, d));
  // A week names every day; the month names each week. Both sit at their true position on the axis.
  const dates = LAST_DAY - from < 7 ? Array.from({ length: LAST_DAY - from + 1 }, (_, i) => from + i) : [1, 8, 15, 22, LAST_DAY];

  return (
    <div>
      <div
        role='slider'
        tabIndex={0}
        aria-label='Balance by day in October'
        aria-valuemin={from}
        aria-valuemax={LAST_DAY}
        aria-valuenow={shown}
        aria-valuetext={`October ${shown}: ${symbol}${formatUsd(convert(points[shown - 1]))}`}
        className='relative h-64 cursor-crosshair touch-pan-y rounded-lg outline-none focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-primary-base md:h-80'
        onPointerMove={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          onDay(clamp(Math.round(((e.clientX - box.left) / box.width) * (LAST_DAY - from)) + from));
        }}
        onPointerLeave={() => onDay(null)}
        onBlur={() => onDay(null)}
        onKeyDown={(e) => {
          const next = { ArrowLeft: shown - 1, ArrowRight: shown + 1, Home: from, End: LAST_DAY }[e.key];
          if (next === undefined) return;
          e.preventDefault();
          onDay(clamp(next));
        }}
      >
        {ticks.filter((v) => notes.every((n) => Math.abs(n.y - top(v)) > 4)).map((v) => (
          <div key={v} aria-hidden className='absolute inset-x-0 border-t border-dashed border-stroke-soft-200' style={{ top: `${top(v)}%` }}>
            <span className='absolute bottom-1 left-0 z-10 rounded bg-bg-white-0 pr-1 text-paragraph-xs tabular-nums text-text-sub-600'>{compact(convert(v), symbol)}</span>
          </div>
        ))}

        <div key={from} className='calm-draw absolute inset-0'>
          <div aria-hidden className='calm-wash absolute inset-0' style={{ clipPath: area }} />
          <div aria-hidden className='calm-dots absolute inset-0' style={{ clipPath: area }} />
          <svg viewBox='0 0 100 100' preserveAspectRatio='none' className='absolute inset-0 size-full overflow-visible' aria-hidden>
            <path d={line} fill='none' strokeWidth={2.5} strokeLinejoin='round' vectorEffect='non-scaling-stroke' className='stroke-primary-base' />
          </svg>
        </div>

        <div key={`notes-${from}`} className='calm-note pointer-events-none absolute inset-0' aria-hidden>
          {notes.map((n) => {
            const events = rows.filter((t) => t.day === n.day);
            return (
              <React.Fragment key={n.day}>
                <div className='absolute border-t border-stroke-sub-300' style={{ top: `${n.y}%`, left: `${edge}%`, width: `${at(n.day) - edge}%` }} />
                <div className='absolute -translate-y-1/2 pr-2.5 text-right text-paragraph-xs' style={{ top: `${n.y}%`, right: `${100 - edge}%` }}>
                  {events.slice(0, 2).map((t) => (
                    <p key={t.ref} className='whitespace-nowrap'>
                      <span className='text-text-sub-600 max-sm:hidden'>{t.party} </span>
                      <span className='text-text-sub-600 sm:hidden'>{t.party.split(' ')[0]} </span>
                      <span className={`text-label-xs ${t.kind === 'Sent' ? 'text-text-strong-950' : 'text-success-base'}`}>
                        {t.kind === 'Received' && '+'}<Money value={delta(t)} short />
                      </span>
                    </p>
                  ))}
                  {events.length > 2 && <p className='text-text-sub-600'>and {events.length - 2} more</p>}
                </div>
                <span
                  className='absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-[2.5px] border-primary-base bg-bg-white-0'
                  style={{ left: `${at(n.day)}%`, top: `${n.y}%` }}
                />
              </React.Fragment>
            );
          })}
        </div>

        {active && (
          <div aria-hidden className='pointer-events-none absolute inset-y-0 border-l border-text-strong-950' style={{ left: `${at(active)}%` }}>
            <span className='absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-text-strong-950 ring-4 ring-bg-white-0' style={{ top: `${top(points[active - 1])}%` }} />
          </div>
        )}
      </div>

      <div aria-hidden className='relative h-8 border-t border-stroke-soft-200 text-paragraph-xs tabular-nums text-text-sub-600'>
        {dates.map((d) => (
          <span key={d} className='absolute top-3 whitespace-nowrap' style={{ left: `${at(d)}%`, transform: `translateX(-${at(d)}%)` }}>
            {d} Oct
          </span>
        ))}
      </div>
    </div>
  );
}
