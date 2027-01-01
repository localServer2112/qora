'use client';

import * as React from 'react';
import { RiDownloadLine } from '@remixicon/react';

import { ConfirmDialog } from '@/components/confirm-dialog';
import { PageHeader } from '@/components/page-header';
import { PillButton } from '@/components/pill-button';
import { SettingRow } from '@/components/setting-row';
import * as Switch from '@/components/ui/switch';
import { exportCsv } from '@/lib/export';
import { useStore } from '@/lib/store';

export default function SettingsPage() {
  const { dark, toggleTheme, notifications, setNotifications, settlement, resetDemo, notify } = useStore();
  const [confirming, setConfirming] = React.useState(false);
  const notBuilt = () => notify('Agent registration and the agent dashboard are not built in this prototype.');

  return (
    <>
      <PageHeader title='Settings' description='Manage your business profile and workspace preferences.'>
        <PillButton
          icon={RiDownloadLine}
          onClick={() => exportCsv('bitqora-settings.csv', [['Setting', 'Value'], ['Dark theme', dark ? 'On' : 'Off'], ['Payment notifications', notifications ? 'On' : 'Off'], ['Settlement preference', settlement === 'original' ? 'Original asset' : settlement]])}
        >
          Export
        </PillButton>
      </PageHeader>

      <h2 className='mt-8 text-label-lg'>Business Agent Programme</h2>
      <p className='mt-1 text-text-sub-600'>Refer other businesses to BitQora and earn automated commissions on their eligible Crypto-to-Fiat transactions.</p>
      <SettingRow title='Become a BitQora Business Agent' description='Requires separate agent registration, KYC, and face-liveness verification before approval.'>
        <PillButton primary onClick={notBuilt}>Register as an agent</PillButton>
        <PillButton onClick={notBuilt}>Agent Dashboard</PillButton>
      </SettingRow>

      <h2 className='mt-10 text-label-lg'>Workspace preferences</h2>
      <SettingRow title='Dark theme'>
        <Switch.Root aria-label='Dark theme' checked={dark} onCheckedChange={toggleTheme} />
      </SettingRow>
      <SettingRow title='Payment notifications' description='Display sample payment notifications in this workspace.'>
        <Switch.Root aria-label='Payment notifications' checked={notifications} onCheckedChange={setNotifications} />
      </SettingRow>
      <SettingRow title='Reset demo workspace' description='Restore sample balances, transactions, invoices, and team members.'>
        <PillButton onClick={() => setConfirming(true)}>Reset demo</PillButton>
      </SettingRow>

      <ConfirmDialog
        open={confirming}
        title='Reset demo workspace?'
        description='Everything you added or changed in this session is replaced with the sample data. This cannot be undone.'
        confirm='Reset demo'
        onConfirm={resetDemo}
        onClose={() => setConfirming(false)}
      />
    </>
  );
}
