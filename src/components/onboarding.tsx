import Link from 'next/link';

import { Card } from '@/components/card';
import { Logo } from '@/components/logo';
import * as LinkButton from '@/components/ui/link-button';
import { cn } from '@/utils/cn';

/** Mercury's onboarding layout: the task on the left, context in a card on the right. */
export function Onboarding({ eyebrow, title, description, action, aside, children }: {
  eyebrow: string; title: string; description: string;
  action: { label: string; href: string }; aside?: React.ReactNode; children: React.ReactNode;
}) {
  return (
    <div className='min-h-screen'>
      <header className='mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-7'>
        <Link href='/' className='flex items-center gap-2 text-label-lg'>
          <Logo className='size-6 text-primary-base' />
          <span>BitQora <span className='text-text-sub-600'>Business</span></span>
        </Link>
        <LinkButton.Root asChild variant='gray' size='medium'>
          <Link href={action.href}>{action.label}</Link>
        </LinkButton.Root>
      </header>

      <main className='mx-auto flex max-w-5xl flex-col items-start gap-12 px-6 pb-16 pt-4 lg:flex-row lg:gap-20 lg:pt-10'>
        <div className='w-full max-w-xl flex-1'>
          <p className='text-subheading-xs uppercase text-text-sub-600'>{eyebrow}</p>
          <h1 className='mt-2 text-title-h3 max-md:text-title-h4'>{title}</h1>
          <p className='mt-2 text-paragraph-md text-text-sub-600'>{description}</p>
          {children}
        </div>
        {aside && <Card className='w-full p-6 lg:mt-36 lg:w-72'>{aside}</Card>}
      </main>
    </div>
  );
}

export function Timeline({ title, items }: { title: string; items: { title: string; note?: string; reached?: boolean }[] }) {
  return (
    <>
      <h2 className='text-label-md'>{title}</h2>
      <ol className='mt-5'>
        {items.map((item, i) => (
          <li key={item.title} className='relative flex gap-4 pb-6 last:pb-0'>
            {i < items.length - 1 && <span aria-hidden className={cn('absolute bottom-0 left-1 top-4 w-0.5', item.reached ? 'bg-primary-base' : 'bg-bg-sub-300')} />}
            <span aria-hidden className={cn('mt-1.5 size-2.5 shrink-0 rounded-full', item.reached ? 'bg-primary-base' : 'bg-bg-sub-300')} />
            <span className={cn(!item.reached && 'text-text-sub-600')}>
              {item.title}
              {item.note && <span className='block text-paragraph-xs text-text-sub-600'>{item.note}</span>}
            </span>
          </li>
        ))}
      </ol>
    </>
  );
}
