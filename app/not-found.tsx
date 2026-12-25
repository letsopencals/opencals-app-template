import { Alert, AlertDescription, AlertTitle } from '@opencals/ui';
import { useTranslations } from 'next-intl';

export default function NotFound() {
	const t = useTranslations('app');

	return (
		<main className="mx-auto max-w-3xl p-4 sm:p-6">
			<Alert>
				<AlertTitle>{t('notFound.title')}</AlertTitle>
				<AlertDescription>{t('notFound.message')}</AlertDescription>
			</Alert>
		</main>
	);
}
