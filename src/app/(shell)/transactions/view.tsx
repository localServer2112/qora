'use client';

import { RiDownloadLine } from '@remixicon/react';

import { Ledger, useLedger } from '@/components/ledger';
import { PageHeader } from '@/components/page-header';
import { PillButton } from '@/components/pill-button';
import { exportTransactions } from '@/lib/export';
import { useStore } from '@/lib/store';

export function TransactionsView({ asset }: { asset: string }) {
  const { transactions } = useStore();
  const ledger = useLedger(transactions, asset);
  return (
    <>
      <PageHeader title='Transactions' description='Every incoming payment, conversion and outgoing transfer in one ledger.'>
        <PillButton icon={RiDownloadLine} onClick={() => exportTransactions(ledger.rows)}>Export</PillButton>
      </PageHeader>
      <Ledger ledger={ledger} />
    </>
  );
}
