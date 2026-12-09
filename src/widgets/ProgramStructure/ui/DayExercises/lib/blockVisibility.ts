import { isSharedExerciseBlock } from '@/src/entities/program/model/trainingDay';
import type { ProgramDayBlock } from '@/src/entities/program/model/structure';

const getClientVisibilityKey = (block: ProgramDayBlock): string => [...block.clientUserIds].sort().join('|');

/**
 * The block that cannot be restricted: the only shared block with exercises of
 * a training day. Notes (and empty groups) never count, so they can always be
 * restricted, also in a day made only of notes.
 */
export const getLastSharedBlockId = (blocks: ProgramDayBlock[]): string | null => {
  const sharedBlocks = blocks.filter(isSharedExerciseBlock);
  return sharedBlocks.length === 1 ? (sharedBlocks[0]?.id ?? null) : null;
};

export const haveMatchingBlockVisibility = (blocks: ProgramDayBlock[]): boolean =>
  new Set(blocks.map(getClientVisibilityKey)).size <= 1;
