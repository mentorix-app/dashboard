import type { ProgramDayBlock } from '@/src/entities/program';

import type { MoveTargetDay } from '../../DayExercises.types';

export type NoteBlockCardProps = {
  programId: string;
  weekId: string;
  /** A block of type `note`: its text is `instruction`, it has no exercises. */
  block: ProgramDayBlock;
  canEdit: boolean;
  /** Other days of the week the note can be moved to. */
  dayMoveTargets: MoveTargetDay[];
  onEditNote: (blockId: string) => void;
  onDeleteNote: (blockId: string) => void;
  onMoveNoteToDay: (blockId: string, targetDayId: string) => void;
  /** Opens the copy-to-day dialog for this note. */
  onCopyBlock: (blockId: string) => void;
  visibilityOpen: boolean;
  onOpenVisibility: () => void;
  onVisibilityOpenChange: (open: boolean) => void;
};
