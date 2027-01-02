'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { RiArrowRightSLine } from '@remixicon/react';

import { CurrencySelect, Field, FlowScreen, Summary, toAmount } from '@/components/flow-screen';
import { usePayment, WalletFunding } from '@/components/payment';
import { PillButton } from '@/components/pill-button';
import * as Input from '@/components/ui/input';
import * as LinkButton from '@/components/ui/link-button';
import * as Textarea from '@/components/ui/textarea';

export default function SendPage() {
  const router = useRouter();
  const payment = usePayment();
  const { beneficiary, setBeneficiary, currency, setCurrency, amount, setAmount, value, errors, valid } = payment;
  const [review, setReview] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);
  const show = (message: string) => (submitted ? message : '');

  const confirm = () => {
    payment.send();
    router.push('/');
  };

  return (
    <FlowScreen
      title={review ? 'Review payment' : 'Send a business payment'}
      steps={['Recipient', 'Amount', 'Review']}
      step={review ? 2 : value ? 1 : 0}
      footer={
        review ? (
          <>
            <PillButton onClick={() => setReview(false)}>Back</PillButton>
            <PillButton primary onClick={confirm}>Send payment</PillButton>
          </>
        ) : (
          <>
            <PillButton href='/'>Cancel</PillButton>
            <PillButton primary onClick={() => { setSubmitted(true); if (valid) setReview(true); }}>
              Review payment<RiArrowRightSLine className='size-4' />
            </PillButton>
          </>
        )
      }
    >
      {review ? (
        <>
          <Summary rows={payment.summary} />
          <p className='text-paragraph-xs text-text-sub-600'>Converted at sample rates. Demo only. No provider transfer is performed.</p>
        </>
      ) : (
        <>
          <p className='text-text-sub-600'>Combine eligible balances to make one payment. Only the amounts needed are taken from the selected wallets, in the order shown.</p>
          <LinkButton.Root variant='primary' type='button' className='self-start'
            onClick={() => { setBeneficiary('Northstar Labs, Sample Bank, REF-0007, Nigeria'); setAmount('1,000.00'); }}>
            Fill sample data
          </LinkButton.Root>
          <Field label='Beneficiary / local bank details' htmlFor='beneficiary' error={show(errors.beneficiary)}>
            <Textarea.Root simple id='beneficiary' rows={2} maxLength={400} value={beneficiary}
              onChange={(e) => setBeneficiary(e.target.value)} placeholder='Business name, bank, account reference and destination country' />
          </Field>
          <Field label='Recipient receives in' htmlFor='currency'>
            <CurrencySelect id='currency' value={currency} onChange={setCurrency} />
          </Field>
          <Field label='Recipient amount' htmlFor='amount' error={show(errors.amount)}>
            <Input.Root><Input.Wrapper>
              <Input.Input id='amount' inputMode='decimal' placeholder='1,000.00' value={amount} onChange={(e) => setAmount(toAmount(e.target.value))} />
            </Input.Wrapper></Input.Root>
          </Field>
          <fieldset className='flex flex-col gap-2'>
            <legend className='mb-2 text-label-sm'>Fund from your wallets</legend>
            <WalletFunding payment={payment} />
            {show(errors.funding) && <p role='alert' className='text-paragraph-xs text-error-base'>{errors.funding}</p>}
          </fieldset>
          <p className='rounded-xl bg-bg-weak-50 p-3.5 text-text-sub-600'>This currency uses a manual payout request in the preview. The business sees a pending status until an operator records provider confirmation. Local bank account issuance is not implied.</p>
        </>
      )}
    </FlowScreen>
  );
}
