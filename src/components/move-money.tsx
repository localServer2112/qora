'use client';

import * as React from 'react';
import { RiArrowDownSLine } from '@remixicon/react';

import { CurrencyMark } from '@/components/currency-mark';
import { toAmount } from '@/components/flow-screen';
import { usePayment, WalletFunding } from '@/components/payment';
import { Quote, RequestReady, usePaymentRequest } from '@/components/receive';
import * as Button from '@/components/ui/button';
import * as Drawer from '@/components/ui/drawer';
import * as SegmentedControl from '@/components/ui/segmented-control';
import * as Select from '@/components/ui/select';
import * as Textarea from '@/components/ui/textarea';
import { CODES, CURRENCIES, formatAsset, type Code } from '@/lib/data';
import { useStore } from '@/lib/store';
import { cn } from '@/utils/cn';

export type Direction = 'send' | 'receive';

const TAB = 'h-11 rounded-none px-0 text-text-sub-600';

const MoveMoneyContext = React.createContext<((direction: Direction) => void) | null>(null);

/** Opens the panel from anywhere inside the app shell; null outside it, where Send and Receive stay links. */
export const useMoveMoney = () => React.useContext(MoveMoneyContext);

export function MoveMoneyProvider({ children }: { children: React.ReactNode }) {
  const [direction, setDirection] = React.useState<Direction | null>(null);
  return (
    <MoveMoneyContext.Provider value={setDirection}>
      {children}
      <MoveMoney direction={direction} onChange={setDirection} />
    </MoveMoneyContext.Provider>
  );
}

/** A Ramp-style side panel for moving money without leaving the page. Open while `direction` is set. */
function MoveMoney({ direction, onChange }: { direction: Direction | null; onChange: (direction: Direction | null) => void }) {
  return (
    <Drawer.Root open={!!direction} onOpenChange={(open) => !open && onChange(null)}>
      <Drawer.Content className='max-w-[560px]' aria-describedby={undefined}>
        <Drawer.Header className='items-start px-10 pb-4 pt-8 max-md:px-5'>
          <Drawer.Title className='text-title-h4'>Move money</Drawer.Title>
        </Drawer.Header>
        <SegmentedControl.Root value={direction ?? 'send'} onValueChange={(v) => onChange(v as Direction)} className='flex min-h-0 flex-1 flex-col'>
          <div className='border-b border-stroke-soft-200 px-10 max-md:px-5'>
            <SegmentedControl.List
              className='auto-cols-max justify-start gap-8 rounded-none bg-transparent p-0'
              floatingBgClassName='inset-y-auto bottom-0 h-0.5 rounded-none bg-text-strong-950 shadow-none'
            >
              <SegmentedControl.Trigger value='send' className={TAB}>Send money</SegmentedControl.Trigger>
              <SegmentedControl.Trigger value='receive' className={TAB}>Receive money</SegmentedControl.Trigger>
            </SegmentedControl.List>
          </div>
          <SegmentedControl.Content value='send' className='step-enter flex min-h-0 flex-1 flex-col'>
            <SendForm onDone={() => onChange(null)} />
          </SegmentedControl.Content>
          <SegmentedControl.Content value='receive' className='step-enter flex min-h-0 flex-1 flex-col'>
            <ReceiveForm onDone={() => onChange(null)} />
          </SegmentedControl.Content>
        </SegmentedControl.Root>
      </Drawer.Content>
    </Drawer.Root>
  );
}

