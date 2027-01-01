'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { RiArrowRightSLine, RiBankLine, RiFileTextLine, RiWallet3Line } from '@remixicon/react';

import { Card } from '@/components/card';
import { CurrencySelect, Field, FlowScreen, parseAmount, Summary } from '@/components/flow-screen';
import { PillButton } from '@/components/pill-button';
import * as Input from '@/components/ui/input';
import * as LinkButton from '@/components/ui/link-button';
import * as Select from '@/components/ui/select';
import { CURRENCIES, formatAsset, TODAY, toUsd, type Code } from '@/lib/data';
import { useStore } from '@/lib/store';

const METHODS = [
  { id: 'request', name: 'Payment request', icon: RiFileTextLine },
  { id: 'crypto', name: 'Crypto address', icon: RiWallet3Line },
  { id: 'fiat', name: 'Fiat account', icon: RiBankLine },
];

export function ReceiveView({ initialMethod, asset }: { initialMethod: string; asset: Code }) {
  const router = useRouter();
  const { createInvoice } = useStore();
  const [network, setNetwork] = React.useState('Ethereum');
  const [cryptoAsset, setCryptoAsset] = React.useState<Code>(asset);
  const [method, setMethod] = React.useState(initialMethod);
  const [receives, setReceives] = React.useState<Code>('NGN');
  const [pays, setPays] = React.useState<Code>('USD');
  const [amount, setAmount] = React.useState('');
  const [review, setReview] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);

  const value = parseAmount(amount);
  const converted = toUsd(value, pays) / CURRENCIES[receives].usd;

  const create = () => {
    createInvoice(
      { customer: 'Payment request', amount: value, asset: pays, settleAs: receives, expires: new Date(Date.parse(TODAY) + 7 * 86_400_000).toISOString().slice(0, 10) },
      `Payment request for ${formatAsset(value, pays)} created. It is awaiting payment.`,
    );
    router.push('/');
  };

  return (
    <FlowScreen title={review ? 'Review payment request' : 'Receive money'}>
      {review ? (
        <>
          <Summary rows={[['Customer pays', formatAsset(value, pays)], ['Your business receives', formatAsset(converted, receives)], ['Rate', 'Sample rate']]} />
          <div className='flex justify-end gap-2.5'>
            <PillButton onClick={() => setReview(false)}>Back</PillButton>
            <PillButton primary onClick={create}>Create request</PillButton>
          </div>
        </>
      ) : (
        METHODS.map(({ id, name, icon: Icon }) => (
          <Card key={id} className='flex flex-col gap-4 p-5'>
            <button type='button' aria-expanded={method === id} onClick={() => setMethod(id)} className='flex items-center gap-3.5 text-left text-label-md'>
              <span className='flex size-8 items-center justify-center rounded-full bg-bg-weak-50 text-text-sub-600'><Icon className='size-4' /></span>
              {name}
              <RiArrowRightSLine className={method === id ? 'ml-auto size-5 rotate-90 text-text-soft-400' : 'ml-auto size-5 text-text-soft-400'} />
            </button>
            {method === id && id === 'request' && (
              <>
                <p className='text-text-sub-600'>Choose what your business receives, then what your customer will pay. Review the conversion before creating the request.</p>
                <LinkButton.Root variant='primary' type='button' className='self-start' onClick={() => setAmount('2,500')}>Fill sample data</LinkButton.Root>
                <Field label='Your business receives' htmlFor='receives'><CurrencySelect id='receives' value={receives} onChange={setReceives} /></Field>
                <Field label='Customer pays in' htmlFor='pays'><CurrencySelect id='pays' value={pays} onChange={setPays} /></Field>
                <Field label={`Amount (${pays})`} htmlFor='amount' error={submitted && !value ? 'Enter an amount above zero.' : ''}>
                  <Input.Root><Input.Wrapper>
                    <Input.Input id='amount' inputMode='decimal' placeholder='0.00' value={amount} onChange={(e) => setAmount(e.target.value)} />
                  </Input.Wrapper></Input.Root>
                </Field>
                <PillButton primary className='self-end' onClick={() => { setSubmitted(true); if (value) setReview(true); }}>
                  Review payment request<RiArrowRightSLine className='size-4' />
                </PillButton>
              </>
            )}
            {method === id && id === 'crypto' && (
              <>
                <p className='text-text-sub-600'>Choose the asset and network for a crypto deposit. Live deposit addresses require a connected wallet provider.</p>
                <Field label='Asset' htmlFor='crypto-asset'>
                  <CurrencySelect id='crypto-asset' value={cryptoAsset} onChange={setCryptoAsset} codes={['USDT', 'USDC', 'BTC', 'ETH', 'SOL']} />
                </Field>
                <Field label='Blockchain network' htmlFor='network'>
                  <Select.Root value={network} onValueChange={setNetwork}>
                    <Select.Trigger id='network'><Select.Value /></Select.Trigger>
                    <Select.Content>
                      {['Ethereum', 'Tron'].map((n) => <Select.Item key={n} value={n}>{n}</Select.Item>)}
                    </Select.Content>
                  </Select.Root>
                </Field>
              </>
            )}
            {method === id && id === 'fiat' && <p className='text-text-sub-600'>Bank account details require a connected provider. Local bank account issuance is not implied.</p>}
          </Card>
        ))
      )}
    </FlowScreen>
  );
}
