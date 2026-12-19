'use server';

import { parseNoteInput } from '../lib/notes/note-input';
import { deleteNote, writeNote } from '../lib/notes/note-store';
import { opencals } from '../opencals.server';

/** Saves the member's note. `opencals.action` checks the session first, then the input with `parseNoteInput`. */
export const saveNote = opencals.action(parseNoteInput, async ({ session }, { text }) => {
	await writeNote(session, text);

	return { ok: true as const, text };
});

/** Deletes the member's note. An action without input: only the session is checked. */
export const clearNote = opencals.action(async ({ session }) => {
	await deleteNote(session);

	return { ok: true as const };
});
