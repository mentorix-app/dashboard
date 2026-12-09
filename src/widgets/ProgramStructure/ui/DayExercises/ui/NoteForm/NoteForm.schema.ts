import { z } from 'zod';

import {
  NOTE_MAX_LENGTH,
  countNoteCharacters,
  hasForbiddenNoteCharacter,
  hasVisibleNoteText,
} from '@/src/entities/program/model/note';

export type NoteValidationMessages = {
  required: string;
  tooLong: string;
  /** Only spaces or zero-width characters. */
  invisible: string;
  /** Control or invisible format characters the backend refuses. */
  forbiddenCharacters: string;
};

const getNoteTextError = (text: string, messages: NoteValidationMessages): string | null => {
  if (text.length === 0) return messages.required;
  if (countNoteCharacters(text) > NOTE_MAX_LENGTH) return messages.tooLong;
  if (!hasVisibleNoteText(text)) return messages.invisible;
  if (hasForbiddenNoteCharacter(text)) return messages.forbiddenCharacters;
  return null;
};

/**
 * Note text as the backend takes it: trimmed, 1 to 1000 characters counted as
 * code points (an emoji is one), with visible text and line breaks allowed.
 * Reports one error at a time, the most basic first.
 */
export const createNoteSchema = (messages: NoteValidationMessages) =>
  z.object({
    text: z
      .string()
      .trim()
      .superRefine((text, ctx) => {
        const message = getNoteTextError(text, messages);
        if (message) ctx.addIssue({ code: 'custom', message });
      }),
  });
