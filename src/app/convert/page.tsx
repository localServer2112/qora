'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { RiArrowRightSLine } from '@remixicon/react';

import { Card } from '@/components/card';
import { CurrencySelect, Field, FlowScreen, parseAmount, Summary, toAmount } from '@/components/flow-screen';
import { PillButton } from '@/components/pill-button';
import * as Input from '@/components/ui/input';
import * as LinkButton from '@/components/ui/link-button';
import { CODES, formatAsset, toUsd, CURRENCIES, type Code } from '@/lib/data';
import { useStore } from '@/lib/store';

export default function ConvertPage() {
  const router = useRouter();
  const { balances, record } = useStore();
  const [amount, setAmount] = React.useState('');
  const [from, setFrom] = React.useState<Code>('USDT');
  const [to, setTo] = React.useState<Code>('NGN');
  const [review, setReview] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);

  const value = parseAmount(amount);
  const received = toUsd(value, from) / CURRENCIES[to].usd;
  const error = !value ? 'Enter an amount above zero.'
    : value > balances[from] ? `You only have ${formatAsset(balances[from], from)}.`
    : from === to ? 'Choose two different currencies.' : '';

  const confirm = () => {
    record(
      { party: `${from} to ${to}`, kind: 'Converted', amount: value, asset: from, settled: received, settledAs: to, status: 'Completed' },
      { [from]: -value, [to]: received },
      `Converted ${formatAsset(value, from)} to ${formatAsset(received, to)}. No real funds moved.`,
    );
    router.push('/');
  };

  return (
    <FlowScreen title={review ? 'Review conversion' : 'Convert funds'}>
      <Card className='flex flex-col gap-4'>
        {review ? (
          <Summary rows={[['You convert', formatAsset(value, from)], ['You receive', formatAsset(received, to)], ['Rate', 'Sample rate']]} />
        ) : (
          <>
            <p className='text-text-sub-600'>Convert between available sample balances.</p>
            <LinkButton.Root variant='primary' type='button' className='self-start' onClick={() => setAmount('1,000')}>Fill sample data</LinkButton.Root>
            <Field label='Amount' htmlFor='amount' error={submitted ? error : ''}>
              <Input.Root><Input.Wrapper>
                <Input.Input id='amount' inputMode='decimal' placeholder='0.00' value={amount} onChange={(e) => setAmount(toAmount(e.target.value))} />
              </Input.Wrapper></Input.Root>
            </Field>
            <Field label='From' htmlFor='from'><CurrencySelect id='from' value={from} onChange={setFrom} /></Field>
            <p className='-mt-2 flex items-center gap-3 text-paragraph-xs text-text-sub-600'>
              Available: {formatAsset(balances[from], from)}
              <LinkButton.Root variant='primary' size='small' type='button' onClick={() => setAmount(String(balances[from]))}>Use max</LinkButton.Root>
            </p>
            <Field label='To' htmlFor='to'><CurrencySelect id='to' value={to} onChange={setTo} codes={CODES.filter((c) => c !== from)} /></Field>
          </>
        )}
        <div className='flex justify-end gap-2.5'>
          {review ? (
            <>
              <PillButton onClick={() => setReview(false)}>Back</PillButton>
              <PillButton primary onClick={confirm}>Convert</PillButton>
            </>
          ) : (
            <>
              <PillButton href='/'>Cancel</PillButton>
              <PillButton primary onClick={() => { setSubmitted(true); if (!error) setReview(true); }}>
                Review conversion<RiArrowRightSLine className='size-4' />
              </PillButton>
            </>
          )}
        </div>
      </Card>
      <p className='text-paragraph-xs text-text-sub-600'>No real funds are moved.</p>
    </FlowScreen>
  );
}
