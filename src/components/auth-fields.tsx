'use client';

import * as React from 'react';
import { RiEyeLine, RiEyeOffLine, RiLock2Line, RiMailLine } from '@remixicon/react';

import { Field } from '@/components/flow-screen';
import * as Input from '@/components/ui/input';
import * as Label from '@/components/ui/label';

export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

export function EmailField({ value, onChange, error }: { value: string; onChange: (v: string) => void; error?: string }) {
  return (
    <Field label={<>Email address<Label.Asterisk /></>} htmlFor='email' error={error}>
      <Input.Root><Input.Wrapper>
        <Input.Icon as={RiMailLine} />
        <Input.Input id='email' required type='email' autoComplete='email' maxLength={120} placeholder='you@company.com' value={value} onChange={(e) => onChange(e.target.value)} />
      </Input.Wrapper></Input.Root>
    </Field>
  );
}

export function PasswordField({ label = 'Password', placeholder, autoComplete, value, onChange, error }: {
  label?: string; placeholder: string; autoComplete: 'current-password' | 'new-password';
  value: string; onChange: (v: string) => void; error?: string;
}) {
  const [shown, setShown] = React.useState(false);
  return (
    <Field label={<>{label}<Label.Asterisk /></>} htmlFor='password' error={error}>
      <Input.Root><Input.Wrapper>
        <Input.Icon as={RiLock2Line} />
        <Input.Input id='password' required type={shown ? 'text' : 'password'} autoComplete={autoComplete} maxLength={128} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
        <button type='button' aria-label={shown ? 'Hide password' : 'Show password'} aria-pressed={shown} onClick={() => setShown(!shown)} className='rounded text-text-soft-400 outline-none hover:text-text-sub-600 focus-visible:shadow-button-important-focus'>
          {shown ? <RiEyeOffLine className='size-5' /> : <RiEyeLine className='size-5' />}
        </button>
      </Input.Wrapper></Input.Root>
    </Field>
  );
}
