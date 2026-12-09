'use client';

import { useState } from 'react';

import type { ProgramDayBlock } from '@/src/entities/program';

/** `noteId` null means a new note; it outlives `open` so the dialog keeps its content while it animates out. */
type NoteDialogState = { open: boolean; noteId: string | null };

const CLOSED: NoteDialogState = { open: false, noteId: null };

/**
 * Open state of the day's note dialog. A note removed or moved elsewhere while
 * being edited closes the dialog for good: it neither turns into a "new note"
 * form nor reopens when the note shows up in another day.
 */
export const useNoteDialogState = (blocks: ProgramDayBlock[]) => {
  const [state, setState] = useState<NoteDialogState>(CLOSED);
  const note = state.noteId ? (blocks.find((block) => block.id === state.noteId) ?? null) : null;

  if (state.open && state.noteId && !note) setState(CLOSED);

  return {
    note,
    isNoteDialogOpen: state.open,
    onAddNote: () => setState({ open: true, noteId: null }),
    onEditNote: (noteId: string) => setState({ open: true, noteId }),
    onNoteDialogOpenChange: (open: boolean) => setState((current) => ({ ...current, open })),
  };
};
