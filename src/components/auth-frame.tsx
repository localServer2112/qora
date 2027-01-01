import Link from 'next/link';

import { Logo } from '@/components/logo';

/** The log-in and sign-up frame: the brand on the left, the task in a card on the right. */
export function AuthFrame({ title, prompt, link, below, children }: {
  title: string; prompt: string; link: { label: string; href: string }; below?: React.ReactNode; children: React.ReactNode;
}) {
  return (
    <main className='flex min-h-screen flex-col items-center justify-center gap-5 bg-bg-weak-50 p-4 sm:p-8'>
      <div className='brand-panel relative grid w-full max-w-[860px] gap-3 overflow-hidden rounded-2xl p-3 md:grid-cols-[minmax(0,1fr)_minmax(0,374px)]'>
        <div className='flex flex-col gap-6 p-5 text-static-white md:p-7'>
          <Link href='/' aria-label='BitQora home' className='self-start rounded outline-none focus-visible:outline-2 focus-visible:outline-static-white'>
            <Logo className='size-8' />
          </Link>
          <p className='max-w-72 text-title-h4'>One treasury for every currency your business moves.</p>
          <p className='mt-auto pt-4 text-static-white/70'>
            {prompt}{' '}
            <Link href={link.href} className='ml-2 rounded text-label-sm text-static-white underline underline-offset-4'>{link.label}</Link>
          </p>
        </div>
        <div className='flex min-w-0 flex-col justify-center rounded-xl bg-bg-white-0 p-5 md:p-6'>
          <h1 className='text-title-h5'>{title}</h1>
          {children}
        </div>
      </div>
      {below}
    </main>
  );
}
