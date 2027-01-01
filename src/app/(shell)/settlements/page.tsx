'use client';

import { RiArrowLeftRightLine, RiDownloadLine } from '@remixicon/react';

import { Card } from '@/components/card';
import { FilterSelect } from '@/components/filter-select';
import { Ledger, useLedger } from '@/components/ledger';
import { Money } from '@/components/money';
import { PageHeader } from '@/components/page-header';
import { PillButton } from '@/components/pill-button';
import { StatCard } from '@/components/stat-card';
import { CODES, CURRENCIES, pendingUsd, type Code } from '@/lib/data';
import { exportTransactions } from '@/lib/export';
import { useStore } from '@/lib/store';

export default function SettlementsPage() {
  const { transactions, settlement, setSettlement } = useStore();
  const ledger = useLedger(transactions.filter((t) => t.kind !== 'Sent'));
  const preference = settlement === 'original' ? 'Original asset' : settlement;

  return (
    <>
      <PageHeader title='Settlements' description='Get paid in one asset and settle in the currency that works for you.'>
        <PillButton icon={RiDownloadLine} onClick={() => exportTransactions(ledger.rows)}>Export</PillButton>
        <PillButton primary href='/convert' icon={RiArrowLeftRightLine}>Convert funds</PillButton>
      </PageHeader>
      <div className='grid gap-4 md:grid-cols-3'>
        <StatCard value={<Money value={pendingUsd(transactions)} />} label='Pending settlement' note='Includes funds on compliance hold' />
        <StatCard value={preference} label='Settlement preference' note='Applied to newly created invoices' />
        <StatCard value='0.5%' label='Conversion fee · demo' note='Live market conversion' />
      </div>
      <Card className='my-4 flex flex-wrap items-center gap-3 p-5'>
        <div className='min-w-0 grow basis-64'>
          <h2 className='text-label-md'>Choose how you get paid</h2>
          <p className='text-text-sub-600'>Keep the original asset or select a preferred settlement currency.</p>
        </div>
        <FilterSelect
          label='Preferred settlement asset'
          value={settlement}
          onChange={(value) => setSettlement(value as Code | 'original')}
          options={[['original', 'Keep original asset'], ...CODES.map((c): [string, string] => [c, `${c} · ${CURRENCIES[c].name}`])]}
        />
      </Card>
      <Ledger ledger={ledger} />
    </>
  );
}
