'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  RiArrowLeftDownLine, RiArrowLeftRightLine, RiArrowRightUpLine, RiDownloadLine, RiMore2Line,
  RiSettings3Line, RiStarFill,
} from '@remixicon/react';

import { CurrencyMark } from '@/components/currency-mark';
import { FilterSelect } from '@/components/filter-select';
import { Money } from '@/components/money';
import { useMoveMoney } from '@/components/move-money';
import { PageHeader } from '@/components/page-header';
import { PillButton } from '@/components/pill-button';
import { TransactionsTable } from '@/components/transactions-table';
import * as Checkbox from '@/components/ui/checkbox';
import * as CompactButton from '@/components/ui/compact-button';
import * as Dropdown from '@/components/ui/dropdown';
import * as Modal from '@/components/ui/modal';
import * as SegmentedControl from '@/components/ui/segmented-control';
import * as Table from '@/components/ui/table';
import { CODES, CURRENCIES, formatAsset, pendingUsd, toUsd, type Code } from '@/lib/data';
import { exportCsv } from '@/lib/export';
import { useStore } from '@/lib/store';

import { Allocation } from '../options/c/allocation';
import '../options/c/bento.css';

const FIAT: Code[] = ['NGN', 'USD', 'CNY', 'EUR', 'GBP'];
const category = (code: Code) => (FIAT.includes(code) ? 'Fiat' : code === 'USDT' || code === 'USDC' ? 'Stablecoin' : 'Crypto');
type Kind = 'Crypto' | 'Fiat';
const CELL = 'h-14 border-b border-stroke-soft-200';

