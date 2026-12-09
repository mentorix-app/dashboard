import { isNoteBlock } from './note';
import type { ProgramDay, ProgramDayBlock } from './structure';

/**
 * What a day is for athletes. A training day holds a block with an exercise; a
 * day that is empty or holds only notes (or empty groups) is a rest day: it is
 * not marked, not counted in progress and not a column of the week results.
 */
export type ProgramDayKind = 'training' | 'rest' | 'restWithNote';

type DayBlocks = Pick<ProgramDay, 'blocks'>;

export const blockHasExercises = (block: Pick<ProgramDayBlock, 'exercises'>): boolean => block.exercises.length > 0;

/** A block every client sees that also holds an exercise; a shared note does not count. */
export const isSharedExerciseBlock = (block: Pick<ProgramDayBlock, 'exercises' | 'clientUserIds'>): boolean =>
  blockHasExercises(block) && block.clientUserIds.length === 0;

export const isTrainingDay = (day: DayBlocks): boolean => day.blocks.some(blockHasExercises);

/** Publishing needs this on every training day, so the day is the same kind for every athlete. */
export const hasSharedExerciseBlock = (day: DayBlocks): boolean => day.blocks.some(isSharedExerciseBlock);

export const getDayKind = (day: DayBlocks): ProgramDayKind => {
  if (isTrainingDay(day)) return 'training';
  return day.blocks.some(isNoteBlock) ? 'restWithNote' : 'rest';
};
