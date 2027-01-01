import Link from 'next/link';
import type { RemixiconComponentType } from '@remixicon/react';

import * as Button from '@/components/ui/button';
import { cn } from '@/utils/cn';

type Props = Omit<React.ComponentProps<typeof Button.Root>, 'variant' | 'mode'> & {
  primary?: boolean;
  icon?: RemixiconComponentType;
  href?: string;
};

/** Align UI button in Mercury's pill treatment. */
export function PillButton({ primary, icon: Icon, href, className, children, ...rest }: Props) {
  const content = (
    <>
      {Icon && <Button.Icon as={Icon} />}
      {children}
    </>
  );
  return (
    <Button.Root
      variant={primary ? 'primary' : 'neutral'}
      mode={primary ? 'filled' : 'lighter'}
      size='small'
      className={cn('gap-2.5 rounded-full px-4 max-md:h-11', className)}
      asChild={!!href}
      type={href ? undefined : 'button'}
      {...rest}
    >
      {href ? <Link href={href}>{content}</Link> : content}
    </Button.Root>
  );
}
