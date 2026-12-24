'use client';

import { useTranslations } from '@opencals/next-intl/runtime';
import { Alert, AlertDescription, AlertTitle, Button } from '@opencals/ui';

/**
 * What an extension shows when its page throws. It renders inside the extensions layout, so the dashboard still sizes
 * the frame to it, and it fits a block or a dialog: `app/error.tsx` is a full page, and would replace the layout. The
 * error's message stays in the server logs.
 */
export default function ExtensionError({ retry }: { error: unknown; retry: () => void }) {
	const t = useTranslations('app');

	return (
		<div className="space-y-2 px-4 py-3">
			<Alert variant="destructive">
				<AlertTitle>{t('error.title', 'Something went wrong')}</AlertTitle>
				<AlertDescription>{t('error.message', 'The page couldn’t load. Try again in a moment.')}</AlertDescription>
			</Alert>
			<Button variant="outline" size="sm" onClick={retry}>
				{t('error.retry', 'Try again')}
			</Button>
		</div>
	);
}
