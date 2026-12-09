import type { ProgramBlockErrorKey } from '@/src/entities/program';
import type { ProgramWeek } from '@/src/entities/program/model/structure';
import { hasSharedExerciseBlock, isTrainingDay } from '@/src/entities/program/model/trainingDay';

import { PROGRAM_REQUIRED_FIELDS } from './ProgramWizardView.constants';
import type { ProgramRequiredField, ProgramWizardStep, StructureErrorKey } from './ProgramWizardView.types';

type ProgramRequiredSource = Partial<Record<ProgramRequiredField, string | null>>;

export const resolveStep = (pathname: string): ProgramWizardStep =>
  pathname.endsWith('/structure') ? 'structure' : 'basics';

const isFieldFilled = (value: string | null | undefined): boolean => {
  if (value == null) return false;
  return value.trim().length > 0;
};

/**
 * Returns the required fields that are still empty. When the source has not
 * loaded yet, every field counts as missing so progress starts at 0%. Accepts
 * either a persisted program or the live draft fields from the store.
 */
export const getMissingRequiredFields = (source?: ProgramRequiredSource): ProgramRequiredField[] => {
  if (!source) return [...PROGRAM_REQUIRED_FIELDS];
  return PROGRAM_REQUIRED_FIELDS.filter((field) => !isFieldFilled(source[field]));
};

/**
 * Counts the structure progress units: one per day across every week, with a
 * day considered filled once it is a training day (holds an exercise).
 */
export const getStructureUnits = (weeks?: ProgramWeek[]): { total: number; filled: number } => {
  const days = (weeks ?? []).flatMap((week) => week.days);
  return { total: days.length, filled: days.filter(isTrainingDay).length };
};

/**
 * Overall wizard completion: the required step-1 fields plus every day in the
 * structure (each day filled once it has an exercise). Weeks are optional so
 * callers without structure data fall back to step-1 progress only.
 */
export const getCompletionPercent = (source?: ProgramRequiredSource, weeks?: ProgramWeek[]): number => {
  const basicsTotal = PROGRAM_REQUIRED_FIELDS.length;
  const basicsFilled = basicsTotal - getMissingRequiredFields(source).length;
  const structure = getStructureUnits(weeks);

  const total = basicsTotal + structure.total;
  const filled = basicsFilled + structure.filled;
  if (total === 0) return 0;
  return Math.round((filled / total) * 100);
};

/**
 * Validates the structure against the backend publish rules: every week needs at
 * least one training day, and every training day needs a shared block with
 * exercises (a shared note does not count; a rest day of notes needs none).
 * Returns the distinct rule keys that are currently violated.
 */
export const getStructureErrors = (weeks?: ProgramWeek[]): StructureErrorKey[] => {
  const list = weeks ?? [];
  const errors: StructureErrorKey[] = [];

  const everyWeekHasExercises = list.length > 0 && list.every((week) => week.days.some(isTrainingDay));
  if (!everyWeekHasExercises) errors.push('weekWithoutExercises');

  const everyTrainingDayHasSharedBlock = list
    .flatMap((week) => week.days)
    .filter(isTrainingDay)
    .every(hasSharedExerciseBlock);
  if (!everyTrainingDayHasSharedBlock) errors.push('dayWithoutSharedBlock');

  return errors;
};

/** The structure rule a publish refused by the backend points at, or null for any other failure. */
export const getPublishStructureError = (errorKey: ProgramBlockErrorKey): StructureErrorKey | null => {
  if (errorKey === 'noSharedBlock') return 'dayWithoutSharedBlock';
  if (errorKey === 'weekWithoutTrainingDay') return 'weekWithoutExercises';
  return null;
};
