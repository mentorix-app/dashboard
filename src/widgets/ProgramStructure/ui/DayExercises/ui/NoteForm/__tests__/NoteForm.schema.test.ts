import { createNoteSchema } from '../NoteForm.schema';

const schema = createNoteSchema({
  required: 'required',
  tooLong: 'tooLong',
  invisible: 'invisible',
  forbiddenCharacters: 'forbiddenCharacters',
});

const parse = (text: string) => {
  const result = schema.safeParse({ text });
  return result.success ? { text: result.data.text } : { error: result.error.issues.map((issue) => issue.message) };
};

describe('createNoteSchema', () => {
  it('requires text, also when it is only spaces and line breaks', () => {
    expect(parse('')).toEqual({ error: ['required'] });
    expect(parse('  \n\t  ')).toEqual({ error: ['required'] });
  });

  it('trims the text and keeps the line breaks inside it', () => {
    expect(parse('  Rest day.\nWalk 40 minutes.  \n')).toEqual({ text: 'Rest day.\nWalk 40 minutes.' });
  });

  it('accepts 1000 characters after trimming and refuses 1001', () => {
    expect(parse(` ${'a'.repeat(1000)} `)).toEqual({ text: 'a'.repeat(1000) });
    expect(parse('a'.repeat(1001))).toEqual({ error: ['tooLong'] });
  });

  it('counts an emoji as one character, like the backend', () => {
    expect(parse('💪'.repeat(1000))).toEqual({ text: '💪'.repeat(1000) });
    expect(parse('💪'.repeat(1001))).toEqual({ error: ['tooLong'] });
    expect(parse('Family day 👨‍👩‍👧 ❤️')).toEqual({ text: 'Family day 👨‍👩‍👧 ❤️' });
  });

  it('needs at least one visible character', () => {
    expect(parse('\u200B\u200B')).toEqual({ error: ['invisible'] });
    expect(parse('.')).toEqual({ text: '.' });
  });

  it('refuses control and invisible format characters the backend rejects', () => {
    expect(parse('pre\u00ADfix')).toEqual({ error: ['forbiddenCharacters'] });
    expect(parse('evil\u202Etext')).toEqual({ error: ['forbiddenCharacters'] });
    expect(parse('bell\u0007')).toEqual({ error: ['forbiddenCharacters'] });
  });
});
