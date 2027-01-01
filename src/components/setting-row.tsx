/** Mercury's settings layout: what it is on the left, its value or action on the right. */
export function SettingRow({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <div className='flex flex-wrap items-start gap-x-8 gap-y-3 border-b border-stroke-soft-200 py-5'>
      <div className='grow basis-64'>
        <h3 className='text-label-sm'>{title}</h3>
        {description && <p className='mt-1 max-w-md text-text-sub-600'>{description}</p>}
      </div>
      <div className='flex grow basis-56 flex-wrap items-center gap-2.5'>{children}</div>
    </div>
  );
}
