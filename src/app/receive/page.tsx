'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';

import type { Code } from '@/lib/data';

import { ReceiveView } from './view';

const METHODS = ['request', 'crypto', 'fiat'];
const CRYPTO = ['USDT', 'USDC', 'BTC', 'ETH', 'SOL'];

function FromQuery() {
  const params = useSearchParams();
  const method = params.get('method');
  const asset = params.get('asset');
  return (
    <ReceiveView
      key={params.toString()}
      initialMethod={METHODS.find((m) => m === method) ?? 'request'}
      asset={(CRYPTO.find((c) => c === asset) ?? 'USDT') as Code}
    />
  );
}

export default function ReceivePage() {
  return (
    <Suspense>
      <FromQuery />
    </Suspense>
  );
}
