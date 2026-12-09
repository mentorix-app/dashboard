'use client';

import { NOTE_MAX_LENGTH } from '@/src/entities/program';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/src/shared/ui';

import { NoteForm } from '../NoteForm';
import { useNoteDialogConfig } from './NoteDialog.conf';
import type { NoteDialogProps } from './NoteDialog.types';

/** Adds a trainer's note to the day or edits the text of an existing one. */
export const NoteDialog = (props: NoteDialogProps) => {
  const { t, isPending, isEditing, handleOpenChange, preventWhilePending, handleSave } = useNoteDialogConfig(props);

  return (
    <Dialog open={props.open} onOpenChange={handleOpenChange}>
      <DialogContent
        className="flex max-h-[90vh] flex-col gap-5 sm:max-w-xl"
        onEscapeKeyDown={preventWhilePending}
        onPointerDownOutside={preventWhilePending}
      >
        <DialogHeader>
          <DialogTitle>
            {isEditing ? t('structure.notes.dialog.editTitle') : t('structure.notes.dialog.createTitle')}
          </DialogTitle>
          <DialogDescription>{t('structure.notes.dialog.description', { max: NOTE_MAX_LENGTH })}</DialogDescription>
        </DialogHeader>

        <NoteForm
          initialText={props.note?.instruction ?? ''}
          submitLabel={isEditing ? t('structure.notes.dialog.save') : t('structure.notes.dialog.create')}
          isPending={isPending}
          onSubmit={handleSave}
          onCancel={() => handleOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
};
