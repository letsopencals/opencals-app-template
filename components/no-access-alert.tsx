import type { NoAccess } from '@opencals/app-bridge-next';
import { Alert, AlertDescription, AlertTitle } from '@opencals/ui';
import { useTranslations } from 'next-intl';

/** Why the member's session can't call the Admin API. */
export function NoAccessAlert({ noAccess }: { noAccess: NoAccess }) {
	const t = useTranslations('overview');
	const reasons: Record<NoAccess['error'], string> = {
		invalid_grant: t('noAccess.invalid_grant'),
		unauthorized_client: t('noAccess.unauthorized_client'),
		level_too_low: t('noAccess.level_too_low'),
	};

	return (
		<Alert variant="warning">
			<AlertTitle>{t('noAccess.title')}</AlertTitle>
			<AlertDescription>{reasons[noAccess.error]}</AlertDescription>
		</Alert>
	);
}
