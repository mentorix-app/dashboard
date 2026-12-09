import { act, waitFor } from '@testing-library/react';

import { queryKeys } from '@/src/shared/api';
import { createTestQueryClient, renderHookWithClient } from '@/src/shared/api/__tests__/queryClientTestUtils';

import {
  useCopyProgramDayBlock,
  useCreateProgramNote,
  usePatchProgramDayBlock,
  useSetProgramDayBlockClients,
} from '../useProgramBlocks';

jest.mock('../../../../shared/api/base.http', () => ({
  http: { put: jest.fn(), post: jest.fn(), patch: jest.fn() },
}));

import { http } from '../../../../shared/api/base.http';

const mockedPut = jest.mocked(http.put);
const mockedPost = jest.mocked(http.post);
const mockedPatch = jest.mocked(http.patch);

afterEach(() => jest.clearAllMocks());

describe('useCreateProgramNote', () => {
  it('posts a note block with its text and no exercise, then writes the program into cache', async () => {
    const program = { id: 'program-1' };
    mockedPost.mockResolvedValue({ data: program });
    const client = createTestQueryClient();
    const setQueriesDataSpy = jest.spyOn(client, 'setQueriesData');
    const { result } = renderHookWithClient(() => useCreateProgramNote(), { client });

    await act(async () => {
      await result.current.mutateAsync({
        programId: 'program-1',
        weekId: 'week-1',
        dayId: 'day-1',
        text: 'Rest day.\nWalk 40 minutes 🚶',
      });
    });

    expect(mockedPost).toHaveBeenCalledWith('/programs/program-1/weeks/week-1/days/day-1/blocks', {
      blockType: 'note',
      instruction: 'Rest day.\nWalk 40 minutes 🚶',
    });
    expect(mockedPost.mock.calls[0]?.[1]).not.toHaveProperty('exercise');
    expect(setQueriesDataSpy).toHaveBeenCalledWith({ queryKey: queryKeys.programs.detail('program-1') }, program);
  });
});

describe('usePatchProgramDayBlock', () => {
  it('patches a note with its instruction only, no type or format settings', async () => {
    const program = { id: 'program-1' };
    mockedPatch.mockResolvedValue({ data: program });
    const client = createTestQueryClient();
    const setQueriesDataSpy = jest.spyOn(client, 'setQueriesData');
    const { result } = renderHookWithClient(() => usePatchProgramDayBlock(), { client });

    await act(async () => {
      await result.current.mutateAsync({
        programId: 'program-1',
        weekId: 'week-1',
        blockId: 'note-1',
        instruction: 'No failure today',
      });
    });

    expect(mockedPatch).toHaveBeenCalledWith('/programs/program-1/weeks/week-1/blocks/note-1', {
      instruction: 'No failure today',
    });
    expect(setQueriesDataSpy).toHaveBeenCalledWith({ queryKey: queryKeys.programs.detail('program-1') }, program);
  });
});

describe('useCopyProgramDayBlock', () => {
  it('posts the target day to the copy route and writes the returned program into cache', async () => {
    const program = { id: 'program-1' };
    mockedPost.mockResolvedValue({ data: program });
    const client = createTestQueryClient();
    const setQueriesDataSpy = jest.spyOn(client, 'setQueriesData');
    const { result } = renderHookWithClient(() => useCopyProgramDayBlock(), { client });

    await act(async () => {
      await result.current.mutateAsync({
        programId: 'program-1',
        weekId: 'week-1',
        blockId: 'block-1',
        targetDayId: 'day-9',
      });
    });

    expect(mockedPost).toHaveBeenCalledWith('/programs/program-1/weeks/week-1/blocks/block-1/copy', {
      targetDayId: 'day-9',
    });
    expect(setQueriesDataSpy).toHaveBeenCalledWith({ queryKey: queryKeys.programs.detail('program-1') }, program);
  });
});

describe('useSetProgramDayBlockClients', () => {
  it('fully replaces block clients and writes the returned program into cache', async () => {
    const program = { id: 'program-1' };
    mockedPut.mockResolvedValue({ data: program });
    const client = createTestQueryClient();
    const setQueriesDataSpy = jest.spyOn(client, 'setQueriesData');
    const { result } = renderHookWithClient(() => useSetProgramDayBlockClients(), { client });

    await act(async () => {
      await result.current.mutateAsync({
        programId: 'program-1',
        weekId: 'week-1',
        blockId: 'block-1',
        clientUserIds: ['client-1', 'client-2'],
      });
    });

    expect(mockedPut).toHaveBeenCalledWith('/programs/program-1/weeks/week-1/blocks/block-1/clients', {
      clientUserIds: ['client-1', 'client-2'],
    });
    await waitFor(() => expect(result.current.data).toEqual(program));
    expect(setQueriesDataSpy).toHaveBeenCalledWith({ queryKey: queryKeys.programs.detail('program-1') }, program);
  });

  it('sends an empty list to restore shared visibility', async () => {
    mockedPut.mockResolvedValue({ data: { id: 'program-1' } });
    const { result } = renderHookWithClient(() => useSetProgramDayBlockClients());

    await act(async () => {
      await result.current.mutateAsync({
        programId: 'program-1',
        weekId: 'week-1',
        blockId: 'block-1',
        clientUserIds: [],
      });
    });

    expect(mockedPut).toHaveBeenCalledWith('/programs/program-1/weeks/week-1/blocks/block-1/clients', {
      clientUserIds: [],
    });
  });
});
