import type { SessionClaims } from '@opencals/app-bridge-next';
import { sessionFromVerifiedClaims } from '@opencals/app-bridge-next/testing';
import { randomUUID } from 'node:crypto';

/**
 * A verified session for tests, of a new store and member unless given. State such as notes lives for the whole test
 * process, so fresh ids keep tests apart.
 */
export function testSession(storeId: string = randomUUID(), userId: string = randomUUID()) {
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
