'use client';

import * as React from 'react';

import { CurrencyMark } from '@/components/currency-mark';
import { parseAmount, toAmount } from '@/components/flow-screen';
import * as Checkbox from '@/components/ui/checkbox';
import * as Input from '@/components/ui/input';
import { CODES, CURRENCIES, formatAsset, toUsd, type Code } from '@/lib/data';
import { useStore } from '@/lib/store';

/** One business payment, funded from one or more wallets. The Send page and the Move money panel share it. */
export function usePayment() {
  const { balances, record } = useStore();
  const [beneficiary, setBeneficiary] = React.useState('');
  const [currency, setCurrency] = React.useState<Code>('USD');
  const [amount, setAmount] = React.useState('');
  const [caps, setCaps] = React.useState<Partial<Record<Code, string>>>({ USDT: String(balances.USDT) });

  const value = parseAmount(amount);
  const selected = CODES.filter((code) => caps[code] !== undefined);
  const usable = (code: Code) => Math.min(parseAmount(caps[code]!), balances[code]);

  // Take only what is needed, wallet by wallet, in the order shown.
  let remaining = toUsd(value, currency);
  const funding: { code: Code; take: number }[] = [];
  for (const code of selected) {
    if (remaining <= 0) break;
    const take = Math.min(usable(code), remaining / CURRENCIES[code].usd);
    if (take > 0) funding.push({ code, take });
    remaining -= toUsd(take, code);
  }

  // What the selected wallets can pay in the payout currency, rounded down so it is always covered.
  const places = currency === 'BTC' || currency === 'ETH' ? 1e6 : 100;
  const available = Math.floor((selected.reduce((sum, code) => sum + toUsd(usable(code), code), 0) / CURRENCIES[currency].usd) * places) / places;

  const errors = {
    beneficiary: beneficiary.trim() ? '' : 'Enter the beneficiary details.',
    amount: value ? '' : 'Enter an amount above zero.',
    funding: value && remaining > 0.005 ? 'The selected wallets do not cover this amount.' : '',
  };

  const send = () => {
    // A payment drawn from several wallets has no single source asset, so record it in the payout currency.
    const [first] = funding;
    const paid = funding.length === 1 ? { amount: first.take, asset: first.code } : { amount: value, asset: currency };
    record(
      { party: beneficiary.trim().split(/[\n,]/)[0].slice(0, 40), kind: 'Sent', ...paid, settled: value, settledAs: currency, status: 'Pending', funding: Object.fromEntries(funding.map(({ code, take }) => [code, take])), beneficiary: beneficiary.trim() },
      Object.fromEntries(funding.map(({ code, take }) => [code, -take])),
      `Payment of ${formatAsset(value, currency)} is pending. No real funds moved.`,
    );
  };

  return {
    beneficiary, setBeneficiary, currency, setCurrency, amount, setAmount, caps,
    value, selected, funding, available, errors,
    valid: !errors.beneficiary && !errors.amount && !errors.funding,
    toggle: (code: Code) =>
      setCaps(({ [code]: current, ...rest }) => (current === undefined ? { ...rest, [code]: String(balances[code]) } : rest)),
    setCap: (code: Code, cap: string) => setCaps((c) => ({ ...c, [code]: cap })),
    summary: [
      ['Recipient gets', formatAsset(value, currency)],
      ['Beneficiary', beneficiary],
      ['Payout method', 'Bank transfer'],
      ...funding.map(({ code, take }): [string, string] => [`From ${code}`, formatAsset(take, code)]),
    ] as [string, string][],
    send,
  };
}

/** Every funded wallet with a tick and an optional ceiling on what it contributes. */
export function WalletFunding({ payment }: { payment: ReturnType<typeof usePayment> }) {
  const { balances } = useStore();
  const { caps, toggle, setCap } = payment;

  return CODES.filter((code) => balances[code] > 0).map((code) => (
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
            <Input.Input aria-label={`Maximum ${code} contribution`} inputMode='decimal' value={caps[code]} onChange={(e) => setCap(code, toAmount(e.target.value))} />
          </Input.Wrapper></Input.Root>
        </div>
      )}
    </div>
  ));
}
