export type NoteFormValues = { text: string };

export type NoteFormProps = {
  /** Text the form starts with: the note's current text, or empty for a new note. */
  initialText: string;
  submitLabel: string;
  isPending: boolean;
  /** Receives the trimmed, validated text. */
  onSubmit: (text: string) => Promise<void>;
  onCancel: () => void;
};
