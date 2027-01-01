'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { RiArrowRightSLine, RiBriefcaseLine, RiUserShared2Line } from '@remixicon/react';

import { EmailField, isEmail, PasswordField } from '@/components/auth-fields';
import { AuthFrame } from '@/components/auth-frame';
import { PillButton } from '@/components/pill-button';
import { useStore } from '@/lib/store';

const WORKSPACES = [
  { id: 'business', icon: RiBriefcaseLine, name: 'Business', about: 'Invoice customers, manage wallets and pay your team.' },
  { id: 'agent', icon: RiUserShared2Line, name: 'Agent', about: 'Refer businesses and track your commissions.' },
];

export default function GetStartedPage() {
  const router = useRouter();
  const { setAccount } = useStore();
  const [chosen, setChosen] = React.useState(false);
  const [agentNote, setAgentNote] = React.useState(false);
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [submitted, setSubmitted] = React.useState(false);

  const errors = {
    email: isEmail(email) ? '' : 'Enter a valid email address.',
    password: password.length >= 8 ? '' : 'Use at least 8 characters.',
  };

  const create = (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (errors.email || errors.password) return;
    setAccount({ email: email.trim().toLowerCase(), password });
    router.push('/verification');
  };

  return (
    <AuthFrame
      title={chosen ? 'Create your account' : 'Choose your workspace'}
      prompt='Already have an account?'
      link={{ label: 'Log in', href: '/auth' }}
      below={<p className='text-text-sub-600'>Secure business and partner onboarding.</p>}
    >
      <p className='mt-2 text-text-sub-600'>
        {chosen ? 'This preview opens the Acme Studio sample workspace.' : 'Business and agent workspaces use the same preview account — pick where to begin.'}
      </p>
      {chosen ? (
        <form onSubmit={create} noValidate className='mt-5 flex flex-col gap-3'>
          <EmailField value={email} onChange={setEmail} error={submitted ? errors.email : ''} />
          <PasswordField placeholder='At least 8 characters' autoComplete='new-password' value={password} onChange={setPassword} error={submitted ? errors.password : ''} />
          <div className='mt-2 flex flex-col gap-2'>
            <PillButton primary type='submit' className='w-full justify-center rounded-xl'>Create account</PillButton>
            <PillButton className='w-full justify-center rounded-xl' onClick={() => setChosen(false)}>Back</PillButton>
          </div>
        </form>
      ) : (
        <>
          <ul className='mt-3'>
            {WORKSPACES.map(({ id, icon: Icon, name, about }) => (
              <li key={id} className='border-b border-stroke-soft-200'>
                <button
                  type='button'
                  onClick={() => (id === 'business' ? setChosen(true) : setAgentNote(true))}
                  className='flex w-full items-center gap-4 rounded-lg py-5 text-left outline-none hover:bg-bg-weak-50 focus-visible:shadow-button-important-focus'
                >
                  <span className='flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-alpha-10 text-primary-base'>
                    <Icon aria-hidden className='size-5' />
                  </span>
                  <span className='flex-1'>
                    <span className='block text-label-md'>{name}</span>
                    <span className='block text-text-sub-600'>{about}</span>
                  </span>
                  <RiArrowRightSLine aria-hidden className='size-5 text-text-soft-400' />
                </button>
              </li>
            ))}
          </ul>
          <p role='status' className='mt-3 text-text-sub-600'>{agentNote ? 'The agent workspace is not built in this prototype.' : ''}</p>
        </>
      )}
    </AuthFrame>
  );
}
