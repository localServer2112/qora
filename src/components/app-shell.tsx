'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  RiArrowLeftDownLine, RiArrowLeftRightLine, RiArrowRightUpLine, RiBankLine, RiBuilding2Line, RiCloseLine,
  RiExchangeDollarLine, RiFileTextLine, RiGiftLine, RiHome5Line, RiLoopLeftLine, RiMenuLine, RiMoonLine,
  RiNotification3Line, RiQuestionLine, RiSearchLine, RiSettings3Line, RiSunLine, RiTeamLine, RiWallet3Line,
} from '@remixicon/react';

import * as CompactButton from '@/components/ui/compact-button';
import * as Dropdown from '@/components/ui/dropdown';
import * as Input from '@/components/ui/input';
import * as Modal from '@/components/ui/modal';
import * as SegmentedControl from '@/components/ui/segmented-control';
import { formatAsset } from '@/lib/data';
import { useStore } from '@/lib/store';
import { cn } from '@/utils/cn';

const NAV = [
  [
    { href: '/', label: 'Home', icon: RiHome5Line },
    { href: '/wallets', label: 'Wallets', icon: RiWallet3Line },
    { href: '/transactions', label: 'Transactions', icon: RiArrowLeftRightLine },
    { href: '/invoices', label: 'Invoices', icon: RiFileTextLine },
    { href: '/settlements', label: 'Settlements', icon: RiLoopLeftLine },
  ],
  [
    { href: '/sub-businesses', label: 'Sub-businesses', icon: RiBuilding2Line },
    { href: '/team', label: 'Team', icon: RiTeamLine },
    { href: '/operations', label: 'Operations', icon: RiBankLine },
    { href: '/referrals', label: 'Referrals', icon: RiGiftLine },
  ],
];
const SUPPORT = [
  { href: '/settings', label: 'Settings', icon: RiSettings3Line },
  { href: '/help', label: 'Help & support', icon: RiQuestionLine },
];

function NavLinks({ items, onNavigate }: { items: (typeof SUPPORT); onNavigate?: () => void }) {
  const pathname = usePathname();
  return items.map(({ href, label, icon: Icon }) => (
    <Link
      key={href}
      href={href}
      onClick={onNavigate}
      aria-current={pathname === href ? 'page' : undefined}
      className={cn(
        'flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-text-sub-600 transition hover:bg-bg-weak-50 max-lg:h-11',
        pathname === href && 'bg-bg-weak-50 text-label-sm text-text-strong-950',
      )}
    >
      <Icon className='size-4' />
      {label}
    </Link>
  ));
}

