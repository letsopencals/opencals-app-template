import { useTranslations } from '@opencals/next-intl/runtime';
import { Skeleton } from '@opencals/ui';

export default function ExtensionLoading() {
	const t = useTranslations('app');

	return (
		<div role="status" className="space-y-2 px-4 py-3">
			<span className="sr-only">{t('loading', 'Loading…')}</span>
			<Skeleton className="h-4 w-3/4" />
			<Skeleton className="h-4 w-1/2" />
		</div>
	);
}
