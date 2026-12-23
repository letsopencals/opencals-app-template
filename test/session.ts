import type { ExtensionTarget, SessionClaims } from '@opencals/app-bridge-next';
import { sessionFromVerifiedClaims } from '@opencals/app-bridge-next/testing';
import { randomUUID } from 'node:crypto';

function claimsOf(storeId: string, userId: string): SessionClaims {
	const now = Math.floor(Date.now() / 1000);

	return {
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
}

/**
 * A verified session for tests, of a new store and member unless given. State such as notes lives for the whole test
 * process, so fresh ids keep tests apart.
 */
export function testSession(storeId: string = randomUUID(), userId: string = randomUUID()) {
	return sessionFromVerifiedClaims(claimsOf(storeId, userId), 'session-token');
}

/**
 * A verified session of a dashboard extension, as its token carries it: the extension's target and handle, and the
 * record the dashboard opened it for.
 */
export function testExtensionSession(
	target: ExtensionTarget,
	recordId: string = randomUUID(),
	storeId: string = randomUUID(),
) {
	const claims = { ...claimsOf(storeId, randomUUID()), ext: { tgt: target, h: 'test-extension', rid: recordId } };

	return sessionFromVerifiedClaims(claims, 'session-token');
}
