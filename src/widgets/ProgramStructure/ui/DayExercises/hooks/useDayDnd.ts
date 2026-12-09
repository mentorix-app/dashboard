'use client';

import { useMemo, useState } from 'react';
import {
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';

import type { ProgramDayBlock, ProgramDayExercise } from '@/src/entities/program/model/structure';

import type { SingleImportPreview } from '../context';
import {
  BLOCK_DND_PREFIX,
  EXERCISE_DND_PREFIX,
  applyDragOver,
  buildCollisionDetection,
  buildGroupLanes,
  findBlock,
  groupInsertIndex,
  groupTargetId,
  isSingleBlock,
  resolveDragEnd,
  type GroupLanes,
} from '../lib';

type UseDayDndParams = {
  blocks: ProgramDayBlock[];
  onReorderBlocks: (blockIds: string[]) => void;
  onReorderBlockExercises: (blockId: string, exerciseItemIds: string[]) => void;
  onMoveExerciseToBlock: (blockId: string, itemId: string, targetBlockId: string, targetItemIds: string[]) => void;
  onExtractExercise: (blockId: string, itemId: string, sortOrder: number) => void;
};

/**
 * Drag-and-drop orchestration for one day. A single DndContext spans two planes:
 * blocks and notes (reordered among themselves, and a single dropped into a
 * group) and grouped exercises (reordered within a group, moved to another, or
 * extracted back onto the block plane). Local lane state drives only the
 * cross-group gap preview; the drop is resolved from the server tree and the
 * mutation response re-renders the final order.
 */
export const useDayDnd = ({
  blocks,
  onReorderBlocks,
  onReorderBlockExercises,
  onMoveExerciseToBlock,
  onExtractExercise,
}: UseDayDndParams) => {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const [activeExerciseId, setActiveExerciseId] = useState<string | null>(null);
  const [singleImportExerciseId, setSingleImportExerciseId] = useState<string | null>(null);
  const [singleImportTarget, setSingleImportTarget] = useState<{ blockId: string; index: number } | null>(null);
  const [lanes, setLanes] = useState<GroupLanes | null>(null);

  const collisionDetection = useMemo(() => buildCollisionDetection(blocks), [blocks]);
  const exerciseById = useMemo(() => {
    const map = new Map<string, ProgramDayExercise>();
    for (const block of blocks) for (const exercise of block.exercises) map.set(exercise.id, exercise);
    return map;
  }, [blocks]);

  const reset = () => {
    setActiveExerciseId(null);
    setSingleImportExerciseId(null);
    setSingleImportTarget(null);
    setLanes(null);
  };

  const handleDragStart = (event: DragStartEvent) => {
    const id = String(event.active.id);
    if (id.startsWith(EXERCISE_DND_PREFIX)) {
      setActiveExerciseId(id.slice(2));
      setLanes(buildGroupLanes(blocks));
      return;
    }
    const block = id.startsWith(BLOCK_DND_PREFIX) ? findBlock(blocks, id.slice(2)) : undefined;
    // Only a single carries an exercise it can hand to a group; a dragged note or group just reorders.
    const exercise = block && isSingleBlock(block) ? block.exercises[0] : undefined;
    if (exercise) setSingleImportExerciseId(exercise.id);
  };

  const handleDragOver = ({ active, over }: DragOverEvent) => {
    if (!over) return;
    const overId = String(over.id);
    if (singleImportExerciseId) {
      const target = groupTargetId(blocks, overId);
      const next = target ? { blockId: target, index: groupInsertIndex(blocks, target, overId) } : null;
      setSingleImportTarget((current) =>
        current?.blockId === next?.blockId && current?.index === next?.index ? current : next
      );
      return;
    }
    setLanes((current) => (current ? applyDragOver(current, String(active.id), overId) : current));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    reset();
    const action = resolveDragEnd(blocks, String(event.active.id), event.over ? String(event.over.id) : null);
    if (action.type === 'reorderBlocks') onReorderBlocks(action.blockIds);
    else if (action.type === 'reorderExercises') onReorderBlockExercises(action.blockId, action.itemIds);
    else if (action.type === 'moveExercise')
      onMoveExerciseToBlock(action.sourceBlockId, action.itemId, action.targetBlockId, action.targetItemIds);
    else if (action.type === 'extractExercise')
      onExtractExercise(action.sourceBlockId, action.itemId, action.sortOrder);
  };

  const getBlockExercises = (block: ProgramDayBlock): ProgramDayExercise[] => {
    const laneIds = lanes?.[block.id];
    if (!laneIds) return block.exercises;
    return laneIds
      .map((id) => exerciseById.get(id))
      .filter((exercise): exercise is ProgramDayExercise => Boolean(exercise));
  };

  const singleImportExercise = singleImportExerciseId ? exerciseById.get(singleImportExerciseId) : undefined;
  const singleImport: SingleImportPreview | null =
    singleImportTarget && singleImportExercise
      ? { blockId: singleImportTarget.blockId, exercise: singleImportExercise, index: singleImportTarget.index }
      : null;

  return {
    sensors,
    collisionDetection,
    activeExercise: activeExerciseId ? (exerciseById.get(activeExerciseId) ?? null) : null,
    singleImport,
    getBlockExercises,
    handleDragStart,
    handleDragOver,
    handleDragEnd,
    handleDragCancel: reset,
  };
};
