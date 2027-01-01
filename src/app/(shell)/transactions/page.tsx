'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';

import { TransactionsView } from './view';

function FromQuery() {
  const asset = useSearchParams().get('asset');
  return <TransactionsView key={String(asset)} asset={asset ?? 'all'} />;
}

export default function TransactionsPage() {
  return (
    <Suspense>
      <FromQuery />
    </Suspense>
  );
}
