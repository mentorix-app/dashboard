import type { ProgramDayBlock, ProgramWeek } from '@/src/entities/program/model/structure';
import { blockHasExercises, getDayKind, hasSharedExerciseBlock } from '@/src/entities/program/model/trainingDay';

import type { CopyTargetDay, CopyTargetWeek } from './CopyBlockDialog.types';

/** Every existing day of every week of the program is a copy target, the source day included. */
export const buildCopyTargets = (weeks: ProgramWeek[], sourceWeekId: string, sourceDayId: string): CopyTargetWeek[] =>
  weeks.map((week) => ({
    id: week.id,
    weekNumber: week.weekNumber,
    isSource: week.id === sourceWeekId,
    days: week.days.map((day) => ({
      id: day.id,
      dayNumber: day.dayNumber,
      blockCount: day.blocks.length,
      kind: getDayKind(day),
      hasSharedBlock: hasSharedExerciseBlock(day),
      isSource: day.id === sourceDayId,
    })),
  }));

/**
 * A copy keeps the source's client list, so a restricted copy with exercises
 * landing in a day without a shared block with exercises would make publishing
 * fail (a shared note does not count). The copy is still allowed; the dialog
 * just warns. A restricted note never needs a shared block.
 */
export const needsSharedBlockWarning = (block: ProgramDayBlock, day: CopyTargetDay | null): boolean =>
  block.clientUserIds.length > 0 && blockHasExercises(block) && day !== null && !day.hasSharedBlock;

/** First `limit` names plus how many are left out, for a compact one-line preview. */
export const summarizeNames = (names: string[], limit = 3) => ({
  shown: names.slice(0, limit),
  hiddenCount: Math.max(0, names.length - limit),
});
