import { act, renderHook } from '@testing-library/react';

import { EMPTY_BLOCK_SETTINGS } from '@/src/entities/program/model/blockSettings';
import { ProgramBlockType, type ProgramDayBlock } from '@/src/entities/program/model/structure';

import { useNoteDialogState } from '../useNoteDialogState';

const note: ProgramDayBlock = {
  id: 'note-1',
  blockType: ProgramBlockType.Note,
  instruction: 'Easy pace',
  sortOrder: 1,
  clientUserIds: [],
  exercises: [],
  createdAt: '2026-12-01T00:00:00Z',
  ...EMPTY_BLOCK_SETTINGS,
};

describe('useNoteDialogState', () => {
  it('closes for good when the edited note leaves the day, so it does not reopen when the note shows up again', () => {
    const { result, rerender } = renderHook(({ blocks }) => useNoteDialogState(blocks), {
      initialProps: { blocks: [note] },
    });

    act(() => result.current.onEditNote('note-1'));
    expect(result.current.isNoteDialogOpen).toBe(true);
    expect(result.current.note).toBe(note);

    rerender({ blocks: [] });
    expect(result.current.isNoteDialogOpen).toBe(false);

    rerender({ blocks: [note] });
    expect(result.current.isNoteDialogOpen).toBe(false);
  });

  it('keeps the edited note while the dialog animates out', () => {
    const { result } = renderHook(() => useNoteDialogState([note]));

    act(() => result.current.onEditNote('note-1'));
    act(() => result.current.onNoteDialogOpenChange(false));

    expect(result.current.isNoteDialogOpen).toBe(false);
    expect(result.current.note).toBe(note);
  });
});
