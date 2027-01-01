import { cn } from '@/utils/cn';

export function Card({ className, ...rest }: React.HTMLAttributes<HTMLElement>) {
  return (
    <section
      className={cn('min-w-0 rounded-2xl border border-stroke-soft-200 bg-bg-white-0 p-6 shadow-regular-xs max-md:p-4', className)}
      {...rest}
    />
  );
}
