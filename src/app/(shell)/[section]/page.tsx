import { notFound } from 'next/navigation';

import { SectionView } from '@/components/section-view';

const TITLES: Record<string, string> = { help: 'Help & support' };

export const generateStaticParams = () => Object.keys(TITLES).map((section) => ({ section }));

export default async function SectionPage({ params }: PageProps<'/[section]'>) {
  const { section } = await params;
  if (!Object.hasOwn(TITLES, section)) notFound();
  return <SectionView title={TITLES[section]} />;
}
