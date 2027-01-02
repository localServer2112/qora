'use client';

import { usePathname } from 'next/navigation';

const NAMES: Record<string, string> = { '': 'Home', auth: 'Log in', 'get-started': 'Get started', options: 'Home', 'sub-businesses': 'Sub-businesses' };

/** Names the browser tab after the page, so several open tabs can be told apart. */
export function PageTitle() {
  const segment = usePathname().split('/')[1] ?? '';
  const name = NAMES[segment] ?? segment.charAt(0).toUpperCase() + segment.slice(1).replace('-', ' ');
  return <title>{`${name} · BitQora Business`}</title>;
}
