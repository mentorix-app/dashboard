import type { ProgramDayBlock } from '@/src/entities/program';

export type NoteDialogProps = {
  programId: string;
  weekId: string;
  dayId: string;
  /** The note to edit; null adds a new note to the end of the day. */
  note: ProgramDayBlock | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};
