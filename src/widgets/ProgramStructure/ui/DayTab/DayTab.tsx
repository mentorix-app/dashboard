'use client';

import { GripVertical, Trash2 } from 'lucide-react';

import { Button, SortableItem, SortableItemHandle, Typography } from '@/src/shared/ui';
import { cn } from '@/src/shared/lib/styles';

import type { DayTabProps } from './DayTab.types';

export const DayTab = ({
  id,
  label,
  caption,
  selectLabel,
  deleteLabel,
  reorderLabel,
  isSelected,
  canEdit,
  onSelect,
  onDelete,
}: DayTabProps) => (
  <SortableItem
    id={id}
    className={cn(
      'bg-card flex shrink-0 items-center gap-1 rounded-md border transition-colors',
      canEdit ? 'px-1' : 'px-2',
      isSelected ? 'border-border bg-muted' : 'hover:bg-muted/60 border-transparent'
    )}
  >
    {canEdit ? (
      <SortableItemHandle
        aria-label={reorderLabel}
        className="text-muted-foreground focus-visible:ring-ring/50 hidden size-7 shrink-0 cursor-grab touch-none items-center justify-center rounded-md outline-none focus-visible:ring-2 active:cursor-grabbing lg:flex"
      >
        <GripVertical className="size-4" />
      </SortableItemHandle>
    ) : null}

    <button
      type="button"
      onClick={onSelect}
      aria-pressed={isSelected}
      aria-label={selectLabel}
      className="focus-visible:ring-ring/50 rounded-md px-2 py-2 text-left outline-none focus-visible:ring-2"
    >
      <Typography variant="p-sm" className="font-medium whitespace-nowrap">
        {label}
        {caption ? <span className="text-muted-foreground font-normal"> · {caption}</span> : null}
      </Typography>
    </button>

    {canEdit ? (
      <Button type="button" variant="ghost" size="icon-sm" aria-label={deleteLabel} onClick={onDelete}>
        <Trash2 className="size-4" />
      </Button>
    ) : null}
  </SortableItem>
);