function SendForm({ onDone }: { onDone: () => void }) {
  const payment = usePayment();
  const { beneficiary, setBeneficiary, currency, setCurrency, amount, setAmount, value, selected, available, errors, valid } = payment;
  const [choosing, setChoosing] = React.useState(false);
  // The review stays open only while nothing it summarises has changed.
  const [reviewed, setReviewed] = React.useState('');
  const signature = JSON.stringify([beneficiary, currency, amount, payment.caps]);
  const review = reviewed === signature;
  const [submitted, setSubmitted] = React.useState(false);
  const show = (message: string) => (submitted ? message : '');

  const submit = () => {
    if (review) {
      payment.send();
      return onDone();
    }
    setSubmitted(true);
    if (valid) setReviewed(signature);
    else if (errors.funding) setChoosing(true);
  };

  return (
    <Panel action={review ? 'Send payment' : 'Review payment'} onSubmit={submit}>
      <Amount label='Recipient amount' code={currency} value={amount} onChange={setAmount} error={errors.funding || show(errors.amount)} over={!!errors.funding}>
        Send all selected:{' '}
        <button type='button' className='text-text-strong-950 underline underline-offset-4' onClick={() => setAmount(String(available))}>
          {formatAsset(available, currency)}
        </button>
      </Amount>
      <Picker label='Recipient receives in' value={currency} onChange={setCurrency} />
      <div>
        <label htmlFor='move-to' className='mb-2 block text-label-sm'>To</label>
        <Textarea.Root simple id='move-to' rows={2} maxLength={400} value={beneficiary} onChange={(e) => setBeneficiary(e.target.value)}
          placeholder='Business name, bank, account reference and destination country' />
        <Note error={show(errors.beneficiary)} />
      </div>
      <fieldset>
        <legend className='mb-2 text-label-sm'>From</legend>
        <button type='button' aria-expanded={choosing} onClick={() => setChoosing(!choosing)}
          className='flex min-h-[68px] w-full items-center gap-3 rounded-10 border border-stroke-soft-200 px-4 text-left'>
          <span className='flex -space-x-2'>{selected.map((code) => <CurrencyMark key={code} code={code} />)}</span>
          <span>
            <span className='block text-label-md'>{selected.length ? selected.join(', ') : 'Choose wallets'}</span>
            <span className='block text-paragraph-sm text-text-sub-600'>
              {value && payment.funding.length
                ? `Takes ${payment.funding.map(({ code, take }) => formatAsset(take, code)).join(' + ')}`
                : 'Combine wallets to make one payment'}
            </span>
          </span>
          <RiArrowDownSLine className={cn('ml-auto size-5 shrink-0 text-text-sub-600', choosing && 'rotate-180')} />
        </button>
        {choosing && <div className='step-enter mt-2 flex flex-col gap-2'><WalletFunding payment={payment} /></div>}
      </fieldset>
      <Quote open={review} rows={payment.summary} collapsed='-mt-7' note='Converted at sample rates. Demo only. No provider transfer is performed.' />
    </Panel>
  );
}

function ReceiveForm({ onDone }: { onDone: () => void }) {
  const request = usePaymentRequest();

  if (request.ready) {
    return (
      <Panel step='ready' action='Done' onSubmit={onDone}>
        <RequestReady request={request.ready} />
      </Panel>
    );
  }

  return (
    <Panel action={request.action} onSubmit={request.submit}>
      <Amount label='Request amount' code={request.pays} value={request.amount} onChange={request.setAmount} error={request.error}>
        You receive {request.credit} after fees, at the sample rate
      </Amount>
      <Picker label='Customer pays in' value={request.pays} onChange={request.setPays} />
      <Picker label='Your business receives' value={request.receives} onChange={request.setReceives} />
      <Quote open={request.quoted} rows={request.quote} collapsed='-mt-7' note='Review expires in 60 seconds.' />
    </Panel>
  );
}

function Panel({ step = 'form', action, onSubmit, children }: { step?: string; action: string; onSubmit: () => void; children: React.ReactNode }) {
  return (
    <form className='flex min-h-0 flex-1 flex-col' noValidate onSubmit={(e) => { e.preventDefault(); onSubmit(); }}>
      <Drawer.Body className='min-h-0 overflow-y-auto px-10 py-8 max-md:px-5'>
        <div key={step} className={cn('flex flex-col gap-7', step !== 'form' && 'step-enter')}>{children}</div>
      </Drawer.Body>
      <Drawer.Footer className='justify-end border-t px-10 max-md:px-5'>
        <Button.Root type='submit' className='max-md:h-11 max-md:flex-1'>
          <span key={action} className='motion-safe:animate-in motion-safe:fade-in duration-300'>{action}</span>
        </Button.Root>
      </Drawer.Footer>
    </form>
  );
}