function Sidebar({ className, onNavigate }: { className?: string; onNavigate?: () => void }) {
  return (
    <aside className={cn('flex w-60 flex-col overflow-y-auto border-r border-stroke-soft-200 bg-bg-weak-25 px-2 py-3', className)}>
      <div className='mb-4 flex items-center gap-2.5 px-2 py-1.5'>
        <span className='flex size-7 items-center justify-center rounded-lg bg-information-lighter text-label-sm text-information-dark'>A</span>
        <span>
          <span className='block text-label-sm'>Acme Studio</span>
          <span className='block text-paragraph-xs text-text-sub-600'>BitQora · Parent business</span>
        </span>
      </div>
      <nav aria-label='Main' className='divide-y divide-stroke-soft-200'>
        {NAV.map((group, i) => (
          <div key={i} className='py-2 first:pt-0'><NavLinks items={group} onNavigate={onNavigate} /></div>
        ))}
      </nav>
      <nav aria-label='Support' className='mt-auto'><NavLinks items={SUPPORT} onNavigate={onNavigate} /></nav>
    </aside>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { query, setQuery, notice, clearNotice, dark, toggleTheme, notifications, transactions } = useStore();
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [env, setEnv] = React.useState('sandbox');

  return (
    <div className='flex min-h-screen'>
      <Sidebar className='sticky top-0 h-screen max-lg:hidden' />
      <Modal.Root open={menuOpen} onOpenChange={setMenuOpen}>
        <Modal.Content showClose={false} aria-describedby={undefined} overlayClassName='items-start p-0' className='h-dvh w-60 rounded-none lg:hidden'>
          <Modal.Title className='sr-only'>Menu</Modal.Title>
          <Sidebar onNavigate={() => setMenuOpen(false)} className='h-full bg-bg-white-0' />
        </Modal.Content>
      </Modal.Root>
      <div className='min-w-0 flex-1'>
        <header className='flex items-center gap-3 px-6 py-2.5 max-md:px-3'>
          <CompactButton.Root variant='ghost' size='large' className='size-10 lg:hidden' aria-label='Open menu' onClick={() => setMenuOpen(true)}>
            <CompactButton.Icon as={RiMenuLine} />
          </CompactButton.Root>
          <form
            role='search'
            className='w-full max-w-sm max-md:hidden'
            onSubmit={(e) => {
              e.preventDefault();
              router.push('/transactions');
            }}
          >
            <Input.Root size='small'>
              <Input.Wrapper>
                <Input.Icon as={RiSearchLine} />
                <Input.Input
                  aria-label='Search transactions'
                  placeholder='Search for anything'
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    if (pathname !== '/' && pathname !== '/transactions') router.push('/transactions');
                  }}
                />
              </Input.Wrapper>
            </Input.Root>
          </form>
          <div className='ml-auto flex items-center gap-2'>
            <Dropdown.Root>
              <Dropdown.Trigger className='flex h-9 items-center gap-2 rounded-full px-3 text-label-sm hover:bg-bg-weak-50 max-md:hidden'>
                <RiExchangeDollarLine className='size-4' />
                Move money
              </Dropdown.Trigger>
              <Dropdown.Content align='end'>
                {[
                  { href: '/send', label: 'Send money', icon: RiArrowRightUpLine },
                  { href: '/receive', label: 'Receive', icon: RiArrowLeftDownLine },
                  { href: '/convert', label: 'Convert', icon: RiArrowLeftRightLine },
                ].map(({ href, label, icon }) => (
                  <Dropdown.Item key={href} onSelect={() => router.push(href)}>
                    <Dropdown.ItemIcon as={icon} />
                    {label}
                  </Dropdown.Item>
                ))}
              </Dropdown.Content>
            </Dropdown.Root>
            <SegmentedControl.Root value={env} onValueChange={setEnv} className='w-36'>
              <SegmentedControl.List>
                <SegmentedControl.Trigger value='sandbox'>Sandbox</SegmentedControl.Trigger>
                <SegmentedControl.Trigger value='live'>Live</SegmentedControl.Trigger>
              </SegmentedControl.List>
            </SegmentedControl.Root>
            <CompactButton.Root variant='ghost' size='large' className='size-9' aria-label={dark ? 'Use light theme' : 'Use dark theme'} onClick={toggleTheme}>
              <CompactButton.Icon as={dark ? RiSunLine : RiMoonLine} />
            </CompactButton.Root>
            <Dropdown.Root>
              <Dropdown.Trigger asChild>
                <CompactButton.Root variant='ghost' size='large' className='size-9 max-sm:hidden' aria-label='Notifications'>
                  <CompactButton.Icon as={RiNotification3Line} />
                </CompactButton.Root>
              </Dropdown.Trigger>
              <Dropdown.Content align='end'>
                {notifications ? (
                  transactions.filter((t) => t.kind === 'Received' && t.status === 'Completed').slice(0, 3).map((t) => (
                    <p key={t.ref} className='p-2'>
                      {formatAsset(t.amount, t.asset)} received from {t.party}
                      <span className='block text-paragraph-xs text-text-sub-600'>{t.day} Oct · Sample notification</span>
                    </p>
                  ))
                ) : (
                  <p className='p-2 text-paragraph-sm text-text-sub-600'>Payment notifications are off.</p>
                )}
              </Dropdown.Content>
            </Dropdown.Root>
            <Dropdown.Root>
              <Dropdown.Trigger aria-label='Account: Demo Business Owner' className='flex size-9 shrink-0 items-center justify-center rounded-full bg-information-lighter text-label-xs text-information-dark'>
                DB
              </Dropdown.Trigger>
              <Dropdown.Content align='end'>
                <p className='p-2 text-label-sm'>Demo Business Owner<span className='block text-paragraph-xs text-text-sub-600'>Owner</span></p>
                <Dropdown.Item disabled>Switch workspace</Dropdown.Item>
                <Dropdown.Item asChild><Link href='/auth'>Log out</Link></Dropdown.Item>
              </Dropdown.Content>
            </Dropdown.Root>
          </div>
        </header>
        <main className='mx-auto max-w-[1088px] px-6 pb-16 pt-4 max-md:px-4'>
          {env === 'live' && (
            <p role='status' className='mb-4 rounded-xl bg-warning-lighter p-3 text-warning-dark'>
              Live mode is not connected in this prototype. Figures shown are sandbox sample data.
            </p>
          )}
          {notice && (
            <div role='status' className='mb-4 flex items-center gap-3 rounded-xl bg-success-lighter p-3 text-success-dark'>
              <p className='flex-1'>{notice}</p>
              <CompactButton.Root variant='ghost' aria-label='Dismiss' onClick={clearNotice}>
                <CompactButton.Icon as={RiCloseLine} />
              </CompactButton.Root>
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
