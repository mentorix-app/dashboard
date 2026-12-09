import { EMPTY_BLOCK_SETTINGS } from '../blockSettings';
import { ProgramBlockType, type ProgramDayBlock } from '../structure';
import { getDayKind, hasSharedExerciseBlock } from '../trainingDay';

const exercise = {
  id: 'item-1',
  exerciseId: 'exercise-1',
  exerciseName: 'Squat',
  exerciseNameRu: 'Присед',
  sortOrder: 1,
  sets: '5',
  reps: '5',
  instruction: '',
  createdAt: '2026-12-01T00:00:00Z',
};

const buildBlock = (blockType: ProgramBlockType, overrides: Partial<ProgramDayBlock> = {}): ProgramDayBlock => ({
  id: `${blockType}-block`,
  blockType,
  instruction: '',
  sortOrder: 1,
  clientUserIds: [],
  exercises: blockType === ProgramBlockType.Note ? [] : [exercise],
  createdAt: '2026-12-01T00:00:00Z',
  ...EMPTY_BLOCK_SETTINGS,
  ...overrides,
});

const note = buildBlock(ProgramBlockType.Note, { instruction: 'Walk 40 minutes' });

describe('getDayKind', () => {
  it('reads a day with a block holding an exercise as a training day, notes or not', () => {
    expect(getDayKind({ blocks: [buildBlock(ProgramBlockType.Single)] })).toBe('training');
    expect(getDayKind({ blocks: [note, buildBlock(ProgramBlockType.Strength)] })).toBe('training');
  });

  it('reads an empty day, or one with only empty groups, as a plain rest day', () => {
    expect(getDayKind({ blocks: [] })).toBe('rest');
    expect(getDayKind({ blocks: [buildBlock(ProgramBlockType.Emom, { exercises: [] })] })).toBe('rest');
  });

  it('reads a day without exercises but with a note as a rest day with a note', () => {
    expect(getDayKind({ blocks: [note] })).toBe('restWithNote');
    expect(getDayKind({ blocks: [note, buildBlock(ProgramBlockType.Emom, { exercises: [] })] })).toBe('restWithNote');
  });
});

describe('hasSharedExerciseBlock', () => {
  it('does not count a shared note as the shared block of a day', () => {
    const restricted = buildBlock(ProgramBlockType.Single, { clientUserIds: ['client-1'] });
    expect(hasSharedExerciseBlock({ blocks: [note, restricted] })).toBe(false);
    expect(hasSharedExerciseBlock({ blocks: [note, restricted, buildBlock(ProgramBlockType.Single)] })).toBe(true);
  });
});