function Amount({ label, code, value, onChange, error, over, children }: {
  label: string; code: Code; value: string; onChange: (value: string) => void; error: string; over?: boolean; children: React.ReactNode;
}) {
  const row = React.useRef<HTMLDivElement>(null);

  // Shake on every change that leaves the amount beyond the balance.
  React.useEffect(() => {
    if (!over || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    row.current?.animate({ transform: [0, -8, 7, -5, 3, 0].map((x) => `translateX(${x}px)`) }, { duration: 320, easing: 'ease-out' });
  }, [over, value]);

  // The width is counted in `ch`, so the type shrinks as digits are added until the row fits the panel.
  const chars = Math.max(value.length, 4) + 0.5;

  return (
    // Pinned while the rest of the form scrolls under it. The negative offsets cover the body's own padding.
    <div className='@container sticky -top-8 z-10 -mx-10 -mb-4 -mt-8 bg-bg-white-0 px-10 pb-4 pt-8 after:pointer-events-none after:absolute after:inset-x-0 after:top-full after:h-4 after:bg-gradient-to-b after:from-bg-white-0 after:to-transparent max-md:-mx-5 max-md:px-5'>
      <label htmlFor='move-amount' className='text-label-sm text-text-sub-600'>{label}</label>
      <div ref={row} className={cn('mt-3 flex w-fit max-w-full items-baseline gap-2 border-b-2 pb-1',
        over ? 'border-error-base text-error-base' : 'border-stroke-soft-200 focus-within:border-text-strong-950')}>
        <input
          id='move-amount'
          aria-invalid={over || undefined}
          inputMode='decimal'
          autoComplete='off'
          placeholder='0.00'
          value={value}
          onChange={(e) => onChange(toAmount(e.target.value))}
          style={{ width: `${chars}ch`, fontSize: `clamp(1.5rem, calc((100cqw - 4rem) / ${chars * 0.66}), 3.5rem)` }}
          className='min-w-0 bg-transparent text-title-h1 tabular-nums outline-none placeholder:text-text-soft-400'
        />
        <span className={cn('shrink-0 text-label-lg', !over && 'text-text-sub-600')}>{code}</span>
      </div>
      <p className='mt-3 break-words text-paragraph-sm text-text-sub-600'>{children}</p>
      <Note error={error} />
    </div>
  );
}

/** A currency picker drawn as one roomy card: mark, name and the business's balance. */
function Picker({ label, value, onChange }: { label: string; value: Code; onChange: (code: Code) => void }) {
  const { balances } = useStore();
  const id = React.useId();
  return (
    <div>
      <label htmlFor={id} className='mb-2 block text-label-sm'>{label}</label>
      <Select.Root value={value} onValueChange={(v) => onChange(v as Code)}>
        <Select.Trigger id={id} className='h-auto min-h-[68px] px-4'>
          <span className='flex items-center gap-3 text-left'>
            <CurrencyMark code={value} />
            <span>
              <span className='block text-label-md'>{CURRENCIES[value].name}</span>
              <span className='block text-paragraph-sm text-text-sub-600'>Your balance {formatAsset(balances[value], value)}</span>
            </span>
          </span>
        </Select.Trigger>
        <Select.Content>
          {CODES.map((code) => (
            <Select.Item key={code} value={code}>{code} · {CURRENCIES[code].name}</Select.Item>
          ))}
        </Select.Content>
      </Select.Root>
    </div>
  );
}

function Note({ error }: { error: string }) {
  return error ? <p role='alert' className='mt-2 text-paragraph-xs text-error-base'>{error}</p> : null;
}
