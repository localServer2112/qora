import { AppShell } from '@/components/app-shell';
import { MoveMoneyProvider } from '@/components/move-money';

export default function ShellLayout({ children }: { children: React.ReactNode }) {
  return (
    <MoveMoneyProvider>
      <AppShell>{children}</AppShell>
    </MoveMoneyProvider>
  );
}
