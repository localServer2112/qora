'use client';

import * as React from 'react';
import { RiCheckboxCircleFill, RiCloseLine } from '@remixicon/react';

import * as CompactButton from '@/components/ui/compact-button';
import { cn } from '@/utils/cn';

/** A confirmation that floats in and leaves by itself. It waits while pointed at or focused. */
export function Toast({ message, onDismiss }: { message: string; onDismiss: () => void }) {
  const [held, setHeld] = React.useState(false);
  const [leaving, setLeaving] = React.useState(false);

  React.useEffect(() => {
    if (held || leaving) return;
    const timer = setTimeout(() => setLeaving(true), 6000);
    return () => clearTimeout(timer);
  }, [held, leaving]);
  React.useEffect(() => {
    if (!leaving) return;
    const timer = setTimeout(onDismiss, 240);
    return () => clearTimeout(timer);
  }, [leaving, onDismiss]);

  return (
    <div className='pointer-events-none fixed inset-x-0 top-3 z-[60] flex justify-center px-4'>
      <div
        role='status'
        onPointerEnter={() => setHeld(true)}
        onPointerLeave={() => setHeld(false)}
        onFocus={() => setHeld(true)}
        onBlur={() => setHeld(false)}
        className={cn('toast pointer-events-auto flex max-w-md items-center gap-3 rounded-xl border border-stroke-soft-200 bg-bg-white-0 py-3 pl-4 pr-3 shadow-regular-md', leaving && '-translate-y-2 opacity-0')}
      >
        <RiCheckboxCircleFill className='size-5 shrink-0 text-success-base' aria-hidden />
        <p className='flex-1'>{message}</p>
        <CompactButton.Root variant='ghost' aria-label='Dismiss' onClick={() => setLeaving(true)}>
          <CompactButton.Icon as={RiCloseLine} />
        </CompactButton.Root>
      </div>
    </div>
  );
}