export default function WalletsPage() {
  const { balances, transactions, preferred, togglePreferred, hiddenWallets, toggleWallet } = useStore();
  const [managing, setManaging] = React.useState(false);
  const [asset, setAsset] = React.useState('all');
  // Stablecoins count as crypto.
  const move = useMoveMoney();
  const [kind, setKind] = React.useState<Kind>('Crypto');

  const total = CODES.reduce((sum, code) => sum + toUsd(balances[code], code), 0);
  // A wallet holding funds is always shown.
  const shown = CODES.filter((code) => balances[code] > 0 || !hiddenWallets.includes(code));
  const empty = CODES.filter((code) => !balances[code]);
  const activity = transactions.filter((t) => asset === 'all' || t.asset === asset || t.settledAs === asset);

  const viewActivity = (code: Code) => {
    setAsset(code);
    document.getElementById('activity')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <PageHeader title='Wallets' description='Manage crypto and fiat balances.'>
        <PillButton primary icon={RiArrowRightUpLine} onClick={() => move?.('send')}>Send</PillButton>
        <PillButton icon={RiArrowLeftDownLine} onClick={() => move?.('receive')}>Receive</PillButton>
        <PillButton icon={RiArrowLeftRightLine} href='/convert'>Convert</PillButton>
      </PageHeader>

      <section aria-label='Portfolio' className='bento-c grid gap-6 rounded-3xl border border-stroke-soft-200 p-6 md:grid-cols-[minmax(0,13rem)_minmax(0,1fr)] max-md:p-4'>
        <dl className='space-y-5'>
          {[
            { label: 'Available portfolio', value: total },
            { label: 'Pending funds', value: pendingUsd(transactions) },
          ].map(({ label, value }) => (
            <div key={label}>
              <dt className='text-label-sm'>{label}</dt>
              <dd className='mt-1 text-title-h5'><Money value={value} /></dd>
            </div>
          ))}
        </dl>
        <div className='flex min-w-0 flex-col'>
          <Allocation balances={balances} hidden={false} onSelect={viewActivity} />
          {empty.length > 0 && <p className='mt-4 text-paragraph-xs text-text-sub-600'>Empty: {empty.join(', ')}</p>}
        </div>
      </section>

      <div className='mb-2 mt-9 flex flex-wrap items-center gap-2.5'>
        <h2 className='sr-only'>Business wallets</h2>
        <SegmentedControl.Root value={kind} onValueChange={(v) => setKind(v as Kind)} className='mr-auto w-40'>
          <SegmentedControl.List aria-label='Wallet type' className='rounded-full bg-bg-weak-50' floatingBgClassName='rounded-full'>
            {(['Crypto', 'Fiat'] as const).map((k) => (
              <SegmentedControl.Trigger key={k} value={k} className='rounded-full'>{k}</SegmentedControl.Trigger>
            ))}
          </SegmentedControl.List>
        </SegmentedControl.Root>
        <PillButton icon={RiSettings3Line} onClick={() => setManaging(true)}>Manage wallets</PillButton>
        <PillButton
          icon={RiDownloadLine}
          onClick={() => exportCsv('bitqora-wallets.csv', [['Asset', 'Name', 'Balance', 'USD value'], ...shown.map((c) => [c, CURRENCIES[c].name, balances[c], toUsd(balances[c], c).toFixed(2)])])}
        >
          Export
        </PillButton>
      </div>

      <Table.Root>
        <Table.Header>
          <Table.Row>
            <Table.Head>Wallet</Table.Head>
            <Table.Head className='text-right max-sm:hidden'>Balance</Table.Head>
            <Table.Head className='text-right'>USD value</Table.Head>
            <Table.Head className='w-12'><span className='sr-only'>Actions</span></Table.Head>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {shown.filter((code) => FIAT.includes(code) === (kind === 'Fiat')).map((code) => (
            <Table.Row key={code}>
              <Table.Cell className={CELL}>
                <span className='flex items-center gap-3'>
                  <span className='max-sm:hidden'><CurrencyMark code={code} /></span>
                  <span>
                    <span className='flex items-center gap-1.5'>
                      {CURRENCIES[code].name}
                      {preferred === code && <RiStarFill className='size-3.5 text-warning-base' aria-label='Preferred wallet' />}
                    </span>
                    <span className='block text-paragraph-xs text-text-sub-600'>
                      <span className='sm:hidden'>{formatAsset(balances[code], code)}</span>
                      <span className='max-sm:hidden'>{code} · {category(code)}</span>
                    </span>
                  </span>
                </span>
              </Table.Cell>
              <Table.Cell className={`${CELL} whitespace-nowrap text-right tabular-nums text-text-sub-600 max-sm:hidden`}>{formatAsset(balances[code], code)}</Table.Cell>
              <Table.Cell className={`${CELL} text-right`}><Money value={toUsd(balances[code], code)} /></Table.Cell>
              <Table.Cell className={CELL}>
                <Dropdown.Root>
                  <Dropdown.Trigger asChild>
                    <CompactButton.Root variant='ghost' size='large' aria-label={`${code} actions`}>
                      <CompactButton.Icon as={RiMore2Line} />
                    </CompactButton.Root>
                  </Dropdown.Trigger>
                  <Dropdown.Content align='end'>
                    <Dropdown.Item asChild>
                      <Link href={`/receive?method=${FIAT.includes(code) ? 'fiat' : 'crypto'}&asset=${code}`}>
                        {FIAT.includes(code) ? 'Deposit details' : 'Deposit address'}
                      </Link>
                    </Dropdown.Item>
                    <Dropdown.Item onSelect={() => viewActivity(code)}>View activity</Dropdown.Item>
                    <Dropdown.Item onSelect={() => togglePreferred(code)}>
                      {preferred === code ? 'Remove preferred' : 'Mark as preferred'}
                    </Dropdown.Item>
                  </Dropdown.Content>
                </Dropdown.Root>
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table.Root>

      <div id='activity' className='mb-2 mt-9 flex scroll-mt-4 items-center gap-3'>
        <h2 className='mr-auto text-label-lg'>Wallet activity</h2>
        <FilterSelect label='Asset' value={asset} onChange={setAsset} options={[['all', 'All assets'], ...CODES.map((c): [string, string] => [c, c])]} />
      </div>
      <TransactionsTable rows={activity} />

      <Modal.Root open={managing} onOpenChange={setManaging}>
        <Modal.Content className='max-w-[440px]'>
          <Modal.Header title='Choose your wallets' description='Select the currencies you want to display. Wallets with funds stay visible. Adding a wallet does not create a bank account.' />
          <Modal.Body className='max-h-[50vh] overflow-y-auto'>
            {CODES.map((code) => (
              <label key={code} className='flex cursor-pointer items-center gap-3 py-2'>
                <CurrencyMark code={code} />
                <span>
                  <span className='block'>{code} · {CURRENCIES[code].name}</span>
                  {balances[code] > 0 && <span className='block text-paragraph-xs text-text-sub-600'>Has funds · always shown</span>}
                </span>
                <Checkbox.Root className='ml-auto' disabled={balances[code] > 0} checked={shown.includes(code)} onCheckedChange={() => toggleWallet(code)} />
              </label>
            ))}
          </Modal.Body>
          <Modal.Footer>
            <p className='text-paragraph-xs text-text-sub-600'>You can add hidden wallets here anytime.</p>
            <PillButton primary onClick={() => setManaging(false)}>Done</PillButton>
          </Modal.Footer>
        </Modal.Content>
      </Modal.Root>

    </>
  );
}
