'use client';

import * as React from 'react';
import { useSearchParams } from 'next/navigation';
import { RiCheckboxCircleLine } from '@remixicon/react';

import { CurrencyMark } from '@/components/currency-mark';
import { Logo } from '@/components/logo';
import * as Button from '@/components/ui/button';
import { CODES, formatAsset, formatDate, PARENT, TODAY } from '@/lib/data';

/** The public page a payment link opens. It shows only what the link carries, and no money moves. */
function Checkout() {
  const params = useSearchParams();
  const [paid, setPaid] = React.useState(false);

  // Anyone can edit a link, so show nothing that does not have the expected shape.
  const ref = params.get('id') ?? '';
  const asset = CODES.find((code) => code === params.get('asset'));
  const amount = Number(params.get('amount'));
  const expires = params.get('expires') ?? '';
  const valid = /^INV-\d{4}-\d{1,6}$/.test(ref) && asset && Number.isFinite(amount) && amount > 0 && /^\d{4}-\d{2}-\d{2}$/.test(expires) && !Number.isNaN(Date.parse(expires));

  if (!valid) {
    return <p className='text-center text-paragraph-sm text-text-sub-600'>This payment link is not valid. Ask the business for a new one.</p>;
  }

  if (paid) {
    return (
      <div role='status' className='flex flex-col items-center gap-3 text-center'>
        <RiCheckboxCircleLine className='size-14 text-text-strong-950' aria-hidden />
        <h1 className='text-title-h5'>Payment simulated</h1>
        <p className='text-paragraph-sm text-text-sub-600'>{formatAsset(amount, asset)} to {PARENT.name}. No money moved.</p>
      </div>
    );
  }

  const expired = expires < TODAY;
  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-col items-center gap-3 text-center'>
        <CurrencyMark code={asset} />
        <h1 className='text-label-md text-text-sub-600'>{PARENT.name} requests</h1>
        <p className='max-w-full break-words text-title-h3 tabular-nums'>{formatAsset(amount, asset)}</p>
      </div>
      <dl className='flex flex-col gap-3 border-y border-stroke-soft-200 py-4 text-paragraph-sm'>
        <div className='flex justify-between gap-4'><dt className='text-text-sub-600'>Reference</dt><dd>{ref}</dd></div>
        <div className='flex justify-between gap-4'><dt className='text-text-sub-600'>{expired ? 'Expired' : 'Expires'}</dt><dd>{formatDate(expires)}</dd></div>
      </dl>
      <Button.Root className='h-11 w-full' disabled={expired} onClick={() => setPaid(true)}>Simulate payment</Button.Root>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <main className='flex min-h-svh flex-col items-center justify-center gap-6 bg-bg-weak-50 p-5'>
      <p className='flex items-center gap-2 text-label-md'><Logo className='size-6 text-primary-base' />BitQora Business</p>
      <div className='w-full max-w-[420px] rounded-20 border border-stroke-soft-200 bg-bg-white-0 p-8 max-md:p-6'>
        <React.Suspense><Checkout /></React.Suspense>
      </div>
      <p className='text-paragraph-xs text-text-sub-600'>Sandbox checkout. This is a demonstration.</p>
    </main>
  );
}
