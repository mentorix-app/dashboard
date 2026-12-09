'use client';

import { Copy, Eye, MoreVertical, Pencil, Trash2, Ungroup } from 'lucide-react';

import { useTranslations } from '@/i18n';
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/src/shared/ui';

import { BLOCK_ACTION_LABEL_KEY } from '../../DayExercises.constants';
import type { MoveTargetDay } from '../../DayExercises.types';

type BlockActionsProps = {
  kind: keyof typeof BLOCK_ACTION_LABEL_KEY;
  dayMoveTargets: MoveTargetDay[];
  onEdit: () => void;
  /** A note edits its visibility here; a group does it in its edit dialog. */
  onVisibility?: () => void;
  onCopy: () => void;
  onMoveToDay: (targetDayId: string) => void;
  /** Only a group can be split; a note has no exercises. */
  onUngroup?: () => void;
  onDelete: () => void;
};

/** The overflow menu of a group block or a note: edit, copy to any day, move to another day, ungroup, delete. */
export const BlockActions = ({
  kind,
  dayMoveTargets,
  onEdit,
  onVisibility,
  onCopy,
  onMoveToDay,
  onUngroup,
  onDelete,
}: BlockActionsProps) => {
  const t = useTranslations('ProgramWizard');
  const labelKey = BLOCK_ACTION_LABEL_KEY[kind];

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="ghost" size="icon-sm" aria-label={t(labelKey.trigger)}>
          <MoreVertical className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={onEdit}>
          <Pencil className="size-4" />
          {t(labelKey.edit)}
        </DropdownMenuItem>
        {onVisibility ? (
          <DropdownMenuItem onClick={onVisibility}>
            <Eye className="size-4" />
            {t('structure.notes.visibility')}
          </DropdownMenuItem>
        ) : null}
        <DropdownMenuItem onClick={onCopy}>
          <Copy className="size-4" />
          {t(labelKey.copy)}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        {dayMoveTargets.length > 0 ? (
          <>
            <DropdownMenuLabel>{t(labelKey.moveToDay)}</DropdownMenuLabel>
            {dayMoveTargets.map((target) => (
              <DropdownMenuItem key={target.id} onClick={() => onMoveToDay(target.id)}>
                {target.label}
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
          </>
        ) : null}
        {onUngroup ? (
          <>
            <DropdownMenuItem onClick={onUngroup}>
              <Ungroup className="size-4" />
              {t('structure.blocks.ungroup')}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
          </>
        ) : null}
        <DropdownMenuItem variant="destructive" onClick={onDelete}>
          <Trash2 className="size-4" />
          {t(labelKey.delete)}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
