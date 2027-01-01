'use client';

import * as React from 'react';
import { RiAddLine, RiDownloadLine } from '@remixicon/react';

import { Field } from '@/components/flow-screen';
import { PageHeader } from '@/components/page-header';
import { PillButton } from '@/components/pill-button';
import * as Checkbox from '@/components/ui/checkbox';
import * as Input from '@/components/ui/input';
import * as LinkButton from '@/components/ui/link-button';
import * as Modal from '@/components/ui/modal';
import * as Select from '@/components/ui/select';
import * as Table from '@/components/ui/table';
import { PARENT, ROLES } from '@/lib/data';
import { exportCsv } from '@/lib/export';
import { useStore } from '@/lib/store';

const CELL = 'h-16 border-b border-stroke-soft-200';

export default function SubBusinessesPage() {
  const { businesses, members, transactions, saveMember, notify } = useStore();
  const [creating, setCreating] = React.useState(false);
  const [previewEmail, setPreviewEmail] = React.useState(members[0].email);
  const preview = members.find((m) => m.email === previewEmail) ?? members[0];

  const toggleAccess = (email: string, id: string) => {
    const m = members.find((x) => x.email === email)!;
    saveMember({ ...m, access: m.access.includes(id) ? m.access.filter((x) => x !== id) : [...m.access, id] }, 'Access updated.');
  };

  return (
    <>
      <PageHeader title='Sub-businesses' description='Manage branches, offices and locations under one parent business.'>
        <PillButton icon={RiDownloadLine} onClick={() => exportCsv('bitqora-businesses.csv', [['Name', 'Location', 'Type'], ...businesses.map((b) => [b.name, b.location ?? '', b.id === PARENT.id ? 'Parent business' : 'Sub-business'])])}>
          Export
        </PillButton>
        <PillButton primary icon={RiAddLine} onClick={() => setCreating(true)}>Create sub-business</PillButton>
      </PageHeader>
      <p className='mb-4 text-text-sub-600'>Each sub-business has its own balances, invoices, payments and activity. Funds are never copied from the parent account.</p>

      <ul>
        {businesses.map((b) => (
          <li key={b.id} className='flex flex-wrap items-center gap-3 border-b border-stroke-soft-200 py-4'>
            <div className='grow basis-48'>
              <p className='text-label-md'>{b.name}</p>
              <p className='text-text-sub-600'>
                {b.id === PARENT.id ? `Parent business · ${transactions.length} transactions` : `${b.location} · 0 transactions`}
              </p>
            </div>
            {b.id === PARENT.id ? (
              <PillButton href='/'>Open dashboard</PillButton>
            ) : (
              <PillButton onClick={() => notify('Separate sub-business dashboards are not built in this prototype.')}>Open dashboard</PillButton>
            )}
          </li>
        ))}
      </ul>

      <h2 className='mt-10 text-label-lg'>Team access by business</h2>
      <p className='mb-3 text-text-sub-600'>Preview permissions · server enforcement required for live accounts</p>
      <Table.Root>
        <Table.Header>
          <Table.Row>
            <Table.Head>Team member</Table.Head>
            {businesses.map((b) => <Table.Head key={b.id} className='text-center'>{b.name}</Table.Head>)}
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {members.map((m) => (
            <Table.Row key={m.email}>
              <Table.Cell className={CELL}>
                <span className='block py-2'>
                  {m.name}
                  <span className='block text-paragraph-xs text-text-sub-600'>{m.role === 'Owner' ? 'Owner · all businesses' : `${m.role} · ${m.status}`}</span>
                </span>
              </Table.Cell>
              {businesses.map((b) => (
                <Table.Cell key={b.id} className={`${CELL} text-center`}>
                  <span className='inline-flex'>
                    <Checkbox.Root
                      aria-label={`${m.name} can access ${b.name}`}
                      disabled={m.role === 'Owner'}
                      checked={m.role === 'Owner' || m.access.includes(b.id)}
                      onCheckedChange={() => toggleAccess(m.email, b.id)}
                    />
                  </span>
                </Table.Cell>
              ))}
            </Table.Row>
          ))}
        </Table.Body>
      </Table.Root>

      <h2 className='mt-10 text-label-lg'>Preview team access</h2>
      <p className='mb-3 text-text-sub-600'>Test assigned scopes and read-only roles using sample users. This is not production log-in.</p>
      <div className='max-w-sm'>
        <Select.Root value={preview.email} onValueChange={setPreviewEmail}>
          <Select.Trigger aria-label='Preview as'><Select.Value /></Select.Trigger>
          <Select.Content>
            {members.map((m) => <Select.Item key={m.email} value={m.email}>{m.name} — {m.role}</Select.Item>)}
          </Select.Content>
        </Select.Root>
      </div>
      <p className='mt-3' role='status'>
        {preview.role === 'Owner' ? 'Full access to all businesses.' : `${ROLES.find((r) => r.role === preview.role)!.can} Access: ${businesses.filter((b) => preview.access.includes(b.id)).map((b) => b.name).join(', ') || 'no businesses'}.`}
      </p>

      {creating && <CreateDialog onClose={() => setCreating(false)} />}
    </>
  );
}

function CreateDialog({ onClose }: { onClose: () => void }) {
  const { addBusiness } = useStore();
  const [name, setName] = React.useState('');
  const [location, setLocation] = React.useState('');
  const [submitted, setSubmitted] = React.useState(false);

  const create = (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (!name.trim() || !location.trim()) return;
    addBusiness(name.trim(), location.trim());
    onClose();
  };

  return (
    <Modal.Root open onOpenChange={(open) => !open && onClose()}>
      <Modal.Content className='max-w-[440px]'>
        <form onSubmit={create} noValidate>
          <Modal.Header title='Create a sub-business' description='Set up a branch, office or location under Acme Studio.' />
          <Modal.Body className='flex flex-col gap-4'>
            <LinkButton.Root variant='primary' type='button' className='self-start' onClick={() => { setName('Demo Lagos Branch'); setLocation('Lagos, Nigeria'); }}>
              Fill sample data
            </LinkButton.Root>
            <Field label='Sub-business name' htmlFor='business-name' error={submitted && !name.trim() ? 'Enter a name.' : ''}>
              <Input.Root><Input.Wrapper>
                <Input.Input id='business-name' maxLength={60} placeholder='e.g. Acme Shanghai' value={name} onChange={(e) => setName(e.target.value)} />
              </Input.Wrapper></Input.Root>
            </Field>
            <Field label='Location' htmlFor='business-location' error={submitted && !location.trim() ? 'Enter the city and country.' : ''}>
              <Input.Root><Input.Wrapper>
                <Input.Input id='business-location' maxLength={80} placeholder='City, country' value={location} onChange={(e) => setLocation(e.target.value)} />
              </Input.Wrapper></Input.Root>
            </Field>
          </Modal.Body>
          <Modal.Footer className='justify-end'>
            <PillButton onClick={onClose}>Cancel</PillButton>
            <PillButton primary type='submit'>Create sub-business</PillButton>
          </Modal.Footer>
        </form>
      </Modal.Content>
    </Modal.Root>
  );
}
