'use client';

import * as React from 'react';
import { RiArrowRightUpLine, RiCheckLine, RiFileCopyLine, RiTimeLine } from '@remixicon/react';
import { encode } from 'uqr';

import { parseAmount } from '@/components/flow-screen';
import * as Button from '@/components/ui/button';
import { CURRENCIES, formatAsset, TODAY, toUsd, type Code, type Invoice } from '@/lib/data';
import { useStore } from '@/lib/store';
import { cn } from '@/utils/cn';

const CONVERSION_FEE = 0.005;

type CheckoutDetails = Pick<Invoice, 'ref' | 'amount' | 'asset' | 'expires'>;

// The link carries what checkout shows: a new tab or a phone has none of this session's data.
export const checkoutLink = ({ ref, amount, asset, expires }: CheckoutDetails) =>
  `${window.location.origin}${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/checkout?${new URLSearchParams({ id: ref, amount: String(amount), asset, expires })}`;

/** One payment request: fill in, review the quote, confirm. The Receive page and the Move money panel share it. */
export function usePaymentRequest() {
  const { createInvoice } = useStore();
  const [receives, setReceives] = React.useState<Code>('NGN');
  const [pays, setPays] = React.useState<Code>('USD');
  const [amount, setAmount] = React.useState('');
  const [quoted, setQuoted] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);
  const [ready, setReady] = React.useState<(CheckoutDetails & { paid: string; credit: string }) | null>(null);

  // A quote holds for a minute, and any edit discards it.
  React.useEffect(() => {
    if (!quoted) return;
    const timer = setTimeout(() => setQuoted(false), 60_000);
    return () => clearTimeout(timer);
  }, [quoted]);
  const edit = <T,>(set: (next: T) => void) => (next: T) => {
    set(next);
    setQuoted(false);
  };

  const value = parseAmount(amount);
  const places = pays === 'BTC' || pays === 'ETH' ? 1e6 : 100;
  const fee = pays === receives ? 0 : Math.round(value * CONVERSION_FEE * places) / places;
  const credit = formatAsset(toUsd(value - fee, pays) / CURRENCIES[receives].usd, receives);
  const paid = formatAsset(value, pays);

  return {
    receives, setReceives: edit(setReceives), pays, setPays: edit(setPays), amount, setAmount: edit(setAmount),
    credit, quoted, ready,
    error: submitted && !value ? 'Enter an amount above zero.' : '',
    action: quoted ? 'Confirm payment request' : 'Review payment request',
    quote: [
      ['Customer pays', paid],
      ['Conversion fee', formatAsset(fee, pays)],
      ['Expected credit', credit],
    ] as [string, string][],
    /** Shows the quote first, then creates the request. */
    submit: () => {
      setSubmitted(true);
      if (!value) return;
      if (!quoted) return setQuoted(true);
      const expires = new Date(Date.parse(TODAY) + 7 * 86_400_000).toISOString().slice(0, 10);
      const ref = createInvoice(
        { customer: 'Payment request', amount: value, asset: pays, settleAs: receives, expires },
        `Payment request for ${paid} created. It is awaiting payment.`,
      );
      setReady({ ref, amount: value, asset: pays, expires, paid, credit });
    },
  };
}

/** Stays mounted so it can ease both ways. `collapsed` cancels the parent's flex gap while it is shut. */
export function Quote({ open, rows, collapsed, note }: { open: boolean; rows: [string, string][]; collapsed: string; note: string }) {
  const box = React.useRef<HTMLDivElement>(null);
  const settle = 'transition-[opacity,translate] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none';
  const rise = (index: number) => ({ transitionDelay: open ? `${80 + index * 60}ms` : '0ms' });

  return (
    <div
      ref={box}
      inert={!open}
      aria-live='polite'
      // Once grown, bring it above the footer if the panel has to scroll for it.
      onTransitionEnd={(e) => open && e.propertyName === 'grid-template-rows' && box.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })}
      className={cn(
        'grid shrink-0 transition-[grid-template-rows,margin,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
        open ? 'grid-rows-[1fr] opacity-100' : cn('grid-rows-[0fr] opacity-0', collapsed),
      )}
    >
      <div className='min-h-0 overflow-hidden'>
        <div className='rounded-xl bg-bg-weak-50 p-5'>
          <dl className='flex flex-col gap-3'>
            {rows.map(([label, value], index) => (
              <div key={label} style={rise(index)} className={cn('flex justify-between gap-4 text-paragraph-sm', settle, !open && 'translate-y-2 opacity-0')}>
                <dt className='text-text-sub-600'>{label}</dt>
                <dd className='min-w-0 break-words text-right text-label-sm tabular-nums'>{value}</dd>
              </div>
            ))}
          </dl>
          <p style={rise(rows.length)} className={cn('mt-4 border-t border-stroke-soft-200 pt-4 text-paragraph-xs text-text-sub-600', settle, !open && 'translate-y-2 opacity-0')}>
            {note}
          </p>
        </div>
      </div>
    </div>
  );
}

