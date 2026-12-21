import { createHmac, randomBytes } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { POST } from './route';

// Made per run, so no secret-shaped value is ever committed.
const secret = randomBytes(32).toString('base64');

function delivery(body: string, signature: string): Request {
	return new Request('http://localhost/api/webhooks', {
		method: 'POST',
		headers: {
			'content-type': 'application/json',
			'x-opencals-topic': 'appointments/created',
			'x-opencals-hmac-sha256': signature,
		},
		body,
	});
}

function sign(body: string): string {
	return createHmac('sha256', secret).update(body).digest('base64');
}

function appointmentCreated(id: string): string {
	return JSON.stringify({
		id,
		topic: 'appointments/created',
		storeId: 'store-1',
		createdAt: '2027-01-10T09:00:00.000Z',
		actor: { type: 'user', id: 'user-1' },
		changes: null,
		data: { id: 'appointment-1' },
	});
}

describe('POST /api/webhooks', () => {
	beforeEach(() => {
		vi.stubEnv('OPENCALS_WEBHOOK_SECRET', secret);
	});

	afterEach(() => {
		vi.unstubAllEnvs();
		vi.restoreAllMocks();
	});

	it('runs the handler for a signed delivery, which logs its topic', async () => {
		const log = vi.spyOn(console, 'info').mockImplementation(() => {});
		const body = appointmentCreated('event-1');

		const response = await POST(delivery(body, sign(body)));

		expect(response.status).toBe(200);
		expect(log).toHaveBeenCalledOnce();
		expect(JSON.parse(String(log.mock.calls[0]?.[0]))).toMatchObject({
			message: 'webhook_received',
			topic: 'appointments/created',
			storeId: 'store-1',
		});
	});

	it('refuses a delivery with a wrong signature without running the handler', async () => {
		const log = vi.spyOn(console, 'info').mockImplementation(() => {});
		const body = appointmentCreated('event-2');

		const response = await POST(delivery(body, sign(`${body} `)));

		expect(response.status).toBe(401);
		expect(log).not.toHaveBeenCalled();
	});

	it('answers 200 to a repeated delivery without running the handler again', async () => {
		const log = vi.spyOn(console, 'info').mockImplementation(() => {});
		const body = appointmentCreated('event-3');

		const first = await POST(delivery(body, sign(body)));
		const repeat = await POST(delivery(body, sign(body)));

		expect(first.status).toBe(200);
		expect(repeat.status).toBe(200);
		expect(log).toHaveBeenCalledOnce();
	});
});
