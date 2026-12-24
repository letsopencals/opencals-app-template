import { runAction } from '@opencals/app-bridge-next/testing';
import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { readNote } from '../lib/notes/note-store';
import { testExtensionSession, testSession } from '../test/session';
import { clearNote, saveNote } from './notes';

describe('saveNote', () => {
	it('saves the trimmed text', async () => {
		const session = testSession();

		const result = await runAction(saveNote, { text: '  Call the supplier  ' }, { session });

		expect(result).toEqual({ ok: true, text: 'Call the supplier' });
		expect(await readNote(session)).toBe('Call the supplier');
	});

	it('keeps the note to the member and store of the session', async () => {
		const session = testSession();
		const sameMemberOtherStore = testSession(randomUUID(), session.userId);
		const otherMemberSameStore = testSession(session.storeId);

		await runAction(saveNote, { text: 'Mine' }, { session });

		expect(await readNote(sameMemberOtherStore)).toBe('');
		expect(await readNote(otherMemberSameStore)).toBe('');
	});

	it('answers unauthorized for an extension’s session: a full-app action never runs on a record-bound token', async () => {
		const session = testExtensionSession('appointment.details.block');

		expect(await runAction(saveNote, { text: 'Nope' }, { session })).toEqual({ ok: false, error: 'unauthorized' });
		expect(await runAction(clearNote, undefined, { session })).toEqual({ ok: false, error: 'unauthorized' });
	});

	it('answers invalid_input for an empty note, and saves nothing', async () => {
		const session = testSession();

		const result = await runAction(saveNote, { text: '   ' }, { session });

		expect(result).toEqual({ ok: false, error: 'invalid_input' });
		expect(await readNote(session)).toBe('');
	});
});

describe('clearNote', () => {
	it('deletes the member’s note', async () => {
		const session = testSession();
		await runAction(saveNote, { text: 'Gone soon' }, { session });

		const result = await runAction(clearNote, undefined, { session });

		expect(result).toEqual({ ok: true });
		expect(await readNote(session)).toBe('');
	});
});
