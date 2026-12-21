import { useTranslations } from '@opencals/next-intl/runtime';
import { Skeleton } from '@opencals/ui';

export default function Loading() {
	const t = useTranslations('app');

	return (
		<main className="mx-auto max-w-3xl space-y-4 p-4 sm:p-6">
			<div role="status" className="space-y-4">
				<span className="sr-only">{t('loading', 'Loading…')}</span>
				<Skeleton className="h-32 w-full rounded-lg" />
				<Skeleton className="h-32 w-full rounded-lg" />
			</div>
		</main>
	);
}
