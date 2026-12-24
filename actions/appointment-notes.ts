'use server';

import { parseNoteInput } from '../lib/notes/note-input';
import { writeAppointmentNote } from '../lib/notes/note-store';
import { opencals } from '../opencals.server';

/**
 * Saves the appointment's note from its block. `opencals.action.extension` accepts only a session token minted for
 * this block, and the appointment comes from that token: an id in the input is never used.
 */
export const saveAppointmentNote = opencals.action.extension(
	'appointment.details.block',
	parseNoteInput,
	async ({ session, extension }, { text }) => {
		await writeAppointmentNote(session.storeId, extension.selected.id, text);

		return { ok: true as const, text };
	},
);

/**
 * Saves the appointment's note from the "Add note" action's dialog. Each extension's token carries its own target,
 * so the action has its own server action, sharing the write with the block's.
 */
export const addAppointmentNote = opencals.action.extension(
	'appointment.details.action',
	parseNoteInput,
	async ({ session, extension }, { text }) => {
		await writeAppointmentNote(session.storeId, extension.selected.id, text);

		return { ok: true as const, text };
	},
);
