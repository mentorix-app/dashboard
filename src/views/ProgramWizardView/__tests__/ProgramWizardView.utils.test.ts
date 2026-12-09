import { Difficulty } from '@/src/shared/types';

import { ProgramCategory, ProgramStatus, type Program } from '@/src/entities/program/model/types';
import {
  ProgramBlockType,
  type ProgramDay,
  type ProgramDayBlock,
  type ProgramWeek,
} from '@/src/entities/program/model/structure';
import { EMPTY_BLOCK_SETTINGS } from '@/src/entities/program/model/blockSettings';

import {
  getCompletionPercent,
  getMissingRequiredFields,
  getPublishStructureError,
  getStructureErrors,
  getStructureUnits,
} from '../ProgramWizardView.utils';

const buildProgram = (overrides: Partial<Program> = {}): Program => ({
  id: 'program-1',
  createdBy: 'user-1',
  createdByName: 'Coach Alex',
  modifiedBy: 'user-1',
  status: ProgramStatus.Draft,
  name: 'Mass gain',
  nameRu: 'Набор массы',
  description: 'Base mass program',
  descriptionRu: 'Базовая программа',
  category: ProgramCategory.MuscleGain,
  difficulty: Difficulty.Intermediate,
  previewImageUrl: 'https://example.com/cover.jpg',
  latestProgramVersionId: null,
  latestClientPlanAt: null,
  hasUnpublishedChanges: false,
  trainingDaysCount: 0,
  assignmentCount: 0,
  createdAt: '2024-01-01T00:00:00Z',
  modifiedAt: '2024-01-01T00:00:00Z',
  deletedAt: null,
  ...overrides,
});

const buildDay = (filled: boolean, clientUserIds: string[] = []): ProgramDay => ({
  id: 'day-1',
  dayNumber: 1,
  sortOrder: 1,
  blocks: filled
    ? [
        {
          id: 'block-1',
          blockType: ProgramBlockType.Single,
          instruction: '',
          sortOrder: 1,
          clientUserIds,
          ...EMPTY_BLOCK_SETTINGS,
          exercises: [
            {
              id: 'exercise-1',
              exerciseId: 'lib-1',
              exerciseName: 'Squat',
              exerciseNameRu: 'Присед',
              sortOrder: 1,
              sets: '3',
              reps: '10',
              instruction: '',
              createdAt: '2024-01-01T00:00:00Z',
            },
          ],
          createdAt: '2024-01-01T00:00:00Z',
        },
      ]
    : [],
  createdAt: '2024-01-01T00:00:00Z',
});

const buildWeek = (days: ProgramDay[]): ProgramWeek => ({
  id: 'week-1',
  weekNumber: 1,
  sortOrder: 1,
  days,
  createdAt: '2024-01-01T00:00:00Z',
});

const buildNote = (clientUserIds: string[] = []): ProgramDayBlock => ({
  id: 'note-1',
  blockType: ProgramBlockType.Note,
  instruction: 'Walk 40 minutes',
  sortOrder: 2,
  clientUserIds,
  ...EMPTY_BLOCK_SETTINGS,
  exercises: [],
  createdAt: '2024-01-01T00:00:00Z',
});

const withNote = (day: ProgramDay, clientUserIds: string[] = []): ProgramDay => ({
  ...day,
  blocks: [...day.blocks, buildNote(clientUserIds)],
});

describe('ProgramWizardView utils', () => {
  describe('getMissingRequiredFields', () => {
    it('treats every required field as missing when the program is absent', () => {
      expect(getMissingRequiredFields()).toEqual([
        'name',
        'nameRu',
        'description',
        'descriptionRu',
        'category',
        'difficulty',
      ]);
    });

    it('returns no missing fields for a fully filled program', () => {
      expect(getMissingRequiredFields(buildProgram())).toEqual([]);
    });

    it('flags empty strings, whitespace-only strings, and null selects', () => {
      const program = buildProgram({ name: '', descriptionRu: '   ', category: null });
      expect(getMissingRequiredFields(program)).toEqual(['name', 'descriptionRu', 'category']);
    });
  });

  describe('getCompletionPercent', () => {
    it('is 0% without a program', () => {
      expect(getCompletionPercent()).toBe(0);
    });

    it('is 100% when every field is filled', () => {
      expect(getCompletionPercent(buildProgram())).toBe(100);
    });

    it('rounds partial completion to the nearest percent', () => {
      // 5 of 6 filled → 83.33% → 83
      const program = buildProgram({ difficulty: null });
      expect(getCompletionPercent(program)).toBe(83);
    });

    it('counts every day across the weeks once structure is provided', () => {
      // 6 fields + 2 days = 8 units; basics filled, days empty → 6/8 → 75
      const weeks = [buildWeek([buildDay(false), buildDay(false)])];
      expect(getCompletionPercent(buildProgram(), weeks)).toBe(75);
    });

    it('reaches 100% only when every day is filled', () => {
      const weeks = [buildWeek([buildDay(true), buildDay(true)])];
      expect(getCompletionPercent(buildProgram(), weeks)).toBe(100);
    });
  });

  describe('getStructureUnits', () => {
    it('returns zero units without weeks', () => {
      expect(getStructureUnits()).toEqual({ total: 0, filled: 0 });
    });

    it('counts filled days across all weeks', () => {
      const weeks = [buildWeek([buildDay(true), buildDay(false)]), buildWeek([buildDay(true)])];
      expect(getStructureUnits(weeks)).toEqual({ total: 3, filled: 2 });
    });
  });

  describe('getStructureErrors', () => {
    it('requires a shared block on each non-empty day', () => {
      expect(getStructureErrors([buildWeek([buildDay(true, ['client-1'])])])).toEqual(['dayWithoutSharedBlock']);
      expect(getStructureErrors([buildWeek([buildDay(true)])])).toEqual([]);
    });

    it('does not require a shared block on an empty day', () => {
      expect(getStructureErrors([buildWeek([buildDay(true), buildDay(false)])])).toEqual([]);
    });

    it('does not count a shared note as the shared block of a training day', () => {
      expect(getStructureErrors([buildWeek([withNote(buildDay(true, ['client-1']))])])).toEqual([
        'dayWithoutSharedBlock',
      ]);
    });

    it('needs no shared block on a rest day made of notes, restricted ones included', () => {
      expect(getStructureErrors([buildWeek([buildDay(true), withNote(buildDay(false), ['client-1'])])])).toEqual([]);
    });

    it('does not count a day of notes as the training day a week needs', () => {
      expect(getStructureErrors([buildWeek([withNote(buildDay(false))])])).toEqual(['weekWithoutExercises']);
    });
  });

  describe('getPublishStructureError', () => {
    it('points a backend publish refusal at the matching structure rule', () => {
      expect(getPublishStructureError('noSharedBlock')).toBe('dayWithoutSharedBlock');
      expect(getPublishStructureError('weekWithoutTrainingDay')).toBe('weekWithoutExercises');
      expect(getPublishStructureError('unknown')).toBeNull();
    });
  });
});
