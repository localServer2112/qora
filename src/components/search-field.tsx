import { RiSearchLine } from '@remixicon/react';

import * as Input from '@/components/ui/input';

export function SearchField({ value, onChange, placeholder }: { value: string; onChange: (value: string) => void; placeholder: string }) {
  return (
    <Input.Root size='xsmall' className='w-72 max-sm:w-full'>
      <Input.Wrapper>
        <Input.Icon as={RiSearchLine} />
        <Input.Input aria-label={placeholder} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
      </Input.Wrapper>
    </Input.Root>
  );
}
