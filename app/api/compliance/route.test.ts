import { memoryStorage } from '@opencals/app-bridge-next/storage/memory';
import { memberTokenKey } from '@opencals/app-bridge-next/testing';
import { createHmac, randomBytes, randomUUID } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readNote, writeNote } from '../../../lib/notes/note-store';
import { APP_HANDLE } from '../../../opencals.server';
import { testSession } from '../../../test/session';
import { POST } from './route';

// Made per run, so no secret-shaped value is ever committed.
const secret = randomBytes(32).toString('base64');
// The storage `opencals.server.ts` builds: memory storage with a key is one per process.
const tokens = memoryStorage({ key: APP_HANDLE }).tokens;

function delivery(topic: 'shop/redact' | 'customers/redact', storeId: string, data: object): Request {
	const body = JSON.stringify({
		id: randomUUID(),
		topic,
		storeId,
		createdAt: '2027-01-10T09:00:00.000Z',
		actor: { type: 'system', id: null },
		changes: null,
		data,
	});

	return new Request('http://localhost/api/compliance', {
		method: 'POST',
		headers: {
			'content-type': 'application/json',
			'x-opencals-topic': topic,
			'x-opencals-hmac-sha256': createHmac('sha256', secret).update(body).digest('base64'),
		},
		body,
	});
}

async function seedToken(storeId: string, userId: string): Promise<string> {
	const key = memberTokenKey(APP_HANDLE, storeId, userId);
	await tokens.put(key, { tokenEnc: 'ciphertext', expiresAt: null, issuedAt: Date.now() });

	return key;
}

describe('POST /api/compliance', () => {
	beforeEach(() => {
		vi.stubEnv('OPENCALS_WEBHOOK_SECRET', secret);
		vi.stubEnv('OPENCALS_API_URL', 'https://api.opencals.test');
		vi.stubEnv('OPENCALS_DASHBOARD_URL', 'https://app.opencals.test');
		vi.stubEnv('OPENCALS_CLIENT_ID', 'test-client');
	});

	afterEach(() => {
		vi.unstubAllEnvs();
	});

	it('deletes the store’s notes and Admin API tokens on shop/redact, and keeps other stores’', async () => {
		const member = testSession();
		const colleague = testSession(member.storeId);
		const elsewhere = testSession();
		await writeNote(member, 'Mine');
		await writeNote(colleague, 'Theirs');
		await writeNote(elsewhere, 'Another store');
		const memberToken = await seedToken(member.storeId, member.userId);
		const elsewhereToken = await seedToken(elsewhere.storeId, elsewhere.userId);

		const response = await POST(
			delivery('shop/redact', member.storeId, { store: { id: member.storeId }, installation: { id: 'i-1' } }),
		);

		expect(response.status).toBe(200);
		expect(await readNote(member)).toBe('');
		expect(await readNote(colleague)).toBe('');
		expect(await tokens.get(memberToken)).toBeNull();
		expect(await readNote(elsewhere)).toBe('Another store');
		expect(await tokens.get(elsewhereToken)).not.toBeNull();
	});

	it('acknowledges customers/redact without deleting notes, which hold no customer data', async () => {
		const member = testSession();
		await writeNote(member, 'Kept');

		const response = await POST(
			delivery('customers/redact', member.storeId, { customer: { id: 'c-1' }, store: { id: member.storeId } }),
		);

		expect(response.status).toBe(200);
		expect(await readNote(member)).toBe('Kept');
	});

	it('refuses an unsigned request without deleting anything', async () => {
		const member = testSession();
		await writeNote(member, 'Kept');
		const request = delivery('shop/redact', member.storeId, {
			store: { id: member.storeId },
			installation: { id: 'i-1' },
		});
		request.headers.set('x-opencals-hmac-sha256', 'not-a-signature');

		const response = await POST(request);

		expect(response.status).toBe(401);
		expect(await readNote(member)).toBe('Kept');
	});
});
