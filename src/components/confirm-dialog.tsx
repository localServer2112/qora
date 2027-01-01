'use client';

import { PillButton } from '@/components/pill-button';
import * as Modal from '@/components/ui/modal';

/** Asks before something that cannot be undone. */
export function ConfirmDialog({ open, title, description, confirm, onConfirm, onClose }: {
  open: boolean; title: string; description: string; confirm: string; onConfirm: () => void; onClose: () => void;
}) {
  return (
    <Modal.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Modal.Content>
        <div className='p-6'>
          <Modal.Title className='pr-8 text-label-lg'>{title}</Modal.Title>
          <Modal.Description className='mb-5 mt-2 text-paragraph-sm'>{description}</Modal.Description>
          <div className='flex justify-end gap-2.5'>
            <PillButton onClick={onClose}>Cancel</PillButton>
            <PillButton primary onClick={() => { onConfirm(); onClose(); }}>{confirm}</PillButton>
          </div>
        </div>
      </Modal.Content>
    </Modal.Root>
  );
}
