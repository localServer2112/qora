import { Card } from '@/components/card';

export function StatCard({ value, label, note }: { value: React.ReactNode; label: string; note: string }) {
  return (
    <Card className='p-5'>
      <p className='text-title-h5'>{value}</p>
      <p className='mt-1'>{label}</p>
      <p className='text-paragraph-xs text-text-sub-600'>{note}</p>
    </Card>
  );
}
