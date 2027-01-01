'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { RiArrowRightSLine } from '@remixicon/react';

import { CurrencyMark } from '@/components/currency-mark';
import { CurrencySelect, Field, FlowScreen, parseAmount, Summary } from '@/components/flow-screen';
import { PillButton } from '@/components/pill-button';
import * as Checkbox from '@/components/ui/checkbox';
import * as Input from '@/components/ui/input';
import * as LinkButton from '@/components/ui/link-button';
import * as Textarea from '@/components/ui/textarea';
import { CODES, CURRENCIES, formatAsset, toUsd, type Code } from '@/lib/data';
import { useStore } from '@/lib/store';

export default function SendPage() {
  const router = useRouter();
  const { balances, record } = useStore();
  const [beneficiary, setBeneficiary] = React.useState('');
  const [currency, setCurrency] = React.useState<Code>('USD');
  const [amount, setAmount] = React.useState('');
  const [caps, setCaps] = React.useState<Partial<Record<Code, string>>>({ USDT: String(balances.USDT) });
  const [review, setReview] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);

  const value = parseAmount(amount);
  const needed = toUsd(value, currency);

  // Take only what is needed, wallet by wallet, in the order shown.
  let remaining = needed;
  const funding: { code: Code; take: number }[] = [];
  for (const code of CODES) {
    if (caps[code] === undefined || remaining <= 0) continue;
    const available = Math.min(parseAmount(caps[code]!), balances[code]);
    const take = Math.min(available, remaining / CURRENCIES[code].usd);
    if (take > 0) funding.push({ code, take });
    remaining -= toUsd(take, code);
  }

  const errors = {
    beneficiary: beneficiary.trim() ? '' : 'Enter the beneficiary details.',
    amount: value ? '' : 'Enter an amount above zero.',
    funding: value && remaining > 0.005 ? 'The selected wallets do not cover this amount.' : '',
  };
  const valid = !errors.beneficiary && !errors.amount && !errors.funding;
  const show = (message: string) => (submitted ? message : '');

  const toggle = (code: Code) =>
    setCaps(({ [code]: current, ...rest }) => (current === undefined ? { ...rest, [code]: String(balances[code]) } : rest));

  const confirm = () => {
    // A payment drawn from several wallets has no single source asset, so record it in the payout currency.
    const [first] = funding;
    const paid = funding.length === 1 ? { amount: first.take, asset: first.code } : { amount: value, asset: currency };
    record(
      { party: beneficiary.trim().split(/[\n,]/)[0].slice(0, 40), kind: 'Sent', ...paid, settled: value, settledAs: currency, status: 'Pending', funding: Object.fromEntries(funding.map(({ code, take }) => [code, take])), beneficiary: beneficiary.trim() },
      Object.fromEntries(funding.map(({ code, take }) => [code, -take])),
      `Payment of ${formatAsset(value, currency)} is pending. No real funds moved.`,
    );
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
          <Summary rows={[
            ['Recipient gets', formatAsset(value, currency)],
            ['Beneficiary', beneficiary],
            ['Payout method', 'Bank transfer'],
            ...funding.map(({ code, take }): [string, string] => [`From ${code}`, formatAsset(take, code)]),
          ]} />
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
              <Input.Input id='amount' inputMode='decimal' placeholder='1,000.00' value={amount} onChange={(e) => setAmount(e.target.value)} />
            </Input.Wrapper></Input.Root>
          </Field>
          <fieldset className='flex flex-col gap-2'>
            <legend className='mb-2 text-label-sm'>Fund from your wallets</legend>
            {CODES.filter((code) => balances[code] > 0).map((code) => (
              <div key={code} className='rounded-xl border border-stroke-soft-200 px-3.5 py-2.5'>
                <label className='flex cursor-pointer items-center gap-3'>
                  <CurrencyMark code={code} />
                  <span>
                    <span className='block text-label-sm'>{code}</span>
                    <span className='block text-paragraph-xs text-text-sub-600'>Available {formatAsset(balances[code], code)}</span>
                  </span>
                  <Checkbox.Root className='ml-auto' checked={caps[code] !== undefined} onCheckedChange={() => toggle(code)} />
                </label>
                {caps[code] !== undefined && (
                  <div className='mt-2.5 flex items-center gap-3 border-t border-stroke-soft-200 pt-2.5'>
                    <span className='shrink-0 text-paragraph-xs text-text-sub-600'>Use up to</span>
                    <Input.Root size='small'><Input.Wrapper>
                      <Input.Input aria-label={`Maximum ${code} contribution`} inputMode='decimal' value={caps[code]}
                        onChange={(e) => setCaps((c) => ({ ...c, [code]: e.target.value }))} />
                    </Input.Wrapper></Input.Root>
                  </div>
                )}
              </div>
            ))}
            {show(errors.funding) && <p role='alert' className='text-paragraph-xs text-error-base'>{errors.funding}</p>}
          </fieldset>
          <p className='rounded-xl bg-bg-weak-50 p-3.5 text-text-sub-600'>This currency uses a manual payout request in the preview. The business sees a pending status until an operator records provider confirmation. Local bank account issuance is not implied.</p>
        </>
      )}
    </FlowScreen>
  );
}
