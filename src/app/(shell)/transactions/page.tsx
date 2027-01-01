import { TransactionsView } from './view';

export default async function TransactionsPage({ searchParams }: PageProps<'/transactions'>) {
  const { asset } = await searchParams;
  return <TransactionsView key={String(asset)} asset={typeof asset === 'string' ? asset : 'all'} />;
}
