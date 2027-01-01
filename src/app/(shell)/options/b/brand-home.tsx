'use client';

import * as React from 'react';

import { FiatContext } from '@/components/money';
import { OptionSwitcher } from '@/components/option-switcher';
import type { Code } from '@/lib/data';

import { BrandHero } from './brand-hero';
import { Activity, Attention, Wallets } from './quiet';

import './brand-home.css';

/** Directions B and E. E is compact: no visible greeting, a currency switch for the label, and the money actions beside the balance. */

export function BrandHome({ compact = false }: { compact?: boolean }) {
  const [hidden, setHidden] = React.useState(false);

  const [fiat, setFiat] = React.useState<Code>('USD');

  return (
    <FiatContext.Provider value={fiat}>
      <div className='pb-6'>
        <BrandHero hidden={hidden} onToggle={() => setHidden(!hidden)} compact={compact} onFiat={setFiat} />
        <div className='mt-12 space-y-14 px-2 max-md:mt-9 max-md:space-y-11 max-md:px-0'>
          <Wallets hidden={hidden} />
          <div className='grid gap-x-16 gap-y-11 lg:grid-cols-[minmax(0,1fr)_minmax(0,400px)]'>
            <Activity />
            <Attention hidden={hidden} />
          </div>
        </div>
        <OptionSwitcher />
      </div>
    </FiatContext.Provider>
  );
}
