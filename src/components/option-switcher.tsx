'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { cn } from '@/utils/cn';

const OPTIONS = [['/', 'Current'], ['/options/a', 'A · Calm'], ['/options/b', 'B · Brand'], ['/options/c', 'C · Bento'], ['/options/d', 'D · Calm bento'], ['/options/e', 'E · Side actions']];

/** Temporary: flips between the Home designs under review. */
export function OptionSwitcher() {
  const path = usePathname();
  return (
    <>
    {/* Room under the page, so the floating bar never hides the last of it. */}
    <div aria-hidden className='h-14' />
    <nav aria-label='Design options' className='fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 gap-1 whitespace-nowrap rounded-full border border-stroke-soft-200 bg-bg-white-0 p-1 shadow-regular-md'>
      {OPTIONS.map(([href, label]) => (
        <Link key={href} href={href} aria-current={path === href ? 'page' : undefined} className={cn('rounded-full px-3 py-1.5 text-label-xs', path === href ? 'bg-primary-base text-static-white' : 'text-text-sub-600 hover:bg-bg-weak-50')}>
          {label.split(' · ')[0]}
          {label.includes(' · ') && <span className='max-sm:sr-only'> · {label.split(' · ')[1]}</span>}
        </Link>
      ))}
    </nav>
    </>
  );
}
