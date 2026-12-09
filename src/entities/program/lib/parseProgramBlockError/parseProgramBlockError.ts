import { HttpError } from '@/src/shared/api';

export type ProgramBlockErrorKey =
  | 'noSharedBlock'
  | 'weekWithoutTrainingDay'
  | 'invalidNote'
  | 'clientNotAssigned'
  | 'clientListRequired'
  | 'visibilityMismatch'
  | 'forbidden'
  | 'notFound'
  | 'unknown';

export const parseProgramBlockError = (error: unknown): ProgramBlockErrorKey => {
  if (!(error instanceof HttpError)) return 'unknown';
  if (error.status === 403) return 'forbidden';
  if (error.status === 404) return 'notFound';
  if (error.status !== 400 && error.status !== 422) return 'unknown';

  if (
    error.message.startsWith('day would have no shared block:') ||
    /week \d+ day \d+ has no shared block/.test(error.message)
  ) {
    return 'noSharedBlock';
  }
  if (/week \d+ must have at least one day with exercises/.test(error.message)) return 'weekWithoutTrainingDay';
  // Text rules of a note: empty, too long, invisible only, or with control characters.
  if (/note instruction|instruction is required for note/.test(error.message)) return 'invalidNote';
  if (error.message.startsWith('client is not assigned to this program:')) return 'clientNotAssigned';
  if (error.message === 'client_user_ids is required') return 'clientListRequired';
  if (error.message === 'blocks to merge must have the same client list') return 'visibilityMismatch';
  return 'unknown';
};
