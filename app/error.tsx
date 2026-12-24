'use client';

import { Alert, AlertDescription, AlertTitle, Button } from '@opencals/ui';
import { useTranslations } from 'next-intl';

/**
 * Shown when a page throws, such as an Admin API call that failed. “Try again” fetches the page from the server again.
 * The message stays in the server logs.
 */
export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
	const t = useTranslations('app');

	return (
		<main className="mx-auto max-w-3xl space-y-4 p-4 sm:p-6">
			<Alert variant="destructive">
				<AlertTitle>{t('error.title')}</AlertTitle>
				<AlertDescription>{t('error.message')}</AlertDescription>
			</Alert>
			<Button variant="outline" onClick={retry}>
				{t('error.retry')}
			</Button>
		</main>
	);
}
