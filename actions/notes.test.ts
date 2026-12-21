import type { SessionClaims } from '@opencals/app-bridge/server';
import { runAction, sessionFromVerifiedClaims } from '@opencals/app-bridge-next/testing';
import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { readNote } from '../lib/notes/note-store';
import { clearNote, saveNote } from './notes';

// Notes live in one store for the whole process, so each test uses its own store and member.
function sessionOf(storeId: string = randomUUID(), userId: string = randomUUID()) {
	const now = Math.floor(Date.now() / 1000);
	const claims: SessionClaims = {
		iss: 'https://api.opencals.test',
		aud: 'test-client',
		sub: userId,
		dest: storeId,
		lvl: 'personal',
		sid: randomUUID(),
		jti: randomUUID(),
		iat: now,
		nbf: now,
		exp: now + 60,
	};

	return sessionFromVerifiedClaims(claims, 'session-token');
}

describe('saveNote', () => {
	it('saves the trimmed text', async () => {
		const session = sessionOf();

		const result = await runAction(saveNote, { text: '  Call the supplier  ' }, { session });

		expect(result).toEqual({ ok: true, text: 'Call the supplier' });
		expect(await readNote(session)).toBe('Call the supplier');
	});

	it('keeps the note to the member and store of the session', async () => {
		const session = sessionOf();
		const sameMemberOtherStore = sessionOf(randomUUID(), session.userId);
		const otherMemberSameStore = sessionOf(session.storeId);

		await runAction(saveNote, { text: 'Mine' }, { session });

		expect(await readNote(sameMemberOtherStore)).toBe('');
		expect(await readNote(otherMemberSameStore)).toBe('');
	});

	it('answers invalid_input for an empty note, and saves nothing', async () => {
		const session = sessionOf();

		const result = await runAction(saveNote, { text: '   ' }, { session });

		expect(result).toEqual({ ok: false, error: 'invalid_input' });
		expect(await readNote(session)).toBe('');
	});
});

describe('clearNote', () => {
	it('deletes the member’s note', async () => {
		const session = sessionOf();
		await runAction(saveNote, { text: 'Gone soon' }, { session });

		const result = await runAction(clearNote, undefined, { session });

		expect(result).toEqual({ ok: true });
		expect(await readNote(session)).toBe('');
	});
});
