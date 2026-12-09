// Import the enum value from the direct module (not the entities barrel) so Jest
// never pulls the next-intl ESM graph in when unit-testing the drag logic.
import { isNoteBlock } from '@/src/entities/program/model/note';
import { ProgramBlockType, type ProgramDayBlock } from '@/src/entities/program/model/structure';

export const BLOCK_DND_PREFIX = 'B:';
export const EXERCISE_DND_PREFIX = 'E:';
export const CONTAINER_DND_PREFIX = 'C:';

/** Ordered exercise ids per group block. Singles and notes live on the block plane and are excluded. */
export type GroupLanes = Record<string, string[]>;

export const isSingleBlock = (block: ProgramDayBlock) => block.blockType === ProgramBlockType.Single;
/** A group takes exercises; a single holds exactly one and a note none, so neither is a drop target. */
export const isGroupBlock = (block: ProgramDayBlock) => !isSingleBlock(block) && !isNoteBlock(block);
export const findBlock = (blocks: ProgramDayBlock[], id: string) => blocks.find((block) => block.id === id);
export const findBlockByExercise = (blocks: ProgramDayBlock[], exerciseId: string) =>
  blocks.find((block) => block.exercises.some((exercise) => exercise.id === exerciseId));

const findLaneOf = (lanes: GroupLanes, exerciseId: string): string | null => {
  for (const [blockId, ids] of Object.entries(lanes)) if (ids.includes(exerciseId)) return blockId;
  return null;
};

/** Live exercise order of each group block, keyed for cross-lane drag previews. */
export const buildGroupLanes = (blocks: ProgramDayBlock[]): GroupLanes =>
  Object.fromEntries(
    blocks.filter(isGroupBlock).map((block) => [block.id, block.exercises.map((exercise) => exercise.id)])
  );

/**
 * onDragOver reducer used purely for the visual gap: it re-homes the active
 * exercise into the hovered group's lane. Same-lane hovers are left untouched so
 * the group's own SortableContext animates the shift. The drop itself is resolved
 * from the server tree, so a glitch here can never corrupt data.
 */
export const applyDragOver = (lanes: GroupLanes, activeId: string, overId: string): GroupLanes => {
  if (!activeId.startsWith(EXERCISE_DND_PREFIX)) return lanes;
  const activeExerciseId = activeId.slice(2);
  const sourceLaneId = findLaneOf(lanes, activeExerciseId);
  if (!sourceLaneId) return lanes;

  let targetLaneId: string | null = null;
  let overExerciseId: string | null = null;
  if (overId.startsWith(CONTAINER_DND_PREFIX)) targetLaneId = overId.slice(2);
  else if (overId.startsWith(EXERCISE_DND_PREFIX)) {
    overExerciseId = overId.slice(2);
    targetLaneId = findLaneOf(lanes, overExerciseId);
  }
  if (!targetLaneId || targetLaneId === sourceLaneId || !(targetLaneId in lanes)) return lanes;

  const source = (lanes[sourceLaneId] ?? []).filter((id) => id !== activeExerciseId);
  const target = [...(lanes[targetLaneId] ?? [])];
  const insertAt = overExerciseId ? Math.max(target.indexOf(overExerciseId), 0) : target.length;
  target.splice(insertAt, 0, activeExerciseId);
  return { ...lanes, [sourceLaneId]: source, [targetLaneId]: target };
};

/** The group block a drag is currently over (via its container or one of its exercises), or null. */
export const groupTargetId = (blocks: ProgramDayBlock[], overId: string): string | null => {
  if (overId.startsWith(CONTAINER_DND_PREFIX)) {
    const block = findBlock(blocks, overId.slice(2));
    return block && isGroupBlock(block) ? block.id : null;
  }
  if (overId.startsWith(EXERCISE_DND_PREFIX)) {
    const owner = findBlockByExercise(blocks, overId.slice(2));
    return owner && isGroupBlock(owner) ? owner.id : null;
  }
  return null;
};

/**
 * Position an exercise would land at inside a group, derived from the hovered
 * target: over a sibling exercise inserts before it, over the bare container
 * appends. Used by both the drop resolver and the live drag preview.
 */
export const groupInsertIndex = (blocks: ProgramDayBlock[], targetBlockId: string, overId: string): number => {
  const block = findBlock(blocks, targetBlockId);
  if (!block) return 0;
  if (overId.startsWith(EXERCISE_DND_PREFIX)) {
    const index = block.exercises.findIndex((exercise) => exercise.id === overId.slice(2));
    return index === -1 ? block.exercises.length : index;
  }
  return block.exercises.length;
};

/** The group's exercise ids with `itemId` (re)inserted at `index`, for a positioned move. */
export const insertExerciseAt = (block: ProgramDayBlock, itemId: string, index: number): string[] => {
  const ids = block.exercises.map((exercise) => exercise.id).filter((id) => id !== itemId);
  const clamped = Math.min(Math.max(index, 0), ids.length);
  ids.splice(clamped, 0, itemId);
  return ids;
};
