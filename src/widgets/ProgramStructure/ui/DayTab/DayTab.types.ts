export type DayTabProps = {
  id: string;
  label: string;
  /** Muted text after the label, e.g. "Rest · 📝" for a rest day; null for a training day. */
  caption: string | null;
  selectLabel: string;
  deleteLabel: string;
  reorderLabel: string;
  isSelected: boolean;
  canEdit: boolean;
  onSelect: () => void;
  onDelete: () => void;
};
