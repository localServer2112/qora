'use client';

import * as React from 'react';

import { OptionSwitcher } from '@/components/option-switcher';

import { BrandHero } from './brand-hero';
import { Activity, Attention, Wallets } from './quiet';

import './brand-home.css';

/** Directions B and E. E is compact: no visible greeting, and the money actions sit beside the balance. */

export function BrandHome({ compact = false }: { compact?: boolean }) {
  const [hidden, setHidden] = React.useState(false);

  return (
    <div className='pb-6'>
      <BrandHero hidden={hidden} onToggle={() => setHidden(!hidden)} compact={compact} />
      <div className='mt-12 space-y-14 px-2 max-md:mt-9 max-md:space-y-11 max-md:px-0'>
        <Wallets hidden={hidden} />
        <div className='grid gap-x-16 gap-y-11 lg:grid-cols-[minmax(0,1fr)_minmax(0,400px)]'>
          <Activity />
          <Attention hidden={hidden} />
        </div>
      </div>
      <OptionSwitcher />
    </div>
  );
}
