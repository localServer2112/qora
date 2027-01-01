'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';

import { EmailField, isEmail, PasswordField } from '@/components/auth-fields';
import { Field } from '@/components/flow-screen';
import { AuthFrame } from '@/components/auth-frame';
import { PillButton } from '@/components/pill-button';
import * as Checkbox from '@/components/ui/checkbox';
import * as Input from '@/components/ui/input';
import * as LinkButton from '@/components/ui/link-button';
import { SAMPLE_LOGIN, STAFF } from '@/lib/data';
import { useStore } from '@/lib/store';

type Mode = 'sign-in' | 'reset' | 'staff';

const SUBMIT = 'w-full justify-center rounded-xl';

export default function AuthPage() {
  const [mode, setMode] = React.useState<Mode>('sign-in');
  const title = { 'sign-in': 'Log in to BitQora', reset: 'Reset your password', staff: 'Staff preview' }[mode];

  return (
    <AuthFrame
      title={title}
      prompt='Don’t have an account?'
      link={{ label: 'Create an account', href: '/get-started' }}
      below={
        <p className='flex flex-wrap justify-center gap-x-2 text-text-sub-600'>
          <span>Protected by BitQora security.</span>
          <LinkButton.Root variant='primary' onClick={() => setMode(mode === 'staff' ? 'sign-in' : 'staff')}>
            {mode === 'staff' ? 'Customer log in' : 'Staff access'}
          </LinkButton.Root>
        </p>
      }
    >
      {mode === 'sign-in' && <SignIn onReset={() => setMode('reset')} />}
      {mode === 'reset' && <Reset onDone={() => setMode('sign-in')} />}
      {mode === 'staff' && <Staff />}
    </AuthFrame>
  );
}

function SignIn({ onReset }: { onReset: () => void }) {
  const router = useRouter();
  const { account, notify } = useStore();
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [keep, setKeep] = React.useState(false);
  const [filled, setFilled] = React.useState(false);
  const [error, setError] = React.useState('');

  const signIn = (event: React.FormEvent) => {
    event.preventDefault();
    const ok = [SAMPLE_LOGIN, account].some((a) => a && a.email === email.trim().toLowerCase() && a.password === password);
    if (!ok) return setError('Email or password is incorrect.');
    notify('');
    router.push('/');
  };

  return (
    <form onSubmit={signIn} noValidate className='mt-6 flex flex-col gap-3'>
      <EmailField value={email} onChange={(v) => { setEmail(v); setError(''); }} />
      <PasswordField placeholder='••••••••••' autoComplete='current-password' value={password} onChange={(v) => { setPassword(v); setError(''); }} />
      <div className='mt-2 flex flex-wrap items-center justify-between gap-2'>
        <label className='flex cursor-pointer items-center gap-2'>
          <Checkbox.Root checked={keep} onCheckedChange={(v) => setKeep(v === true)} />
          Keep me logged in
        </label>
        <LinkButton.Root variant='gray' type='button' underline onClick={onReset}>Forgot password?</LinkButton.Root>
      </div>
      <PillButton primary type='submit' className={SUBMIT}>Log in</PillButton>
      <p role='status' className={error ? 'text-error-base' : 'text-text-sub-600'}>
        {error || (filled ? 'Demo credentials filled. Select Log in to open the sample workspace.' : '')}
      </p>
      <LinkButton.Root
        variant='primary' type='button' className='self-center'
        onClick={() => { setEmail(SAMPLE_LOGIN.email); setPassword(SAMPLE_LOGIN.password); setFilled(true); setError(''); }}
      >
        Fill sample data
      </LinkButton.Root>
    </form>
  );
}

function Reset({ onDone }: { onDone: () => void }) {
  const { setAccount, notify } = useStore();
  const [email, setEmail] = React.useState('');
  const [code, setCode] = React.useState('');
  const [entered, setEntered] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [submitted, setSubmitted] = React.useState(false);

  const errors = {
    email: isEmail(email) ? '' : 'Enter a valid email address.',
    code: entered.trim() === code ? '' : 'That code does not match.',
    password: password.length >= 8 ? '' : 'Use at least 8 characters.',
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (!code) {
      if (errors.email) return;
      setCode(String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000)));
      return setSubmitted(false);
    }
    if (errors.code || errors.password) return;
    setAccount({ email: email.trim().toLowerCase(), password });
    notify('');
    onDone();
  };

  return (
    <form onSubmit={submit} noValidate className='mt-6 flex flex-col gap-3'>
      <p className='text-text-sub-600'>We’ll generate a preview reset code—no real email is sent.</p>
      {!code ? (
        <EmailField value={email} onChange={setEmail} error={submitted ? errors.email : ''} />
      ) : (
        <>
          <p role='status' className='rounded-xl bg-bg-weak-50 p-4'>
            Preview reset code for {email.trim()}: <span className='text-label-md tabular-nums'>{code}</span>
          </p>
          <Field label='Reset code' htmlFor='code' error={submitted ? errors.code : ''}>
            <Input.Root><Input.Wrapper>
              <Input.Input id='code' inputMode='numeric' autoComplete='one-time-code' maxLength={6} value={entered} onChange={(e) => setEntered(e.target.value)} />
            </Input.Wrapper></Input.Root>
          </Field>
          <PasswordField label='New password' placeholder='At least 8 characters' autoComplete='new-password' value={password} onChange={setPassword} error={submitted ? errors.password : ''} />
        </>
      )}
      <div className='flex flex-wrap items-center gap-x-5 gap-y-3'>
        <PillButton primary type='submit' className={SUBMIT}>{code ? 'Save password' : 'Send reset code'}</PillButton>
        <LinkButton.Root variant='gray' type='button' onClick={onDone}>Back to log in</LinkButton.Root>
      </div>
    </form>
  );
}

function Staff() {
  const [note, setNote] = React.useState('');
  return (
    <>
      <p className='mt-4 text-text-sub-600'>Sample staff identities for reviewing applications and commissions.</p>
      <ul className='mt-2'>
        {STAFF.map((s) => (
          <li key={s.email} className='border-b border-stroke-soft-200'>
            <button type='button' onClick={() => setNote('The staff dashboard is not built in this prototype.')} className='w-full rounded-lg py-4 text-left outline-none hover:bg-bg-weak-50 focus-visible:shadow-button-important-focus'>
              <span className='block text-label-md'>{s.name}</span>
              <span className='block text-text-sub-600'>{s.email}</span>
            </button>
          </li>
        ))}
      </ul>
      <p role='status' className='mt-3 text-text-sub-600'>{note}</p>
    </>
  );
}
