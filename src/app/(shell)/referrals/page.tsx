'use client';

import * as React from 'react';
import { RiDownloadLine, RiFileCopyLine, RiLinksLine } from '@remixicon/react';

import { Money } from '@/components/money';
import { PageHeader } from '@/components/page-header';
import { PillButton } from '@/components/pill-button';
import { StatCard } from '@/components/stat-card';
import * as Table from '@/components/ui/table';
import { REFERRAL_CODE } from '@/lib/data';
import { exportCsv } from '@/lib/export';

function EmptyTable({ title, note, columns, empty, exportLabel, filename }: {
  title: string; note: string; columns: string[]; empty: string; exportLabel: string; filename: string;
}) {
  return (
    <section className='mt-10'>
      <div className='mb-3 flex flex-wrap items-center gap-3'>
        <div className='grow basis-64'>
          <h2 className='text-label-lg'>{title}</h2>
          <p className='text-text-sub-600'>{note}</p>
        </div>
        <PillButton icon={RiDownloadLine} onClick={() => exportCsv(filename, [columns])}>{exportLabel}</PillButton>
      </div>
      <Table.Root>
        <Table.Header>
          <Table.Row>{columns.map((c) => <Table.Head key={c}>{c}</Table.Head>)}</Table.Row>
        </Table.Header>
      </Table.Root>
      <p className='border-b border-stroke-soft-200 py-8 text-center text-text-sub-600'>{empty}</p>
    </section>
  );
}

export default function ReferralsPage() {
  const [copied, setCopied] = React.useState('');
  const copy = (text: string, what: string) =>
    navigator.clipboard.writeText(text).then(() => setCopied(`${what} copied.`), () => setCopied(`Could not copy the ${what.toLowerCase()}.`));

  return (
    <>
      <PageHeader title='Referrals' description='Refer businesses to BitQora and earn rewards on eligible Crypto-to-Fiat volume.' />
      <div className='grid gap-6 md:grid-cols-[minmax(0,240px)_minmax(0,1fr)]'>
        <div className='dark flex flex-col items-center justify-center rounded-2xl bg-bg-weak-50 p-8 text-center text-text-strong-950'>
          <p className='text-title-h2'>15%</p>
          <p className='text-text-sub-600'>Active · of BitQora revenue</p>
        </div>
        <div>
          <h2 className='text-label-lg'>Refer businesses, earn on eligible Crypto-to-Fiat volume</h2>
          <p className='mt-2 max-w-md text-text-sub-600'>
            Share your unique business referral link or code. When a referred business completes an eligible Crypto-to-Fiat swap, PAYG swap, or Switch offramp, your reward (15% of BitQora’s earned revenue) credits directly to your USD wallet.
          </p>
          <p className='mt-4 inline-block rounded-lg border border-stroke-soft-200 px-3 py-2 text-label-md'>{REFERRAL_CODE}</p>
          <div className='mt-3 flex flex-wrap gap-2.5'>
            <PillButton primary icon={RiLinksLine} onClick={() => copy(`${window.location.origin}${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/get-started?ref=${REFERRAL_CODE}`, 'Invite link')}>Copy invite link</PillButton>
            <PillButton icon={RiFileCopyLine} onClick={() => copy(REFERRAL_CODE, 'Code')}>Copy code</PillButton>
          </div>
          <p role='status' className='mt-2 text-paragraph-xs text-text-sub-600'>{copied}</p>
        </div>
      </div>
      <div className='mt-6 grid gap-4 md:grid-cols-3'>
        <StatCard value={0} label='Businesses referred' note='Attributed via your referral link or code' />
        <StatCard value={0} label='Actively transacting' note='Completed eligible Crypto-to-Fiat volume' />
        <StatCard value={<Money value={0} />} label='Total rewards earned' note='Credited to your USD wallet' />
      </div>
      <EmptyTable title='Referred businesses' note='Businesses appear here after signing up with your link or code in this browser.'
        columns={['Business', 'Signed up', 'Status']} exportLabel='Export referrals' filename='bitqora-referrals.csv'
        empty='No referred businesses yet. Share your referral link or code to start earning rewards.' />
      <EmptyTable title='Referral reward ledger' note='Every reward is calculated on BitQora revenue and linked to the original eligible transaction.'
        columns={['Transaction', 'Revenue', 'Reward']} exportLabel='Export rewards' filename='bitqora-rewards.csv'
        empty='No referral rewards credited yet.' />
    </>
  );
}
