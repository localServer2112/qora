'use client';

import Link from 'next/link';
import { RiArrowRightSLine, RiCheckLine, RiShieldCheckLine } from '@remixicon/react';

import { Card } from '@/components/card';
import { Onboarding, Timeline } from '@/components/onboarding';
import { INVOICES, MEMBERS, TRANSACTIONS } from '@/lib/data';
import { useStore } from '@/lib/store';
import { cn } from '@/utils/cn';

const TIMELINE = [
  { title: 'Workspace', note: 'Sandbox ready', reached: true },
  { title: 'Business verification', note: 'Pending', reached: true },
  { title: 'Ready for live payments', reached: false },
];

export default function VerificationPage() {
  const { invoices, transactions, members } = useStore();
  const conversions = (rows: typeof transactions) => rows.filter((t) => t.kind === 'Converted').length;
  // Ticked from what was actually done this session, never stored separately.
  const steps = [
    { label: 'Create an invoice', href: '/invoices/new', done: invoices.length > INVOICES.length },
    { label: 'Convert sample balances', href: '/convert', done: conversions(transactions) > conversions(TRANSACTIONS) },
    { label: 'Invite team members', href: '/team', done: members.length > MEMBERS.length },
  ];

  return (
    <Onboarding
      eyebrow='Acme Studio'
      title='Business verification pending'
      description='Complete your business verification to get ready for live payments.'
      action={{ label: 'Go to dashboard', href: '/' }}
      aside={<Timeline title='Verification timeline' items={TIMELINE} />}
    >
          <div className='relative mt-8'>
            <span aria-hidden className='absolute -left-2.5 -top-2.5 z-10 flex size-5 items-center justify-center rounded-full bg-primary-alpha-16'>
              <span className='size-2.5 rounded-full bg-primary-base' />
            </span>
            <Card className='relative overflow-hidden pr-24 shadow-regular-md max-md:pr-14'>
              <RiShieldCheckLine aria-hidden className='absolute -right-6 -top-6 size-28 max-md:-right-8 max-md:size-20 text-primary-alpha-24' />
              <p className='text-paragraph-md text-text-sub-600'>
                This is an interactive preview. Your changes stay in this browser, and it does not send emails, transfer funds, or verify businesses.
              </p>
            </Card>
          </div>

          <h2 className='mt-8 text-label-lg'>Explore your sandbox while you wait</h2>
          <ul className='mt-2'>
            {steps.map((step) => (
              <li key={step.href} className='border-b border-stroke-soft-200'>
                <Link href={step.href} className='flex items-center gap-4 rounded-lg py-5 text-paragraph-md outline-none hover:bg-bg-weak-50 focus-visible:shadow-button-important-focus'>
                  <span className={cn('flex size-8 shrink-0 items-center justify-center rounded-full', step.done ? 'bg-success-base text-static-white' : 'border border-stroke-sub-300')}>
                    {step.done && <RiCheckLine aria-hidden className='size-5' />}
                  </span>
                  <span className={cn('flex-1', step.done && 'text-text-sub-600')}>
                    {step.label}
                    <span className='sr-only'>{step.done ? ', done' : ', not done'}</span>
                  </span>
                  <RiArrowRightSLine aria-hidden className='size-5 text-text-soft-400' />
                </Link>
              </li>
            ))}
          </ul>
    </Onboarding>
  );
}
