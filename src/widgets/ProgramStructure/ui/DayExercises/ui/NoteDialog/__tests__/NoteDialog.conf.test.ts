import { act, renderHook } from '@testing-library/react';

import { EMPTY_BLOCK_SETTINGS } from '../../../../../../../entities/program/model/blockSettings';
import { ProgramBlockType, type ProgramDayBlock } from '../../../../../../../entities/program/model/structure';

import { useNoteDialogConfig } from '../NoteDialog.conf';
import type { NoteDialogProps } from '../NoteDialog.types';

const mockCreate = jest.fn();
const mockUpdate = jest.fn();
const mockParseError = jest.fn();
const mockShowSuccessToast = jest.fn();
const mockShowErrorToast = jest.fn();

jest.mock('../../../../../../../../i18n', () => ({
  useTranslations: () => (key: string, values?: Record<string, unknown>) =>
    values ? `${key}:${JSON.stringify(values)}` : key,
}));

jest.mock('../../../../../../../entities/program', () => ({
  NOTE_MAX_LENGTH: 1000,
  parseProgramBlockError: (error: unknown) => mockParseError(error),
  useCreateProgramNote: () => ({ mutateAsync: mockCreate, isPending: false }),
  usePatchProgramDayBlock: () => ({ mutateAsync: mockUpdate, isPending: false }),
}));

jest.mock('../../../../../../../shared/hooks', () => ({
  useToast: () => ({ showSuccessToast: mockShowSuccessToast, showErrorToast: mockShowErrorToast }),
}));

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

const setup = (overrides: Partial<NoteDialogProps> = {}) => {
  const onOpenChange = jest.fn();
  const { result } = renderHook(() =>
    useNoteDialogConfig({
      programId: 'program-1',
      weekId: 'week-1',
      dayId: 'day-1',
      note: null,
      open: true,
      onOpenChange,
      ...overrides,
    })
  );
  return { result, onOpenChange };
};

beforeEach(() => {
  jest.clearAllMocks();
  mockCreate.mockResolvedValue({});
  mockUpdate.mockResolvedValue({});
  mockParseError.mockReturnValue('unknown');
});

describe('useNoteDialogConfig', () => {
  it('adds a new note to the day and closes', async () => {
    const { result, onOpenChange } = setup();

    await act(() => result.current.handleSave('Walk 40 minutes'));

    expect(mockCreate).toHaveBeenCalledWith({
      programId: 'program-1',
      weekId: 'week-1',
      dayId: 'day-1',
      text: 'Walk 40 minutes',
    });
    expect(mockUpdate).not.toHaveBeenCalled();
    expect(mockShowSuccessToast).toHaveBeenCalledWith('structure.notes.toast.noteAdded');
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('replaces the text of the note being edited', async () => {
    const { result } = setup({ note });

    await act(() => result.current.handleSave('No failure today'));

    expect(mockUpdate).toHaveBeenCalledWith({
      programId: 'program-1',
      weekId: 'week-1',
      blockId: 'note-1',
      instruction: 'No failure today',
    });
    expect(mockShowSuccessToast).toHaveBeenCalledWith('structure.notes.toast.noteUpdated');
  });

  it('closes without a request when the text did not change', async () => {
    const { result, onOpenChange } = setup({ note });

    await act(() => result.current.handleSave('Easy pace'));

    expect(mockUpdate).not.toHaveBeenCalled();
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('explains a note text the server refused and keeps the draft open', async () => {
    mockCreate.mockRejectedValue(new Error('400'));
    mockParseError.mockReturnValue('invalidNote');
    const { result, onOpenChange } = setup();

    await act(() => result.current.handleSave('bad'));

    expect(mockShowErrorToast).toHaveBeenCalledWith('structure.notes.toast.noteInvalid:{"max":1000}');
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('falls back to a generic error per action', async () => {
    mockUpdate.mockRejectedValue(new Error('500'));
    const { result } = setup({ note });

    await act(() => result.current.handleSave('Changed'));

    expect(mockShowErrorToast).toHaveBeenCalledWith('structure.notes.toast.noteUpdateError');
  });
});
