'use client';

import { Loader2 } from 'lucide-react';

import { useTranslations } from '@/i18n';
import { cn } from '@/src/shared/lib/styles';
import { Button, DialogFooter, FormMessage, Label, Textarea, Typography } from '@/src/shared/ui';

import { useNoteFormConfig } from './NoteForm.conf';
import type { NoteFormProps } from './NoteForm.types';

/** Multiline note text with a live "N / 1000" counter; remounts with the dialog content on each open. */
export const NoteForm = ({ initialText, submitLabel, isPending, onSubmit, onCancel }: NoteFormProps) => {
  const t = useTranslations('ProgramWizard');
  const config = useNoteFormConfig({ initialText, onSubmit });

  return (
    <form className="grid gap-5" onSubmit={config.handleSubmit} noValidate>
      <div className="grid gap-2">
        <Label htmlFor={config.textId}>{t('structure.notes.dialog.textLabel')}</Label>
        <Textarea
          id={config.textId}
          rows={6}
          autoFocus
          {...config.form.register('text')}
          placeholder={t('structure.notes.dialog.placeholder')}
          aria-invalid={Boolean(config.error)}
          aria-describedby={cn(config.counterId, config.error && config.errorId)}
          className="max-h-[50vh] min-h-36 shadow-none"
        />
        <div className="flex items-start gap-3">
          <FormMessage id={config.errorId} message={config.error} className="text-xs" />
          <Typography
            id={config.counterId}
            variant="p-xs"
            className={cn(
              'text-muted-foreground ml-auto shrink-0 tabular-nums',
              config.isOverLimit && 'text-destructive font-medium'
            )}
          >
            {t('structure.notes.dialog.counter', { count: config.count, max: config.max })}
          </Typography>
        </div>
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel} disabled={isPending}>
          {t('structure.notes.dialog.cancel')}
        </Button>
        <Button type="submit" disabled={isPending} aria-busy={isPending}>
          {isPending ? <Loader2 aria-hidden="true" className="size-4 animate-spin" /> : null}
          {submitLabel}
        </Button>
      </DialogFooter>
    </form>
  );
};
