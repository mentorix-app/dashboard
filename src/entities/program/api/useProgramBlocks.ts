'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { http, type HttpError } from '@/src/shared/api';
import { writeProgramDetail } from '../lib';
import { ProgramBlockType } from '../model/structure';
import type {
  CopyProgramDayBlockResponse,
  CopyProgramDayBlockVariables,
  CreateProgramNoteResponse,
  CreateProgramNoteVariables,
  DeleteProgramDayBlockResponse,
  DeleteProgramDayBlockVariables,
  MergeProgramDayBlocksResponse,
  MergeProgramDayBlocksVariables,
  PatchProgramDayBlockResponse,
  PatchProgramDayBlockVariables,
  SetProgramDayBlockClientsResponse,
  SetProgramDayBlockClientsVariables,
  UngroupProgramDayBlockResponse,
  UngroupProgramDayBlockVariables,
} from '../model/programBlocks';
import { blockPath, dayBlocksPath } from './programBlockPaths';

export const useMergeProgramDayBlocks = () => {
  const queryClient = useQueryClient();

  // POST .../days/{dayId}/blocks/merge groups 2+ blocks; the new group is `skill_work`.
  return useMutation<MergeProgramDayBlocksResponse, HttpError, MergeProgramDayBlocksVariables>({
    mutationFn: ({ programId, weekId, dayId, blockIds }) =>
      http
        .post<MergeProgramDayBlocksResponse>(`${dayBlocksPath(programId, weekId, dayId)}/merge`, { blockIds })
        .then((response) => response.data),
    onSuccess: (program) => writeProgramDetail(queryClient, program),
  });
};

export const usePatchProgramDayBlock = () => {
  const queryClient = useQueryClient();

  // PATCH .../blocks/{blockId} changes a group block's type, instruction and/or
  // format settings (omitted keys keep their value, null clears). A note takes
  // only `instruction`: its text.
  return useMutation<PatchProgramDayBlockResponse, HttpError, PatchProgramDayBlockVariables>({
    mutationFn: ({ programId, weekId, blockId, ...body }) =>
      http
        .patch<PatchProgramDayBlockResponse>(blockPath(programId, weekId, blockId), body)
        .then((response) => response.data),
    onSuccess: (program) => writeProgramDetail(queryClient, program),
  });
};

export const useSetProgramDayBlockClients = () => {
  const queryClient = useQueryClient();

  return useMutation<SetProgramDayBlockClientsResponse, HttpError, SetProgramDayBlockClientsVariables>({
    mutationFn: ({ programId, weekId, blockId, clientUserIds }) =>
      http
        .put<SetProgramDayBlockClientsResponse>(`${blockPath(programId, weekId, blockId)}/clients`, {
          clientUserIds,
        })
        .then((response) => response.data),
    onSuccess: (program) => writeProgramDetail(queryClient, program),
  });
};

export const useUngroupProgramDayBlock = () => {
  const queryClient = useQueryClient();

  // POST .../blocks/{blockId}/ungroup splits a group back into `single` blocks.
  return useMutation<UngroupProgramDayBlockResponse, HttpError, UngroupProgramDayBlockVariables>({
    mutationFn: ({ programId, weekId, blockId }) =>
      http
        .post<UngroupProgramDayBlockResponse>(`${blockPath(programId, weekId, blockId)}/ungroup`)
        .then((response) => response.data),
    onSuccess: (program) => writeProgramDetail(queryClient, program),
  });
};

export const useDeleteProgramDayBlock = () => {
  const queryClient = useQueryClient();

  // DELETE .../blocks/{blockId} removes a group block or a note (single blocks
  // are removed via their last exercise instead).
  return useMutation<DeleteProgramDayBlockResponse, HttpError, DeleteProgramDayBlockVariables>({
    mutationFn: ({ programId, weekId, blockId }) =>
      http
        .delete<DeleteProgramDayBlockResponse>(blockPath(programId, weekId, blockId))
        .then((response) => response.data),
    onSuccess: (program) => writeProgramDetail(queryClient, program),
  });
};

export const useCopyProgramDayBlock = () => {
  const queryClient = useQueryClient();

  // POST .../blocks/{blockId}/copy appends a full copy of the block to the end of
  // any day of the program (the source day included).
  return useMutation<CopyProgramDayBlockResponse, HttpError, CopyProgramDayBlockVariables>({
    mutationFn: ({ programId, weekId, blockId, targetDayId }) =>
      http
        .post<CopyProgramDayBlockResponse>(`${blockPath(programId, weekId, blockId)}/copy`, { targetDayId })
        .then((response) => response.data),
    onSuccess: (program) => writeProgramDetail(queryClient, program),
  });
};

export const useCreateProgramNote = () => {
  const queryClient = useQueryClient();

  // POST .../days/{dayId}/blocks with `note` appends a free-text block; a note never carries `exercise`.
  return useMutation<CreateProgramNoteResponse, HttpError, CreateProgramNoteVariables>({
    mutationFn: ({ programId, weekId, dayId, text }) =>
      http
        .post<CreateProgramNoteResponse>(dayBlocksPath(programId, weekId, dayId), {
          blockType: ProgramBlockType.Note,
          instruction: text,
        })
        .then((response) => response.data),
    onSuccess: (program) => writeProgramDetail(queryClient, program),
  });
};
