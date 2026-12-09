export type { Program, ProgramDraftFields } from './model/types';
export { ProgramCategory, ProgramStatus } from './model/types';
export { useProgramBasicsDraftStore } from './model/basicsDraftStore';
export { useProgramRevertSignalStore } from './model/revertSignalStore';
export type {
  ProgramBlockDurationField,
  ProgramBlockGroupType,
  ProgramBlockSettingField,
  ProgramBlockSettings,
  ProgramDay,
  ProgramDayBlock,
  ProgramDayExercise,
  ProgramDetail,
  ProgramWeek,
} from './model/structure';
export {
  DEFAULT_GROUP_BLOCK_TYPE,
  FORMAT_BLOCK_TYPES,
  GROUP_BLOCK_TYPES,
  ProgramBlockType,
  SECTION_BLOCK_TYPES,
} from './model/structure';
export { NOTE_MAX_LENGTH, countNoteCharacters, isNoteBlock } from './model/note';
export type { ProgramDayKind } from './model/trainingDay';
export { getDayKind } from './model/trainingDay';
export type { BlockTypeRule } from './model/blockSettings';
export {
  BLOCK_SETTING_FIELDS,
  BLOCK_SETTING_LIMITS,
  BLOCK_TYPE_RULES,
  EMPTY_BLOCK_SETTINGS,
  blockHasSets,
  getBlockSettings,
  getBlockTypeRule,
  getMissingRequiredSettings,
  isDurationSetting,
  isProgramBlockType,
  resolveBlockType,
} from './model/blockSettings';
export type { ProgramAssignment, ProgramVersionSummary } from './model/versioning';
export { ProgramAssignmentStatus } from './model/versioning';
export {
  buildProgramPatch,
  canManageProgram,
  type ProgramManageContext,
  getProgramDescription,
  getProgramName,
  isProgramDirty,
  parseProgramBlockError,
  type ProgramBlockErrorKey,
  toProgramDraftFields,
} from './lib';
export { BlockTypeBadge } from './ui/BlockTypeBadge';
export { ProgramStatusBadge } from './ui/ProgramStatusBadge';
export type {
  ArchiveProgramResponse,
  CreateProgramResponse,
  DiscardProgramChangesResponse,
  FetchProgramsListParams,
  FetchProgramsParams,
  ProgramSortField,
  ProgramSortOrder,
  ProgramsListResult,
  ProgramsPagination,
  PublishProgramResponse,
  PublishProgramUpdateResponse,
  UpdateProgramParams,
  UpdateProgramResponse,
  UpdateProgramVariables,
} from './model/programs';
export {
  useArchiveProgram,
  useCreateProgram,
  useDeleteProgram,
  useDiscardProgramChanges,
  useProgram,
  useProgramsInfinite,
  usePublishProgram,
  usePublishProgramUpdate,
  useUpdateProgram,
} from './api/usePrograms';
export type { ProgramVersionsResult } from './model/programVersions';
export { useProgramVersions } from './api/useProgramVersions';
export type {
  ProgramAssignmentsResult,
  ProgramAssignmentSyncSkipped,
  SyncProgramAssignmentsParams,
  SyncProgramAssignmentsResponse,
  SyncProgramAssignmentsVariables,
} from './model/programAssignments';
export { useProgramAssignments, useSyncProgramAssignments } from './api/useProgramAssignments';
export type {
  AddProgramWeekVariables,
  DeleteProgramWeekVariables,
  ReorderProgramWeeksVariables,
} from './model/programWeeks';
export { useAddProgramWeek, useDeleteProgramWeek, useReorderProgramWeeks } from './api/useProgramWeeks';
export type {
  AddProgramDayVariables,
  DeleteProgramDayVariables,
  ReorderProgramDaysVariables,
} from './model/programDays';
export { useAddProgramDay, useDeleteProgramDay, useReorderProgramDays } from './api/useProgramDays';
export type {
  AddProgramBlockExerciseVariables,
  CreateProgramDayBlockVariables,
  DeleteProgramBlockExerciseVariables,
  DuplicateProgramBlockExerciseVariables,
  ProgramDayExerciseInput,
  UpdateProgramBlockExerciseVariables,
} from './model/programExercises';
export {
  useAddProgramBlockExercise,
  useCreateProgramDayBlock,
  useDeleteProgramBlockExercise,
  useDuplicateProgramBlockExercise,
  useUpdateProgramBlockExercise,
} from './api/useProgramExercises';
export type {
  CopyProgramDayBlockVariables,
  CreateProgramNoteVariables,
  DeleteProgramDayBlockVariables,
  ExtractProgramBlockExerciseVariables,
  MergeProgramDayBlocksVariables,
  MoveProgramDayBlockVariables,
  MoveProgramExerciseToBlockVariables,
  PatchProgramDayBlockVariables,
  SetProgramDayBlockClientsVariables,
  ReorderProgramBlockExercisesVariables,
  ReorderProgramDayBlocksVariables,
  UngroupProgramDayBlockVariables,
} from './model/programBlocks';
export {
  useCopyProgramDayBlock,
  useCreateProgramNote,
  useDeleteProgramDayBlock,
  useMergeProgramDayBlocks,
  usePatchProgramDayBlock,
  useSetProgramDayBlockClients,
  useUngroupProgramDayBlock,
} from './api/useProgramBlocks';
export {
  useExtractProgramBlockExercise,
  useMoveProgramDayBlock,
  useMoveProgramExerciseToBlock,
  useReorderProgramBlockExercises,
  useReorderProgramDayBlocks,
} from './api/useProgramBlockOrder';
