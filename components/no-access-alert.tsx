import type { NoAccess } from '@opencals/app-bridge-next';
import { useTranslations } from '@opencals/next-intl/runtime';
import { Alert, AlertDescription, AlertTitle } from '@opencals/ui';

/** Why the member's session can't call the Admin API. */
export function NoAccessAlert({ noAccess }: { noAccess: NoAccess }) {
	const t = useTranslations('overview');
	const reasons: Record<NoAccess['error'], string> = {
		invalid_grant: t('noAccess.invalid_grant', 'Your access to this app has ended. Open it again from the dashboard.'),
		unauthorized_client: t('noAccess.unauthorized_client', 'This app is not set up for Admin API access yet.'),
		level_too_low: t(
			'noAccess.level_too_low',
			'Your role in this store does not give you access to this part of the app.',
		),
	};

	return (
		<Alert variant="warning">
			<AlertTitle>{t('noAccess.title', 'No Admin API access')}</AlertTitle>
			<AlertDescription>{reasons[noAccess.error]}</AlertDescription>
		</Alert>
	);
}
