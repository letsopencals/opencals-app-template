import 'server-only';
import type { ComplianceHandler, OpencalsTokens } from '@opencals/app-bridge-next';
import { deleteStoreNotes } from '../notes/note-store';

/**
 * Erases what the app keeps for a store when Opencals asks it to (`shop/redact`, 48 hours after an uninstall): every
 * member's note and every Admin API token. The store comes from the signed body. Safe to run twice: a second run
 * finds nothing left.
 *
 * `customers/redact` erases nothing here, because the app keeps no customer data: notes belong to store members.
 * Erase a customer's records here once your app keeps any.
 */
export function eraseStoreData(tokens: Pick<OpencalsTokens, 'forgetStore'>): ComplianceHandler {
	return async (payload) => {
		if (payload.topic !== 'shop/redact') {
			return;
		}

		const storeId = payload.data.store.id;
		await deleteStoreNotes(storeId);
		await tokens.forgetStore(storeId);
	};
}
