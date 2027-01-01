import type { Metadata } from 'next';
import { Inter, Inter_Tight } from 'next/font/google';

import { StoreProvider } from '@/lib/store';
import { cn } from '@/utils/cn';

import './globals.css';
import './brand.css';

// Inter Display is Inter at its largest optical size, hence the opsz axis.
const inter = Inter({ subsets: ['latin'], axes: ['opsz'], variable: '--font-inter' });
const interTight = Inter_Tight({ subsets: ['latin'], variable: '--font-inter-tight' });

export const metadata: Metadata = { title: 'BitQora Business' };

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang='en' className={cn(inter.variable, interTight.variable, 'antialiased')} suppressHydrationWarning>
      <body className='bg-bg-white-0 text-paragraph-sm text-text-strong-950'>
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
