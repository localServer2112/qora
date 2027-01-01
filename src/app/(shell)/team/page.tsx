'use client';

import * as React from 'react';
import { RiDownloadLine, RiMore2Line, RiUserAddLine } from '@remixicon/react';

import { ConfirmDialog } from '@/components/confirm-dialog';
import { Field } from '@/components/flow-screen';
import { PageHeader } from '@/components/page-header';
import { PillButton } from '@/components/pill-button';
import * as Avatar from '@/components/ui/avatar';
import * as Badge from '@/components/ui/badge';
import * as Checkbox from '@/components/ui/checkbox';
import * as CompactButton from '@/components/ui/compact-button';
import * as Dropdown from '@/components/ui/dropdown';
import * as Input from '@/components/ui/input';
import * as Modal from '@/components/ui/modal';
import * as Select from '@/components/ui/select';
import * as Table from '@/components/ui/table';
import { grantsFor, initials, LEVELS, PERMISSIONS, ROLES, type Member, type Role } from '@/lib/data';
import { exportCsv } from '@/lib/export';
import { useStore } from '@/lib/store';

const CELL = 'h-16 border-b border-stroke-soft-200';
const NEW: Member = { name: '', email: '', role: 'Viewer', status: 'Invited', access: ['main'], permissions: grantsFor('Viewer') };

const isCustom = (m: Member) => PERMISSIONS.some(({ id }) => m.permissions[id] !== grantsFor(m.role)[id]);
const permissionNames = (m: Member) =>
  PERMISSIONS.filter(({ id }) => m.permissions[id] !== 'none')
    .map(({ id, label }) => `${label}: ${LEVELS.find((l) => l.id === m.permissions[id])?.label}`)
    .join(', ');

