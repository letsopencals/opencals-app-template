import 'server-only';
import type { AppSession } from '@opencals/app-bridge-next';

/**
 * Each member's note, per store, and the store's note on each appointment. Kept in memory, so notes are lost on restart: replace this file with your database.
 *
 * The map lives on `globalThis`, not in this module. Next bundles server code more than once (pages, server actions
 * and route handlers can each load their own copy of this module), and a map per copy would let an action save a
 * note that the page never reads.
 */
const NOTES = Symbol.for('opencals-app-template/notes');
const notes = ((globalThis as { [NOTES]?: Map<string, string> })[NOTES] ??= new Map<string, string>());

function keyOf(session: AppSession): string {
	return `${session.storeId}:${session.userId}`;
}

// Starts with the store id like a member's note, so erasing the store's notes erases these too.
function appointmentKeyOf(storeId: string, appointmentId: string): string {
	return `${storeId}:appointment:${appointmentId}`;
}

/** The member's note in the session's store, or an empty string. */
export async function readNote(session: AppSession): Promise<string> {
	return notes.get(keyOf(session)) ?? '';
}

export async function writeNote(session: AppSession, text: string): Promise<void> {
	notes.set(keyOf(session), text);
}

export async function deleteNote(session: AppSession): Promise<void> {
	notes.delete(keyOf(session));
}

/**
 * The store's note on an appointment, or an empty string. Take `appointmentId` from the extension's session token
 * (`extension.selected.id`), never from the client.
 */
export async function readAppointmentNote(storeId: string, appointmentId: string): Promise<string> {
	return notes.get(appointmentKeyOf(storeId, appointmentId)) ?? '';
}

export async function writeAppointmentNote(storeId: string, appointmentId: string, text: string): Promise<void> {
	notes.set(appointmentKeyOf(storeId, appointmentId), text);
}

/** Deletes every note in the store: the members' own and the appointments'. */
export async function deleteStoreNotes(storeId: string): Promise<void> {
	for (const key of notes.keys()) {
		if (key.startsWith(`${storeId}:`)) {
			notes.delete(key);
		}
	}
}
