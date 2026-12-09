'use client';

import { useTranslations } from '@/i18n';
import {
  NOTE_MAX_LENGTH,
  parseProgramBlockError,
  useCreateProgramNote,
  usePatchProgramDayBlock,
} from '@/src/entities/program';
import { useToast } from '@/src/shared/hooks';

import type { NoteDialogProps } from './NoteDialog.types';

/**
 * Saves a note: adds one to the end of the day or replaces an existing note's
 * text. While a request is in flight the dialog ignores close requests; a
 * failure keeps the draft open and explains it in a toast.
 */
export const useNoteDialogConfig = ({ programId, weekId, dayId, note, onOpenChange }: NoteDialogProps) => {
  const t = useTranslations('ProgramWizard');
  const { showSuccessToast, showErrorToast } = useToast();
  const create = useCreateProgramNote();
  const update = usePatchProgramDayBlock();
  const isPending = create.isPending || update.isPending;

  const handleOpenChange = (nextOpen: boolean) => {
    if (isPending) return;
    onOpenChange(nextOpen);
  };

  const preventWhilePending = (event: Event) => {
    if (isPending) event.preventDefault();
  };

  const getSaveErrorMessage = (error: unknown) => {
    const errorKey = parseProgramBlockError(error);
    if (errorKey === 'invalidNote') return t('structure.notes.toast.noteInvalid', { max: NOTE_MAX_LENGTH });
    if (errorKey === 'notFound') return t('structure.notes.toast.noteNotFound');
    return note ? t('structure.notes.toast.noteUpdateError') : t('structure.notes.toast.noteAddError');
  };

  const handleSave = async (text: string) => {
    if (note && text === note.instruction) {
      onOpenChange(false);
      return;
    }
    try {
      if (note) {
        // A note's PATCH carries only its text: a type or a format setting is refused with 400.
        await update.mutateAsync({ programId, weekId, blockId: note.id, instruction: text });
        showSuccessToast(t('structure.notes.toast.noteUpdated'));
      } else {
        await create.mutateAsync({ programId, weekId, dayId, text });
        showSuccessToast(t('structure.notes.toast.noteAdded'));
      }
      onOpenChange(false);
    } catch (error) {
      showErrorToast(getSaveErrorMessage(error));
    }
  };

  return {
    t,
    isPending,
    isEditing: note !== null,
    handleOpenChange,
    preventWhilePending,
    handleSave,
  };
};
