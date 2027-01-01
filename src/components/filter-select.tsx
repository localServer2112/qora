import * as Select from '@/components/ui/select';

/** A Mercury filter pill. `options` are [value, label] pairs. */
export function FilterSelect({ label, value, onChange, options }: {
  label: string; value: string; onChange: (value: string) => void; options: [string, string][];
}) {
  return (
    <Select.Root size='xsmall' value={value} onValueChange={onChange}>
      <Select.Trigger aria-label={label} className='w-auto rounded-full max-md:h-11'>
        <Select.Value />
      </Select.Trigger>
      <Select.Content>
        {options.map(([key, text]) => (
          <Select.Item key={key} value={key}>{text}</Select.Item>
        ))}
      </Select.Content>
    </Select.Root>
  );
}
