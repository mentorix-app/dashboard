import type { ProgramDayKind } from '@/src/entities/program';

export const MAX_WEEKS = 20;
export const MIN_WEEKS = 1;
export const MAX_DAYS = 7;
export const MIN_DAYS = 1;

/** Caption next to a day's number: a rest day says so, with 📝 when it holds a note; a training day has none. */
export const DAY_KIND_LABEL_KEY = {
  training: null,
  rest: 'structure.dayKind.rest',
  restWithNote: 'structure.dayKind.restWithNote',
} as const satisfies Record<ProgramDayKind, string | null>;

/** Accessible name of a day tab; spells out the rest day the 📝 caption only shows. */
export const DAY_SELECT_LABEL_KEY = {
  training: 'structure.selectDay',
  rest: 'structure.selectRestDay',
  restWithNote: 'structure.selectRestDayWithNote',
} as const satisfies Record<ProgramDayKind, string>;
