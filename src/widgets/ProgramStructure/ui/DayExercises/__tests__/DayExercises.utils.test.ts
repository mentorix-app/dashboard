import { ProgramBlockType, type ProgramDayBlock } from '@/src/entities/program/model/structure';
import { EMPTY_BLOCK_SETTINGS } from '@/src/entities/program/model/blockSettings';
import type { ProgramDayExerciseInput } from '@/src/entities/program/model/programExercises';

import {
  applySetsPolicy,
  formatVolumeField,
  isSameExerciseInput,
  normalizeExerciseInput,
  sanitizeVolumeInput,
  toVolumeField,
} from '../lib/exerciseInput';
import { getLastSharedBlockId, haveMatchingBlockVisibility } from '../lib/blockVisibility';

const buildBlock = (
  id: string,
  clientUserIds: string[],
  blockType: ProgramBlockType = ProgramBlockType.Single
): ProgramDayBlock => ({
  id,
  blockType,
  instruction: blockType === ProgramBlockType.Note ? 'Easy pace today' : '',
  sortOrder: 1,
  clientUserIds,
  exercises:
    blockType === ProgramBlockType.Note
      ? []
      : [
          {
            id: `${id}-item`,
            exerciseId: 'exercise-1',
            exerciseName: 'Squat',
            exerciseNameRu: 'Присед',
            sortOrder: 1,
            sets: '5',
            reps: '5',
            instruction: '',
            createdAt: '2024-01-01T00:00:00Z',
          },
        ],
  createdAt: '2024-01-01T00:00:00Z',
  ...EMPTY_BLOCK_SETTINGS,
});

describe('DayExercises utils', () => {
  describe('sanitizeVolumeInput', () => {
    it('keeps digits, slashes, and dashes', () => {
      expect(sanitizeVolumeInput('5/4')).toBe('5/4');
      expect(sanitizeVolumeInput('3-6')).toBe('3-6');
      expect(sanitizeVolumeInput('16/10')).toBe('16/10');
    });

    it('strips any other characters', () => {
      expect(sanitizeVolumeInput('3 reps')).toBe('3');
      expect(sanitizeVolumeInput('abc')).toBe('');
      expect(sanitizeVolumeInput('8.9')).toBe('89');
    });
  });

  describe('toVolumeField', () => {
    it('trims and preserves valid volume text', () => {
      expect(toVolumeField('  3/4 ')).toBe('3/4');
      expect(toVolumeField('12')).toBe('12');
    });

    it('treats blank and nullish input as null', () => {
      expect(toVolumeField('')).toBeNull();
      expect(toVolumeField('   ')).toBeNull();
      expect(toVolumeField(null)).toBeNull();
      expect(toVolumeField(undefined)).toBeNull();
    });
  });

  describe('formatVolumeField', () => {
    it('renders strings and blanks nullish values', () => {
      expect(formatVolumeField('5/4')).toBe('5/4');
      expect(formatVolumeField('0')).toBe('0');
      expect(formatVolumeField(null)).toBe('');
      expect(formatVolumeField(undefined)).toBe('');
    });
  });

  describe('normalizeExerciseInput', () => {
    it('trims instruction and coerces nullish instruction to an empty string', () => {
      expect(
        normalizeExerciseInput({
          exerciseId: 'ex-1',
          sets: '3',
          reps: '10',
          instruction: '  keep back straight  ',
        })
      ).toEqual({ exerciseId: 'ex-1', sets: '3', reps: '10', instruction: 'keep back straight' });

      expect(
        normalizeExerciseInput({
          exerciseId: 'ex-1',
          sets: null,
          reps: null,
          instruction: null as unknown as string,
        }).instruction
      ).toBe('');
    });

    it('produces a baseline equal to freshly parsed row input for unchanged server data', () => {
      const server: ProgramDayExerciseInput = { exerciseId: 'ex-1', sets: '3', reps: '10', instruction: 'go slow' };

      const baseline = normalizeExerciseInput(server);
      const liveInput: ProgramDayExerciseInput = {
        exerciseId: server.exerciseId,
        sets: toVolumeField('3'),
        reps: toVolumeField('10'),
        instruction: 'go slow'.trim(),
      };

      expect(isSameExerciseInput(liveInput, baseline)).toBe(true);
    });
  });

  describe('isSameExerciseInput', () => {
    it('detects a changed editable field', () => {
      const base: ProgramDayExerciseInput = { exerciseId: 'ex-1', sets: '3', reps: '10', instruction: '' };

      expect(isSameExerciseInput(base, { ...base, reps: '12' })).toBe(false);
      expect(isSameExerciseInput(base, { ...base, instruction: 'slow' })).toBe(false);
      expect(isSameExerciseInput(base, { ...base })).toBe(true);
    });
  });

  describe('applySetsPolicy', () => {
    const input: ProgramDayExerciseInput = { exerciseId: 'ex-1', sets: '3', reps: '10', instruction: 'go' };

    it('keeps sets where the block type carries them', () => {
      expect(applySetsPolicy(input, true)).toBe(input);
    });

    it('always sends null sets where the block type has none', () => {
      expect(applySetsPolicy(input, false)).toEqual({ ...input, sets: null });
    });

    it('makes a stale local sets value compare equal once both sides follow the policy', () => {
      const saved = { ...input, sets: '4' };
      expect(isSameExerciseInput(applySetsPolicy(input, false), applySetsPolicy(saved, false))).toBe(true);
    });
  });

  describe('block visibility rules', () => {
    it('returns the only shared block and allows none or multiple shared blocks to be edited', () => {
      expect(getLastSharedBlockId([buildBlock('shared', []), buildBlock('restricted', ['client-1'])])).toBe('shared');
      expect(getLastSharedBlockId([buildBlock('shared-1', []), buildBlock('shared-2', [])])).toBeNull();
      expect(getLastSharedBlockId([buildBlock('restricted', ['client-1'])])).toBeNull();
    });

    it('ignores notes: a shared note does not free the last shared block and is never the last one', () => {
      const sharedNote = buildBlock('note', [], ProgramBlockType.Note);
      expect(getLastSharedBlockId([sharedNote, buildBlock('exercise', [])])).toBe('exercise');
      expect(getLastSharedBlockId([sharedNote, buildBlock('restricted', ['client-1'])])).toBeNull();
      expect(getLastSharedBlockId([sharedNote])).toBeNull();
    });

    it('matches visibility regardless of client order and rejects different client lists', () => {
      expect(
        haveMatchingBlockVisibility([
          buildBlock('one', ['client-1', 'client-2']),
          buildBlock('two', ['client-2', 'client-1']),
        ])
      ).toBe(true);
      expect(haveMatchingBlockVisibility([buildBlock('one', ['client-1']), buildBlock('two', ['client-2'])])).toBe(
        false
      );
    });
  });
});
