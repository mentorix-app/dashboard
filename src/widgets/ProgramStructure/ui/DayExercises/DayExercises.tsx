'use client';

import { DndContext, DragOverlay } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { GripVertical, Plus } from 'lucide-react';

import { ExercisePicker } from '@/src/features/ExercisePicker';
import { Button, Typography } from '@/src/shared/ui';

import { useDayExercisesConfig } from './DayExercises.conf';
import { RenderedExercisesProvider, SingleImportProvider } from './context';
import { useDayDnd } from './hooks';
import { BLOCK_DND_PREFIX } from './lib';
import type { DayExercisesProps } from './DayExercises.types';
import { CopyBlockDialog } from './ui/CopyBlockDialog';
import { DayBlock } from './ui/DayBlock';
import { MergeBar } from './ui/MergeBar';
import { NoteDialog } from './ui/NoteDialog';

export const DayExercises = (props: DayExercisesProps) => {
  const {
    t,
    blocks,
    canEdit,
    showRestDayHint,
    getExerciseLabel,
    selectedBlockIds,
    dayMoveTargets,
    exerciseMoveTargets,
    selectionCount,
    showMergeBar,
    onSelectChange,
    onClearSelection,
    onMerge,
    isPickerOpen,
    visibilityBlockId,
    lastSharedBlockId,
    onOpenVisibility,
    onVisibilityOpenChange,
    onOpenPicker,
    onPickerOpenChange,
    onConfirmAddSingles,
    onUpdateExercise,
    onRequestDeleteExercise,
    onDuplicateExercise,
    onExtractExercise,
    onMoveExerciseToBlock,
    onAddExercise,
    onUngroupBlock,
    onDeleteBlock,
    onMoveBlockToDay,
    onReorderBlocks,
    onReorderBlockExercises,
    onDeleteNote,
    onMoveNoteToDay,
    note,
    isNoteDialogOpen,
    onAddNote,
    onEditNote,
    onNoteDialogOpenChange,
    copyBlock,
    isCopyOpen,
    onOpenCopy,
    onCopyOpenChange,
    onCopyBlock,
  } = useDayExercisesConfig(props);

  const dnd = useDayDnd({
    blocks,
    onReorderBlocks,
    onReorderBlockExercises,
    onMoveExerciseToBlock,
    onExtractExercise,
  });
  const blockDndIds = blocks.map((block) => `${BLOCK_DND_PREFIX}${block.id}`);

  return (
    <div className="@container flex min-h-48 flex-1 flex-col gap-3 p-3">
      {canEdit ? (
        <div className="flex flex-wrap items-center justify-end gap-2">
          <Button type="button" variant="outline" size="sm" onClick={onOpenPicker}>
            <Plus className="size-4" />
            {t('structure.exercises.addExercise')}
          </Button>
          <Button type="button" variant="secondary" size="sm" onClick={onAddNote}>
            <Plus className="size-4" />
            {t('structure.notes.add')}
          </Button>
        </div>
      ) : null}

      {showMergeBar ? <MergeBar count={selectionCount} onMerge={onMerge} onClear={onClearSelection} /> : null}

      {showRestDayHint ? (
        <Typography variant="p-xs" className="text-muted-foreground">
          {t('structure.notes.restDayHint')}
        </Typography>
      ) : null}

      {blocks.length === 0 ? (
        <div className="flex flex-1 items-center justify-center p-6">
          <Typography variant="p-sm" className="text-muted-foreground text-center">
            {t('structure.exercises.empty')}
          </Typography>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <DndContext
            sensors={dnd.sensors}
            collisionDetection={dnd.collisionDetection}
            onDragStart={dnd.handleDragStart}
            onDragOver={dnd.handleDragOver}
            onDragEnd={dnd.handleDragEnd}
            onDragCancel={dnd.handleDragCancel}
          >
            <RenderedExercisesProvider value={dnd.getBlockExercises}>
              <SingleImportProvider value={dnd.singleImport}>
                <SortableContext items={blockDndIds} strategy={verticalListSortingStrategy}>
                  <div className="flex flex-col gap-1.5">
                    {blocks.map((block) => (
                      <DayBlock
                        key={block.id}
                        programId={props.programId}
                        weekId={props.weekId}
                        block={block}
                        canEdit={canEdit}
                        getExerciseLabel={getExerciseLabel}
                        selectedBlockIds={selectedBlockIds}
                        exerciseMoveTargets={exerciseMoveTargets}
                        dayMoveTargets={dayMoveTargets}
                        onSelectChange={onSelectChange}
                        onUpdateExercise={onUpdateExercise}
                        onRequestDeleteExercise={onRequestDeleteExercise}
                        onDuplicateExercise={onDuplicateExercise}
                        onExtractExercise={onExtractExercise}
                        onMoveExerciseToBlock={onMoveExerciseToBlock}
                        onAddExercise={onAddExercise}
                        onUngroupBlock={onUngroupBlock}
                        onDeleteBlock={onDeleteBlock}
                        onMoveBlockToDay={onMoveBlockToDay}
                        onCopyBlock={onOpenCopy}
                        onEditNote={onEditNote}
                        onDeleteNote={onDeleteNote}
                        onMoveNoteToDay={onMoveNoteToDay}
                        isLastSharedBlock={lastSharedBlockId === block.id}
                        visibilityOpen={visibilityBlockId === block.id}
                        onOpenVisibility={() => onOpenVisibility(block.id)}
                        onVisibilityOpenChange={onVisibilityOpenChange}
                      />
                    ))}
                  </div>
                </SortableContext>
              </SingleImportProvider>
            </RenderedExercisesProvider>
            <DragOverlay>
              {dnd.activeExercise ? (
                <div className="bg-card flex items-center gap-2 rounded-md border px-2 py-1 shadow-lg">
                  <GripVertical className="text-muted-foreground size-4" />
                  <Typography variant="p-sm" className="truncate">
                    {getExerciseLabel(dnd.activeExercise)}
                  </Typography>
                </div>
              ) : null}
            </DragOverlay>
          </DndContext>
        </div>
      )}

      <ExercisePicker open={isPickerOpen} onOpenChange={onPickerOpenChange} onConfirm={onConfirmAddSingles} />
      <NoteDialog
        programId={props.programId}
        weekId={props.weekId}
        dayId={props.day.id}
        note={note}
        open={isNoteDialogOpen}
        onOpenChange={onNoteDialogOpenChange}
      />
      <CopyBlockDialog
        programId={props.programId}
        sourceWeekId={props.weekId}
        sourceDayId={props.day.id}
        block={copyBlock}
        open={isCopyOpen}
        getExerciseLabel={getExerciseLabel}
        onOpenChange={onCopyOpenChange}
        onCopy={onCopyBlock}
      />
    </div>
  );
};
