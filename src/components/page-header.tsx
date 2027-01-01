export function PageHeader({ title, description, children }: {
  title: string; description: string; children?: React.ReactNode;
}) {
  return (
    <header className='mb-6 mt-4 flex flex-wrap items-start gap-x-4 gap-y-3'>
      <div className='min-w-0 grow basis-72'>
        <h1 className='text-title-h4'>{title}</h1>
        <p className='mt-1 text-text-sub-600'>{description}</p>
      </div>
      <div className='flex flex-wrap gap-2.5'>{children}</div>
    </header>
  );
}
