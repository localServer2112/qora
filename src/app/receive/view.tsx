'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { RiArrowRightSLine, RiBankLine, RiFileTextLine, RiWallet3Line } from '@remixicon/react';

import { Card } from '@/components/card';
import { CurrencySelect, Field, FlowScreen, toAmount } from '@/components/flow-screen';
import { PillButton } from '@/components/pill-button';
import { Quote, RequestReady, usePaymentRequest } from '@/components/receive';
import * as Input from '@/components/ui/input';
import * as LinkButton from '@/components/ui/link-button';
import * as Select from '@/components/ui/select';
import type { Code } from '@/lib/data';

const METHODS = [
  { id: 'request', name: 'Payment request', icon: RiFileTextLine },
  { id: 'crypto', name: 'Crypto address', icon: RiWallet3Line },
  { id: 'fiat', name: 'Fiat account', icon: RiBankLine },
];

export function ReceiveView({ initialMethod, asset }: { initialMethod: string; asset: Code }) {
  const router = useRouter();
  const [network, setNetwork] = React.useState('Ethereum');
  const [cryptoAsset, setCryptoAsset] = React.useState<Code>(asset);
  const [method, setMethod] = React.useState(initialMethod);
  const { receives, setReceives, pays, setPays, amount, setAmount, quoted, quote, action, error, ready, submit } = usePaymentRequest();

  return (
    <FlowScreen title='Receive money'>
      {ready ? (
        <>
          <RequestReady request={ready} />
          <PillButton primary className='self-end' onClick={() => router.push('/')}>Done</PillButton>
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
                <Field label={`Amount (${pays})`} htmlFor='amount' error={error}>
                  <Input.Root><Input.Wrapper>
                    <Input.Input id='amount' inputMode='decimal' placeholder='0.00' value={amount} onChange={(e) => setAmount(toAmount(e.target.value))} />
                  </Input.Wrapper></Input.Root>
                </Field>
                <Quote open={quoted} rows={quote} collapsed='-mt-4' note='Review expires in 60 seconds.' />
                <PillButton primary className='self-end' onClick={submit}>
                  {action}<RiArrowRightSLine className='size-4' />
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
