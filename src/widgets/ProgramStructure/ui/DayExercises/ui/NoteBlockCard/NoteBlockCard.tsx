'use client';

import { SortableItem, Typography } from '@/src/shared/ui';

import { BLOCK_DND_PREFIX } from '../../lib';
import { BlockActions } from '../BlockActions';
import { BlockVisibilityDialog } from '../BlockVisibilityDialog';
import { BlockVisibilityIndicator } from '../BlockVisibilityIndicator';
import { RowDragHandle } from '../RowDragHandle';
import { useNoteBlockCardConfig } from './NoteBlockCard.conf';
import type { NoteBlockCardProps } from './NoteBlockCard.types';

/**
 * A trainer's note among the day's blocks: a light card with the text as
 * written (line breaks kept). It reorders like a block but takes no exercise.
 */
export const NoteBlockCard = ({
  programId,
  weekId,
  block,
  canEdit,
  dayMoveTargets,
  onEditNote,
  onDeleteNote,
  onMoveNoteToDay,
  onCopyBlock,
  visibilityOpen,
  onOpenVisibility,
  onVisibilityOpenChange,
}: NoteBlockCardProps) => {
  const { t, onRequestDelete } = useNoteBlockCardConfig({ block, onDeleteNote });

  return (
    <SortableItem
      id={`${BLOCK_DND_PREFIX}${block.id}`}
      className="bg-muted/60 dark:bg-muted/40 space-y-1.5 rounded-lg border px-3 py-2"
    >
      <div className="flex items-center gap-2">
        {canEdit ? <span aria-hidden className="size-4 shrink-0" /> : null}
        <RowDragHandle canEdit={canEdit} label={t('structure.notes.reorder')} />
        <Typography as="span" variant="label-sm" className="flex items-center gap-1.5">
          <span aria-hidden="true">📝</span>
          {t('structure.notes.label')}
        </Typography>
        <div className="ml-auto flex items-center gap-1">
          <BlockVisibilityIndicator
            clientCount={block.clientUserIds.length}
            onClick={canEdit ? onOpenVisibility : undefined}
          />
          {canEdit ? (
            <div className="flex w-9 justify-start">
              <BlockActions
                kind="note"
                dayMoveTargets={dayMoveTargets}
                onEdit={() => onEditNote(block.id)}
                onVisibility={onOpenVisibility}
                onCopy={() => onCopyBlock(block.id)}
                onMoveToDay={(targetDayId) => onMoveNoteToDay(block.id, targetDayId)}
                onDelete={onRequestDelete}
              />
            </div>
          ) : null}
        </div>
      </div>

      <Typography variant="p-sm" className="break-words whitespace-pre-wrap">
        {block.instruction}
      </Typography>

      {canEdit ? (
        <Typography variant="p-xs" className="text-muted-foreground">
          {t('structure.notes.publishHint')}
        </Typography>
      ) : null}

      <BlockVisibilityDialog
        programId={programId}
        weekId={weekId}
        block={block}
        title={t('structure.notes.visibilityTitle')}
        isLastSharedBlock={false}
        open={visibilityOpen}
        onOpenChange={onVisibilityOpenChange}
      />
    </SortableItem>
  );
};
