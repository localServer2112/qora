import type { Code } from '@/lib/data';

import { ReceiveView } from './view';

const METHODS = ['request', 'crypto', 'fiat'];
const CRYPTO = ['USDT', 'USDC', 'BTC', 'ETH', 'SOL'];

export default async function ReceivePage({ searchParams }: PageProps<'/receive'>) {
  const { method, asset } = await searchParams;
  return (
    <ReceiveView
      initialMethod={METHODS.find((m) => m === method) ?? 'request'}
      asset={(CRYPTO.find((c) => c === asset) ?? 'USDT') as Code}
    />
  );
}
