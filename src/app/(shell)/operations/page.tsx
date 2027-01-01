'use client';

import * as React from 'react';
import { RiDownloadLine } from '@remixicon/react';

import { Card } from '@/components/card';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { Field } from '@/components/flow-screen';
import { PageHeader } from '@/components/page-header';
import { PillButton } from '@/components/pill-button';
import * as Input from '@/components/ui/input';
import { formatAsset, type Transaction } from '@/lib/data';
import { exportTransactions } from '@/lib/export';
import { useStore } from '@/lib/store';

export default function OperationsPage() {
  const { transactions } = useStore();
  const queue = transactions.filter((t) => t.funding && t.status === 'Pending');

  return (
    <>
      <PageHeader title='Operations' description='Review manual payout requests across your business accounts.'>
        <PillButton icon={RiDownloadLine} onClick={() => exportTransactions(queue)}>Export</PillButton>
      </PageHeader>
      <p className='max-w-md text-text-sub-600'>
        Operations is the manual payout queue for the parent business and its branches. In Sandbox, owners and admins can review bank payouts, record a provider reference, and mark a request completed or rejected.
      </p>
      <h2 className='mb-3 mt-8 text-label-lg'>Manual payout queue · {queue.length} {queue.length === 1 ? 'needs' : 'need'} attention</h2>
      {queue.length ? (
        <div className='flex flex-col gap-4'>{queue.map((t) => <Payout key={t.ref} payout={t} />)}</div>
      ) : (
        <Card className='flex flex-col items-start gap-4'>
          <p className='text-text-sub-600'>No manual payout requests yet. Fiat payments appear here when submitted.</p>
          <PillButton href='/send'>Send money</PillButton>
        </Card>
      )}
    </>
  );
}

function Payout({ payout }: { payout: Transaction }) {
  const { resolvePayout } = useStore();
  const [reference, setReference] = React.useState('');
  const [error, setError] = React.useState('');
  const [rejecting, setRejecting] = React.useState(false);
  const amount = formatAsset(payout.settled ?? payout.amount, payout.settledAs);

  const complete = () => {
    if (!reference.trim()) return setError('Record the provider reference first.');
    resolvePayout(payout.ref, 'Completed', reference.trim());
  };

  return (
    <Card className='flex flex-col gap-4'>
      <div className='flex flex-wrap items-baseline gap-x-4'>
        <p className='text-title-h5 tabular-nums'>{amount}</p>
        <p className='text-text-sub-600'>{payout.ref}</p>
      </div>
      <p className='whitespace-pre-line break-words'>{payout.beneficiary}</p>
      <Field label='Provider reference' htmlFor={`ref-${payout.ref}`} error={error}>
        <Input.Root className='max-w-sm'><Input.Wrapper>
          <Input.Input id={`ref-${payout.ref}`} maxLength={60} value={reference} onChange={(e) => { setReference(e.target.value); setError(''); }} />
        </Input.Wrapper></Input.Root>
      </Field>
      <div className='flex flex-wrap gap-2.5'>
        <PillButton primary onClick={complete}>Mark completed</PillButton>
        <PillButton onClick={() => setRejecting(true)}>Reject</PillButton>
      </div>
      <ConfirmDialog
        open={rejecting}
        title={`Reject ${payout.ref}?`}
        description={`The ${amount} payout is marked failed and the funds return to your wallets.`}
        confirm='Reject payout'
        onConfirm={() => resolvePayout(payout.ref, 'Failed', reference.trim())}
        onClose={() => setRejecting(false)}
      />
    </Card>
  );
}