export default function TeamPage() {
  const { members, businesses, saveMember, removeMember } = useStore();
  const [editing, setEditing] = React.useState<Member | null>(null);
  const [removing, setRemoving] = React.useState<Member | null>(null);

  const access = (m: Member) =>
    m.role === 'Owner' ? 'All businesses' : businesses.filter((b) => m.access.includes(b.id)).map((b) => b.name).join(', ') || 'No businesses';

  return (
    <>
      <PageHeader title='Team' description='Assign roles and manage workspace access for your team.'>
        <PillButton icon={RiDownloadLine} onClick={() => exportCsv('bitqora-team.csv', [['Name', 'Email', 'Role', 'Status', 'Access', 'Permissions'], ...members.map((m) => [m.name, m.email, m.role, m.status, access(m), permissionNames(m)])])}>
          Export
        </PillButton>
        <PillButton primary icon={RiUserAddLine} onClick={() => setEditing(NEW)}>Invite member</PillButton>
      </PageHeader>
      <p className='mb-4 text-text-sub-600'>Current role: Owner. Owners and admins can invite members and choose their permissions and which businesses they can access.</p>
      <h2 className='mb-2 text-label-lg'>People in your workspace · {members.length}</h2>

      <Table.Root>
        <Table.Header>
          <Table.Row>
            <Table.Head>Team member</Table.Head>
            <Table.Head className='max-sm:hidden'>Role</Table.Head>
            <Table.Head className='max-md:hidden'>Status</Table.Head>
            <Table.Head className='max-lg:hidden'>Access</Table.Head>
            <Table.Head className='w-12'><span className='sr-only'>Actions</span></Table.Head>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {members.map((m) => (
            <Table.Row key={m.email}>
              <Table.Cell className={CELL}>
                <span className='flex items-center gap-3'>
                  <Avatar.Root size='32' color='blue' className='max-sm:hidden'>{initials(m.name)}</Avatar.Root>
                  <span className='min-w-0 py-2'>
                    <span className='block'>{m.name}</span>
                    <span className='block break-all text-paragraph-xs text-text-sub-600'>{m.email}</span>
                    <span className='block text-paragraph-xs text-text-sub-600 md:hidden'>{m.role}{isCustom(m) && ' (custom)'} · {m.status}</span>
                  </span>
                </span>
              </Table.Cell>
              <Table.Cell className={`${CELL} max-sm:hidden`}>
                {m.role}
                {isCustom(m) && <span className='block text-paragraph-xs text-text-sub-600'>Custom permissions</span>}
              </Table.Cell>
              <Table.Cell className={`${CELL} max-md:hidden`}>
                <Badge.Root variant='light' color={m.status === 'Active' ? 'green' : 'blue'}>{m.status}</Badge.Root>
              </Table.Cell>
              <Table.Cell className={`${CELL} text-text-sub-600 max-lg:hidden`}>{access(m)}</Table.Cell>
              <Table.Cell className={CELL}>
                {m.role !== 'Owner' && (
                  <Dropdown.Root>
                    <Dropdown.Trigger asChild>
                      <CompactButton.Root variant='ghost' size='large' aria-label={`Actions for ${m.name}`}>
                        <CompactButton.Icon as={RiMore2Line} />
                      </CompactButton.Root>
                    </Dropdown.Trigger>
                    <Dropdown.Content align='end'>
                      <Dropdown.Item onSelect={() => setEditing(m)}>Edit access</Dropdown.Item>
                      {m.status === 'Invited' && (
                        <Dropdown.Item onSelect={() => saveMember({ ...m, status: 'Active' }, `${m.name} is active in Sandbox.`)}>
                          Activate in Sandbox
                        </Dropdown.Item>
                      )}
                      <Dropdown.Item onSelect={() => setRemoving(m)}>Remove</Dropdown.Item>
                    </Dropdown.Content>
                  </Dropdown.Root>
                )}
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table.Root>

      <dl className='mt-8 grid gap-4 md:grid-cols-3'>
        {ROLES.map(({ role, can }) => (
          <div key={role}>
            <dt className='text-label-sm'>{role}</dt>
            <dd className='text-text-sub-600'>{can}</dd>
          </div>
        ))}
      </dl>

      {editing && <MemberDialog member={editing} onClose={() => setEditing(null)} />}
      <ConfirmDialog
        open={!!removing}
        title={`Remove ${removing?.name}?`}
        description='They lose access to this workspace.'
        confirm='Remove'
        onConfirm={() => removing && removeMember(removing.email)}
        onClose={() => setRemoving(null)}
      />
    </>
  );
}

function MemberDialog({ member, onClose }: { member: Member; onClose: () => void }) {
  const { members, businesses, saveMember } = useStore();
  const inviting = !member.email;
  const [draft, setDraft] = React.useState(member);
  const [submitted, setSubmitted] = React.useState(false);

  const email = draft.email.trim().toLowerCase();
  const errors = {
    name: draft.name.trim() ? '' : 'Enter their name.',
    email: !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? 'Enter a valid email address.'
      : inviting && members.some((m) => m.email === email) ? 'That person is already in the workspace.' : '',
  };

  const save = (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (errors.name || errors.email) return;
    saveMember(
      { ...draft, name: draft.name.trim(), email },
      inviting ? `${draft.name.trim()} added as invited. No email is sent from this prototype.` : 'Access updated.',
    );
    onClose();
  };

  return (
    <Modal.Root open onOpenChange={(open) => !open && onClose()}>
      <Modal.Content className='max-w-[480px]' aria-describedby={undefined}>
        <form onSubmit={save} noValidate>
          <Modal.Header>
            <Modal.Title>{inviting ? 'Invite member' : `Edit access for ${member.name}`}</Modal.Title>
          </Modal.Header>
          <Modal.Body className='flex max-h-[65vh] flex-col gap-4 overflow-y-auto'>
            {inviting && (
              <>
                <Field label='Name' htmlFor='member-name' error={submitted ? errors.name : ''}>
                  <Input.Root><Input.Wrapper>
                    <Input.Input id='member-name' maxLength={80} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
                  </Input.Wrapper></Input.Root>
                </Field>
                <Field label='Email address' htmlFor='member-email' error={submitted ? errors.email : ''}>
                  <Input.Root><Input.Wrapper>
                    <Input.Input id='member-email' type='email' maxLength={120} value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} />
                  </Input.Wrapper></Input.Root>
                </Field>
              </>
            )}
            <Field label='Role' htmlFor='member-role'>
              <Select.Root value={draft.role} onValueChange={(role) => setDraft({ ...draft, role: role as Role, permissions: grantsFor(role as Role) })}>
                <Select.Trigger id='member-role'><Select.Value /></Select.Trigger>
                <Select.Content>
                  {ROLES.map(({ role }) => <Select.Item key={role} value={role}>{role}</Select.Item>)}
                </Select.Content>
              </Select.Root>
              <p className='text-paragraph-xs text-text-sub-600'>{ROLES.find((r) => r.role === draft.role)?.can}</p>
            </Field>
            <fieldset>
              <legend className='text-label-sm'>Permissions</legend>
              <p className='mb-1 text-paragraph-xs text-text-sub-600'>
                {isCustom(draft) ? `Changed from the ${draft.role} defaults.` : `Set by the ${draft.role} role. Change any of them.`}
              </p>
              {PERMISSIONS.map(({ id, label }) => (
                <div key={id} role='radiogroup' aria-label={label} className='flex items-center justify-between gap-3 py-1'>
                  <span aria-hidden>{label}</span>
                  <span className='flex shrink-0 rounded-10 bg-bg-weak-50 p-0.5'>
                    {LEVELS.map((level) => (
                      <label key={level.id} className='cursor-pointer rounded-lg px-3 py-1 text-label-xs text-text-sub-600 has-[:checked]:bg-bg-white-0 has-[:checked]:text-text-strong-950 has-[:checked]:shadow-toggle-switch has-[:disabled]:cursor-not-allowed has-[:disabled]:text-text-disabled-300 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary-base'>
                        <input
                          type='radio'
                          name={`permission-${id}`}
                          className='sr-only'
                          checked={draft.permissions[id] === level.id}
                          // Everyone in the workspace can at least see balances.
                          disabled={id === 'wallets' && level.id === 'none'}
                          onChange={() => setDraft({ ...draft, permissions: { ...draft.permissions, [id]: level.id } })}
                        />
                        {level.label}
                      </label>
                    ))}
                  </span>
                </div>
              ))}
            </fieldset>
            <fieldset>
              <legend className='mb-1 text-label-sm'>Businesses they can access</legend>
              {businesses.map((b) => (
                <label key={b.id} className='flex cursor-pointer items-center gap-2.5 py-1.5'>
                  <Checkbox.Root
                    checked={draft.access.includes(b.id)}
                    onCheckedChange={() => setDraft({ ...draft, access: draft.access.includes(b.id) ? draft.access.filter((id) => id !== b.id) : [...draft.access, b.id] })}
                  />
                  {b.name}
                </label>
              ))}
            </fieldset>
          </Modal.Body>
          <Modal.Footer className='justify-end'>
            <PillButton onClick={onClose}>Cancel</PillButton>
            <PillButton primary type='submit'>{inviting ? 'Send invite' : 'Save access'}</PillButton>
          </Modal.Footer>
        </form>
      </Modal.Content>
    </Modal.Root>
  );
}
