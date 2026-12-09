'use client';

import { useTranslations } from '@/i18n';
import { confirm } from '@/src/shared/ui';

import type { NoteBlockCardProps } from './NoteBlockCard.types';

/** Queues the note's delete confirmation via the global `confirm()` singleton. */
export const useNoteBlockCardConfig = ({ block, onDeleteNote }: Pick<NoteBlockCardProps, 'block' | 'onDeleteNote'>) => {
  const t = useTranslations('ProgramWizard');

  const handleRequestDelete = () => {
    confirm({
      title: t('structure.notes.deleteConfirmTitle'),
      description: t('structure.notes.deleteConfirmDescription'),
      cancelLabel: t('structure.notes.deleteCancel'),
      confirmLabel: t('structure.notes.deleteConfirm'),
      variant: 'destructive',
      onConfirm: () => onDeleteNote(block.id),
    });
  };

  return { t, onRequestDelete: handleRequestDelete };
};
