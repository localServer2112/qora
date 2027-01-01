import { CURRENCIES, type Code } from '@/lib/data';
import { cn } from '@/utils/cn';

/* Coin logos, drawn here in their own brand colours (deliberately not theme tokens).
   Each is a 32×32 disc. Currencies without a logo fall back to their symbol. */
const LOGOS: Partial<Record<Code, React.ReactNode>> = {
  USDT: (
    <>
      <circle cx='16' cy='16' r='16' fill='#26a17b' />
      <path fill='#fff' d='M8 7.5h16v4h-6v3.2h-4v-3.2H8zM14 14.700h4V25.500h-4z' />
      <ellipse cx='16' cy='15.8' rx='8.6' ry='1.9' fill='none' stroke='#fff' strokeWidth='1.4' />
    </>
  ),
  USDC: (
    <>
      <circle cx='16' cy='16' r='16' fill='#2775ca' />
      <g fill='none' stroke='#fff' strokeLinecap='round' strokeWidth='2'>
        <path d='M12.5 5.800a10.800 10.800 0 0 0 0 20.400M19.500 5.800a10.800 10.800 0 0 1 0 20.400' />
        <path d='M19.600 12.800c-.4-1.500-1.800-2.400-3.600-2.400-2.100 0-3.600 1.100-3.600 2.800 0 1.500 1.100 2.300 3.600 2.800s3.700 1.300 3.700 2.900-1.5 2.800-3.700 2.800c-1.900 0-3.400-1-3.800-2.600M16 8.300v2M16 21.700v2' />
      </g>
    </>
  ),
  BTC: (
    <>
      <circle cx='16' cy='16' r='16' fill='#f7931a' />
      <g transform='rotate(14 16 16)' fill='none' stroke='#fff'>
        <path strokeWidth='2.6' d='M11.5 9.300h6.3a3.200 3.200 0 0 1 0 6.400h-6.3h7.2a3.500 3.500 0 0 1 0 7h-7.2M13 9.300v13.4' />
        <path strokeWidth='1.8' d='M14.200 6v3M18 6v3M14.200 23v3M18 23v3' />
      </g>
    </>
  ),
  ETH: (
    <>
      <circle cx='16' cy='16' r='16' fill='#627eea' />
      <g fill='#fff'>
        <path d='M16 4v8.870l7.500 3.350z' fillOpacity='.6' />
        <path d='M16 4 8.500 16.220 16 12.870z' />
        <path d='M16 21.970V28l7.500-10.390z' fillOpacity='.6' />
        <path d='M16 28v-6.030L8.500 17.610z' />
        <path d='m16 20.570 7.500-4.350L16 12.870z' fillOpacity='.2' />
        <path d='m8.500 16.220 7.500 4.350v-7.700z' fillOpacity='.6' />
      </g>
    </>
  ),
  SOL: (
    <>
      <linearGradient id='sol-mark' x1='7' y1='24' x2='25' y2='8' gradientUnits='userSpaceOnUse'>
        <stop stopColor='#9945ff' />
        <stop offset='1' stopColor='#14f195' />
      </linearGradient>
      <circle cx='16' cy='16' r='16' fill='#0b0b0f' />
      <path fill='url(#sol-mark)' d='M11 9h14l-3.500 3.500h-14zM7.500 14.250h14l3.500 3.500H11zM11 19.500h14L21.500 23h-14z' />
    </>
  ),
};

export function CurrencyMark({ code }: { code: Code }) {
  const logo = LOGOS[code];
  return (
    <span aria-hidden className={cn('flex size-9 shrink-0 items-center justify-center rounded-full text-label-md text-text-strong-950', !logo && 'border border-stroke-soft-200')}>
      {logo ? <svg viewBox='0 0 32 32' className='size-full'>{logo}</svg> : CURRENCIES[code].glyph}
    </span>
  );
}
