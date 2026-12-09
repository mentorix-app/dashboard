import { EMPTY_BLOCK_SETTINGS } from '@/src/entities/program/model/blockSettings';
import {
  ProgramBlockType,
  type ProgramDay,
  type ProgramDayBlock,
  type ProgramWeek,
} from '@/src/entities/program/model/structure';

import { buildCopyTargets, needsSharedBlockWarning, summarizeNames } from '../CopyBlockDialog.utils';

const buildBlock = (
  id: string,
  clientUserIds: string[] = [],
  blockType: ProgramBlockType = ProgramBlockType.Emom
): ProgramDayBlock => ({
  id,
  blockType,
  instruction: blockType === ProgramBlockType.Note ? 'Walk 40 minutes' : '',
  sortOrder: 1,
  clientUserIds,
  exercises:
    blockType === ProgramBlockType.Note
      ? []
      : [
          {
            id: `${id}-item`,
            exerciseId: 'exercise-1',
            exerciseName: 'Burpee',
            exerciseNameRu: 'Берпи',
            sortOrder: 1,
            sets: null,
            reps: '10',
            instruction: '',
            createdAt: '2026-10-25T00:00:00Z',
          },
        ],
  createdAt: '2026-10-25T00:00:00Z',
  ...EMPTY_BLOCK_SETTINGS,
});

const buildNote = (id: string, clientUserIds: string[] = []) => buildBlock(id, clientUserIds, ProgramBlockType.Note);

const buildDay = (id: string, dayNumber: number, blocks: ProgramDayBlock[]): ProgramDay => ({
  id,
  dayNumber,
  sortOrder: dayNumber,
  blocks,
  createdAt: '2026-10-25T00:00:00Z',
});

const buildWeek = (id: string, weekNumber: number, days: ProgramDay[]): ProgramWeek => ({
  id,
  weekNumber,
  sortOrder: weekNumber,
  days,
  createdAt: '2026-10-25T00:00:00Z',
});

const weeks = [
  buildWeek('w1', 1, [buildDay('d1', 1, [buildBlock('b1')]), buildDay('d2', 2, [])]),
  buildWeek('w2', 2, [
    buildDay('d3', 1, [buildBlock('b2', ['client-1'])]),
    buildDay('d4', 2, [buildNote('n1'), buildBlock('b3', ['client-1'])]),
    buildDay('d5', 3, [buildNote('n2', ['client-1'])]),
  ]),
];

describe('buildCopyTargets', () => {
  it('lists every day of every week and marks the source', () => {
    expect(buildCopyTargets(weeks, 'w1', 'd1')).toEqual([
      {
        id: 'w1',
        weekNumber: 1,
        isSource: true,
        days: [
          { id: 'd1', dayNumber: 1, blockCount: 1, kind: 'training', hasSharedBlock: true, isSource: true },
          { id: 'd2', dayNumber: 2, blockCount: 0, kind: 'rest', hasSharedBlock: false, isSource: false },
        ],
      },
      {
        id: 'w2',
        weekNumber: 2,
        isSource: false,
        days: [
          { id: 'd3', dayNumber: 1, blockCount: 1, kind: 'training', hasSharedBlock: false, isSource: false },
          { id: 'd4', dayNumber: 2, blockCount: 2, kind: 'training', hasSharedBlock: false, isSource: false },
          { id: 'd5', dayNumber: 3, blockCount: 1, kind: 'restWithNote', hasSharedBlock: false, isSource: false },
        ],
      },
    ]);
  });
});

describe('needsSharedBlockWarning', () => {
  const [week1, week2] = buildCopyTargets(weeks, 'w1', 'd1');
  const [sourceDay, restDay] = week1?.days ?? [];
  const [restrictedDay, sharedNoteDay, noteDay] = week2?.days ?? [];

  it('warns only when a restricted copy lands in a day without a shared block', () => {
    const restricted = buildBlock('x', ['client-1']);
    expect(needsSharedBlockWarning(restricted, restDay ?? null)).toBe(true);
    expect(needsSharedBlockWarning(restricted, restrictedDay ?? null)).toBe(true);
    expect(needsSharedBlockWarning(restricted, sourceDay ?? null)).toBe(false);
    expect(needsSharedBlockWarning(restricted, null)).toBe(false);
  });

  it('does not count a shared note in the target day as its shared block', () => {
    expect(needsSharedBlockWarning(buildBlock('x', ['client-1']), sharedNoteDay ?? null)).toBe(true);
    expect(needsSharedBlockWarning(buildBlock('x', ['client-1']), noteDay ?? null)).toBe(true);
  });

  it('never warns for a restricted note, which needs no shared block', () => {
    const restrictedNote = buildNote('x', ['client-1']);
    expect(needsSharedBlockWarning(restrictedNote, restDay ?? null)).toBe(false);
    expect(needsSharedBlockWarning(restrictedNote, restrictedDay ?? null)).toBe(false);
  });

  it('never warns for a shared block', () => {
    expect(needsSharedBlockWarning(buildBlock('x'), restDay ?? null)).toBe(false);
  });
});

describe('summarizeNames', () => {
  it('keeps the first names and counts the rest', () => {
    expect(summarizeNames(['a', 'b'])).toEqual({ shown: ['a', 'b'], hiddenCount: 0 });
    expect(summarizeNames(['a', 'b', 'c', 'd', 'e'])).toEqual({ shown: ['a', 'b', 'c'], hiddenCount: 2 });
  });
});
