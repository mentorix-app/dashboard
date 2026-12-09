import { QueryClientProvider } from '@tanstack/react-query';
import { DndContext } from '@dnd-kit/core';
import { SortableContext } from '@dnd-kit/sortable';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { createTestQueryClient } from '../../../../../../../shared/api/__tests__/queryClientTestUtils';
import { EMPTY_BLOCK_SETTINGS } from '../../../../../../../entities/program/model/blockSettings';
import { ProgramBlockType, type ProgramDayBlock } from '../../../../../../../entities/program/model/structure';

import { NoteBlockCard } from '../NoteBlockCard';
import type { NoteBlockCardProps } from '../NoteBlockCard.types';

const mockConfirm = jest.fn();

jest.mock('../../../../../../../../i18n', () => ({
  useTranslations: () => (key: string, values?: Record<string, unknown>) =>
    values ? `${key}:${JSON.stringify(values)}` : key,
}));

jest.mock('../../../../../../../shared/ui', () => ({
  ...jest.requireActual('../../../../../../../shared/ui'),
  confirm: (options: unknown) => mockConfirm(options),
}));

const note: ProgramDayBlock = {
  id: 'note-1',
  blockType: ProgramBlockType.Note,
  instruction: 'Rest day.\nWalk 40 minutes 🚶',
  sortOrder: 1,
  clientUserIds: [],
  exercises: [],
  createdAt: '2026-12-01T00:00:00Z',
  ...EMPTY_BLOCK_SETTINGS,
};

const renderCard = (overrides: Partial<NoteBlockCardProps> = {}) => {
  const props: NoteBlockCardProps = {
    programId: 'program-1',
    weekId: 'week-1',
    block: note,
    canEdit: true,
    dayMoveTargets: [{ id: 'day-2', label: 'Day 2' }],
    onEditNote: jest.fn(),
    onDeleteNote: jest.fn(),
    onMoveNoteToDay: jest.fn(),
    onCopyBlock: jest.fn(),
    visibilityOpen: false,
    onOpenVisibility: jest.fn(),
    onVisibilityOpenChange: jest.fn(),
    ...overrides,
  };
  render(
    <QueryClientProvider client={createTestQueryClient()}>
      <DndContext>
        <SortableContext items={[`B:${note.id}`]}>
          <NoteBlockCard {...props} />
        </SortableContext>
      </DndContext>
    </QueryClientProvider>
  );
  return props;
};

afterEach(() => jest.clearAllMocks());

describe('NoteBlockCard', () => {
  it('shows the note label, the text with its line breaks and the publish hint', () => {
    renderCard();

    expect(screen.getByText('structure.notes.label')).toBeInTheDocument();
    expect(screen.getByText(/Rest day\./)).toHaveTextContent('Rest day.\nWalk 40 minutes 🚶', {
      normalizeWhitespace: false,
    });
    expect(screen.getByText('structure.notes.publishHint')).toBeInTheDocument();
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
  });

  it('offers only the note actions in its menu', async () => {
    const user = userEvent.setup();
    renderCard();

    await user.click(screen.getByRole('button', { name: 'structure.notes.actions' }));

    expect(screen.getAllByRole('menuitem').map((item) => item.textContent)).toEqual([
      'structure.notes.edit',
      'structure.notes.visibility',
      'structure.notes.copy',
      'Day 2',
      'structure.notes.delete',
    ]);
    expect(screen.queryByRole('menuitem', { name: /ungroup|addExercise|editBlock|merge/ })).not.toBeInTheDocument();
  });

  it('wires edit, visibility, copy and move to the note', async () => {
    const user = userEvent.setup();
    const props = renderCard();
    const openMenu = () => user.click(screen.getByRole('button', { name: 'structure.notes.actions' }));

    await openMenu();
    await user.click(screen.getByRole('menuitem', { name: 'structure.notes.edit' }));
    await openMenu();
    await user.click(screen.getByRole('menuitem', { name: 'structure.notes.visibility' }));
    await openMenu();
    await user.click(screen.getByRole('menuitem', { name: 'structure.notes.copy' }));
    await openMenu();
    await user.click(screen.getByRole('menuitem', { name: 'Day 2' }));

    expect(props.onEditNote).toHaveBeenCalledWith('note-1');
    expect(props.onOpenVisibility).toHaveBeenCalledTimes(1);
    expect(props.onCopyBlock).toHaveBeenCalledWith('note-1');
    expect(props.onMoveNoteToDay).toHaveBeenCalledWith('note-1', 'day-2');
  });

  it('deletes the note only after confirmation', async () => {
    const user = userEvent.setup();
    const props = renderCard();

    await user.click(screen.getByRole('button', { name: 'structure.notes.actions' }));
    await user.click(screen.getByRole('menuitem', { name: 'structure.notes.delete' }));

    expect(props.onDeleteNote).not.toHaveBeenCalled();
    const [options] = mockConfirm.mock.calls[0] ?? [];
    options.onConfirm();
    expect(props.onDeleteNote).toHaveBeenCalledWith('note-1');
  });

  it('is read-only in an archived program', () => {
    renderCard({ canEdit: false, block: { ...note, clientUserIds: ['client-1'] } });

    expect(screen.queryByRole('button', { name: 'structure.notes.actions' })).not.toBeInTheDocument();
    expect(screen.queryByText('structure.notes.publishHint')).not.toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'structure.blocks.visibility.indicator:{"count":1}' })).toBeInTheDocument();
  });
});
