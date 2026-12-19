import { z } from 'zod';
import { NOTE_MAX_LENGTH } from './note-limits';

const noteInput = z.object({
	text: z.string().trim().min(1).max(NOTE_MAX_LENGTH),
});

/** What `saveNote` accepts once checked. */
export type NoteInput = z.infer<typeof noteInput>;

/**
 * Checks what the client sent to `saveNote`: an object with non-empty `text` of at most `NOTE_MAX_LENGTH` characters,
 * trimmed. Throws on anything else, which the action answers as `invalid_input`.
 */
export function parseNoteInput(input: unknown): NoteInput {
	return noteInput.parse(input);
}
