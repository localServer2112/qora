'use client';

import { RiArrowLeftLine } from '@remixicon/react';

import { Card } from '@/components/card';
import { PillButton } from '@/components/pill-button';

export function SectionView({ title }: { title: string }) {
  return (
    <>
      <h1 className='mb-6 mt-4 text-title-h4'>{title}</h1>
      <Card className='flex flex-col items-start gap-4'>
        <p className='text-text-sub-600'>This page has not been redesigned yet.</p>
        <PillButton href='/' icon={RiArrowLeftLine}>Back to Home</PillButton>
      </Card>
    </>
  );
}
