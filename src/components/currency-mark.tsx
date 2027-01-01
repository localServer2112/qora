import { CURRENCIES, type Code } from '@/lib/data';

export function CurrencyMark({ code }: { code: Code }) {
  return (
    <span aria-hidden className='flex size-9 shrink-0 items-center justify-center rounded-full border border-stroke-soft-200 text-label-md text-text-strong-950'>
      {CURRENCIES[code].glyph}
    </span>
  );
}
