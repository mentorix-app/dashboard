import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { Dialog, DialogContent, DialogTitle } from '../../../../../../../shared/ui';

import { NoteForm } from '../NoteForm';

jest.mock('../../../../../../../../i18n', () => ({
  useTranslations: () => (key: string, values?: Record<string, unknown>) =>
    values ? `${key}:${JSON.stringify(values)}` : key,
}));

const renderForm = (initialText = '') => {
  const onSubmit = jest.fn().mockResolvedValue(undefined);
  render(
    <Dialog open>
      <DialogContent aria-describedby={undefined}>
        <DialogTitle>note</DialogTitle>
        <NoteForm
          initialText={initialText}
          submitLabel="save"
          isPending={false}
          onSubmit={onSubmit}
          onCancel={jest.fn()}
        />
      </DialogContent>
    </Dialog>
  );
  return { onSubmit, textbox: screen.getByRole('textbox', { name: 'structure.notes.dialog.textLabel' }) };
};

const counter = (count: number) => `structure.notes.dialog.counter:{"count":${count},"max":1000}`;

describe('NoteForm', () => {
  it('counts the trimmed text in characters as the backend does, an emoji as one', async () => {
    const user = userEvent.setup();
    const { textbox } = renderForm('Easy');

    expect(screen.getByText(counter(4))).toBeInTheDocument();
    await user.type(textbox, ' 💪  ');

    expect(screen.getByText(counter(6))).toBeInTheDocument();
  });

  it('shows the error on the field and does not submit an empty note', async () => {
    const user = userEvent.setup();
    const { onSubmit, textbox } = renderForm();

    await user.type(textbox, '   ');
    await user.click(screen.getByRole('button', { name: 'save' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('structure.notes.errors.required');
    expect(textbox).toHaveAttribute('aria-invalid', 'true');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits the trimmed multiline text', async () => {
    const user = userEvent.setup();
    const { onSubmit, textbox } = renderForm();

    await user.type(textbox, '  Rest day.{Enter}Walk 40 minutes  ');
    await user.click(screen.getByRole('button', { name: 'save' }));

    expect(onSubmit).toHaveBeenCalledWith('Rest day.\nWalk 40 minutes');
  });
});
