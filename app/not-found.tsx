import { useTranslations } from '@opencals/next-intl/runtime';
import { Alert, AlertDescription, AlertTitle } from '@opencals/ui';

export default function NotFound() {
	const t = useTranslations('app');

	return (
		<main className="mx-auto max-w-3xl p-4 sm:p-6">
			<Alert>
				<AlertTitle>{t('notFound.title', 'Page not found')}</AlertTitle>
				<AlertDescription>
					{t('notFound.message', 'This page doesn’t exist. Pick a page from the app’s links in the sidebar.')}
				</AlertDescription>
			</Alert>
		</main>
	);
}
