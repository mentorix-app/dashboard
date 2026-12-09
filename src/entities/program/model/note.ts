import { ProgramBlockType, type ProgramDayBlock } from './structure';

/** Longest note the backend stores, in characters (Unicode code points) after trimming. */
export const NOTE_MAX_LENGTH = 1000;

// The backend needs at least one letter, mark, digit, punctuation or symbol:
// whitespace and zero-width characters alone do not make a note.
const VISIBLE_CHARACTER = /[\p{L}\p{M}\p{N}\p{P}\p{S}]/u;

// The backend refuses control and invisible format characters (e.g. a soft hyphen
// or a right-to-left override pasted from another app). Line breaks, tabs, the
// zero-width space and the joiners used by emoji sequences stay allowed.
const FORBIDDEN_CHARACTER = /(?![\n\r\t\u200B-\u200D])[\p{Cc}\p{Cf}]/u;

export const isNoteBlock = (block: Pick<ProgramDayBlock, 'blockType'>): boolean =>
  block.blockType === ProgramBlockType.Note;

/** Characters as the backend counts them (code points), so an emoji such as 💪 counts once. */
export const countNoteCharacters = (text: string): number => Array.from(text).length;

export const hasVisibleNoteText = (text: string): boolean => VISIBLE_CHARACTER.test(text);

export const hasForbiddenNoteCharacter = (text: string): boolean => FORBIDDEN_CHARACTER.test(text);
