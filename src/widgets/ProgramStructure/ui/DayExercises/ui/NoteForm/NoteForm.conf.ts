'use client';

import { useId, useMemo } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';

import { useTranslations } from '@/i18n';
import { NOTE_MAX_LENGTH, countNoteCharacters } from '@/src/entities/program';

import { createNoteSchema } from './NoteForm.schema';
import type { NoteFormProps, NoteFormValues } from './NoteForm.types';

/**
 * Note text form. The counter follows the text as it will be saved (trimmed,
 * code points), so it matches the limit the backend checks. The textarea has
 * no `maxLength`: the browser would count an emoji as two characters.
 */
export const useNoteFormConfig = ({ initialText, onSubmit }: Pick<NoteFormProps, 'initialText' | 'onSubmit'>) => {
  const t = useTranslations('ProgramWizard');
  const textId = useId();
  const schema = useMemo(
    () =>
      createNoteSchema({
        required: t('structure.notes.errors.required'),
        tooLong: t('structure.notes.errors.tooLong', { max: NOTE_MAX_LENGTH }),
        invisible: t('structure.notes.errors.invisible'),
        forbiddenCharacters: t('structure.notes.errors.forbiddenCharacters'),
      }),
    [t]
  );

  const form = useForm<NoteFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { text: initialText },
  });
  const text = useWatch({ control: form.control, name: 'text' });
  const count = countNoteCharacters(text.trim());

  return {
    form,
    textId,
    errorId: `${textId}-error`,
    counterId: `${textId}-counter`,
    error: form.formState.errors.text?.message,
    count,
    max: NOTE_MAX_LENGTH,
    isOverLimit: count > NOTE_MAX_LENGTH,
    handleSubmit: form.handleSubmit((values) => onSubmit(values.text)),
  };
};
