import type { NoAccess } from '@opencals/app-bridge-next';
import { Alert, AlertDescription, AlertTitle } from '@opencals/ui';

const REASONS: Record<NoAccess['error'], string> = {
	invalid_grant: 'Your access to this app has ended. Open it again from the dashboard.',
	unauthorized_client: 'This app is not set up for Admin API access yet.',
	level_too_low: 'Your role in this store does not give you access to this part of the app.',
};

/** Why the member's session can't call the Admin API. */
export function NoAccessAlert({ noAccess }: { noAccess: NoAccess }) {
	return (
		<Alert variant="warning">
			<AlertTitle>No Admin API access</AlertTitle>
			<AlertDescription>{REASONS[noAccess.error]}</AlertDescription>
		</Alert>
	);
}