// Each block rises in just after the one above it; nothing moves when the device asks for less motion.
const RISE = 'motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 fill-mode-both duration-500';

export function RequestReady({ request }: { request: NonNullable<ReturnType<typeof usePaymentRequest>['ready']> }) {
  const [copied, setCopied] = React.useState<boolean | null>(null);
  const link = checkoutLink(request);
  const copy = () => navigator.clipboard.writeText(link).then(() => setCopied(true), () => setCopied(false));

  return (
    <div className='relative isolate flex flex-col items-center gap-4 pt-10 text-center'>
      <div aria-hidden className='pointer-events-none absolute inset-x-0 top-0 -z-10 h-56 bg-[radial-gradient(currentColor_1px,transparent_1.5px)] text-primary-base opacity-35 [background-size:10px_10px] [mask-image:radial-gradient(closest-side,black,transparent)]' />
      <span className='relative flex size-16 items-center justify-center rounded-full bg-primary-base text-static-white ring-8 ring-primary-alpha-10 motion-safe:animate-in motion-safe:zoom-in-50 fill-mode-both duration-500'>
        <span aria-hidden className='absolute inset-0 rounded-full border-2 border-primary-base opacity-0 motion-safe:animate-[ping_900ms_ease-out_250ms_1]' />
        <RiCheckLine className='size-8' aria-hidden />
      </span>
      <h3 className={cn('mt-2 text-title-h4 delay-100', RISE)}>Payment request ready</h3>
      <p className={cn('text-paragraph-sm text-text-sub-600 delay-150', RISE)}>Sender pays {request.paid}. Expected credit: {request.credit}.</p>
      <p className={cn('rounded-full bg-bg-weak-50 px-3 py-1 text-label-xs tabular-nums text-text-sub-600 delay-200', RISE)}>{request.ref}</p>
      <div className={cn('flex flex-col items-center gap-3 delay-300', RISE)}>
        <QrCode text={link} label='QR code for this payment request' />
        <p className='text-paragraph-xs text-text-sub-600'>Scan to open the sandbox payment request</p>
      </div>
      <div className={cn('flex flex-wrap justify-center gap-3 delay-500', RISE)}>
        <Button.Root asChild variant='neutral' mode='stroke' className='max-md:h-11'>
          <a href={link} target='_blank' rel='noreferrer'>Open request<Button.Icon as={RiArrowRightUpLine} /></a>
        </Button.Root>
        <Button.Root type='button' variant='neutral' mode='stroke' className='max-md:h-11' onClick={copy}>
          <Button.Icon as={copied ? RiCheckLine : RiFileCopyLine} />{copied ? 'Copied' : 'Copy link'}
        </Button.Root>
      </div>
      <p role='status' className={cn('break-all text-paragraph-xs text-text-sub-600', copied !== false && 'sr-only')}>
        {copied === false ? `Could not copy. The link is ${link}` : copied ? 'Link copied.' : ''}
      </p>
      <p className={cn('flex items-center gap-3 self-stretch rounded-xl border border-stroke-soft-200 bg-bg-weak-50 px-5 py-4 text-left text-paragraph-sm text-text-sub-600 delay-700', RISE)}>
        <RiTimeLine className='size-5 shrink-0 text-primary-base' aria-hidden />
        The link opens a simulated checkout. The request expires in 7 days.
      </p>
    </div>
  );
}

/** Dark on white in both themes, with the quiet border scanners need. */
function QrCode({ text, label }: { text: string; label: string }) {
  const { data, size } = encode(text, { border: 2 });
  const path = data.flatMap((row, y) => row.map((on, x) => (on ? `M${x} ${y}h1v1h-1z` : ''))).join('');

  return (
    <svg role='img' aria-label={label} viewBox={`0 0 ${size} ${size}`} shapeRendering='crispEdges'
      className='size-48 rounded-xl border border-stroke-soft-200 bg-static-white text-primary-darker'>
      <path d={path} fill='currentColor' />
    </svg>
  );
}
