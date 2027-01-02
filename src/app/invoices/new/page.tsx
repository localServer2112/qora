'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { RiArrowRightSLine } from '@remixicon/react';

import { CurrencySelect, Field, FlowScreen, parseAmount, Summary, toAmount } from '@/components/flow-screen';
import { PillButton } from '@/components/pill-button';
import * as Input from '@/components/ui/input';
import * as LinkButton from '@/components/ui/link-button';
import * as Select from '@/components/ui/select';
import * as Textarea from '@/components/ui/textarea';
import { formatAsset, formatDate, TODAY, type Code } from '@/lib/data';
import { useStore } from '@/lib/store';

const EXPIRY = [['1', '24 hours'], ['7', '7 days'], ['14', '14 days'], ['30', '30 days']];

export default function NewInvoicePage() {
  const router = useRouter();
  const { createInvoice, settlement } = useStore();
  const [customer, setCustomer] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [pays, setPays] = React.useState<Code>('USD');
  const [receives, setReceives] = React.useState<Code>(settlement === 'original' ? 'NGN' : settlement);
  const [amount, setAmount] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [days, setDays] = React.useState('7');
  const [review, setReview] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);

  const value = parseAmount(amount);
  const errors = {
    customer: customer.trim() ? '' : 'Enter the payer’s name.',
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? '' : 'Enter a valid email address.',
    amount: value ? '' : 'Enter an amount above zero.',
  };
  const show = (message: string) => (submitted ? message : '');
  const expires = new Date(Date.parse(TODAY) + Number(days) * 86_400_000).toISOString().slice(0, 10);

  const create = () => {
    createInvoice(
      { customer: customer.trim(), email: email.trim(), description: description.trim(), amount: value, asset: pays, settleAs: receives, expires },
      `Invoice for ${customer.trim()} created. Sandbox invoices do not send email.`,
    );
    router.push('/invoices');
  };

  return (
    <FlowScreen
      title={review ? 'Review invoice' : 'Create an invoice'}
      steps={['Invoice', 'Review']}
      step={review ? 1 : 0}
      footer={
        review ? (
          <>
            <PillButton onClick={() => setReview(false)}>Back</PillButton>
            <PillButton primary onClick={create}>Create invoice</PillButton>
          </>
        ) : (
          <>
            <PillButton href='/invoices'>Cancel</PillButton>
            <PillButton primary onClick={() => { setSubmitted(true); if (!Object.values(errors).some(Boolean)) setReview(true); }}>
              Review invoice<RiArrowRightSLine className='size-4' />
            </PillButton>
          </>
        )
      }
    >
      {review ? (
        <Summary rows={[
          ['Payer', customer],
          ['Email', email],
          ['Invoice amount', formatAsset(value, pays)],
          ['Receives as', receives],
          ['Description', description || 'None'],
          ['Expires', formatDate(expires)],
        ]} />
      ) : (
        <>
          <p className='text-text-sub-600'>Create a sandbox invoice, then share its payment link.</p>
          <LinkButton.Root variant='primary' type='button' className='self-start'
            onClick={() => { setCustomer('Northstar Labs'); setEmail('finance@northstar.example'); setAmount('1,800'); setPays('USDC'); }}>
            Fill sample data
          </LinkButton.Root>
          <Field label='Payer’s name' htmlFor='customer' error={show(errors.customer)}>
            <Input.Root><Input.Wrapper>
              <Input.Input id='customer' maxLength={80} placeholder='Individual or business expected to pay' value={customer} onChange={(e) => setCustomer(e.target.value)} />
            </Input.Wrapper></Input.Root>
          </Field>
          <Field label='Payer’s email address' htmlFor='email' error={show(errors.email)}>
            <Input.Root><Input.Wrapper>
              <Input.Input id='email' type='email' maxLength={120} placeholder='payer@company.com' value={email} onChange={(e) => setEmail(e.target.value)} />
            </Input.Wrapper></Input.Root>
          </Field>
          <Field label='Customer pays in' htmlFor='pays'><CurrencySelect id='pays' value={pays} onChange={setPays} /></Field>
          <Field label='Receives as' htmlFor='receives'><CurrencySelect id='receives' value={receives} onChange={setReceives} /></Field>
          <Field label={`Invoice amount (${pays})`} htmlFor='amount' error={show(errors.amount)}>
            <Input.Root><Input.Wrapper>
              <Input.Input id='amount' inputMode='decimal' placeholder='0.00' value={amount} onChange={(e) => setAmount(toAmount(e.target.value))} />
            </Input.Wrapper></Input.Root>
          </Field>
          <Field label='Description (optional)' htmlFor='description'>
            <Textarea.Root simple id='description' rows={2} maxLength={400} value={description} onChange={(e) => setDescription(e.target.value)} />
          </Field>
          <Field label='Expires after' htmlFor='expires'>
            <Select.Root value={days} onValueChange={setDays}>
              <Select.Trigger id='expires'><Select.Value /></Select.Trigger>
              <Select.Content>
                {EXPIRY.map(([key, label]) => <Select.Item key={key} value={key}>{label}</Select.Item>)}
              </Select.Content>
            </Select.Root>
          </Field>
        </>
      )}
    </FlowScreen>
  );
}
