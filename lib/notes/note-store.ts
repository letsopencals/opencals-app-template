import 'server-only';
import type { AppSession } from '@opencals/app-bridge-next';

/**
 * Each member's note, per store. Kept in memory, so notes are lost on restart: replace this file with your database.
 */
const notes = new Map<string, string>();

function keyOf(session: AppSession): string {
	return `${session.storeId}:${session.userId}`;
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

/** Deletes every member's note in the store. */
export async function deleteStoreNotes(storeId: string): Promise<void> {
	for (const key of notes.keys()) {
		if (key.startsWith(`${storeId}:`)) {
			notes.delete(key);
		}
	}
}
