import { runAction } from '@opencals/app-bridge-next/testing';
import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { deleteStoreNotes, readAppointmentNote } from '../lib/notes/note-store';
import { testExtensionSession, testSession } from '../test/session';
import { addAppointmentNote, saveAppointmentNote } from './appointment-notes';

describe('saveAppointmentNote', () => {
	it('saves the trimmed note on the appointment of the block’s session', async () => {
		const appointmentId = randomUUID();
		const session = testExtensionSession('appointment.details.block', appointmentId);

		const result = await runAction(saveAppointmentNote, { text: '  Bring the forms  ' }, { session });

		expect(result).toEqual({ ok: true, text: 'Bring the forms' });
		expect(await readAppointmentNote(session.storeId, appointmentId)).toBe('Bring the forms');
	});

	it('takes the appointment from the session token, never from the input', async () => {
		const booked = randomUUID();
		const other = randomUUID();
		const session = testExtensionSession('appointment.details.block', booked);

		await runAction(saveAppointmentNote, { text: 'Mine', appointmentId: other } as { text: string }, { session });

		expect(await readAppointmentNote(session.storeId, booked)).toBe('Mine');
		expect(await readAppointmentNote(session.storeId, other)).toBe('');
	});

	it('answers unauthorized for a full-page session or another extension’s, and saves nothing', async () => {
		const appointmentId = randomUUID();
		const storeId = randomUUID();

		for (const session of [
			testSession(storeId),
			testExtensionSession('appointment.details.action', appointmentId, storeId),
			testExtensionSession('order.details.block', appointmentId, storeId),
		]) {
			expect(await runAction(saveAppointmentNote, { text: 'Nope' }, { session })).toEqual({
				ok: false,
				error: 'unauthorized',
			});
		}

		expect(await readAppointmentNote(storeId, appointmentId)).toBe('');
	});

	it('answers invalid_input for an empty note', async () => {
		const session = testExtensionSession('appointment.details.block');

		expect(await runAction(saveAppointmentNote, { text: '  ' }, { session })).toEqual({
			ok: false,
			error: 'invalid_input',
		});
	});
});

describe('addAppointmentNote', () => {
	it('saves the note from the action’s dialog, which the block then reads', async () => {
		const appointmentId = randomUUID();
		const session = testExtensionSession('appointment.details.action', appointmentId);

		expect(await runAction(addAppointmentNote, { text: 'Call first' }, { session })).toEqual({
			ok: true,
			text: 'Call first',
		});
		expect(await readAppointmentNote(session.storeId, appointmentId)).toBe('Call first');
	});

	it('answers unauthorized for the block’s session', async () => {
		const session = testExtensionSession('appointment.details.block');

		expect(await runAction(addAppointmentNote, { text: 'Nope' }, { session })).toEqual({
			ok: false,
			error: 'unauthorized',
		});
	});
});

describe('erasing a store', () => {
	it('erases its appointment notes too', async () => {
		const appointmentId = randomUUID();
		const session = testExtensionSession('appointment.details.block', appointmentId);
		await runAction(saveAppointmentNote, { text: 'Erase me' }, { session });

		await deleteStoreNotes(session.storeId);

		expect(await readAppointmentNote(session.storeId, appointmentId)).toBe('');
	});
});
