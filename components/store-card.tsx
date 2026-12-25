import type { Store } from '@opencals/admin-sdk';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@opencals/ui';
import { useTranslations } from 'next-intl';

/** The store the app is open in, as the Admin API returned it. */
export function StoreCard({ store }: { store: Store }) {
	const t = useTranslations('overview');

	return (
		<Card>
			<CardHeader>
				<CardTitle>{store.name ?? t('store.unnamed')}</CardTitle>
				<CardDescription>
					{t.rich('store.description', {
						code: (chunks) => <code>{chunks}</code>,
					})}
				</CardDescription>
			</CardHeader>
			<CardContent>
				<dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
					<dt className="text-muted-foreground">{t('store.domain')}</dt>
					<dd className="break-all">{store.domain ?? t('store.noDomain')}</dd>
					<dt className="text-muted-foreground">{t('store.timezone')}</dt>
					<dd>{store.timezone}</dd>
					<dt className="text-muted-foreground">{t('store.currency')}</dt>
					<dd>{store.currencyCode ?? t('store.noCurrency')}</dd>
				</dl>
			</CardContent>
		</Card>
	);
}
