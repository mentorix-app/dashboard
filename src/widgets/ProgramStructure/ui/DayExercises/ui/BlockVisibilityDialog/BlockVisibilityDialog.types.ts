import type { ProgramDayBlock } from '@/src/entities/program';

export type BlockVisibilityDialogProps = {
  programId: string;
  weekId: string;
  block: ProgramDayBlock;
  /** Dialog heading; defaults to the block editor's title. */
  title?: string;
  isLastSharedBlock: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};
